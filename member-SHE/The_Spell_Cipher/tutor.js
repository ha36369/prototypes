'use strict';
/* ---------- 모자 조력자 ----------
   한 번에 한 문장, 한 번에 한 가지. 해야 할 곳만 밝히고 손가락이 움직임을 보여 준다.
   배우는 동안에는 밝은 곳만 눌리고, 해내면 바로 다음으로 넘어간다. 그 뒤로는 막혔을 때만 말한다. */
let T=null,typing=null,clickWait=null,hatMood='';
const teaching=()=>!!T;
const vis=e=>e&&e.offsetParent!==null&&e.getBoundingClientRect().width>0;
const Q=s=>$$(s).find(vis);
function drawHat(m){if(m!=null)hatMood=m;$('#hatpic').innerHTML=svg(hatRaw(hatMood),'0 0 130 130','width="118" height="118"')}
function placeHat(x,y,left){const h=$('#hat');h.style.translate=`${x}px ${y}px`;h.classList.toggle('left',!!left)}
const homeSpot=()=>LAY.mirror?[18,742-178]:[1452,742-178];
function hatHome(){const h=$('#hat'),n=S.phase==='night';/* 평소에는 식탁 한쪽 구석 */const f=GEO.full||[AREA.x,AREA.x2],x=LAY.mirror&&!(n&&GEO.full)?f[0]+4:f[1]-122,y=n?AREA.y2-(GEO.full?112:124):640;GEO.col&&n?placeHat(AREA.x+14,634,false):n&&S.book?/* 식탁 귀퉁이의 재료를 가리지 않는다 */placeHat(LAY.mirror?AREA.x-54:AREA.x2-94,652,!LAY.mirror):placeHat(x,y,!LAY.mirror)}
/* 밝은 구멍과 겹치지 않는 자리에 모자를 세운다 */
function hatNear(holes){const c=[[AREA.x+24,560,0],[AREA.x+24,300,0],[AREA.x2-140,560,1],[AREA.x2-140,330,1],[60,740,0],[660,40,0],[1300,60,1]];const box=(p)=>p[2]?[p[0]-450,p[1],p[0]+118,p[1]+120]:[p[0],p[1],p[0]+570,p[1]+120];let best=c[0],bs=1e12;c.forEach((p,i)=>{const a=box(p);let o=i*40;if(a[0]<0||a[2]>1600)o+=60000;for(const h of holes)o+=Math.max(0,Math.min(a[2],h.x+h.w+14)-Math.max(a[0],h.x-14))*Math.max(0,Math.min(a[3],h.y+h.h+14)-Math.max(a[1],h.y-14));if(o<bs){bs=o;best=p}});placeHat(...best)}
function type(t){const p=$('#bubble p'),b=$('#bubble');clearInterval(typing?.id);b.style.display='block';b.classList.remove('more');$('#hat').classList.add('talk');let i=0;p.textContent=t;b.style.width='max-content';const w=b.offsetWidth;b.style.width=w+2+'px';p.textContent='';return new Promise(r=>{const end=()=>{clearInterval(typing.id);p.textContent=t;$('#hat').classList.remove('talk');typing=null;r()};typing={end,id:setInterval(()=>{i++;p.textContent=t.slice(0,i);if(i%2&&t[i-1]!==' ')tone((hatMood==='sly'?165:330)+((i*53)%5)*(hatMood==='sly'?14:46),.045,'triangle',.05);if(i>=t.length)end()},34)}})}
const hush=()=>{clearInterval(typing?.id);typing=null;$('#bubble').style.display='none';$('#hat').classList.remove('talk')};
class Stop{}
const tick=()=>new Promise((r,j)=>{const me=T;setTimeout(()=>T===me&&T?r():j(new Stop),70)});
/* 말하기. until 이 없으면 아무 곳이나 눌러 넘긴다 */
async function tell(text,{on=[],until,point,mood='talk',keep}={}){T.on=on;T.until=until;drawHat(mood);spotlight();await tick();hatNear(T.holes||[]);await type(text);if(T==null)throw new Stop;drawHat(mood==='talk'?'':mood);
 if(point)T.point=point;if(until){while(!until())await tick();if(curKey&&!keep)while(curKey)await tick()}else{$('#bubble').classList.add('more');await new Promise(r=>clickWait=r);if(T==null)throw new Stop}
 T.point=null;$('#point').style.display='none';hush()}
