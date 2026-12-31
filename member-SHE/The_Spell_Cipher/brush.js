/* ---------- 붓 엔진 ----------
   같은 밑그림(도형 문자열)을 그림체마다 다른 도구로 다시 그린다. 자로 잰 듯한 벡터 느낌을 없애는 장치는 넷이다.
   1 선: 경로를 점으로 나눠 흔들고, 빛의 반대쪽에서 굵어진다  2 그늘: 모든 면에 같은 빛 방향(왼쪽 위)의 그늘을 넣는다
   3 채색: 번짐과 가장자리 뭉침, 얼룩  4 종이: 낟알 */
let STYLE='codex';
const STYLES=['codex','botanic','gothic','scratch','onebit','cute','ink','pixel','folk','neon','ember','rust'];
const STYLENAME={codex:'중세 필사본',botanic:'식물도감 수채',gothic:'먹 그림자',scratch:'긁은 펜',onebit:'1비트 점묘',cute:'굵은 선 동화',ink:'펜화',pixel:'픽셀 던전',folk:'종이 오리기',neon:'푸른 회로',ember:'긁은 등잔빛',rust:'마른 흙 채색'};
const STYLEREF={codex:'Potion Craft · 37,432',botanic:'Strange Horticulture · 15,145',gothic:'Darkest Dungeon · 138,730',scratch:"Don't Starve · 12,000+",onebit:'Return of the Obra Dinn · 32,455',cute:'Cult of the Lamb · 109,287',ink:'받은 그림 1',pixel:'받은 그림 2',folk:'받은 그림 3',neon:'밤 분위기 1',ember:'밤 분위기 3',rust:'밤 분위기 4'};
const BRUSH={
 codex:{ink:'#46291a',light:'#efe0ba',sat:.72,tint:'#b98a4e',mix:.2,dark:1,lw:.95,wob:.55,mode:'wash',shade:'hatch',sh:.16,pass:1,gap:1.6,chalk:'#e9d3a0',vig:.5},
 botanic:{ink:'#1d211c',light:'#dcdcc6',sat:.42,tint:'#4a5a48',mix:.24,dark:.86,lw:.72,wob:.4,mode:'wash',shade:'both',sh:.2,pass:1,gap:.6,chalk:'#a9b79c',vig:.72},
 gothic:{ink:'#0f0b0a',light:'#d9c79b',sat:.66,tint:'#6b3418',mix:.26,dark:.86,lw:1.75,wob:.7,mode:'flat',shade:'black',sh:.3,pass:1,gap:0,chalk:'#c8742c',vig:.85},
 scratch:{ink:'#241c17',light:'#dccba4',sat:.34,tint:'#7d6a45',mix:.3,dark:.92,lw:.62,wob:1.5,mode:'scrub',shade:'cross',sh:.22,pass:3,gap:1.2,chalk:'#d6c08c',vig:.7},
 onebit:{ink:'#000000',light:'#ffffff',sat:0,tint:'#808080',mix:0,dark:1,lw:1.15,wob:.35,mode:'flat',shade:'tone',sh:.24,pass:1,gap:0,chalk:'#dfeadb',vig:.55,bit:['#262a1f','#dfeadb']},
 cute:{ink:'#24131d',light:'#fbf0dc',sat:1.12,tint:'#e0293a',mix:.05,dark:1,lw:1.9,wob:.3,mode:'flat',shade:'tone',sh:.15,pass:1,gap:0,round:1,chalk:'#f2b8a0',vig:.45},
 neon:{ink:'#0a0f1e',light:'#d3e6ff',sat:1.15,tint:'#2f5bd0',mix:.2,dark:1,lw:1.35,wob:.3,mode:'flat',shade:'black',sh:.24,pass:1,gap:0,chalk:'#5f86dc',vig:.7},
 ember:{ink:'#170b04',light:'#d79a58',sat:.5,tint:'#b0561c',mix:.44,dark:.84,lw:1.25,wob:1.2,mode:'scrub',shade:'cross',sh:.26,pass:2,gap:1,chalk:'#e0561e',vig:.95},
 rust:{ink:'#23130f',light:'#f0dcb4',sat:.86,tint:'#b0482c',mix:.22,dark:.96,lw:1.1,wob:.7,mode:'wash',shade:'both',sh:.2,pass:1,gap:1,chalk:'#ead7ae',vig:.7}
};
const h2r=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),r2h=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''),mixc=(a,b,t)=>{const x=h2r(a),y=h2r(b);return r2h(x.map((v,i)=>v+(y[i]-v)*t))};
function toneOf(c,B){if(c==='#17211f')return B.ink;if(c==='#edf1ec')return B.light;const a=h2r(c),L=.3*a[0]+.59*a[1]+.11*a[2];return mixc(r2h(a.map(v=>(L+(v-L)*B.sat)*B.dark)),B.tint,B.mix)}
const NS='http://www.w3.org/2000/svg',subCache=new Map();
/* 경로 문자열 → 점 묶음 (한 붓씩) */
function subs(d){if(subCache.has(d))return subCache.get(d);const out=d.match(/M[^M]*/g).map(q=>{const e=document.createElementNS(NS,'path');e.setAttribute('d',q);const L=e.getTotalLength(),n=Math.max(6,Math.min(170,Math.ceil(L/1.6))),p=[];for(let i=0;i<=n;i++){const a=e.getPointAtLength(L*i/n);p.push([a.x,a.y])}return{p,L,z:/[zZ]\s*$/.test(q)}});subCache.set(d,out);return out}
function mat(t){let m=new DOMMatrix();for(const [,k,a] of (t||'').matchAll(/(\w+)\(([^)]*)\)/g)){const v=a.split(/[ ,]+/).map(Number);if(k==='translate')m=m.translate(v[0],v[1]||0);if(k==='scale')m=m.scale(v[0],v[1]??v[0]);if(k==='rotate')m=v.length>1?m.translate(v[1],v[2]).rotate(v[0]).translate(-v[1],-v[2]):m.rotate(v[0])}return m}
/* ---------- 미리 구워 둔 그림 ----------
   붓으로 그리는 일은 한 장에 0.05초 안팎이 걸려, 쪽을 넘기는 순간에 하면 화면이 멈춘다.
   그래서 그림체마다 모든 그림을 구워 art/ 에 두고 꺼내 쓴다(tools/bake.py). 묶음에 없는 그림은 예전처럼 그 자리에서 그린다. */
