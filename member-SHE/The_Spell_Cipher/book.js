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
/* 화면에 적는 쪽 번호. 두 쪽이 함께 보이는 배치에서는 펼친 두 쪽이 번호 하나다 */
const pageNo=i=>Math.floor(i/stepOf())+1;
const openPages=()=>OPEN[S.mode][S.lv]||BOOK().length;
function useLay(id){LAY=LAYS.find(l=>l.id===id)||LAYS[0];geo()}
function geo(){const open=!!S?.book;GEO=open?LAY:LAY.mirror?FOCUSM:FOCUS;const [x,y,x2,y2]=GEO.area;AREA={x,y,x2,y2};HAND={x:GEO.hand[0]-(open?52:26),w:GEO.hand[1]-(open?104:52),y:open?738:722,s:open?1:1.2};STEP=GEO.step||44;LINE={x:GEO.line[0],s:GEO.line[1]};BREW=GEO.brew||[x,y+168];
 const mid=open&&LAY.brew,cx=mid?(BREW[0]+(LAY.col?LAY.col[0]:x2))/2-40:(x+x2)/2-44,cy=mid?(y+y2)/2+8:448;LAY.cx=cx;LAY.cy=cy;LAY.cr=mid?Math.min(150,(y2-y)/2-8):open?232:250;
 stage.classList.toggle('mirror',!!LAY.mirror);$('#side').style.left=LAY.mirror?'18px':'1446px'}
/* 책을 펴고 덮을 때 식탁 위 카드도 함께 옮긴다 */
function regeo(){const o=LAY.cx,oy=LAY.cy;geo();camHome(true);const dx=LAY.cx-o,dy=LAY.cy-oy;S.piles.forEach(p=>{if(!brews.has(p)&&nearHome(p)){p.x+=dx;if(p.y>AREA.y+100)p.y+=dy;clamp(p)}});if(!S.piles.some(p=>p.cards.length>1||!nearHome(p))&&!brews.size&&S.phase==='night')tidy();if(S.phase==='night')drawTop();else placeLine();drawCrate();layout();if(!T)hatHome()}
/* 압정으로 붙인 줄은 글자를 베끼지 않고 내가 적은 뜻만 옮긴다. 모르는 낱말은 물음표로 남는다 */
const words_=t=>t.split(' ').map(w=>w==='.'?'<b>→</b>':(x=>{const q=document.createElement('i');q.textContent=x||'?';if(!x)q.className='no';return q.outerHTML})(noteOf(w))).join(' '),myNote=r=>`<p class="mine">${words_(recipeText(RECIPES[r]))}</p>`;
function drawPin(){const e=$('#pinned'),r=S.pin;if(r==null||S.book||S.phase!=='night'){e.style.display='none';return}e.style.cssText=`display:block;left:${GEO.full[0]-(LAY.mirror?4:44)}px;top:16px;width:${LAY.mirror?296:318}px`;e.innerHTML=`<button class="unpin" aria-label="떼기" data-t="떼기"></button>${myNote(r)}${S.done.includes(r)?`<button class="again" data-again="${r}" data-t="다시 만든다" aria-label="다시 만든다">${svg(ART[RECIPES[r].k],'0 0 100 100','width="44" height="44"')}</button>`:''}`}
/* 조합 한 줄: 재료 둘 → 그림 하는 일. 만들어 보기 전에는 그림이 그림자로만 보인다. 만들면 그림이 드러나 그 줄의 글자를 짐작할 수 있다 */
const recipeLine=(i,h,full)=>{const r=RECIPES[i],on=S.done.includes(i),w=q=>word(q,h);return `<div class="sen rec line ${on?'done':''}">${w(WORD[r.a])}${w(WORD[r.b])}<span class="res${on?' mk':''}"${on?` data-again="${i}" data-t="누르면 다시 만든다"`:''}><b>→</b><span class="${on?'':'sil'}">${svg(ART[r.k],'0 0 100 100',`width="${h*1.5}" height="${h*1.5}"`)}</span></span>${full?w(CIRC[r.c].verb):''}${w(r.x)}${S.lv>1||S.skip?`<button class="pin ${S.pin===i?'on':''}" data-pin="${i}" data-t="책을 덮어도 보이게 붙이기" aria-label="식탁에 붙이기"></button>`:''}</div>`};