/* 구멍과 손가락은 매 순간 대상을 따라간다 */
function spotlight(){const d=$('#dim');if(!T){d.style.display='none';$('#point').style.display='none';return}d.style.display='block';const hs_=[];for(const o of T.on||[]){const e=typeof o==='function'?o():typeof o==='string'?Q(o):o;if(!e)continue;const r=e instanceof Element?rect(e):e;hs_.push({x:r.x-10,y:r.y-10,w:r.w+20,h:r.h+20})}if(curKey)hs_.push((({x,y,w,h})=>({x:x-6,y:y-6,w:w+12,h:h+12}))(rect($('#pop'))));T.holes=hs_;const hk=hs_.map(h=>[h.x,h.y,h.w,h.h].map(Math.round)).join();/* 자리가 그대로면 다시 그리지 않는다 */if(d.dataset.k!==hk){d.dataset.k=hk;$('#holes').innerHTML='<path d="M0 0H1600V900H0Z" fill="#fff"/>'+hs_.map(h=>`<path d="M${h.x+8} ${h.y}H${h.x+h.w-8}L${h.x+h.w} ${h.y+8}V${h.y+h.h-8}L${h.x+h.w-8} ${h.y+h.h}H${h.x+8}L${h.x} ${h.y+h.h-8}V${h.y+8}Z" fill="#000"/>`).join('')}
 const p=$('#point');if(T.point&&!drag&&!curKey&&!brews.size&&!flipping){const g=T.point.map(f=>{try{return typeof f==='function'?f():f}catch(e){return null}}).filter(Boolean).map(e=>e instanceof Element?(r=>[r.x+r.w/2,r.y+r.h*.55])(rect(e)):e);if(g.length){p.style.display='block';if(!p.firstChild||p.dataset.s!==STYLE){p.dataset.s=STYLE;p.innerHTML=svg(FINGER,'0 0 100 100','width="74" height="74"')}const t=performance.now()/1000;let x,y,s=1;if(g.length>1){const k=t%1.9/1.9,m=ease(c01((k-.15)/.55));x=g[0][0]+(g[1][0]-g[0][0])*m;y=g[0][1]+(g[1][1]-g[0][1])*m;p.style.opacity=k>.88?0:1;s=k>.12&&k<.76?.88:1}else{[x,y]=g[0];s=1+.1*Math.sin(t*7);y+=6*Math.sin(t*7);p.style.opacity=1}p.style.transform=`translate(${x-24}px,${y-4}px) scale(${s})`}else p.style.display='none'}else p.style.display='none'}
const FINGER=F(P,'M34 8C40 2 48 6 48 14L50 44C56 40 62 42 64 47C70 44 76 46 77 52C84 50 90 54 89 62C89 78 82 92 64 95C48 97 38 88 32 78C27 68 18 60 14 52C16 45 24 45 30 52L36 58L32 14Z')+l(K,2,'M50 46L51 58M64 49L64 60M77 53L76 62');
(function loop(){if(T)spotlight();requestAnimationFrame(loop)})();
/* 배우는 동안 밝은 곳 밖의 누름은 막고, 모자가 몸을 흔들어 알린다 */
for(const ev of ['pointerdown','click'])addEventListener(ev,e=>{if(!T||!e.isTrusted||$('#scene').style.display==='block')return;const t=e.target;if(t.closest?.('#panel,#skip,#bV,#bL,#bC,#bT,#bM'))return;
 if(clickWait){e.stopPropagation();e.preventDefault();if(ev==='click'){if(typing)typing.end();else{const f=clickWait;clickWait=null;sfx.lift();f()}}return}
 if(typing&&ev==='click')typing.end();const m=pt(e),ok=(T.holes||[]).some(h=>m.x>=h.x&&m.x<=h.x+h.w&&m.y>=h.y&&m.y<=h.y+h.h);if(!ok){e.stopPropagation();e.preventDefault();if(ev==='click'){$('#hat').classList.remove('poke');void $('#hat').offsetWidth;$('#hat').classList.add('poke');if(curKey)closePop()}}},true);
function endLesson(){T=null;clickWait=null;hush();$('#dim').style.display='none';$('#point').style.display='none';$('#skip').style.display='none';$('#hat').style.display='none'}

