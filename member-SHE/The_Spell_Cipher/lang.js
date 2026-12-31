/* 타렌어. 만든 순서: 소리 → 어휘 → 문법 → 문자 → 문장.
   소리: 자음 k n t l s v m g p, 모음 a e i o u, 음절 (C)V(n)
   문자: 한 글자 = 한 뜻 = 한 음절.
   규칙 1. 글자를 거꾸로 쓰면 뜻이 반대다 (소리는 앞에 u). 데이터에서는 ~ 로 적는다.
   규칙 2. 임자, 하는 일, 대상 차례로 쓴다: 사람 먹다 풀
   규칙 3. 부정(NO)은 부정할 말 앞에 온다. 마법(DO)은 마법에 걸린 것 앞에 온다. */
const SIGN={
 WATER:{s:'ka',d:'M20 24V54A30 30 0 0 0 80 54V24',o:[50,44]},
 PLANT:{s:'ne',d:'M50 96V20M50 66L18 34M50 66L82 34'},
 STONE:{s:'to',d:'M14 90H86L66 34H34Z'},
 HEAT:{s:'su',d:'M14 92H86M30 76L50 22L70 76'},
 LIGHT:{s:'len',d:'M18 52A32 32 0 0 1 82 52ZM50 52V96'},
 SLEEP:{s:'mu',d:'M12 32Q50 78 88 32M50 56V94M26 48L14 74M74 48L86 74'},
 SICK:{s:'gan',d:'M16 20L50 54L84 20M50 50V72',o:[50,90]},
 GO:{s:'pe',d:'M20 96V48A30 28 0 0 1 80 48V66M60 66H100'},
 PERSON:{s:'min',d:'M14 94Q50 34 86 94',r:[50,32]},
 HOUSE:{s:'ta',d:'M10 54L50 20L90 54M28 60V96M72 60V96'},
 DO:{s:'a',d:'M50 14V96M24 42H76M34 70H66'},
 GIVE:{s:'sa',d:'M10 34H56Q86 34 86 64V94',o:[36,68]},
 EAT:{s:'gom',d:'M84 28A36 36 0 1 0 84 86M84 28L52 57L84 86',o:[50,38]},
 NO:{s:'ke',d:'M16 28H84M26 94L74 50'}
};
/* 채점에 쓰는 비슷한 말. 한 글자짜리는 정확히 같을 때만 맞다. */
const MEAN={
 WATER:'물 액체 음료',PLANT:'풀 잎 식물 약초 허브 잎사귀 나뭇잎 풀잎',STONE:'돌 바위 돌멩이 광물 암석',
 HEAT:'불 열 뜨거 뜨겁 더위 덥 더운 더움 따뜻 온기 불꽃 불돌 불씨','~HEAT':'얼음 차갑 차가 추위 춥 추운 추움 냉 냉기 시원 식히',
 LIGHT:'빛 밝 해 태양 낮 환하 환한 밝다 밝은 햇빛','~LIGHT':'어둠 어둡 어두 밤 달 그늘 그림자 암흑 깜깜 캄캄',
 SLEEP:'잠 자다 졸리 졸음 졸린 수면 잔다 자는 잠들','~SLEEP':'깨다 깸 깨어 깨움 깨우 각성 못자 안자 잠안 불면 깬 기상 못잠',
 SICK:'병 아프 아픔 아픈 독 다친 다치','~SICK':'낫다 낫 나음 건강 치료 회복 안아프 안아픔 멀쩡 고치 고침 치유',
 GO:'가다 이동 떠나 떠남 걷 걷다 출발 나가 간다 감 외출 걸어 가는','~GO':'돌아 오다 귀환 복귀 되돌 온다 귀가 오는',
 PERSON:'사람 마법사 인간 주민 남 나 너 손님 환자 몸',HOUSE:'집 건물 방 고향',
 DO:'마법 주문 시전 마술 연성 걸다 마력 요술 저주 부리 외우 외다',GIVE:'주다 나눠 나누 선물 줘 달라 준다 건네 주기 주라 주는',EAT:'먹다 먹 먹는 먹어 삼키 삼킨 식사 입',NO:'아니 안 부정 거부 거절 싫다 싫어 x X 금지 말다 하지마 없다 마라 말라 말것 절대 노 않 못'
};
const KEYS=Object.keys(MEAN);
/* 글자마다 대표 뜻 하나 */
const CWORD={WATER:'물',PLANT:'풀',STONE:'돌',HEAT:'불','~HEAT':'얼음',LIGHT:'빛','~LIGHT':'어둠',SLEEP:'잠','~SLEEP':'깨움',SICK:'아픔','~SICK':'나음',GO:'간다','~GO':'돌아온다',PERSON:'사람',HOUSE:'집',DO:'마법',GIVE:'준다',EAT:'먹는다',NO:'안'};
function meansOk(key,note){const t=(note||'').replace(/[\s?!.~]/g,'');if(!t||/[\/,|]/.test(t))return false;
 return MEAN[key].split(' ').some(m=>m.length<2?t===m:t.includes(m))}
