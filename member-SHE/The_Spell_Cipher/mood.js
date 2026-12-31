'use strict';
/* ---------- 밤 분위기 ----------
   배경, 빛, 그림체, 카드 디자인, 보는 각도를 한 벌로 바꾼다. 배경과 빛은 밤에만 쓴다. 고른 뒤 따로따로 다시 바꿔도 된다. */
const MOODS=[{id:'none',n:'촛불 책상',d:'원래 밤'},
 {id:'neon',n:'푸른 제도판',d:'남색 널에 새긴 도면, 빛나는 카드',style:'neon',card:'signal',view:'flat',ring:'#5f86dc'},
 {id:'moonlit',n:'달빛 식탁',d:'도트 나무판, 창으로 든 달빛',style:'pixel',card:'frame',view:'flat',ring:'#8fa6ae'},
 {id:'ember',n:'등잔 아래',d:'어둠, 주황 긁은 선, 초록 빛',style:'ember',card:'kraft',view:'slant',ring:'#e0561e'},
 {id:'canyon',n:'칠 벗겨진 탁자',d:'갈라진 청록 칠, 붉은 나무',style:'rust',card:'plain',view:'flat',ring:'#ead7ae'}];
/* MOOD 는 고른 것, MOODON 은 그림까지 다 불러와 화면에 깔린 것 */
let MOOD='none',MOODON='none',before=null;const moodNow=()=>S&&S.phase==='night'?MOODON:'none',moodOf=id=>MOODS.find(m=>m.id===id);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* 네 분위기 모두 탁자다. 가까이서는 널과 이음새, 못이 보이고, 멀어지면 테두리와 그 밖의 바닥이 보인다.
   그림 좌표 1600×900 이 화면 좌표의 2.4배로 깔리고, 카메라가 닿는 끝은 X0, Y0 이다 */
const X0=133,Y0=75;
function rim(g,body,hi,floor){const w=17,x=X0,y=Y0,W=1600-2*x,H=900-2*y;g.save();g.fillStyle=floor;for(const q of [[0,0,1600,y],[0,900-y,1600,y],[0,0,x,900],[1600-x,0,x,900]])g.fillRect(...q);
 g.fillStyle=body;for(const q of [[x,y,W,w],[x,y+H-w,W,w],[x,y,w,H],[x+W-w,y,w,H]])g.fillRect(...q);
 g.strokeStyle=hi;g.lineWidth=1.6;g.strokeRect(x+2,y+2,W-4,H-4);g.strokeStyle='#000';g.globalAlpha=.65;g.lineWidth=2;g.strokeRect(x,y,W,H);g.strokeRect(x+w,y+w,W-2*w,H-2*w);
 g.lineWidth=1.4;for(const [a,b,c,d] of [[x,y,1,1],[x+W,y,-1,1],[x,y+H,1,-1],[x+W,y+H,-1,-1]]){g.beginPath();g.moveTo(a,b);g.lineTo(a+c*w,b+d*w);g.stroke()}
 /* 테두리가 판에 떨구는 그림자 */g.globalAlpha=1;for(let i=0;i<7;i++){g.fillStyle='#00000016';g.fillRect(x+w,y+w,W-2*w,2+i*2);g.fillRect(x+w,y+w,2+i*2,H-2*w)}g.restore()}
/* 널 깔기: 줄마다 이음새 자리가 다르다 */
function boards(g,r,h,cols,gap,grain,hi){const J=[];for(let y=Y0+17-h,i=0;y<900;y+=h,i++){let x=-r()*300;while(x<1600){const w=300+r()*260;g.fillStyle=cols[r()*cols.length|0];g.fillRect(x,y,w,h);
   for(let j=0;j<11;j++){const a=x+r()*w*.8,q=y+3+r()*(h-6),e=Math.min(x+w-2,a+40+r()*150);g.strokeStyle=grain[r()*grain.length|0];g.globalAlpha=.5;g.lineWidth=.6+r()*1.1;g.beginPath();g.moveTo(a,q);g.quadraticCurveTo((a+e)/2,q+(r()-.5)*7,e,q+(r()-.5)*3);g.stroke()}g.globalAlpha=1;
   g.fillStyle=hi;g.fillRect(x,y,w,1);g.fillStyle=gap;g.fillRect(x+w-1.6,y,1.6,h);J.push([x+w,y]);x+=w}g.fillStyle=gap;g.fillRect(-2,y+h-2,1604,2.4)}
 for(const [x,y] of J)for(const d of [-7,6])for(const e of [.24,.76]){g.fillStyle=gap;g.beginPath();g.arc(x+d,y+h*e,1.8,0,7);g.fill();g.fillStyle=hi;g.fillRect(x+d-.8,y+h*e-.9,1,1)}}