/* ---------- 밤마다 한 가지씩 ---------- */
const W=(w,pg)=>()=>Q(pg==null?`#bk .w[data-w="${w}"]`:`#bk [data-i="${pg}"] .w[data-w="${w}"]`),handOf=k=>()=>{const c=S.hand.findLast(c=>c.k===k);return c&&document.getElementById('c'+c.id)},pileOf=k=>()=>{for(const p of S.piles)for(const c of p.cards)if(c.k===k)return document.getElementById('c'+c.id)};
const brewSpot=()=>{const v=V(LAY.cx,LAY.cy);return[v.x,v.y]},brewBox=()=>{const a=V(LAY.cx-LAY.cr,LAY.cy-LAY.cr),b=V(LAY.cx+LAY.cr,LAY.cy+LAY.cr);return{x:Math.min(a.x,b.x-LAY.cr*2),y:a.y,w:LAY.cr*2,h:b.y-a.y}},onTable=k=>S.piles.find(p=>p.cards.some(c=>c.k===k));
async function showWord(w,page){while(flipping)await tick();if(LAY.mode==='one'){const i=entries().findIndex(e=>e.i===page&&e.t.split(' ').includes(w));if(i>=0&&S.ln!==i)lineTo(i)}else if(page!==S.page)await turn(page);for(let i=0;i<30&&(flipping||!W(w)());i++)await tick()}
const LESSON={
 async n1(){const t=S.tut;
  if(!t.book){await wait(500);await tell('드디어 누가 펼쳤네!',{mood:'wow'});await tell('난 이 책에 갇힌 모자야. 누가 오기만 기다렸지.',{mood:'sly'});await tell('걱정 마, 내가 도와줄게.',{mood:'happy'});
   await tell('책을 펼쳐 봐.',{on:['#tab'],point:['#tab'].map(s=>()=>Q(s)),until:()=>S.book});t.book=1;await wait(1100)}
  if(!S.notes.HOUSE){await showWord('HOUSE',0);await tell('그림 밑에 글자가 있어. 이건 집이지?',{on:[()=>W('HOUSE')()?.closest('.grid>div,.one')]});await tell('이 글자를 눌러 뜻을 적어 봐.',{on:[W('HOUSE')],point:[W('HOUSE')],until:()=>S.notes.HOUSE})}
  if(LAY.mode!=='one')await tell('같은 글자에는 저절로 적혀.',{on:[()=>$$('#bk .w[data-w="HOUSE"]')[1]],mood:'happy'});
  if(!S.notes.LIGHT){await showWord('LIGHT',0);await tell('그럼 이건? 틀려도 괜찮아.',{on:[()=>W('LIGHT')()?.closest('.grid>div,.one'),W('LIGHT')],point:[W('LIGHT')],until:()=>S.notes.LIGHT})}
  if(!S.notes['~LIGHT']){await showWord('~LIGHT',0);await tell('어? 아까 글자가 거꾸로 섰네.',{on:[()=>W('~LIGHT')()?.closest('.grid>div,.one'),W('~LIGHT')],point:[W('~LIGHT')],until:()=>S.notes['~LIGHT'],mood:'wow'})}
  /* 주는 글자 하나를 더 읽으면 첫 마법진이 하는 일을 안다 */
  if(!t.page){if(LAY.mode==='one')await tell('다음 문장으로 넘겨 봐.',{on:['.arw[data-ln="1"]'],point:[()=>Q('.arw[data-ln="1"]')],until:()=>S.page===1});else if(LAY.mode==='scroll')await tell('다음 쪽으로 굴려 봐.',{on:['#nav button[data-p="1"]','#book'],point:[()=>Q('#nav button[data-p="1"]')],until:()=>S.page===1});else if(stepOf()===1)await tell('책장 끝을 잡고 넘겨 봐.',{on:['.edge.n'],point:[()=>{const r=rect(Q('.edge.n'));return[r.x+r.w-24,r.y+r.h-70]},()=>{const r=rect($('#book'));return[r.x+r.w*.25,r.y+r.h-120]}],until:()=>S.page===1&&!flipping});t.page=1;await wait(300)}
  if(!S.notes.GIVE){await showWord('GIVE',1);await tell('물을 건네고 있네. 가운데 글자는 무슨 뜻일까?',{on:[()=>W('GIVE')()?.closest('.grid>div,.one'),W('GIVE')],point:[W('GIVE')],until:()=>S.notes.GIVE})}
  if(!S.done.length){await showWord('LIGHT',3);await tell('봐, 네가 적은 뜻이 여기도 있어. 빛을 주는 것!',{on:[()=>W('LIGHT',3)()?.closest('.sen,.one'),W('GIVE',3)],mood:'wow'});
   if(S.book){await tell('책은 덮고, 만들어 보자.',{on:['#tab'],point:[()=>Q('#tab')],until:()=>!S.book});await wait(500)}fillBase();sfx.drop();layout();await wait(700);
   await tell('풀을 마법진에 올려.',{on:[handOf('leaf'),brewBox],point:[handOf('leaf'),brewSpot],until:()=>(onTable('leaf')||S.done.length)&&!drag});
   await tell('이번엔 불!',{on:[handOf('coal'),brewBox],point:[handOf('coal'),brewSpot],until:()=>S.done.length});await wait(1900);await tell('등불이야! 이게 연성이야.',{mood:'happy',on:[handOf('lamp')]})}
  if(S.done.length<2){await tell('이제 아무거나 둘 올려 봐. 누르기만 해도 돼.',{on:[...RAW.map(handOf),brewBox],point:[handOf('water')],until:()=>S.done.length>1&&!brews.size,mood:'wow'});await wait(1700)}
  if(!t.back){await tell('만든 건 책에 그림으로 남아. 펴 볼까?',{on:['#tab'],point:[()=>Q('#tab')],until:()=>S.book});await wait(900);await showWord('LIGHT',3);const line=()=>W('LIGHT',3)()?.closest('.sen,.one');await tell('등불 줄이야. 그럼 앞의 두 글자는 풀과 불이겠지?',{on:[line],mood:'happy'});if(!S.notes.PLANT)await tell('첫 글자에 적어 둬. 다른 줄도 읽힐 거야.',{on:[line],point:[()=>line()?.querySelector('.w')],until:()=>S.notes.PLANT||S.notes.HEAT});t.back=1}
  t.sun=1;drawSide();T.free=1;await tell('더 섞어 봐도 돼. 해를 누르면 아침이 와.',{on:['#flip'],point:[()=>$('#flip')],until:()=>S.phase==='day'})},
 async d1(){const t=S.tut;await wait(700);const g='.guest';if(!S.orders[0].out){await tell('가게에 손님이 왔어. 밤길이 캄캄하대.',{on:[()=>Q(g)],mood:'wow'});await tell('빛을 주는 것을 건네줘.',{on:[handOf('lamp'),()=>Q(g)],point:[handOf('lamp'),()=>Q('.guest .who')],until:()=>S.orders[0].out});t.coin=1;while(!$('.guest.gone'))await tick()}
  t.coin=1;t.crate=1;drawSide();drawCrate();const m=()=>{const c=S.hand.find(isGood);return c&&document.getElementById('c'+c.id)};if(m()&&!S.soldMade)await tell('남은 건 수레에 팔아. 무엇이든 사 가.',{on:[...GOODS.map(handOf),'#crate'],point:[m,()=>Q('#crate')],until:()=>S.soldMade,mood:'happy'});
  t.shop=1;drawSide();await tell('동전으로 초를 사면 더 만들고, 쪽지를 사면 글자를 알게 돼.',{on:['#mid','#coin']});
  t.moon=1;drawSide();await tell('달을 누르면 다시 밤.',{on:['#flip'],point:[()=>$('#flip')],until:()=>S.phase==='night'})},
 async n2(){await wait(600);await tell('내일 올 손님들의 쪽지야. 짐승을 찾는 이도 있네?',{on:['#line'],mood:'wow'});await tell('재료는 하룻밤에 두 개씩만 있어.',{on:RAW.map(handOf)});await tell('그러니 연성은 네 번. 촛불 한 칸이 한 번이야.',{on:['#mid']});
  await tell('새 마법진이 떠올랐어. 아직 잠겨 있네.',{on:[()=>Q('.chip.c-beast')]});
  if(!S.book)await tell('책을 펴 보자.',{on:['#tab'],point:[()=>Q('#tab')],until:()=>S.book});await wait(900);while(flipping)await tick();if(LAY.mode==='one'){const i=entries().findIndex(e=>e.c==='beast');lineTo(i)}else if(S.page!==circAtPage('beast'))await turn(circAtPage('beast'));await wait(400);
  await tell('둘레의 글을 읽고, 글자마다 뜻을 적어 봐.',{on:[()=>Q('#bk .mc[data-c="beast"]')]});await tell('다 맞아야 켜져. 그림 있는 쪽을 뒤져 봐!',{on:[()=>Q('#bk .seats')],mood:'happy'})},
 async n3(){await wait(600);await tell('마법진이 하나 더 떠올랐어. 사람을 바꾼대.',{on:[()=>Q('.chip.c-body')],mood:'wow'})},
 async n4(){await wait(600);await tell('책의 마지막 쪽이 떠올랐어.',{on:['#tab'],mood:'worry'});await tell('숫자가 1이 되면 저주의 주인이 와. 거기 적힌 셋을 준비해.',{on:['#days']});await tell(`못 구하면 동전 ${PAY}개로 숫자를 7로 되돌릴 수 있대.`,{on:['#coin']})},
 async n7(){await wait(600);await tell('숫자가 1이야. 마지막 쪽의 셋, 다 있어?',{on:['#line'],mood:'worry'})},
 async d7(){await wait(900);await tell('왔어… 세 손에 하나씩 쥐여 줘.',{on:[()=>({x:290,y:120,w:870,h:560})],mood:'worry'})}};
