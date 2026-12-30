(function(root){
'use strict';
const A=root.Atelier||require('./atelier.js');
const lessons=root.Lessons||require('./lessons.js');
const extras=(root.Pond||require('./pond.js')).concat(root.Belfry||require('./belfry.js'));
const N=5;
const LOC=Array.from({length:N*N},(_,i)=>'ABCDE'[i%N]+(1+Math.floor(i/N)));
const TILES={
  solo:{name:'황동판',size:1,rate:1.25,period:0,desc:'자동 이동 없음 · 작업 효율 125%'},
  cw:{name:'순행판',size:2,rate:1,period:1,desc:'매 턴 인형을 시계 방향으로 90° 회전'},
  ccw:{name:'역행판',size:2,rate:1,period:2,desc:'두 턴마다 인형을 반시계 방향으로 90° 회전'},
  mirror:{name:'거울판',size:3,rate:1,period:1,desc:'매 턴 가구만 좌우 반전. 중앙 열과 기구에 막힌 가구는 고정'},
  orbit:{name:'공전판',size:3,rate:1,period:2,desc:'두 턴마다 인형을 반시계 방향으로 90° 회전. 중심 고정'}
};
const TOOLS={
  prayer:{name:'기도대',tag:'신앙',desc:'기도해 신앙 8을 얻습니다. 인접한 의자 하나당 기본 신앙 +1.'},
  produce:{name:'실 잣는 틀',tag:'생산',desc:'실타래 2개를 만들어 작업한 인형이 소지합니다.'},
  craft:{name:'연금 작업대',tag:'제작',desc:'이 인형이 들고 있는 실타래 2개로 지정한 물품을 제작합니다.'},
  clean:{name:'정화 솔',tag:'청소',desc:'현재 타일의 저주를 1단계 줄입니다. 깨끗하면 인접한 타일 중 저주가 가장 높은 곳을 정화합니다.'},
  bed:{name:'황동 침대',tag:'가구',desc:'다음 작업 효율 ×1.5, 집중 +2. 인접 빈칸의 회복 확률 +15%p.'},
  chair:{name:'비단 의자',tag:'가구',desc:'다음 작업 효율 ×1.5, 집중 +1. 인접 기도대 기본 신앙 +1.'},
  tent:{name:'인형 텐트',tag:'가구',desc:'다음 작업 효율 ×1.5, 집중 +1. 인접 빈칸의 회복 확률 +35%p.'}
};
const RECIPES={
  incense:{name:'별빛 향',desc:'다음 기도의 신앙 ×2. 중첩 불가.'},
  tea:{name:'집중 차',desc:'즉시 집중 +3. 제작 효율에 따라 회복량이 달라집니다.'},
  charm:{name:'행운 부적',desc:'이 인형이 빈칸에서 집중을 회복할 확률 +40%p. 주문이 끝날 때까지 유지.'}
};
const ORDERS=[
  {guest:'솜똑',title:'붉은 여우의 소원',days:3,target:37,energy:[3,4,2],
   request:'먼지를 걷어 내는 순간, 첫 기도가 울렸으면 해요.',
   trait:'둘째 날부터 기도대 저주 +1',
   trial:{name:'정화와 기도 동시에',need:1,tip:'같은 턴에 한 인형이 저주를 줄이고 다른 인형이 기도하세요. 전날 기도대가 없으면 첫 황동판에 저주가 내려요.',hint:'기도대 옆에 정화 솔을 놓으세요. 가구에서 쉬던 인형을 기도대로 교대하면 신앙도 높아져요.'},
   check:(s,lines)=>lines.some(l=>l.cleaned)&&lines.some(l=>s.board[l.from].tool==='prayer'),
   brief:'먼저 태엽을 한 턴 돌려 보세요. 모루 인형 셋이 발밑의 기구와 가구를 사용해요.',
   layout:[[7,'solo'],[11,'solo'],[12,'solo'],[13,'solo'],[17,'solo']],
   stock:{solo:8}, supply:{prayer:1,produce:1,craft:1,clean:1,bed:1,chair:1,tent:1},
   setup:{7:'chair',11:'produce',12:'prayer',13:'clean',17:'craft'},positions:[11,12,7]},
  {guest:'실몽',title:'한밤의 회전극',days:4,target:56,energy:[4,4,3],
   request:'두 무대에서 같은 박자로 노래해 주세요.',
   trait:'매일 순행판 저주 +1',
   trial:{name:'두 회전판의 합주',need:2,tip:'서로 다른 2×2 판에서 두 인형이 동시에 기도하면 한 번으로 세요.',hint:'한쪽 기도대가 두 턴 동안 같은 인형을 붙잡아요. 다른 쪽에 다음 인형을 들여보내 보세요.'},
   check:(s,lines)=>new Set(lines.map(l=>s.board[l.from]).filter(p=>p.tool==='prayer'&&TILES[p.kind].size===2).map(p=>p.anchor)).size>=2,
   brief:'인형이 실 잣는 틀 → 연금 작업대 → 기도대 순으로 움직이도록 판을 맞춰 보세요.',
   layout:[[6,'cw'],[8,'ccw'],[17,'solo']],
   stock:{cw:1,ccw:1,solo:2},supply:{prayer:2,produce:2,craft:2,clean:2,chair:2,tent:1,bed:1},
   setup:{6:'produce',7:'craft',12:'prayer',11:'chair',8:'prayer',9:'bed',13:'chair',14:'produce',17:'clean'},positions:[6,8,17]},
  {guest:'틸깁',title:'거울 속 태엽성',days:5,target:75,energy:[5,4,4],
   request:'가구가 움직여도 성의 합창이 끊기지 않게 해 줘요.',
   trait:'3×3 저주 +2 · 짝수 날 나머지 +1',
   trial:{name:'큰 판의 쉼터 합주',need:3,tip:'두 인형이 함께 기도하세요. 한 명은 3×3 판에서 가구 둘 사이의 기도대를 써야 해요.',hint:'거울판 가운데 열의 기도대 양옆을 가구로 채우고, 다른 기도대는 황동판으로 옮겨 보세요.'},
   check:(s,lines)=>{
     const prayers=lines.filter(l=>s.board[l.from].tool==='prayer');
     return prayers.length>=2&&prayers.some(l=>TILES[s.board[l.from].kind].size===3&&A.formation(s,l.from));
   },
   brief:'거울판의 가구는 매 턴 좌우가 뒤바뀝니다. 중앙은 고정돼요. 공전판으로 교체해도 좋습니다.',
   layout:[[5,'mirror'],[8,'cw'],[3,'solo']],
   stock:{mirror:1,orbit:1,cw:1,ccw:1,solo:1},supply:{prayer:2,produce:2,craft:2,clean:2,bed:2,chair:2,tent:1},
   setup:{5:'chair',6:'prayer',10:'bed',11:'clean',15:'produce',16:'craft',8:'produce',9:'craft',14:'prayer',13:'chair',3:'clean'},positions:[6,8,11]}
].concat(lessons,extras);
// Keep save IDs stable. Introductory orders occupy the middle of the catalogue.
const freeIds=ORDERS.map((_,i)=>i).filter(i=>i<3||i>=3+lessons.length);
const CAST=[
  {name:'단추',trait:'실타래 생산 기본량 +1'},
  {name:'방울',trait:'기도 기본 신앙 +2'},
  {name:'잉크',trait:'청소 시 저주를 한 단계 더 제거'}
];
function req(ok,text){if(!ok)throw Error(text);}
const copy=obj=>JSON.parse(JSON.stringify(obj));
const isRest=key=>TOOLS[key]?.tag==='가구';
const order=s=>ORDERS[s.order];
const left=s=>s.dolls.reduce((n,d)=>n+d.energy,0);
const valid=i=>Number.isInteger(i)&&i>=0&&i<25;
function area(i,k){
  const size=TILES[k]?.size;
  if(!size||!valid(i)||i%5+size>5||Math.floor(i/5)+size>5)return [];
  return Array.from({length:size*size},(_,j)=>i+j%size+5*Math.floor(j/size));
}
function neighbors(i){
  return [i-5,i+5,i-1,i+1].filter(j=>valid(j)&&Math.abs(j%5-i%5)<=1);
}
function available(profile){
  const ids=[];
  for(let i=3;i<3+lessons.length;i++){
    ids.push(i);
    if(!profile?.book?.[i]?.won)break;
  }
  if(profile?.free||profile?.book?.[2+lessons.length]?.won)ids.push(...freeIds);
  return ids;
}
function initial(index=0,look={hair:0,face:0,eye:0},profile=null){
  const o=ORDERS[index];req(o,'손님을 선택하세요.');
  const s={version:8,order:index,look,lab:A.init(),phase:'counter',day:1,turn:0,faith:0,history:[],events:[],log:[],
    board:Array(25).fill(null),seed:1408+index,wards:{},moved:false,
    dolls:CAST.slice(0,o.positions.length).map((d,id)=>({...d,id,pos:o.positions[id],max:o.energy[id],energy:o.energy[id],
      focus:5,material:0,rest:false,incense:false,charm:false,thread:0}))};
  if(profile){
    const {rank,skills,seal,book,free,quiet}=profile;
    Object.assign(s.lab,copy({rank,skills,seal,book,free,quiet}));
    s.lab.preferences=copy(profile.preferences||{rank,skills,seal});
    Object.assign(s.lab,s.lab.preferences);
  }
  if(A.level(s)<6)s.lab.rank=1;
  if(A.level(s)<7)s.lab.seal=-1;
  if(A.level(s)<3)s.lab.skills=A.init().skills;
  for(const [i,k] of o.layout)lay(s,i,k);
  for(const [i,key] of Object.entries(o.setup))s.board[i].tool=key;
  return s;
}
function anchors(s){return s.board.filter((p,i)=>p?.anchor===i);}
function count(s,k){
  const stock=order(s).stock[k]??order(s).supply[k]??0;
  return stock-(TILES[k]?anchors(s).filter(p=>p.kind===k).length:s.board.filter(p=>p?.tool===k).length);
}
function lay(s,i,k){
  const cells=area(i,k);
  req(cells.length,'판의 경계를 벗어납니다.');
  req(cells.every(j=>!s.board[j]),'다른 타일과 겹칩니다.');
  req(count(s,k)>0,'남은 타일이 없습니다.');
  const curse=s.wards[k]?.shift()||0;
  for(const j of cells)s.board[j]={kind:k,anchor:i,tool:null,recipe:'incense',curse};
}
function editing(s){
  req(s.phase==='day'&&!s.turn,'타일과 도구는 매일 첫 턴 전에 편집하세요.');
}
function plot(s,i,k){editing(s);lay(s,i,k);}
function place(s,i,key){
  editing(s);
  const p=s.board[i];req(p,'먼저 타일을 놓으세요.');
  req(key===null||TOOLS[key]&&count(s,key)>0,'남은 도구가 없습니다.');
  p.tool=key;p.recipe='incense';
}
function removePlot(s,i){
  editing(s);
  const p=s.board[i];req(p,'타일을 선택하세요.');
  const cells=area(p.anchor,p.kind);
  req(!s.dolls.some(d=>cells.includes(d.pos)),'인형을 먼저 다른 판으로 옮기세요.');
  // Every returned plate keeps its own curse, even when several share a kind.
  (s.wards[p.kind]??=[]).push(p.curse);
  cells.forEach(j=>s.board[j]=null);
}
function movePlot(s,i,to){
  editing(s);
  const p=s.board[i];req(p,'옮길 판을 선택하세요.');
  const from=area(p.anchor,p.kind),dest=area(to,p.kind);
  req(dest.length&&dest.every(j=>!s.board[j]||s.board[j].anchor===p.anchor),'판 밖이거나 다른 타일과 겹칩니다.');
  const parts=from.map(j=>s.board[j]);
  from.forEach(j=>s.board[j]=null);
  dest.forEach((j,k)=>{s.board[j]=parts[k];parts[k].anchor=to;});
  for(const d of s.dolls)if(from.includes(d.pos))d.pos=dest[from.indexOf(d.pos)];
}
function changePlate(s,i,k){
  editing(s);
  const p=s.board[i];
  req(p&&TILES[k]?.size===TILES[p.kind].size&&count(s,k)>0,'같은 크기의 여분 타일이 필요합니다.');
  const cells=area(p.anchor,p.kind), curse=Math.max(p.curse,s.wards[k]?.shift()||0);
  for(const j of cells){s.board[j].kind=k;s.board[j].curse=curse;}
}
function deploy(s,id,i){
  req(s.phase==='day'&&s.board[i],'인형은 타일 위에 배치하세요.');
  const d=s.dolls[id];req(d&&valid(i),'인형과 칸을 선택하세요.');
  if(d.pos===i)return;
  req(!s.moved,'이번 턴의 수동 이동을 사용했어요.');
  const other=s.dolls.find(x=>x.pos===i);
  if(other)other.pos=d.pos;
  d.pos=i;
  if(s.turn)s.moved=true;
}
function recipe(s,i,key){
  req(s.phase==='day'&&s.board[i]?.tool==='craft'&&RECIPES[key],'연금 작업대에서 선택하세요.');
  s.board[i].recipe=key;
}
function setCurse(s,i,value){
  const p=s.board[i];
  for(const j of area(p.anchor,p.kind))s.board[j].curse=Math.max(0,Math.min(3,value));
}
function afflict(s){
  const hit=[];
  const plates=anchors(s);
  const foxTarget=s.order===0&&(plates.find(p=>p.tool==='prayer')||plates[0]);
  for(const p of plates){
    let delta=order(s).afflict?.(s,p)??0;
    const rule=order(s).curse;
    if(rule==='center'&&p.anchor===12)delta=1;
    if(rule==='mirror'&&p.kind==='mirror')delta=2;
    if(s.day>1&&(p===foxTarget||rule==='fox'&&p.tool==='prayer'))delta=1;
    if((s.order===1||rule==='owl')&&p.kind==='cw')delta=1;
    if(s.order===2)delta=TILES[p.kind].size===3?2:s.day%2===0?1:0;
    if(delta){
      setCurse(s,p.anchor,p.curse+delta);
      hit.push(LOC[p.anchor]+' '+TILES[p.kind].name+' 저주 '+p.curse+'단계');
    }
  }
  return hit;
}
function accept(s){
  req(s.phase==='counter','이미 받은 주문입니다.');
  s.lab.drawSeed=s.seed^0x286ca4;
  if(s.lab.seal===0)for(const d of s.dolls)d.material+=2;
  s.phase='day';s.events=afflict(s);
}
function start(s){
  req(s.phase==='bench','작업대에서 시작하세요.');
  s.phase='day';
  if(A.trial(s)&&s.day===order(s).days)s.dawn=copy(s);
}
function retryFinal(s){
  req(s.phase==='done'&&s.result==='납품 실패'&&s.dawn,'마감일을 다시 시작할 수 없습니다.');
  const day=copy(s.dawn);
  day.lab.book=copy(s.lab.book);
  day.lab.quiet=s.lab.quiet;
  day.look=copy(s.look);
  day.dawn=s.dawn;
  return day;
}
function nextDay(s){
  req(s.phase==='night'&&left(s)===0,'모든 인형의 에너지를 먼저 소진하세요.');
  s.day++;s.log=[];s.turn=0;s.faith=0;s.moved=false;s.phase='bench';
  A.reset(s);
  for(const d of s.dolls){
    d.energy=d.max;
    recover(d,s.lab.rank===0?5:A.has(s,'teapot')?4:2);
  }
  s.events=afflict(s);
}

// Quarter-turn permutations preserve every occupant, including dolls that have stopped working.
function rotate(s,p){
  const t=TILES[p.kind], a=p.anchor;
  if(!t.period||s.turn%t.period)return;
  if(p.kind==='mirror'){
    for(let row=0;row<3;row++){
      const l=s.board[a+row*5],r=s.board[a+row*5+2];
      if((l.tool&&!isRest(l.tool))||(r.tool&&!isRest(r.tool)))continue;
      [l.tool,r.tool]=[r.tool,l.tool];
    }
  }else{
    for(const d of s.dolls){
      if(s.board[d.pos].anchor!==a)continue;
      const x=(d.pos-a)%5,y=Math.floor((d.pos-a)/5),m=t.size-1;
      d.pos=a+(p.kind==='cw'?x*5+m-y:(m-x)*5+y);
    }
  }
}
// Project only the moving pieces. Forecasting must not spend energy or consume a random draw.
function forecast(s,id,pos=s.dolls[id]?.pos){
  const d=s.dolls[id];
  if(!d||!s.board[pos]||s.phase!=='day')return [];
  const view={board:s.board.map(p=>p&&{...p}),dolls:[{pos}],turn:s.turn};
  const plate=view.board[view.board[pos].anchor];
  const path=[];
  for(let remaining=d.energy;remaining>0;remaining--){
    const cell=view.dolls[0].pos;
    path.push({turn:++view.turn,pos:cell,tool:view.board[cell].tool});
    rotate(view,plate);
  }
  return path;
}
function recoveryChance(s,d){
  if(s.lab.seal===1&&s.turn===0)return 100;
  let chance=10+(d.charm?40:0);
  for(const i of neighbors(d.pos)){
    const tool=s.board[i]?.tool;
    if(tool==='tent')chance+=35;
    if(tool==='bed')chance+=15;
  }
  return Math.min(95,chance);
}
function random(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
  return s.seed/4294967296;
}
function efficiency(s,d){
  const p=s.board[d.pos];
  return TILES[p.kind].rate*(1-.2*p.curse)*(d.rest?1.5:1)*(d.focus<=1?.6:1);
}
function cleaningTarget(s,i){
  const p=s.board[i];
  if(p.curse)return p;
  const others=area(p.anchor,p.kind).flatMap(neighbors).map(j=>s.board[j]).filter(q=>q?.curse);
  return others.sort((a,b)=>b.curse-a.curse||a.anchor-b.anchor)[0];
}
function recover(d,n){
  const old=d.focus;
  d.focus=Math.min(5,d.focus+n);
  return d.focus-old;
}
function work(s,d){
  const p=s.board[d.pos],k=p.tool;
  const formation=A.formation(s,d.pos);
  const added=formation?.value||0;
  const pattern=formation?' · '+formation.name:'';
  const previous=d.rest;
  d.energy--;
  if(!k){
    const n=s.lab.seal===1&&s.turn===1?recover(d,2):random(s)*100<recoveryChance(s,d)?recover(d,1):0;
    return n?'빈칸 집중 +'+n:'빈칸에서 대기';
  }
  if(isRest(k)){
    d.rest=true;
    const before=d.focus;
    recover(d,k==='bed'?2:1);
    A.afterWork(s,d,'rest');
    return '휴식 ×1.5 · 집중 +'+(d.focus-before);
  }
  const rate=efficiency(s,d);
  const cost=A.has(s,'spindle')?1:2;
  if(k==='craft'){
    if(d.material<cost)return '제작 대기 · 실타래 '+cost+'개 필요';
    if(d[p.recipe])return RECIPES[p.recipe].name+' 이미 보유';
  }
  if(k==='clean'&&!cleaningTarget(s,d.pos))return '정화할 저주 없음';
  if(k!=='craft'||p.recipe==='tea')d.rest=false;
  d.focus=Math.max(0,d.focus-1);
  switch(k){
    case 'prayer':{
      const chairs=neighbors(d.pos).filter(i=>s.board[i]?.tool==='chair').length;
      const gear=(A.has(s,'prism')&&d.focus>=3?2:0)+(A.has(s,'compass')&&p.kind!=='solo'?2:0);
      const n=Math.round((8+(d.id===1?2:0)+chairs+added+gear)*rate*(d.incense?2:1));
      d.incense=false;
      s.faith+=n;
      const logs=[];
      if(previous){
        A.mark(s,'boost');
        if(order(s).supply.prayer===1&&A.has(s,'echo'))A.bonus(s,'화음',2,logs);
        if(A.has(s,'locket'))A.bonus(s,'심장 태엽',5,logs);
      }
      return '신앙 +'+n+pattern+(logs.length?' · '+logs.join(' · '):'')+A.afterWork(s,d,k);
    }
    case 'produce':{
      const n=Math.max(1,Math.round(((d.id===0?3:2)+added)*rate));
      d.material+=n;
      A.afterWork(s,d,k);
      return '실타래 +'+n+pattern+(A.has(s,'weave')?' · 동료 +1':'');
    }
    case 'craft':{
      d.material-=cost;
      A.afterWork(s,d,k);
      if(p.recipe==='tea')return '집중 차 · 집중 +'+recover(d,Math.max(1,Math.round(3*rate)));
      d[p.recipe]=true;
      return RECIPES[p.recipe].name+' 제작';
    }
    case 'clean':{
      const target=cleaningTarget(s,d.pos);
      const n=Math.min(target.curse,Math.max(1,Math.round(((d.id===2?2:1)+added)*rate))+Number(A.has(s,'broom')));
      setCurse(s,target.anchor,target.curse-n);
      return LOC[target.anchor]+' 저주 −'+n+pattern+A.afterWork(s,d,k);
    }
  }
}
function settle(s){
  req(s.phase==='day'&&left(s)===0,'남은 작업이 있습니다.');
  const goal=A.target(s,order(s));
  const record={day:s.day,faith:s.faith,ok:s.faith>=goal,log:s.log.slice()};
  s.history.push(record);
  s.phase=s.day===order(s).days?'done':'night';
  A.finish(s,goal);
}
// Record positions before rotation. On replay, retain today's focus, inventory and curses.
function follow(s){
  req(s.phase==='day'&&!s.moved,'수동 이동 전에 동선을 불러오세요.');
  const step=s.history.at(-1)?.log[s.turn];
  req(step?.positions?.every(pos=>s.board[pos]),'어제의 동선에 필요한 타일이 없어요.');
  if(s.turn){
    // A single legal move or exchange must be enough to match the recorded setup.
    const changed=s.dolls.filter(d=>d.pos!==step.positions[d.id]);
    const [a,b]=changed;
    req(changed.length<2||(changed.length===2&&a.pos===step.positions[b.id]&&b.pos===step.positions[a.id]),
      '어제와 동선이 달라졌어요. 직접 인형을 배치하세요.');
    if(a)deploy(s,a.id,step.positions[a.id]);
  }else{
    s.dolls.forEach(d=>d.pos=step.positions[d.id]);
  }
  for(const [i,key] of step.recipes)if(s.board[i]?.tool==='craft')recipe(s,i,key);
}
function tick(s){
  req(s.phase==='day'&&left(s)>0,'지금은 태엽을 돌릴 수 없습니다.');
  const positions=s.dolls.map(d=>d.pos);
  const recipes=s.board.flatMap((p,i)=>p?.tool==='craft'?[[i,p.recipe]]:[]);
  s.turn++;s.moved=false;
  // Resolve cleaning before income so its effect applies within the same turn.
  const active=s.dolls.filter(d=>d.energy>0);
  const rank=d=>Number(s.board[d.pos].tool!=='clean');
  const lines=active.sort((a,b)=>rank(a)-rank(b)).map(d=>{
    const from=d.pos,rested=d.rest,woven=d.thread===2,incensed=d.incense;
    const tool=s.board[from].tool,material=d.material;
    const cleaned=tool==='clean'&&!!cleaningTarget(s,from);
    const text=work(s,d);
    return {id:d.id,from,rested,woven,incensed,cleaned,crafted:tool==='craft'&&d.material<material,text};
  });
  const extra=A.afterTurn(s,lines);
  for(const p of anchors(s))rotate(s,p);
  s.events=lines.map(l=>{
    const d=s.dolls[l.id];
    return d.name+' · '+LOC[l.from]+' '+l.text+(d.pos===l.from?'':' → '+LOC[d.pos]);
  });
  s.events.push(...extra);
  s.log.push({turn:s.turn,positions,recipes,entries:s.events.slice(),faith:s.faith});
  if(!left(s))settle(s);
  return lines;
}
const G={N,LOC,TILES,TOOLS,ORDERS,freeIds,RECIPES,CAST,copy,area,neighbors,initial,available,order,anchors,count,plot,place,removePlot,movePlot,
  changePlate,deploy,recipe,accept,start,nextDay,follow,tick,left,efficiency,recoveryChance,cleaningTarget,isRest,retryFinal,forecast};
root.G=G;
if(typeof module!=='undefined')module.exports=G;
})(globalThis);
