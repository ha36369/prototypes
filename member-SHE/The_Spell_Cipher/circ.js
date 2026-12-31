'use strict';
/* ---------- 마법진 ----------
   책에 마법진 셋이 있다. 물건 진은 처음부터 켜져 있고, 둘은 둘레의 글을 읽어 글자마다 뜻을 맞혀야 켜진다.
   뜻은 직접 적는다. 고를 낱말을 보여 주지 않는다. 모두 맞아야 켜지고, 어디가 틀렸는지는 알려 주지 않는다.
   여기 적은 뜻은 글자에 적어 두는 뜻과 같은 것이라 책 전체에 함께 퍼진다.
   켜진 마법진 하나를 식탁에 깐다. 같은 재료 두 장도 깔린 마법진에 따라 다른 것이 된다.
   식탁에 깔린 마법진에는 암호를 쓰지 않는다(암호는 책 안에만 있다). */
const cGlyphs=k=>[...new Set(CIRC[k].t.split(' ').filter(q=>q!=='.'))];
const circAtPage=k=>BOOK().findIndex(p=>p.circ===k),listAtPage=k=>BOOK().findIndex(p=>p.list===k),circOpen=()=>CIDS.filter(k=>circAtPage(k)<openPages());
const csym=(k,s,w=7)=>`<svg viewBox="0 0 100 100" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"><path d="${CIRC[k].i}"/></svg>`;
/* 마법진의 선. 가운데 무늬의 꼭짓점 수가 진마다 다르다 */
function cring(k){const n={thing:4,beast:3,body:5}[k],P2=(a,r)=>`${(200+Math.cos(a)*r).toFixed(1)} ${(200+Math.sin(a)*r).toFixed(1)}`,star=(o,r,m=1)=>'M'+Array.from({length:n},(_,i)=>P2(o+i*m*6.2832/n,r)).join('L')+'Z';
 const A=c=>`<svg class="cr ${c}" viewBox="0 0 400 400" fill="none" stroke="currentColor">`;/* 바깥 고리와 안쪽 무늬는 따로 돈다 */
 return A('sp1')+`<circle cx="200" cy="200" r="194" stroke-width="5"/><circle cx="200" cy="200" r="184" stroke-width="2"/><path stroke-width="3" d="${Array.from({length:48},(_,i)=>`M${P2(i*.1309,184)}L${P2(i*.1309,i%4?177:168)}`).join('')}"/></svg>`+A('sp2')+`<circle cx="200" cy="200" r="88" stroke-width="4"/><path stroke-width="2.6" d="${n===5?star(-1.5708,88,2):star(-1.5708,88)+star(-1.5708+3.1416/n,88)}"/></svg>`}

/* ---------- 책 쪽 ---------- */
function circHTML(k,form){const C0=CIRC[k],ok=S.circ[k],ws=C0.t.split(' '),land=form==='land',one=form==='one',gh=land?25:44,n=ws.filter(w=>w!=='.').length,spot=t=>{const a=t/n*6.2832-1.5708;return `left:${(50+Math.cos(a)*33.5).toFixed(2)}%;top:${(50+Math.sin(a)*33.5).toFixed(2)}%`};let j=0;
 const words=one?'':ws.map(w=>w==='.'?`<i class="ms" style="${spot(j-.5)}"></i>`:`<div class="mw" style="${spot(j++)}">${word(w,gh)}</div>`).join('');
 const G=cGlyphs(k),esc=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
 const work=ok?`<div class="ceff"><b>${C0.n}의 마법진</b><p>${C0.d}</p></div>`
  :`<div class="seats" style="--n:${G.length}">${G.map(q=>`<div class="seat" data-q="${q}">${glyph(q,land?24:44)}${S.locked[q]?`<b class="in">${esc(S.notes[q]||CWORD[q])}</b>`:`<input class="in" data-cq="${q}" value="${esc(S.notes[q]||'')}" maxlength="10" autocomplete="off" spellcheck="false" aria-label="이 글자의 뜻">`}</div>`).join('')}</div>`;
 return `<div class="mc ${form} ${ok?'ok':''}" data-c="${k}"><div class="mr">${cring(k)}<div class="mi">${csym(k,one?46:land?54:92,6)}</div>${words}${one?'':'<em class="mst"></em>'}</div><div class="mb">${one?sentence(C0.t,30):''}${work}</div></div>`}