function glyph(word,h){const ss=word.split('-'),n=ss.length,wd=n*108-8;
 const body=ss.map((q,i)=>{const inv=q[0]==='~',g=SIGN[q.replace('~','')],dot=o=>o?`<rect x="${o[0]-9}" y="${o[1]-9}" width="18" height="18" fill="currentColor" stroke="none" transform="rotate(45 ${o})"/>`:'';
  return `<g transform="translate(${i*108} 0)${inv?' rotate(180 50 58)':''}"><path d="${g.d}"/>${g.r?`<circle cx="${g.r[0]}" cy="${g.r[1]}" r="15"/>`:''}${dot(g.o)}</g>`}).join('');
 return `<svg width="${wd/110*h}" height="${h}" viewBox="0 0 ${wd} 110" fill="none" stroke="currentColor" stroke-width="12.5" stroke-linejoin="miter"><path d="M-3 5H${wd+3}" stroke-width="9"/>${body}</svg>`}
const sound=word=>word.split('-').map(q=>q[0]==='~'?'u'+SIGN[q.slice(1)].s:SIGN[q].s).join('');

/* ---------- 재료 넷 ---------- */
const RAW=['water','leaf','stone','coal'],WORD={water:'WATER',leaf:'PLANT',stone:'STONE',coal:'HEAT'};

/* ---------- 마법진 셋: 갈래마다 하는 일이 다르다 ----------
   재료 넷에서 두 장을 고르면(같은 것 둘도 된다) 꼭 열 가지다. 마법진이 바뀌면 같은 두 장이 다른 것이 된다.
   verb  갈래의 글자. 물건은 무언가를 주고, 산 것은 무언가를 먹고, 약은 사람을 바꾼다
   t     마법진 둘레의 글. 뜻을 다 맞히면 열린다. thing 은 처음부터 열려 있다
   rec   재료 둘: [만든 것, 이름, 대상 글자, 하는 일]. 이름과 그림만으로는 하는 일을 알 수 없는 것이 많다. 하는 일은 책에만 적혀 있다 */
