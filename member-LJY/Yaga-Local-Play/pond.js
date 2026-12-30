// Free orders at the pond. Resolve both workers' actions before any plate turns.
(function(root){
'use strict';
const frog={
 guest:'퐁닙',sprite:8,title:'연잎 위의 낮잠',days:3,target:78,energy:[4,4,3],
 request:'친구가 낮잠을 잘 때 연잎을 두 번 닦아 줄래요?',
 trait:'매일 모든 황동판에 저주 +1',
 brief:'가운데 빈자리에 황동판을 놓아 양쪽 연잎을 이으세요. 쉬던 인형과 기도하던 인형을 맞바꿔 보세요.',
 trial:{name:'정화와 휴식',need:2,
   tip:'한 인형이 저주를 줄이고 다른 인형이 가구에서 쉬는 턴을 두 번 만드세요.',
   hint:'C3에 황동판과 정화 솔을 놓으면 이웃 네 곳까지 닦을 수 있어요. C2 기도대 양옆에 의자를 두고 두 인형이 교대로 쉬어 보세요.'},
 tasks:['wash','rest','boost'],
 layout:[2,6,7,8,11,13,16,17,18,22].map(i=>[i,'solo']),stock:{solo:11},
 supply:{prayer:1,clean:1,chair:2,bed:1,tent:1,produce:1,craft:1},
 setup:{6:'chair',13:'tent',16:'craft',17:'produce'},positions:[17,6,13],
 afflict(s,p){return p.kind==='solo'?1:0;},
 check(s,lines){
   return lines.some(l=>l.cleaned)&&lines.some(l=>root.G.isRest(s.board[l.from].tool));
 }
};
const moth={
 guest:'나붐',sprite:9,title:'두 빛깔의 고치',days:3,target:88,energy:[5,4,3],
 request:'쌍둥이 고치에서 서로 다른 선물이 한꺼번에 나오면 좋겠어요.',
 trait:'홀수 날 순행판, 짝수 날 역행판에 저주 +2',
 brief:'두 틀에서 동시에 실을 잣고 작업대마다 다른 물품을 지정하세요. 역행판은 두 턴에 한 번 돌아요.',
 trial:{name:'두 종류 동시 제작',need:1,
   tip:'같은 턴에 두 작업대에서 서로 다른 물품을 하나씩 완성하세요.',
   hint:'B2와 D3에 작업대를 놓고 집중 차와 별빛 향을 나눠 지정하세요. 첫 턴에 두 인형이 실을 잣고 나면 D2의 인형을 D3로 옮기세요.'},
 tasks:['craft','combo','duet'],
 layout:[[5,'cw'],[8,'ccw'],[7,'solo'],[16,'solo'],[18,'solo'],[19,'solo']],stock:{cw:2,ccw:1,solo:5},
 supply:{produce:2,craft:2,prayer:2,clean:1,chair:2,bed:1,tent:1},
 setup:{5:'produce',8:'produce',10:'chair',16:'clean'},positions:[5,10,16],
 afflict(s,p){return p.kind===(s.day%2?'cw':'ccw')?2:0;},
 check(s,lines){
   const recipes=lines.filter(l=>l.crafted).map(l=>s.board[l.from].recipe);
   return new Set(recipes).size>=2;
 }
};
root.Pond=[frog,moth];
if(typeof module!=='undefined')module.exports=root.Pond;
})(globalThis);
