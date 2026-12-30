'use strict';
/* ---------- 책 배치 열 가지 ----------
   mode  single 한 쪽 / spread 펼친 두 쪽 / land 가로로 긴 두 쪽 / scroll 두루마리 / pair 낱장 둘 / one 한 문장
   pg    종이의 왼쪽 위와 배율, area 카드 놓는 자리, brew 조합 자리, line 쪽지와 손님, over 식탁을 덮는 책(펴고 접는다) */
const LAYS=[
 {id:'desk',n:'책상 왼쪽',d:'한 쪽씩 두고 본다',mode:'single',pg:[38,18,1],area:[656,176,1426,716],line:[648,1],hand:[1040,760],tab:[606,400]},
 {id:'open',n:'펼친 책',d:'두 쪽을 펴고, 조합할 땐 접는다',mode:'spread',pg:[238,20,.83],area:[40,176,1426,716],line:[340,1],col:[1196,.86],hand:[736,1000],tab:[26,560],over:1},
 {id:'right',n:'책상 오른쪽',d:'왼손잡이 배치',mode:'single',pg:[1004,18,1],area:[172,176,946,716],line:[164,1],hand:[560,760],tab:[944,400],mirror:1},
 {id:'ribbon',n:'리본 책갈피',d:'쪽마다 그림 리본',mode:'single',pg:[38,18,1],area:[716,176,1430,716],line:[704,.93],hand:[1070,700],tab:[606,800],nav:'rib'},
 {id:'wide',n:'가로 두루책',d:'위는 책, 아래는 식탁',mode:'land',pg:[34,16,1],area:[34,424,1426,722],brew:[700,430],step:31,line:[340,1],col:[1196,.86],hand:[736,1000],tab:[1140,372],dayShut:1},
 {id:'scroll',n:'두루마리',d:'끊김 없이 굴려 읽는다',mode:'scroll',pg:[48,34,1],area:[656,176,1426,716],line:[648,1],hand:[1040,760],tab:[616,400]},
 {id:'pair',n:'낱장 두 장',d:'두 쪽을 나란히 견준다',mode:'pair',pg:[26,20,.62],area:[752,176,1430,716],line:[742,.88],hand:[1096,660],tab:[688,556],notes:[26,592,640,290]},
 {id:'pocket',n:'손바닥 책',d:'올리면 커진다',mode:'single',pg:[30,470,.48],area:[440,176,1426,716],line:[480,1],hand:[880,1040],tab:[596,345],zoom:1},
 {id:'one',n:'한 문장씩',d:'화면에 한 줄만',mode:'one',pg:[34,16,1],area:[34,330,1426,722],brew:[700,336],step:36,line:[340,1],col:[1196,.86],hand:[736,1000],tab:[1140,226],dayShut:1},
 {id:'pad',n:'책과 단어장',d:'만난 글자를 옆에 모은다',mode:'single',pg:[38,18,.84],area:[752,176,1430,716],line:[742,.88],hand:[1090,680],tab:[508,730],notes:[526,16,200,700]}
];
/* 책을 덮으면 어느 배치든 이 화면이 된다: 식탁과 손패가 가운데로 오고 손패가 커진다 */
/* full 은 시설까지 놓인 식탁 전체, area 는 카드를 놓는 가운데 */
const FOCUS={full:[60,1424],area:[280,176,1216,716],brew:[440,344],line:[346,1],hand:[742,980]},FOCUSM={full:[176,1540],area:[396,176,1332,716],brew:[556,344],line:[462,1],hand:[858,980]};
let GEO=FOCUS,LAY=LAYS[0],AREA,HAND,STEP=44,LINE,BREW;const PW=560,LAND=[552,384];
const pageH=()=>LAY.mode==='land'?LAND[1]:840,pageW=()=>LAY.mode==='land'?LAND[0]:PW,stepOf=()=>/spread|land|pair/.test(LAY.mode)?2:1;
const openPages=()=>OPEN[S.mode][S.lv]||BOOK().length;
function useLay(id){LAY=LAYS.find(l=>l.id===id)||LAYS[0];geo()}
function geo(){const open=!!S?.book;GEO=open?LAY:LAY.mirror?FOCUSM:FOCUS;const [x,y,x2,y2]=GEO.area;AREA={x,y,x2,y2};HAND={x:GEO.hand[0],w:GEO.hand[1],y:open?738:722,s:open?1:1.2};STEP=GEO.step||44;LINE={x:GEO.line[0],s:GEO.line[1]};BREW=GEO.brew||[x,y+168];
 const mid=open&&LAY.brew,cx=mid?(BREW[0]+(LAY.col?LAY.col[0]:x2))/2-40:(x+x2)/2-44,cy=mid?(y+y2)/2+8:448;LAY.cx=cx;LAY.cy=cy;LAY.cr=mid?Math.min(150,(y2-y)/2-8):open?232:250;
 stage.classList.toggle('mirror',!!LAY.mirror);$('#side').style.left=LAY.mirror?'18px':'1446px'}
