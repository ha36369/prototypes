/* 타렌어. 만든 순서: 소리 → 어휘 → 문법 → 문자 → 문장.
   소리: 자음 k n t l s v m g p, 모음 a e i o u, 음절 (C)V(n)
   문자: 한 글자 = 한 뜻 = 한 음절. 한 낱말 안의 글자는 윗줄로 이어 쓴다.
   규칙 1. 글자를 거꾸로 쓰면 뜻이 반대다 (소리는 앞에 u). 데이터에서는 ~ 로 적는다.
   규칙 2. 꾸미는 글자는 뒤에 붙는다: 풀-빛 = 해꽃, 물-잠 = 잠드는 물약
   규칙 3. 겹쳐 쓰면 둘, 또는 아주: 풀-풀 = 풀 둘, 열-열 = 몹시 뜨겁다
   규칙 4. 하다(DO)가 앞에 붙으면 마법이다. 마법이 문장 맨 앞에 온다.
   규칙 5. 부정(NO)은 부정할 말 앞에 온다. */
const SIGN={
 WATER:{s:'ka',d:'M20 24V54A30 30 0 0 0 80 54V24',o:[50,44]},
 PLANT:{s:'ne',d:'M50 96V20M50 66L18 34M50 66L82 34'},
 STONE:{s:'to',d:'M14 90H86L66 34H34Z'},
 LIGHT:{s:'len',d:'M18 52A32 32 0 0 1 82 52ZM50 52V96'},
 HEAT:{s:'su',d:'M14 92H86M30 76L50 22L70 76'},
 WIND:{s:'vo',d:'M12 88H58A24 24 0 1 0 34 62'},
 SLEEP:{s:'mu',d:'M12 32Q50 78 88 32M50 56V94M26 48L14 74M74 48L86 74'},
 SICK:{s:'gan',d:'M16 20L50 54L84 20M50 50V72',o:[50,90]},
 GO:{s:'pe',d:'M20 96V48A30 28 0 0 1 80 48V66M60 66H100'},
 PERSON:{s:'min',d:'M14 94Q50 34 86 94',r:[50,32]},
 ME:{s:'i',d:'M50 48V96M30 94H70',r:[50,32]},
 HOUSE:{s:'ta',d:'M10 54L50 20L90 54M28 60V96M72 60V96'},
 DO:{s:'a',d:'M50 14V96M24 42H76M34 70H66'},
 BECOME:{s:'ti',d:'M10 56H90',o:[50,30],o2:[50,82]},
 GIVE:{s:'sa',d:'M10 34H56Q86 34 86 64V94',o:[36,68]},
 NO:{s:'ke',d:'M16 28H84M26 94L74 50'}
};
/* 채점에 쓰는 비슷한 말. 한 글자짜리는 정확히 같을 때만 맞다. */
const MEAN={
 WATER:'물 약 물약 액체 음료 병',PLANT:'풀 잎 식물 약초 허브 잎사귀 나뭇잎 풀잎',STONE:'돌 바위 돌멩이 광물 암석',
 LIGHT:'빛 밝 해 태양 낮 환하 환한 밝다 밝은 햇빛','~LIGHT':'어둠 어둡 어두 밤 달 그늘 그림자 암흑 깜깜 캄캄',
 HEAT:'불 열 뜨거 뜨겁 더위 덥 덥다 더운 더움 따뜻 온기 데우 불꽃','~HEAT':'얼음 차갑 차가 추위 춥 춥다 추운 냉 냉기 시원 식히',
 WIND:'바람 공기 날다 뜨다 하늘 비행 날아 날기','~WIND':'멈춤 멈추 고요 정지 잔잔 무풍 가만',
 SLEEP:'잠 자다 졸리 졸음 졸린 수면 잔다 자는 잠들','~SLEEP':'깨다 깸 깨어 각성 못자 안자 잠안 불면 깬 기상 못잠',
 SICK:'병 아프 아픔 아픈 고장 부서 깨진 망가 독 다친 다치','~SICK':'낫다 낫 나음 건강 치료 회복 안아프 안아픔 멀쩡 고치 고침 치유',
 GO:'가다 이동 떠나 떠남 걷 걷다 출발 나가 간다 감 외출 걸어','~GO':'돌아 오다 귀환 복귀 되돌 온다 귀가',
 PERSON:'사람 인간 주민 남 너 손님 환자 그',ME:'나 저 내 나는 저는 내가 제가',HOUSE:'집 건물 방 고향',
 DO:'마법 하다 주문 쓰다 걸다 해라 시전 마술 하기',BECOME:'되다 된다 만들 결과 이다 그러면 = -> → 됨 되면 완성',
 GIVE:'주다 줘 달라 주세요 준다 건네 주기 주라 먹이',NO:'아니 안 금지 말다 하지마 없다 마라 싫 말라 말것 절대 노 않'
};
const KEYS=Object.keys(MEAN);
function meansOk(key,note){const t=(note||'').replace(/[\s?!.~]/g,'');if(!t||/[\/,|]/.test(t))return false;
 return MEAN[key].split(' ').some(m=>m.length<2?t===m:t.includes(m))}
