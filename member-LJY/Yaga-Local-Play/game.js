'use strict';
const {LOC, TOOLS, TILES, ORDERS} = G;
const $ = id => document.getElementById(id);
const app=$('app'), dialog=$('dialog'), tip=$('tip'), toast=$('toast');
const esc = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
  needle:'M3 21 17 3Q20 0 22 2T21 7L3 21ZM18 6l2-2M3 5h6M6 2v6m9 9h6m-3-3v6',
  guide:'M12 6c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v15',
  next:'M4 12h16m-6-6 6 6-6 6', left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',
  wood:'M3 14 14 3l7 3v5L10 22l-7-3zM3 14l7 3v5m0-5L21 6M8 13l7-7',
  coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6l4 6-4 6-4-6z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon:'M21 15A10 10 0 0 1 9 3a9.5 9.5 0 1 0 12 12Z',
  people:'M15 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM5 20v-1a6.5 6.5 0 0 1 13 0v1zM18 4q5 3 0 6m1 3q4 2 3 6',
  music:'M9 17V6l11-3v12M9 9l11-3M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0ZM20 15a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0Z',
  star:'M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1Z',
  undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12H9',
  close:'M5 5l14 14M5 19 19 5',check:'M4 12l6 6L21 6',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',plus:'M5 12h14M12 5v14',
  grid:'M3 3h18v18H3zM12 3v18M3 12h18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2'
};
const icon=k=>`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const btn=(action,label,cls='',attr='')=>`<button type="button" class="${cls}" data-action="${action}" ${attr}>${label}</button>`;
const hint=(title,...lines)=>`data-tip="${esc([title,...lines.filter(Boolean)].join('\n'))}"`;
const disable=b=>b?'disabled':'';
const number=n=>String(n).padStart(2,'0');

const KEY='clockwork-atelier-v8';
const asset=file=>globalThis.embeddedArt?.[file]||file;
const gear=`<svg viewBox="0 0 52 52" class="gear" aria-hidden="true"><g fill="currentColor">
 ${Array.from({length:12},(_,i)=>'<rect x="23" y="1" width="6" height="8" rx="1" transform="rotate('+30*i+' 26 26)"/>').join('')}
 <circle cx="26" cy="26" r="19" fill="none" stroke="currentColor" stroke-width="5"/>
 <path d="M26 10Q27 25 41 26Q27 27 26 42Q25 27 11 26Q25 25 26 10Z"/></g></svg>`;
let s=G.initial(3),unsaved=false,choice=null,cell=null,shelf='machine',trayOpen=false,undo=[],timer=null,toastTimer,dragging=false,repeating=false;
try{
  const data=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('clockwork-atelier-v7')||localStorage.getItem('clockwork-atelier-v6')||localStorage.getItem('clockwork-atelier-v5'));
  if([5,6,7,8].includes(data?.version)&&ORDERS[data.order]&&data.board?.length===25&&data.lab){
    if(data.version===5)data.lab.free=true;
    if(data.version===5&&data.phase==='counter')s=G.initial(3,data.look,data.lab);
    else if(data.version===6&&data.order>=7)s=G.initial(data.order,data.look,data.lab);
    else{
      // Finish an older accepted commission under its original score-only rules.
      if(data.version<8&&data.order<3&&data.phase!=='counter')data.legacy=true;
      s={...data,version:8};
    }
  }
}catch{unsaved=true;}
const current=()=>G.order(s);
const active=()=>s.phase==='day';
const editable=()=>active()&&!s.turn&&!timer;
const stage=()=>['night','done'].includes(s.phase);
const seat=i=>s.dolls.find(d=>d.pos===i);
const sizeName=k=>TILES[k].size+'×'+TILES[k].size;
const portrait=id=>`<i class="moru m${id}" aria-hidden="true">${familiar(id)}</i>`;
const plateMark=k=>({solo:'◆',cw:'↻',ccw:'↺',mirror:'↔',orbit:'↺'})[k];
const statusLine=d=>[d.material&&'실 '+d.material,d.incense&&'향 ×2',d.rest&&'휴식 ×1.5',d.charm&&'부적'].filter(Boolean).join(' · ');
function persist(){
  try{localStorage.setItem(KEY,JSON.stringify(s));unsaved=false;}catch{unsaved=true;}
}
function notify(text){
  clearTimeout(toastTimer);toast.hidden=false;toast.textContent=text;
  toastTimer=setTimeout(()=>toast.hidden=true,2600);
}
function clearSelection(){choice=null;cell=null;}
function stop(){clearInterval(timer);timer=null;repeating=false;}
function commit(fn,keep=false,inspect=null){
  const prev=G.copy(s);
  try{fn();}catch(err){s=prev;stop();render();notify(err.message);return false;}
  if(keep&&active()){undo.push(prev);if(undo.length>32)undo.shift();}
  else undo=[];
  if(!active())stop();
  clearSelection();cell=inspect;
  if(s.turn){shelf='machine';trayOpen=false;}
  persist();render();
  if(prev.phase!==s.phase)window.scrollTo(0,0);
  return true;
}
function header(){
  return `<header>
    <div class="brand"><span class="banner">${gear}</span>${esc(document.title)}</div>
    <nav>${unsaved?'<small>저장 불가</small>':''}
      ${s.phase==='counter'&&level()>=7?btn('journal',icon('star')+'<span>수첩</span>','plain','aria-label="공방 수첩"'):''}
      ${!['counter','bench'].includes(s.phase)&&level()>=3?btn('effects',gear+'<span>효과</span>','plain','aria-label="효과"'):''}
      ${s.history.length||s.turn?btn('history',icon('clock')+'<span>기록</span>','plain','aria-label="태엽 기록"'):''}
      ${['counter','bench'].includes(s.phase)?btn('style',icon('needle')+'<span>조수</span>','plain','aria-label="조수 꾸미기"'):''}
      ${btn('guide',icon('guide')+'<span>안내서</span>','plain','aria-label="안내서"')}
      ${s.phase==='counter'?'':btn('reset',icon('reset')+'<span>주문 변경</span>','plain','aria-label="주문 변경"')}
    </nav>
  </header>`;
}
function dollHint(d){
  if(smallBoard())return hint(d.name+' · 모루 인형','남은 작업 '+d.energy+'회',level()===2&&statusLine(d));
  return hint(d.name+' · 모루 인형',d.trait,
    routeTip(d,d.pos),chainLabel(d),
    '작업 에너지 '+d.energy+' / '+d.max+' · 집중 '+d.focus+' / 5',
    '소지한 실타래 '+d.material+'개',d.rest&&'다음 작업 ×1.5',d.incense&&'다음 신앙 ×2',d.charm&&'빈칸 회복 확률 +40%p');
}
function energy(d){
  return `<span class="gauge" aria-label="작업 에너지 ${d.energy} / ${d.max}">${Array.from({length:d.max},(_,i)=>'<i class="'+(i<d.energy?'filled':'')+'"></i>').join('')}</span>`;
}
function characterScene(){
  const o=current(),guest=s.phase==='counter';
  const t=Atelier.trial(s),last=s.day===o.days;
  const line=guest?o.request:last?'오늘 만든 신앙으로 납품해요.':
    s.events.length?'밤새 '+s.events.length+'개 판에 저주가 내렸어요.':'어제 만든 물품을 그대로 쓸 수 있어요.';
  return `<section class="scene ${guest?'visitor':'assistant'}">
    ${guest?'<div class="counterArt">'+guestSprite(s.order)+'</div>':benchArt()}
    <div class="sceneText">
      <div class="eyebrow">${icon(guest?'star':'sun')}${guest?'손님 신 · '+o.guest:'비스크 조수'}<i></i></div>
      <h1>${guest?o.title:last?'마지막 아침':s.day+'일차 아침'}</h1>
      <p class="quote">“${line}”</p>
      ${guest&&o.trait?'<div class="curseLine">'+icon('moon')+o.trait+'</div>':''}
      <div class="spec">${icon('clock')}${guest?o.days+'일':s.day+' / '+o.days+'일'} <span></span> ${icon('star')}${guest?'마감 신앙 '+goal(o.days):'오늘 신앙 '+goal()}</div>
      ${t&&(guest||last)?btn('trial',icon('star')+'마감일 · '+t.name+' '+t.need+'회 '+icon('right'),'requestSeal plain'):''}
      ${guest?guestSettings():''}
      <div class="actions">
        ${btn(guest?'accept':'start',(guest?'주문 받기':'작업 시작')+icon('next'),'primary large')}
        ${guest?(orderIds().length>1?btn('orders',icon('guide')+' 주문 목록','blue large'):''):''}
      </div>
      ${sceneFoot()}
    </div>
  </section>`;
}
function toolDesc(k){
  if(k==='craft'&&Atelier.has(s,'spindle'))return '은실 북으로 실타래 1개만 사용해 지정한 물품을 제작합니다.';
  if(G.isRest(k)&&Atelier.has(s,'care'))return TOOLS[k].desc.replace(/집중 \+\d/,'보살핌으로 집중 전부 회복');
  return TOOLS[k].desc;
}
function toolHint(k){
  const t=TOOLS[k];
  return hint(t.name+' · '+t.tag,toolDesc(k),G.isRest(k)?'휴식은 중첩되지 않아요.':'인형 한 체가 한 칸에서 작업합니다.');
}
function tileHint(k){
  const t=TILES[k];
  return hint(t.name+' · '+sizeName(k),t.desc,'오른쪽 아래로 펼쳐집니다. 한 칸에 도구 한 개.');
}
function routeTip(d,pos){
  if(!d||level()<4||!active()||s.board[pos]?.kind==='solo'||d.energy<2)return '';
  const path=G.forecast(s,d.id,pos);
  if(path.every(p=>p.pos===pos&&p.tool===path[0].tool))return '';
  return d.name+' 예상 동선 · '+path.map(p=>LOC[p.pos]+' '+(TOOLS[p.tool]?.name||'빈칸')).join(' → ');
}
function cellHint(i){
  const p=s.board[i],d=seat(i);
  if(smallBoard())return !p?'':hint(LOC[i]+' · '+(p.tool?TOOLS[p.tool].name:'빈칸'),d&&d.name+' · 남은 작업 '+d.energy+'회',
    p.tool==='prayer'?'기도할 때마다 신앙을 모아요.':p.tool?TOOLS[p.tool].desc:'',Atelier.formation(s,i)?.text);
  if(!p)return hint(LOC[i]+' · 빈 땅',editable()?'타일을 선택해 놓으세요.':'내일 작업 전에 타일을 놓을 수 있습니다.');
  const t=TILES[p.kind],tool=TOOLS[p.tool];
  const links=highlights().filter(f=>f.cells.includes(i));
  return hint(LOC[i]+' · '+t.name+' '+sizeName(p.kind),t.desc,
    routeTip(choice?.type==='doll'?s.dolls[choice.key]:d,i),
    ...links.map(f=>'✦ '+f.name+' · '+f.text),
    p.curse&&'저주 '+p.curse+'단계 · 작업 효율 −'+20*p.curse+'%',
    tool?tool.tag+' · '+tool.name+' — '+toolDesc(p.tool):'빈칸 · 집중 회복 확률 '+G.recoveryChance(s,d||{pos:i})+'%',
    p.tool==='craft'&&'제작 중 · '+G.RECIPES[p.recipe].name,
    d&&d.name+' · 에너지 '+d.energy+'/'+d.max+' · 집중 '+d.focus+'/5',
    d&&statusLine(d),d&&tool&&!G.isRest(p.tool)&&'작업 효율 '+Math.round(100*G.efficiency(s,d))+'%');
}
function board(){
  const squares=LOC.map((code,i)=>{
    const p=s.board[i],d=seat(i);
    let cls='square'+(cell===i?' selected':'');
    let text=icon('star');
    if(p){
      const t=TILES[p.kind],n=t.size,col=(i-p.anchor)%5,row=Math.floor((i-p.anchor)/5);
      cls+=' plate '+p.kind+(p.tool?' tool-'+p.tool:'')+(p.curse?' cursed':'')+(col===0?' west':'')+(col===n-1?' east':'')+(row===0?' north':'')+(row===n-1?' south':'');
      if(d)cls+=' occupied'+(choice?.type==='doll'&&choice.key===d.id?' assigned':'');
      text=(Atelier.formation(s,i)?'<span class="linked">✦</span>':'')+
        (p.tool?'<span class="thing">'+furnitureArt(p.tool)+'</span>':d?'':icon('plus'))+
        (d?portrait(d.id):'')+
        (i===p.anchor&&n>1?'<i class="direction">'+plateMark(p.kind)+t.period+'</i>':'')+
        (p.curse&&i===p.anchor?'<i class="hex">−'+(p.curse*20)+'%</i>':'')+
        (d?'<i class="amount">'+d.energy+'</i>':'');
    }
    const label=code+' '+(p?TILES[p.kind].name+' '+(TOOLS[p.tool]?.name||'빈칸'):'빈 땅')+(d?' '+d.name:'');
    return btn('cell:'+i,text,cls,cellHint(i)+' aria-label="'+label+'"'+disable(smallBoard()&&!p));
  }).join('');
  const axis=labels=>[...labels].map(c=>'<span>'+c+'</span>').join('');
  return `<div class="boardFrame"><div class="columns">${axis(smallBoard()?'BCD':'ABCDE')}</div><div class="rows">${axis(smallBoard()?'234':'12345')}</div><div class="board">${squares}</div></div>`;
}
function requestCard(){
  const o=current();
  const passed=s.history.filter(h=>h.ok).length,needed=Math.ceil(o.days/2);
  const quota=s.lab.rank===2?(passed>=needed?'달성일 ✓':'달성일 '+passed+'/'+needed):'';
  return `<section class="framed orderCard">
    <div class="client" ${hint(o.title,o.trait,quota&&rankInfo().desc)}>${guestSprite(s.order)}<b>${o.guest}</b> ${quota?'<small>'+quota+'</small>':''}</div>
    <div class="between total">${icon('star')} 신앙 <span><b>${s.faith}</b> / ${goal()}</span></div>
    <div class="meter"><i style="width:${Math.min(100,s.faith/goal()*100)}%"></i></div>
    ${trialBlock()}
    ${level()===5&&s.phase==='day'?taskBlock():''}
  </section>`;
}
function shelfPanel(){
  if(smallBoard())return introShelf();
  if(!editable())return '';
  const compact=level()<=4;
  if(compact&&!trayOpen)return btn('tray',icon('grid')+' 도구함 열기','blue');
  const tiles=shelf==='plate', keys=tiles?Object.keys(current().stock):Object.keys(current().supply).filter(k=>G.isRest(k)===(shelf==='furn'));
  return `<section class="framed inventory">
    ${compact?btn('tray',icon('close')+' 도구함 닫기','plain mini'):''}
    <div class="tabs">${[['machine','기구'],['furn','가구'],['plate','타일']].map(([k,label])=>btn('tab:'+k,label,shelf===k?'on':'')).join('')}</div>
    <div class="stock">${keys.filter(k=>G.count(s,k)>0).map(k=>{
      const n=G.count(s,k), type=tiles?'tile':'tool', tag=tiles?sizeName(k):TOOLS[k].tag;
      const art=tiles?'<span class="token '+k+'">'+plateMark(k)+'</span>':furnitureArt(k);
      return btn('pick:'+type+':'+k,art+'<span><small>'+tag+'</small>'+(tiles?TILES[k].name:TOOLS[k].name)+'</span><b>'+n+'</b>',
        'stockItem '+(choice?.key===k?'on':'')+(n?'':' empty'),(tiles?tileHint(k):toolHint(k))+' draggable="true"');
    }).join('')}</div>
    ${keys.some(k=>G.count(s,k)>0)?'':'<small>모두 배치했어요.</small>'}
  </section>`;
}
function crew(){
  return `<section class="framed crew">
    ${s.dolls.map(d=>btn('pick:doll:'+d.id,portrait(d.id)+
      '<span class="dollInfo"><span class="between"><b>'+d.name+'</b>'+(!smallBoard()&&d.focus<=2?'<small class="tired">집중 '+d.focus+'</small>':'')+'</span>'+energy(d)+
      (!smallBoard()&&statusLine(d)?'<small>'+statusLine(d)+'</small>':'')+'</span>',
      'worker '+(choice?.type==='doll'&&choice.key===d.id?'on ':'')+(d.energy?'':'spent'),dollHint(d)+' draggable="'+active()+'"')).join('')}
  </section>`;
}
function message(){
  return ({tile:'왼쪽 위 칸을 선택하세요.',tool:'놓을 칸을 선택하세요.',doll:'옮기거나 맞바꿀 칸을 선택하세요.',move:'옮길 칸을 선택하세요.',shift:'새 판의 왼쪽 위 칸을 선택하세요.'})[choice.type];
}
function detail(){
  if(timer)return '';
  if(!choice&&cell===null)return s.history.at(-1)?.log[0]?.positions&&!s.turn?
    btn('repeat',icon('reset')+' 어제 동선 반복','blue wide',hint('어제의 이동과 제작 순서를 반복','오늘의 재료, 집중, 저주와 배치를 적용합니다.')):'';
  const p=s.board[cell],d=seat(cell);
  const picked=choice&&({doll:s.dolls[choice.key]?.name,tool:TOOLS[choice.key]?.name,tile:TILES[choice.key]?.name,move:'도구 이동',shift:'판 이동'})[choice.type];
  const title=picked||LOC[cell]+' · '+(TOOLS[p?.tool]?.name||TILES[p?.kind]?.name||'빈 땅');
  let body=choice?'<p>'+message()+'</p>':'';
  if(!choice&&cell!==null){
    if(!p)body='<p>'+(editable()?'타일 목록에서 크기를 고르고 빈 땅을 누르세요.':'내일 첫 턴 전에 타일을 놓을 수 있습니다.')+'</p>';
    else{
      const slots=[];
      if(d)slots.push(btn('pick:doll:'+d.id,d.name+' 이동','mini',disable(s.moved)));
      if(p.tool==='craft')slots.push(btn('recipes',G.RECIPES[p.recipe].name+' 변경','mini blue'));
      if(editable()){
        if(p.tool)slots.push(btn('move','도구 이동','mini'),btn('take','회수','mini'));
        slots.push(btn('shift','판 이동','mini'),btn('remove','판 회수','mini'));
        const alt=Object.keys(current().stock).find(k=>k!==p.kind&&TILES[k].size===TILES[p.kind].size&&G.count(s,k));
        if(alt)slots.push(btn('swap:'+alt,TILES[alt].name+' 전환','mini blue',tileHint(alt)));
      }
      const bonus=highlights().filter(f=>f.cells.includes(cell)).map(f=>'<small>✦ '+f.name+' · '+f.text+'</small>').join('');
      body='<p>'+TILES[p.kind].name+' · '+(p.tool?TOOLS[p.tool].tag:'빈칸')+(p.curse?' · 저주 '+p.curse:'')+'</p>'+bonus+'<div class="wrap">'+slots.join('')+'</div>';
    }
  }else if(choice?.type==='doll'){
    const x=s.dolls[choice.key];body='<p>'+x.trait+' · '+message()+'</p>';
  }
  return `<section class="framed detail"><div class="between"><h3>${title}</h3>${btn('cancel',icon('close'),'plain','aria-label="선택 해제"')}</div>${body}</section>`;
}
function result(){
  const last=s.phase==='done',ok=last?s.result!=='납품 실패':s.faith>=goal();
  const canRewind=last&&!ok&&s.dawn&&(s.lab.rank!==2||s.history.slice(0,-1).filter(h=>h.ok).length+1>=Math.ceil(s.day/2));
  const note=last?afterword():level()===4?'부품 하나로 내일의 기도를 강화하세요.':'';
  return `<section class="framed summary">
    <h2>${last?s.result:s.day+'일차 종료'}</h2>
    ${note?'<p>'+note+'</p>':''}
    ${canRewind?btn('rewind','마감일 다시 하기','primary wide'):''}
    ${btn(last?(ok?'return':'retry'):'tomorrow',(last?(ok?(s.order===10?'자유 주문 열기':'다음 손님'):(s.dawn?'첫날부터 다시':'다시 도전')):'다음 날')+icon('next'),canRewind?'plain wide':'primary wide')}
    ${last?btn(ok?'retry':'return',ok?'다시 도전':'카운터로','plain wide'):''}
  </section>`;
}
function controls(){
  if(stage())return '';
  return `<div class="controls">
    ${btn('undo',icon('undo'),'squareBtn','aria-label="되돌리기" '+hint('되돌리기','오늘의 마지막 동작을 취소합니다.')+' '+disable(!undo.length||timer))}
    ${btn('tick',gear+' 한 턴 돌리기','primary',disable(timer||restrictWind()))}
    ${level()>=4?btn('auto',timer?'멈추기':'자동 가동','blue'):''}
  </div>`;
}
function play(){
  return `<div class="layout">
    <aside class="leftCol">${requestCard()}${shelfPanel()}</aside>
    <section class="stage">
      <div class="between day"><span>${icon('sun')} ${s.day}일차 <small>/ ${current().days}일</small></span><small>${stage()?'':(s.turn+1)+'턴'+(s.moved?' · 이동 완료':'')}</small></div>
      ${board()}${controls()}
    </section>
    <aside class="rightCol">${stage()?result():crew()+promptCard()+(smallBoard()||coached()&&guideStep()&&cell===null?'':detail())}</aside>
  </div>`;
}
function render(){
  tip.hidden=true;
  const scene=['counter','bench'].includes(s.phase);
  app.className=(scene?'story':'game')+(smallBoard()?' intro':'')+' level'+level();
  app.innerHTML=header()+(scene?characterScene():play());
  cue();
}
function modal(title,body){
  dialog.className='';
  tip.hidden=true;
  if(timer){stop();render();}
  dialog.innerHTML=`<div class="between title"><h2 id="modal-title">${title}</h2>${btn('close',icon('close'),'plain','aria-label="닫기"')}</div>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.append(tip,toast);dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{tip.hidden=true;document.body.append(tip,toast);});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
