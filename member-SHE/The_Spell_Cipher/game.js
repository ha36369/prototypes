'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage');
const CW=112,CH=152;
const SAVE='spell-cipher-1',ENDSAVE='spell-cipher-ends',LOOK='upsidedown-look2',LAYSAVE='upsidedown-lay';
let S,scale=1,ox=0,oy=0,drag=null,brews=new Map(),curKey=null;
const isRaw=c=>c.k in WORD,isGood=c=>c.k in ITEM,BOOK=()=>BOOKS[S.mode];
const wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0];

/* ---------- 소리 ---------- */
let AC;const ac=()=>{try{AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume();return S&&S.mute?null:AC}catch(e){return null}};
function tone(fr,t=.1,type='triangle',v=.12,at=0,to){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),n=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(fr,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(a.destination);o.start(n);o.stop(n+t)}
const FM={a:[780,1250],e:[480,1900],i:[300,2300],o:[480,850],u:[330,750]};
/* 낱말을 소리로 읽는다. 모음마다 다른 울림을 쓴다 */
function speak(word,p=170){const a=ac();if(!a)return;let t=a.currentTime+.02;for(const ch of sound(word)){const m=FM[ch];if(!m){t+=.035;continue}
 const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p*(1+Math.random()*.08),t);o.frequency.linearRampToValueAtTime(p*.93,t+.13);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.linearRampToValueAtTime(0,t+.14);
 for(const q of m){const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=7;o.connect(b).connect(g)}g.connect(a.destination);o.start(t);o.stop(t+.15);t+=.12}}
const sfx={drop:()=>tone(190,.07,'triangle',.2,0,120),lift:()=>tone(260,.05,'triangle',.1),flip:()=>{tone(300,.09,'square',.05,0,600);tone(600,.09,'square',.05,.08,280)},brew:()=>[0,.2,.45,.7,.9].forEach((d,i)=>tone(150+i*35,.12,'sine',.16,d,260+i*30)),good:()=>[392,494,659].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.08)),bad:()=>tone(150,.35,'sawtooth',.08,0,60),coin:()=>{tone(1050,.06,'square',.05);tone(1400,.18,'square',.05,.06)},page:(v=1)=>rustle(v),stamp:()=>{tone(120,.12,'square',.14,0,60)}};

/* 종이 소리: 높은 데서 낮은 데로 쓸리는 잡음 */
let NB;function rustle(v){const a=ac();if(!a)return;if(!NB){NB=a.createBuffer(1,a.sampleRate*.6,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.5?1:.35)}const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),n=a.currentTime;s.buffer=NB;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(4200,n);f.frequency.exponentialRampToValueAtTime(900,n+.38);g.gain.setValueAtTime(.001,n);g.gain.linearRampToValueAtTime(.11*v,n+.06);g.gain.linearRampToValueAtTime(.05*v,n+.2);g.gain.linearRampToValueAtTime(.09*v,n+.3);g.gain.exponentialRampToValueAtTime(.001,n+.46);s.connect(f).connect(g).connect(a.destination);s.start(n);s.stop(n+.5)}

/* ---------- 낱말과 메모 ---------- */
function noteOf(w){if(S.notes[w])return S.notes[w];const p=w.split('-');if(p.length<2)return '';const n=p.map(q=>S.notes[q]||'?');return n.every(x=>x==='?')?'':p.length===2&&p[0]===p[1]?n[0]+' ×2':n.join('·')}
const lockedW=w=>w.split('-').every(q=>S.locked[q])&&(!w.includes('-')||!S.notes[w]);
function word(w,h=36){return `<span class="w${lockedW(w)?' ok':''}" data-w="${w}">${glyph(w,h)}<i class="n"></i></span>`}
const sentence=(t,h=36,c='')=>`<div class="sen ${c}">${t.split(' ').map(w=>w==='.'?'<span class="stop"></span>':word(w,h)).join('')}</div>`;
function refresh(root=stage){root.querySelectorAll('.w').forEach(e=>{const w=e.dataset.w,n=noteOf(w),q=e.lastElementChild;/* 연구대에서 알아낸 글자는 뜻을 적을 때까지 그림이 붙는다 */if(!n&&S.hint[w]&&CLUE(w)){if(!q.firstElementChild)q.innerHTML=svg(CLUE(w),'0 0 100 100','width="26" height="26"')}else q.textContent=n;e.classList.toggle('ok',lockedW(e.dataset.w))});root.querySelectorAll('input[data-cq]').forEach(i=>{if(i!==document.activeElement)i.value=S.notes[i.dataset.cq]||''})}
const pagesWith=q=>BOOK().map((p,i)=>(p.grid?p.grid.map(g=>g[1]):p.b.map(b=>b.t||(b.r!=null?recipeText(RECIPES[b.r]):''))).join(' ').split(' ').includes(q)?i:-1).filter(i=>i>=0);

/* ---------- 적기 창 ---------- */
function openPop(w,el){closePop();const ps=w.split('-'),uniq=ps.length===2&&ps[0]===ps[1]?[ps[0]]:ps,pop=$('#pop');curKey=w;
 const at=S.lv<2?[]:[...new Set(ps.flatMap(pagesWith))].filter(i=>i<openPages()).sort((a,b)=>a-b).filter((i,j,a)=>!j||pageNo(i)!==pageNo(a[j-1])).slice(0,7);
 pop.innerHTML=`<div class="row">${uniq.map(q=>`<div class="cell">${glyph(q,74)}${S.hint[q]?`<div class="hint">${svg(CLUE(q))}</div>`:''}${S.locked[q]?'<b></b>':`<input id="n-${q.replace('~','not-')}" data-k="${q}" maxlength="10" autocomplete="off" aria-label="이 글자의 뜻">`}</div>`).join('')}</div>`
  +(ps.length>1?`<input class="all" id="n-all" data-k="${w}" maxlength="14" autocomplete="off" aria-label="합친 뜻" data-t="합쳐서 읽은 뜻">`:'')
  +(at.length?`<div class="at" data-t="이 글자가 나오는 쪽"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M2 3H11V21H2ZM13 3H22V21H13Z" fill="currentColor"/></svg>${at.map(i=>`<button data-p="${i}">${pageNo(i)}</button>`).join('')}</div>`:'');
 pop.querySelectorAll('b').forEach((b,i)=>b.textContent=S.notes[uniq.filter(q=>S.locked[q])[i]]);
 pop.querySelectorAll('input').forEach(i=>i.value=S.notes[i.dataset.k]||'');
 pop.style.display='block';const r=rect(el),pw=pop.offsetWidth,ph=pop.offsetHeight;
 pop.style.left=Math.max(8,Math.min(1592-pw,r.x+r.w/2-pw/2))+'px';pop.style.top=(r.y+r.h+12+ph>892?Math.max(8,r.y-ph-12):r.y+r.h+12)+'px';
 const first=pop.querySelector('input');if(first){first.focus({preventScroll:true});first.select()}speak(w)}
function closePop(){if(curKey){$('#pop').style.display='none';curKey=null;save();cAuto()}}
$('#pop').addEventListener('input',e=>{const k=e.target.dataset.k,v=e.target.value.trim();if(v)S.notes[k]=v;else delete S.notes[k];refresh()});
$('#pop').addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Enter'){const a=[...$('#pop').querySelectorAll('input')],i=a.indexOf(e.target);a[i+1]&&!a[i+1].classList.contains('all')?a[i+1].focus():closePop()}if(e.key==='Escape')closePop()});
$('#pop').addEventListener('click',e=>{const b=e.target.closest('button');if(b)openBook(+b.dataset.p)});