function glyph(word,h){const ss=word.split('-'),n=ss.length,wd=n*108-8;
 const body=ss.map((q,i)=>{const inv=q[0]==='~',g=SIGN[q.replace('~','')],dot=o=>o?`<rect x="${o[0]-9}" y="${o[1]-9}" width="18" height="18" fill="currentColor" stroke="none" transform="rotate(45 ${o})"/>`:'';
  return `<g transform="translate(${i*108} 0)${inv?' rotate(180 50 58)':''}"><path d="${g.d}"/>${g.r?`<circle cx="${g.r[0]}" cy="${g.r[1]}" r="15"/>`:''}${dot(g.o)}${dot(g.o2)}</g>`}).join('');
 return `<svg width="${wd/110*h}" height="${h}" viewBox="0 0 ${wd} 110" fill="none" stroke="currentColor" stroke-width="12.5" stroke-linejoin="miter"><path d="M-3 5H${wd+3}" stroke-width="9"/>${body}</svg>`}
const sound=word=>word.split('-').map(q=>q[0]==='~'?'u'+SIGN[q.slice(1)].s:SIGN[q].s).join('');

/* 재료와 물약 이름 */
const WORD={water:'WATER',leaf:'PLANT',sunf:'PLANT-LIGHT',mush:'PLANT-~LIGHT',dand:'PLANT-WIND',stone:'STONE',coal:'STONE-HEAT',
 pheat:'WATER-HEAT',pcold:'WATER-~HEAT',plight:'WATER-LIGHT',psleep:'WATER-SLEEP',pwake:'WATER-~SLEEP',pheal:'WATER-~SICK',pfly:'WATER-WIND',psick:'WATER-SICK',
 gob:'DO-GO-SICK',go:'DO-GO',curse:'DO-SICK',lcurse:'DO-SICK'};
const CARDWORD=k=>/^(gob|go|curse|lcurse)$/.test(k)?null:WORD[k];
/* 조합: [마법, 재료, 결과] */
const RECIPES=[
 ['HEAT',['water','leaf'],'pheat'],['~HEAT',['water','leaf'],'pcold'],
 ['LIGHT',['water','sunf'],'plight'],['~LIGHT',['water','mush','stone'],'psleep'],
 ['WIND',['water','dand'],'pfly'],['HEAT',['water','sunf','coal'],'pwake'],
 ['~WIND',['water','leaf','leaf','sunf'],'pheal'],['HEAT',['water','mush','mush'],'psick'],
 ['~HEAT',['gob','pheal','plight','pfly'],'go'],
 ['LIGHT',['curse','pheal','plight','psleep'],'lcurse']];
function recipeText(r){const [sp,ing,out]=r,ws=[];for(const k of [...new Set(ing)]){const w=WORD[k];ws.push(ing.filter(x=>x===k).length>1?w+'-'+w:w)}
 return ['DO-'+sp,...ws,'BECOME',WORD[out]].join(' ')}
