'use strict';
/* ---------- 재료, 선반, 수레, 가게 ----------
   기본 재료 넷은 밤마다 손에 한 장씩 있고, 쓰면 바로 다시 채워진다. 재료가 없어 못 만드는 일은 없다.
   밤을 막는 것은 촛불(한 번 연성에 한 칸)과 선반의 칸 수뿐이다. */
const have=k=>S.hand.some(c=>c.k===k);
function fillBase(){if(S.phase!=='night')return;for(const k of RAW)if(!have(k))gain(k,{x:HAND.x,y:930})}
/* 선반: 가질 수 있는 연성물의 수 */
const CAPS=[[10,5],[12,8],[14,11]],goodN=()=>S.hand.filter(c=>c.k in ITEM).length+(drag?.p?.cards.some(c=>c.k in ITEM)?1:0);
function shelfFull(){const e=$('#shelf');e.animate([{scale:1},{scale:1.25},{scale:1}],{duration:300,iterations:2});chat('선반이 가득 찼어. 팔거나 칸을 늘려.')}
function drawShelf(){const e=$('#shelf'),n=goodN(),nx=CAPS.find(c=>c[0]>S.cap),on=S.started&&!S.book&&S.done.length;e.style.display=on?'flex':'none';if(!on)return;const sig=[n,S.cap,S.coin>=(nx?.[1]??1e9),STYLE,LAY.mirror].join();if(e.dataset.sig===sig)return;e.dataset.sig=sig;e.className='pp'+(n>=S.cap?' full':'');e.style.left=(LAY.mirror?1478:22)+'px';e.dataset.t=`선반 ${S.cap}칸 가운데 ${n}칸을 썼다`+(nx?`. 누르면 동전 ${nx[1]}개로 두 칸 늘린다`:'');e.setAttribute('aria-label',e.dataset.t);
 e.innerHTML=svg(ART.jar,'0 0 100 100','width="32" height="32"')+`<span>${n}/${S.cap}</span>${nx&&S.day>1?`<b class="${S.coin<nx[1]?'poor':''}">▲${nx[1]}</b>`:''}`}
$('#shelf').addEventListener('click',()=>{const nx=CAPS.find(c=>c[0]>S.cap);if(!nx||S.day<2)return;if(S.coin<nx[1])return sfx.bad();S.coin-=nx[1];S.cap=nx[0];sfx.stamp();drawSide();drawShelf();save()});

/* ---------- 손패 나누기: 만든 것이 많아지면 재료와 만든 것을 따로 본다. 낮에는 만든 것만 든다 ---------- */
const split=()=>S.phase==='night'&&new Set(S.hand.filter(c=>c.k in ITEM).map(c=>c.k)).size>5;
function handShown(){if(S.phase==='day')return S.hand.filter(c=>c.k in ITEM);return split()?S.hand.filter(c=>(c.k in ITEM)===!!S.ht):S.hand}
function drawTabs(){drawShelf();const e=$('#htabs'),on=split()&&S.started;e.style.display=on?'flex':'none';if(!on)return;const sig=[S.ht,STYLE,GEO.hand,LAY.mirror].join();e.style.left=HAND.x-HAND.w/2-(S.book?34:58)+'px';if(e.dataset.sig===sig)return;e.dataset.sig=sig;
 e.innerHTML=[0,1].map(i=>`<button data-h="${i}" class="pp ${S.ht===i?'on':''}" data-t="${i?'만든 것':'재료'}" aria-label="${i?'만든 것':'재료'} 보기">${svg(i?ART.jar:ART.leaf,'0 0 100 100','width="44" height="44"')}</button>`).join('')}