const PACK={},packWait={},KEEP=[];
window.artPack=(k,o)=>{PACK[k]=Object.assign(PACK[k]||{},o)};
const hsh=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
const getJS=u=>new Promise(r=>{const e=document.createElement('script');e.src=u;e.onload=e.onerror=()=>r();document.head.append(e);setTimeout(r,8000)});
/* 먼저 쓰는 묶음(책, 카드, 첫 화면)을 받고, 손님과 결말은 뒤이어 받는다 */
const loadPack=k=>k==='pixel'?Promise.resolve():packWait[k]=packWait[k]||getJS(`art/${k}.js`).then(()=>{if(k!=='thumb')getJS(`art/${k}-2.js`)});
function baked(key){const h=hsh(key),b=PACK[STYLE]?.[h]||PACK.thumb?.[h];return b&&blobUrl(`data:image/${b[0]==='i'?'png':'webp'};base64,${b}`)}
/* 한 번 쓴 그림은 놓지 않는다. 다시 붙일 때 빈칸으로 깜박이지 않게 */
const hold=u=>{const i=new Image();i.src=u;KEEP.push(i);return u};
const brushCache=new Map();
/* sc: 없음 = 카드 그림, 1 = 큰 장면, 2 = 책 삽화, 3 = 밤 책상, 4 = 낮 가게 */
function brushSvg(raw,vb='0 0 100 100',x='',sc){const v=vb.split(' ').map(Number),big=sc===1||sc>2,pad=big||sc===2?0:.3,k=big?1:Math.min(2.6,760/v[2]),key=STYLE+vb+sc+raw;let u=brushCache.get(key);const pw=v[2]*pad,ph=v[3]*pad;
 if(!u){u=hold(baked(key)||brush(raw,v[0]-pw,v[1]-ph,v[2]+2*pw,v[3]+2*ph,k,sc));brushCache.set(key,u)}
 return `<svg data-a viewBox="${vb}" ${x}><image href="${u}" x="${v[0]-pw}" y="${v[1]-ph}" width="${v[2]+2*pw}" height="${v[3]+2*ph}" preserveAspectRatio="none"${BRUSH[STYLE].bit?' style="image-rendering:pixelated"':''}/></svg>`}