const CIRC={
 thing:{n:'물건',verb:'GIVE',pay:5,cart:2,t:'STONE NO GIVE . DO STONE GIVE',d:'무언가를 주는 물건이 나온다',
  i:'M50 10L88 38L72 88H28L12 38ZM12 38H88M50 10L34 38L50 88L66 38Z',
  rec:{'leaf+coal':['lamp','등불','LIGHT','빛을 준다'],'water+water':['ice','얼음','~HEAT','차가움을 준다'],'leaf+leaf':['pillow','풀베개','SLEEP','잠을 준다'],'coal+coal':['stove','화로','HEAT','뜨거움을 준다'],
   'water+stone':['knife','녹슨 칼','SICK','아픔을 준다'],'water+leaf':['band','붕대','~SICK','낫게 해 준다'],'stone+coal':['bell','종','~SLEEP','잠을 깨워 준다'],'stone+stone':['jar','밤 항아리','~LIGHT','어둠을 준다'],
   'water+coal':['boots','김 장화','GO','멀리 가게 해 준다'],'leaf+stone':['compass','길잡이','~GO','돌아오게 해 준다']}},
 beast:{n:'산 것',verb:'EAT',pay:8,cart:4,t:'STONE NO EAT . DO STONE EAT',d:'무언가를 먹는 산 것이 나온다',
  i:'M6 50Q50 4 94 50Q50 96 6 50ZM50 24L60 50L50 76L40 50Z',
  rec:{'water+water':['tent','촉수','LIGHT','빛을 먹는다'],'water+coal':['steam','김귀신','HEAT','뜨거움을 먹는다'],'water+leaf':['mandra','풀사람','SICK','아픔을 먹는다'],'leaf+coal':['moth','불나방','~LIGHT','어둠을 먹는다'],
   'leaf+leaf':['eyeplant','눈알풀','SLEEP','잠을 먹는다'],'stone+coal':['newt','불도롱뇽','~HEAT','차가움을 먹는다'],'water+stone':['clam','이빨조개','~GO','오는 것을 먹는다'],'leaf+stone':['turtle','이끼거북','GO','가는 것을 먹는다'],
   'stone+stone':['golem','돌사람','~SLEEP','깨어 있는 것을 먹는다'],'coal+coal':['flame','외눈불','~SICK','멀쩡한 것을 먹는다']}},
 body:{n:'몸',verb:'PERSON',pay:9,cart:4,t:'NO GIVE . NO EAT . DO PERSON ~SICK',d:'사람을 바꾸는 약이 나온다',
  i:'M50 8A14 14 0 1 0 50 36A14 14 0 1 0 50 8M50 36V64M20 46H80M50 64L28 94M50 64L72 94',
  rec:{'water+water':['psleep','푸른 약','SLEEP','사람이 잠든다'],'stone+coal':['pheat','붉은 약','HEAT','몸이 뜨거워진다'],'leaf+leaf':['pheal','분홍 약','~SICK','몸이 낫는다'],'water+stone':['pcold','하늘빛 약','~HEAT','몸이 식는다'],
   'water+coal':['plight','노란 약','LIGHT','몸이 빛난다'],'stone+stone':['pdark','검은 약','~LIGHT','몸이 어둠에 숨는다'],'water+leaf':['pgo','갈색 약','GO','발이 저절로 간다'],'coal+coal':['pwake','주황 약','~SLEEP','잠이 달아난다'],
   'leaf+stone':['psick','초록 약','SICK','몸이 아프다'],'leaf+coal':['pback','청록 약','~GO','사람이 돌아온다']}}
};
const CIDS=Object.keys(CIRC),CUSTOM='thing';
/* RECIPES: 책의 한 줄. ITEM: 만든 것 하나의 모든 것 */
const RECIPES=[],ITEM={},NAME={water:'물',leaf:'풀',stone:'돌',coal:'불'};
for(const c of CIDS)for(const [ab,[k,n,x,d]] of Object.entries(CIRC[c].rec)){const [a,b]=ab.split('+');ITEM[k]={c,x,d,key:CIRC[c].verb+':'+x,i:RECIPES.length};NAME[k]=n;RECIPES.push({c,a,b,k,x})}
const GOODS=Object.keys(ITEM),recOf=(c,a,b)=>RECIPES.findIndex(r=>r.c===c&&((r.a===a&&r.b===b)||(r.a===b&&r.b===a)));
const itemOf=key=>GOODS.find(k=>ITEM[k].key===key),recIds=c=>RECIPES.map((r,i)=>r.c===c?i:-1).filter(i=>i>=0);
const recipeText=r=>`${WORD[r.a]} ${WORD[r.b]} . ${CIRC[r.c].verb} ${r.x}`;

/* ---------- 책 열여덟 쪽 ----------
   그림 사전 둘, 마법진과 조합표 셋(한 쪽에 여덟 줄까지), 만드는 순서를 그림으로 그린 쪽 셋,
   저주의 주인이 바라는 셋은 왼쪽에 그림자, 오른쪽에 재료 이름 대신 수수께끼. 그리고 마지막 쪽 */
const FINAL=['GIVE:~LIGHT','EAT:SICK','PERSON:~GO'];
const RID={jar:[['NO EAT','NO SLEEP','NO GO']],mandra:[['GO','NO ~GO','NO SLEEP'],['EAT WATER','NO GO']],pback:[['EAT LIGHT','EAT WATER'],['EAT PLANT','GIVE LIGHT']]};
/* 순서 그림 쪽: 재료 하나는 그림자로, 하나(STEPG)는 글자로만 적혀 있다 */
const STEP_=['compass','newt','pgo'],STEPG={compass:'b',newt:'a',pgo:'b'};
const cp=c=>({circ:c,b:[{t:CIRC[c].t}]}),lp=c=>({list:c,b:recIds(c).filter(r=>!RID[RECIPES[r].k]&&!STEP_.includes(RECIPES[r].k)).map(r=>({r}))});
/* 재료를 이름으로 부르지 않고 하는 일로 말한다. 재료 순서는 조합의 순서와 같고, 하나뿐이면 같은 재료 둘이다 */
const eff_=k=>`${CIRC[ITEM[k].c].verb} ${ITEM[k].x}`,sp_=k=>({sil:k,b:[]}),rp_=k=>({rid:k,b:[{t:RID[k].flat().join(' . ')+' . '+eff_(k),r:ITEM[k].i}]}),
 tp_=k=>({step:k,b:[{t:`${WORD[RECIPES[ITEM[k].i][STEPG[k]]]} . ${ITEM[k].x}`,r:ITEM[k].i}]});
