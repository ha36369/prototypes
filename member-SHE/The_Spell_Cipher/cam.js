'use strict';
/* ---------- 화면 배율: 0.5 ~ 2 ----------
   식탁은 화면 네 장 넓이(3200×1800)다. 카드 묶음과 시설은 식탁 위 자리(world)로 기억하고 그릴 때만 화면 자리로 바꾼다.
   손패, 쪽지, 촛불, 단추, 책은 배율을 따라가지 않는다. 왼쪽 단추는 카드만 잡고, 화면은 오른쪽(또는 가운데) 단추로 민다. */
const ZMIN=.5,ZMAX=2,WB=[-800,-450,2400,1350];
const HOME=()=>({z:1,x:800,y:450});
let CAM=HOME(),GOAL=HOME(),camRaf=0,camPhase=null,grip=null,restId;const camOf={};
/* 식탁을 기울이는 시점. 밤 식탁에만 쓰고, 읽어야 하는 쪽지, 손패, 책은 기울이지 않는다 */
const VIEWS=[{id:'flat',n:'수직',d:'바로 위에서 내려다본다',a:0},{id:'slant',n:'살짝 비스듬히',d:'글자가 잘 읽히는 기울기',a:18},{id:'low',n:'더 비스듬히',d:'시설이 우뚝 선다',a:32}],VD=1500;
let VIEW='flat';const tiltA=()=>S&&S.phase==='night'?VIEWS.find(v=>v.id===VIEW).a:0;
/* flat: 배율만 적용한 자리. V: 기울기까지 적용해 화면에 보이는 자리(s 는 그곳의 크기). toW: 화면에서 식탁으로 */
const flat=(x,y)=>({x:(x-CAM.x)*CAM.z+800,y:(y-CAM.y)*CAM.z+450});
function V(x,y){const q=flat(x,y),a=tiltA()*Math.PI/180;if(!a)return{...q,s:CAM.z};const v=q.y-450,s=VD/(VD-v*Math.sin(a));return{x:800+(q.x-800)*s,y:450+v*Math.cos(a)*s,s:CAM.z*s}}
function toW(m){const a=tiltA()*Math.PI/180;let x=m.x,y=m.y;if(a){const r=y-450,v=r*VD/(Math.cos(a)*VD+r*Math.sin(a)),s=VD/(VD-v*Math.sin(a));x=800+(x-800)/s;y=450+v}return{x:(x-800)/CAM.z+CAM.x,y:(y-450)/CAM.z+CAM.y}}
function worldCSS(){moodCSS();const t=flat(0,0),a=tiltA(),s=a?`translate(800px,450px) perspective(${VD}px) rotateX(${a}deg) translate(${t.x-800}px,${t.y-450}px) scale(${CAM.z})`:`translate(${t.x}px,${t.y}px) scale(${CAM.z})`;for(const q of ['#cloth','#circ','#fac'])$(q).style.transform=s;$('#fac').style.setProperty('--up',-a+'deg');stage.classList.toggle('tilted',!!a);if(a)extend()}
function setView(id){VIEW=id;try{localStorage.setItem('upsidedown-view',id)}catch(e){}if(S&&S.started){worldCSS();placeLine();layout();if(!T)hatHome()}}
const atHome=()=>CAM.z===1&&CAM.x===800&&CAM.y===450;
function bound(c){c.z=Math.max(ZMIN,Math.min(ZMAX,c.z));const w=800/c.z,h=450/c.z;c.x=Math.max(WB[0]+w,Math.min(WB[2]-w,c.x));c.y=Math.max(WB[1]+h,Math.min(WB[3]-h,c.y));return c}
function applyCam(){worldCSS();stage.classList.toggle('zoomed',!atHome());stage.classList.toggle('far',CAM.z<1);if(!atHome())extend();placeLine();layout();zoomLabel()}
function zoomLabel(){$('#zl').textContent=Math.round(GOAL.z*100)+'%';$('#zo').disabled=GOAL.z<=ZMIN;$('#zi').disabled=GOAL.z>=ZMAX}
/* 목표까지 부드럽게 따라간다. 움직이는 동안 카드 자체의 이동 효과는 끈다 */
function camGo(now){bound(GOAL);zoomLabel();stage.classList.add('moving');clearTimeout(restId);if(now){CAM={...GOAL};applyCam();rest();return}if(camRaf)return;const f=()=>{const k=.34,d=Math.abs(GOAL.z-CAM.z)*600+Math.abs(GOAL.x-CAM.x)+Math.abs(GOAL.y-CAM.y);if(d<2.5){CAM={...GOAL};camRaf=0;applyCam();rest();return}for(const a of ['z','x','y'])CAM[a]+=(GOAL[a]-CAM[a])*k;applyCam();camRaf=requestAnimationFrame(f)};camRaf=requestAnimationFrame(f)}
const rest=()=>{restId=setTimeout(()=>stage.classList.remove('moving'),60)};
function camHome(now){cancelAnimationFrame(camRaf);camRaf=0;GOAL=HOME();camGo(now)}
/* m 아래에 있던 자리가 그대로 m 아래에 남도록 확대한다 */
function zoomAt(m,z){z=Math.max(ZMIN,Math.min(ZMAX,z));if(Math.abs(z-1)<.045)z=1;const w={x:(m.x-800)/GOAL.z+GOAL.x,y:(m.y-450)/GOAL.z+GOAL.y};GOAL={z,x:w.x-(m.x-800)/z,y:w.y-(m.y-450)/z};if(z===1&&Math.hypot(GOAL.x-800,GOAL.y-450)<90)GOAL=HOME();camGo()}
const camOff=()=>!S||!S.started||teaching()||busy||$('#scene').style.display==='block'||$('#cut').style.display==='block'||$('#panel').style.display==='grid';
stage.addEventListener('wheel',e=>{if(e.target.closest('#book,#notes,#panel,#scene,#pop')&&!e.ctrlKey)return;e.preventDefault();if(camOff())return;closePop();const d=Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?33:1)));zoomAt(pt(e),GOAL.z*Math.exp(-d*(e.ctrlKey&&Math.abs(d)<40?.01:.00125)))},{passive:false});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('pointerdown',e=>{if(e.button!==1&&e.button!==2||camOff()||drag||e.target.closest('#book,#panel'))return;e.preventDefault();const m=pt(e);grip={id:e.pointerId,m,x:GOAL.x,y:GOAL.y};stage.classList.add('panning')});
addEventListener('pointermove',e=>{if(!grip||e.pointerId!==grip.id)return;const m=pt(e);GOAL.x=grip.x-(m.x-grip.m.x)/GOAL.z;GOAL.y=grip.y-(m.y-grip.m.y)/GOAL.z;cancelAnimationFrame(camRaf);camRaf=0;CAM.z=GOAL.z;camGo(true)});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,()=>{grip=null;stage.classList.remove('panning')});
const mid0=()=>({x:LAY.cx,y:446});
$('#zi').onclick=()=>{if(!camOff())zoomAt(mid0(),GOAL.z*1.25)};$('#zo').onclick=()=>{if(!camOff())zoomAt(mid0(),GOAL.z/1.25)};$('#zl').onclick=()=>{if(!camOff())camHome()};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||camOff())return;if(e.key==='='||e.key==='+')zoomAt(mid0(),GOAL.z*1.25);else if(e.key==='-')zoomAt(mid0(),GOAL.z/1.25);else if(e.key==='0')camHome();
 else if(!S.book&&/^Arrow/.test(e.key)){e.preventDefault();const s=140/GOAL.z;GOAL.x+=e.key==='ArrowLeft'?-s:e.key==='ArrowRight'?s:0;GOAL.y+=e.key==='ArrowUp'?-s:e.key==='ArrowDown'?s:0;camGo()}});
