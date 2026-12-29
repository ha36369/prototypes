'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],stage=$('#stage');
const AREA={x:650,y:182,x2:1424,y2:716},CW=112,CH=152,STEP=44,HAND={x:1036,w:760,y:738};
const SAVE='upsidedown-grimoire-2',ENDSAVE='upsidedown-ends',LOOK='upsidedown-look';
let S,scale=1,ox=0,oy=0,drag=null,brews=new Map(),curKey=null;
const kindOf=c=>c.k,isSpell=c=>c.k[0]==='S'||c.k==='go'||c.k==='lcurse',isPotion=c=>c.k in PC;
const spellSign=c=>(c.f?'~':'')+(c.k==='go'?'GO':c.k==='lcurse'?'CURSE':c.k.slice(1)),BOOK=()=>BOOKS[S.mode],inHand=k=>k in WORD&&!/^(gob|go|curse)$/.test(k);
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
const sfx={drop:()=>tone(190,.07,'triangle',.2,0,120),lift:()=>tone(260,.05,'triangle',.1),flip:()=>{tone(300,.09,'square',.05,0,600);tone(600,.09,'square',.05,.08,280)},brew:()=>[0,.2,.45,.7,.9].forEach((d,i)=>tone(150+i*35,.12,'sine',.16,d,260+i*30)),good:()=>[392,494,659].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.08)),bad:()=>tone(150,.35,'sawtooth',.08,0,60),coin:()=>{tone(1050,.06,'square',.05);tone(1400,.18,'square',.05,.06)},page:()=>tone(900,.09,'sawtooth',.03,0,200),stamp:()=>{tone(120,.12,'square',.14,0,60)}};

/* ---------- 낱말과 메모 ---------- */
function noteOf(w){if(S.notes[w])return S.notes[w];const p=w.split('-');if(p.length<2)return '';const n=p.map(q=>S.notes[q]||'?');return n.every(x=>x==='?')?'':p.length===2&&p[0]===p[1]?n[0]+' ×2':n.join('·')}
const lockedW=w=>w.split('-').every(q=>S.locked[q])&&(!w.includes('-')||!S.notes[w]);
function word(w,h=36){return `<span class="w${lockedW(w)?' ok':''}" data-w="${w}">${glyph(w,h)}<i class="n"></i></span>`}
const sentence=(t,h=36,c='')=>`<div class="sen ${c}">${t.split(' ').map(w=>w==='.'?'<span class="stop"></span>':word(w,h)).join('')}</div>`;
function refresh(root=stage){root.querySelectorAll('.w').forEach(e=>{e.lastElementChild.textContent=noteOf(e.dataset.w);e.classList.toggle('ok',lockedW(e.dataset.w))})}
const pagesWith=q=>BOOK().map((p,i)=>(p.grid?p.grid.map(g=>g[1]):p.b.map(b=>b.t||(b.r!=null?recipeText(RECIPES[b.r]):''))).join(' ').split(/[ -]/).includes(q)?i:-1).filter(i=>i>=0);

/* ---------- 책 ---------- */
function drawBook(){const p=BOOK()[S.page];let h='';
 if(p.grid)h=`<div class="grid">${p.grid.map(([k,t])=>`<div>${plate(k)}${sentence(t,46)}</div>`).join('')}</div>`;
 else for(const b of p.b){if(b.p)h+=plate(b.p);else if(b.hr)h+='<hr>';else h+=sentence(b.t||recipeText(RECIPES[b.r]),54,b.r!=null&&S.done.includes(b.r)?'done':'')}
 $('#page').innerHTML=h;refresh($('#page'));$('#prev').disabled=!S.page;$('#next').disabled=S.page===BOOK().length-1;
 $('#pips').innerHTML=BOOK().map((_,i)=>`<button data-p="${i}" class="${i===S.page?'on':i===BOOK().length-1?'goal':''}" aria-label="${i+1}쪽">${i+1}</button>`).join('');
 $('#book').classList.toggle('shut',!S.book)}
function turn(n){if(n<0||n>=BOOK().length)return;S.page=n;closePop();sfx.page();drawBook()}

/* ---------- 적기 창 ---------- */
function openPop(w,el){closePop();const ps=w.split('-'),uniq=ps.length===2&&ps[0]===ps[1]?[ps[0]]:ps,pop=$('#pop');curKey=w;
 const at=[...new Set(ps.flatMap(pagesWith))].sort();
 pop.innerHTML=`<div class="row">${uniq.map(q=>`<div class="cell">${glyph(q,74)}${S.locked[q]?'<b></b>':`<input id="n-${q.replace('~','not-')}" data-k="${q}" maxlength="10" autocomplete="off" aria-label="이 글자의 뜻">`}</div>`).join('')}</div>`
  +(ps.length>1?`<input class="all" id="n-all" data-k="${w}" maxlength="14" autocomplete="off" aria-label="합친 뜻" data-t="합쳐서 읽은 뜻">`:'')
  +(at.length?`<div class="at" data-t="이 글자가 나오는 쪽"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M2 3H11V21H2ZM13 3H22V21H13Z" fill="${K}"/></svg>${at.map(i=>`<button data-p="${i}">${i+1}</button>`).join('')}</div>`:'');
 pop.querySelectorAll('b').forEach((b,i)=>b.textContent=S.notes[uniq.filter(q=>S.locked[q])[i]]);
 pop.querySelectorAll('input').forEach(i=>i.value=S.notes[i.dataset.k]||'');
 pop.style.display='block';const r=rect(el),pw=pop.offsetWidth,ph=pop.offsetHeight;
 pop.style.left=Math.max(8,Math.min(1592-pw,r.x+r.w/2-pw/2))+'px';pop.style.top=(r.y+r.h+12+ph>892?Math.max(8,r.y-ph-12):r.y+r.h+12)+'px';
 const first=pop.querySelector('input');if(first){first.focus({preventScroll:true});first.select()}speak(w)}