const PAINT={
 /* 남색으로 칠한 널에 도면을 파서 금속을 박았다 */
 neon(){const c=cv(2400,1350),g=c.getContext('2d'),r=rng(19);g.scale(1.5,1.5);boards(g,r,60,['#0f1a42','#0c1537','#121f4d','#0e183d'],'#04081c',['#080f2a','#1b2c66','#0a1230'],'#22357a');
  const L=(col,w,f)=>{for(const [q,o,v] of [['#03061a',1.1,w+1],[col,0,w]]){g.save();g.translate(0,o);g.strokeStyle=q;g.lineWidth=v;g.beginPath();f();g.stroke();g.restore()}};
  for(const [q,w,d] of [[190,1.3,[]],[204,.6,[2,5]],[300,1,[14,6]],[330,1.7,[]]]){g.setLineDash(d);L('#4468c0',w,()=>g.arc(770,490,q,0,7))}g.setLineDash([]);
  for(let i=0;i<48;i++){const a=i/48*6.283,o=i%4?12:26;L('#4468c0',i%4?.6:1.2,()=>{g.moveTo(770+Math.cos(a)*330,490+Math.sin(a)*330);g.lineTo(770+Math.cos(a)*(330-o),490+Math.sin(a)*(330-o))})}
  /* 제도판 가장자리의 눈금자 */L('#4468c0',1.1,()=>g.rect(X0+34,Y0+34,1600-2*X0-68,900-2*Y0-68));for(let i=0;i*12<1600-2*X0-68;i++)for(const [y,s] of [[Y0+34,1],[900-Y0-34,-1]])L('#4468c0',.7,()=>{g.moveTo(X0+34+i*12,y);g.lineTo(X0+34+i*12,y+s*(i%5?5:11))});
  for(const [x,y] of [[X0+34,Y0+34],[1600-X0-34,Y0+34],[X0+34,900-Y0-34],[1600-X0-34,900-Y0-34],[770,160],[770,820],[440,490],[1100,490]]){g.fillStyle='#04081c';g.beginPath();g.arc(x,y+1,6,0,7);g.fill();g.fillStyle='#ecb765';g.beginPath();g.arc(x,y,4.4,0,7);g.fill();g.fillStyle='#7a5524';g.fillRect(x-3,y-.6,6,1.2)}
  rim(g,'#17275c','#4468c0','#03050f');return c},
 ember(){const c=cv(2400,1350),g=c.getContext('2d'),r=rng(53);g.scale(1.5,1.5);g.fillStyle='#3a1f10';g.fillRect(0,0,1600,900);for(let i=0;i<17;i++){const y=i*56;g.fillStyle=['#3d2111','#341b0d','#42240f'][i%3];g.fillRect(0,y,1600,55);g.fillStyle='#160a04';g.fillRect(0,y+53,1600,3);
   for(let j=0;j<46;j++){const x=r()*1600,q=y+4+r()*46;g.strokeStyle=r()<.7?'#1f0f07':'#5a3118';g.globalAlpha=.4;g.lineWidth=.6+r()*1.3;g.beginPath();g.moveTo(x,q);g.quadraticCurveTo(x+60,q+(r()-.5)*7,x+60+r()*160,q+(r()-.5)*4);g.stroke()}g.globalAlpha=1}
  /* 칼끝으로 긁은 주황 선 */for(let i=0;i<34;i++){const x=120+r()*1360,y=110+r()*700;g.strokeStyle='#d5501b';g.globalAlpha=.16+r()*.22;g.lineWidth=1+r();for(let k=0;k<3;k++){g.beginPath();g.moveTo(x+r()*4,y+r()*4);g.lineTo(x+20+r()*46,y+(r()-.5)*38);g.stroke()}}g.globalAlpha=1;rim(g,'#2a1409','#5e3216','#120804');return c},
 /* 나무 탁자에 바른 칠: 위는 청록이 남고 아래로 갈수록 벗겨져 붉은 나무가 드러난다 */
 canyon(){const c=cv(2400,1350),g=c.getContext('2d'),r=rng(88);g.scale(1.5,1.5);const H=78;boards(g,r,H,['#8a3a25','#7c3220','#94412a','#843622'],'#240d08',['#5e2216','#a9553a','#6b2a1b'],'#b0603f');
  /* 칠: 얼룩 모양을 잡음으로 만들고 문턱값보다 높은 곳만 남긴다. 결을 따라 가로로 길게 뜯기고, 널마다 벗겨진 정도가 다르다 */
  const W=1200,Hh=675,p=cv(W,Hh),q=p.getContext('2d'),im=q.createImageData(W,Hh),D=im.data,N=[...Array(4096)].map(r),n2=(x,y)=>{const i=x|0,j=y|0,u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),n=(k,l)=>N[((k&63)+(l&63)*64)];return(n(i,j)*(1-a)+n(i+1,j)*a)*(1-b)+(n(i,j+1)*(1-a)+n(i+1,j+1)*a)*b};
  const val=new Float32Array(W*Hh),off=[...Array(16)].map(()=>(r()-.5)*.16);for(let y=0;y<Hh;y++){const Y=y/.75,i=Math.floor((Y-Y0-17+H)/H),f=((Y-Y0-17+H)%H)/H,k=.7-(Y-Y0)/900*.62+(off[i]||0)-(f<.05||f>.95?.12:0);for(let x=0;x<W;x++)val[y*W+x]=k-.5+(n2(x/92+i*9,y/34)-.5)*.75+(n2(x/27,y/12+20)-.5)*.34+(n2(x/7,y/4+40)-.5)*.13}
  for(let y=1;y<Hh-1;y++)for(let x=1;x<W-1;x++){const o=y*W+x,v=val[o];if(v<=0){if(val[o-W-1]>0){D[o*4]=26;D[o*4+1]=9;D[o*4+2]=6;D[o*4+3]=150}continue}const e=v<.016?1:0,t=.86+n2(x/60,y/9+7)*.28;D[o*4]=e?104:44*t;D[o*4+1]=e?148:84*t;D[o*4+2]=e?132:77*t;D[o*4+3]=255}
  q.putImageData(im,0,0);q.globalCompositeOperation='source-atop';for(let i=0;i<900;i++){let x=r()*W,y=r()*Hh,t=r()*6.3;q.strokeStyle='#122724';q.globalAlpha=.55;q.lineWidth=.5+r()*.9;q.beginPath();q.moveTo(x,y);for(let j=0;j<7;j++){x+=Math.cos(t)*7;y+=Math.sin(t)*7;t+=(r()-.5)*1.6;q.lineTo(x,y)}q.stroke()}
  g.drawImage(p,0,0,1600,900);for(let y=Y0+17-H;y<900;y+=H){g.fillStyle='#240d08';g.fillRect(-2,y+H-2,1604,2.4)}
  /* 나뭇결을 따라 벌어진 틈 */for(let i=0;i<26;i++){let x=r()*1500,y=200+r()*660;g.strokeStyle='#1e0a06';g.globalAlpha=.6;g.lineWidth=1+r()*1.5;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=10+r()*22;y+=(r()-.5)*5;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1;
  rim(g,'#5a2417','#b0603f','#120705');return c},
 /* 640×360 도트. 널 탁자 위에 창살 모양 달빛과 전깃줄 그림자가 떨어진다 */
 moonlit(){const c=cv(640,360),g=c.getContext('2d'),r=rng(41),R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))},ph=24,x0=53,y0=30;
  /* 달빛 자리: 기울어진 창 네 칸 */const pane=(x,y)=>{const u=x-(y-70)*.42,a=(u-232)/70,b=(y-96)/78;if(a<0||b<0||a>=2||b>=2)return 0;const p=a%1*70,q=b%1*78;return p<5||q<5||p>66||q>74?0:1};
  const wire=(x,y)=>{for(const o of [0,13,31])if(y===Math.round(128+o+(x-300)*.16+Math.sin((x-200)/64)*4))return 1;return 0};
  const T=[['#252c33','#20272d','#2a323a','#232a31'],['#4c5d66','#475861','#526570','#4a5b64']],gr=['#1a2026','#3c4c55'],gp=['#0b0f13','#212c33'],hl=['#343e47','#6b8089'];
  const seams=[],line={};for(let i=0;i<16;i++){const a=[];let x=-r()*80;while(x<640){x+=80+r()*70;a.push(x|0)}seams.push(a)}
  for(let i=0;i<620;i++){const y=r()*360|0,x=r()*640|0,w=5+r()*34|0;for(let k=0;k<w;k++)line[(y<<10)+x+k]=1}
  for(let y=0;y<360;y++)for(let x=0;x<640;x++){const i=y/ph|0,v=y%ph,S=seams[i],n=S.filter(q=>q<=x).length;let L=pane(x,y);if(L&&wire(x,y))L=0;/* 빛의 가장자리는 도트로 흩는다 */if(!L&&(x+y)%2===0&&(pane(x+2,y)||pane(x-2,y)))L=1;
   let q=T[L][(i*3+n*5)%4];if(v===0)q=hl[L];else if(v>=ph-1||S.includes(x))q=gp[L];else if(line[(y<<10)+x])q=gr[L];const d=S.find(k=>Math.abs(x-k)===3);if(d!=null&&(v===6||v===17))q=gp[L];g.fillStyle=q;g.fillRect(x,y,1,1)}
  const F='#07090c',B='#38424a',W=640-2*x0,H=360-2*y0;R(F,0,0,640,y0);R(F,0,360-y0,640,y0);R(F,0,0,x0,360);R(F,640-x0,0,x0,360);R('#0b0f13',x0,y0,W,8);R('#0b0f13',x0,y0+H-8,W,8);R('#0b0f13',x0,y0,8,H);R('#0b0f13',x0+W-8,y0,8,H);R(B,x0+1,y0+1,W-2,5);R(B,x0+1,y0+H-6,W-2,5);R(B,x0+1,y0+1,5,H-2);R(B,x0+W-6,y0+1,5,H-2);R('#5a6871',x0+1,y0+1,W-2,1);R('#5a6871',x0+1,y0+1,1,H-2);for(const [x,y] of [[x0+2,y0+2],[x0+W-5,y0+2],[x0+2,y0+H-5],[x0+W-5,y0+H-5]])R('#8a979c',x,y,3,3);return c}};