function guide(){
  if(lesson()){lessonGuide();return;}
  const t=Atelier.trial(s);
  modal(current().guest+'의 주문',`<p>${current().trait}</p>
    <h3>마감 신앙 ${goal(current().days)}</h3><p>${rankInfo().desc}</p>
    ${t?'<h3>'+t.name+' '+t.need+'회</h3><p>'+t.tip+'</p><details><summary>배치 힌트</summary><p>'+t.hint+'</p></details>':''}
    <details><summary>조작법</summary><p>첫 턴 전에 도구를 배치하세요. 가동 후에는 턴마다 인형 한 체를 옮기거나 맞바꿀 수 있어요. 마우스를 올리거나 길게 누르면 속성이 나타나요.</p></details>`);
}
function history(){
  const records=s.history.slice();
  if(active())records.push(s);
  modal('태엽 기록',records.reverse().map(r=>`<h3>${r.day}일차 · 신앙 ${r.faith}</h3>${r.log.map(l=>'<p>'+l.turn+'턴 · 신앙 '+l.faith+'<br>'+l.entries.map(esc).join('<br>')+'</p>').join('')}`).join(''));
}
function recipes(){
  modal('물품 선택',`<p>작업한 인형이 가진 실타래 ${Atelier.has(s,"spindle")?1:2}개를 사용합니다.</p>`+
    Object.entries(G.RECIPES).map(([k,r])=>btn('recipe:'+k,'<span><b>'+r.name+'</b>'+r.desc+'</span>','option '+(s.board[cell].recipe===k?'on':''))).join(''));
}
function profile(id){
  const d=s.dolls[id];
  if(smallBoard()){modal(d.name,portrait(d.id)+'<p>남은 작업 '+d.energy+' / '+d.max+'회</p><p>'+current().brief+'</p>');return;}
  modal(d.name,portrait(d.id)+'<p>'+d.trait+'</p><p>에너지 '+d.energy+' / '+d.max+' · 집중 '+d.focus+' / 5</p><p>실타래 '+d.material+'개 · '+(statusLine({...d,material:0})||'별도 효과 없음')+'</p>');
}
function choose(type,key,draw=true){
  if(!active()||timer)return;
  if(type==='doll'&&smallBoard()&&(s.turn||level()===1)){if(draw)profile(key);return;}
  if(type==='doll'&&s.moved){notify('이번 턴의 수동 이동을 이미 사용했어요.');return;}
  if((type==='tile'||type==='tool')&&!G.count(s,key)){
    const pos=s.board.findIndex(p=>p&&(type==='tile'?p.kind:p.tool)===key);
    if(pos>=0){
      if(!draw){choice={type:type==='tile'?'shift':'move',key:pos};return;}
      choice=null;cell=pos;render();notify('보드에서 선택했어요. 이동 또는 회수를 눌러 주세요.');
    }
    return;
  }
  cell=null;
  choice=draw&&choice?.type===type&&choice.key===key?null:{type,key};
  if(draw)render();
}
function selectCell(i){
  if(timer)return;
  if(active()&&smallBoard()){
    if(level()===1){
      if(choice?.key==='bed'&&i===13)commit(()=>G.place(s,i,'bed'),true);
      else if(!s.board[13].tool)notify('황동 침대를 고르고 기도대 오른쪽 빈칸을 눌러 주세요.');
      return;
    }
    if(s.turn)return;
    if(!choice&&seat(i)){choose('doll',0);return;}
    if(choice?.type==='doll'&&i!==(level()===0?12:6)){
      if(seat(i)){clearSelection();render();}
      else notify('실 잣는 틀에서 시작해 보세요.');
      return;
    }
  }
  if(active()&&!choice&&level()===3&&s.turn===0&&i===6&&seat(i)?.id===0){choose('doll',0);return;}
  if(!choice||stage()){
    cell=i;
    if(!s.board[i]&&editable()){shelf='plate';trayOpen=true;}
    render();return;
  }
  const {type,key}=choice;
  const ops={
    move:()=>{
      const a=s.board[key],b=s.board[i];
      if(!b)throw Error('도구를 옮길 타일을 선택하세요.');
      [a.tool,b.tool]=[b.tool,a.tool];
      [a.recipe,b.recipe]=[b.recipe,a.recipe];
    },
    shift:()=>G.movePlot(s,key,i),
    doll:()=>G.deploy(s,key,i),
    tile:()=>G.plot(s,i,key),
    tool:()=>G.place(s,i,key)
  };
  if(commit(ops[type],true,type==='tool'&&key==='craft'?i:null)&&type==='tile'){shelf='machine';render();}
}
function runTurn(){
  if(!active()||restrictWind())return;
  let before,mirrors=[],jobs;
  const start=app.querySelector('.board').getBoundingClientRect();
  if(!commit(()=>{
    if(repeating)G.follow(s);
    before=s.dolls.map(d=>d.pos);
    for(const p of G.anchors(s).filter(p=>p.kind==='mirror')){
      for(let j=p.anchor;j<=p.anchor+10;j+=5){
        const a=s.board[j].tool,b=s.board[j+2].tool;
        if(a!==b&&(!a||G.isRest(a))&&(!b||G.isRest(b))){
          if(a)mirrors.push([j,j+2]);
          if(b)mirrors.push([j+2,j]);
        }
      }
    }
    jobs=G.tick(s);
  },true))return;
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const squares=app.querySelectorAll('.square');
    for(const [from,to] of mirrors){
      squares[to].querySelector('.thing').animate([
        {translate:(from-to)*start.width/5+'px 0px',opacity:.6},
        {translate:'0px 0px',opacity:1}
      ],{duration:415,delay:450,fill:'backwards',easing:'ease-out'});
    }
    for(const d of s.dolls){
      const size=smallBoard()?3:5;
      const from=before[d.id],dx=(from%5-d.pos%5)*start.width/size,dy=(Math.floor(from/5)-Math.floor(d.pos/5))*start.height/size;
      const obj=app.querySelector('.board .m'+d.id);
      if(dx||dy)obj.animate([{translate:dx+'px '+dy+'px',scale:1.08},{translate:'0px 0px',scale:1}],{duration:400,delay:450,fill:'backwards',easing:'ease-out'});
      const job=jobs.find(j=>j.id===d.id);
      if(job)enact(obj,squares[from],job);
    }
  }
}
function visit(index){
  if(!orderIds().includes(index))return;
  stop();clearSelection();shelf='machine';trayOpen=false;commit(()=>{s=G.initial(index,s.look,s.lab);});dialog.close();
}
function handle(action){
  const [a,b,k]=action.split(':'),n=Number(b);
  switch(a){
    case 'close':dialog.close();break;
    case 'orders':orderList();break;
    case 'list':orderList(b==='free');break;
    case 'guide':guide();break;
    case 'guidance':s.lab.quiet=!s.lab.quiet;persist();render();dialog.close();break;
    case 'style':openProfiles();break;
    case 'custom':case 'saveLook':case 'randomLook':customAction(a,b,k);break;
    case 'tune':tune();break;
    case 'rank':case 'skill':case 'seal':case 'applyTune':settingsAction(a,b);break;
    case 'journal':s.checked=true;persist();render();journal();break;
    case 'effects':effects();break;
    case 'task':s.checked=true;persist();render();taskDetail();break;
    case 'trial':trialDetail();break;
    case 'part':case 'reroll':case 'skipPart':shopAction(a,b);break;
    case 'profile':profile(n);break;
    case 'prev':visit(browse(-1));break;
    case 'nextGuest':visit(browse(1));break;
    case 'visit':visit(n);break;
    case 'reset':
      modal('카운터로 돌아갈까요?','<p>진행 중인 주문은 초기화됩니다. 조수 외형과 완료한 주문 기록은 유지됩니다.</p>'+btn('visit:'+s.order,'카운터로 돌아가기','primary wide'));break;
    case 'return':visit(s.result==='납품 실패'?s.order:nextOrder());break;
    case 'retry':visit(s.order);break;
    case 'rewind':commit(()=>{s=G.retryFinal(s);});break;
    case 'accept':commit(()=>{s.seed=Math.floor(Math.random()*4294967296);G.accept(s);});break;
    case 'tomorrow':partShop();break;
    case 'start':commit(()=>G.start(s));break;
    case 'tray':trayOpen=!trayOpen;clearSelection();render();break;
    case 'tab':shelf=b;choice=null;render();break;
    case 'pick':if(stage())profile(+k);else choose(b,b==='doll'?+k:k);break;
    case 'cell':selectCell(n);break;
    case 'move':choose('move',cell);break;
    case 'shift':choose('shift',cell);break;
    case 'swap':commit(()=>G.changePlate(s,cell,b),true,cell);break;
    case 'remove':commit(()=>G.removePlot(s,cell),true);break;
    case 'take':commit(()=>G.place(s,cell,null),true,cell);break;
    case 'recipes':recipes();break;
    case 'recipe':commit(()=>G.recipe(s,cell,b),true,cell);dialog.close();break;
    case 'history':history();break;
    case 'cancel':clearSelection();render();break;
    case 'tick':runTurn();break;
    case 'auto':case 'repeat':
      if(timer){stop();render();}
      else{repeating=a==='repeat';timer=setInterval(runTurn,1250);runTurn();}
      break;
    case 'undo':if(undo.length){const prev=undo.pop();prev.lab.quiet=s.lab.quiet;s={...prev,look:s.look};clearSelection();persist();render();}break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');
  if(b&&!b.disabled)handle(b.dataset.action);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open){stop();clearSelection();render();}
});
function clearFootprint(){
  app.querySelectorAll('.footprint').forEach(square=>square.classList.remove('footprint'));
  app.querySelectorAll('[data-route]').forEach(square=>delete square.dataset.route);
}
function previewFootprint(el){
  clearFootprint();
  if(!active()||timer||dialog.open)return;
  const action=el.dataset.action||'';
  const worker=action.startsWith('pick:doll:')?s.dolls[+action.split(':')[2]]:null;
  if(!worker&&!action.startsWith('cell:'))return;
  const i=worker?worker.pos:+action.split(':')[1];
  const key=choice?.type==='tile'?choice.key:choice?.type==='shift'?s.board[choice.key].kind:null;
  const cells=key?G.area(i,key):[i,...highlights().filter(f=>f.cells.includes(i)).flatMap(f=>f.cells)];
  const squares=app.querySelectorAll('.square');
  for(const j of cells)squares[j].classList.add('footprint');
  const d=worker||(choice?.type==='doll'?s.dolls[choice.key]:seat(i));
  if(!key&&routeTip(d,i)){
    for(const step of G.forecast(s,d.id,i)){
      const target=squares[step.pos];
      target.dataset.route=[target.dataset.route,step.turn].filter(Boolean).join('·');
    }
  }
}
app.addEventListener('dragstart',e=>{
  const b=e.target.closest('[data-action^="pick:"]');
  if(!b||!active()||timer){e.preventDefault();return;}
  const [,type,k]=b.dataset.action.split(':');
  choice=null;choose(type,type==='doll'?+k:k,false);
  if(!choice){e.preventDefault();return;}
  dragging=true;tip.hidden=true;
  e.dataTransfer.setData('text/plain',k);
});
app.addEventListener('dragover',e=>{
  const sq=e.target.closest('.square');
  if(dragging&&sq){e.preventDefault();previewFootprint(sq);}
});
app.addEventListener('drop',e=>{
  const sq=e.target.closest('.square');
  if(!dragging||!sq)return;
  dragging=false;e.preventDefault();selectCell(+sq.dataset.action.split(':')[1]);
});
app.addEventListener('dragend',()=>{if(dragging){dragging=false;clearSelection();render();}});