/* 책 여덟 쪽. r = 조합 번호, p = 판화, t = 문장('.' 은 끊는 표시). 앞 다섯 쪽은 두 이야기가 같이 쓴다 */
const COMMON=[
 {grid:[['pSun','HOUSE LIGHT'],['pMoon','HOUSE ~LIGHT'],['pSleep','PERSON SLEEP'],['pSick','PERSON SICK'],['pGo','PERSON GO'],['pFire','PERSON HEAT']]},
 {b:[{p:'rHeat'},{r:0},{hr:1},{r:1}]},
 {b:[{p:'pLamp'},{r:2},{hr:1},{r:3}]},
 {b:[{p:'pFly'},{r:4},{hr:1},{r:5}]},
 {b:[{p:'pBad'},{r:7},{t:'NO GIVE PERSON WATER-SICK'},{hr:1},{r:6}]}];
const BOOKS={
 lost:[...COMMON,
  {b:[{p:'pCare'},{t:'PERSON HEAT . GIVE WATER-~HEAT'},{hr:1},{t:'PERSON SICK . GIVE WATER-~SICK'},{hr:1},{t:'PERSON ~SLEEP . GIVE WATER-SLEEP'}]},
  {b:[{p:'pCrack'},{t:'DO-GO-SICK . NO GO'},{hr:1},{r:8}]},
  {b:[{p:'pDoor'},{t:'NO DO-GO PERSON'},{hr:1},{t:'DO-~GO PERSON BECOME PERSON HOUSE'}]}],
 curse:[...COMMON,
  {b:[{p:'pCare'},{t:'PERSON HEAT . GIVE WATER-~HEAT'},{hr:1},{t:'GIVE PERSON WATER-SLEEP . DO-~WIND PERSON BECOME PERSON SLEEP-SLEEP'}]},
  {b:[{p:'pCurse'},{t:'DO-SICK PERSON BECOME PERSON SICK-SICK'},{hr:1},{r:9}]},
  {b:[{p:'pHands'},{t:'GIVE PERSON DO-SICK . ME ~SICK'},{hr:1},{t:'DO-~SICK ME . ME ~SICK'},{hr:1},{t:'DO-~SICK PERSON BECOME PERSON-PERSON ~SICK'}]}]};
/* 손님: 원하는 물약, 말, 증상 */
const ASK={cold:['pheat','ME ~HEAT'],hot:['pcold','ME HEAT-HEAT'],dark:['plight','HOUSE ~LIGHT'],awake:['psleep','ME ~SLEEP'],sleepy:['pwake','ME SLEEP-SLEEP'],sick:['pheal','ME SICK'],up:['pfly','ME GO WIND']};
/* 물약을 이름으로 거절하는 말. 글자 모양만 맞춰 보면 틀린다. */
const TRAP={cold:'NO GIVE WATER-~HEAT . ME ~HEAT',hot:'NO GIVE WATER-HEAT . ME HEAT',dark:'NO GIVE WATER-SLEEP . HOUSE ~LIGHT',awake:'NO GIVE WATER-~SLEEP . ME ~SLEEP',sleepy:'NO GIVE WATER-SLEEP . ME SLEEP',sick:'NO GIVE WATER-SICK . ME SICK',up:'ME NO SICK . ME GO WIND'};
const PLAN=[[['ask','pheat'],'cold','hot'],['dark','awake','hot'],['up','sleepy','cold'],['sick','!hot','dark'],['!awake','sick','up']];
const PRICE={pheat:3,pcold:3,plight:4,psleep:5,pwake:5,pfly:4,pheal:6};
/* 저주 이야기의 넷째 날부터, 아픈 손님은 같은 저주로 죽은 사람임을 말한다 */
const CURSED_SAY='DO-SICK . ME SICK';
const CANDLES={lost:()=>8,curse:d=>[8,8,8,7,7,6,6][d-1]||6};
/* 결말. cure 와 free 의 차이(나만 / 모두)는 책 8쪽을 읽어야 안다 */
const ENDS={lost:['home','far'],curse:['free','cure','pass','sleep','poison','twice','dead']};
const ENDTEXT={home:'집이다',far:'더 멀리 와 버렸다. 사흘을 걸어 돌아갔다',free:'책에 갇힌 사람들이 모두 풀려났다. 나도',cure:'저주는 풀렸다. 책은 다음 주인을 기다린다',pass:'나는 살았다. 그는 이레 남았다',sleep:'누군가 이 책을 읽을 때까지 잠든다',poison:'주지 말라고 적혀 있었다',twice:'저주를 한 번 더 걸었다',dead:'이레가 지났다'};