async function lesson(){if(!S.started||S.ended)return;$('#hat').style.display='block';drawHat('');hatHome();hush();const k=S.phase==='day'?'d'+S.day:'n'+S.day;if(S.skip&&!/^[dn]7$/.test(k)||!LESSON[k]||S.tut['z'+k]){idle();return}
 camHome(true);const me=T={on:[]};$('#skip').style.display='block';try{if(armT)await armT;await LESSON[k]();S.tut['z'+k]=1;save()}catch(e){if(!(e instanceof Stop))throw e;return}
 if(T===me){T=null;$('#dim').style.display='none';$('#skip').style.display='none';hatHome();idle()}}

/* ---------- 배운 뒤: 필요할 때만 한마디 ---------- */
let lastAct=Date.now();addEventListener('pointerdown',()=>lastAct=Date.now(),true);
let chatId=0;async function chat(t,mood='talk',ms=3600){if(T||!S.started)return;const id=++chatId;drawHat(mood);hatHome();await type(t);await wait(ms);if(id===chatId&&!T){hush();drawHat('')}}
const once=(k,t,m)=>{if(!S.told[k]){S.told[k]=1;chat(t,m)}};
/* 모자를 누르면 도움말. 세 번에 한 번은 속내가 새고, 같은 말은 되풀이하지 않는다 */
async function slyChat(t){const id=chatId+1;await chat(t,'sly',2700);if(id===chatId&&!T&&S.started)chat(SLYBACK[id%SLYBACK.length],'happy',1500)}
function hatTalk(){const h=S.hat=S.hat||{n:0,s:[0,0,0]},l=daysLeft(),g=l>5?0:l>3?1:2;h.n++;if(h.n%3===0&&h.s[g]<SLY[g].length)slyChat(SLY[g][h.s[g]++]);else chat(advice());save()}
function emit(e){if(T)return;if(e==='night'&&(S.day===5||S.day===6)&&!S.told['z'+S.day]){S.told['z'+S.day]=1;const d=S.day;setTimeout(()=>{if(!T&&S.day===d&&S.phase==='night')slyChat(d===5?'3. 좋은 숫자야.':'이제 2네. 바람 냄새가 나는 것 같아.')},2700)}const n=S.done.length;if(e==='new'&&n===4)chat('같은 재료도 짝이 바뀌면 다른 게 돼!','happy',2400);if(e==='new'&&CIDS.some(c=>S.con===c&&recIds(c).every(i=>S.done.includes(i))))chat(`${CIRC[S.con].n}의 마법진은 다 만들어 봤어!`,'happy',2600);if(e==='wrong')once('wrong','틀려도 그게 무슨 일을 하는지 알게 됐어.');if((e==='new'||e==='made')&&goodN()>=S.cap)once('cap','선반이 꽉 찼어. 팔거나 버려야 또 만들 수 있어.');if(e==='day'&&S.graded){const n=S.graded;S.graded=false;setTimeout(()=>chat(`글자 ${n}개가 맞았어! 밤에 책을 봐.`,'happy'),900)}}
function advice(){const n=S.phase==='night';if(S.day>=7)return n?`책 ${pageNo(BOOK().length-1)}쪽에 적힌 셋을 준비해.`:'세 손에 하나씩 쥐여 줘.';if(!n){if(S.orders.every(o=>o.out))return S.hand.some(c=>isGood(c)&&!S.cartK.includes(c.k))&&S.cart<CART?'남은 건 수레에 팔 수 있어.':'준비됐으면 달을 눌러.';return S.hand.some(c=>isGood(c)&&S.orders.some(o=>!o.out&&fits(o,c.k)))?'맞는 게 손에 있어! 책에 뭐라고 적혔더라?':'맞는 게 없으면 수레에 팔고 달을 눌러.'}
 if(S.candle<=0)return'촛불이 다 탔어. 해를 눌러.';const c=circOpen().find(k=>!S.circ[k]);if(c&&S.told.ad!==S.day){S.told.ad=S.day;return`${pageNo(circAtPage(c))}쪽 마법진을 아직 못 켰어.`}
 const un=S.orders.find(o=>!S.hand.some(q=>isGood(q)&&fits(o,q.k)));if(!un)return'준비 끝! 해를 눌러.';return`‘${un.say}’ ${pageNo(recPage(ITEM[itemOf(un.key)].i))}쪽에 답이 있어.`}