/* ---------- 카드 ---------- */
const ORDER=[...RAW,...GOODS];
const newCard=k=>({id:++S.id,k});
/* 새 카드가 날아오는 출발점. 저장하지 않는다 */
const origin=new Map();
const cardHTML=c=>cardShell(c,cardBody(c)),face=id=>$('#c'+id+'>.cf');
/* 하는 일을 알게 된 것에는 대상 그림이 붙는다 */
const cardBody=c=>`<div class="lab"><span class="ko${NAME[c.k].length>3?' long':''}">${NAME[c.k]}</span></div><div class="pic">${svg(ART[c.k])}</div>${S.eff[c.k]?`<div class="eff">${svg(CLUE(ITEM[c.k].x))}</div>`:''}`;
function cardEl(c){let e=document.getElementById('c'+c.id),fresh=!e;if(!e){e=document.createElement('div');e.id='c'+c.id;e.dataset.id=c.id;$('#cards').append(e)}
 const sig=[STYLE,CARDK,c.k,S.eff[c.k]?1:0].join();if(e.dataset.sig!==sig){e.dataset.sig=sig;e.innerHTML=cardHTML(c);e.className='card';if(isGood(c))e.dataset.t=S.eff[c.k]?ITEM[c.k].d:'무엇을 하는지는 책에 적혀 있다'}
 if(fresh&&origin.has(c.id)){/* 뒷면으로 날아와 뒤집힌다 */const o=origin.get(c.id);origin.delete(c.id);e.style.transition='none';e.style.transform=`translate(${o.x}px,${o.y}px) rotate(${o.r||0}deg)`;void e.offsetWidth;e.style.transition='';
  if(o.back){const b=document.createElement('div');b.className='back';b.innerHTML='<svg viewBox="0 0 60 60" width="60" height="60"><path d="M30 4L56 30L30 56L4 30ZM30 17L43 30L30 43L17 30Z" fill="none" stroke="currentColor" stroke-width="5"/></svg>';e.firstChild.append(b);e.firstChild.animate([{scale:'1 1'},{scale:'0 1.08',offset:.5},{scale:'1 1'}],{duration:300,delay:170});setTimeout(()=>b.remove(),320)}
  e.animate([{boxShadow:'18px 26px 0 #0004'},{}],{duration:380})}
 return e}
let hover=-1;
/* 손패: 부채꼴로 펼치고, 같은 카드끼리는 바짝 붙인다. 올리면 솟고 옆 카드가 비켜난다 */
function fan(){const h=handShown(),n=h.length;if(!n)return[];const gap=h.map((c,i)=>i?(c.k===h[i-1].k?.05:isRaw(h[i-1])!==isRaw(c)?1.3:1):0),sum=gap.reduce((a,b)=>a+b,0)||1,sp=Math.min(100*HAND.s,(HAND.w-CW)/sum),W=sum*sp;let x=HAND.x-CW/2-W/2;const hi=h.findIndex(c=>c.id===hover);
 return h.map((c,i)=>{x+=gap[i]*sp;const t=n>1?(x+CW/2-HAND.x)/(HAND.w/2):0;return c.id===hover?{x,y:HAND.y-46,r:0,s:HAND.s*1.1}:{x:x+(hi<0?0:i<hi?-16:i>hi?34:0),y:HAND.y-(/frame|torn|ribbon/.test(CARDK)?20:0)+t*t*24,r:t*9,s:HAND.s}})}
const lastPos=new Map();
/* 식탁에 놓인 것의 자리. 비스듬히 보는 시점이면 함께 눕는다 */
const lieAt=(x,y,r,s,d)=>tiltA()?`translate(744px,374px) perspective(${VD}px) rotateX(${tiltA()}deg) translate3d(${x-744}px,${y-374}px,${d?34:0}px) rotate(${r}deg) scale(${s})`:`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
function layout(only){const live=new Set(),put=(c,x,y,r,s,z,d,lie)=>{const e=cardEl(c);live.add(e.id);e.classList.toggle('drag',!!d);e.style.transform=lie?lieAt(x,y,r,s,d):`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;e.style.zIndex=z;lastPos.set(c.id,{x,y,r});return e};
 S.piles.forEach((p,pi)=>{if(only&&p!==only)return;const d=drag&&drag.p===p;if(S.phase==='day'&&!d)return;p.cards.forEach((c,i)=>{const z=CAM.z,q=flat(p.x+(d?i*(drag.tilt||0)*-.5:0),p.y+i*STEP);put(c,q.x+CW/2*(z-1),q.y+CH/2*(z-1),d?drag.tilt||0:((c.id*37)%5-2)*.5,z*(d?1.07:1),(d?5000:100+pi*10)+i,d,true).classList.toggle('brew',brews.has(p))});const b=brews.get(p);if(b){const q=V(p.x,p.y);b.bar.style.cssText=`left:${q.x}px;top:${q.y-22}px;transform-origin:0 100%;transform:scale(${q.s})`}});
 if(only)return;
 drawRaws(put);const F=fan(),H=handShown();H.forEach((c,i)=>put(c,F[i].x,F[i].y,F[i].r,F[i].s,c.id===hover?2900:2000+i));
 /* 같은 카드는 한 묶음. 맨 위 장에 장수를 적는다 */
 $$('.card[data-n]').forEach(e=>{const c=S.hand.find(c=>'c'+c.id===e.id);if(!c||!isRaw(c))delete e.dataset.n});H.forEach((c,i)=>{if(H[i+1]?.k!==c.k){const n=S.hand.filter(q=>q.k===c.k).length;if(n>1)document.getElementById('c'+c.id).dataset.n=n}});
 $$('#cards>.card').forEach(e=>live.has(e.id)||e.remove());drawTabs()}
const pile=(x,y,cards)=>({x,y,cards}),ph=p=>CH+(p.cards.length-1)*STEP;
/* clamp 는 cam.js */
const hit=(x,y,w,h,q)=>Math.max(0,Math.min(x+w,q.x+CW)-Math.max(x,q.x))*Math.max(0,Math.min(y+h,q.y+ph(q))-Math.max(y,q.y));
function toHand(c,from){if(from)origin.set(c.id,from);const o=ORDER.indexOf(c.k);let i=S.hand.findIndex(q=>ORDER.indexOf(q.k)>o);if(i<0)i=S.hand.length;S.hand.splice(i,0,c)}
const gain=(k,from)=>toHand(newCard(k),from);
/* 식탁의 카드를 손패로 거둔다 */
function tidy(){const all=S.piles.flatMap(p=>brews.has(p)?[]:p.cards);S.piles=S.piles.filter(p=>brews.has(p));all.forEach(backHand);layout()}
/* 재료는 손에 이미 있으면 그냥 사라진다. 늘 다시 채워지기 때문이다 */
function backHand(c){if(!isRaw(c)||!have(c.k))toHand(c)}

/* ---------- 연성: 재료 두 장을 깔린 마법진에 올린다 ----------
   식탁 어디에 놓아도 마법진 위 빈자리로 끌려간다. 손패의 재료를 누르기만 해도 올라간다 */
const spots=()=>{const o=Math.min(1,LAY.cr/200)*132,y=LAY.cy-(CH+STEP)/2;return[0,-o,o].map(d=>[LAY.cx-CW/2+d,y])};
function placeRaw(c){let p=S.piles.find(q=>!brews.has(q)&&q!==drag?.p&&q.cards.length===1);if(p)p.cards.push(c);else{const s=spots().find(([x])=>!S.piles.some(q=>Math.abs(q.x-x)<70));if(!s)return false;p=pile(...s,[c]);S.piles.push(p)}fillBase();layout();thud(p);sfx.drop();if(p.cards.length===2)tryBrew(p);save();return true}
function tryBrew(p){const [a,b]=p.cards,full=goodN()+brews.size>=S.cap;
 if(full||S.candle-brews.size<=0){setTimeout(()=>{if(!S.piles.includes(p))return;p.cards.forEach(nope);if(full)shelfFull();else{$('#flip').classList.add('call');once('dry','촛불이 다 탔어. 해를 누르면 아침이야.')}setTimeout(()=>{if(!S.piles.includes(p))return;S.piles.splice(S.piles.indexOf(p),1);p.cards.forEach(backHand);layout();save()},420)},260);return}
 const bar=document.createElement('div');bar.className='bar';bar.innerHTML='<i></i>';stage.append(bar);
 const A=bar.firstChild.animate([{width:0},{width:'100%'}],{duration:S.done.includes(recOf(S.con,a.k,b.k))?420:1000,fill:'forwards'});brews.set(p,{bar,a:A});sfx.brew();$('#circ').classList.add('busy');layout();A.onfinish=()=>{stopBrew(p);finish(p)}}