/* 책을 펴고 덮을 때 식탁 위 카드도 함께 옮긴다 */
function regeo(){const o=LAY.cx,oy=LAY.cy;geo();camHome(true);const dx=LAY.cx-o,dy=LAY.cy-oy;S.piles.forEach(p=>{if(!brews.has(p)&&nearHome(p)){p.x+=dx;if(p.y>AREA.y+100)p.y+=dy;clamp(p)}});if(!S.piles.some(p=>p.cards.length>1||!nearHome(p))&&!brews.size&&S.phase==='night')tidy();if(S.phase==='night')drawTop();else placeLine();drawCrate();layout();if(!T)hatHome()}
/* 압정으로 붙인 줄은 글자를 베끼지 않고 내가 적은 뜻만 옮긴다. 모르는 낱말은 물음표로 남는다 */
const words_=t=>t.split(' ').map(w=>w==='.'?'<b>→</b>':(x=>{const q=document.createElement('i');q.textContent=x||'?';if(!x)q.className='no';return q.outerHTML})(noteOf(w))).join(' '),myNote=r=>`<p class="mine">${words_(recipeText(RECIPES[r]))}</p>`;
function drawPin(){const e=$('#pinned'),r=S.pin;if(r==null||S.book||S.phase!=='night'){e.style.display='none';return}e.style.cssText=`display:block;left:${GEO.full[0]-(LAY.mirror?4:44)}px;top:16px;width:${LAY.mirror?296:318}px`;e.innerHTML=`<button class="unpin" aria-label="떼기" data-t="떼기"></button>${myNote(r)}`}
/* 조합 한 줄: 재료 둘 → 그림 하는 일. 만들어 보기 전에는 그림이 그림자로만 보인다. 만들면 그림이 드러나 그 줄의 글자를 짐작할 수 있다 */
const recipeLine=(i,h)=>{const r=RECIPES[i],on=S.done.includes(i),w=q=>word(q,h);return `<div class="sen rec line ${on?'done':''}">${w(WORD[r.a])}${w(WORD[r.b])}<span class="res"><b>→</b><span class="${on?'':'sil'}">${svg(ART[r.k],'0 0 100 100',`width="${h*1.5}" height="${h*1.5}"`)}</span></span>${w(CIRC[r.c].verb)}${w(r.x)}${S.lv>1||S.skip?`<button class="pin ${S.pin===i?'on':''}" data-pin="${i}" data-t="책을 덮어도 보이게 붙이기" aria-label="식탁에 붙이기"></button>`:''}</div>`};