function brush(raw,x0,y0,w,h,k,sc){const B=BRUSH[STYLE],cv=document.createElement('canvas'),W=cv.width=Math.round(w*k),H=cv.height=Math.round(h*k),g=cv.getContext('2d',{willReadFrequently:!!B.bit});let seed=7;for(let i=0;i<raw.length;i+=7)seed=(seed*31+raw.charCodeAt(i))%2147483646+1;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 g.lineCap='round';g.lineJoin='round';const doc=new DOMParser().parseFromString(`<svg xmlns="${NS}">${raw}</svg>`,'image/svg+xml').documentElement;
 const base=new DOMMatrix().scale(k).translate(-x0,-y0);
 const wobble=(p,z,a)=>{const f1=2+r()*3|0,f2=5+r()*4|0,a1=r()*6.3,a2=r()*6.3,a3=r()*6.3,a4=r()*6.3,n=p.length-1;return p.map(([x,y],i)=>{const t=i/n*6.2832;return[x+a*(Math.sin(t*f1+a1)*.7+Math.sin(t*f2+a2)*.4),y+a*(Math.sin(t*f1+a3)*.7+Math.sin(t*f2+a4)*.4)]})};
 const trace=(p,dx=0,dy=0)=>{g.moveTo(p[0][0]+dx,p[0][1]+dy);for(let i=1;i<p.length;i++)g.lineTo(p[i][0]+dx,p[i][1]+dy)};
 /* 굵기가 변하는 선. 닫힌 선은 오른쪽 아래가 굵고, 열린 선은 양 끝이 가늘다 */
 const stroke=(p,wd,col,closed,al=1)=>{g.strokeStyle=col;g.globalAlpha=al;const n=p.length-1,ph=r()*6.3;for(let i=0;i<n;i++){const [a,b]=p[i],[c,d]=p[i+1],q=Math.hypot(c-a,d-b)||1,t=i/n;let s;if(B.round)s=1;else if(closed){const nx=(d-b)/q,ny=-(c-a)/q;s=.62+.55*Math.abs(nx*.6+ny*.8)+.28*Math.sin(t*19+ph)}else s=.38+.72*Math.sin(Math.PI*Math.min(1,t*.92+.1))+.14*Math.sin(t*23+ph);g.lineWidth=Math.max(.5,wd*s);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}g.globalAlpha=1};
 const hatch=(b,gap,ang,wd,col,al)=>{const [ax,ay,bx,by]=b,cx=(ax+bx)/2,cy=(ay+by)/2,R=Math.hypot(bx-ax,by-ay)/2+4,co=Math.cos(ang),si=Math.sin(ang);g.strokeStyle=col;g.globalAlpha=al;for(let t=-R;t<R;t+=gap*(.75+r()*.5)){g.lineWidth=wd*(.6+r()*.7);const j=()=>(r()-.5)*gap*.7;g.beginPath();g.moveTo(cx+co*-R-si*t+j(),cy+si*-R+co*t+j());g.quadraticCurveTo(cx-si*t+j(),cy+co*t+j(),cx+co*R-si*t+j(),cy+si*R+co*t+j());g.stroke()}g.globalAlpha=1};
 const area=(polys,col,outlined,scl)=>{let ax=1e9,ay=1e9,bx=-1e9,by=-1e9;for(const p of polys)for(const [x,y] of p){ax=Math.min(ax,x);ay=Math.min(ay,y);bx=Math.max(bx,x);by=Math.max(by,y)}const sz=Math.min(bx-ax,by-ay),huge=sz>H*.55;
  g.save();g.beginPath();for(const p of polys){trace(p);g.closePath()}g.fillStyle=col;const off=B.gap*Math.min(1,sz/60);if(off&&!huge){g.save();g.translate(-off,off*.7);g.fill('evenodd');g.restore();g.globalAlpha=.55;g.fill('evenodd');g.globalAlpha=1}else g.fill('evenodd');
  g.clip('evenodd');
  if(sz>9*k&&col!==B.ink){
   if(B.mode==='wash'){for(let i=0;i<(huge?40:7);i++){const x=ax+r()*(bx-ax),y=ay+r()*(by-ay),q=sz*(huge?.12+r()*.25:.25+r()*.4),G=g.createRadialGradient(x,y,q*.2,x,y,q);const dk=sc===3?r()<.9:r()<.55;G.addColorStop(0,(dk?mixc(col,B.ink,.5):mixc(col,B.light,.7))+(huge?(dk?'1e':'16'):dk?'30':'4a'));G.addColorStop(.6,(dk?mixc(col,B.ink,.5):B.light)+(huge?'0c':'18'));G.addColorStop(1,'#00000000');g.fillStyle=G;g.fillRect(ax,ay,bx-ax,by-ay)}
    if(!huge){g.strokeStyle=mixc(col,B.ink,.55);g.globalAlpha=.3;g.lineWidth=Math.min(7,sz*.1);g.beginPath();for(const p of polys){trace(p);g.closePath()}g.stroke();g.globalAlpha=1}}
   if(B.mode==='scrub'){hatch([ax,ay,bx,by],3.4*Math.sqrt(k),-.7+r()*.5,1.5,mixc(col,B.light,.45),.5);hatch([ax,ay,bx,by],7*Math.sqrt(k),.5+r()*.4,1.2,mixc(col,B.ink,.5),.35)}
   if(B.mode==='flat'&&!B.round&&!B.bit)for(let i=0;i<(huge?120:sz/3);i++){g.fillStyle=(r()<.6?B.ink:B.light)+'1c';g.beginPath();g.ellipse(ax+r()*(bx-ax),ay+r()*(by-ay),1+r()*sz*(huge?.03:.09),1+r()*2.4,r()*3,0,7);g.fill()}
   if(outlined&&!huge){const s=Math.min(sz*B.sh,42),ring=()=>{g.beginPath();g.rect(ax-9,ay-9,bx-ax+18,by-ay+18);for(const p of polys){trace(p,-s*.8,-s*.7);g.closePath()}};
    g.save();ring();
    if(B.shade==='black'){g.fillStyle=B.ink;g.fill('evenodd');g.clip('evenodd')}else if(B.shade==='tone'){g.fillStyle=mixc(col,B.ink,B.bit?.5:.3);g.fill('evenodd')}
    else{if(B.shade==='both'){g.fillStyle=mixc(col,B.ink,.6)+'70';g.fill('evenodd')}g.clip('evenodd');hatch([ax,ay,bx,by],(B.shade==='both'?3.2:3.6)*Math.sqrt(k),.85,.95*Math.sqrt(k)*.7,B.ink,.75);if(B.shade==='cross')hatch([ax,ay,bx,by],4*Math.sqrt(k),-.5,.8,B.ink,.7)}
    g.restore();
    if(B.shade==='black'){/* 반대쪽 가장자리의 가는 빛 */g.strokeStyle=mixc(col,B.light,.55);g.globalAlpha=.55;g.lineWidth=Math.min(5,sz*.07);g.beginPath();for(const p of polys)trace(p,2,2);g.stroke();g.globalAlpha=1}
    if(B.round&&sz>26){g.fillStyle=mixc(col,'#ffffff',.5);g.beginPath();g.ellipse(ax+(bx-ax)*.3,ay+(by-ay)*.24,sz*.07,sz*.035,-.6,0,7);g.fill()}}}
  g.restore()};
 const walk=(e,m)=>{for(const n of e.children){const M=n.getAttribute('transform')?m.multiply(mat(n.getAttribute('transform'))):m;if(n.tagName==='g'){walk(n,M);continue}
  const scl=Math.sqrt(Math.abs(M.a*M.d-M.b*M.c)),fc=n.getAttribute('fill'),sk=n.getAttribute('stroke');let d=n.getAttribute('d');if(n.tagName==='circle'){const [x,y,q]=['cx','cy','r'].map(a=>+n.getAttribute(a));d=`M${x-q} ${y}A${q} ${q} 0 1 1 ${x+q} ${y}A${q} ${q} 0 1 1 ${x-q} ${y}Z`}if(!d)continue;
  const o=n.classList.contains('o'),lk=Math.pow(scl/k,.55)*k;/* 크게 확대한 그림의 선이 지나치게 굵어지지 않게 */
  const S=subs(d).map(s=>{const p=s.p.map(([x,y])=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f]);return{...s,p:wobble(p,s.z,Math.min(B.wob*Math.sqrt(k),s.L*scl*.012))}});
  if(fc&&fc!=='none')area(S.map(s=>s.p),toneOf(fc,B),o||(!sk&&S.some(s=>s.L*scl>70*k)&&fc!=='#17211f'),scl);
  if(sk&&sk!=='none')for(const s of S)stroke(s.p,+n.getAttribute('stroke-width')*lk*(B.round?1.05:.92),toneOf(sk,B),s.z);
  if(o)for(const s of S)for(let i=0;i<B.pass;i++)stroke(i?wobble(s.p,s.z,1.4*Math.sqrt(k)):s.p,2.5*B.lw*lk,B.ink,s.z,i?.6:1)}};
 walk(doc,base);
 /* 어둠: 촛불 둘레만 밝다 */
 if(sc===3||sc===4){const G=g.createRadialGradient(W*.6,H*.52,H*.25,W*.55,H*.5,W*.66);G.addColorStop(0,'#00000000');G.addColorStop(1,B.bit?'#000000':mixc(B.ink,'#000000',.4));g.globalAlpha=sc===3?B.vig*.8:B.vig*.3;g.fillStyle=G;g.fillRect(0,0,W,H);g.globalAlpha=1;if(sc===3&&!B.bit){g.fillStyle=B.ink;g.globalAlpha=.1;g.fillRect(0,0,W,H);g.globalAlpha=1}if(sc===3&&B.bit){g.fillStyle='#000';g.globalAlpha=.66;g.fillRect(0,0,W,H);g.globalAlpha=1}if(sc===4&&B.bit){g.fillStyle='#000';g.globalAlpha=.45;g.fillRect(0,0,W,H);g.globalAlpha=1}}
 if(B.bit){/* 절반 크기로 줄여 두 색으로만 찍는다 */const c=document.createElement('canvas'),a=c.width=Math.ceil(W/(k>1.4?k*.8:1.6)),b=c.height=Math.ceil(a*H/W),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(cv,0,0,a,b);const D=q.getImageData(0,0,a,b),z=D.data,[lo,hi]=B.bit.map(h2r),by=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let i=0,p=0;i<z.length;i+=4,p++){if(z[i+3]<120){z[i+3]=0;continue}const L=(.3*z[i]+.59*z[i+1]+.11*z[i+2])/255,t=(by[((p/a|0)&3)*4+(p%a&3)]+.5)/16,o=L>.16+t*.72?hi:lo;z[i]=o[0];z[i+1]=o[1];z[i+2]=o[2];z[i+3]=255}q.putImageData(D,0,0);return blobUrl(c.toDataURL())}
 return blobUrl(cv.toDataURL('image/webp',.9))}