function stopBrew(p){const b=brews.get(p);if(b){b.a.onfinish=null;b.a.cancel();b.bar.remove();brews.delete(p);if(!brews.size)$('#circ').classList.remove('busy');layout()}}
function nope(c){const e=document.getElementById('c'+c.id);if(!e)return;e.classList.remove('no','new');void e.offsetWidth;e.classList.add('no')}
function finish(p){const [a,b]=p.cards,i=recOf(S.con,a.k,b.k),k=RECIPES[i].k,first=!S.done.includes(i),v=V(p.x,p.y),m=V(p.x+CW/2,p.y+CH/2);S.piles.splice(S.piles.indexOf(p),1);if(S.lv>1)S.candle--;if(!S.raw)rawInit(RAWN);for(const c of p.cards)S.raw[c.k]=Math.max(0,S.raw[c.k]-1);S.made++;
 puff(v.x,v.y,{thing:Y,beast:G,body:PK}[S.con]);flash();if(first){S.done.push(i);discover(k)}popOut([k],m);sfx.good();drawBook();drawSide();save();emit(first?'new':'made');/* 연성이 끝나기를 기다리던 해 */if(sunWait&&!brews.size){sunWait=false;nextPhase()}}
/* 만들어 본 것은 책의 그림이나 붙여 둔 줄을 눌러 바로 다시 만든다 */
function again(i){const r=RECIPES[i];if(!S.done.includes(i)||S.phase!=='night'||busy||drag)return;if(!S.circ[r.c]||S.con!==r.c&&brews.size)return sfx.bad();if(goodN()+brews.size>=S.cap){sfx.bad();return shelfFull()}if(S.candle-brews.size<=0){sfx.bad();$('#flip').classList.add('call');return}
 if(S.con!==r.c){S.con=r.c;drawCirc()}tidy();fillBase();if([r.a,r.b].some(k=>remOf(k)<(r.a===r.b?2:1))){sfx.bad();chat('그 재료는 오늘 다 썼어.');return}if(spots().every(([x])=>S.piles.some(p=>Math.abs(p.x-x)<70)))return sfx.bad();for(const k of [r.a,r.b]){const c=S.hand.find(q=>q.k===k);if(!c)return;S.hand.splice(S.hand.indexOf(c),1);if(!placeRaw(c)){toHand(c);layout();return}}}