/* 밤과 낮은 저마다 보던 배율을 기억한다 */
function camSwap(){if(camPhase===S.phase)return;if(camPhase)camOf[camPhase]={...GOAL};camPhase=S.phase;GOAL={...(camOf[S.phase]||HOME())};CAM={...GOAL};cancelAnimationFrame(camRaf);camRaf=0;zoomLabel()}

/* 놓을 수 있는 곳: 지금 화면에 보이는 식탁. 시설 위에는 놓지 않는다 */
function clamp(p){const wide=!S.book&&GEO.full,L=wide?GEO.full[0]:AREA.x,R0=wide?GEO.full[1]:AREA.x2,a={},b={},h=ph(p),fit=()=>{a.y=toW({x:800,y:AREA.y}).y;b.y=toW({x:800,y:AREA.y2}).y;p.y=Math.max(a.y,Math.min(Math.max(a.y,b.y-h),p.y));const Y=V(0,p.y).y;a.x=toW({x:L,y:Y}).x;b.x=toW({x:R0,y:Y}).x;p.x=Math.max(a.x,Math.min(b.x-CW,p.x))};fit();}
/* 책을 펴고 덮을 때 함께 옮길 묶음: 처음 식탁 안에 있는 것만 */
const nearHome=p=>p.x>-60&&p.x<1560&&p.y>120&&p.y<760;

/* ---------- 넓어진 식탁과 거리의 그림. 처음 축소하거나 밀 때 한 번만 만든다 ----------
   같은 그림을 거울처럼 뒤집어 이어 붙인다. 낮에는 위아래 끝을 늘려 천막과 마루를 잇는다 */
const extCache={};
function extend(){const c=$('#cloth'),n=S.phase==='night',sig=STYLE+n;if(c.querySelector('.ext')||(n&&MOODON!=='none'))return;let im=extCache[sig];
 if(!im){im=cloth(n,{cx:-9999,cy:-9999,cr:1});if(!BRUSH[STYLE]&&STYLE!=='pixel'){const s=im.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('>','>'+['pen','cray'].map(i=>new XMLSerializer().serializeToString($('#'+i))).join(''));im=`<img width="1600" height="900" alt="" src="${URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}))}">`}extCache[sig]=im}
 const box=(x,y,h,t)=>`<div class="ext" style="left:${x}px;top:${y}px;height:${h}px"><div style="width:1600px;height:900px;transform-origin:0 0;transform:${t}">${im}</div></div>`,fx=i=>i?'translateX(1600px) scaleX(-1)':'';let h='';
 for(const i of [-1,0,1]){const x=i*1600;if(i)h+=box(x,0,900,fx(i));if(n)h+=box(x,-900,900,fx(i)+' translateY(900px) scaleY(-1)')+box(x,900,900,fx(i)+' translateY(900px) scaleY(-1)');else h+=box(x,-450,452,fx(i)+' scaleY(300)')+box(x,898,460,fx(i)+` translateY(${460-900*300}px) scaleY(300)`)}
 c.insertAdjacentHTML('afterbegin',h)}