/* ---------- 쪽 내용 ---------- */
const entry=(b)=>b.t||recipeText(RECIPES[b.r]);
/* 첫날 밤의 조합표는 네 줄만 보인다. 만들어 본 줄은 언제나 보인다 */
const lines=p=>p.list&&S.lv<2&&!S.skip?p.b.filter((b,i)=>i<4||S.done.includes(b.r)):p.b;
/* 첫날은 그림 사전 두 쪽에 그림이 둘씩만 보인다 */
function pageHTML(i){const all=BOOK(),land=LAY.mode==='land',few=S.lv<2&&i<2,G=land?34:46,many=all[i]?.list,H=many?(land?22:38):land?33:54;
 if(i<0||i>=all.length)return `<div class="sealed"></div>`;
 if(i>=openPages())return `<div class="sealed"><svg width="260" height="300" viewBox="0 0 260 300" fill="none" stroke="var(--ink)" stroke-width="3" opacity=".5"><path d="M20 24C70 14 190 16 240 26M24 60C90 50 170 56 236 62M20 240C90 250 180 246 240 236M30 270C90 280 170 278 232 268"/></svg></div>`;
 const p=all[i];let h='';if(p.circ)h=circHTML(p.circ,land?'land':'');else if(p.grid)h=`<div class="grid">${(few?p.grid.slice(0,2):p.grid).map(([k,t],j)=>`<div class="${S.fresh&&j>1?'fresh':''}">${plate(k)}${sentence(t,few?60:G)}</div>`).join('')}</div>`;
 else{h=land?'<div class="blk">':'';for(const b of few?p.b.slice(0,2):lines(p)){if(b.p)h+=plate(b.p);else if(b.hr)h+='<hr>';else h+=b.r!=null?recipeLine(b.r,H):sentence(entry(b),H)}h+=land?'</div>':''}
 return h+`<div class="no">${i+1}</div>`}
const pageCls=i=>'page'+(BOOK()[i]?.list?' many':'')+(LAY.mode==='land'?' land':'')+(S.lv<2&&i<2?' few':'');
const pageEl=(i,s)=>`<div class="${pageCls(i)}" data-i="${i}" style="width:${pageW()}px;height:${pageH()}px;transform:scale(${s})">${pageHTML(i)}</div>`;
/* 한 문장 배치에서 쓰는 목록 */
function entries(){const out=[];BOOK().slice(0,openPages()).forEach((p,i)=>{if(p.circ)out.push({i,c:p.circ,t:p.b[0].t});else if(p.grid)(S.lv<2?p.grid.slice(0,2):p.grid).forEach(([k,t])=>out.push({i,k,t}));else{const k=p.b.find(b=>b.p)?.p;(S.lv<2?p.b.slice(0,2):lines(p)).forEach(b=>{if(!b.p&&!b.hr)out.push({i,k,t:entry(b),r:b.r})})}});return out}

