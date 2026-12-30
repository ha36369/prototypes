'use strict';
/* ---------- 카드 디자인 여덟 가지 ----------
   그림체(붓)와 따로 고른다. 틀, 색, 글자 자리만 바꾸고 그림은 같은 것을 쓴다.
   카드마다 제 색 하나(--c1)를 갖고, 짙은 색과 옅은 색은 CSS 에서 섞어 만든다. */
const CARDS=[
 {id:'plain',n:'종이 카드',d:'처음부터 쓰던 카드'},
 {id:'corner',n:'모서리 색',d:'흰 테, 색은 모서리에만'},
 {id:'sticker',n:'스티커',d:'색 바탕, 흰 테를 두른 그림'},
 {id:'frame',n:'도트 액자',d:'검은 창, 아래 이름판'},
 {id:'bloom',n:'가득 색칠',d:'짙은 바탕, 물방울 이름표'},
 {id:'torn',n:'찢은 먹종이',d:'검은 테 사이로 보이는 색'},
 {id:'duo',n:'두 색 인쇄',d:'종류마다 한 색, 먹 그림'},
 {id:'ribbon',n:'리본과 배지',d:'그림 창, 리본, 값 배지'},
 {id:'signal',n:'빛나는 단색',d:'형광 한 색, 먹 그림'},
 {id:'kraft',n:'골판지',d:'거친 먹 테, 긁은 그림'}];
let CARDK='plain';
const TONE={water:'#2f7fc2',leaf:'#3f9a55',stone:'#7d8b93',coal:'#d9682a',
 lamp:'#dda922',ice:'#6bb4d6',pillow:'#6a9a4c',stove:'#c25a3c',knife:'#7d8b93',band:'#d9717f',bell:'#d9a520',jar:'#3f62a8',boots:'#8f6242',compass:'#cfa648',
 tent:'#2f8a80',steam:'#6fa9cf',mandra:'#9a7a3f',moth:'#c9433a',eyeplant:'#3f8a62',newt:'#e0861f',clam:'#8a4a5a',turtle:'#5f9a4a',golem:'#6f7f88',flame:'#d0452e',
 psleep:'#2f63a5',pheat:'#cf3f30',pheal:'#d9717f',pcold:'#4f9fc4',plight:'#dda922',pdark:'#4a4a78',pgo:'#a0683c',pwake:'#df7a2b',psick:'#4c9a50',pback:'#2f7a74'};
/* 종류 표시: 재료, 물건, 산 것, 약 */
const KIND={raw:'M12 22V12M12 14C6 14 3 10 3 5C9 5 12 8 12 14ZM12 11C12 6 15 2 21 2C21 8 17 11 12 11Z',thing:'M12 2L22 9L18 21H6L2 9ZM2 9H22',beast:'M1 12Q12 1 23 12Q12 23 1 12ZM12 8V16',body:'M9 2H15M10 2V9L4 19C4 21 5 22 7 22H17C19 22 20 21 20 19L14 9V2M7 15H17'};
const kindName=c=>isRaw(c)?'raw':ITEM[c.k].c;
const kindIcon=k=>`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="${KIND[k]}"/></svg>`;
function cardShell(c,body,id=CARDK){const k=kindName(c),v=isRaw(c)?'':CIRC[k].pay;
 return `<div class="cf k-${id} t-${k}" style="--c1:${TONE[c.k]}"><i class="tp a">${kindIcon(k)}</i><i class="tp b">${kindIcon(k)}</i><i class="rb"></i>${body}${v?`<i class="vl">${v}</i>`:''}</div>`}
function setCard(id){CARDK=CARDS.some(c=>c.id===id)?id:'plain';stage.dataset.card=CARDK;try{localStorage.setItem('upsidedown-card',CARDK)}catch(e){}if(S&&S.started)layout()}