function closePop(){if(curKey){$('#pop').style.display='none';curKey=null;save()}}
$('#pop').addEventListener('input',e=>{const k=e.target.dataset.k,v=e.target.value.trim();if(v)S.notes[k]=v;else delete S.notes[k];refresh();if(S.hint===0&&v)setHint(1)});
$('#pop').addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Enter'){const a=[...$('#pop').querySelectorAll('input')],i=a.indexOf(e.target);a[i+1]&&!a[i+1].classList.contains('all')?a[i+1].focus():closePop()}if(e.key==='Escape')closePop()});
$('#pop').addEventListener('click',e=>{const b=e.target.closest('button');if(b){const p=+b.dataset.p;S.book=true;turn(p)}});

/* ---------- 카드 ---------- */
const ORDER=['water','leaf','sunf','mush','dand','stone','coal',...Object.keys(PC),'lcurse'];
const newCard=k=>({id:++S.id,k});
/* 새 카드가 날아오는 출발점. 저장하지 않는다 */
const origin=new Map();
function cardHTML(c){const w=CARDWORD(c.k),art=/^S|^go$|^lcurse$/.test(c.k)?spellSign(c):null;
 if(art||c.k==='gob'||c.k==='curse')return `<div class="pic">${svg(art?SP[art]:ART[c.k])}</div>${art?`<svg class="turn" viewBox="0 0 26 26" width="26" height="26"><path d="M4 11A9 9 0 0 1 21 9M22 15A9 9 0 0 1 5 17" fill="none" stroke="${P}" stroke-width="3.5"/><path d="M23 2V11H14ZM3 24V15H12Z" fill="${P}"/></svg>`:''}<span class="nm">${art?SPN[art]:c.k==='curse'?'저주':'부서진 이동'}</span>`;
 return `<div class="lab">${w?word(w,27):''}</div><div class="pic"${w?'':' style="height:138px"'}>${svg(c.k==='me'?mePic(S.mode==='curse'?S.day:0,S.drank):ART[c.k])}</div>${S.eff[c.k]?`<div class="eff" style="top:58px">${svg(EFF[c.k])}</div>`:''}`}
function cardEl(c){let e=document.getElementById('c'+c.id),fresh=!e;if(!e){e=document.createElement('div');e.id='c'+c.id;e.dataset.id=c.id;$('#cards').append(e)}
 const sig=[STYLE,c.k,c.f?1:0,S.eff[c.k]?1:0,c.k==='me'?S.day+(S.drank||''):''].join();if(e.dataset.sig!==sig){e.dataset.sig=sig;e.innerHTML=cardHTML(c);refresh(e);e.className='card'+(isSpell(c)||c.k==='gob'||c.k==='curse'?' sp':'');if(c.k==='gob')e.dataset.t='나를 떨어뜨린 마법. 부서졌다';else if(c.k==='curse')e.dataset.t='내게 걸린 저주. 묶여 있다';else if(c.k==='me')e.dataset.t='나';else if(isSpell(c))e.dataset.t=SPN[spellSign(c)]}
 if(fresh&&origin.has(c.id)){/* 뒷면으로 날아와 뒤집힌다 */const o=origin.get(c.id);origin.delete(c.id);e.style.transition='none';e.style.transform=`translate(${o.x}px,${o.y}px) rotate(${o.r||0}deg)`;void e.offsetWidth;e.style.transition='';
  if(o.back){const b=document.createElement('div');b.className='back';b.innerHTML=glyph('DO',60);e.append(b);e.animate([{scale:'1 1'},{scale:'0 1.08',offset:.5},{scale:'1 1'}],{duration:300,delay:170});setTimeout(()=>b.remove(),320)}
  e.animate([{boxShadow:'18px 26px 0 #0004'},{}],{duration:380})}
 return e}
let hover=-1;
/* 손패: 부채꼴로 펼치고, 같은 카드끼리는 바짝 붙인다. 올리면 솟고 옆 카드가 비켜난다 */
function fan(){const h=S.hand,n=h.length;if(!n)return[];const gap=h.map((c,i)=>i?(c.k===h[i-1].k?.36:1):0),sum=gap.reduce((a,b)=>a+b,0)||1,sp=Math.min(92,(HAND.w-CW)/sum),W=sum*sp;let x=HAND.x-CW/2-W/2;const hi=h.findIndex(c=>c.id===hover);
 return h.map((c,i)=>{x+=gap[i]*sp;const t=n>1?(x+CW/2-HAND.x)/(HAND.w/2):0;return c.id===hover?{x,y:HAND.y-52,r:0,s:1.12}:{x:x+(hi<0?0:i<hi?-16:i>hi?34:0),y:HAND.y+t*t*24,r:t*9,s:1}})}
const lastPos=new Map();
function layout(){const live=new Set(),put=(c,x,y,r,s,z,d)=>{const e=cardEl(c);live.add(e.id);e.classList.toggle('drag',!!d);e.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;e.style.zIndex=z;lastPos.set(c.id,{x,y,r});return e};
 S.piles.forEach((p,pi)=>{const d=drag&&drag.p===p;if(S.phase==='day'&&!d)return;p.cards.forEach((c,i)=>put(c,p.x+(d?i*(drag.tilt||0)*-.5:0),p.y+i*STEP,d?drag.tilt||0:((c.id*37)%5-2)*.5,d?1.07:1,(d?5000:100+pi*10)+i,d).classList.toggle('brew',brews.has(p)))});
 const F=fan();S.hand.forEach((c,i)=>put(c,F[i].x,F[i].y,F[i].r,F[i].s,c.id===hover?2900:2000+i));
 $$('.card').forEach(e=>live.has(e.id)||e.remove())}