/* ---------- 책 그리기 ---------- */
let flipping=null;
function drawBook(){if(flipping)return;const b=$('#book'),[x,y,s]=LAY.pg,w=pageW()*s,h=pageH()*s,two=stepOf()===2,st=stepOf();S.page=Math.max(0,Math.min(S.page,openPages()-1));const p0=S.page-S.page%st,bk=$('#bk'),cv=$('#cover');
 const gap=LAY.mode==='pair'?16:0,W=LAY.mode==='one'?1130:two?w*2+gap:w,HH=LAY.mode==='one'?200:h;b.style.cssText=`left:${x}px;top:${y}px;width:${W}px;height:${HH}px`;b.className=(S.book?'':'shut ')+LAY.mode;
 b.style.transform=S.book?'none':LAY.over?'translateY(760px) scale(.4)':LAY.mode==='land'||LAY.mode==='one'?`translateY(-${HH+40}px)`:LAY.mirror?`translateX(${W+60}px)`:`translateX(-${W+80}px)`;b.style.visibility=S.book?'visible':'hidden';b.style.transition=S.book?'transform .5s cubic-bezier(.4,0,.2,1)':'transform .5s cubic-bezier(.4,0,.2,1),visibility 0s .5s';if(LAY.over||(LAY.dayShut&&S.phase==='day'))b.style.zIndex=4450;
 cv.style.cssText=LAY.mode==='pair'||LAY.mode==='scroll'?'display:none':`left:${two?-15:-16}px;top:-11px;right:-17px;bottom:-11px`;
 if(LAY.mode==='scroll'){const top=$('#scr')?.scrollTop;bk.innerHTML=`<div class="pw" style="left:0;top:0;width:${w}px;height:${h-10}px"><div id="scr">${BOOK().slice(0,openPages()).map((_,i)=>pageEl(i,1)).join('')}</div></div><div class="roll" style="top:-20px"></div><div class="roll" style="bottom:-2px"></div>`;if(top!=null)$('#scr').scrollTop=top;$('#scr').onscroll=()=>{const e=$$('#scr .page').findLast(q=>q.offsetTop-200<=$('#scr').scrollTop);if(e&&+e.dataset.i!==S.page){S.page=+e.dataset.i;drawNav()}}}
 else if(LAY.mode==='one'){const en=entries();S.ln=Math.max(0,Math.min(S.ln||0,en.length-1));const e=en[S.ln];S.page=e.i;bk.innerHTML=`<div class="pw" style="inset:0"><div class="one" data-i="${e.i}">${e.c?circHTML(e.c,'one'):(e.k?plate(e.k):'')+(e.r!=null?recipeLine(e.r,56):sentence(e.t,56))}</div>${S.ln?'<button class="arw" data-ln="-1" style="left:0" aria-label="앞 문장">‹</button>':''}${S.ln<en.length-1?'<button class="arw" data-ln="1" style="right:0" aria-label="다음 문장">›</button>':''}</div>`}
 else{const cell=(i,left,c)=>`<div class="pw ${c}" style="left:${left}px;top:0;width:${w}px;height:${h}px${gap?`;rotate:${c==='l'?-.8:.7}deg`:''}">${pageEl(i,s)}</div>`;
  bk.innerHTML=(two?cell(p0,0,'l')+cell(p0+1,w+gap,'r'):cell(p0,0,'r'))+(p0+st<openPages()?`<div class="edge n" data-e="1" style="right:0;height:${h}px"></div>`:'')+(p0>0?`<div class="edge p" data-e="-1" style="left:0;height:${h}px"></div>`:'')}
 refresh(bk);drawNav();drawNotes();drawPin();const t=$('#tab');t.style.left=(S.book?LAY.tab[0]:LAY.mirror?1478:22)+'px';t.style.top=(S.book?LAY.tab[1]:770)+'px';t.innerHTML=svg(BOOKART,'0 0 100 100','width="86%" height="86%"');stage.classList.toggle('closed',!S.book);
 /* 맨 처음에는 덮인 책이 식탁 한가운데 놓여 있다 */const first=!S.book&&!S.skip&&S.lv<2&&!S.tut?.book;stage.classList.toggle('first',first);if(first){t.style.left='585px';t.style.top='210px';t.innerHTML=svg(TITLEBOOK(),'0 0 240 200','width="430" height="350"')}}
