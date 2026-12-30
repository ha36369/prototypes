// Free orders on the upper floors. Only completed actions count before movement.
(function(root){
'use strict';
const raven={
 guest:'종깃',sprite:10,title:'향을 품은 종소리',days:3,target:95,energy:[4,5,3],
 request:'푹 쉰 인형이 향을 피우면 종소리가 멀리 퍼진대요.',
 trait:'매일 인형이 선 판에 한 체당 저주 +1',
 trial:{name:'휴식과 향을 겹쳐 기도',need:1,
   tip:'한 인형이 휴식 효과와 별빛 향을 모두 지닌 채 기도하세요.',
   hint:'순행판을 따라 실 잣는 틀, 작업대, 가구, 기도대를 놓아 보세요. 전날 만든 향을 지닌 채 아침에 쉬어도 좋아요.'},
 tasks:['craft','wash','boost'],
 layout:[[0,'cw'],[2,'mirror'],[10,'solo'],[11,'solo'],[16,'solo']],
 stock:{cw:1,ccw:1,mirror:1,orbit:1,solo:4},
 supply:{prayer:2,produce:1,craft:1,clean:2,bed:1,chair:2,tent:1},
 setup:{0:'produce',7:'bed',9:'chair',11:'clean',12:'tent'},positions:[5,7,11],
 afflict(s,p){return s.dolls.filter(d=>s.board[d.pos].anchor===p.anchor).length;},
 check(s,lines){return lines.some(l=>l.incensed&&l.rested&&s.board[l.from].tool==='prayer');}
};
const dragon={
 guest:'불꼬',sprite:11,title:'쌍둥이 불씨',days:4,target:96,energy:[5,5,4],
 request:'두 인형이 저마다 엮은 황금실로 불씨를 하나씩 깨워 주세요.',
 trait:'매일 기구가 둘 이상인 판에 저주 +2',
 trial:{name:'두 인형의 황금실',need:2,
   tip:'같은 날 두 인형이 각각 생산, 제작, 기도를 차례로 마치세요. 동시에 완성해도 돼요.',
   hint:'두 판을 순행판으로 맞춰 나란히 돌리거나, 한 인형은 직접 움직여 황동판에서 기도를 마쳐 보세요.'},
 tasks:['combo','duet','wash','spin'],
 layout:[[0,'cw'],[3,'ccw'],[2,'solo'],[7,'solo'],[11,'orbit'],[15,'solo'],[19,'solo']],
 stock:{cw:2,ccw:1,orbit:1,mirror:1,solo:5},
 supply:{prayer:3,produce:2,craft:2,clean:2,bed:1,chair:2,tent:1},
 setup:{0:'produce',3:'produce',5:'chair',9:'bed',7:'clean',16:'tent',18:'chair'},positions:[5,9,7],
 afflict(s,p){
   const tools=s.board.filter(c=>c?.anchor===p.anchor&&c.tool&&!root.G.isRest(c.tool));
   return tools.length>=2?2:0;
 },
 // Each chain takes at least three actions. Even a five-energy doll can only finish one.
 check(s,lines){return lines.filter(l=>l.woven&&s.board[l.from].tool==='prayer').length;}
};
root.Belfry=[raven,dragon];
if(typeof module!=='undefined')module.exports=root.Belfry;
})(globalThis);
