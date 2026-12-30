'use strict';
// A single cue follows the player's current selection, including after undo or reload.
const level=()=>Atelier.level(s);
const lesson=()=>Atelier.lesson(s);
const smallBoard=()=>level()<3;
const coached=()=>!!lesson()&&!s.lab.quiet&&!s.lab.book[s.order]?.won;
function guestSprite(i){
  const id=ORDERS[i].sprite??((ORDERS[i].art||i+1)+4)%8;
  return '<i class="visitorSprite atlas'+Math.floor(id/4)+' v'+id%4+'" role="img" aria-label="'+ORDERS[i].guest+'"></i>';
}
const orderIds=()=>G.available(s.lab);
const freeIndex=i=>G.freeIds.indexOf(i);
const badge=i=>freeIndex(i)>=0?'자유 주문 '+number(freeIndex(i)+1):'주문 '+number(i-2);
const browse=step=>G.freeIds[(freeIndex(s.order)+step+G.freeIds.length)%G.freeIds.length];
const nextOrder=()=>!lesson()?browse(1):level()===Lessons.length-1?G.freeIds[0]:s.order+1;
function guideStep(){
  if(!active()||timer||!lesson()||trayOpen)return null;
  const n=level(),d=s.dolls[0];
  const wind=(title,body)=>['tick',title,body];
  const moveTo=(i,title,text)=>choice?.type==='doll'?
    ['cell:'+i,title,text]:['cell:'+d.pos,'단추를 눌러 주세요',n===0?'책이 펼쳐진 기도대에서 신앙을 모아요.':n===2?'시작할 칸을 정하면 판이 알아서 돌아가요.':'두 인형이 동시에 기도하면 합주가 발동해요.'];
  if(n===0){
    if(!s.turn&&d.pos!==12)return moveTo(12,'기도대를 눌러 주세요','단추를 책이 펼쳐진 칸으로 옮겨요.');
    return s.turn?wind('한 번 더 돌려 주세요','신앙 '+s.faith+'을 모았어요. 에너지를 다 쓰면 하루가 끝나요.'):
      wind('태엽을 돌려 보세요','파란 칸 하나로 한 번 일해요. 오늘은 두 번 기도할 수 있어요.');
  }
  if(n===1){
    if(!s.turn&&!s.board[13].tool)return choice?.key==='bed'?
      ['cell:13','오른쪽 빈칸을 눌러 주세요','기도대 양쪽에 가구를 놓아 보세요.']:
      ['pick:tool:bed','황동 침대를 골라 주세요','기도대 왼쪽에는 이미 의자가 있어요.'];
    return wind('양쪽의 쉼터',s.turn?'한 번 더 기도하면 목표에 도달해요.':'가구 사이에 놓인 기도대는 기본 신앙이 2 늘어요.');
  }
  if(n===2){
    if(!s.turn&&d.pos!==6)return moveTo(6,'실 잣는 틀을 눌러 주세요','파란 판이 매 턴 시계 방향으로 돌아가요.');
    return [
     wind('실타래를 만들어요','첫 작업을 마치면 단추가 연금 작업대로 옮겨 가요.'),
     wind('별빛 향을 빚어요','단추가 가져온 실타래로 다음 기도의 신앙을 두 배로 높여요.'),
     wind('기도로 마무리해요','한 인형이 생산, 제작, 기도를 차례로 마치면 황금실 보너스가 8 더해져요.')
    ][s.turn];
  }
  if(n===3&&s.turn===0&&d.pos===6&&s.board[11]?.tool==='prayer'&&(!choice||choice.type==='doll'&&choice.key===0))return moveTo(11,'B3 기도대를 눌러 주세요','잉크는 기도 전에 저주를 지워요.');
  if(n===3&&s.turn===0)return wind('합주를 들어 보세요','두 기도대에 인형을 한 체씩 놓고 태엽을 돌리세요.');
  return null;
}
function restrictWind(){
  if(!smallBoard()||s.turn)return false;
  return level()===1?!s.board[13].tool:s.dolls[0].pos!==(level()===0?12:6);
}
function cue(){
  if(!coached())return;
  const n=level();
  let a='';
  if(s.phase==='counter'){
    if(n===3||n===6)a=s.tuned?'accept':'tune';
    if(n===7)a=s.checked?'accept':'journal';
  }else if(s.phase==='night'&&n===4)a='tomorrow';
  else if(active()&&!timer){
    if(n===4&&!s.turn&&!trayOpen&&G.count(s,'prayer')>0)a='tray';
    else if(n===5&&s.day===1&&s.turn===0&&!s.checked)a='task';
    else a=guideStep()?.[0];
  }
  if(!a)return;
  const el=app.querySelector('[data-action="'+a+'"]');
  if(!el||el.disabled)return;
  el.classList.add('cue');
  if($('nextInstruction'))el.setAttribute('aria-describedby','nextInstruction');
}
function promptCard(){
  const step=coached()&&guideStep();
  if(!step)return '';
  return '<section class="framed coach" id="nextInstruction" aria-live="polite"><h3>'+step[1]+'</h3><p>'+step[2]+'</p></section>';
}
function introShelf(){
  if(level()!==1||s.board[13].tool||s.turn)return '';
  return '<section class="framed inventory starterBed"><h3>가구</h3>'+
    btn('pick:tool:bed',furnitureArt('bed')+'<span>황동 침대</span><b>1</b>','stockItem '+(choice?.key==='bed'?'on':''),hint('황동 침대','기도대 반대편을 채울 가구예요.')+' draggable="true"')+'</section>';
}
function guestSettings(){
  if(level()<3)return '';
  const text=level()<6?'특기 설정':rankInfo().name+' · 특기 설정';
  return btn('tune',gear+text+' '+icon('right'),'tuneBtn','aria-label="'+(level()<6?'공방 특기 설정':'난이도와 공방 특기 설정')+'"');
}
function sceneFoot(){
  if(s.phase!=='counter'||lesson())return '';
  return '<div class="browse">'+btn('prev',icon('left'),'round','aria-label="이전 손님"')+
    '<b>'+number(freeIndex(s.order)+1)+'</b> / '+number(G.freeIds.length)+' '+btn('nextGuest',icon('right'),'round','aria-label="다음 손님"')+'</div>';
}
function afterword(){
  if(s.result==='납품 실패'){
    const t=Atelier.trial(s);
    const reasons=[];
    if(s.faith<goal())reasons.push('마감 신앙이 '+(goal()-s.faith)+' 부족해요.');
    if(t&&!t.done)reasons.push(t.name+' 미완료');
    if(s.lab.rank===2&&s.history.slice(0,-1).filter(h=>h.ok).length+1<Math.ceil(s.day/2))reasons.push('명장에 필요한 목표 달성일이 부족해요. 첫날부터 다시 도전하세요.');
    return reasons.join(' ');
  }
  if(s.newSeal)return Atelier.seals[s.order<3?s.order:s.order-8][0]+' 획득';
  if(lesson()&&level()===7)return '자유 주문이 열렸어요.';
  return '';
}
function orderList(free=!lesson()){
  const ids=orderIds();
  const item=i=>{
    const o=ORDERS[i],record=s.lab.book[i];
    return btn('visit:'+i,guestSprite(i)+'<span><small>'+o.guest+' · '+o.days+'일</small><b>'+o.title+(record?.won?' ✓':'')+
      '</b></span>','option '+(i===s.order?'on':''),hint(o.guest,o.trial?.name||o.topic,record?.won&&'최고 신앙 '+record.best));
  };
  const pages=ids.includes(0)?'<div class="tabs">'+btn('list:learn','입문 주문',free?'':'on')+
    btn('list:free','자유 주문',free?'on':'')+'</div>':'';
  const list=ids.filter(i=>(freeIndex(i)>=0)===free);
  modal('주문 목록',pages+'<div class="orderGrid '+(list.length>3?'multiple':'')+'">'+list.map(item).join('')+'</div>');
  const here=dialog.querySelector('.option.on');
  if(here&&here.offsetTop+here.offsetHeight>dialog.clientHeight)here.scrollIntoView({block:'nearest'});
}
function lessonGuide(){
  const n=level(),o=current();
  const topics=[
    ['인형과 태엽','인형을 누른 뒤 기도대를 누르세요. 태엽을 한 번 돌리면 파란 에너지 한 칸을 쓰고 신앙을 얻습니다. 모든 인형이 에너지를 다 쓰면 하루가 끝납니다.'],
    ['배치 조합','가구 두 개 사이에 기도대를 놓으면 기본 신앙이 2 늘어요. 별 표시가 있는 칸을 살펴보세요.'],
    ['연쇄 작업','파란 판 위의 인형은 매 턴 시계 방향으로 돌아요. 한 인형이 같은 날 실타래 생산 → 향 제작 → 기도를 마치면 신앙 8을 더 얻어요.'],
    ['공방 특기','주문 전 두 특기를 고르세요. 합주는 두 인형이 함께 기도할 때, 정화는 청소로 저주를 지울 때 발동해요. 첫 턴 전에는 도구를 옮길 수 있어요.'],
    ['밤의 부품','밤에 부품을 하나 고르면 남은 제작일에 적용돼요. 신앙은 매일 새로 모으고, 마지막 날 목표를 채우면 납품합니다.'],
    ['오늘의 부탁','붉은 주문서의 부탁은 선택 사항이에요. 달성하면 부품을 한 번 다시 뽑거나 마지막 날 신앙 5를 얻어요.'],
    ['난이도와 마감',rankInfo().desc+' 일별 목표는 '+goalLine()+'입니다. 인형을 고른 뒤 회전판에 마우스를 올리거나 길게 누르면 턴별 도착 칸이 표시돼요.'],
    ['수첩과 기념품','공방 수첩에 손님별 납품 결과가 남습니다. 주문을 받기 전에 기념품 하나를 골라 장착할 수 있어요.']
  ];
  modal(badge(s.order)+' · '+o.title,'<h3>'+o.topic+'</h3><p>'+o.brief+'</p><p>'+topics[n][1]+'</p>'+
   (n?'<details><summary>앞에서 배운 내용</summary>'+topics.slice(0,n).map(([title,body])=>'<h3>'+title+'</h3><p>'+body+'</p>').join('')+'</details>':'')+
   '<p>마우스를 올리거나 길게 누르면 자세한 설명이 나와요.</p>'+btn('guidance',s.lab.quiet?'길잡이 켜기':'길잡이 끄기','wide blue'));
}


function trialBlock(){
  const t=Atelier.trial(s);
  if(!t)return '';
  const last=s.day===current().days;
  return btn('trial','<span><small>'+(last?'오늘 필수':'마지막 날 필수')+'</small>'+
    (t.done?'✓ ':'')+t.name+'</span><b>'+t.got+' / '+t.need+icon('right')+'</b>',
    'trial'+(t.done?' met':''),hint(t.name,t.tip,'눌러서 배치 힌트를 확인하세요.'));
}
function trialDetail(){
  const t=Atelier.trial(s);
  modal('마지막 날의 납품 조건','<h3>'+t.name+' · '+t.need+'회</h3><p>'+t.tip+
   '</p><p>신앙과 조건은 매일 새로 집계합니다. 마지막 날에는 신앙 '+goal(current().days)+' 이상을 모으고 이 조건도 달성하세요.</p>'+
   (s.lab.rank===2?'<p>명장은 전체 제작일의 절반 이상 신앙 목표에 도달해야 해요.</p>':'')+
   '<details><summary>배치 힌트 보기</summary><p>'+t.hint+'</p></details>'+
   btn('close','확인','primary wide'));
}