const BOOKS={curse:[
 {grid:[['pSun','HOUSE LIGHT'],['pMoon','HOUSE ~LIGHT'],['pSleep','PERSON SLEEP'],['pSick','PERSON SICK'],['pFire','PERSON HEAT'],['pGo','PERSON GO']]},
 {grid:[['pGive','PERSON GIVE WATER'],['pEat','PERSON EAT PLANT'],['pNoEat','PERSON NO EAT STONE'],['pDo','PERSON DO'],['pIce','HOUSE ~HEAT'],['pBack','PERSON ~GO']]},
 cp('thing'),lp('thing'),cp('beast'),lp('beast'),tp_('compass'),tp_('newt'),cp('body'),lp('body'),sp_('jar'),rp_('jar'),sp_('mandra'),rp_('mandra'),sp_('pback'),rp_('pback'),tp_('pgo'),
 {b:[{p:'pLast'},...FINAL.map(f=>({t:f.replace(':',' ')})),{hr:1},{t:'PERSON SICK . DO ~GO'},{hat:1,t:'PERSON ~GO . PERSON GO'}]}]};
/* lv 는 며칠째 밤인지(최대 4). 책장이 함께 늘어난다 */
const OPEN={curse:[0,4,8,12,18]};
/* 재료는 하룻밤에 넷 다 두 개씩. 그래서 연성은 네 번이고 초도 네 칸이다. 초를 사면 둘 다 함께 는다 */
const RAWN=2,CANDLES={curse:()=>RAW.length*RAWN/2};
const PAY=90;

/* ---------- 손님 ----------
   이름을 대지 않고 무엇이 필요한지만 말한다. 열쇠는 '하는 일:대상' 이다.
   also 는 같은 일을 다른 갈래로 푸는 답: 추운 가게에는 뜨거움을 주는 물건도, 차가움을 먹는 짐승도 된다 */
const ASK={
 'GIVE:LIGHT':{t:['밤길이 너무 캄캄해','빛나는 물건 하나 줘'],also:['EAT:~LIGHT']},
 'GIVE:~HEAT':{t:['생선이 자꾸 상해','늘 차가운 물건 없어?'],also:['EAT:HEAT']},
 'GIVE:SLEEP':{t:['손님방에 둘 거야. 눕자마자 잠들게','아이 머리맡에 둘 게 필요해'],also:['EAT:~SLEEP']},
 'GIVE:HEAT':{t:['가게가 하루 종일 추워','빵을 구울 뜨거운 게 필요해'],also:['EAT:~HEAT']},
 'GIVE:SICK':{t:['연극에서 악당이 들 거야. 닿으면 아픈 걸로','쥐가 닿으면 앓을 물건을 줘']},
 'GIVE:~SICK':{t:['손을 베었어. 감을 게 필요해','다친 말의 다리를 낫게 할 물건'],also:['EAT:SICK','PERSON:~SICK']},
 'GIVE:~SLEEP':{t:['아들이 늘 늦잠을 자','아침마다 온 마을을 깨워야 해'],also:['EAT:SLEEP']},
 'GIVE:~LIGHT':{t:['낮에도 별을 보고 싶어','대낮에 쓸 어둠이 필요해'],also:['EAT:LIGHT']},
 'GIVE:GO':{t:['편지를 옆 나라까지 날라야 해','먼 길을 떠나. 발에 신을 것']},
 'GIVE:~GO':{t:['산에만 가면 길을 잃어','꼭 집으로 돌아오게 해 줄 물건']},
 'EAT:LIGHT':{t:['우리 동굴에 빛이 새. 먹어 치울 놈이 필요해','햇빛을 삼키는 짐승을 찾아']},
 'EAT:HEAT':{t:['산불을 삼킬 짐승이 필요해','대장간 열기를 먹는 놈 없어?']},
 'EAT:SICK':{t:['마을에 돌림병이 돌아. 병을 먹는 게 있다며','앓는 소를 살릴 짐승을 줘']},
 'EAT:~LIGHT':{t:['어둠을 먹고 사는 벌레를 모아','광산이 새까매. 어둠을 삼킬 놈']},
 'EAT:SLEEP':{t:['보초들이 자꾸 졸아. 졸음을 먹을 놈','남의 잠을 먹는 풀이 있다던데']},
 'EAT:~HEAT':{t:['겨울을 먹어 줄 짐승 없나','얼어붙은 항구를 녹일 놈이 필요해']},
 'EAT:~GO':{t:['문 앞에 오는 빚쟁이를 삼킬 놈','우리 집에 오는 도둑을 먹을 것']},
 'EAT:GO':{t:['자꾸 달아나는 닭의 걸음을 먹을 놈','떠나려는 배를 붙잡을 짐승']},
 'EAT:~SLEEP':{t:['밤새 깨어 있는 부엉이를 재울 놈','잠 못 드는 왕의 눈을 먹을 것']},
 'EAT:~SICK':{t:['멀쩡한 이를 앓게 할 짐승. 묻지 마','건강을 먹는 불이 있다지']},
 'PERSON:SLEEP':{t:['사흘째 못 잤어','마시고 푹 자고 싶어'],also:['GIVE:SLEEP']},
 'PERSON:HEAT':{t:['뼛속까지 추워','눈밭에서 버틸 몸이 필요해'],also:['GIVE:HEAT']},
 'PERSON:~SICK':{t:['온몸이 쑤셔','나 좀 낫게 해 줘'],also:['EAT:SICK','GIVE:~SICK']},
 'PERSON:~HEAT':{t:['열이 펄펄 끓어','몸이 너무 뜨거워'],also:['EAT:HEAT']},
 'PERSON:LIGHT':{t:['무대에서 내가 빛났으면 좋겠어','온몸이 반짝이고 싶어']},
 'PERSON:~LIGHT':{t:['아무도 날 못 봤으면 해','밤처럼 까매지고 싶어']},
 'PERSON:GO':{t:['발이 안 떨어져','하루에 백 리를 걸어야 해'],also:['GIVE:GO']},
 'PERSON:~SLEEP':{t:['오늘 밤엔 졸면 안 돼','사흘을 깨어 있어야 해'],also:['GIVE:~SLEEP','EAT:SLEEP']},
 'PERSON:SICK':{t:['꾀병이 필요해. 진짜처럼','내일 하루 앓아눕고 싶어']},
 'PERSON:~GO':{t:['떠난 남편이 돌아왔으면','집 나간 아이를 부르는 약'],also:['GIVE:~GO']}};
