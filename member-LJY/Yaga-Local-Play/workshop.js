'use strict';
const rankInfo=()=>Atelier.ranks[s.lab.rank];
const goal=(day=s.day)=>Atelier.target(s,current(),day);
const goalLine=()=>Array.from({length:current().days},(_,i)=>goal(i+1)).join(' → ');
const partIcon=(key)=>'<span class="relic">'+relicArt(key)+'</span>';
const chainLabel=d=>d.thread===1?'제작하면 연쇄':d.thread===2?'기도 +8':'';
let tuning;
function tune(){
  tuning={rank:s.lab.rank,pair:[...s.lab.skills],seal:s.lab.seal};
  modal('주문 설정','<div id="tune"></div>');paintTune();
}
function paintTune(){
  const {rank,pair,seal}=tuning;
  const test={...s,lab:{...s.lab,rank}};
  const schedule=Array.from({length:current().days},(_,i)=>Atelier.target(test,current(),i+1));
  const ranks=level()<6?'':`<h3>난이도</h3><div class="tabs">${Atelier.ranks.map((r,i)=>btn('rank:'+i,r.name,rank===i?'on':'','aria-pressed="'+(rank===i)+'"')).join('')}</div>
    <p>${Atelier.ranks[rank].desc}<br>일별 목표 &nbsp; <b>${schedule.join(' → ')}</b></p>`;
  const apply=btn('applyTune','설정 적용','primary wide',disable(pair.length!==2));
  $('tune').innerHTML=`<div>${ranks}
    <h3>공방 특기 · 두 개 선택</h3>
    <div class="skills">${Object.entries(Atelier.skills).map(([k,[name,desc,art]])=>btn('skill:'+k,partIcon(art)+'<span><b>'+name+(pair.includes(k)?' ✓':'')+'</b><small>'+desc+'</small></span>',pair.includes(k)?'on':'','aria-pressed="'+pair.includes(k)+'"')).join('')}</div>
    <p>새 특기를 고르면 먼저 고른 특기가 교체됩니다.</p>
    ${level()===3?'<p>이 주문에는 정화와 화음이 잘 어울려요.</p>':''}</div>`+
    (level()<7?apply:`<div class="keepsakes"><h3>손님의 기념품 · 한 개 장착</h3>
    ${Atelier.seals.map(([name,desc,key],i)=>{
      const open=Atelier.unlockedSeal(s,i);
      return btn('seal:'+i,partIcon(key)+'<span><b>'+name+(i===seal?' ✓':'')+'</b><small>'+(open?desc:ORDERS[i].guest+'에게 납품하면 열려요.')+'</small></span>','medal '+(i===seal?'on':''),disable(!open));
    }).join('')}
    ${apply}</div>`);
}
function settingsAction(a,b){
  if(a==='applyTune'){
    Atelier.options(s,tuning.rank,tuning.pair,tuning.seal);
    s.tuned=true;
    persist();render();dialog.close();return;
  }
  if(a==='rank')tuning.rank=+b;
  if(a==='skill'){
    tuning.pair=tuning.pair.includes(b)?tuning.pair.filter(k=>k!==b):[...tuning.pair,b].slice(-2);
  }
  if(a==='seal')tuning.seal=tuning.seal===+b?-1:+b;
  paintTune();
  dialog.querySelector('[data-action="'+a+':'+b+'"]').focus({preventScroll:true});
}
function journal(){
  const rows=G.freeIds.map(i=>{
    const b=s.lab.book[i],o=ORDERS[i];
    const gift=i<Atelier.seals.length&&Atelier.unlockedSeal(s,i)?Atelier.seals[i][0]:'';
    return '<div class="ledger">'+guestSprite(i)+'<b>'+o.guest+'</b><small>'+gift+'</small><span>'+
      (b?(b.won?(b.special?'특급':Atelier.ranks[b.rank].name)+' ✓':'도전 중')+'　'+b.best:'—')+'</span></div>';
  }).join('');
  modal('공방 수첩','<div class="between"><small>손님과 기념품</small><small>자유 주문 최고 신앙</small></div>'+rows+
    btn('tune','기념품 고르기','primary wide'));
}
function taskBlock(){
  const t=Atelier.task(s);
  const prize=s.day===current().days?'마감 시 신앙 +5':'부품 다시 뽑기 1회';
  return `<button class="mission ${t.done?'complete':''}" data-action="task" ${hint('오늘의 부탁 · '+prize,'눌러서 오늘의 보상을 확인하세요.')}>
    <span>${t.done?'✓ ':''}${t.name}</span><b>${t.got}/${t.need}</b></button>
    `;
}
function taskDetail(){
  const t=Atelier.task(s);
  const finalDay=s.day===current().days;
  const prize=finalDay?'하루가 끝날 때 신앙 5를 더 받아요.':'오늘 밤 부품 후보를 한 번 다시 뽑을 수 있어요.';
  modal('오늘의 부탁',`<h3>${t.name} · ${t.got}/${t.need}</h3>
    <p>${t.done?'부탁을 마쳤어요.':'부탁을 마치면'} ${prize}</p>
    <p>부탁을 건너뛰어도 납품할 수 있어요.</p>${btn('close','확인','primary wide')}`);
}
function effects(){
  const a=s.lab,t=Atelier.task(s);
  const rank=level()<6?'':`<h3>${rankInfo().name} · 일별 목표</h3><p>${goalLine()}<br>${rankInfo().desc}</p>`;
  const request=t?`<h3>오늘의 부탁 · ${t.got}/${t.need}</h3>
  <p>${t.name} · ${s.day===current().days?'달성하면 마감 시 신앙 +5':'달성하면 오늘 밤 부품을 한 번 다시 뽑을 수 있어요.'}</p>`:'';
  modal('오늘의 공방',`<p>${current().trait}</p>${request}
  <h3>특기와 장비</h3>
  ${a.skills.map(k=>effectRow(...Atelier.skills[k])).join('')}
  ${a.seal>=0?effectRow(...Atelier.seals[a.seal]):''}
  ${a.parts.map(k=>effectRow(...Atelier.relics[k],k)).join('')}
  <details><summary>배치와 연쇄</summary>
  <p>양쪽의 쉼터 · 가구 둘 사이에 기도대를 일렬로 놓으면 기본 신앙 +2</p>
  <p>엇갈린 톱니 · 실 잣는 틀과 작업대를 대각선으로 놓으면 기본 생산 +1</p>
  <p>바람길 · 정화 솔과 텐트가 상하좌우로 닿으면 정화력 +1</p>
  <h3>연쇄 보너스</h3>
  <p>황금실 · 같은 날 한 인형이 생산 → 제작 → 기도 순으로 성공하면 신앙 +8. 사이에 다른 작업을 해도 되며 기도하면 단계가 초기화됩니다.</p>
  <p>합주 · 같은 턴에 두 인형이 기도하면 신앙 +${Atelier.has(s,'echo')?10:4}.</p>
  </details>${rank?'<details><summary>일별 목표</summary>'+rank+'</details>':''}`);
}
function effectRow(name,desc,key){
  return '<div class="entry">'+partIcon(key)+'<span><b>'+name+'</b><small>'+desc+'</small></span></div>';
}
function partShop(){
  const t=Atelier.task(s);
  modal('부품 하나 선택',`    <div class="draft">${s.lab.offers.map(k=>{
      const [name,desc]=Atelier.relics[k];
      return btn('part:'+k,partIcon(k)+'<b>'+name+'</b><small>'+desc+'</small>');
    }).join('')}</div>
    <div class="actions">${t?.done&&!s.lab.rerolled?btn('reroll',icon('reset')+' 다시 뽑기','blue'):''}${btn('skipPart','부품 없이 다음 날','plain')}</div>`);
}
function shopAction(a,b){
  if(a==='reroll'){
    if(commit(()=>Atelier.reroll(s)))partShop();
    return;
  }
  if(commit(()=>{
    if(a==='part')Atelier.pick(s,b);
    G.nextDay(s);
  }))dialog.close();
}
function highlights(){
  const matches=s.board.flatMap((p,i)=>{
    const f=p&&Atelier.formation(s,i);
    return f?[{...f,i}]:[];
  });
  return matches;
}