/* 구워 둔 배경 파일을 쓴다. 파일이 없을 때만 그 자리에서 그린다 */
const moodImg={},moodFile=id=>`art/mood-${id}.webp`,loadMoodImg=id=>id==='none'||moodImg[id]?Promise.resolve():new Promise(r=>{const i=new Image();i.onload=()=>{moodImg[id]=i.src;KEEP.push(i);(i.decode?i.decode():Promise.resolve()).then(r,r)};i.onerror=r;i.src=moodFile(id);setTimeout(r,8000)});
function moodURL(id){if(!moodImg[id]){const c=PAINT[id](),u=c.toDataURL(id==='moonlit'?'image/png':'image/jpeg',.88);moodImg[id]=u}return moodImg[id]}
/* 밤 식탁 */
function moodCloth(L){const m=moodOf(MOODON),base={neon:'#03050f',moonlit:'#07090c',ember:'#120804',canyon:'#120705'}[MOODON];const ring=L.cx<0?'':circle(m.ring,L.cx,L.cy,L.cr),q='position:absolute;left:-1120px;top:-630px;width:3840px;height:2160px';
 /* 도트 그림체는 svg 를 화면 크기로 다시 찍으므로, 판 그림은 svg 밖에 둔다 */
 return `<div style="position:absolute;left:-1800px;top:-1100px;width:5200px;height:3100px;background:${base}"></div><img src="${moodURL(MOODON)}" alt="" style="${q};max-width:none${MOODON==='moonlit'?';image-rendering:pixelated':''}"><svg width="1600" height="900" viewBox="0 0 1600 900">${ring}</svg>`}