const BOOKART=F(R,'M8 26C22 14 40 14 51 26C62 14 80 14 93 24L95 80C80 70 62 72 52 84C40 72 22 72 7 82Z')+F(P,'M14 24C26 16 42 18 50 30L51 76C40 66 26 66 13 73ZM87 23C76 16 60 18 52 30L52 76C62 66 76 66 88 72Z')+l(K,2.4,'M22 34C30 30 38 32 43 37M22 46C30 42 38 44 43 49M60 37C66 32 74 31 80 34M60 49C66 44 74 43 80 46');
function drawNav(){const n=$('#nav'),s=LAY.pg[2],open=openPages(),st=stepOf(),cur=S.page-S.page%st;n.className=(LAY.nav||'')+(open>9?' lots':'');if(open<2||LAY.mode==='one'){n.innerHTML='';return}
 const w=pageW()*s*(st),h=pageH()*s;n.style.cssText=LAY.nav==='rib'?`left:${w+14}px;top:26px`:LAY.mode==='scroll'?`left:${w/2}px;bottom:32px;transform:translateX(-50%)`:LAY.mode==='pair'?`left:0;top:${h+6}px`:LAY.mode==='land'?`left:50%;top:${h-36}px;transform:translateX(-50%)`:`left:50%;bottom:${LAY.zoom?-40:-2}px;transform:translate(-50%,${LAY.zoom?0:2}px)`;
 if(!LAY.nav&&/single|spread/.test(LAY.mode)){n.style.bottom='10px';if(LAY.zoom){n.style.transform='translate(-50%,0) scale(.5)';n.style.transformOrigin='50% 100%'}}
 n.innerHTML=BOOK().slice(0,open).map((_,i)=>`<button data-p="${i}" class="${i-i%st===cur?'on':''}${_.circ?' mg'+(S.circ[_.circ]?' ok':''):''}" aria-label="${i+1}쪽">${LAY.nav==='rib'?_.circ?csym(_.circ,30,8):svg(ribArt(i),'0 0 100 100','width="38" height="38"'):i+1}</button>`).join('')}
const ribArt=i=>{const p=BOOK()[i];return i===0?hs(0,2,1,Y):i===1?SIGNART.EAT:p.list?ART[RECIPES[p.b[0].r].k]:eye(50,50,44,R,1)};
/* 만난 글자 모음 */
function drawNotes(){const e=$('#notes'),q=LAY.notes;if(!q||!S.book||!S.started){e.style.display='none';return}const got=[...new Set(entries().flatMap(x=>x.t.split(/[ -]/)).filter(k=>k!=='.'))];e.className='pp';e.style.cssText=`display:flex;flex-wrap:wrap;left:${q[0]}px;top:${q[1]}px;width:${q[2]}px;height:${q[3]}px`;e.innerHTML=got.map(k=>word(k,q[2]<300?36:40)).join('');refresh(e)}

/* ---------- 책장 넘기기 ----------
   종이 한 장을 세로 띠 열둘로 나눠 이어 붙인다. 바깥 모서리가 먼저 들리고 책등 쪽이 뒤따라 종이가 휜다.
   앞면과 뒷면에 실제 쪽 내용을 그대로 싣고, 아래 쪽에는 장의 그림자가 지나간다. */
const NS_=12,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,c01=t=>Math.max(0,Math.min(1,t));
function makeSheet(front,back,x,s){const w=pageW()*s,h=pageH()*s,sw=w/NS_,root=document.createElement('div');root.className='sheet';root.style.cssText=`left:${x}px;width:${w}px;height:${h}px`;const F1=pageEl(front,s),B1=back==null?`<div class="page" style="width:${pageW()}px;height:${pageH()}px;transform:scale(${s})"></div>`:pageEl(back,s);let par=root;const st=[];
 for(let i=0;i<NS_;i++){const e=document.createElement('div');e.className='strip';e.style.cssText=`left:${i?sw:0}px;width:${sw+.8}px;height:${h}px`;e.innerHTML=`<div class="face"><div style="position:absolute;left:${-i*sw}px;top:0">${F1}</div><u></u></div><div class="face b"><div style="position:absolute;left:${-(NS_-1-i)*sw}px;top:0">${B1}</div><u></u></div>`;par.append(e);par=e;st.push({e,a:e.querySelector('.face:not(.b)>u'),b:e.querySelector('.b>u')})}
 refresh(root);$('#bk').append(root);const cast=document.createElement('div');cast.className='cast';$('#bk').append(cast);
 const set=p=>{const tip=180*ease(c01(p*1.3)),bot=180*ease(c01((p-.24)/.76)),d=(tip-bot)/(NS_-1);let sum=0;st.forEach((q,i)=>{const a=i?d:bot;sum+=a;q.e.style.transform=`rotateY(${-a}deg)`;const r=sum*Math.PI/180;q.a.style.opacity=.42*Math.sin(Math.min(r,1.57))*(.4+.6*i/NS_);q.b.style.opacity=.36*Math.max(0,Math.sin(r))*(.3+.7*(1-i/NS_))});
  const m=Math.sin(Math.PI*p),right=p<.5;cast.style.cssText=`left:${right?x:x-w*.9*(p-.5)*2}px;width:${right?w*(1-p*.6):w*.9*(p-.5)*2}px;height:${h}px;opacity:${m*.5};background:linear-gradient(${right?90:270}deg,#0009,#0000)`;if(LAY.mode==='single')root.style.opacity=p>.7?1-(p-.7)/.28:1};
 return{root,cast,set}}