const pile=(x,y,cards)=>({x,y,cards}),ph=p=>CH+(p.cards.length-1)*STEP;
function clamp(p){p.x=Math.max(S.book?AREA.x:60,Math.min(AREA.x2-CW,p.x));p.y=Math.max(AREA.y,Math.min(AREA.y2-ph(p),p.y))}
const hit=(x,y,w,h,q)=>Math.max(0,Math.min(x+w,q.x+CW)-Math.max(x,q.x))*Math.max(0,Math.min(y+h,q.y+ph(q))-Math.max(y,q.y));
function freeSpot(h=CH){let best=null,bs=1e9;for(let y=AREA.y+172;y+h<=AREA.y2;y+=44)for(let x=AREA.x+2;x+CW<=AREA.x2;x+=128){let o=0;for(const q of S.piles)o+=hit(x-4,y-4,CW+8,h+8,q);if(o<bs){bs=o;best=[x,y]}if(!o)return best}return best||[AREA.x+300,AREA.y+190]}
function toHand(c,from){if(from)origin.set(c.id,from);const o=ORDER.indexOf(c.k);let i=S.hand.findIndex(q=>ORDER.indexOf(q.k)>o);if(i<0)i=S.hand.length;S.hand.splice(i,0,c)}
const gain=(k,from)=>toHand(newCard(k),from);
/* 식탁의 재료와 물약을 손패로 거두고, 마법은 윗줄에 늘어놓는다 */
function tidy(){const keep=S.piles.filter(p=>brews.has(p)),all=S.piles.flatMap(p=>brews.has(p)?[]:p.cards);S.piles=keep;const ord=k=>['SHEAT','SLIGHT','SWIND','go','gob','curse','me'].indexOf(k);
 all.filter(c=>inHand(c.k)).forEach(c=>toHand(c));all.filter(c=>!inHand(c.k)).sort((a,b)=>ord(a.k)-ord(b.k)).forEach((c,i)=>S.piles.push(pile(AREA.x+2+i*128,AREA.y+2,[c])));layout()}

/* ---------- 조합 ---------- */
function tryBrew(p){if(S.phase!=='night')return;const sp=p.cards.filter(isSpell),ing=p.cards.filter(c=>!isSpell(c));if(sp.length!==1||!ing.length)return;const s=sp[0],alone=ing.length===1&&ing[0].k==='me';
 /* 나에게 직접 거는 마법 */
 const cast=alone&&(s.k==='go'||s.k==='lcurse'||(S.mode==='curse'&&spellSign(s)==='~WIND'&&S.drank==='psleep'));
 if(!cast&&(ing.length<2||S.candle<=0||ing.some(c=>c.k==='me')||!s.k.startsWith('S'))){if(S.candle<=0)$('#flip').classList.add('call');return nope(s)}
 const bar=document.createElement('div');bar.className='bar';bar.innerHTML='<i></i>';bar.style.left=p.x+'px';bar.style.top=p.y-22+'px';stage.append(bar);
 const a=bar.firstChild.animate([{width:0},{width:'100%'}],{duration:1300,fill:'forwards'});brews.set(p,{bar,a});sfx.brew();layout();a.onfinish=()=>{stopBrew(p);cast?castMe(s):finish(p,s,ing)}}
function stopBrew(p){const b=brews.get(p);if(b){b.a.onfinish=null;b.a.cancel();b.bar.remove();brews.delete(p);layout()}}
function nope(c){const e=document.getElementById('c'+c.id);if(!e)return;e.classList.remove('no','new');void e.offsetWidth;e.classList.add('no')}
function finish(p,sp,ing){const key=ing.map(kindOf).sort().join(),same=r=>[...r[1]].sort().join()===key,i=RECIPES.findIndex(r=>r[0]===spellSign(sp)&&same(r)),relic=ing.find(c=>c.k==='gob'||c.k==='curse');
 S.candle--;const x=p.x,y=p.y;S.piles.splice(S.piles.indexOf(p),1);
 const back=pile(x+CW+16,y,[sp]);
 if(i>=0){const out=newCard(RECIPES[i][2]),np=pile(x,y,[out]);S.piles.push(back,np);if(!S.done.includes(i))S.done.push(i);origin.set(out.id,{x,y,back:1});puff(x,y,PC[out.k]||Y);sfx.good();if(S.hint===0||S.hint===1)setHint(2);
  if(inHand(out.k))setTimeout(()=>{if(S.piles.includes(np)&&np.cards.length===1&&!(drag&&drag.p===np)&&!brews.has(np)){S.piles.splice(S.piles.indexOf(np),1);toHand(out);sfx.lift();layout();save()}},1100)}
 else if(RECIPES.some(same)){/* 재료는 맞고 마법만 틀림: 재료를 돌려주고 노란 연기 */
  S.piles.push(back,pile(x,y,ing));puff(x,y,Y);sfx.bad();S.miss++}
 else{S.piles.push(back);if(relic)S.piles.push(pile(x,y,[relic]));puff(x,y,K);sfx.bad();S.miss++}
 S.piles.forEach(clamp);layout();drawBook();drawSide();if(S.miss>2&&!S.flipped)setHint('flip');save()}
/* 물약을 내가 마신다: 효과를 눈으로 확인하는 값비싼 방법 */
function drink(c){S.drank=c.k;S.eff[c.k]=1;tone(330,.3,'sine',.14,0,700);if(c.k==='psick'&&S.mode==='curse'){layout();setTimeout(()=>finale('poison'),900);return}
 if(c.k==='pheal'&&S.mode==='curse'&&!S.healed){S.healed=true;S.candle+=2;sfx.good()}drawSide();layout();save()}
async function castMe(c){const s=spellSign(c);if(s==='~GO')return finale('home');if(s==='CURSE')return finale('twice');if(s==='~CURSE')return finale('cure');if(s==='~WIND')return finale('sleep');
 tone(800,1.2,'sine',.1,0,120);found('far');S.day+=3;tidy();await say('far',ENDTEXT.far);S.phase='night';newNight();drawAll();save()}
