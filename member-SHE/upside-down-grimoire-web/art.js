/* 판화 그림. 색판을 먼저 찍고(살짝 어긋남) 먹판을 얹는다. K 먹, P 종이. 출시 그림은 아티스트가 새로 그린다. */
const K='#17211f',P='#edf1ec',R='#d23427',B='#2468a8',Y='#efbf2b',PK='#eda3a6',G='#3c8c50',SK='#7fb7c9';
const f=(c,d,x='')=>`<path fill="${c}" d="${d}" ${x}/>`,l=(c,w,d)=>`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`,
 ci=(c,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,off=(s,x=3,y=2)=>`<g transform="translate(${x} ${y})">${s}</g>`;
/* 그림은 색 이름만 정해 두고, 찍을 때 그림체에 맞는 잉크로 바꾼다 */
let STYLE='match';
const STYLES=['match','ink','pixel','folk'],STYLENAME={match:'성냥갑 라벨',ink:'펜화',pixel:'픽셀 던전',folk:'종이 오리기'};
const O='#e77f2d',GR='#93a6ad',BR='#8a5a3c',TN='#d9b88a',W1='#5b9fd0';
const INKMAP={[K]:'hK',[R]:'hR',[B]:'hB',[Y]:'hY',[PK]:'hP',[G]:'hG',[SK]:'hS',[O]:'hY',[GR]:'hS',[BR]:'hG',[TN]:'hP',[W1]:'hS','#24643a':'hB','#8f2119':'hG','#8fae5a':'hG','#8fbdd0':'hS','#fff3a8':'hP','#5a6a68':'hB'};
const FOLKMAP={[K]:'url(#fK)',[P]:'#0b0d0c',[R]:'#cf2a3d',[B]:'#2f5145',[Y]:'url(#fY)',[PK]:'url(#fP)',[G]:'url(#fG)',[SK]:'url(#fS)',[O]:'url(#fP)',[GR]:'url(#fG)',[BR]:'#2b443b',[TN]:'url(#fP)',[W1]:'url(#fS)','#24643a':'#2b443b','#8f2119':'#1f352e','#8fae5a':'url(#fY)','#8fbdd0':'url(#fS)','#fff3a8':'#2b443b','#5a6a68':'#0b0d0c'};
const PXMAP={[K]:'#10121e',[P]:'#e8e8e0',[R]:'#c8402c',[B]:'#3858a8',[Y]:'#e0b040',[PK]:'#d89888',[G]:'#488850',[SK]:'#78a8b8'};
const HEX=/#[0-9a-f]{6}/g;
function paint(s,sceneArt){
 if(STYLE==='ink')return s.replace(/fill="(#[0-9a-f]{6})"/g,(m,c)=>c===P?`fill="#e6d9c3" stroke="#1a1612" stroke-width="1.6"`:`fill="url(#${INKMAP[c]||'hP'})" stroke="#1a1612" stroke-width="${sceneArt?3:1.8}"`).replace(/stroke="(#[0-9a-f]{6})"/g,(m,c)=>`stroke="${c===P||c===Y||c===SK?'#e6d9c3':'#1a1612'}"`);
 if(STYLE==='folk')return s.replace(HEX,c=>sceneArt&&c===R?'#0b0d0c':FOLKMAP[c]||c);
 if(STYLE==='pixel')return s.replace(HEX,c=>PXMAP[c]||c);
 return s}
const FILT={match:'filter="url(#cut)"',ink:'filter="url(#pen)"',folk:'filter="url(#cray)"',pixel:''};
const svg=(s,vb='0 0 100 100',x='',sc)=>`<svg data-a viewBox="${vb}" ${x}><g ${FILT[STYLE]}>${paint(s,sc)}</g></svg>`;
const rays=(c,x,y,r1,r2,n,w)=>Array.from({length:n},(_,i)=>{const a=i*6.2832/n;return l(c,w,`M${x+Math.cos(a)*r1} ${y+Math.sin(a)*r1}L${x+Math.cos(a)*r2} ${y+Math.sin(a)*r2}`)}).join('');
const bottle=c=>off(f(c,'M22 58Q20 50 38 40V24H62V40Q80 50 78 58V90H22Z'))+f(K,'M33 4H67V20H62V37Q84 48 84 62V96H16V62Q16 48 38 37V20H33ZM45 20V42Q24 52 24 62V88H76V62Q76 52 55 42V20Z','fill-rule="evenodd"')+l(K,4,'M26 60H74')+l(P,5,'M33 68V80');
const PC={pheat:R,pcold:SK,plight:Y,psleep:B,pwake:'#e77f2d',pheal:PK,pfly:P,psick:G};
const ART={
 water:bottle('#5b9fd0'),
 leaf:off(f(G,'M50 94C8 72 14 24 50 6C86 24 92 72 50 94Z'))+f(K,'M50 98C0 72 10 20 50 2V98Z')+l(P,3.5,'M50 82L24 62M50 64L20 42M50 46L28 28')+l(K,3.5,'M50 82L76 62M50 64L80 42M50 46L72 28'),
 sunf:off(rays(Y,50,38,14,36,12,11))+rays(K,50,38,16,33,12,3)+ci(K,50,38,15)+l(P,2.5,'M42 32L58 44M42 44L58 32')+l(K,7,'M50 60V98')+f(G,'M50 90Q24 90 20 68Q46 68 50 90Z')+l(K,3,'M50 90Q36 78 22 70'),
 mush:f(K,'M4 54Q8 6 50 6Q92 6 96 54ZM38 58H62L68 96H32Z')+f(R,'M14 50Q18 14 52 13Q86 14 92 50Z')+ci(P,34,30,7)+ci(P,60,24,5)+ci(P,70,42,7)+ci(P,46,44,4)+l(P,3,'M46 64V90M54 64V90'),
 dand:rays(K,50,36,8,30,18,2.5)+Array.from({length:18},(_,i)=>{const a=i*.349;return ci(i%2?K:SK,50+Math.cos(a)*32,36+Math.sin(a)*32,4)}).join('')+ci(K,50,36,8)+l(K,5,'M50 44Q48 74 54 98')+rays(K,86,82,2,9,7,2),
 stone:off(f('#93a6ad','M8 84L20 42L52 22L84 40L92 84Z'))+f(K,'M4 90L16 40L52 16L88 38L98 90ZM14 82L48 82L40 50L22 46ZM56 82H86L80 46L52 50Z','fill-rule="evenodd"')+l(P,3,'M30 38L50 28L68 36'),
 coal:f(K,'M6 90L12 48L38 24L70 28L94 56L92 90Z')+f(R,'M30 78L40 52L50 66L58 40L72 78Z')+f(Y,'M42 78L48 66L54 78Z')+l(P,3,'M20 54L36 38M72 38L84 54'),
 ash:f('#93a6ad','M10 88Q30 50 50 62Q74 50 90 88Z')+l(K,4,'M10 88Q30 50 50 62Q74 50 90 88Z'),
 me:off(f(Y,'M18 98Q20 66 50 66Q80 66 82 98Z')+ci(PK,50,38,24))+f(K,'M14 98Q16 62 50 62Q84 62 86 98H76Q74 74 50 74Q26 74 24 98Z')+f(K,'M24 38Q18 6 48 10Q82 4 77 38Q66 22 50 24Q34 22 24 38Z')+ci(K,39,40,10)+ci(K,61,40,10)+ci(P,39,40,6)+ci(P,61,40,6)+ci(K,40,41,2.5)+ci(K,60,41,2.5)+l(K,4,'M46 40H54M44 55H56'),
 coin:ci(K,50,50,46)+ci(Y,50,50,36)+f(K,'M50 26L68 50L50 74L32 50Z')+f(Y,'M50 40L58 50L50 60L42 50Z'),
};
for(const k in PC)ART[k]=bottle(PC[k]);
/* 마법: 앞면과 뒤집은 면 */
const SP={
 HEAT:f(R,'M50 4Q84 40 80 64Q76 94 50 94Q24 94 20 64Q20 48 36 34Q38 48 46 50Q36 24 50 4Z')+f(Y,'M50 52Q66 68 62 80Q58 90 50 90Q42 90 38 80Q36 68 50 52Z'),
 '~HEAT':f(SK,'M14 8H86L76 40L70 24L60 78L52 34L42 96L34 34L26 60Z')+l(P,3,'M22 14H78M56 30L60 58M40 40L42 74'),
 LIGHT:ci(Y,50,50,22)+rays(Y,50,50,28,46,12,7),
 '~LIGHT':f(B,'M50 6A44 44 0 1 0 94 50A34 34 0 0 1 50 6Z')+ci(P,72,22,3)+ci(P,86,34,2.5)+ci(P,64,38,2.5),
 WIND:l(P,8,'M6 36H60A15 15 0 1 0 46 20M6 54H78A14 14 0 1 1 66 70M6 72H42A11 11 0 1 1 32 86'),
 '~WIND':l(P,8,'M12 30H88M12 50H88M12 70H88')+ci(R,50,50,17),
 GO:l(P,9,'M22 92V46A28 28 0 0 1 78 46V92')+f(R,'M50 30L70 56H58V92H42V56H30Z'),
 '~GO':l(P,9,'M22 8V54A28 28 0 0 0 78 54V8')+f(G,'M50 88L70 60H58V26H42V60H30Z'),
};
const thorn=(c,n=9)=>Array.from({length:n},(_,i)=>{const a=i*6.2832/n,b=a+.35;return f(c,`M${50+Math.cos(a)*34} ${50+Math.sin(a)*34}L${50+Math.cos(b)*50} ${50+Math.sin(b)*50}L${50+Math.cos(a+.5)*34} ${50+Math.sin(a+.5)*34}Z`)}).join('')+`<circle cx="50" cy="50" r="32" fill="none" stroke="${c}" stroke-width="7"/>`;
SP.CURSE=thorn(P)+f(R,'M22 50Q50 24 78 50Q50 76 22 50Z')+ci(K,50,50,11);
SP['~CURSE']=l(P,7,'M26 72A32 32 0 1 1 74 72')+l(G,8,'M50 96V44')+f(G,'M50 62Q22 62 18 36Q46 36 50 62ZM50 54Q56 28 82 26Q82 52 50 54Z')+ci(Y,50,34,8);
ART.curse=SP.CURSE+l(Y,7,'M-4 22L104 78M-4 78L104 22');
/* 저주가 하루에 한 칸씩 얼굴로 올라온다 */
function mePic(day,mood){const n=Math.max(0,Math.min(7,day)),v=['M30 98L34 84L28 76','M70 98L64 84L72 74','M28 76L36 66L30 58','M72 74L66 62L74 54','M30 58L38 54L34 46','M74 54L64 50L68 30','M34 46L42 30L36 24M50 62L54 52L48 46'];
 return ART.me+(n?v.slice(0,n).map(d=>l(K,5,d)+l(R,2,d)).join(''):'')+(mood==='psleep'?f(PK,'M30 34H72V47H30Z')+l(K,4,'M32 41Q39 46 46 41M54 41Q61 46 68 41'):mood?`<g transform="translate(64 2) scale(.34)">${EFF[mood]}</g>`:'')}
ART.gob=`<g opacity=".95">${SP.GO}</g>`+f(K,'M0 48L24 40L36 56L56 34L70 54L100 36V54L72 74L56 54L36 76L22 58L0 66Z')+l(Y,4,'M2 57L23 49L36 66L56 44L71 64L98 45');
const SPN={CURSE:'저주','~CURSE':'해주',HEAT:'불','~HEAT':'얼음',LIGHT:'빛','~LIGHT':'어둠',WIND:'바람','~WIND':'멈춤',GO:'이동','~GO':'귀환'};
/* 물약 효과 표식 */
const EFF={pheat:SP.HEAT,pcold:SP['~HEAT'],plight:SP.LIGHT,psleep:f(B,'M50 6A44 44 0 1 0 94 50A34 34 0 0 1 50 6Z')+l(K,8,'M56 58H90L58 94H92'),pwake:f(K,'M4 50Q50 0 96 50Q50 100 4 50Z')+ci(P,50,50,26)+ci(K,50,50,13),pheal:f(R,'M36 8H64V36H92V64H64V92H36V64H8V36H36Z'),pfly:l(K,9,'M50 94V14M18 46L50 10L82 46'),psick:f(G,'M50 6Q90 6 90 46Q90 66 74 72V92H26V72Q10 66 10 46Q10 6 50 6Z')+ci(K,34,46,11)+ci(K,66,46,11)};

/* 주민. mood 에 따라 눈과 덧그림이 바뀐다 */
const FOLK=[
 {fur:'#e77f2d',coat:B,ear:c=>f(c,'M22 50L24 6L56 28Z')+f(c,'M108 50L106 6L74 28Z'),muz:f(P,'M30 58Q46 60 65 76Q84 60 100 58Q96 90 65 92Q34 90 30 58Z')+f(K,'M57 70H73L65 80Z')},
 {fur:'#8a5a3c',coat:R,ear:c=>ci(c,32,24,15)+ci(c,98,24,15),muz:ci(P,65,72,16)+f(K,'M56 64H74L65 74Z')+l(K,3,'M65 74V82')},
 {fur:P,coat:G,ear:c=>f(c,'M58 18Q56 0 70 4Q62 8 72 18Z'),muz:f('#e77f2d','M40 62Q65 50 90 62Q84 82 65 82Q46 82 40 62Z')+l(K,3.5,'M40 64Q65 74 90 64')},
 {fur:'#93a6ad',coat:PK,ear:c=>f(c,'M26 44L22 8L54 24Z')+f(c,'M104 44L108 8L76 24Z'),muz:f(R,'M59 64H71L65 71Z')+l(K,3,'M65 71V77M18 62L42 66M18 74L42 72M112 62L88 66M112 74L88 72')},
 {fur:PK,coat:Y,ear:c=>f(c,'M40 34Q28 -16 46 -14Q60 -8 58 28Z')+f(c,'M90 34Q102 -16 84 -14Q70 -8 72 28Z'),muz:f(K,'M59 64H71L65 71Z')+f(P,'M59 76H71V86H59Z')+l(K,2.5,'M65 76V86M59 76H71V86H59Z')},
 {fur:'#d9b88a',coat:SK,ear:c=>f(K,'M16 64L6 46L20 44L14 24L32 30L34 8L50 20L65 2L80 20L96 8L98 30L116 24L110 44L124 46L114 64Z'),muz:ci(K,65,70,7)},
];
const folk=(i,mood,x='')=>svg(folkRaw(i,mood),'0 0 130 130',x);
function folkRaw(i,mood){const a=FOLK[i%FOLK.length],hot=mood==='hot'||mood==='pheat',cold=mood==='cold'||mood==='pcold',ill=mood==='psick';
 const fur=ill?'#8fae5a':cold?'#8fbdd0':a.fur;
 const eye={awake:()=>ci(K,45,50,13)+ci(K,85,50,13)+ci(P,45,50,9)+ci(P,85,50,9)+ci(K,45,50,3)+ci(K,85,50,3)+l(K,3,'M34 68Q45 74 56 68M74 68Q85 74 96 68'),
  sleepy:()=>f(K,'M34 50H56A11 11 0 0 1 34 50ZM74 50H96A11 11 0 0 1 74 50Z')+l(K,4,'M30 50H60M70 50H100'),
  psleep:()=>l(K,4.5,'M34 50Q45 60 56 50M74 50Q85 60 96 50'),happy:()=>l(K,5,'M34 54Q45 38 56 54M74 54Q85 38 96 54'),
  sick:()=>l(K,5,'M36 44L52 56M52 44L36 56')+ci(K,85,50,6),psick:()=>l(K,5,'M36 42L54 58M54 42L36 58M76 42L94 58M94 42L76 58'),
  up:()=>ci(K,45,50,10)+ci(K,85,50,10)+ci(P,45,44,4.5)+ci(P,85,44,4.5),pwake:()=>eye.awake()}[mood]||(()=>ci(K,45,50,6.5)+ci(K,85,50,6.5)+ci(P,47,48,2)+ci(P,87,48,2));
 const eyeF=mood==='awake'||mood==='pwake'?()=>ci(K,45,50,13)+ci(K,85,50,13)+ci(P,45,50,9)+ci(P,85,50,9)+ci(K,45,50,3)+ci(K,85,50,3)+(mood==='awake'?l(K,3,'M34 68Q45 74 56 68M74 68Q85 74 96 68'):''):eye;
 const more={hot:ci(R,34,68,9)+ci(R,96,68,9)+l(R,5,'M44 12Q36 2 44 -8M66 8Q58 -2 66 -14M88 12Q80 2 88 -8'),cold:l(B,5,'M2 50L10 58L2 66L10 74M128 50L120 58L128 66L120 74'),
  sick:f(P,'M20 20L108 34L106 46L18 32Z')+l(K,3,'M20 20L108 34M18 32L106 46')+f(R,'M60 22H70V44H60Z'),dark:off(f(K,'M100 88H122V120H100ZM104 78H118V88H104Z'),0,0)+f('#5a6a68','M104 94H118V114H104Z'),
  sleepy:l(K,4,'M112 10H126L112 24H126M100 -8H110L100 2H110'),up:l(K,5,'M118 60V10M106 24L118 8L130 24'),
  pheat:off(`<g transform="translate(40 -34) scale(.5)">${SP.HEAT}</g>`,0,0),pcold:`<g transform="translate(20 60) scale(.9 .4)">${SP['~HEAT']}</g>`,psleep:l(B,6,'M108 6H126L108 26H126'),pwake:rays(R,65,50,62,74,14,5),plight:'',pheal:ci(PK,34,68,8)+ci(PK,96,68,8),pfly:l(K,5,'M20 132V108M65 140V116M110 132V108')}[mood]||'';
 const glow=mood==='plight'?ci('#fff3a8',65,60,72)+rays(P,65,60,74,86,16,6):'';
 return glow+off(f(a.coat,'M10 132Q14 90 65 90Q116 90 120 132Z'))+f(K,'M6 134Q8 86 65 86Q122 86 124 134H114Q112 96 65 96Q18 96 16 134Z')+f(P,'M58 98H72V134H58Z')+ci(K,65,106,3.5)+ci(K,65,120,3.5)
  +off(a.ear(fur),2,1)+ci(K,65,54,43)+off(ci(fur,64,53,38.5),1,1)+a.muz+eyeF()+more}

/* 책 판화 (흑백 + 한 색) */
const hs=(x,y,s,win)=>`<g transform="translate(${x} ${y}) scale(${s})">${f(K,'M0 40L50 0L100 40H88V96H12V40ZM70 4H82V24H70Z')}${f(win,'M24 50H44V70H24ZM56 50H76V70H56Z')}${f(P,'M42 76H58V96H42Z')}</g>`;
const man=(x,y,s,leg='M-4 60L-16 98M4 60L16 98',arm='M-10 38L-26 58M10 38L26 58')=>`<g transform="translate(${x} ${y}) scale(${s})">${ci(K,0,12,13)}${f(K,'M-13 28H13L10 64H-10Z')}${l(K,8,leg+arm)}</g>`;
const PLATE={
 pSun:[Y,hs(80,42,.95,Y)+ci(K,40,38,22)+ci(R,40,38,17)+rays(K,40,38,27,37,12,4)],
 pMoon:[B,f(P,'M50 12A28 28 0 1 0 72 56A24 24 0 0 1 50 12Z')+hs(100,42,.95,K)+ci(P,100,22,3)+ci(P,190,18,3)+ci(P,214,40,3)+ci(P,84,64,3)],
 pSleep:[SK,f(K,'M30 108H200V118H30ZM30 60H38V118H30Z')+f(P,'M42 82H78V104H42Z')+ci(K,72,84,15)+l(P,3,'M66 82Q70 87 75 82')+f(R,'M88 82Q140 62 196 100V108H84Z')+l(K,5,'M96 50H112L96 66H112M122 26H144L122 48H144')],
 pSick:[PK,man(115,22,1.1,'M-4 60L-12 98M4 60L12 98','M-10 36L-24 14M10 36L24 14')+l(R,5,'M76 14L88 26M70 38H86M154 14L142 26M160 38H144M115 2V-10')+l(P,3,'M110 38Q115 34 120 38')],
 pGo:[Y,hs(12,48,.75,P)+man(160,30,1,'M-4 60L-28 90M4 60L26 94','M-10 38L-28 50M10 38L30 46')+l(K,4,'M96 124H224M100 78H122M104 92H118')],
 pFire:[R,man(80,24,1.05,'M-4 60L-14 98M4 60L14 98','M-10 38L-20 60M10 38L34 44')+`<g transform="translate(130 40) scale(.8)">${f(K,'M50 0Q92 40 86 68Q80 100 50 100Q20 100 14 68Q14 46 36 30Q38 46 44 48Q34 24 50 0Z')}${f(Y,'M50 50Q70 68 64 82Q58 92 50 92Q42 92 36 82Q34 68 50 50Z')}</g>`],
};
const wide=(c,s)=>[c,s,'0 0 500 180'];
const at=(x,y,s,k)=>`<g transform="translate(${x} ${y}) scale(${s})">${k}</g>`;
Object.assign(PLATE,{
 rHeat:wide(P,at(12,40,1,ART.water)+l(K,6,'M120 90H140M130 80V100')+at(146,40,1,ART.leaf)+at(262,40,1,SP.HEAT)+l(K,7,'M372 90H396M388 76L402 90L388 104')+at(404,36,.96,ART.pheat)),
 pLamp:wide(B,hs(190,34,1.4,Y)+f(Y,'M170 172L224 104V132L190 172ZM310 172L296 132V104L370 172Z')+ci(P,60,40,3)+ci(P,120,76,3)+ci(P,420,36,3)+ci(P,380,80,3)+ci(P,90,120,3)+ci(P,452,110,3)),
 pFly:wide(SK,man(250,18,1.05,'M-4 60L-18 92M4 60L18 92','M-10 36L-40 22M10 36L40 22')+hs(20,100,.8,P)+hs(396,96,.85,P)+l(P,7,'M150 150Q170 130 160 110M210 168Q230 146 220 126M290 168Q310 146 300 126M345 150Q365 130 355 110')),
 pBad:wide(G,at(120,40,1.1,ART.psick)+l(K,7,'M246 96H274M264 82L280 96L264 110')+`<g transform="translate(400 70) rotate(90)">${man(0,0,1)}</g>`+l(R,13,'M286 24L420 164')),
 pCare:wide(PK,man(130,38,1.25,'M-4 60L-12 98M4 60L12 98','M-10 38L-24 58M10 38L52 44')+at(196,58,.55,ART.pcold)+man(360,38,1.25,'M-4 60L-12 98M4 60L12 98','M10 38L24 58M-10 38L-52 44')+l(R,6,'M340 26Q330 12 340 0M360 20Q350 8 360 -6M380 26Q370 12 380 0')),
 pCrack:wide(Y,`<g transform="translate(196 14)">${f(K,'M0 0H110V152H0Z')}${at(5,26,1,SP.GO)}${f(Y,'M-4 78L24 66L40 86L60 58L78 82L114 60V72L78 98L60 74L40 102L22 80L-4 92Z')}</g>`+l(K,5,'M150 40L176 56M140 92H172M356 40L330 56M364 92H334')),
 pCurse:wide(Y,`<g transform="translate(196 14)">${f(K,'M0 0H110V152H0Z')}${at(5,26,1,ART.curse.replaceAll(Y,R))}</g>`+man(90,52,1.2)+l(R,5,'M80 100L90 112L82 126M100 96L92 108')+l(K,7,'M186 90H140M154 76L140 90L154 104')+Array.from({length:7},(_,i)=>f(i<6?K:P,`M${346+i%4*32} ${54+(i>>2)*40}h22v26h-22z`)).join('')),
 pHands:wide(SK,man(70,56,1.1,'M-4 60L-12 98M4 60L12 98','M-10 38L-24 58M10 38L40 40')+at(122,60,.62,SP.CURSE.replaceAll(P,K))+l(K,7,'M196 92H226M214 78L228 92L214 106')+man(262,56,1.1)+l(K,5,'M318 14V166')+man(370,60,1)+man(414,60,1)+man(458,60,1)+at(394,6,.42,SP['~CURSE'].replaceAll(P,K))),
 pDoor:wide(R,f(K,'M176 176V74A74 66 0 0 1 324 74V176Z')+f(Y,'M192 176V76A58 52 0 0 1 308 76V176Z')+man(250,62,1.1)+hs(20,92,.85,P)+l(P,7,'M160 130H116M130 116L112 130L130 144')),
});
const plate=k=>{const [c,s,vb]=PLATE[k];return `<div class="plate" style="${STYLE==='match'?`background:${c}`:STYLE==='pixel'?`background:${PXMAP[c]||c}`:''}">${svg((STYLE==='ink'||STYLE==='folk')&&c!==P?f(c,'M-300 -100H800V400H-300Z')+s:s,vb||'0 -12 230 136','style="width:100%;height:100%"')}</div>`};
const goose=mood=>folk(2,mood);
/* 큰 장면 */
const hills=(c1,c2,c3)=>f(c1,'M0 620Q300 500 640 600T1600 520V900H0Z')+f(c2,'M0 740Q420 600 900 720T1600 660V900H0Z')+f(c3,'M0 830Q600 760 1000 820T1600 790V900H0Z');
const faller=(x,y,s,r)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${at(-50,-50,1,ART.me)}${l(K,9,'M-30 30L-70 4M30 30L70 -2M-14 48L-24 92M14 48L30 88')}</g>`;
const big=s=>s,sceneArt=k=>`<div class="art">${svg(SCENE[k],'0 0 1600 900','preserveAspectRatio="xMidYMid slice"',1)}</div>`;
const town=hs(940,560,1.5,Y)+hs(1140,520,1.9,Y)+hs(1360,570,1.4,Y);
const SCENE={
 title:big(f(R,'M0 0H1600V900H0Z')+ci(Y,1120,330,270)+rays(Y,1120,330,300,390,28,16)+hills('#8f2119',K,K)+town+faller(1120,300,3,196)+at(1330,130,.9,ART.water)+at(860,120,.8,ART.leaf)+at(820,420,.7,SP.HEAT.replaceAll(R,K))),
 boom:big(f(Y,'M0 0H1600V900H0Z')+rays(R,800,470,120,1100,22,90)+ci(P,800,470,190)+at(650,300,3,bottle(G))+f(K,'M0 780H1600V900H0Z')+faller(1200,420,2.6,60)),
 fall:big(f(B,'M0 0H1600V900H0Z')+l(SK,16,'M300 0V420M520 200V760M1080 60V620M1290 0V300M900 640V900M180 560V900M1440 420V860')+faller(800,430,4,190)+at(420,470,1.3,ART.gob)+at(1180,160,1.2,ART.water)),
 land:big(f(PK,'M0 0H1600V900H0Z')+ci(R,380,300,150)+hills(G,'#24643a',K)+hs(860,430,2.2,Y)+hs(1120,470,1.8,Y)+faller(440,600,2.4,0)+`<g transform="translate(640 560) rotate(-6)">${f(R,'M0 0H190V130H0Z')}${f(P,'M14 10H182V120H14Z')}${at(50,18,.95,`<g stroke="${K}" fill="none" stroke-width="10"><path d="${SIGN.LIGHT.d}"/></g>`)}</g>`+`<g transform="translate(1290 560) scale(1.7)">${folkRaw(0,'')}</g>`),
 home:big(f(SK,'M0 0H1600V900H0Z')+f(P,'M0 640H1600V900H0Z')+f(K,'M0 632H1600V648H0Z')+f(K,'M960 90H1460V470H960Z')+f(Y,'M976 106H1444V454H976Z')+l(K,14,'M1210 106V454M976 280H1444')+at(1000,480,1.6,ART.water)+at(1180,480,1.6,bottle(R))+faller(760,500,3,0)),
 far:big(f(Y,'M0 0H1600V900H0Z')+ci(R,1240,220,110)+f('#e77f2d','M0 700Q400 560 800 690T1600 640V900H0Z')+f(K,'M1000 660V360H1040V660ZM960 520V430H980V490H1000V520ZM1040 480H1070V400H1090V510H1040ZM1300 700V480H1330V700Z')+faller(520,560,3,-14)),
 attic:big(f(B,'M0 0H1600V900H0Z')+f(Y,'M640 -20H960L1240 700H360Z')+f(K,'M0 700H1600V900H0Z')+f(K,'M560 640H1040V720H560Z')+`<g transform="translate(600 420)">${f(R,'M0 60L200 20L400 60V240L200 210L0 240Z')}${f(P,'M20 66L194 32V196L20 224ZM206 32L380 66V224L206 196Z')}${at(60,80,.9,`<path d="${SIGN.SICK.d}" fill="none" stroke="${K}" stroke-width="11"/>`)}${at(245,80,.9,`<path d="${SIGN.DO.d}" fill="none" stroke="${K}" stroke-width="11"/>`)}</g>`+at(1180,380,3.2,ART.me)+f(K,'M80 700V360H300V700ZM120 700V280H260V360Z')),
 mark:big(f(R,'M0 0H1600V900H0Z')+rays('#8f2119',800,450,260,1200,18,60)+at(560,210,4.8,ART.me)+[...Array(7)].map((_,i)=>l(K,14,`M${660+i*46} 690L${650+i*46+(i%2?22:-22)} ${600-i*18}L${664+i*44} ${540-i*30}`)).join('')+at(110,280,3,SP.CURSE)+at(1190,280,3,SP.CURSE)),
 free:big(f(Y,'M0 0H1600V900H0Z')+rays(P,800,520,200,1200,20,70)+f(G,'M0 760Q800 640 1600 760V900H0Z')+[0,1,2,3,4,5].map(i=>at([60,270,560,840,1110,1340][i],[440,330,190,180,250,370][i],1.7,folkRaw(i,'happy'))).join('')+at(660,480,2.8,ART.me)),
 cure:big(f(SK,'M0 0H1600V900H0Z')+ci(Y,360,220,110)+f(K,'M0 720H1600V900H0Z')+at(860,300,4.2,ART.me)+`<g transform="translate(240 560)">${f(R,'M0 0H300V60H0Z')}${f(P,'M10 60H300V110H10Z')}${f(R,'M0 110H300V160H0Z')}</g>`+at(330,440,1.2,ART.leaf)),
 pass:big(f(GR,'M0 0H1600V900H0Z')+f(K,'M0 760H1600V900H0Z')+at(260,250,4,folkRaw(0,'sick'))+at(410,150,1.8,SP.CURSE.replaceAll(P,K))+at(1240,440,2.6,ART.me)+f(K,'M1100 760V340H1130V760Z')),
 sleep:big(f(B,'M0 0H1600V900H0Z')+ci(P,1300,180,80)+[...Array(16)].map((_,i)=>ci(P,(i*197)%1600,(i*83)%360+20,5)).join('')+f(K,'M200 780H1400V830H200ZM200 420H240V780H200Z')+f(P,'M250 600H480V740H250Z')+at(280,430,2.4,mePic(3,'psleep'))+f(R,'M500 640Q900 480 1380 720V780H440Z')+l(G,10,'M200 780Q120 600 220 480Q160 360 260 300M1400 830Q1480 640 1380 520Q1460 420 1360 340')+[...Array(8)].map((_,i)=>at(i<4?130+i%2*70:1360+i%2*60,300+(i%4)*110,.7,ART.leaf)).join('')),
 poison:big(f(G,'M0 0H1600V900H0Z')+f(K,'M0 720H1600V900H0Z')+`<g transform="translate(1000 560) rotate(90)">${at(-100,-60,3.2,ART.me)}</g>`+at(260,420,3,ART.psick)+at(420,200,1.8,EFF.psick)),
 twice:big(f(R,'M0 0H1600V900H0Z')+at(300,-50,10,thorn(K,11))+at(600,260,4,mePic(7))),
 dead:big(f('#8f2119','M0 0H1600V900H0Z')+f(K,'M0 700H1600V900H0Z')+[...Array(7)].map((_,i)=>f(P,`M${170+i*110} ${640}h60v60h-60z`)+l(K,7,`M${200+i*110} 640V612`)+l(GR,6,`M${200+i*110} 600Q${180+i*110} 560 ${204+i*110} 520T${200+i*110} 440`)).join('')+`<g transform="translate(1000 560)">${f(R,'M0 40L200 0L400 40V180L200 150L0 180Z')}${f(P,'M20 46L194 12V136L20 164ZM206 12L380 46V164L206 136Z')}</g>`),
};
/* ---------- 픽셀 그림체: 작은 캔버스에 찍고 정해진 색으로만 줄인다 (4x4 바둑판 섞기) ---------- */
const PAL=['#10121e','#2a2438','#4a2c28','#7a4630','#b07040','#e0b040','#f4e8c0','#e8e8e0','#8a90a0','#4a5a78','#26305a','#3858a8','#78a8b8','#488850','#284830','#c8402c','#781c28','#d89888'].map(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)));
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47),pxCache=new Map();
function pixelate(el){if(el.dataset.px)return;const w0=el.clientWidth||+el.getAttribute('width'),h0=el.clientHeight||+el.getAttribute('height');if(!w0||!h0)return;el.dataset.px=1;
 const flat=!el.hasAttribute('data-a'),full=w0>700,pad=flat||full?0:.25,w=Math.round(w0/2*(1+2*pad)),h=Math.round(h0/2*(1+2*pad)),vb=el.getAttribute('viewBox').split(' ').map(Number),slice=(el.getAttribute('preserveAspectRatio')||'').includes('slice');
 let k=Math[slice?'max':'min'](w0/vb[2],h0/vb[3]);const vw=w0/k,vh=h0/k,vx=vb[0]+(vb[2]-vw)/2-vw*pad,vy=vb[1]+(vb[3]-vh)/2-vh*pad;
 const col=getComputedStyle(el).color,src=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vx} ${vy} ${vw*(1+2*pad)} ${vh*(1+2*pad)}" ${flat?`fill="none" stroke="${col}" stroke-width="13" color="${col}"`:''}>${el.innerHTML}</svg>`;
 const put=u=>{el.setAttribute('viewBox',`${pad*w0} ${pad*h0} ${w0} ${h0}`);el.removeAttribute('preserveAspectRatio');el.innerHTML=`<image href="${u}" width="${w*2}" height="${h*2}" style="image-rendering:pixelated"/>`;el.style.visibility=''};
 if(pxCache.has(src))return put(pxCache.get(src));el.style.visibility='hidden';const im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data;
  for(let i=0,p=0;i<d.length;i+=4,p++){if(d[i+3]<128){d[i+3]=0;continue}d[i+3]=255;if(flat)continue;const X=p%w,Y0=p/w|0,q=1.14-.42*Y0/h,n=BAY[(Y0&3)*4+(X&3)]*46;let r=d[i]*q+n,g=d[i+1]*q+n,b=d[i+2]*q+n,best=0,bd=1e9;for(let j=0;j<PAL.length;j++){const a=PAL[j],e=(r-a[0])**2+1.4*(g-a[1])**2+(b-a[2])**2;if(e<bd){bd=e;best=j}}[d[i],d[i+1],d[i+2]]=PAL[best]}
  x.putImageData(D,0,0);const u=c.toDataURL();pxCache.set(src,u);put(u)};im.onerror=()=>{el.style.visibility=''};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src)}