function moodCSS(){const id=moodNow(),m=moodOf(id);if(stage.dataset.mood===id)return;stage.dataset.mood=id;$('#gloom').innerHTML=id==='none'?'':Array.from({length:14},(_,i)=>`<i style="left:${(i*97+40)%1500}px;top:${(i*211+90)%800}px;animation-delay:${-i*1.7}s;animation-duration:${7+i%5*2}s"></i>`).join('')}
function setMood(id,quiet){const m=moodOf(id)||MOODS[0];if(m.id===MOOD&&!quiet)return;if(MOOD==='none'&&m.id!=='none')before={s:STYLE,c:CARDK,v:VIEW};MOOD=m.id;try{localStorage.setItem('upsidedown-mood',JSON.stringify({m:MOOD,b:before}))}catch(e){}if(quiet)return;
 const q=m.id==='none'?before||{s:DEF.look,c:DEF.card,v:DEF.view}:{s:m.style,c:m.card,v:m.view};return Promise.all([loadPack(q.s),loadMoodImg(m.id)]).then(()=>{if(MOOD!==m.id)return;MOODON=m.id;setCard(q.c);setView(q.v);return setStyle(q.s)})}
function loadMood(d){let q;try{q=d||JSON.parse(localStorage.getItem('upsidedown-mood'))}catch(e){}if(q&&MOODS.some(m=>m.id===q.m)){MOOD=MOODON=q.m;before=q.b||null}}