/* 긴 문자열 대신 짧은 주소로 바꿔, 책장을 넘길 때 쪽을 여러 번 복제해도 가볍게 한다 */
function blobUrl(d){try{const [h,b]=d.split(','),s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:h.slice(5,h.indexOf(';'))}))}catch(e){return d}}
/* 종이 낟알 무늬 */
const texCache={};
function paperTex(){if(!BRUSH[STYLE]||BRUSH[STYLE].bit||STYLE==='cute')return 'none';if(texCache[STYLE])return texCache[STYLE];const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d'),B=BRUSH[STYLE],r=rng(91);for(let i=0;i<34;i++){const x=r()*300,y=r()*300,q=20+r()*70,G=g.createRadialGradient(x,y,1,x,y,q);G.addColorStop(0,B.tint+'2c');G.addColorStop(1,B.tint+'00');for(const a of[-300,0,300])for(const b of[-300,0,300]){g.save();g.translate(a,b);g.fillStyle=G;g.fillRect(x-q,y-q,2*q,2*q);g.restore()}}
 for(let i=0;i<1500;i++){g.fillStyle=(r()<.7?B.ink:'#ffffff')+(r()<.5?'18':'0e');g.fillRect(r()*300,r()*300,1+r()*5,1)}for(let i=0;i<26;i++){g.fillStyle=B.ink+'30';g.beginPath();g.arc(r()*300,r()*300,.5+r()*1.3,0,7);g.fill()}/* 긴 문자열이 아니라 짧은 주소로 넘긴다. 카드와 종이마다 이 값을 새로 읽기 때문에 길면 화면이 멈춘다 */return texCache[STYLE]=`url("${hold(blobUrl(c.toDataURL()))}")`}
