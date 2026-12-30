// Additive workshop rules. All random draws are saved with the active order.
(function(root){
'use strict';
const lessons=root.Lessons||require('./lessons.js');
const lesson=s=>lessons[s.order-3];
const level=s=>lesson(s)?s.order-3:7;
const unlockedSeal=(s,i)=>level(s)>=7&&!!(s.lab.book[i]?.won||s.lab.book[i+8]?.won);
const ranks=[
 {name:'견습',scale:.75,desc:'마지막 날 목표가 기본의 75%입니다. 집중이 매일 가득 찹니다.'},
 {name:'직공',scale:1,desc:'마지막 날 하루의 신앙으로 납품을 판정합니다.'},
 {name:'명장',scale:1.25,desc:'일별 목표가 75%에서 125%까지 오릅니다. 마지막 날과 전체 날짜의 절반 이상을 통과해야 합니다.'}
];
const skills={
 weave:['재봉','실 잣는 틀을 쓰면 다른 두 인형도 실타래를 한 개씩 받습니다.','spindle'],
 care:['보살핌','가구에서 쉬면 집중을 모두 회복합니다.','teapot'],
 polish:['정화','청소로 저주를 줄일 때마다 신앙 +3.','broom'],
 echo:['화음','합주 신앙 +4 → +10. 기도대가 하나인 주문에서는 휴식 후 기도에 신앙 +2.','bell']
};
const relics={
 prism:['붉은 렌즈','집중이 4 이상이면 기도 기본 신앙 +2.'],
 bell:['저녁 종','그날 마지막 턴에 기도한 인형마다 신앙 +7.'],
 spindle:['은실 북','연금 작업대에서 실타래를 한 개만 사용합니다.'],
 broom:['깃털 솔','정화 솔로 한 번에 저주를 한 단계 더 없앱니다.'],
 teapot:['온기 주전자','아침마다 집중을 2 더 회복합니다.'],
 hourglass:['유리 모래시계','매일 첫 기도 한 번에 신앙 +6.'],
 compass:['별자리 나침반','자동 이동 속성이 있는 판의 기도 기본 신앙 +2.'],
 locket:['심장 태엽','휴식 직후 기도하면 신앙 +5.']
};
const seals=[
 ['여우의 실꾸리','모든 인형이 실타래 2개씩 들고 시작합니다.','spindle'],
 ['올빼미의 등불','첫 턴마다 빈칸에서 100% 확률로 집중 2를 회복합니다.','prism'],
 ['스라소니의 반지','하루 한 번, 저주가 남은 판에서 기도하면 신앙 +6.','locket']
];
const tasks={
 rest:['가구에서 휴식 2번',2],craft:['물품 1개 제작',1],wash:['저주 1회 정화',1],
 duet:['동시에 2체 기도',1],combo:['황금실 연쇄 1번',1],boost:['휴식 직후 기도 1번',1],
 spin:['자동 이동판에서 기도 2번',2]
};
const plan=[['rest','wash','boost'],['combo','wash','craft','duet'],['wash','duet','combo','spin','boost']];
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
function init(){
 return {rank:1,skills:['weave','care'],seal:-1,book:{},parts:[],offers:[],rerolled:false,drawSeed:0,
   progress:0,proof:0,chains:[],prayed:false,ring:false};
}
function options(s,rank,pair,seal){
 check(s.phase==='counter'&&ranks[rank]&&Number.isInteger(rank),'주문 전에 난이도를 고르세요.');
 check(Array.isArray(pair)&&pair.length===2&&new Set(pair).size===2&&pair.every(k=>Object.hasOwn(skills,k)),'서로 다른 특기 두 개를 고르세요.');
 check(rank===1||level(s)>=6,'이 주문의 난이도는 고정입니다.');
 check(level(s)>=3||pair.every(k=>init().skills.includes(k)),'특기는 네 번째 주문에서 열려요.');
 check(seal===-1||(Number.isInteger(seal)&&seals[seal]&&unlockedSeal(s,seal)),'이 기념품은 아직 없습니다.');
 Object.assign(s.lab,{rank,skills:pair.slice(),seal});
 s.lab.preferences={rank:level(s)>=6?rank:s.lab.preferences?.rank??1,skills:pair.slice(),
   seal:level(s)>=7?seal:s.lab.preferences?.seal??-1};
}
const has=(s,key)=>(level(s)>=4&&s.lab.parts.includes(key))||(level(s)>=3&&s.lab.skills.includes(key));
function target(s,o,day=s.day){
 const f=level(s)<6?1:s.lab.rank===2?.75+.5*(day-1)/(o.days-1):ranks[s.lab.rank].scale;
 return Math.ceil(o.target*f);
}
function task(s){
 if(level(s)<5)return null;
 const key=(root.G.order(s).tasks||plan[s.order])[s.day-1], [name,need]=tasks[key];
 return {key,name,need,got:Math.min(s.lab.progress,need),done:s.lab.progress>=need};
}
function mark(s,k){if(task(s)?.key===k)s.lab.progress++;}
function reset(s){
 Object.assign(s.lab,{progress:0,proof:0,chains:[],prayed:false,ring:false,offers:[],rerolled:false});
 for(const d of s.dolls)d.thread=0;
}
function draw(s){
 const a=s.lab, pool=(lesson(s)?.pool||Object.keys(relics)).filter(k=>!a.parts.includes(k)&&!a.offers.includes(k)
   &&(k!=='compass'||Object.keys(root.G.order(s).stock).some(t=>t!=='solo'))&&(a.rank!==0||k!=='teapot'));
 const choices=[];
 while(choices.length<3){
   // Exhaust fresh choices before bringing back any from the previous draw.
   if(!pool.length)pool.push(...a.offers);
   a.drawSeed=(Math.imul(a.drawSeed,1664525)+1013904223)>>>0;
   choices.push(pool.splice(Math.floor(a.drawSeed/4294967296*pool.length),1)[0]);
 }
 a.offers=choices;
}
function reroll(s){
 check(s.phase==='night'&&s.lab.offers.length===3&&task(s)?.done&&!s.lab.rerolled,'오늘 부탁을 달성하면 한 번 다시 뽑을 수 있어요.');
 s.lab.rerolled=true;draw(s);
}
function pick(s,key){
 check(level(s)>=4&&s.phase==='night'&&s.lab.offers.includes(key),'오늘 제시된 부품을 골라 주세요.');
 s.lab.parts.push(key);s.lab.offers=[];
}
function trial(s){
 const rule=!s.legacy&&root.G.order(s).trial;
 if(!rule)return null;
 const got=Math.min(rule.need,s.lab.proof||0);
 return {...rule,got,done:got>=rule.need};
}
// Check the work actually done, before the plate shifts its occupants or furniture.
function inspectWork(s,lines,logs){
 const rule=trial(s);
 if(!rule||rule.done)return;
 const prayers=lines.filter(l=>s.board[l.from].tool==='prayer');
 const shelter=l=>!!formation(s,l.from);
 let achieved=root.G.order(s).check?.(s,lines)??false;
 switch(s.order){
   case 7: achieved=prayers.length>=2&&prayers.some(shelter);break;
   case 8: achieved=prayers.some(l=>l.rested);break;
   case 9: achieved=prayers.length>=2&&prayers.some(l=>l.woven&&s.board[l.from].kind==='cw');break;
   case 10: achieved=prayers.some(l=>l.woven&&s.board[l.from].kind==='mirror'&&shelter(l));break;
 }
 if(achieved){
   s.lab.proof=Math.min(rule.need,rule.got+Number(achieved));
   logs.push('✦ '+rule.name+' '+s.lab.proof+'/'+rule.need);
 }
}
function finish(s,goal){
 const a=s.lab, record=s.history.at(-1);
 Object.assign(record,{goal,task:task(s),trial:trial(s),chains:a.chains.slice()});
 if(s.phase==='night'){if(level(s)>=4)draw(s);return;}
 const enough=s.history.filter(h=>h.ok).length>=Math.ceil(s.day/2);
 const success=record.ok&&(a.rank!==2||enough)&&(!record.trial||record.trial.done);
 s.result=!success?'납품 실패':level(s)>=6&&enough&&s.faith>=Math.ceil(goal*1.4)?'특급 납품':'납품 성공';
 const b=a.book[s.order]??={won:false,special:false,best:0,rank:-1,visits:0};
 const sealId=s.order<3?s.order:s.order-8;
 s.newSeal=success&&sealId>=0&&sealId<seals.length&&!a.book[sealId]?.won&&!a.book[sealId+8]?.won;
 b.visits++;
 b.best=Math.max(b.best,s.faith);
 if(success){
   b.rank=Math.max(b.rank,a.rank);b.won=true;
   if(s.result==='특급 납품')b.special=true;
 }
}
function formation(s,i){
 if(level(s)<1)return null;
 const k=s.board[i]?.tool;
 if(!k)return null;
 const at=j=>s.board[j]?.tool;
 if(k==='prayer'){
   for(const step of [1,5]){
     if(step===1&&[0,4].includes(i%5))continue;
     const pair=[i-step,i+step];
     if(pair.every(j=>['bed','chair','tent'].includes(at(j)))){
       return {name:'양쪽의 쉼터',value:2,text:'기도 기본 신앙 +2',cells:[i,...pair]};
     }
   }
 }
 if(k==='produce'){
   const link=[-6,-4,4,6].map(n=>i+n).find(j=>Math.abs(j%5-i%5)===1&&at(j)==='craft');
   if(link!==undefined)return {name:'엇갈린 톱니',value:1,text:'기본 생산량 +1',cells:[i,link]};
 }
 if(k==='clean'){
   const tent=[-5,-1,1,5].map(n=>i+n).find(j=>Math.abs(j%5-i%5)<=1&&at(j)==='tent');
   if(tent!==undefined)return {name:'바람길',value:1,text:'정화력 +1',cells:[i,tent]};
 }
 return null;
}
function bonus(s,name,value,logs){
 s.faith+=value;
 s.lab.chains.push({name,value,turn:s.turn});
 logs.push(name+' +'+value);
}
function afterWork(s,d,key){
 const a=s.lab,logs=[];
 if(key==='rest'){
   mark(s,'rest');
   if(has(s,'care'))d.focus=5;
 }
 if(key==='produce'){
   d.thread=1;
   if(has(s,'weave'))for(const friend of s.dolls)if(friend!==d)friend.material++;
 }
 if(key==='craft'){
   mark(s,'craft');
   if(d.thread===1)d.thread=2;
 }
 if(key==='clean'){
   mark(s,'wash');
   if(has(s,'polish'))bonus(s,'정화',3,logs);
 }
 if(key==='prayer'){
   if(d.thread===2){bonus(s,'황금실',8,logs);mark(s,'combo');}
   d.thread=0;
   if(s.board[d.pos].kind!=='solo')mark(s,'spin');
   if(has(s,'hourglass')&&!a.prayed)bonus(s,'첫 기도',6,logs);
   a.prayed=true;
   if(has(s,'bell')&&s.dolls.every(x=>x.max<=s.turn))bonus(s,'저녁 종',7,logs);
   if(a.seal===2&&s.board[d.pos].curse&&!a.ring){bonus(s,'반지',6,logs);a.ring=true;}
 }
 return logs.length?' · '+logs.join(' · '):'';
}
function afterTurn(s,lines){
 const logs=[];
 inspectWork(s,lines,logs);
 if(level(s)>=2&&lines.filter(l=>s.board[l.from].tool==='prayer').length>=2){
   mark(s,'duet');bonus(s,'합주',has(s,'echo')?10:4,logs);
 }
 if(task(s)?.done&&s.day===root.G.order(s).days&&s.dolls.every(d=>!d.energy))bonus(s,'마지막 부탁',5,logs);
 return logs;
}
const api={level,lesson,trial,unlockedSeal,ranks,skills,relics,seals,options,init,has,task,mark,reset,reroll,pick,finish,formation,bonus,afterWork,afterTurn,target};
root.Atelier=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);