function puff(x,y,c){const e=document.createElement('div');e.className='puff';e.style.left=x-20+'px';e.style.top=y-10+'px';e.innerHTML=svg(C(c,24,66,18)+C(c,76,64,20)+C(c,40,34,18)+C(c,66,32,15)+C(c,50,58,28)+l(c===K?P:K,3,'M36 62C44 50 58 50 64 62M46 34C52 28 58 30 60 36'));stage.append(e);setTimeout(()=>e.remove(),1000)}
/* 카드를 내려놓을 때 튀는 먼지와 옆 카드의 흔들림 */
function thud(p){const e=document.createElement('div'),v=V(p.x-26,p.y-20),z=v.s;e.style.cssText=`position:absolute;left:${v.x+(CW+52)/2*(z-1)}px;top:${v.y+(ph(p)+40)/2*(z-1)}px;transform:scale(${z});width:${CW+52}px;height:${ph(p)+40}px;z-index:99;pointer-events:none`;const h=ph(p)+40,w=CW+52;e.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="${getComputedStyle(stage).getPropertyValue('--on')}" stroke-width="5"><path d="M4 8L20 18M${w-4} 8L${w-20} 18M4 ${h-6}L20 ${h-18}M${w-4} ${h-6}L${w-20} ${h-18}M0 ${h/2}H16M${w} ${h/2}H${w-16}"/></svg>`;stage.append(e);e.animate([{scale:.85,opacity:1},{scale:1.1,opacity:0}],{duration:280}).onfinish=()=>e.remove();
 p.cards.forEach((c,i)=>face(c.id)?.animate([{scale:'1.1 1.1'},{scale:'1.06 .93',offset:.45},{scale:'1 1'}],{duration:210,delay:i*25}));
 for(const q of S.piles)if(q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<230)q.cards.forEach(c=>face(c.id)?.animate([{rotate:'0deg'},{rotate:(q.x>p.x?2.5:-2.5)+'deg'},{rotate:'0deg'}],{duration:240}))}

/* ---------- 끌기 ---------- */
const pt=e=>({x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale});
function rect(el){const r=el.getBoundingClientRect();return{x:(r.left-ox)/scale,y:(r.top-oy)/scale,w:r.width/scale,h:r.height/scale}}
$('#cards').addEventListener('pointerdown',e=>{const el=e.target.closest('.card');if(!el||e.button>0||drag)return;closePop();const id=+el.dataset.id,m=pt(e),hi=S.hand.findIndex(c=>c.id===id);
 if(hi>=0)drag={hand:true,c:S.hand[hi],sx:m.x,sy:m.y,el,pid:e.pointerId};else{const p=S.piles.find(q=>q.cards.some(c=>c.id===id));if(!p||brews.has(p)||p.cards.length>1)return;drag={src:p,c:p.cards[0],sx:m.x,sy:m.y,el,pid:e.pointerId}}e.preventDefault()});
$('#cards').addEventListener('pointerover',e=>{if(drag)return;const el=e.target.closest('.card'),id=el?+el.dataset.id:-1,h=S.hand.some(c=>c.id===id)?id:-1;if(h!==hover){hover=h;layout()}});
$('#cards').addEventListener('pointerout',e=>{if(!drag&&hover>=0&&!e.relatedTarget?.closest?.('.card')){hover=-1;layout()}});
const overHand=p=>V(0,p.y+CH).y>AREA.y2+64;
/* 마우스는 화면보다 자주 움직인다. 마지막 자리만 화면에 한 번 그린다 */
let dragM=null,dragR=0;
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;dragM=pt(e);if(!drag.p)dragStep();else if(!dragR)dragR=requestAnimationFrame(dragStep)});
function dragStep(){cancelAnimationFrame(dragR);dragR=0;const m=dragM;if(!drag||!m)return;let first=!drag.p;
 if(!drag.p){if(Math.hypot(m.x-drag.sx,m.y-drag.sy)<6)return;hover=-1;if(LAY.over&&S.book)closeBook();let p;
  if(drag.hand){const o=lastPos.get(drag.c.id);S.hand.splice(S.hand.indexOf(drag.c),1);{const w=toW(m);p=pile(w.x-CW/2,w.y-CH*.42,[drag.c])};S.piles.push(p);drag.dx=CW/2;drag.dy=CH*.42}
  else{const {src}=drag;p=src;S.piles.push(S.piles.splice(S.piles.indexOf(src),1)[0]);const w=toW({x:drag.sx,y:drag.sy});drag.dx=w.x-p.x;drag.dy=w.y-p.y}
  drag.p=p;drag.lx=m.x;drag.tilt=0;sfx.lift()}
 /* 움직이는 빠르기만큼 기운다 */
 drag.tilt=Math.max(-16,Math.min(16,drag.tilt*.8+(m.x-drag.lx)*.45));drag.lx=m.x;{const w=toW(m);drag.p.x=w.x-drag.dx;drag.p.y=w.y-drag.dy}layout(first?null:drag.p);
 const g=guestAt(drag.p);$$('.guest').forEach((el,i)=>el.classList.toggle('over',i===g));$('#circ').classList.toggle('aim',S.phase==='night'&&isRaw(drag.c)&&!overHand(drag.p));crateAim(m,drag.p);$('#bin').classList.toggle('aim',isGood(drag.c)&&binAt(m))}
setInterval(()=>{if(drag&&drag.p&&Math.abs(drag.tilt)>.4){drag.tilt*=.72;layout(drag.p)}},50);
const guestAt=p=>{if(S.phase!=='day'||p.y>540||p.y<-160)return -1;return S.orders.findIndex((o,i)=>!o.out&&p.x+CW/2>LINE.x+slot(i)*264*LINE.s&&p.x+CW/2<LINE.x+(slot(i)+1)*264*LINE.s)};
function drop(e){if(!drag||e.pointerId!==drag.pid)return;if(dragR)dragStep();const d=drag;drag=null;dragM=null;crateAim(null);$('#bin').classList.remove('aim');$('#circ').classList.remove('aim');$$('.guest').forEach(g=>g.classList.remove('over'));
 if(!d.p){if(e.type!=='pointerup')return;const c=d.c;
  if(S.phase==='night'&&isRaw(c)){if(d.hand){if(LAY.over&&S.book)closeBook();S.hand.splice(S.hand.indexOf(c),1);if(!placeRaw(c)){toHand(c);nope(c);layout()}}else{S.piles.splice(S.piles.indexOf(d.src),1);backHand(c);sfx.lift();layout();save()}return}
  face(c.id)?.animate([{scale:'1 1'},{scale:'1.06 .94'},{scale:'1 1'}],{duration:200});return}
 const p=d.p,c=p.cards[0],home=()=>{const i=S.piles.indexOf(p);if(i>=0)S.piles.splice(i,1);backHand(c)};
 if(binDrop(pt(e),p,home)){layout();save();return}
 if(S.phase==='day'){if(crateDrop(pt(e),p,home)){layout();save();return}const g=guestAt(p);if(g>=0&&isGood(c)&&!S.orders[g].busy){S.piles.splice(S.piles.indexOf(p),1);giveFly(g,c,p);return}home();sfx.drop();layout();save();return}
 if(!isRaw(c)||overHand(p)||(q=>Math.hypot(q.x-p.x,q.y-p.y)<60)(rawAt(c.k))){home();sfx.drop();layout();save();return}
 S.piles.splice(S.piles.indexOf(p),1);if(!placeRaw(c)){backHand(c);layout();save()}}
/* 만든 것을 손님에게 낸다: 카드가 손님 쪽으로 빨려 들어간다 */
function giveFly(g,c,p){S.orders[g].busy=1;const e=document.getElementById('c'+c.id);layout();const q=document.createElement('div');q.className='card';q.innerHTML=e?e.innerHTML:cardHTML(c);q.style.cssText='z-index:6000;pointer-events:none;transition:none';stage.append(q);const z=CAM.z,a=V(p.x,p.y),x0=LINE.x+(slot(g)*264+76)*LINE.s,b=V(x0,380),b2=V(x0,440),o=[CW/2*(z-1),CH/2*(z-1)];q.animate([{transform:`translate(${a.x+o[0]}px,${a.y+o[1]}px) scale(${z})`},{transform:`translate(${b.x+o[0]}px,${b.y+o[1]}px) rotate(-8deg) scale(${1.15*z})`,offset:.5},{transform:`translate(${b2.x+o[0]}px,${b2.y+o[1]}px) rotate(200deg) scale(.1)`}],{duration:460,easing:'ease-in'}).onfinish=()=>{q.remove();serve(g,c)}}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);

/* ---------- 손님 ---------- */
/* 켜진 마법진에서 고루 고르고, 아직 못 켠 새 마법진의 손님이 하나 섞인다 */
function makeOrders(day){if(day>=7)return FINAL.map((key,i)=>({boss:1,key,say:SAYBOSS[i]}));
 let ks=PLAN2[day-1]&&[...PLAN2[day-1]];
 /* 셋을 다 만들어도 재료가 하룻밤 몫을 넘지 않게 고른다 */
 const fair=ks=>{const n={};for(const k of ks){const r=RECIPES[ITEM[itemOf(k)].i];n[r.a]=(n[r.a]||0)+1;n[r.b]=(n[r.b]||0)+1}return Object.values(n).every(v=>v<=RAWN)};
 if(!ks){const on=CIDS.filter(c=>S.circ[c]),off=CIDS.filter(c=>!S.circ[c]&&circAtPage(c)<openPages()),bag=c=>recIds(c).filter(seenRec).map(i=>ITEM[RECIPES[i].k].key).filter(k=>!S.asked.includes(k)).sort(()=>Math.random()-.5);
  for(let q=0;q<80&&!(ks&&fair(ks));q++){ks=[];const src=[...on].reverse();for(let i=0;ks.length<3-(off.length?1:0);i++){const k=bag(src[i%src.length]).find(x=>!ks.includes(x))||itemKeyAny(src[i%src.length],ks);ks.push(k)}if(off.length)ks.push(bag(off[0])[0])}}
 S.asked=ks;const used=[];return ks.map((key,i)=>{const beast=key[0]==='E',pool=beast?[6,7,2,4]:[0,1,2,3,4,5,6];let who=pool[(day*3+i*2+(beast?i:0))%pool.length];while(used.includes(who))who=(who+1)%8;used.push(who);const n=S.met[key]||0;S.met[key]=n+1;return{key,say:ASK[key].t[n%ASK[key].t.length],who}})}
/* 아직 책에 떠오르지 않은 것은 손님이 찾지 않는다 */const seenRec=i=>recPage(i)<openPages();
const itemKeyAny=(c,no)=>recIds(c).filter(seenRec).map(i=>ITEM[RECIPES[i].k].key).find(k=>!no.includes(k));
const fits=(o,k)=>ITEM[k].key===o.key||(ASK[o.key].also||[]).includes(ITEM[k].key),payOf=o=>CIRC[ITEM[itemOf(o.key)].c].pay;
const slot=i=>S.orders.length===1?1:S.orders.length===2?i+.5:i;
function placeLine(){const L=$('#line'),night=S.phase==='night',col=night&&GEO.col;L.style.left=(col?GEO.col[0]:LINE.x)+'px';L.style.top=col?AREA.y-6+'px':0;if(night)L.style.transform=`scale(${col?GEO.col[1]:LINE.s})`;else{const o=V(LINE.x,616);L.style.transform=`translate(${o.x-LINE.x}px,${o.y-616}px) scale(${CAM.z*LINE.s})`}L.style.zIndex=night?'':30}
function drawTop(){camSwap();const L=$('#line'),night=S.phase==='night',col=night&&GEO.col;stage.classList.toggle('day',!night);$('#cloth').innerHTML=cloth(night,LAY);{worldCSS();stage.classList.toggle('zoomed',!atHome());stage.classList.toggle('far',CAM.z<1);if(!atHome())extend()}
 placeLine();drawCrate();drawCirc();const boss=S.orders[0]?.boss;
 L.innerHTML=night?S.lv<2&&!S.skip?'':boss?`<div class="slip pp" style="${col?'left:0;top:0;height:150px;padding-top:12px;':'left:274px;'}rotate:-1deg"><p class="talk">날이 밝으면<br>저주의 주인이 온다</p></div>`:S.orders.map((o,i)=>`<div class="slip pp" style="${col?`left:0;top:${i*114}px;height:118px;padding-top:12px;`:`left:${12+slot(i)*262}px;`}rotate:${[-1.5,1,-.6][i]}deg"><p class="talk">${o.say}</p></div>`).join('')
  :(boss?`<div class="boss">${svg(BOSS,'0 0 860 560','width="860" height="560"')}</div>`:'')+S.orders.map((o,i)=>`<div class="guest ${boss?'hand':'ghost'} ${o.out&&!boss?'gone':''}" data-g="${i}" style="left:${8+slot(i)*264}px">${o.say?`<div class="bub pp"><p class="talk">${o.say}</p></div>`:''}<div class="in" style="animation-delay:${boss?-i:-i}s"><div class="who">${boss?palm(o):folk(o.who,'')}</div></div>${boss?'':`<div class="pay pp">${payOf(o)}${svg(ART.coin,'0 0 100 100','width="30" height="30"')}</div>`}</div>`).join('')}
const palm=o=>svg(PALM,'0 0 116 190','width="150" height="246"')+(o.got?`<div class="hold">${svg(ART[o.got],'0 0 100 100','width="120" height="120"')}</div>`:'');
const say=(el,t)=>{let b=el.querySelector('.bub');if(!b){b=document.createElement('div');b.className='bub pp';el.append(b)}b.style.visibility='';b.innerHTML='<p class="talk"></p>';b.firstChild.textContent=t};
/* 맞으면 값을 낸다. 틀리면 그것이 무슨 일을 하는지 말해 주고 돌려준 뒤 떠난다 */
async function serve(i,c){const o=S.orders[i],el=$$('.guest')[i],who=el.querySelector('.who');if(o.boss)return offer(o,el,c);const it=ITEM[c.k],ok=fits(o,c.k);o.out=true;S.eff[c.k]=1;
 if(ok){S.coin+=payOf(o);S.sold++;el.querySelector('.bub').style.visibility='hidden'}else{toHand(c);say(el,`${it.d}고? 필요 없어`)}save();layout();
 who.innerHTML=ok?it.c==='body'&&c.k!=='pback'?folk(o.who,c.k):folk(o.who,'happy')+`<div class="hold">${svg(ART[c.k],'0 0 100 100','width="120" height="120"')}</div>`:folk(o.who,'sleepy');
 if(ok){sfx.coin();drawSide();speak('GIVE-LIGHT',230);tone(330,.3,'sine',.12,0,700)}else{sfx.bad();speak('NO-NO',130)}
 const y=el.querySelector('.pay');y.style.fontSize='56px';if(!ok)y.style.visibility='hidden';
 await wait(ok?1500:2300);el.classList.add('gone');y.style.visibility='hidden';drawSide();save();emit(ok?'sold':'wrong')}
/* 이레째: 세 손에 셋을 쥐여 준다. 아닌 것은 삼켜 버린다 */
async function offer(o,el,c){const left=FINAL.filter(k=>!S.given.includes(k)),key=ITEM[c.k].key;o.busy=0;layout();
 if(!left.includes(key)){sfx.bad();speak('NO-NO',60);$('.boss')?.animate([{translate:'0 0'},{translate:'-10px 4px'},{translate:'9px -3px'},{translate:'0 0'}],{duration:300,iterations:2});say($$('.guest')[1],'아니다');save();return}
 S.given.push(key);o.out=true;o.got=c.k;el.querySelector('.who').innerHTML=palm(o);sfx.stamp();speak(key.replace(':','-'),70);say($$('.guest')[1],S.given.length<3?`${3-S.given.length===2?'둘':'하나'} 더`:'…좋다');save();if(S.given.length===3){await wait(1900);finale('free')}}

/* ---------- 오른쪽 칸 ---------- */
const candleArt=(n,u=32)=>(S.candle?tr(29,(n-S.candle)*u-8,0,1,`<g transform="scale(.52 .7)">${SP.HEAT}</g>`):'')+Array.from({length:S.candle},(_,i)=>{const y=60+(n-1-i)*u,h=u-2;return F(P,`M30 ${y}C44 ${y+3} 66 ${y+3} 80 ${y}L81 ${y+h}C66 ${y+h+3} 44 ${y+h+3} 29 ${y+h}Z`)}).join('')+F(Y,`M10 ${58+n*u}C40 ${66+n*u} 70 ${66+n*u} 100 ${58+n*u}C96 ${74+n*u} 14 ${74+n*u} 10 ${58+n*u}Z`);
/* 아직 배우지 않은 것은 보이지 않는다 */
const shown=()=>{const t=S.tut||{},all=S.skip||S.lv>1;return{coin:all||t.coin,mid:all||(S.phase==='day'?t.shop:false),flip:all||(S.phase==='day'?t.moon:t.sun)}};
/* 오늘 밤에 할 수 있는 연성의 최대 수 */
const candleMax=()=>Math.max(S.cmax||CANDLES.curse(S.day),S.candle);
function drawSide(){const n=S.phase==='night',CANDLE=candleMax()>6?Math.max(12,S.candle):6,CU=300/CANDLE,V=shown();$('#coin').innerHTML=svg(ART.coin,'0 0 100 100','width="42" height="42"')+S.coin;$('#coin').classList.toggle('gone0',!V.coin);
 {const e=$('#days'),k=[STYLE,daysLeft()].join();if(e.dataset.k!==k){e.dataset.k=k;e.innerHTML=armHTML(daysLeft(),132)}e.dataset.t=`저주에 남은 날 ${daysLeft()}. 하루가 지나면 하나씩 줄어든다`}
 $('#coin').dataset.t=`숫자가 1인 날 동전 ${PAY}개를 내면 7로 되돌릴 수 있다`;$('#mid').classList.toggle('gone0',!V.mid);$('#flip').classList.toggle('gone0',!V.flip);
 $('#mid').innerHTML=n?`<div class="wax" data-t="남은 연성 ${S.candle}번" data-ty="${Math.round((S.candle?(CANDLE-S.candle)*CU+4:368)*.941)}">${svg(candleArt(CANDLE,CU),`0 -10 110 390`,`width="104" height="367"`)}<p class="cnt" aria-label="남은 연성 ${S.candle}번, 오늘 밤 ${candleMax()}번 가운데">${S.candle}<i>/${candleMax()}</i></p></div>`
  :S.day>=7?`<button class="pack pp ${S.coin<PAY?'poor':''}" data-b="pay" data-t="동전 ${PAY}개로 숫자를 7로 되돌린다" aria-label="동전 ${PAY}개로 숫자를 7로 되돌린다"><div class="top"></div>${svg(ART.coin,'0 0 100 100','width="80" height="80"')}<span class="ct">+7일</span><span class="pr wide">${PAY}</span></button>`
  :Object.entries(SHOP).filter(([k])=>k!=='clue'||clueNext()).map(([k,p])=>`<button class="pack pp ${S.coin<p.c()?'poor':''}" data-b="${k}" data-t="${p.t}" aria-label="${p.t}, 동전 ${p.c()}개"><div class="top"></div>${svg(p.art(),'0 0 100 100','width="84" height="84"')}<span class="ct">${p.s}</span><span class="pr">${p.c()}</span></button><div class="cap">${p.t.split('.')[0]}</div>`).join('')+(S.more?`<div class="more" data-t="다음 밤에 더 쓸 연성">${'<i></i>'.repeat(S.more)}</div>`:'');
 $('#flip').innerHTML=svg(n?SP.LIGHT:SP['~LIGHT'],'0 0 100 100','width="82" height="82"');$('#flip').dataset.t=n?'밤을 마치고 장사 시작':'장사를 마치고 밤으로';$('#flip').setAttribute('aria-label',$('#flip').dataset.t);
 $('#flip').classList.toggle('call',n?S.lv>1&&S.candle===0:S.orders.every(o=>o.out));stage.classList.toggle('detail',S.detail)}
$('#mid').addEventListener('click',e=>{const b=e.target.closest('.pack');if(!b||busy)return;const k=b.dataset.b;if(k==='pay'){if(S.coin<PAY)return sfx.bad();S.coin-=PAY;return finale('pay')}
 const c=SHOP[k].c();if(S.coin<c)return sfx.bad();S.coin-=c;S.tut.buy=1;sfx.coin();if(k==='wax'){S.nw++;S.more+=2}else{S.nh++;learned(clueNext())}b.animate([{scale:1},{scale:'1.15 .8'},{scale:1}],{duration:220});setTimeout(drawSide,240);save();emit('bought')});
/* ---------- 낮과 밤 ---------- */
let busy=false;
function newNight(){S.lv=Math.max(S.lv||1,Math.min(4,S.day));S.cmax=S.candle=CANDLES.curse(S.day)+S.more;rawInit(RAWN+S.more/2);S.more=0;S.nw=0;S.orders=makeOrders(S.day)}
let sunWait=false;
async function nextPhase(){if(brews.size){/* 연성 중에 눌러도 기억했다가 끝나면 넘어간다 */sunWait=true;$('#flip').classList.add('call');return}if(busy||drag||flipping)return;busy=true;closePop();grade();/* 밤도 낮도 책을 덮은 채 시작한다 */if(S.book){S.book=false;geo()}
 S.ht=0;if(S.phase==='night'){tidy();S.phase='day';S.cart=0;S.cartK=[]}
 else{if(S.day>=7){busy=false;if(S.coin>=PAY){S.coin-=PAY;return finale('pay')}return finale('dead')}
  S.phase='night';S.day++;const was=S.lv;newNight();S.fresh=was<2&&S.lv>1;fillBase();tidy()}
 tone(S.phase==='day'?330:440,.5,'triangle',.12,0,S.phase==='day'?660:220);wipe();drawAll();if(S.phase==='night')armDrop(daysLeft()+1);S.fresh=false;save();busy=false;emit(S.phase);lesson()}
/* 새 밤: 팔이 크게 비치고 숫자가 하나 줄어든 뒤 제자리로 날아간다. 누름은 막지 않는다 */
let armT=null;function armDrop(was){if(reduce)return;document.getElementById('armshow')?.remove();const o=document.createElement('div');o.id='armshow';o.innerHTML=`<i></i>${armHTML(was,660)}`;stage.append(o);const a=o.lastChild,sh=o.firstChild,hud=$('#days');hud.style.visibility='hidden';
 armT=(async()=>{sh.animate([{opacity:0},{opacity:1}],{duration:200,fill:'forwards'});a.animate([{opacity:0,scale:.92},{opacity:1,scale:1}],{duration:260});await wait(620);
  const d=a.querySelector('.dg');d.animate([{opacity:1,filter:'brightness(1)'},{opacity:1,filter:'brightness(2.6)',offset:.4},{opacity:0,filter:'brightness(3)'}],{duration:300,fill:'forwards'});await wait(300);const n=document.createElement('div');n.innerHTML=armHTML(was-1,660);const g=n.querySelector('.dg');d.replaceWith(g);sfx.stamp();tone(92,.6,'sawtooth',.1,0,50);g.animate([{opacity:0,scale:1.5,filter:'brightness(3)'},{opacity:1,scale:1,filter:'brightness(1)'}],{duration:200});a.animate([{translate:'0 0'},{translate:'-7px 4px'},{translate:'6px -3px'},{translate:'0 0'}],{duration:190});await wait(780);
  const r=rect(hud),q=rect(a);sh.animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'});await a.animate([{transform:'none'},{transform:`translate(${r.x+r.w/2-q.x-q.w/2}px,${r.y+r.h/2-q.y-q.h/2}px) scale(${132/660})`}],{duration:380,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished})().finally(()=>{o.remove();hud.style.visibility='';armT=null});return armT}
function wipe(){const e=document.createElement('div');e.style.cssText='position:absolute;inset:0;z-index:9400;pointer-events:none;background:var(--ink)';stage.append(e);e.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:380,easing:'ease-in'}).onfinish=()=>e.remove()}
/* 채점: 아직 확정되지 않은 글자를 셋 이상 맞혔을 때만. 하나씩 찍어 맞히는 것을 막는다. 동그라미는 다음에 책을 펼 때 책 안에서만 보인다 */
function grade(){const left=KEYS.filter(k=>!S.locked[k]),ok=left.filter(k=>meansOk(k,S.notes[k]));if(!ok.length||ok.length<Math.min(3,left.length))return;
 ok.forEach(k=>S.locked[k]=1);S.newok=[...(S.newok||[]),...ok];S.graded=ok.length;refresh();save()}
function circleNew(){const N=S.newok;if(!N?.length)return;const es=$$('#bk .w').filter(e=>e.dataset.w.split('-').some(q=>N.includes(q)));if(!es.length)return;S.newok=[];es.slice(0,12).forEach((e,i)=>setTimeout(()=>{const o=document.createElement('span');o.className='ring';o.innerHTML='<svg viewBox="0 0 104 68" fill="none" preserveAspectRatio="none"><path d="M60 6C20 2 4 22 8 40C14 66 90 68 98 36C100 14 66 2 40 10" stroke="var(--red)" stroke-width="5"/></svg>';e.append(o);e.insertBefore(o,e.firstChild);sfx.stamp();setTimeout(()=>o.remove(),2600)},i*170));save()}
function drawAll(){drawTop();drawSide();drawBook();layout();drawHat()}

/* ---------- 장면 ---------- */
let sceneNow=null;/* 그림체를 바꾸면 지금 장면을 다시 그린다 */
function scene(draw){sceneNow=draw;const s=$('#scene');s.onclick=null;s.innerHTML='';s.style.display='block';draw(s);return s}
const hideScene=()=>{sceneNow=null;$('#scene').style.display='none';$('#scene').innerHTML=''};
const showScene=(k,t)=>new Promise(r=>scene(s=>{s.innerHTML=sceneArt(k)+(t?`<p>${t}</p>`:'');s.onclick=()=>{s.onclick=null;hideScene();r()}}));
const seen=()=>{try{return JSON.parse(localStorage.getItem(ENDSAVE))||{}}catch(e){return ENDMEM}};const ENDMEM={};
function found(k){ENDMEM[k]=1;const e=seen();e[k]=1;try{localStorage.setItem(ENDSAVE,JSON.stringify(e))}catch(x){}}
const ENDICON={free:()=>EFF.pheal,pay:()=>ART.coin,dead:()=>F(P,'M28 40H72V96H28Z')+l(K,7,'M50 40V22')+l(GR,6,'M50 16Q36 6 50 -6')};
const endRow=m=>{const e=seen();return `<div class="ends">${ENDS[m].map(k=>`<i data-t="${e[k]?ENDTEXT[k]:'아직 보지 못한 결말'}">${e[k]?svg(ENDICON[k](),'-6 -6 112 112','width="32" height="32"'):'?'}</i>`).join('')}</div>`};
const spot=(x,y,r)=>`<div class="spot" style="background:radial-gradient(circle at ${x}px ${y}px,#0000 ${r*.35}px,#070605aa ${r*.7}px,#070605 ${r}px)"></div>`;
const testBtns=`<div style="position:absolute;right:34px;bottom:28px;display:flex;gap:10px"><button data-pan="style" class="go" style="position:static;height:52px;min-width:0;padding:0 20px;font-size:20px">그림체</button><button data-pan="lay" class="go" style="position:static;height:52px;min-width:0;padding:0 20px;font-size:20px">책 배치</button></div>`;
/* 첫 화면: 어둠 속의 책 한 권, 제목, 단추 */
function title(){scene(s=>{s.innerHTML=`<div style="position:absolute;left:560px;top:330px;width:480px;height:400px">${svg(TITLEBOOK(),'0 0 240 200','width="480" height="400"')}</div>${spot(800,520,430)}<h1>The Spell Cipher</h1><button class="go" id="t1" style="left:${S.started?566:695}px;top:760px">${S.started?'이어서':'시작'}</button>${S.started?'<button class="go" id="t2" style="left:824px;top:760px;background:var(--paper);color:var(--ink)">새로</button>':''}${testBtns}`;
 s.querySelector('#t1').onclick=()=>{ac();if(S.started){hideScene();drawAll();lesson()}else begin()};const n=s.querySelector('#t2');if(n)n.onclick=()=>{ac();if(n.dataset.sure)return begin();n.dataset.sure=1;n.textContent='지우고 새로?'}})}
const TITLEBOOK=()=>F(R,'M20 60C60 40 150 34 210 46L222 150C160 140 80 146 32 166Z')+F(P,'M32 166C80 146 160 140 222 150L222 162C160 152 84 158 36 178Z')+l(K,1.6,'M36 172C84 152 160 146 222 156')+F('#8f2119','M20 60C30 56 36 54 42 53L54 157C46 160 38 163 32 166Z')+`<g transform="translate(92 62) rotate(-7) scale(.72)"><path d="${SIGN.LIGHT.d}" transform="rotate(180 50 58)" fill="none" stroke="${Y}" stroke-width="9"/></g>`;
async function begin(m='curse'){fresh(m);hideScene();setTimeout(()=>cloth(true,LAY),900);await cutscene(m);S.started=true;S.book=false;geo();drawAll();save();lesson()}
function finale(k){endLesson();closePop();S.ended=k;S.started=false;found(k);save();k==='dead'?tone(90,1.4,'sawtooth',.14,0,35):sfx.good();ending(k)}
function ending(k){const n=Object.keys(S.locked).length;scene(s=>{s.innerHTML=sceneArt(k)+(k==='dead'?`<div style="position:absolute;left:760px;top:170px">${armHTML(0,700)}</div>`:'')+`<p>${ENDTEXT[k]}</p><div class="hatend ${k}">${svg(hatRaw(HATEND[k][0]),'0 0 130 130','width="150" height="150"')}<div class="pp talk">${HATEND[k][1]}</div></div><div class="pp" style="position:absolute;left:90px;bottom:54px;font-size:28px;color:var(--ink);padding:12px 20px;display:flex;gap:18px;align-items:center">${S.day}일 · 읽은 글자 ${n}/${KEYS.length} · 만든 것 ${S.done.length}/${RECIPES.length}${endRow(S.mode)}</div><button class="go" id="t2" style="right:80px;bottom:54px">처음으로</button>`;refresh(s);s.querySelector('#t2').onclick=()=>title()})}
function menu(){scene(s=>{const b=(id,t,y)=>`<button class="go" id="${id}" style="left:120px;top:${y}px;width:300px">${t}</button>`;s.innerHTML=b('a','계속',150)+b('b','소리 '+(S.mute?'켜기':'끄기'),246)+b('d','세부 설명 '+(S.detail?'끄기':'켜기'),342)+b('c','처음으로',438)+`<div style="position:absolute;left:560px;top:158px;font-size:26px;line-height:44px">결말${endRow('curse')}</div>${testBtns}`;
 s.querySelector('#a').onclick=()=>{hideScene();drawAll()};s.querySelector('#b').onclick=()=>{S.mute=!S.mute;save();menu()};s.querySelector('#d').onclick=()=>{toggleInfo();menu()};s.querySelector('#c').onclick=title})}

/* ---------- 고르는 판: 그림체와 책 배치 ---------- */
let pan=null;
function panel(k){const p=$('#panel');if(pan===k||!k){pan=null;p.style.display='none';return}pan=k;p.style.display='grid';drawPanel()}
function layThumb(L){const q=84/900,k=140/1600,b=(t,x,y,w,h)=>`<${t} style="left:${x*k}px;top:${y*q}px;width:${w*k}px;height:${h*q}px"></${t}>`,[x,y,s]=L.pg,w=(L.mode==='land'?LAND[0]:PW)*s,h=(L.mode==='land'?LAND[1]:840)*s,two=/spread|land|pair/.test(L.mode);let o='';
 if(L.mode==='one')o+=b('b',x,y,1130,200);else o+=b('b',x,y,w-(two?8:0),h)+(two?b('b',x+w+(L.mode==='pair'?16:8),y,w,h):'');if(L.notes)o+=b('em',...L.notes);const c=L.hand[0],hw=Math.min(560,L.hand[1]*.7);for(let i=0;i<6;i++)o+=b('s',c-hw/2+i*hw/6,760,hw/6-14,140);return o}
function drawPanel(){const p=$('#panel');p.dataset.k=pan;if(pan==='card'){p.innerHTML=CARDS.map(c=>`<button data-c="${c.id}" class="${c.id===CARDK?'on':''}"><span class="th">${[['leaf',10,-7],['pheat',86,5]].map(([k,x,r])=>`<span class="card" style="transform:translate(${x}px,12px) rotate(${r}deg) scale(.86)">${cardShell({k},cardBody({k}),c.id)}</span>`).join('')}</span>${c.n}<small>${c.d}</small></button>`).join('');return}
 if(pan==='mood'){p.innerHTML=MOODS.map(m=>`<button data-m="${m.id}" class="${m.id===MOOD?'on':''}"><span class="th" style="background:${m.id==='none'?'#7a563c':`url(art/mood-${m.id}-s.webp) 50% 50%/cover`};${m.id==='moonlit'?'image-rendering:pixelated':''}">${['leaf','pheat'].map((k,i)=>`<span class="card" style="transform:translate(${14+i*62}px,26px) rotate(${i?5:-6}deg) scale(.6)">${cardShell({k},cardBody({k}),m.card||'plain')}</span>`).join('')}</span>${m.n}<small>${m.d}</small></button>`).join('');return}
 if(pan==='view'){p.innerHTML=VIEWS.map(v=>`<button data-w-v="${v.id}" class="${v.id===VIEW?'on':''}"><span class="th"><span class="tb" style="transform:perspective(260px) rotateX(${v.a*1.25}deg)"><b></b><b></b><b></b></span></span>${v.n}<small>${v.d}</small></button>`).join('');return}
 p.innerHTML=pan==='style'?STYLES.map(k=>{const o=STYLE;STYLE=k;const h=`<button data-v="${k}" class="${k===o?'on':''}"><span class="th" style="background:${BRUSH[k]?(BRUSH[k].bit?BRUSH[k].bit[1]:BRUSH[k].light):{ink:'#e6d9c3',pixel:'#4a5a78',folk:'#0b0d0c'}[k]}">${k==='pixel'?`<svg viewBox="0 0 100 100">${paint(ART.mush)}</svg>`:svg(ART.mush,'0 0 100 100')}</span>${STYLENAME[k]}<small>${STYLEREF[k]}</small></button>`;STYLE=o;return h}).join(''):LAYS.map((L,i)=>`<button data-l="${L.id}" class="${L===LAY?'on':''}"><span class="th">${layThumb(L)}</span>${i+1}. ${L.n}<small>${L.d}</small></button>`).join('')}
$('#panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.m)setMood(b.dataset.m);else if(b.dataset.c)setCard(b.dataset.c);else if(b.dataset.wV)setView(b.dataset.wV);else if(b.dataset.v)setStyle(b.dataset.v);else setLay(b.dataset.l);drawPanel()});
let styleWant=null;
/* 그림 묶음을 먼저 불러온 다음 한 번에 바꾼다 */
function setStyle(k){styleWant=k;if(!PACK[k]&&k!=='pixel')return loadPack(k).then(()=>{if(styleWant===k)applyStyle(k)});applyStyle(k)}
function applyStyle(k){STYLE=k;stage.dataset.style=k;stage.style.setProperty('--tex',paperTex());try{localStorage.setItem(LOOK,k)}catch(e){}if(S){closePop();drawAll();if(sceneNow)scene(sceneNow)}if(pan)drawPanel()}
function setLay(id){if(brews.size||drag||flipping)return;useLay(id);camHome(true);try{localStorage.setItem(LAYSAVE,id)}catch(e){}closePop();$('#bk').innerHTML='';if(S.started){tidy()}drawAll();if(!T)hatHome();save()}

/* ---------- 저장과 시작 ---------- */
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
function fresh(mode){[...brews.keys()].forEach(stopBrew);endLesson();$('#cards').innerHTML='';hover=-1;delete camOf.night;delete camOf.day;GOAL=HOME();CAM=HOME();S={v:5,mode,phase:'night',day:1,lv:1,coin:0,candle:8,notes:{},locked:{},eff:{},met:{},done:[],piles:[],hand:[],orders:[],page:0,ln:0,book:false,id:0,made:0,sold:0,detail:false,mute:S?S.mute:false,started:false,ended:null,tut:{},told:{},hint:{},ht:0,cap:8,cart:0,cartK:[],circ:{thing:1},cin:{},con:'thing',more:0,nw:0,nh:0,asked:[],given:[]};newNight()}
/* 이미 아는 사람을 위해: 튜토리얼을 건너뛰면 설명만 사라진다. 책장은 똑같이 하나씩 풀린다 */
function skipAll(){const m=S.mode;endLesson();fresh(m);S.skip=true;S.started=true;geo();newNight();S.tut.book=1;fillBase();tidy();drawAll();save()}
function fit(){scale=Math.min(innerWidth/1600,innerHeight/900);ox=(innerWidth-1600*scale)/2;oy=(innerHeight-900*scale)/2;stage.style.transform=`translate(${ox}px,${oy}px) scale(${scale})`}
addEventListener('resize',fit);fit();
stage.addEventListener('click',e=>{const ag=e.target.closest('[data-again]');if(ag&&!T){again(+ag.dataset.again);return}const pn=e.target.closest('.pin,.unpin');if(pn){const r=pn.dataset.pin==null?null:+pn.dataset.pin;S.pin=S.pin===r?null:r;sfx.stamp();$$('.pin').forEach(b=>b.classList.toggle('on',+b.dataset.pin===S.pin));drawPin();save();return}if(e.target.closest('#pinned')&&S.pin!=null&&!T){const i=BOOK().findIndex(p=>p.b?.some(b=>b.r===S.pin));openBook(i);return}const q=e.target.closest('[data-pan]');if(q)return panel(q.dataset.pan);if(pan&&!e.target.closest('#panel,#tools'))panel();const w=e.target.closest('.w');if(w&&!w.closest('.card')&&!w.closest('#pop')&&!w.closest('.sheet'))return openPop(w.dataset.w,w);if(curKey&&!e.target.closest('#pop')&&!e.target.closest('.card'))closePop()});
stage.addEventListener('pointerover',e=>{const w=e.target.closest('.w')||e.target.closest('.card')?.querySelector('.w');$$('.w.hi').forEach(x=>x.classList.remove('hi'));if(w&&!drag)$$(`.w[data-w="${w.dataset.w}"]`).forEach(x=>x.classList.add('hi'));
 const t=e.target.closest('[data-t]'),tip=$('#tip');if(t&&t.dataset.t&&!drag){tip.textContent=t.dataset.t;tip.style.display='block';const r=rect(t);r.y+=+t.dataset.ty||0;/* 그림의 윗부분이 비었으면 그만큼 내려온다 */tip.style.left=Math.max(6,Math.min(1594-tip.offsetWidth,r.x+r.w/2-tip.offsetWidth/2))+'px';tip.style.top=(r.y>60?r.y-tip.offsetHeight-8:r.y+r.h+8)+'px'}else tip.style.display='none'});
const toggleInfo=()=>{S.detail=!S.detail;drawSide();save()};
$('#bS').onclick=()=>{tidy();sfx.drop();save()};$('#bM').onclick=()=>{panel();menu()};$('#bV').onclick=()=>panel('style');$('#bL').onclick=()=>panel('lay');$('#bC').onclick=()=>panel('card');$('#bT').onclick=()=>panel('view');$('#bN').onclick=()=>panel('mood');$('#flip').onclick=nextPhase;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.code;if(k==='KeyV')return setStyle(STYLES[(STYLES.indexOf(STYLE)+1)%STYLES.length]);if(k==='KeyN'&&!e.ctrlKey&&!e.metaKey){setMood(MOODS[(MOODS.findIndex(m=>m.id===MOOD)+1)%MOODS.length].id);if(pan)drawPanel();return}if(k==='KeyC'&&!e.ctrlKey&&!e.metaKey){setCard(CARDS[(CARDS.findIndex(c=>c.id===CARDK)+1)%CARDS.length].id);if(pan)drawPanel();return}if(k==='KeyT'&&!e.ctrlKey&&!e.metaKey){setView(VIEWS[(VIEWS.findIndex(v=>v.id===VIEW)+1)%VIEWS.length].id);if(pan)drawPanel();return}if(k==='Escape'){if(pan)return panel();if($('#scene').style.display==='block'||teaching())return;if(S.book)closeBook();return}if($('#scene').style.display==='block'||teaching())return;if(k==='KeyL')setLay(LAYS[(LAYS.indexOf(LAY)+1)%LAYS.length].id);if(k==='KeyB')$('#tab').click();if(k==='KeyI')toggleInfo();if(k==='KeyS')$('#bS').click();if(!S.book)return;if(k==='ArrowLeft'||k==='KeyA'||k==='PageUp'){e.preventDefault();pageStep(-1)}else if(k==='ArrowRight'||k==='KeyD'||k==='PageDown'){e.preventDefault();pageStep(1)}else if(k==='Home')turn(0);else if(k==='End')turn(openPages()-1)});
/* 처음 켰을 때의 모습. 값을 바꾸면 v 도 올린다. 그래야 전에 골라 둔 것이 남은 사람에게도 한 번 새 기본이 적용된다 */
const DEF={v:3,look:'pixel',card:'signal',lay:'pair',view:'slant',mood:'ember'};
async function start(d){const own=d&&d.def===DEF.v?d:null,get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},kept=get('upsidedown-def')===String(DEF.v),pick=(o,k,ok,def)=>[own?.[o],kept?get(k):null].find(x=>x&&ok(x))||def;
 STYLE=pick('look',LOOK,x=>STYLES.includes(x),DEF.look);stage.dataset.style=STYLE;stage.style.setProperty('--tex',paperTex());useLay(pick('lay',LAYSAVE,x=>LAYS.some(l=>l.id===x),DEF.lay));
 CARDK=pick('card','upsidedown-card',x=>CARDS.some(c=>c.id===x),DEF.card);stage.dataset.card=CARDK;VIEW=pick('view','upsidedown-view',x=>VIEWS.some(v=>v.id===x),DEF.view);
 if(own?.mood||kept&&get('upsidedown-mood'))loadMood(own?.mood);else{MOOD=MOODON=DEF.mood;before={s:DEF.look,c:DEF.card,v:DEF.view}}
 if(!kept)try{localStorage.setItem('upsidedown-def',DEF.v);for(const [k,v] of [[LOOK,STYLE],[LAYSAVE,LAY.id],['upsidedown-card',CARDK],['upsidedown-view',VIEW],['upsidedown-mood',JSON.stringify({m:MOOD,b:before})]])localStorage.setItem(k,v)}catch(e){}
/* 그림과 글꼴이 준비된 다음에 첫 화면을 연다. 늦어도 4초면 시작한다 */
 const wh=ms=>new Promise(r=>setTimeout(r,ms));await Promise.race([Promise.all([loadPack(STYLE),loadMoodImg(MOOD),document.fonts?.load?.(`700 40px ${getComputedStyle(stage).getPropertyValue('--font')}`,'가책').catch(()=>{})]),wh(4000)]);
 wireBook();wireHat();try{S=d&&d.v===5?d:JSON.parse(localStorage.getItem(SAVE))}catch(e){}if(!S||S.v!==5){S=null;fresh('curse')}geo();
 if(d&&d.v===5&&S.started){drawAll();lesson()}else if(d&&S.ended)ending(S.ended);else title();$('#boot')?.remove();loadPack('thumb')}
/* load 는 바깥 글꼴까지 기다리므로 쓰지 않는다 */
addEventListener('DOMContentLoaded',()=>{const hot=window.claude?.hot;hot?.snapshot?.(()=>({...S,def:DEF.v,look:STYLE,lay:LAY.id,card:CARDK,view:VIEW,mood:{m:MOOD,b:before}}));hot?.ready?hot.ready(start):start(hot?.data)});