$('#htabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.ht=+b.dataset.h;hover=-1;sfx.lift();layout();save()});
/* 새 카드가 마법진에서 튀어 올라 손패로 떨어진다 */
function popOut(ks,m){const cs=ks.map(k=>{const c=newCard(k);toHand(c);return c});layout();cs.forEach((c,i)=>{const e=document.getElementById('c'+c.id),L=lastPos.get(c.id);if(e&&L){const dx=m.x-L.x-56,dy=m.y-L.y-76,mx=dx*.45+(i-(cs.length-1)/2)*46;e.style.transition='none';e.firstChild.animate([{scale:.3,rotate:'-20deg'},{scale:1.08,rotate:'12deg',offset:.42},{scale:1,rotate:'0deg'}],{duration:560+i*70});e.animate([{translate:`${dx}px ${dy}px`},{translate:`${mx}px ${dy-130}px`,offset:.42,easing:'ease-in'},{translate:'0 0'}],{duration:560+i*70,easing:'ease-out'}).onfinish=()=>{e.style.transition='';sfx.drop()}}
  else $('#htabs button[data-h="1"]')?.animate([{scale:1},{scale:1.25},{scale:1}],{duration:260})});tone(420,.09,'triangle',.12,0,760);return cs}

/* ---------- 처음 만든 것은 크게 보여 주고 동전 하나를 준다 ---------- */
const REV=[];
function discover(k){S.coin++;S.tut.coin=1;REV.push(k);if(REV.length===1)reveal()}
function reveal(){const k=REV[0];if(!k)return;const e=document.createElement('div');e.className='reveal';e.innerHTML=`<svg class="ray" viewBox="0 0 400 400" width="620" height="620">${rays('currentColor',200,200,96,190,18,9)}</svg><div class="card">${cardHTML({k,id:0})}</div><b>+1${svg(ART.coin,'0 0 100 100','width="40" height="40"')}</b>`;e.style.left=LAY.cx-310+'px';stage.append(e);speak(CIRC[ITEM[k].c].verb+'-'+ITEM[k].x,ITEM[k].c==='beast'?110:200);sfx.coin();
 e.animate([{opacity:0,scale:.4},{opacity:1,scale:1.08,offset:.16},{opacity:1,scale:1,offset:.8},{opacity:0,scale:.9}],{duration:1300}).onfinish=()=>{e.remove();REV.shift();reveal()}}

/* ---------- 수레: 무엇이든 산다 ----------
   손님이 찾지 않는 것도 여기서 팔린다. 같은 것은 하루에 하나만 사므로 여러 가지를 만들수록 번다 */
const CART=6,worth=k=>k in ITEM?CIRC[ITEM[k].c].cart:0;
function drawCrate(){const box=$('#fac');box.innerHTML=S.phase==='day'&&S.started&&(S.day>1||S.tut.crate)?`<div id="crate" style="left:${LAY.mirror?1180:42}px" data-t="무엇이든 산다. 같은 것은 하루에 하나만">${svg(FART.crate,'-10 -34 220 200','width="270" height="246"')}<b class="pp"></b><em class="pp" data-t="하루에 ${CART}개까지">${S.cart}/${CART}</em></div>`:''}
const crateAt=m=>{const c=$('#crate');return c&&S.phase==='day'&&inR(m,rect(c))},inR=(m,r)=>m.x>=r.x&&m.x<=r.x+r.w&&m.y>=r.y&&m.y<=r.y+r.h;
function crateAim(m,p){const c=$('#crate');if(!c)return;const v=m&&p?worth(p.cards[0].k):0;c.classList.toggle('aim',!!(v&&crateAt(m)));c.querySelector('b').textContent=v?'+'+v:'';c.classList.toggle('ask',!!v)}
/* 처리했으면 true. home 은 카드를 손으로 돌려보낸다 */
function crateDrop(m,p,home){if(!crateAt(m))return false;const c=p.cards[0],v=worth(c.k);
 if(S.cartK.includes(c.k)){home();sfx.bad();chat('같은 건 하루에 하나만 산대. 다른 걸 가져와 봐.');return true}if(S.cart>=CART){home();sfx.bad();chat('수레가 가득 찼어. 내일 또 와.');return true}
 S.cart++;S.cartK.push(c.k);$('#crate em').textContent=S.cart+'/'+CART;S.piles.splice(S.piles.indexOf(p),1);S.coin+=v;S.soldMade=true;sfx.coin();drawSide();const q=document.createElement('div');q.className='soldup';q.textContent='+'+v;const r=rect($('#crate'));q.style.left=r.x+r.w/2-30+'px';q.style.top=r.y-10+'px';stage.append(q);q.animate([{translate:'0 0',opacity:1},{translate:'0 -90px',opacity:0}],{duration:900}).onfinish=()=>q.remove();$('#crate').animate([{scale:'1 1'},{scale:'1.06 .92'},{scale:'1 1'}],{duration:220});return true}

/* ---------- 동전을 쓰는 곳 둘 ----------
   초: 다음 밤에 두 번 더 연성한다. 쪽지: 아직 모르는 글자 하나의 뜻을 책에 그림으로 붙여 준다 */
const SHOP={wax:{t:'초. 다음 밤에 두 번 더 연성한다',s:'+2',art:()=>ART.wax,c:()=>4+S.nw*2},
 clue:{t:'낡은 쪽지. 모르는 글자 하나의 뜻을 그림으로 알려 준다',s:'?',art:()=>NOTEART,c:()=>5+S.nh*2}};
const CLUE=q=>({WATER:ART.water,PLANT:ART.leaf,STONE:ART.stone,HEAT:SP.HEAT,'~HEAT':SP['~HEAT'],LIGHT:SP.LIGHT,'~LIGHT':SP['~LIGHT'],SLEEP:EFF.psleep,'~SLEEP':EFF.pwake,SICK:EFF.psick,'~SICK':EFF.pheal,GO:SP.GO.replaceAll(P,K),'~GO':SP['~GO'].replaceAll(P,K),PERSON:ART.me,HOUSE:hs(0,2,1,Y),DO:SIGNART.DO,GIVE:SIGNART.GIVE,EAT:SIGNART.EAT,NO:SIGNART.NO}[q]);
const clueNext=()=>{const need=CIDS.filter(c=>!S.circ[c]).flatMap(cGlyphs),ok=q=>!S.locked[q]&&!S.hint[q]&&!meansOk(q,S.notes[q]);return need.find(ok)||KEYS.find(ok)};
/* 쪽지 결과: 적어 둔 뜻이 맞으면 확정된다 */
function learned(q){S.hint[q]=1;refresh();sfx.good();speak(q,190);const e=document.createElement('div');e.className='learn pp';e.innerHTML=`${svg(CLUE(q),'0 0 100 100','width="120" height="120"')}<p class="talk">책 ${pagesWith(q)[0]+1}쪽에<br>이 그림을 붙였다</p>`;stage.append(e);e.style.left=(AREA.x+AREA.x2)/2-190+'px';e.animate([{opacity:0,translate:'0 60px'},{opacity:1,translate:'0 0',offset:.12},{opacity:1,translate:'0 0',offset:.88},{opacity:0,translate:'0 -20px'}],{duration:2600}).onfinish=()=>e.remove()}