/* ---------- 그림자 쪽, 수수께끼 쪽, 순서 그림 쪽 ---------- */
const recPage=i=>BOOK().findIndex(p=>p.b?.some(b=>b.r===i));
const pic_=(k,w,on)=>`<span class="${on?'':'sil'}">${svg(ART[k],'0 0 100 100',`width="${w}" height="${w}"`)}</span>`,doneOf=k=>S.done.includes(ITEM[k].i),mk_=k=>doneOf(k)?` data-again="${ITEM[k].i}" data-t="누르면 다시 만든다"`:'',pin_=k=>{const i=ITEM[k].i;return `<button class="pin ${S.pin===i?'on':''}" data-pin="${i}" data-t="책을 덮어도 보이게 붙이기" aria-label="식탁에 붙이기"></button>`};
/* 붉은 화살표. 두 점 사이를 조금 휘어 잇는다 */
const arrow_=(x0,y0,x1,y1,b=14)=>{const L=Math.hypot(x1-x0,y1-y0),u=(x1-x0)/L,v=(y1-y0)/L,mx=(x0+x1)/2-v*b,my=(y0+y1)/2+u*b,a=Math.atan2(y1-my,x1-mx),h=q=>`${(x1-Math.cos(a+q)*22).toFixed(1)} ${(y1-Math.sin(a+q)*22).toFixed(1)}`;return `M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}M${h(.6)}L${x1} ${y1}L${h(-.6)}`};
const over_=(w,h,d)=>`<svg class="ov" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" style="color:var(--red)"><path d="${d}" stroke="currentColor" stroke-width="${w<500?7:5}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ring_=(r,n=48)=>`<svg class="ov" width="${r*2}" height="${r*2}" viewBox="0 0 400 400" fill="none" stroke="currentColor"><circle cx="200" cy="200" r="194" stroke-width="5"/><circle cx="200" cy="200" r="182" stroke-width="2"/><path stroke-width="3" d="${Array.from({length:n},(_,i)=>{const a=i*6.2832/n,p=q=>`${(200+Math.cos(a)*q).toFixed(1)} ${(200+Math.sin(a)*q).toFixed(1)}`;return `M${p(182)}L${p(i%4?174:162)}`}).join('')}"/></svg>`;
function silPage(k){const land=LAY.mode==='land',r=land?150:232;return `<div class="silp" style="width:${r*2}px;height:${r*2}px">${ring_(r)}<div class="res${doneOf(k)?' mk':''}"${mk_(k)}>${pic_(k,r*1.18,doneOf(k))}</div></div>`}
/* 빈자리 둘. 모양이 같으면 같은 재료 둘, 다르면 다른 재료다 */
const slot_=(j,k,w)=>{const r=RECIPES[ITEM[k].i],on=doneOf(k);return `<div class="slot ${j?'dia':''} ${on?'on':''}" style="width:${w}px;height:${w}px"><svg class="ov" width="${w}" height="${w}" viewBox="0 0 100 100" fill="none" stroke="currentColor"><g stroke-width="4.5" ${on?'':'stroke-dasharray="11 7"'}>${j?'<path d="M50 5L95 50L50 95L5 50Z"/>':'<circle cx="50" cy="50" r="44"/>'}</g></svg>${on?svg(ART[j?r.b:r.a],'0 0 100 100',`width="${w*.62}" height="${w*.62}"`):''}</div>`};
function ridPage(k,form){const R0=RID[k],two=R0.length>1,g=form==='land'?25:form==='one'?30:54,w=form==='land'?70:form==='one'?52:150,say=j=>`<div class="say_">${R0[j].map(t=>sentence(t,g)).join('')}</div>`;
 return `<div class="rid ${form}">${form==='one'?`<div class="res${doneOf(k)?' mk':''}"${mk_(k)}>${pic_(k,104,doneOf(k))}</div>`:''}<div class="ask_">${two?[0,1].map(j=>`<div>${slot_(j,k,w)}${say(j)}</div>`).join(''):`<div class="both"><div class="pr2">${slot_(0,k,w)}${slot_(0,k,w)}</div>${say(0)}</div>`}</div><i class="dn"></i><div class="ef_">${sentence(eff_(k),form==='land'?30:form==='one'?36:70)}</div>${pin_(k)}</div>`}
/* 만드는 순서: 점의 수가 차례다. 재료 하나는 그림자로만, 하나는 글자로만 있다 */
const SPOT={'':[494,740,[104,104,132],[388,112,132],[246,336,196],[118,592,168],[384,600,128]],land:[506,344,[62,76,84],[62,250,84],[218,164,128],[372,84,100],[440,250,76]],one:[990,186,[62,92,96],[212,92,96],[430,92,150],[640,92,110],[840,92,96]]};
const dots_=(n,x,y)=>`<b class="nth" style="left:${x}px;top:${y}px">${'<u></u>'.repeat(n)}</b>`;
function stepPage(k,form){const [W,H,A,B,C,D,E]=SPOT[form],r=RECIPES[ITEM[k].i],on=doneOf(k),gb=STEPG[k]==='b',flip=k==='newt'&&!form,at_=([x,y,w],h,c='')=>`<div class="${c}" style="position:absolute;left:${x-w/2}px;top:${y-w/2}px;width:${w}px;height:${w}px;display:grid;place-items:center">${h}</div>`;
 const X=p=>flip?[W-p[0],p[1],p[2]]:p,[a,b,c,d,e]=[A,B,C,D,E].map(X),mat=(p,m,asG)=>at_(p,on?`<i class="pad_"></i>${pic_(m,p[2]*.78,1)}`:asG?`<div class="blot"></div>${word(WORD[m],p[2]*.42)}`:pic_(m,p[2]*.92,0));
 const lk=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/L,v=(q[1]-p[1])/L,s=p[2]*.56+5,t=q[2]*.56+7;return arrow_(...[p[0]+u*s,p[1]+v*s,q[0]-u*t,q[1]-v*t].map(z=>+z.toFixed(1)),form?6:16)};
 const nt=(n,p)=>dots_(n,p[0]-p[2]/2-(form?6:10),p[1]-p[2]/2-(form?8:6));
 return `<div class="stepp ${form}" style="width:${W}px;height:${H}px">${over_(W,H,form==='one'?lk(b,c)+lk(c,d)+lk(d,e):lk(a,c)+lk(b,c)+lk(c,d)+lk(d,e))}${mat(a,r.a,!gb)}${mat(b,r.b,gb)}${at_(c,ring_(c[2]/2,32)+csym(r.c,c[2]*.42,6))}${at_(d,`<div class="res${on?' mk':''}"${mk_(k)}>${pic_(k,d[2],on)}</div>`)}${at_(e,`${svg(CLUE(r.x),'0 0 100 100',`width="${e[2]*.86}" height="${e[2]*.86}"`)}`)}<div class="use" style="left:${e[0]}px;top:${e[1]+e[2]*.46}px">${word(r.x,form?28:46)}</div>${nt(1,a)}${nt(2,b)}${form==='one'?nt(3,c)+nt(4,d):form?dots_(3,c[0]-17,c[1]+c[2]/2+8)+nt(4,d):dots_(3,c[0]+c[2]/2+12,c[1]-6)+dots_(4,d[0]-30,d[1]+d[2]/2+10)}${pin_(k)}</div>`}
/* 처음 보는 갈래의 쪽을 펴면 모자가 한마디 한다 */
let tipT=0;function pageTip(){clearTimeout(tipT);if(!S.started||!S.book)return;tipT=setTimeout(()=>{if(!S.book||teaching()||flipping)return;const st=stepOf(),i=S.page-S.page%st,ps=BOOK().slice(i,i+st);if(ps.some(p=>p.b?.some(b=>b.hat)))once('last','아래 낙서? 안 읽어도 돼.','sly');else if(ps.some(p=>p.rid))once('rid','재료 이름이 없어. 하는 일을 읽고 맞혀야 하나 봐.');else if(ps.some(p=>p.step))once('step','만드는 순서를 그렸나 봐. 점을 세어 봐!')},900)}

/* ---------- 쪽 내용 ---------- */
const entry=(b)=>b.t||recipeText(RECIPES[b.r]);
/* 첫날 밤의 조합표는 네 줄만 보인다. 만들어 본 줄은 언제나 보인다 */
const lines=p=>p.list&&S.lv<2&&!S.skip?p.b.filter((b,i)=>i<4||S.done.includes(b.r)):p.b;
/* 첫날은 그림 사전 두 쪽에 그림이 둘씩만 보인다 */
function pageHTML(i){const all=BOOK(),land=LAY.mode==='land',few=S.lv<2&&i<2,G=land?34:46,many=all[i]?.list,H=many?(land?24:42):land?33:54;
 if(i<0||i>=all.length)return `<div class="sealed"></div>`;
 if(i>=openPages())return `<div class="sealed"><svg width="260" height="300" viewBox="0 0 260 300" fill="none" stroke="var(--ink)" stroke-width="3" opacity=".5"><path d="M20 24C70 14 190 16 240 26M24 60C90 50 170 56 236 62M20 240C90 250 180 246 240 236M30 270C90 280 170 278 232 268"/></svg></div>`;
 const p=all[i];let h='';if(p.circ)h=circHTML(p.circ,land?'land':'');else if(p.sil)h=silPage(p.sil);else if(p.rid)h=ridPage(p.rid,land?'land':'');else if(p.step)h=stepPage(p.step,land?'land':'');else if(p.grid)h=`<div class="grid">${(few?p.grid.slice(0,2):p.grid).map(([k,t],j)=>`<div class="${S.fresh&&j>1?'fresh':''}">${plate(k)}${sentence(t,few?60:G)}</div>`).join('')}</div>`;
 else{h=(p.list?`<div class="vb">${word(CIRC[p.list].verb,land?34:58)}</div>`:'')+(land?'<div class="blk">':'');for(const b of few?p.b.slice(0,2):lines(p)){if(b.p)h+=plate(b.p);else if(b.hr)h+='<hr>';else if(b.hat)h+=`<div class="scrib"><span class="sil">${svg(hatRaw(''),'0 0 130 130',`width="${land?44:84}" height="${land?44:84}"`)}</span>${sentence(b.t,land?24:42)}</div>`;else h+=b.r!=null?recipeLine(b.r,H):sentence(entry(b),H)}h+=land?'</div>':''}
 return h+`<div class="no">${pageNo(i)}</div>`}
const pageCls=i=>'page'+(BOOK()[i]?.list?' many':'')+(BOOK()[i]?.sil?' dark_':'')+(LAY.mode==='land'?' land':'')+(S.lv<2&&i<2?' few':'');
const pageEl=(i,s)=>`<div class="${pageCls(i)}" data-i="${i}" style="width:${pageW()}px;height:${pageH()}px;transform:scale(${s})">${pageHTML(i)}</div>`;
/* 쪽 하나를 만들어 두고 계속 쓴다. 내용이 바뀐 쪽만 새로 만든다 */
const PG=new Map();
function pageNode(i,s){const html=pageHTML(i),key=[STYLE,LAY.mode,pageCls(i)].join();let c=PG.get(i);if(!c||c.html!==html||c.key!==key){const d=document.createElement('div');d.innerHTML=`<div class="${pageCls(i)}" data-i="${i}" style="width:${pageW()}px;height:${pageH()}px">${html}</div>`;c={html,key,el:d.firstChild};PG.set(i,c)}
 c.el.style.transform=`scale(${s})`;c.el.querySelectorAll('.hi').forEach(e=>e.classList.remove('hi'));refresh(c.el);return c.el}
const putIn=(box,el)=>{if(box&&(box.firstChild!==el||box.childNodes.length>1))box.replaceChildren(el)};
/* 앞뒤 쪽을 쉬는 틈에 미리 만들어 보이지 않게 붙여 둔다. 넘기는 순간에는 할 일이 없다 */
let warmId=0;const idle_=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:900}):setTimeout(f,120);
function warmPages(){const id=++warmId;if(!S||!/single|spread|land|pair/.test(LAY.mode))return;const st=stepOf(),p0=S.page-S.page%st,want=[p0+st,p0+st+1,p0-st,p0-st+1].slice(0,4).filter((n,j)=>(st===2||j%2===0)&&n>=0&&n<BOOK().length);
 const go=()=>{if(id!==warmId||flipping||!S)return;const n=want.shift();if(n==null)return;let q=$('#press');if(!q){q=document.createElement('div');q.id='press';$('#bk').append(q)}const el=pageNode(n,LAY.pg[2]);if(!el.isConnected)q.append(el);idle_(go)};idle_(go)}
/* 한 문장 배치에서 쓰는 목록 */
function entries(){const out=[];BOOK().slice(0,openPages()).forEach((p,i)=>{if(p.circ)out.push({i,c:p.circ,t:p.b[0].t});else if(p.grid)(S.lv<2?p.grid.slice(0,2):p.grid).forEach(([k,t])=>out.push({i,k,t}));else{const k=p.b.find(b=>b.p)?.p;(S.lv<2?p.b.slice(0,2):lines(p)).forEach(b=>{if(!b.p&&!b.hr)out.push({i,k,t:entry(b),r:b.r,s:p.rid?'rid':p.step?'step':0})})}});return out}

/* ---------- 책 그리기 ---------- */
let flipping=null;
function drawBook(){if(flipping)return;const b=$('#book'),[x,y,s]=LAY.pg,w=pageW()*s,h=pageH()*s,two=stepOf()===2,st=stepOf();S.page=Math.max(0,Math.min(S.page,openPages()-1));const p0=S.page-S.page%st,bk=$('#bk'),cv=$('#cover');
 const gap=LAY.mode==='pair'?16:0,W=LAY.mode==='one'?1130:two?w*2+gap:w,HH=LAY.mode==='one'?200:h;b.style.cssText=`left:${x}px;top:${y}px;width:${W}px;height:${HH}px`;b.className=(S.book?'':'shut ')+LAY.mode;
 b.style.transform=S.book?'none':LAY.over?'translateY(760px) scale(.4)':LAY.mode==='land'||LAY.mode==='one'?`translateY(-${HH+40}px)`:LAY.mirror?`translateX(${W+60}px)`:`translateX(-${W+80}px)`;b.style.visibility=S.book?'visible':'hidden';b.style.transition=S.book?'transform .5s cubic-bezier(.4,0,.2,1)':'transform .5s cubic-bezier(.4,0,.2,1),visibility 0s .5s';if(LAY.over||(LAY.dayShut&&S.phase==='day'))b.style.zIndex=4450;
 cv.style.cssText=LAY.mode==='pair'||LAY.mode==='scroll'?'display:none':`left:${two?-15:-16}px;top:-11px;right:-17px;bottom:-11px`;
 if(LAY.mode==='scroll'){const top=$('#scr')?.scrollTop;bk.innerHTML=`<div class="pw" style="left:0;top:0;width:${w}px;height:${h-10}px"><div id="scr">${BOOK().slice(0,openPages()).map((_,i)=>pageEl(i,1)).join('')}</div></div><div class="roll" style="top:-20px"></div><div class="roll" style="bottom:-2px"></div>`;if(top!=null)$('#scr').scrollTop=top;$('#scr').onscroll=()=>{const e=$$('#scr .page').findLast(q=>q.offsetTop-200<=$('#scr').scrollTop);if(e&&+e.dataset.i!==S.page){S.page=+e.dataset.i;drawNav()}}}
 else if(LAY.mode==='one'){const en=entries();S.ln=Math.max(0,Math.min(S.ln||0,en.length-1));const e=en[S.ln];S.page=e.i;bk.innerHTML=`<div class="pw" style="inset:0"><div class="one" data-i="${e.i}">${e.c?circHTML(e.c,'one'):(e.k?plate(e.k):'')+(e.s==='rid'?ridPage(RECIPES[e.r].k,'one'):e.s?stepPage(RECIPES[e.r].k,'one'):e.r!=null?recipeLine(e.r,56,1):sentence(e.t,56))}</div>${S.ln?'<button class="arw" data-ln="-1" style="left:0" aria-label="앞 문장">‹</button>':''}${S.ln<en.length-1?'<button class="arw" data-ln="1" style="right:0" aria-label="다음 문장">›</button>':''}</div>`}
 else{const cell=(left,c)=>`<div class="pw ${c}" style="left:${left}px;top:0;width:${w}px;height:${h}px${gap?`;rotate:${c==='l'?-.8:.7}deg`:''}"></div>`;
  const sig=[LAY.id,STYLE].join();if(bk.dataset.sig!==sig||!$('#bk>.pw')){bk.dataset.sig=sig;bk.innerHTML=(two?cell(0,'l')+cell(w+gap,'r'):cell(0,'r'))+`<div class="edge n" data-e="1" style="right:0;height:${h}px"></div><div class="edge p" data-e="-1" style="left:0;height:${h}px"></div>`}
  fillCells()}
 if(LAY.mode==='scroll'||LAY.mode==='one'){delete bk.dataset.sig;refresh(bk)}drawNav();drawNotes();drawPin();const t=$('#tab');t.style.left=(S.book?LAY.tab[0]:LAY.mirror?1478:22)+'px';t.style.top=(S.book?LAY.tab[1]:770)+'px';t.innerHTML=svg(BOOKART,'0 0 100 100','width="86%" height="86%"');stage.classList.toggle('closed',!S.book);
 /* 맨 처음에는 덮인 책이 식탁 한가운데 놓여 있다 */const first=!S.book&&!S.skip&&S.lv<2&&!S.tut?.book;stage.classList.toggle('first',first);if(first){t.style.left='585px';t.style.top='210px';t.innerHTML=svg(TITLEBOOK(),'0 0 240 200','width="430" height="350"')}}
/* 지금 쪽을 칸에 끼운다 */
function fillCells(){const st=stepOf(),p0=S.page-S.page%st,pws=$$('#bk>.pw');for(let k=0;k<st;k++)putIn(pws[k],pageNode(p0+k,LAY.pg[2]));const n=$('#bk>.edge.n'),p=$('#bk>.edge.p');if(n)n.style.display=p0+st<openPages()?'':'none';if(p)p.style.display=p0>0?'':'none';warmPages()}
const BOOKART=F(R,'M8 26C22 14 40 14 51 26C62 14 80 14 93 24L95 80C80 70 62 72 52 84C40 72 22 72 7 82Z')+F(P,'M14 24C26 16 42 18 50 30L51 76C40 66 26 66 13 73ZM87 23C76 16 60 18 52 30L52 76C62 66 76 66 88 72Z')+l(K,2.4,'M22 34C30 30 38 32 43 37M22 46C30 42 38 44 43 49M60 37C66 32 74 31 80 34M60 49C66 44 74 43 80 46');
function drawNav(){cAuto();pageTip();const n=$('#nav'),s=LAY.pg[2],open=openPages(),st=stepOf(),cur=S.page-S.page%st;n.className=(LAY.nav||'')+(LAY.nav==='rib'&&open>12?' lots many_':pageNo(open-1)>9?' lots':'');if(open<2||LAY.mode==='one'){n.innerHTML='';return}
 const w=pageW()*s*(st),h=pageH()*s;n.style.cssText=LAY.nav==='rib'?`left:${w+14}px;top:26px`:LAY.mode==='scroll'?`left:${w/2}px;bottom:32px;transform:translateX(-50%)`:LAY.mode==='pair'?`left:0;top:${h+6}px`:LAY.mode==='land'?`left:50%;top:${h-36}px;transform:translateX(-50%)`:`left:50%;bottom:${LAY.zoom?-40:-2}px;transform:translate(-50%,${LAY.zoom?0:2}px)`;
 if(!LAY.nav&&/single|spread/.test(LAY.mode)){n.style.bottom='10px';if(LAY.zoom){n.style.transform='translate(-50%,0) scale(.5)';n.style.transformOrigin='50% 100%'}}
 /* 쪽이 많으면 지금 쪽 둘레의 아홉만 보인다 */const all=Math.ceil(open/st),c0=cur/st,lo=LAY.nav==='rib'||all<=11?0:Math.max(0,Math.min(all-9,c0-4)),hi=LAY.nav==='rib'||all<=11?all:lo+9;
 n.innerHTML=BOOK().slice(0,open).map((_,i)=>{if(i%st||i/st<lo||i/st>=hi)return '';return `<button data-p="${i}" class="${i===cur?'on':''}" aria-label="${pageNo(i)}쪽">${LAY.nav==='rib'?_.circ?csym(_.circ,30,8):_.sil?rsym('M50 14C74 14 86 32 86 50C86 72 72 88 50 88C28 88 14 72 14 50C14 32 26 14 50 14Z',1):_.rid?rsym('M30 34C30 10 72 10 70 36C68 52 50 50 50 68M50 80V88'):_.step?rsym('M12 50H84M60 24L86 50L60 76'):svg(ribArt(i),'0 0 100 100','width="38" height="38"'):pageNo(i)}</button>`}).join('');
 if(/single|spread|land|pair/.test(LAY.mode)&&LAY.nav!=='rib'){const A=(d,t,off)=>`<button class="go1" data-go="${d}" ${off?'disabled':''} aria-label="${t}" data-t="${t} (${d<0?'←':'→'}, 휠)">${d<0?'‹':'›'}</button>`;n.innerHTML=A(-1,'앞 쪽',cur<1)+n.innerHTML+A(1,'다음 쪽',cur+st>=open)}}
const rsym=(d,fill)=>`<svg viewBox="0 0 100 100" width="30" height="30" fill="${fill?'currentColor':'none'}"><path d="${d}" stroke="currentColor" stroke-width="9"/></svg>`;
const ribArt=i=>{const p=BOOK()[i];return i===0?hs(0,2,1,Y):i===1?SIGNART.EAT:p.list?ART[RECIPES[p.b[0].r].k]:eye(50,50,44,R,1)};
/* 만난 글자 모음 */
function drawNotes(){const e=$('#notes'),q=LAY.notes;if(!q||!S.book||!S.started){e.style.display='none';return}const got=[...new Set(entries().flatMap(x=>x.t.split(/[ -]/)).filter(k=>k!=='.'))];e.className='pp';e.style.cssText=`display:flex;flex-wrap:wrap;left:${q[0]}px;top:${q[1]}px;width:${q[2]}px;height:${q[3]}px`;e.innerHTML=got.map(k=>word(k,q[2]<300?36:40)).join('');refresh(e)}

/* ---------- 책장 넘기기 ----------
   종이 한 장을 세로 띠 열둘로 나눠 이어 붙인다. 바깥 모서리가 먼저 들리고 책등 쪽이 뒤따라 종이가 휜다.
   앞면과 뒷면에 실제 쪽 내용을 그대로 싣고, 아래 쪽에는 장의 그림자가 지나간다. */
/* 쪽을 세로로 자른다. 띠에 걸치지 않는 낱말과 그림은 같은 크기의 빈칸으로 바꿔, 스물네 벌을 만들어도 가볍다 */
const LEAF='.w,.plate,.res,.pin,.seat,.mr>svg,.mi,.ceff,.sealed>svg';
function slicer(el){if(!el.isConnected){let q=$('#press');if(!q){q=document.createElement('div');q.id='press';$('#bk').append(q)}q.append(el)}
 const b=el.getBoundingClientRect(),k=el.offsetWidth/(b.width||1),top=e=>!e.parentElement.closest(LEAF),own=[...el.querySelectorAll(LEAF)].filter(top),box=own.map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return{l:(r.left-b.left)*k,r:(r.right-b.left)*k,w:e.offsetWidth?r.width*k:r.width*k,h:r.height*k,abs:c.position==='absolute',m:c.margin,gr:c.gridRow,gc:c.gridColumn,as:c.alignSelf}});
 const sk=el.cloneNode(true);[...sk.querySelectorAll(LEAF)].filter(top).forEach((e,i)=>{const q=document.createElement('s'),o=box[i];q.className='hole';q.style.cssText=o.abs?'display:none':`display:block;flex:none;width:${o.w}px;height:${o.h}px;margin:${o.m};grid-row:${o.gr};grid-column:${o.gc};align-self:${o.as}`;e.replaceWith(q)});
 return(x1,x2)=>{const c=sk.cloneNode(true);c.querySelectorAll('.hole').forEach((q,i)=>{const o=box[i];if(o.r>x1-12&&o.l<x2+12)q.replaceWith(own[i].cloneNode(true))});return c}}
const blankPage=s=>()=>{const d=document.createElement('div');d.className='page';d.style.cssText=`width:${pageW()}px;height:${pageH()}px;transform:scale(${s})`;return d};
const NS_=12,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,c01=t=>Math.max(0,Math.min(1,t));
function makeSheet(front,back,x,s){const w=pageW()*s,bw=parseFloat(getComputedStyle($('#bk>.pw')).borderLeftWidth)||0,h=pageH()*s,sw=Math.ceil(w/NS_)/* 띠 너비가 정수여야 글자가 흐려지지 않는다 */,root=document.createElement('div');root.className='sheet';root.style.cssText=`left:${x}px;width:${w}px;height:${h}px`;const F1=slicer(pageNode(front,s)),B1=back==null?blankPage(s):slicer(pageNode(back,s));let par=root;const st=[];
 for(let i=0;i<NS_;i++){const xi=i*sw,wi=i===NS_-1?w-xi:sw,e=document.createElement('div');e.className='strip';e.style.cssText=`left:${i?sw:0}px;width:${wi+.8}px;height:${h}px`;const j0=w-xi-wi-.8;e.innerHTML=`<div class="face"><div style="position:absolute;left:${bw-xi}px;top:${bw}px"></div><u></u></div><div class="face b"><div style="position:absolute;left:${bw-j0}px;top:${bw}px"></div><u></u></div>`;e.children[0].firstChild.append(F1(xi/s,(xi+wi)/s));e.children[1].firstChild.append(B1(j0/s,(w-xi)/s));par.append(e);par=e;st.push({e,a:e.querySelector('.face:not(.b)>u'),b:e.querySelector('.b>u')})}
 $('#bk').append(root);const cast=document.createElement('div');cast.className='cast';$('#bk').append(cast);
 const set=p=>{const tip=180*ease(c01(p*1.3)),bot=180*ease(c01((p-.24)/.76)),d=(tip-bot)/(NS_-1);let sum=0;st.forEach((q,i)=>{const a=i?d:bot;sum+=a;q.e.style.transform=`rotateY(${-a}deg)`;const r=sum*Math.PI/180;q.a.style.opacity=.42*Math.sin(Math.min(r,1.57))*(.4+.6*i/NS_);q.b.style.opacity=.36*Math.max(0,Math.sin(r))*(.3+.7*(1-i/NS_))});
  const m=Math.sin(Math.PI*p),right=p<.5;cast.style.cssText=`left:${right?x:x-w*.9*(p-.5)*2}px;width:${right?w*(1-p*.6):w*.9*(p-.5)*2}px;height:${h}px;opacity:${m*.5};background:linear-gradient(${right?90:270}deg,#0009,#0000)`;if(LAY.mode==='single')root.style.opacity=p>.7?1-(p-.7)/.28:1};
 return{root,cast,set}}
