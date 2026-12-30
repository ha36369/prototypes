'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const G=require('../engine.js');
const A=require('../atelier.js');
require('../demos.js');

function commission(i,rank,skills,seal=-1){
  const s=G.initial(i);
  if(seal>=0)s.lab.book[seal+8]={won:true};
  A.options(s,rank,skills,seal);
  G.accept(s);
  return s;
}
function morning(s){G.nextDay(s);G.start(s);}
function wind(s){while(G.left(s))G.tick(s);}

test('자유 주문 7종은 저주, 손님, 마감 조건이 모두 다르다',()=>{
  const free=G.freeIds.map(i=>G.ORDERS[i]);
  assert.equal(free.length,7);
  for(const key of ['guest','title','trait','trial']){
    assert.equal(new Set(free.map(o=>key==='trial'?o.trial.name:o[key])).size,7);
  }
});

test('자유 주문에서 초기 배치를 가동만 하면 특기, 난이도, 기념품에 관계없이 실패한다',()=>{
  const skills=Object.keys(A.skills);
  for(const id of G.freeIds)for(const rank of [0,1,2])for(const seal of [-1,0,1,2]){
    for(const [i,first] of skills.entries())for(const second of skills.slice(i+1)){
      const s=commission(id,rank,[first,second],seal);
      wind(s);
      while(s.phase==='night'){
        A.pick(s,s.lab.offers[0]);
        morning(s);
        wind(s);
      }
      assert.equal(s.result,'납품 실패',G.order(s).guest);
      assert.equal(A.trial(s).done,false);
      assert.ok(s.dawn);
      const again=G.retryFinal(G.copy(s));
      assert.equal(again.phase,'day');
      assert.equal(A.trial(again).got,0);
      assert.equal(again.day,G.order(s).days);
    }
  }
});

// The first array is the morning roster. Each subsequent move spends one swap.
const routes=[
  [0,['care','echo'],(s,p)=>p(17,'bed'),s=>[[13,12,17],[2,12],[1,12]]],
  [1,['care','echo'],(s,p)=>{p(12,null);p(8,null);p(9,'prayer');p(7,'prayer');p(6,'bed');p(12,'tent')},s=>[[7,9,17],[0,7],[1,9],[0,7]]],
  [2,['polish','echo'],(s,p)=>{G.changePlate(s,5,'orbit');p(13,null);p(7,'chair');p(14,null);p(3,'prayer')},s=>[[6,3,11],null,[0,6]]],
  [13,['polish','echo'],(s,p)=>{p(7,null);p(1,'craft');p(6,'chair');p(5,'prayer');p(10,'bed');p(11,'prayer');p(2,'clean')},s=>[[0,11,2],null,[1,10],[1,11],[1,11]]],
  [13,['care','polish'],(s,p)=>{p(1,'craft');p(6,'prayer');p(5,'chair');p(11,'prayer');p(10,'clean')},s=>[[11,0,10],null,[1,5],[1,6],[1,6]]],
  [14,['care','echo'],(s,p)=>{G.changePlate(s,3,'cw');p(1,'craft');p(4,'craft');p(6,'prayer');p(9,'prayer');p(18,null);p(8,'chair');p(7,'prayer');p(2,'clean')},s=>[[3,0,2],null,[2,7],[0,9],[1,6]]],
  [14,['polish','echo'],(s,p)=>{p(1,'craft');p(8,'craft');p(6,'prayer');p(9,'prayer');p(2,'prayer');p(4,'bed')},s=>[[3,0,7],[0,8],[2,2],[1,6],s.day===4?[1,6]:null]]
];

function play([id,skills,setup,route],rank){
  let s=commission(id,rank,skills);
  setup(s,(i,k)=>G.place(s,i,k));
  for(let day=1;day<=G.order(s).days;day++){
    if(day>1)morning(s);
    const [start,...moves]=route(s);
    start.forEach((pos,id)=>G.deploy(s,id,pos));
    while(G.left(s)){
      if(s.turn&&moves[s.turn-1])G.deploy(s,...moves[s.turn-1]);
      G.tick(s);
      s=G.copy(s);
    }
  }
  assert.equal(s.lab.book[id].won,true,G.order(s).guest);
  assert.ok(A.trial(s).done);
  assert.equal(s.lab.seal,-1);
  assert.deepEqual(s.lab.parts,[]);
  if(id>=11)assert.equal(s.newSeal,false);
  return s;
}

test('기존 손님 셋은 기본 공략 외에 다른 배치와 교대로 명장에서도 납품한다',()=>{
  for(const route of routes.slice(0,3)){
    const original=Demos.example(route[0],2),alt=play(route,2);
    assert.ok(original.lab.book[route[0]].won);
    assert.notDeepEqual(alt.lab.skills,original.lab.skills);
    assert.notDeepEqual(alt.board,original.board);
    assert.notDeepEqual(alt.log.map(x=>x.positions),original.log.map(x=>x.positions));
  }
});
test('종깃과 불꼬는 직공에서 특기와 배치가 다른 두 경로, 명장에서 한 경로 이상으로 완성한다',()=>{
  for(const route of routes.slice(3))play(route,1);
  play(routes[3],2);
  const dragon=play(routes[5],2);
  assert.ok(dragon.history.every(day=>day.chains.filter(c=>c.name==='황금실'&&c.turn===3).length===2));
});

test('종깃은 아침의 인형 수만 세며 향과 휴식을 다른 인형에 나눠 주면 무효다',()=>{
  const s=commission(13,1,['care','echo']);
  for(const i of [0,2,11])assert.equal(s.board[i].curse,1);
  G.deploy(s,0,7);G.deploy(s,2,9);
  wind(s);morning(s);
  assert.equal(s.board[2].curse,3);
  G.place(s,6,'prayer');G.place(s,10,'prayer');
  G.deploy(s,0,6);G.deploy(s,1,10);
  const a=s.dolls[0],b=s.dolls[1];
  a.rest=true;a.incense=false;b.rest=false;b.incense=true;
  G.tick(s);
  assert.equal(A.trial(s).got,0);
});
test('불꼬의 저주는 같은 판의 기구만 세며 황금실은 서로 다른 턴에 완성해도 된다',()=>{
  const s=commission(14,1,['care','echo']);
  G.place(s,1,'craft');
  wind(s);morning(s);
  assert.equal(s.board[0].curse,2);
  assert.equal(s.board[3].curse,0);
  assert.equal(s.board[11].curse,0);
  G.place(s,6,'prayer');G.place(s,2,'prayer');
  G.deploy(s,0,6);G.deploy(s,1,4);
  s.dolls[0].thread=2;s.dolls[1].thread=2;
  G.tick(s);assert.equal(A.trial(s).got,1);
  G.deploy(s,1,2);G.tick(s);assert.equal(A.trial(s).got,2);
});