let idleId;function idle(){clearInterval(idleId);(window.requestIdleCallback||setTimeout)(()=>{cloth(false,LAY);cloth(true,LAY)});idleId=setInterval(()=>{if(T||!S.started||$('#scene').style.display==='block')return;if(Date.now()-lastAct>40000){lastAct=Date.now();$('#hat').classList.remove('poke');void $('#hat').offsetWidth;$('#hat').classList.add('poke')}},2000)}
function wireHat(){$('#hat').onclick=e=>{if(!T&&e.target.id!=='skip')hatTalk()};$('#skip').onclick=e=>{e.stopPropagation();skipAll();lesson()}}

/* ---------- 시작 컷씬: 어둠 속 한 장면씩, 한 줄씩 ---------- */
const DESK=F(BR,'M0 40C200 30 500 34 800 40L800 130L0 130Z')+l(K,2,'M20 60C200 54 420 62 780 58M60 84C260 78 500 90 760 82');
const TABLE=F('#7a4d33','M10 50C100 44 260 44 350 50L346 66L16 66Z')+F(BR,'M36 66L52 66L46 150L34 150ZM310 66L326 66L330 150L316 150Z');
const FLASK=bub=>vessel(0,G)+(bub?C(G,44,-4,5)+C(G,58,-16,7)+C(G,40,-28,4):'');
const CHEST=F(BR,'M10 60C60 50 200 50 250 60L246 150C200 158 60 158 14 150Z')+F('#7a4d33','M10 60C20 20 60 8 130 8C200 8 240 20 250 60C200 68 60 68 10 60Z')+F(Y,'M116 54L146 54L144 86L118 86Z')+f(K,'M127 64L135 64L134 78L128 78Z')+l(K,3,'M50 14L46 154M210 14L214 154');
const HANDART=F(SN,'M30 190C28 150 20 120 26 92C22 70 18 40 24 24C30 14 38 20 40 34L46 78L48 20C50 6 62 6 63 20L66 76L74 18C78 6 90 10 88 24L84 80L98 42C104 32 114 38 111 50L100 100C104 118 100 134 98 150L104 190Z')+l(K,2,'M46 78C46 84 46 90 47 95M66 76L66 92M84 80L82 96');
const INKLINE=n=>['M60 190C54 170 72 160 62 140','M62 140C52 128 74 118 64 104M64 150C80 146 84 134 92 130','M64 104C54 92 56 60 52 44M64 104C72 84 80 60 82 40','M52 44C52 34 56 28 56 22M92 130C96 112 100 80 106 58'].slice(0,n).map(d=>l(K,6,d)+l(R,2,d)).join('');
const row=(n,g)=>Array.from({length:n},(_,i)=>g(i)).join('');
const CANDLES7=k=>row(7,i=>tr(i*62+10,0,0,1,F(P,'M4 60C14 63 26 63 36 60L37 118L3 118Z')+l(K,3,'M20 60L20 48')+(i<k?tr(4,14,0,.34,SP.HEAT):l(GR,3,'M20 44C14 36 26 28 20 18'))));
/* 층: 그림, 자리와 크기, 움직임. light: 불빛의 자리와 크기 */
/* 뒷골목의 연금술 가게 */
const ALLEY=f('#1b1922','M0 0H320V240H0Z')+f('#2c2833','M0 0H62V240H0ZM262 0H320V240H262Z')+l('#45404f',2,'M0 40H62M0 80H62M0 120H62M0 160H62M0 200H62M262 40H320M262 80H320M262 120H320M262 160H320M262 200H320M30 0V40M14 40V80M44 80V120M20 120V160M40 160V200M290 0V40M304 40V80M280 80V120M300 120V160M284 160V200')+F('#7a4d33','M64 34L162 6L260 34V226H64Z')+l(HR,2.4,'M70 60H254M70 78H254M96 40V60M140 40V60M186 40V60M228 40V60')+F(Y,'M144 34H180V66H144Z')+l(K,3,'M162 34V66M144 50H180')
 +F(R,'M54 84H270L262 112C254 122 244 122 238 112C232 122 220 122 214 112C208 122 196 122 190 112C184 122 172 122 166 112C160 122 148 122 142 112C136 122 124 122 118 112C112 122 100 122 94 112C88 122 68 122 62 112Z')+F(Y,'M84 130H158V190H84Z')+at(88,144,.34,vessel(2,R))+at(110,150,.3,vessel(0,G))+at(130,146,.32,vessel(1,B))+l(K,3,'M84 179H158M121 130V146')+F(BR,'M182 128H234V226H182Z')+l(K,2.4,'M200 130V224M216 130V224')+C(Y,226,180,3.4)
 +l(K,5,'M258 126H300V136')+F('#8f2119','M276 136H318V186H276Z')+at(283,142,.29,vessel(0,Y))+f('#34303c','M0 226H320V240H0Z')+f('#5a4a3a','M176 226H240V234H176Z');