/* 첫 이틀의 손님. 그 뒤로는 열린 마법진에서 고른다 */
const PLAN2=[['GIVE:LIGHT'],['GIVE:~HEAT','GIVE:SLEEP','EAT:~HEAT']];
const SAYBOSS=['','때가 됐다. 셋을 내놓아라',''];

/* ---------- 결말 셋 ---------- */
/* 모자. 저주로 책에 갇힌 옛 독자다. 다음 사람이 대신 갇혀야 나갈 수 있어서, 도와주면서도 가끔 속내가 샌다.
   남은 숫자가 7~6, 5~4, 3 이하일 때 하는 말. 마지막 쪽의 모자 그림 옆 글(사람이 오면 사람이 간다)을 읽으면 까닭을 알 수 있다 */
const SLY=[['전에 온 사람들은 다들 금방 조용해졌어.','이 모자, 너한테도 잘 맞을 것 같은데.','잘 읽네. 너라면 되겠어.'],
 ['이 책에는 늘 한 사람 자리가 있어.','숫자가 줄면 내 몸이 가벼워져. 신기하지?','서두르지 마. 난 오래 기다려 봤거든.','요즘 발끝이 간지러워. 모자인데.'],
 ['밖은 지금 무슨 계절이야? 옷이 필요해서.','다 못 읽어도 괜찮아. 책 속도 살 만해.','네 가게는 내가 잘 봐 줄게. 만약에 말이야.','마지막 쪽은 굳이 안 읽어도 되는데.']];
const SLYBACK=['아니야, 혼잣말.','응? 아무 말도 안 했어.','자, 다시 읽어 보자!'];
const HATEND={free:['worry','…잘됐네. 난 다음 사람을 기다릴게.'],pay:['sly','일곱 밤 더? 좋아. 기다리는 건 잘해.'],dead:['happy','고마워. 이제 네가 모자야.']};
const ENDS={curse:['free','pay','dead']};
const ENDTEXT={free:'저주가 제 집으로 돌아가고, 팔의 숫자가 사라졌다',pay:'동전을 주고 숫자를 7로 되돌렸다. 저주는 남았다',dead:'숫자가 0이 되었다'};