function puff(x,y,c){const e=document.createElement('div');e.className='puff';e.style.left=x-20+'px';e.style.top=y-10+'px';e.innerHTML=svg(ci(c,50,56,30)+ci(c,24,66,18)+ci(c,76,64,20)+ci(c,38,34,18)+ci(c,66,32,15)+l(c===K?P:K,4,'M34 62Q50 44 66 62M44 34Q52 26 60 34'));stage.append(e);setTimeout(()=>e.remove(),1000)}
/* 카드를 내려놓을 때 튀는 먼지와 옆 카드의 흔들림 */
function thud(p){const e=document.createElement('div');e.style.cssText=`position:absolute;left:${p.x-26}px;top:${p.y-20}px;width:${CW+52}px;height:${ph(p)+40}px;z-index:99;pointer-events:none`;const h=ph(p)+40,w=CW+52;e.innerHTML=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="${getComputedStyle(stage).getPropertyValue('--on')}" stroke-width="5"><path d="M4 8L20 18M${w-4} 8L${w-20} 18M4 ${h-6}L20 ${h-18}M${w-4} ${h-6}L${w-20} ${h-18}M0 ${h/2}H16M${w} ${h/2}H${w-16}"/></svg>`;stage.append(e);e.animate([{scale:.85,opacity:1},{scale:1.1,opacity:0}],{duration:280}).onfinish=()=>e.remove();
 p.cards.forEach((c,i)=>document.getElementById('c'+c.id)?.animate([{scale:'1.1 1.1'},{scale:'1.06 .93',offset:.45},{scale:'1 1'}],{duration:210,delay:i*25}));
 for(const q of S.piles)if(q!==p&&Math.hypot(q.x-p.x,q.y-p.y)<230)q.cards.forEach(c=>document.getElementById('c'+c.id)?.animate([{rotate:'0deg'},{rotate:(q.x>p.x?2.5:-2.5)+'deg'},{rotate:'0deg'}],{duration:240}))}

/* ---------- 끌기 ---------- */
const pt=e=>({x:(e.clientX-ox)/scale,y:(e.clientY-oy)/scale});
function rect(el){const r=el.getBoundingClientRect();return{x:(r.left-ox)/scale,y:(r.top-oy)/scale,w:r.width/scale,h:r.height/scale}}
$('#cards').addEventListener('pointerdown',e=>{const el=e.target.closest('.card');if(!el||e.button>0||drag)return;closePop();const id=+el.dataset.id,m=pt(e),hi=S.hand.findIndex(c=>c.id===id);
 if(hi>=0)drag={hand:true,c:S.hand[hi],sx:m.x,sy:m.y,el,pid:e.pointerId};else{const p=S.piles.find(q=>q.cards.some(c=>c.id===id)),i=p.cards.findIndex(c=>c.id===id);drag={src:p,i,c:p.cards[i],sx:m.x,sy:m.y,el,pid:e.pointerId}}e.preventDefault()});
$('#cards').addEventListener('pointerover',e=>{if(drag)return;const el=e.target.closest('.card'),id=el?+el.dataset.id:-1,h=S.hand.some(c=>c.id===id)?id:-1;if(h!==hover){hover=h;layout()}});
$('#cards').addEventListener('pointerout',e=>{if(!drag&&hover>=0&&!e.relatedTarget?.closest?.('.card')){hover=-1;layout()}});
function target(p){if(S.phase!=='night')return null;let t=null,b=2600;for(const q of S.piles)if(q!==p){const a=hit(p.x,p.y,CW,CH,q);if(a>b&&q.cards.length+p.cards.length<=6){b=a;t=q}}return t}
const overHand=p=>p.y>AREA.y2-88&&p.x>AREA.x-60;
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;const m=pt(e);
 if(!drag.p){if(Math.hypot(m.x-drag.sx,m.y-drag.sy)<6)return;hover=-1;let p;
  if(drag.hand){const o=lastPos.get(drag.c.id);S.hand.splice(S.hand.indexOf(drag.c),1);p=pile(m.x-CW/2,m.y-CH*.42,[drag.c]);S.piles.push(p);drag.dx=CW/2;drag.dy=CH*.42}
  else{const {src,i}=drag;stopBrew(src);p=src;if(i>0){p=pile(src.x,src.y+i*STEP,src.cards.splice(i));S.piles.push(p)}else S.piles.push(S.piles.splice(S.piles.indexOf(src),1)[0]);drag.dx=drag.sx-p.x;drag.dy=drag.sy-p.y}
  drag.p=p;drag.lx=m.x;drag.tilt=0;sfx.lift()}
 /* 움직이는 빠르기만큼 기운다 */
 drag.tilt=Math.max(-16,Math.min(16,drag.tilt*.8+(m.x-drag.lx)*.45));drag.lx=m.x;drag.p.x=m.x-drag.dx;drag.p.y=m.y-drag.dy;layout();
 const t=target(drag.p),tid=t?t.cards.at(-1).id:-1,g=guestAt(drag.p);$$('.card.aim').forEach(x=>x.dataset.id!=tid&&x.classList.remove('aim'));if(t)document.getElementById('c'+tid).classList.add('aim');$$('.guest').forEach((el,i)=>el.classList.toggle('over',i===g))});
setInterval(()=>{if(drag&&drag.p&&Math.abs(drag.tilt)>.4){drag.tilt*=.72;layout()}},50);
const guestAt=p=>{if(S.phase!=='day'||p.y>540)return -1;return S.orders.findIndex((o,i)=>!o.out&&p.x+CW/2>650+i*264&&p.x+CW/2<650+(i+1)*264)};
function flipCard(c){c.f=!c.f;S.flipped=true;sfx.flip();if(S.hint==='flip')setHint(S.hintBack);layout();const e=document.getElementById('c'+c.id);e.animate([{scale:'1 1',rotate:'0deg'},{scale:'1.18 1.18',rotate:'-90deg'},{scale:'1 1',rotate:'0deg'}],{duration:300,easing:'ease-out'});e.querySelector('.pic').animate([{transform:'rotate(-180deg)'},{transform:'none'}],{duration:300,easing:'ease-out'})}
function drop(e){if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;$$('.guest').forEach(g=>g.classList.remove('over'));$$('.aim').forEach(x=>x.classList.remove('aim'));
 if(!d.p){if(e.type!=='pointerup')return;const c=d.c,w=CARDWORD(c.k);if(isSpell(c)){if(d.src)stopBrew(d.src);flipCard(c);if(d.src)tryBrew(d.src);save()}else if(w)openPop(w,d.el.querySelector('.w')||d.el);else nope(c);return}
 const p=d.p,home=()=>{const i=S.piles.indexOf(p);if(i>=0)S.piles.splice(i,1);p.cards.filter(c=>inHand(c.k)).forEach(c=>toHand(c));const rest=p.cards.filter(c=>!inHand(c.k));if(rest.length){const q=pile(p.x,AREA.y2-CH,rest);clamp(q);S.piles.push(q)}};
 if(S.phase==='day'){const g=guestAt(p),c=p.cards[0];if(g>=0&&(isPotion(c)||c.k==='lcurse')){S.piles.splice(S.piles.indexOf(p),1);giveFly(g,c,p);return}home();sfx.drop();layout();save();return}
 if(overHand(p)){home();sfx.drop();layout();save();return}
 const t=target(p);
 if(t&&t.cards.length===1&&t.cards[0].k==='me'&&p.cards.length===1&&isPotion(p.cards[0])){S.piles.splice(S.piles.indexOf(p),1);drink(p.cards[0]);thud(t);return}
 if(t){stopBrew(t);t.cards.push(...p.cards);S.piles.splice(S.piles.indexOf(p),1);clamp(t);S.piles.push(S.piles.splice(S.piles.indexOf(t),1)[0]);layout();thud(t);tryBrew(t)}else{clamp(p);layout();thud(p);if(p.cards.length>1)tryBrew(p)}
 sfx.drop();save()}
/* 물약 카드를 손님에게 낸다: 카드가 손님 쪽으로 빨려 들어간다 */
function giveFly(g,c,p){const e=document.getElementById('c'+c.id);layout();const q=document.createElement('div');q.className='card'+(isSpell(c)?' sp':'');q.innerHTML=e?e.innerHTML:cardHTML(c);q.style.cssText='z-index:6000;pointer-events:none;transition:none';stage.append(q);const x=650+g*264+76;q.animate([{transform:`translate(${p.x}px,${p.y}px)`},{transform:`translate(${x}px,${380}px) rotate(-8deg) scale(1.15)`,offset:.5},{transform:`translate(${x}px,440px) rotate(200deg) scale(.1)`}],{duration:460,easing:'ease-in'}).onfinish=()=>{q.remove();c.k==='lcurse'?finale(c.f?'free':'pass'):serve(g,c)}}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);

/* ---------- 손님 ---------- */
function makeOrders(day){const plan=PLAN[day-1],ks=Object.keys(ASK),bag=[...ks].sort(()=>Math.random()-.5),off=Math.random()*6|0;
 return [0,1,2].map(i=>{let k=plan?plan[i]:(Math.random()<.6?'!':'')+bag[i];if(Array.isArray(k))return{need:k[1],say:'GIVE '+WORD[k[1]],mood:'',who:(i*2+off)%6};
  const trap=k[0]==='!';if(trap)k=k.slice(1);const known=(S.met[k]||0);return{need:ASK[k][0],kind:k,say:S.mode==='curse'&&k==='sick'&&day>3?CURSED_SAY:trap?TRAP[k]:ASK[k][1],mood:known<2?k:'',who:(i*2+off+day)%6}})}
function drawTop(){const L=$('#line');stage.classList.toggle('day',S.phase==='day');
 $('#cloth').innerHTML=cloth(S.phase==='night');
 L.innerHTML=S.orders.map((o,i)=>S.phase==='night'?`<div class="slip" style="left:${12+i*262}px;rotate:${[-1.5,1,-.6][i]}deg"><div class="say">${sentence(o.say,36).replace('class="sen "','class="say"')}</div></div>`
  :`<div class="guest ${S.mode==='curse'?'ghost':''} ${o.out?'gone':''} ${o.mood==='cold'?'cold':''}" style="left:${8+i*264}px"><div class="bub">${sentence(o.say,42).replace('class="sen "','class="say"')}</div><div class="who">${folk(o.who,o.mood)}</div><div class="pay">${PRICE[o.need]}${svg(ART.coin,'0 0 100 100','width="30" height="30"')}</div></div>`).join('');refresh(L)}
async function serve(i,c){const o=S.orders[i],el=$$('.guest')[i],who=el.querySelector('.who'),ok=c.k===o.need;o.out=true;S.eff[c.k]=1;if(o.kind)S.met[o.kind]=(S.met[o.kind]||0)+1;
 if(ok){S.coin+=PRICE[o.need];S.sold++}save();
 el.classList.remove('cold');el.querySelector('.bub').style.visibility='hidden';who.innerHTML=folk(o.who,c.k);if(c.k==='pfly')el.classList.add('fly');if(c.k==='pcold')el.classList.add('cold');tone(330,.3,'sine',.12,0,700);
 await wait(1200);el.classList.remove('cold','fly');who.innerHTML=folk(o.who,ok?'happy':c.k==='psick'?'psick':'sick');
 if(ok){sfx.coin();drawSide();speak('GIVE-LIGHT',230)}else{sfx.bad();speak('NO-NO',130)}
 const y=el.querySelector('.pay');y.style.fontSize='56px';if(!ok)y.style.visibility='hidden';
 await wait(1000);el.classList.add('gone');y.style.visibility='hidden';if(S.hint===3)setHint(4);drawSide();save()}

/* ---------- 오른쪽 칸 ---------- */
const PACK=[{k:'water',c:2,n:3,t:'물 3병',col:'#5b9fd0'},{k:'plant',c:3,n:4,t:'풀 4장. 종류는 섞여 나온다',col:G},{k:'rock',c:3,n:3,t:'돌 3장. 종류는 섞여 나온다',col:'#93a6ad'}];
const candleArt=n=>paint((S.candle?`<g transform="translate(29 ${(n-S.candle)*32-8}) scale(.52 .7)">${SP.HEAT}</g>`:'')+Array.from({length:S.candle},(_,i)=>`<path d="M30 ${60+(n-1-i)*32}h50v27h-50z" fill="${P}" stroke="${K}" stroke-width="4"/>`).join('')+`<path d="M8 ${62+n*32}h94" stroke="${K}" stroke-width="12"/>`);
function drawSide(){$('#coin').innerHTML=svg(ART.coin,'0 0 100 100','width="42" height="42"')+S.coin;const n=S.phase==='night',CANDLE=Math.max(8,S.candle);$('#days').innerHTML=S.mode==='curse'?[1,2,3,4,5,6,7].map(i=>`<i class="${i<S.day?'x':i===S.day?'now':''}"></i>`).join(''):'';$('#days').dataset.t=S.mode==='curse'?`이레 가운데 ${S.day}일째`:'';
 $('#mid').innerHTML=n?`<svg data-a data-t="남은 마법 ${S.candle}번" width="110" height="${70+CANDLE*32}" viewBox="0 0 110 ${70+CANDLE*32}">${candleArt(CANDLE)}</svg><div class="cap">남은 마법 ${S.candle}번</div>`
  :PACK.map((p,i)=>`<button class="pack ${S.coin<p.c?'poor':''}" data-b="${i}" data-t="${p.t}" aria-label="${p.t}, 동전 ${p.c}개"><div class="top" style="background:${p.col}"></div>${svg(p.k==='water'?ART.water:p.k==='plant'?at(6,4,.6,ART.leaf)+at(38,34,.62,ART.sunf):at(0,8,.62,ART.stone)+at(38,36,.6,ART.coal),'0 0 100 100','width="100" height="100" style="margin:8px auto"')}<span class="ct">${p.n}</span><span class="pr">${p.c}</span></button><div class="cap">${p.t.split('.')[0]}</div>`).join('');
 $('#flip').innerHTML=svg(n?ci(R,50,54,24)+rays(R,50,54,32,46,12,6):f(P,'M56 14A38 38 0 1 0 88 66A32 32 0 0 1 56 14Z'),'0 0 100 100','width="84" height="84"');$('#flip').dataset.t=n?'밤을 마치고 장사 시작':'장사를 마치고 밤으로';$('#flip').setAttribute('aria-label',$('#flip').dataset.t);
 $('#flip').classList.toggle('call',n?S.candle===0:S.orders.every(o=>o.out));$('#bI').classList.toggle('on',S.detail);stage.classList.toggle('detail',S.detail)}
const draw=(b,src)=>{if(!S[b].length)S[b]=[...src].sort(()=>Math.random()-.5);return S[b].pop()};
$('#mid').addEventListener('click',e=>{const b=e.target.closest('.pack');if(!b)return;const p=PACK[b.dataset.b];if(S.coin<p.c)return sfx.bad();S.coin-=p.c;sfx.coin();
 const ks=p.k==='water'?Array(3).fill('water'):p.k==='plant'?['leaf',...[1,2,3].map(()=>draw('bagP',['sunf','mush','dand','sunf','mush','leaf']))]:[1,2,3].map(()=>draw('bagS',['stone','coal']));
 const r=rect(b);ks.forEach((k,i)=>setTimeout(()=>{gain(k,{x:r.x,y:r.y,r:-20+i*14,back:1});layout();sfx.drop();save()},i*130));b.animate([{scale:1},{scale:'1.15 .8'},{scale:1}],{duration:220});setTimeout(drawSide,240)});
function setHint(h){if(h==='flip'){if(S.hint==='flip')return;S.hintBack=S.hint}S.hint=h;drawHint()}
function drawHint(){const T={0:'글자를 눌러 짐작한 뜻을 적는다',1:'손패의 재료를 내려놓아 겹치고, 맨 위에 마법 카드를 올린다',2:'해를 누르면 아침이 된다',3:'물약을 손님에게 끌어다 준다',4:'재료를 사고, 달을 눌러 밤으로 간다',flip:'마법 카드를 눌러 본다'}[S.hint];$('#hint').style.display=T?'block':'none';$('#hint').textContent=T||''}

/* ---------- 낮과 밤 ---------- */
let busy=false;
function newNight(){S.candle=CANDLES[S.mode](S.day);S.orders=makeOrders(S.day);S.drank=null;S.healed=false}
async function nextPhase(){if(busy||brews.size||drag)return;busy=true;closePop();await grade();
 if(S.phase==='night'){tidy();S.phase='day';S.drank=null;S.hint=S.day===1?3:9}
 else{if(S.mode==='curse'&&S.day>=7){busy=false;return finale('dead')}
  S.phase='night';S.day++;newNight();S.hint=9;
  const has=k=>S.hand.some(c=>c.k===k);if(S.coin<5&&!(has('water')&&has('leaf')))['water','water','leaf','leaf'].forEach(k=>gain(k,{x:1500,y:300,back:1}));/* 막히지 않게 이웃이 두고 간다 */
  if(S.day===2&&!S.flipped)S.hintBack=9,S.hint='flip'}
 tone(S.phase==='day'?330:440,.5,'triangle',.12,0,S.phase==='day'?660:220);wipe();drawAll();save();busy=false}
function wipe(){const e=document.createElement('div');e.style.cssText='position:absolute;inset:0;z-index:9400;pointer-events:none;background:var(--ink)';stage.append(e);e.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:380,easing:'ease-in'}).onfinish=()=>e.remove()}
/* 옆집 아이의 공책 검사: 아직 확정되지 않은 글자를 셋 이상 맞혔을 때만 동그라미. 하나씩 찍어 맞히는 것을 막는다 */
async function grade(){const left=KEYS.filter(k=>!S.locked[k]),ok=left.filter(k=>meansOk(k,S.notes[k]));if(!ok.length||ok.length<Math.min(3,left.length))return;
 const m=$('#mark');m.innerHTML=`<div class="in"><div class="kid">${goose('happy')}</div>${ok.map((k,i)=>`<div class="c">${glyph(k,64)}<span></span><svg class="o" viewBox="0 0 104 68" fill="none"><path style="animation-delay:${.35+i*.28}s" d="M60 6C20 2 4 22 8 40C14 66 90 68 98 36C100 14 66 2 40 10" stroke="${R}" stroke-width="5"/></svg></div>`).join('')}</div>`;
 m.querySelectorAll('.c span').forEach((s,i)=>s.textContent=S.notes[ok[i]]);m.style.display='grid';ok.forEach((k,i)=>{S.locked[k]=1;setTimeout(sfx.stamp,350+i*280)});
 await Promise.race([wait(1900+ok.length*330),new Promise(r=>m.onclick=r)]);m.style.display='none';refresh();save()}
function drawAll(){drawTop();drawSide();drawBook();layout();drawHint()}

/* ---------- 장면 ---------- */
let sceneNow=null;/* 그림체를 바꾸면 지금 장면을 다시 그린다 */
function scene(draw){sceneNow=draw;const s=$('#scene');s.onclick=null;s.innerHTML='';s.style.display='block';draw(s);return s}
const hideScene=()=>{sceneNow=null;$('#scene').style.display='none';$('#scene').innerHTML=''};
const say=(k,t)=>new Promise(r=>scene(s=>{s.innerHTML=sceneArt(k)+(t?`<p>${t}</p>`:'');s.onclick=()=>{s.onclick=null;hideScene();r()}}));
const seen=()=>{try{return JSON.parse(localStorage.getItem(ENDSAVE))||{}}catch(e){return ENDMEM}};const ENDMEM={};
function found(k){ENDMEM[k]=1;const e=seen();e[k]=1;try{localStorage.setItem(ENDSAVE,JSON.stringify(e))}catch(x){}}
const ENDICON={home:()=>hs(0,2,1,Y),far:()=>SP.GO.replaceAll(P,K),free:()=>EFF.pheal,cure:()=>SP['~CURSE'].replaceAll(P,K),pass:()=>SP.CURSE.replaceAll(P,K),sleep:()=>SP['~LIGHT'],poison:()=>EFF.psick,twice:()=>thorn(K)+thorn(R,5),dead:()=>f(K,'M28 40H72V96H28Z')+l(K,7,'M50 40V22')+l(GR,6,'M50 16Q36 6 50 -6')};
const endRow=m=>{const e=seen();return ENDS[m].map(k=>`<i data-t="${e[k]?ENDTEXT[k]:'아직 보지 못한 결말'}">${e[k]?svg(ENDICON[k](),'-6 -6 112 112','width="28" height="28"'):'?'}</i>`).join('')};
const palette=()=>`<div id="pal">${STYLES.map(k=>`<button data-v="${k}" class="${k===STYLE?'on':''}">${STYLENAME[k]}</button>`).join('')}</div>`;
function title(){scene(s=>{s.innerHTML=sceneArt('title')+`<h1>거꾸로<br>마법책</h1>
 <button class="mode" id="m1" style="left:90px;transform:rotate(-3deg)"><div class="im">${svg(`<g transform="rotate(188 50 54)">${ART.me}</g>`,'0 0 100 100','width="170" height="170"')}</div><span>떨어진 사람</span></button><div class="ends" style="left:92px">${endRow('lost')}</div>
 <button class="mode" id="m2" style="left:336px;transform:rotate(2deg)"><div class="im">${svg(mePic(6),'0 0 100 100','width="170" height="170"')}</div><span>7일의 저주</span></button><div class="ends" style="left:336px">${endRow('curse')}</div>
 ${S.started&&!S.ended?`<button class="go b" style="left:592px;top:576px;bottom:auto" id="t1">이어서</button>`:''}${palette()}`;
 s.querySelector('#m1').onclick=()=>{ac();begin('lost')};s.querySelector('#m2').onclick=()=>{ac();begin('curse')};const t=s.querySelector('#t1');if(t)t.onclick=()=>{ac();hideScene();drawAll()}})}
async function begin(m){fresh(m);if(m==='lost'){tone(90,.6,'sawtooth',.2,0,40);await say('boom','실험이 터졌다');tone(800,1.2,'sine',.1,0,120);await say('fall','');tone(110,.2,'square',.2,0,50);speak('ME-HOUSE-LIGHT',220);await say('land','말이 안 통한다. 돌아갈 방법은 이 책에 있다')}
 else{sfx.page();await say('attic','대대로 내려온 책을 펼쳤다');tone(70,1,'sawtooth',.16,0,38);speak('DO-SICK',90);await say('mark','이레 뒤에 죽는다. 푸는 법은 책 속 옛말로 적혀 있다')}
 S.started=true;const h=S.hand;S.hand=[];drawAll();save();h.forEach((c,i)=>setTimeout(()=>{toHand(c,{x:1480,y:740,r:20,back:1});layout();if(i%2===0)sfx.drop();save()},120+i*85))}
function finale(k){closePop();S.hint=9;S.ended=k;S.started=false;found(k);save();k==='home'||k==='cure'||k==='free'?sfx.good():tone(90,1.4,'sawtooth',.14,0,35);ending(k)}
function ending(k){const n=Object.keys(S.locked).length,good=k==='home'||k==='free';scene(s=>{s.innerHTML=sceneArt(k)+`<p style="bottom:auto;top:60px">${ENDTEXT[k]}</p>${good?`<div style="position:absolute;left:90px;top:165px;background:var(--paper);border:4px solid var(--ink);padding:24px 30px 12px">${sentence(k==='home'?'PERSON GO HOUSE . HOUSE LIGHT':'PERSON-PERSON ~SICK . GO HOUSE',54).replace('class="sen "','class="say" style="gap:4px 22px"')}</div>`:''}<div style="position:absolute;left:90px;bottom:64px;font-size:28px;background:var(--paper);color:var(--ink);border:4px solid var(--ink);padding:12px 20px;display:flex;gap:18px;align-items:center">${S.day}일 · 읽은 글자 ${n}/${KEYS.length}<div class="ends" style="position:static">${endRow(S.mode)}</div></div><button class="go" id="t2">처음으로</button>`;refresh(s);s.querySelector('#t2').onclick=()=>title()})}
function menu(){scene(s=>{s.innerHTML=`<div style="position:absolute;inset:0;background:var(--blue)"></div><button class="go b" style="top:200px;bottom:auto" id="a">계속</button><button class="go b" style="top:320px;bottom:auto" id="b">소리 ${S.mute?'켜기':'끄기'}</button><button class="go b" style="top:440px;bottom:auto" id="c">처음으로</button>${palette()}`;
 s.querySelector('#a').onclick=hideScene;s.querySelector('#b').onclick=()=>{S.mute=!S.mute;save();menu()};s.querySelector('#c').onclick=title})}
/* 그림체 바꾸기: 놀이 상태는 그대로 두고 그림만 다시 찍는다 */
function setStyle(k){STYLE=k;stage.dataset.style=k;try{localStorage.setItem(LOOK,k)}catch(e){}if(S){closePop();drawAll();if(sceneNow)scene(sceneNow)}}
$('#scene').addEventListener('click',e=>{const b=e.target.closest('#pal button');if(b){e.stopPropagation();setStyle(b.dataset.v)}},true);
const nextStyle=()=>{setStyle(STYLES[(STYLES.indexOf(STYLE)+1)%STYLES.length]);sfx.page();const t=$('#tip');t.textContent=STYLENAME[STYLE];t.style.display='block';const r=rect($('#bV'));t.style.left=Math.min(1590-t.offsetWidth,r.x)+'px';t.style.top=r.y-46+'px'};

/* ---------- 저장과 시작 ---------- */
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
function fresh(mode){[...brews.keys()].forEach(stopBrew);$('#cards').innerHTML='';hover=-1;S={v:2,mode,phase:'night',day:1,coin:4,candle:8,notes:{},locked:{},eff:{},met:{},done:[],piles:[],hand:[],orders:[],page:0,book:true,hint:0,hintBack:9,bagP:[],bagS:[],id:0,miss:0,sold:0,detail:false,mute:S?S.mute:false,started:false,ended:null,drank:null};
 newNight();['SHEAT','SLIGHT','SWIND',mode==='curse'?'curse':'gob','me'].forEach((k,i)=>S.piles.push(pile(AREA.x+2+i*128,AREA.y+2,[newCard(k)])));['water','water','water','water','leaf','leaf','leaf','leaf','sunf','mush','stone'].forEach(k=>gain(k))}
function fit(){scale=Math.min(innerWidth/1600,innerHeight/900);ox=(innerWidth-1600*scale)/2;oy=(innerHeight-900*scale)/2;stage.style.transform=`translate(${ox}px,${oy}px) scale(${scale})`}
addEventListener('resize',fit);fit();
stage.addEventListener('click',e=>{const w=e.target.closest('.w');if(w&&!w.closest('.card')&&!w.closest('#pop'))return openPop(w.dataset.w,w);if(curKey&&!e.target.closest('#pop')&&!e.target.closest('.card'))closePop()});
stage.addEventListener('pointerover',e=>{const w=e.target.closest('.w')||e.target.closest('.card')?.querySelector('.w');$$('.w.hi').forEach(x=>x.classList.remove('hi'));if(w&&!drag)$$(`.w[data-w="${w.dataset.w}"]`).forEach(x=>x.classList.add('hi'));
 const t=e.target.closest('[data-t]'),tip=$('#tip');if(t&&t.dataset.t&&!drag){tip.textContent=t.dataset.t;tip.style.display='block';const r=rect(t);tip.style.left=Math.max(6,Math.min(1594-tip.offsetWidth,r.x+r.w/2-tip.offsetWidth/2))+'px';tip.style.top=(r.y>60?r.y-tip.offsetHeight-8:r.y+r.h+8)+'px'}else tip.style.display='none'});
$('#pips').onclick=e=>{const b=e.target.closest('button');if(b)turn(+b.dataset.p)};$('#prev').onclick=()=>turn(S.page-1);$('#next').onclick=()=>turn(S.page+1);
const toggleBook=()=>{S.book=!S.book;closePop();sfx.page();drawBook();if(S.book)S.piles.forEach(clamp),layout();save()},toggleInfo=()=>{S.detail=!S.detail;drawSide();save()};
$('#tab').onclick=toggleBook;$('#bI').onclick=toggleInfo;$('#bS').onclick=()=>{tidy();sfx.drop();save()};$('#bM').onclick=menu;$('#bV').onclick=nextStyle;$('#flip').onclick=nextPhase;
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.code;if(k==='KeyV')return nextStyle();if($('#scene').style.display==='block')return;if(k==='KeyB')toggleBook();if(k==='KeyI')toggleInfo();if(k==='KeyS')$('#bS').click();if(k==='ArrowLeft')turn(S.page-1);if(k==='ArrowRight')turn(S.page+1)});
function start(d){let look;try{look=localStorage.getItem(LOOK)}catch(e){}STYLE=STYLES.includes(d?.look||look)?d?.look||look:'match';stage.dataset.style=STYLE;try{S=d&&d.v===2?d:JSON.parse(localStorage.getItem(SAVE))}catch(e){}if(!S||S.v!==2){S=null;fresh('lost')}
 drawAll();if(d&&d.v===2&&S.started)hideScene();else if(d&&S.ended)ending(S.ended);else title()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({...S,look:STYLE}));hot?.ready?hot.ready(start):start(hot?.data);