/* 고대어로 가득한 두 쪽. 읽을 수 있을 것 같은 글자는 따로 빛난다 */
const PGL=['STONE','NO','EAT','DO','SLEEP','GO','LIGHT','SICK','PERSON','GIVE','HOUSE','WATER','HEAT','PLANT','EAT','NO','SICK','GO','DO','GIVE','PERSON','STONE','SLEEP','WATER'],ringD=(x,y,r)=>`M${x-r} ${y}C${x-r} ${y-r*.55} ${x-r*.55} ${y-r} ${x} ${y-r}C${x+r*.55} ${y-r} ${x+r} ${y-r*.55} ${x+r} ${y}C${x+r} ${y+r*.55} ${x+r*.55} ${y+r} ${x} ${y+r}C${x-r*.55} ${y+r} ${x-r} ${y+r*.55} ${x-r} ${y}`,
 pgl=(i,c,w)=>{const g=SIGN[PGL[i]];return `<g transform="translate(${(i%8<4?36:172)+(i%4)*29} ${40+(i/8|0)*42}) scale(.21)">${l(c,w,'M-3 5H103')}${l(c,w,g.d)}${g.r?l(c,w,ringD(...g.r,15)):''}${g.o?ci(c,...g.o,w*.8):''}</g>`};
const CODEX=F(R,'M10 24C60 10 120 12 156 28C192 12 252 10 302 24L306 186C250 172 196 176 156 192C116 176 62 172 6 186Z')+F(P,'M22 26C64 14 118 16 152 32V180C116 166 66 164 20 174ZM290 26C248 14 194 16 160 32V180C196 166 246 164 292 174Z')+PGL.map((_,i)=>pgl(i,K,12)).join('');
const GLOW=[6,10,11].map(i=>pgl(i,R,22)+pgl(i,Y,12)).join('');
/* 층: 그림, 자리와 크기, 움직임. light: 불빛의 자리와 크기 */
const armAt=[380,270,840,294],digAt=[780,300,172,218],dg=(n,an,s)=>[digRaw(n),'-6 -2 52 66',...digAt,an,s];
const SHOTS={curse:[
 {t:'나는 뒷골목에서 연금술 가게를 한다.',light:[830,450,560],ls:[[ALLEY,'0 0 320 240',400,130,800,600,[{scale:1.05},{scale:1}],3]]},
 {t:'어느 밤, 고대의 마법책을 펼쳤다.',light:[800,450,380],ls:[['@book','0 0 240 200',560,250,480,400,[{scale:.86},{scale:1}],2.6]]},
 {t:'팔에 숫자가 새겨졌다.',light:[800,430,500],shake:1,s:()=>{tone(70,1.6,'sawtooth',.14,0,38);speak('DO-SICK',90)},ls:[[ARM,'0 0 200 70',...armAt],dg(7,[{opacity:0},{opacity:0,offset:.25},{opacity:1,offset:.5},{opacity:1}],1.6)]},
 {t:'하루가 지날 때마다 하나씩 줄어든다.',light:[800,430,500],s:()=>[0,1,2,3,4,5,6].forEach(i=>tone(330-i*26,.26,'triangle',.09,.5+i*.42)),ls:[[ARM,'0 0 200 70',...armAt],...[7,6,5,4,3,2,1].map((n,i)=>dg(n,[{opacity:i?0:1},{opacity:i?0:1,offset:Math.max(.001,i/7.5)},{opacity:1,offset:i/7.5+.012},{opacity:1,offset:Math.min(.985,(i+1)/7.5-.012)},{opacity:i>5?1:0,offset:Math.min(.99,(i+1)/7.5)},{opacity:i>5?1:0}],3.4))]},
 {t:'책에는 모르는 고대어뿐이다.',light:[800,430,520],s:()=>speak('NO-DO',120),ls:[[CODEX,'0 0 312 200',400,170,800,513]]},
 {t:'왠지 알 것 같았다. 읽어 내면 풀린다.',light:[800,430,520],s:()=>[392,523,659].forEach((q,i)=>tone(q,.5,'sine',.1,.5+i*.5)),ls:[[CODEX,'0 0 312 200',400,170,800,513],[GLOW,'0 0 312 200',400,170,800,513,[{opacity:0},{opacity:0,offset:.2},{opacity:1}],1.8]]}]};