/* 넘기기 하나: dir 1 다음, -1 앞. 끌면 손을 따라오고 놓으면 끝까지 가거나 되돌아온다 */
function beginFlip(dir,to){const st=stepOf(),two=st===2,p0=S.page-S.page%st,n=to??p0+dir*st;if(flipping||n<0||n>=openPages())return null;const s=LAY.pg[2],w=pageW()*s,gap=LAY.mode==='pair'?16:0,pws=$$('#bk>.pw');closePop();
 const [f,b]=dir>0?(two?[p0+1,n]:[p0,null]):(two?[n+1,p0]:[n,null]);const sh=makeSheet(f,b,two?w+gap:0,s);
 if(two){if(dir>0)putIn(pws[1],pageNode(n+1,s));else putIn(pws[0],pageNode(n,s))}else if(dir>0)putIn(pws[0],pageNode(n,s));
 $$('#bk>.edge').forEach(e=>e.style.display='none');sh.set(dir>0?0:1);return flipping={...sh,dir,n,p:dir>0?0:1,keep:S.page}}
function runFlip(to,ms){const F=flipping;return new Promise(r=>{const a=F.p;let used=0,was=0;/* 화면이 늦게 그려져도 종이가 건너뛰지 않게 한 번에 가는 시간을 묶는다. 다음 누름이 기다리면 빨리 끝낸다 */const tick=t=>{used+=was?Math.min(34,t-was)*(F.rush?3.2:1):0;was=t;const k=c01(used/ms),e=1-Math.pow(1-k,2.2);F.p=a+(to-a)*e;F.set(F.p);if(k<1)requestAnimationFrame(tick);else{const done=F.dir>0?to===1:to===0;flipping=null;if(done)S.page=F.n;fillCells();F.root.remove();F.cast.remove();drawNav();save();r(done)}};requestAnimationFrame(tick)})}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 넘기는 도중에 또 누르면 버리지 않고 가던 곳을 고친다. 넘어가던 장은 서둘러 끝난다 */
let aim=null,pump=null,scrT=-1e4;const curPage=()=>S.page-S.page%stepOf();
/* 한 장 앞뒤로. 끝에서는 책이 살짝 튕긴다 */
function pageStep(d){if(!S.book)return;if(LAY.mode==='one'){const i=(S.ln||0)+d;if(i>=0&&i<entries().length)lineTo(i);else bump(d);return}const st=stepOf(),n=(pump||LAY.mode==='scroll'&&performance.now()-scrT<600?aim:curPage())+d*st;if(n<0||n>=openPages())return bump(d);return turn(n)}
function bump(d){if(reduce)return;$('#bk').animate([{translate:'0 0'},{translate:-d*7+'px 0'},{translate:'0 0'}],{duration:170})}
async function turn(n){closePop();const open=openPages();if(n<0||n>=open||flipping&&!pump)return;
 if(LAY.mode==='one'){const i=entries().findIndex(e=>e.i===n);if(i>=0)lineTo(i);return}
 if(LAY.mode==='scroll'){S.page=aim=n;scrT=performance.now();const e=$(`#scr .page[data-i="${n}"]`);$('#scr').scrollTo({top:e.offsetTop-6,behavior:reduce?'auto':'smooth'});sfx.page();drawNav();return}
 const st=stepOf(),b=n-n%st;if(pump){aim=b;if(flipping)flipping.rush=1;return pump}if(curPage()===b){S.page=n;drawNav();return}if(!S.book||reduce){S.page=n;drawBook();return}aim=b;
 /* 여러 장이면 앞의 두 장을 빠르게 훑고 마지막 장을 넘긴다 */
 pump=(async()=>{let left=2;while(curPage()!==aim){const c=curPage(),dir=aim>c?1:-1,far=Math.abs(aim-c)/st,skim=far>1&&left-->0;if(!beginFlip(dir,skim?c+dir*st:aim))break;sfx.page(skim?.6:1);await runFlip(dir>0?1:0,skim?120:400)}})();
 try{await pump}finally{pump=null}if(n-n%st===curPage())S.page=n;drawNav()}