/* 넘기기 하나: dir 1 다음, -1 앞. 끌면 손을 따라오고 놓으면 끝까지 가거나 되돌아온다 */
function beginFlip(dir,to){const st=stepOf(),two=st===2,p0=S.page-S.page%st,n=to??p0+dir*st;if(flipping||n<0||n>=openPages())return null;const s=LAY.pg[2],w=pageW()*s,gap=LAY.mode==='pair'?16:0,pws=$$('#bk>.pw');closePop();
 const [f,b]=dir>0?(two?[p0+1,n]:[p0,null]):(two?[n+1,p0]:[n,null]);const sh=makeSheet(f,b,two?w+gap:0,s);
 if(two){if(dir>0)pws[1].innerHTML=pageEl(n+1,s);else pws[0].innerHTML=pageEl(n,s)}else if(dir>0)pws[0].innerHTML=pageEl(n,s);refresh($('#bk'));
 $$('#bk .edge').forEach(e=>e.remove());sh.set(dir>0?0:1);return flipping={...sh,dir,n,p:dir>0?0:1,keep:S.page}}
function runFlip(to,ms){const F=flipping;return new Promise(r=>{const a=F.p,t0=performance.now();const tick=t=>{const k=c01((t-t0)/ms),e=1-Math.pow(1-k,2.2);F.p=a+(to-a)*e;F.set(F.p);if(k<1)requestAnimationFrame(tick);else{const done=F.dir>0?to===1:to===0;flipping=null;if(done)S.page=F.n;F.root.remove();F.cast.remove();drawBook();save();r(done)}};requestAnimationFrame(tick)})}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function turn(n){closePop();if(flipping)return;const open=openPages();if(n<0||n>=open)return;
 if(LAY.mode==='one'){const i=entries().findIndex(e=>e.i===n);if(i>=0)lineTo(i);return}
 if(LAY.mode==='scroll'){S.page=n;const e=$(`#scr .page[data-i="${n}"]`);$('#scr').scrollTo({top:e.offsetTop-6,behavior:reduce?'auto':'smooth'});sfx.page();drawNav();return}
 const st=stepOf(),a=S.page-S.page%st,b=n-n%st;if(a===b){S.page=n;drawNav();return}if(!S.book||reduce){S.page=n;drawBook();return}
 const dir=b>a?1:-1,far=Math.abs(b-a)/st;/* 여러 장이면 앞의 몇 장을 빠르게 훑고 마지막 장을 넘긴다 */
 for(let i=Math.min(2,far-1);i>0;i--){if(beginFlip(dir)){sfx.page(.6);await runFlip(dir>0?1:0,170)}}
 if((S.page-S.page%st)!==b&&beginFlip(dir,b)){sfx.page();await runFlip(dir>0?1:0,680)}S.page=n;drawNav()}