function cutscene(m){return new Promise(done=>{const c=$('#cut');c.style.display='block';c.innerHTML='<button>건너뛰기</button><div class="flash"></div>';let stop=false,go=null,ty=null;const finish=async()=>{if(stop)return;stop=true;clearInterval(ty);c.animate([{opacity:1},{opacity:0}],{duration:700}).onfinish=()=>{c.style.display='none';c.innerHTML=''};done()};c.querySelector('button').onclick=e=>{e.stopPropagation();finish();go?.()};c.onclick=()=>go?.();
 (async()=>{await wait(500);for(const s of SHOTS[m]){if(stop)return;const el=document.createElement('div');el.className='shot';for(const [a,vb,x,y,w,h,an,sec] of s.ls){const d=document.createElement('div');d.className='ly';d.style.cssText=`left:${x}px;top:${y}px;${w?`width:${w}px;`:''}height:${h}px`;if(a==='@book')d.innerHTML=svg(TITLEBOOK(),vb,`width="${w}" height="${h}"`);else if(a[0]==='@'){d.className+=' pp';d.style.padding='12px 20px 34px';d.style.height='auto';d.style.width='max-content';d.innerHTML=`<div class="say" style="color:var(--ink)">${a.slice(1).split(' ').map(q=>q==='.'?'<span class="stop"></span>':glyph(q,h)).join('')}</div>`}else d.innerHTML=svg(a,vb,`width="${w}" height="${h}"`);el.append(d);if(an)d.animate(an,{duration:sec*1000,iterations:sec<.3?Infinity:1,direction:sec<.3?'alternate':'normal',fill:'both',easing:sec<.3?'linear':'ease-out'})}
   const [lx,ly,lr]=s.light,lt=document.createElement('div');lt.className='light';lt.style.background=`radial-gradient(circle at ${lx+1600}px ${ly+900}px,#0000 ${lr*.3}px,#0007 ${lr*.62}px,#000 ${lr}px)`;el.append(lt);lt.animate([{scale:1},{scale:1.035},{scale:.99},{scale:1.02},{scale:1}],{duration:2600,iterations:Infinity});lt.style.transformOrigin=`${lx+1600}px ${ly+900}px`;
   const p=document.createElement('p');el.append(p);c.insertBefore(el,c.firstChild);void el.offsetWidth;el.classList.add('on');s.s?.();if(s.shake)el.animate([{translate:'0 0'},{translate:'5px -4px'},{translate:'-4px 5px'},{translate:'0 0'}],{duration:240,iterations:9});
   await wait(500);let i=0,full=!s.t;if(s.t)ty=setInterval(()=>{p.textContent=s.t.slice(0,++i);if(i>=s.t.length){full=true;clearInterval(ty)}},52);
   await new Promise(r=>{const auto=setTimeout(r,s.hold||s.t.length*52+3000);go=()=>{if(!full){clearInterval(ty);p.textContent=s.t;full=true}else{clearTimeout(auto);r()}}});go=null;if(stop)return;
   if(s.end==='flash'){sfx.stamp();tone(110,.8,'sawtooth',.25,0,30);c.querySelector('.flash').animate([{opacity:0},{opacity:1,offset:.1},{opacity:0}],{duration:900})}el.classList.remove('on');await wait(s.end?120:480);setTimeout(()=>el.remove(),600)}finish()})()})}
