/* 사건 데이터: 사람, 증거, 건물, 감정 37건, 어긋남 7건 */
const P={gang:{n:'강철',j:'대장장이'},seo:{n:'서향',j:'약방 주인'},obok:{n:'오복',j:'주막 주인'},mun:{n:'문필',j:'서기'},dan:{n:'단비',j:'재단사'},no:{n:'노을',j:'뱃사공'}};
const PO=Object.keys(P);
const E={wound:'시신의 상처',coat:'젖은 저고리',scrap:'찢어진 쪽지',mill:'방앗간 장부',button:'은단추',bottle:'빈 술병',track:'바퀴 자국',mold:'상처 본',sand:'묻은 모래',seal:'쇠 인장'};
const B={med:{n:'약방',w:['seo','obok'],q:{wound:'어떻게 죽었나?',bottle:'무엇이 들었나?'}},
forge:{n:'대장간',w:['gang','no'],q:{mold:'무엇에 맞았나?',seal:'최근에 손댔나?'}},
sew:{n:'재봉소',w:['dan','mun'],q:{coat:'소매에 묻은 것은?',button:'누구의 단추인가?'}},
rec:{n:'기록실',w:['mun','seo'],q:{scrap:'어떤 장부인가?',mill:'셈이 맞나?'}},
ferry:{n:'나루터',w:['no','gang'],q:{coat:'언제 젖었나?',sand:'어디서 온 모래인가?',track:'무엇이 지나갔나?'}},
inn:{n:'주막',w:PO,q:{}}};
const D={
'med|wound|seo':{t:'물에 빠지기 전에 숨졌어요. 네모난 쇠붙이에 뒷머리를 맞았고요.',s:['weapon'],g:'mold'},
'med|wound|obok':{t:'물을 안 먹었어. 빠져 죽은 게 아니야. 머리 상처는 반듯한 네모 꼴이고.',s:['weapon'],g:'mold'},
'med|bottle|seo':{t:'독은 없어요. 그런데 물을 아주 많이 탄 술이에요.',s:[]},
'med|bottle|obok':{t:'좋은 술이지. 독도 없고, 물 한 방울 안 섞였어.',lie:'obok',s:[]},
'forge|mold|gang':{t:'망치가 아니다. 네 귀가 날카롭게 선, 손바닥만 한 쇠다.',s:['weapon']},
'forge|mold|no':{t:'닻도 망치도 아니오. 끝이 둥글지 않소. 작고 네모반듯한 쇠요.',s:['weapon']},
'forge|seal|gang':{t:'한쪽 귀를 새로 갈았다. 쇳가루가 아직 묻어난다. 상처 본과 꼭 맞는다.',s:['weapon']},
'forge|seal|no':{t:'귀 하나만 반짝이오. 간 지 하루 이틀이오. 크기도 상처 본과 같소.',s:['weapon']},
'sew|coat|dan':{t:'소매에 고운 모래가 묻었어요. 글씨를 말릴 때 뿌리는 모래예요.',s:['place','who'],g:'sand',r:1},
'sew|coat|mun':{t:'소매에 모래가 묻었소. 개울에 빠졌으니 강모래요.',lie:'mun',s:[],g:'sand'},
'sew|button|dan':{t:'흔한 단추예요. 누구 것인지는 모르겠어요.',lie:'dan',s:[]},
'sew|button|mun':{t:'강철의 외투 단추요. 마을에 은단추를 단 옷은 그것뿐이오.',s:[]},
'rec|scrap|seo':{t:'올해 세곡 장부예요. 방앗간이 낸 곡식을 일흔 가마로 적었네요.',s:['motive']},
'rec|scrap|mun':{t:'지난해 장부 쪽지요. 버린 종이라 볼 것 없소.',lie:'mun',s:[]},
'rec|mill|seo':{t:'셈은 정확해요. 올해 세곡으로 백 가마를 냈다고 적혀 있어요.',s:['motive']},
'rec|mill|mun':{t:'두만은 셈이 서툴렀소. 이 장부는 숫자가 다 틀렸소.',lie:'mun',s:[]},
'ferry|coat|gang':{t:'붉은 물때가 있다. 수문을 닫은 뒤에 젖은 옷이다. 그날 수문은 밤에 닫혔다.',s:['time']},
'ferry|coat|no':{t:'해 지기 전에 젖은 옷이오. 물때가 옅소.',lie:'no',s:[]},
'ferry|sand|gang':{t:'강모래가 아니다. 체로 친 것처럼 알이 고르다.',s:[]},
'ferry|sand|no':{t:'강모래가 아니오. 알이 너무 고르오. 물가엔 이런 모래가 없소.',s:[]},
'ferry|track|gang':{t:'기록실 문서 수레다. 못이 빠져서 내가 고쳐 주기로 했다. 열쇠는 문필만 갖고 있다.',s:['place','who'],r:1},
'ferry|track|no':{t:'기록실 문서 수레요. 거기서 개울까지 왔소. 열쇠는 문필 혼자 갖고 있지.',s:['place','who'],r:1},
'inn|gang|seo':{l:[['gang','두만이 화를 냈지. 세곡을 낸 만큼 안 적혔다고.'],['seo','저도 들었어요. 장부를 따지겠다고 했죠.']],s:['motive']},
'inn|gang|obok':{l:[['gang','두만이 외상이 있었지만 장날에 갚기로 했다.'],['obok','그 친구, 외상은 꼭 갚았어. 다툴 일은 아니야.']],s:[]},
'inn|gang|mun':{l:[['gang','수레를 고쳐 달라더니 왜 안 가져왔소?'],['mun','급하지 않아서요. 그날은 초저녁부터 잤고.']],s:[],al:1},
'inn|gang|dan':{l:[['dan','외투 단추 새로 달아 준 거, 말하지 마요.'],['gang','왜? 이틀 전에 떨어진 걸 달아 준 것뿐인데.']],s:[]},
'inn|gang|no':{l:[['no','아랫밭이 잠긴 게 내 탓이란 말이 돌더군.'],['gang','수문이 밤에야 닫혔으니 그럴 수밖에.']],s:[]},
'inn|seo|obok':{l:[['seo','요즘 술이 싱거워요.'],['obok','비가 많이 와서 그래, 비가.']],s:[]},
'inn|seo|mun':{l:[['seo','글씨 말리는 모래 좀 나눠 줄래요? 저는 다 썼어요.'],['mun','기록실에 많긴 한데… 지금은 좀 곤란하오.']],s:[]},
'inn|seo|dan':{l:[['dan','강철 씨는 화가 나도 손은 안 대요.'],['seo','강철 씨라고 말한 사람은 없는데요?']],s:[]},
'inn|seo|no':{l:[['no','새벽에 두만을 건진 건 나요. 물레에 걸려 있었소.'],['seo','그때 벌써 몸이 굳어 있었어요. 새벽에 숨진 건 아니에요.']],s:['time']},
'inn|obok|mun':{l:[['obok','그날 저녁에 두만이 자네를 찾던데.'],['mun','못 만났소. 초저녁부터 잤으니까.']],s:[],al:1},
'inn|obok|dan':{l:[['obok','두만은 해가 질 때까지 여기서 마셨어.'],['dan','나가면서 기록실에 따질 게 있다고 했어요.']],s:['time','place'],r:1},
'inn|obok|no':{l:[['no','그날 밤엔 한 잔도 안 했소.'],['obok','자네가 웬일로? 밤에 할 일이라도 있었나?']],s:[]},
'inn|mun|dan':{l:[['dan','소매에 먹물이 튀었네요. 빨아 드릴까요?'],['mun','됐소. 벌써 한 번 빨았소.']],s:[]},
'inn|mun|no':{l:[['mun','나는 그날 초저녁부터 잤소.'],['no','밤에 기록실 등불이 켜져 있던데… 내가 어떻게 봤는지는 묻지 마시오.']],s:['time','who'],al:1},
'inn|dan|no':{l:[['dan','밤에 등불 들고 둑에 가는 거 봤어요.'],['no','쉿. 그 얘긴 하지 맙시다.']],s:[]}
};
const BC='inn|mun|no';
/* 어긋남: 거짓말 카드 × 그것과 부딪히는 카드 */
const C=[
{id:'sand',p:'mun',a:['sew|coat|mun'],v:['sew|coat|dan','ferry|sand|gang','ferry|sand|no'],t:'붓만 잡던 눈이라 모래까지는 모르오. 내가 잘못 봤나 보오.'},
{id:'scrap',p:'mun',a:['rec|scrap|mun'],v:['rec|scrap|seo'],t:'해를 잘못 읽었소. 늙은 눈이 다 그렇지. 그게 두만과 무슨 상관이오?'},
{id:'mill',p:'mun',a:['rec|mill|mun'],v:['rec|mill|seo'],t:'…맞을 수도 있겠소. 바쁜 철이라 대충 봤소.'},
{id:'alibi',p:'mun',a:['inn|gang|mun','inn|obok|mun'],v:[BC],t:'등불을 켜 둔 채 잠들었나 보오. 그런 날도 있지 않소.'},
{id:'wine',p:'obok',a:['med|bottle|obok'],v:['med|bottle|seo','inn|seo|obok'],t:'그래, 물을 탔어. 홍수에 집 잃은 애들 밥을 먹이느라 술 담글 쌀이 없었거든. 알려지면 주막은 끝이야.',why:'아이들 밥을 먹이느라 쌀이 모자랐다'},
{id:'gate',p:'no',a:['ferry|coat|no'],v:['ferry|coat|gang','inn|obok|dan','inn|gang|no'],t:'…밤에 젖은 옷이 맞소. 열이 나는 아이를 업고 약방에 다녀오느라 수문을 늦게 닫았소. 밭이 잠긴 게 다 내 탓이라 말을 못 했소.',s:['time'],why:'아픈 아이 때문에 수문을 늦게 닫았다'},
{id:'btn',p:'dan',a:['sew|button|dan'],v:['sew|button|mun','inn|gang|dan'],t:'강철 씨가 잡혀갈까 봐 그랬어요. 그 단추는 이틀 전에 떨어져서 제가 새로 달아 줬어요. 그날 떨어진 게 아니에요.',why:'강철이 누명을 쓸까 봐 겁났다'}];
const SL={who:['범인',PO.map(p=>P[p].n)],weapon:['흉기',['쇠 인장','망치','닻','가위','술병']],place:['장소',['방앗간','약방','대장간','재봉소','기록실','나루터','주막']],time:['시각',['해 지기 전','초저녁','밤','새벽']],motive:['동기',['외상값 때문에','물 탄 술을 들켜서','수문을 늦게 닫은 것을 들켜서','장부를 고친 것을 들켜서','땅 다툼 때문에']]};
const ANS={who:'문필',weapon:'쇠 인장',place:'기록실',time:'밤',motive:'장부를 고친 것을 들켜서'};
const HELP={who:'ferry|track|no',weapon:'med|wound|seo',place:'inn|obok|dan',time:'ferry|coat|gang',motive:'inn|gang|seo'};
/* 고발판에 보이는 짧은 이름 */
const SHORT={'외상값 때문에':'외상값','물 탄 술을 들켜서':'물 탄 술','수문을 늦게 닫은 것을 들켜서':'늦게 닫은 수문','장부를 고친 것을 들켜서':'고친 장부','땅 다툼 때문에':'땅 다툼'};
/* 사람마다 글씨가 다르다: 글꼴, 크기 */
const HAND={gang:["'Black And White Picture'",37],seo:["'Nanum Pen Script'",41],obok:["'Gaegu'",33],mun:["'Song Myung'",30],dan:["'Hi Melody'",35],no:["'East Sea Dokdo'",45]};