function lineTo(i){const o=$('#bk .one');S.ln=i;sfx.page(.6);if(!o||reduce)return drawBook();o.animate([{transform:'none'},{transform:'perspective(900px) rotateX(-88deg)'}],{duration:130}).onfinish=()=>{drawBook();$('#bk .one').animate([{transform:'perspective(900px) rotateX(80deg)'},{transform:'none'}],{duration:190,easing:'ease-out'});save()}}
/* 겉장이 열리며 책이 펼쳐진다 */
async function openBook(){if(S.book||S.phase!=='night')return;/* 책은 밤에만 편다 */S.book=true;regeo();drawBook();sfx.page(1.4);const c=document.createElement('div');if(!reduce&&/single|spread|land/.test(LAY.mode)){const w=pageW()*LAY.pg[2],two=stepOf()===2;c.style.cssText=`position:absolute;left:${two?w:-10}px;top:-8px;width:${w+18}px;height:${pageH()*LAY.pg[2]+16}px;background:var(--tex),var(--cover);border:3.5px solid var(--ink);border-radius:4px 10px 10px 4px;transform-origin:0 50%;z-index:9;display:grid;place-items:center;color:var(--spb)`;c.innerHTML=glyph('DO',170);$('#bk').append(c);await c.animate([{transform:'rotateY(0)'},{transform:'rotateY(0)',offset:.3},{transform:'rotateY(-170deg)',opacity:1,offset:.95},{transform:'rotateY(-178deg)',opacity:0}],{duration:1150,easing:'cubic-bezier(.5,0,.3,1)'}).finished;c.remove()}circleNew();save()}
function closeBook(){if(!S.book)return;S.book=false;closePop();sfx.page(.8);regeo();drawBook();save()}

function wireBook(){let g=null,lastHid=null;$('#bk').addEventListener('click',e=>{if(!lastHid||!e.target.closest('.edge'))return;const h=lastHid;lastHid=null;e.stopPropagation();h.click()});$('#bk').addEventListener('pointerdown',e=>{const d=e.target.closest('.edge');if(!d||e.button>0)return;const hid=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('.pin,.w,.seat,.tile')).find(Boolean);if(hid){e.preventDefault();lastHid=hid;return}/* 책장 끝에 가려진 글자와 압정. 누름이 끝나면(click) 대신 눌러 준다 */const m=pt(e);g={dir:+d.dataset.e,x:m.x,id:e.pointerId,moved:false,vx:0,lx:m.x};e.preventDefault()});
 addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const m=pt(e);if(!g.moved&&Math.abs(m.x-g.x)>7){if(!beginFlip(g.dir)){g=null;return}g.moved=true;sfx.page(.7)}if(g.moved&&flipping){const w=pageW()*LAY.pg[2]*(stepOf()===2?1.85:1.25);g.vx=m.x-g.lx;g.lx=m.x;flipping.p=g.dir>0?c01((g.x-m.x)/w):1-c01((m.x-g.x)/w);flipping.set(flipping.p)}});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(!q.moved){const st=stepOf();turn(S.page-S.page%st+q.dir*st);return}if(flipping){const p=flipping.p,go=q.dir>0?p>.38||(p>.14&&q.vx<-9):p<.62||(p<.86&&q.vx>9);if(go)sfx.page();runFlip(q.dir>0?(go?1:0):(go?0:1),420)}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 $('#bk').addEventListener('click',e=>{const b=e.target.closest('.arw');if(b)lineTo(S.ln+ +b.dataset.ln)});$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)turn(+b.dataset.p)};
 $('#book').addEventListener('pointerenter',()=>zoom(1));$('#book').addEventListener('pointerleave',()=>zoom(0));$('#tab').onclick=()=>S.book?closeBook():openBook()}
/* 손바닥 책: 가리키면 커진다 */
function zoom(on){if(!LAY.zoom||!S.book||flipping)return;const b=$('#book');b.style.transformOrigin='0 100%';b.style.transform=on?'scale(1.95)':'none';b.style.zIndex=on?4600:20;if(on)setTimeout(()=>$('#bk .plate')&&0,0)}