function lineTo(i){const o=$('#bk .one');S.ln=i;sfx.page(.6);if(!o||reduce)return drawBook();o.animate([{transform:'none'},{transform:'perspective(900px) rotateX(-88deg)'}],{duration:130}).onfinish=()=>{drawBook();$('#bk .one').animate([{transform:'perspective(900px) rotateX(80deg)'},{transform:'none'}],{duration:190,easing:'ease-out'});save()}}
/* 겉장이 열리며 책이 펼쳐진다 */
/* to 를 주면 그 쪽이 펴진 채로 열린다. 이미 펴져 있으면 넘긴다 */
async function openBook(to){if(S.phase!=='night')return;/* 책은 밤에만 편다 */if(S.book)return to==null?undefined:turn(to);if(to!=null&&to<openPages()){S.page=to;if(LAY.mode==='one')S.ln=Math.max(0,entries().findIndex(e=>e.i===to))}S.book=true;regeo();drawBook();sfx.page(1.4);const c=document.createElement('div');if(!reduce&&/single|spread|land/.test(LAY.mode)){const w=pageW()*LAY.pg[2],two=stepOf()===2;c.style.cssText=`position:absolute;left:${two?w:-10}px;top:-8px;width:${w+18}px;height:${pageH()*LAY.pg[2]+16}px;background:var(--tex),var(--cover);border:3.5px solid var(--ink);border-radius:4px 10px 10px 4px;transform-origin:0 50%;z-index:9;display:grid;place-items:center;color:var(--spb)`;c.innerHTML=glyph('DO',170);$('#bk').append(c);c.style.pointerEvents='none';await c.animate([{transform:'rotateY(0)'},{transform:'rotateY(0)',offset:.2},{transform:'rotateY(-170deg)',opacity:1,offset:.95},{transform:'rotateY(-178deg)',opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.3,1)'}).finished;c.remove()}if(to!=null&&LAY.mode==='scroll')turn(to);circleNew();save()}
function closeBook(){if(!S.book)return;S.book=false;closePop();sfx.page(.8);regeo();drawBook();save()}

function wireBook(){let g=null,lastHid=null,eat=false,roll=0,rollT=0;$('#bk').addEventListener('click',e=>{if(!lastHid||!e.target.closest('.edge'))return;const h=lastHid;lastHid=null;e.stopPropagation();h.click()});$('#bk').addEventListener('pointerdown',e=>{if(e.button>0||pump||flipping)return;const d=e.target.closest('.edge'),m=pt(e);if(!d){/* 책장 끝이 아니어도 옆으로 밀면 넘어간다. 배우는 동안에는 끝만 */if(teaching()||!/single|spread|land|pair/.test(LAY.mode)||!e.target.closest('.pw'))return;g={dir:0,x:m.x,y:m.y,id:e.pointerId,moved:false,vx:0,lx:m.x};return}
  const hid=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('.pin,.w,.seat,.res.mk')).find(Boolean);if(hid){e.preventDefault();lastHid=hid;if(teaching())return}/* 책장 끝에 가려진 글자와 압정. 누름이 끝나면(click) 대신 눌러 준다 */g={dir:+d.dataset.e,hid,x:m.x,id:e.pointerId,moved:false,vx:0,lx:m.x};e.preventDefault()});
 /* 민 다음에 따라오는 click 은 버린다 */$('#bk').addEventListener('click',e=>{if(eat){eat=false;e.stopPropagation();e.preventDefault()}},true);
 addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const m=pt(e);if(!g.moved&&Math.abs(m.x-g.x)>(g.dir&&!g.hid?7:12)){/* 왼쪽으로 밀면 다음 장, 오른쪽이면 앞 장 */if(!g.dir||g.hid){if(!g.dir&&Math.abs(m.y-g.y)>Math.abs(m.x-g.x)){g=null;return}g.dir=m.x<g.x?1:-1}lastHid=null;if(!beginFlip(g.dir)){bump(g.dir);g=null;eat=true;setTimeout(()=>eat=false,350);return}g.x=m.x;g.moved=true;sfx.page(.7)}if(g.moved&&flipping){const w=pageW()*LAY.pg[2]*(stepOf()===2?1.85:1.25);g.vx=m.x-g.lx;g.lx=m.x;flipping.p=g.dir>0?c01((g.x-m.x)/w):1-c01((m.x-g.x)/w);flipping.set(flipping.p)}});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(!q.moved){if(q.dir&&!q.hid&&e.type==='pointerup')pageStep(q.dir);return}eat=true;setTimeout(()=>eat=false,60);if(flipping){const p=flipping.p,go=q.dir>0?p>.24||(p>.06&&q.vx<-6):p<.76||(p<.94&&q.vx>6);if(go)sfx.page();runFlip(q.dir>0?(go?1:0):(go?0:1),280)}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 $('#bk').addEventListener('click',e=>{const b=e.target.closest('.arw');if(b)lineTo(S.ln+ +b.dataset.ln)});$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.go?pageStep(+b.dataset.go):turn(+b.dataset.p)};
 /* 책 위에서 휠을 굴리면 넘어간다 */$('#book').addEventListener('wheel',e=>{if(e.ctrlKey||LAY.mode==='scroll'||!S.book||teaching())return;e.preventDefault();e.stopPropagation();const d=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode?33:1),t=performance.now();if(t-rollT>220)roll=0;rollT=t;roll+=d;if(Math.abs(roll)<50)return;roll=0;if(pump&&Math.abs(aim-curPage())>=2*stepOf())return;pageStep(d>0?1:-1)},{passive:false});
 $('#book').addEventListener('pointerenter',()=>zoom(1));$('#book').addEventListener('pointerleave',()=>zoom(0));$('#tab').onclick=()=>S.book?closeBook():openBook()}
/* 손바닥 책: 가리키면 커진다 */
function zoom(on){if(!LAY.zoom||!S.book||flipping)return;const b=$('#book');b.style.transformOrigin='0 100%';b.style.transform=on?'scale(1.95)':'none';b.style.zIndex=on?4600:20;if(on)setTimeout(()=>$('#bk .plate')&&0,0)}