function redrawCirc(k){$$('#bk .mc').filter(e=>e.dataset.c===k&&!e.closest('.sheet')).forEach(e=>{const f=['land','one'].find(c=>e.classList.contains(c))||'';e.outerHTML=circHTML(k,f)});PG.clear();/* 고친 쪽은 미리 만들어 둔 것에서 뺀다 */refresh($('#bk'))}
/* 칸에 바로 적는다. 다 맞으면 그 자리에서 켜지고, 다 채우고 Enter 를 눌렀는데 틀렸으면 흔들린다 */
const cDone=k=>cGlyphs(k).every(q=>S.locked[q]||meansOk(q,S.notes[q])),cFull=k=>cGlyphs(k).every(q=>S.locked[q]||S.notes[q]);
$('#bk').addEventListener('click',e=>{const st=e.target.closest('.seat');if(!st||flipping)return;const i=st.querySelector('input');if(i&&document.activeElement!==i)i.focus({preventScroll:true});speak(st.dataset.q)});
$('#bk').addEventListener('input',e=>{const q=e.target.dataset?.cq;if(!q)return;const v=e.target.value.trim();if(v)S.notes[q]=v;else delete S.notes[q];refresh()});
$('#bk').addEventListener('keydown',e=>{if(!e.target.dataset?.cq)return;e.stopPropagation();if(e.isComposing||e.keyCode===229)return;if(e.key==='Escape')return e.target.blur();if(e.key!=='Enter')return;const k=e.target.closest('.mc').dataset.c,a=[...e.target.closest('.seats').querySelectorAll('input')],n=a.find(x=>!x.value.trim());if(n)n.focus({preventScroll:true});else judge(k)});
$('#bk').addEventListener('focusout',e=>{const q=e.target.dataset?.cq;if(!q)return;save();const mc=e.target.closest('.mc');if(!mc)return;const k=mc.dataset.c;/* 다른 칸으로 옮기는 중이면 아직 맞춰 보지 않는다 */if(!mc.contains(e.relatedTarget)&&cDone(k))judge(k)});
/* 이미 뜻을 다 아는 마법진이 있는 쪽을 펴면 저절로 켜진다 */
let cT=0;function cAuto(){clearTimeout(cT);if(S.started&&S.book)cT=setTimeout(()=>{if(!S.book)return;if(teaching()||flipping||curKey||document.activeElement?.dataset?.cq)return cAuto();const e=$$('#bk .mc').find(e=>!e.closest('.sheet')&&!S.circ[e.dataset.c]&&cDone(e.dataset.c));if(e)judge(e.dataset.c)},500)}
function judge(k){if(S.circ[k]||!cFull(k))return;const G=cGlyphs(k),el=$$('#bk .mc').find(e=>e.dataset.c===k);
 if(!cDone(k)){sfx.bad();el?.animate([{translate:'0 0'},{translate:'-9px 0'},{translate:'8px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:320});once('cbad','어딘가 틀렸어. 그림 있는 쪽에서 같은 글자를 찾아봐.','worry');return}
 S.circ[k]=1;S.con=k;for(const q of G)S.locked[q]=1;document.activeElement?.blur?.();
 [262,330,392,523,659].forEach((f,i)=>tone(f,.5,'triangle',.13,i*.11));speak(CIRC[k].t.replace(/ \. | /g,'-'),200);redrawCirc(k);$$('#bk .mc').find(e=>e.dataset.c===k)?.classList.add('lit');refresh();drawNav();drawCirc();save();
 setTimeout(()=>chat(`${CIRC[k].n}의 마법진이 켜졌어! 같은 재료로 다른 게 나올 거야.`,'happy'),900)}

/* ---------- 식탁 ---------- */
function drawCirc(){const e=$('#circ'),on=S.started&&S.phase==='night'&&LAY.cx>0&&(S.book||S.skip||S.lv>1||S.tut.book);if(!on){e.innerHTML='';return}
 const {cx,cy,cr}=LAY,k=S.con,have=circOpen(),w=84,gap=LAY.brew?4:10,h=LAY.brew?70:86,y0=cy-(have.length*(h+gap)-gap)/2;e.dataset.c=k;
 e.innerHTML=`<div class="tc" style="left:${cx-cr}px;top:${cy-cr}px;width:${cr*2}px;height:${cr*2}px">${cring(k)}<div class="mi">${csym(k,cr*.6,5)}</div></div>`
  +(have.length>1?have.map((q,i)=>`<button class="chip c-${q} ${q===k?'on':''} ${S.circ[q]?'':'locked'}" data-c="${q}" style="left:${cx+cr+(LAY.brew?10:26)}px;top:${y0+i*(h+gap)}px;width:${w}px;height:${h}px" data-t="${S.circ[q]?CIRC[q].d:`책 ${pageNo(circAtPage(q))}쪽의 글을 풀어야 켜진다`}" aria-label="${CIRC[q].n}의 마법진${S.circ[q]?q===k?', 깔려 있음':' 깔기':', 잠김'}">${csym(q,LAY.brew?34:44,7)}<i>${S.circ[q]?CIRC[q].n:'잠김'}</i></button>`).join(''):'')}
$('#circ').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b||drag)return;const k=b.dataset.c;if(!S.circ[k]){openBook(circAtPage(k));return}if(brews.size||S.con===k)return;S.con=k;sfx.stamp();drawCirc();$('#circ .tc')?.animate([{scale:.7,opacity:0},{scale:1.04,opacity:1,offset:.7},{scale:1}],{duration:320});save()});
function flash(){$('#circ .tc')?.animate([{scale:1,filter:'brightness(2.2)'},{scale:1.07,offset:.3},{scale:1,filter:'brightness(1)'}],{duration:600})}