new MutationObserver(ms=>{if(STYLE!=='pixel')return;for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.tagName==='svg')pixelate(n);n.querySelectorAll?.('svg').forEach(s=>s.closest('defs')||pixelate(s))}}).observe(document.getElementById('stage'),{childList:true,subtree:true});
/* 식탁 배경 */
function cloth(night){const C=`<circle cx="1036" cy="520" r="172" fill="none" stroke="COL" stroke-width="5"/><circle cx="1036" cy="520" r="150" fill="none" stroke="COL" stroke-width="2.5"/>`+Array.from({length:8},(_,i)=>{const a=i*.7854;return `<path d="M${1036+Math.cos(a)*150} ${520+Math.sin(a)*150}L${1036+Math.cos(a+2.356)*150} ${520+Math.sin(a+2.356)*150}" stroke="COL" stroke-width="2.5"/>`}).join('');
 const wrap=(s,x='')=>`<svg width="1600" height="900" viewBox="0 0 1600 900" ${x}>${s}</svg>`,rope=c=>`<path d="M630 14Q1040 34 1440 14" fill="none" stroke="${c}" stroke-width="5"/>`;
 if(STYLE==='match')return wrap(night?C.replaceAll('COL','#2c6d6c')+rope(K):`<g fill="#e0ac1c">${Array.from({length:20},(_,i)=>`<path d="M${i*76-54} 0h38v600h-38z"/>`).join('')}</g><path d="M0 600h1450v24H0z" fill="${K}"/>`);
 if(STYLE==='ink'){let s='';const r=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(night?77:31);if(night){s+='<path d="M0 0H1600V900H0Z" fill="#746a5e"/><path d="M630 0H1450V430Q1040 360 630 470Z" fill="#1a1612"/>';
   for(let i=0;i<8;i++){const x=640+i*108+r()*26,w=30+r()*44;s+=`<path d="M${x} -10L${x-4} 380Q${x-20} 430 ${x-46} 470L${x+w+40} 462Q${x+w+8} 420 ${x+w} -10Z" fill="#746a5e" stroke="#1a1612" stroke-width="3"/>`;for(let j=0;j<22;j++){const a=x+5+r()*(w-8),b=r()*360;s+=`<path d="M${a} ${b}q${r()*6-3} ${14+r()*20} ${r()*4-2} ${26+r()*40}" stroke="#1a1612" stroke-width="1.8" fill="none"/>`}}
   for(let i=0;i<150;i++){const x=630+r()*820,y=480+r()*420;s+=`<path d="M${x} ${y}q${6+r()*8} ${-14-r()*12} ${16+r()*10} ${-16-r()*8}M${x+4} ${y}q2 -14 ${r()*8-8} -24" stroke="#1a1612" stroke-width="1.6" fill="none"/>`}s+=C.replaceAll('COL','#e6d9c3')+rope('#1a1612')}
  else{s+='<path d="M0 0H1600V900H0Z" fill="#cbbda6"/>';for(let i=0;i<90;i++){const y=i*7;s+=`<path d="M630 ${y}Q1040 ${y+r()*8} 1450 ${y}" stroke="#a5977f" stroke-width="1.4" fill="none"/>`}s+='<path d="M0 600h1450v24H0z" fill="#1a1612"/>';for(let i=0;i<40;i++)s+=`<path d="M${630+r()*760} ${640+i*6}h${40+r()*160}" stroke="#a5977f" stroke-width="2"/>`}
  return wrap(`<g filter="url(#pen)">${s}</g>`)}
 if(STYLE==='pixel'){let s='';for(let y=0;y<16;y++)for(let x=-1;x<16;x++)s+=`<path d="M${x*116+(y%2)*58} ${y*58}h110v52h-110z" fill="${night?['#3a2a30','#45302c','#33283a'][(x*7+y*3+20)%3]:['#8a5a3a','#9a6a44','#7a4e34'][(x*7+y*3+20)%3]}"/>`;
  return wrap(`<path d="M0 0H1600V900H0Z" fill="#10121e"/>${s}${night?C.replaceAll('COL','#78a8b8').replaceAll('width="2.5"','width="4"'):'<path d="M0 600h1450v24H0z" fill="#10121e"/>'}`,'data-a')}
 const mk=(n,c)=>Array.from({length:n},(_,i)=>{const x=640+(i*137)%800,y=630+(i*71)%260;return `<path d="M${x} ${y}l${6+i%5} ${-8-i%4}" stroke="${c}" stroke-width="5"/>`}).join('');
 return wrap(night?`<g filter="url(#cray)"><path d="M620 720Q1040 560 1460 720V900H620Z" fill="#33534a"/>${mk(110,'#0b0d0c')}${C.replaceAll('COL','#8db3a0')}${rope('#8db3a0')}</g>`:`<g filter="url(#cray)">${Array.from({length:9},(_,i)=>`<path d="M${632+i*92} 0h84v${50+(i%2)*26}h-28v-18h-28v18h-28z" fill="#33534a"/>`).join('')}<path d="M0 600h1450v300H0z" fill="#8db3a0"/>${mk(120,'#14302a')}</g>`)}
