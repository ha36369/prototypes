// 새 구역 다섯. 지하 둘, 하늘, 달, 우주. 구역마다 규칙이 하나씩 다르다
// echo 놀람 배수, soft 부딪힘 배수, rad 폭발 범위, fall 내려앉는 빠르기, embers 터진 자리가 타는 초, lift 맞은 층 위가 떠오름, debt 반품비 배수
Object.assign(W.CITY[0], { alt:0, place:'지상', debt:1, short:'화약고가 많다' }); Object.assign(W.CITY[1], { alt:0, place:'지상', debt:1, short:'높은 탑이 많다' }); Object.assign(W.CITY[2], { alt:0, place:'지상', debt:1, river:true, short:'강이 흐르고 집이 다닥다닥하다' });
W.CITY.push(
  { id:'lava', name:'용암 광산', alt:-2, place:'지하 40층', debt:1, embers:4, river:true, why:'금은 다 캤고 용암만 남았습니다. 다들 더워서 나갔습니다.', rule:'폭탄이 터진 자리가 4초 동안 타면서 둘레를 한 층씩 깎습니다.', short:'터진 자리가 4초 동안 탄다', shapes:['step','ragged','tower','ell'], park:1, fine:0, box:'금고', pool:['powder','powder','gym','bank'] },
  { id:'mall', name:'지하 상가', alt:-1, place:'지하 3층', debt:1, echo:2, why:'폐업 할인이 11년째입니다. 이제 정말 문을 닫습니다.', rule:'소리가 울려서 놀람이 두 배로 쌓입니다.', short:'놀람이 두 배로 쌓인다', shapes:['court','step','twin','houses'], park:1, fine:0, box:'금고', pool:['bank','agency','powder','agency'] },
  { id:'sky', name:'구름 마을', alt:1, place:'하늘', debt:1, soft:2, why:'구름이 흩어질 날짜가 잡혔습니다. 주민은 먼저 내려갔습니다.', rule:'벽이 폭신해서 부딪힘이 두 배로 쌓입니다.', short:'부딪힘이 두 배로 쌓인다', shapes:['houses','temple','court','twin'], park:2, fine:0, box:'금고', pool:['gym','bank','agency','powder'] },
  { id:'moon', name:'달 기지', alt:2, place:'달', debt:1, rad:.8, fall:2.6, why:'월세는 쌌지만 배달이 안 왔습니다. 모두 지구로 돌아갔습니다.', rule:'폭발 범위가 넓어집니다. 무너진 층은 천천히 내려앉습니다.', short:'폭발 범위가 넓다', shapes:['tower','twin','temple','ell'], park:1, fine:0, box:'금고', pool:['bank','powder','gym','bank'] },
  { id:'space', name:'우주 정거장', alt:3, place:'우주', debt:1, lift:true, why:'마지막 우주인이 불을 끄고 나갔습니다. 열쇠는 화분 밑에 있습니다.', rule:'맞은 층 위로는 모두 떠올라 사라집니다. 아래층을 노리세요.', short:'맞은 층 위가 모두 떠오른다', shapes:['tower','step','twin','court'], park:1, fine:0, box:'금고', pool:['bank','bank','gym','powder','agency'] }
);
Object.assign(W.MIX, { lava:{ h:[1,4], gap:.08, wear:.25 }, mall:{ h:[1,3], gap:.05, wear:.1 }, sky:{ h:[1,4], gap:.1, wear:.1 }, moon:{ h:[1,4], gap:.12, wear:.1 }, space:{ h:[2,5], gap:.04, wear:.08 } });
// 반품비 배수: [첫 출근, 그 뒤]. 봇이 구역마다 번 돈에 맞췄다
{ const D = { ruin:[1, 1], clean:[.75, 1], old:[.65, .85], lava:[.7, 1], mall:[.9, 1], sky:[.85, 1], moon:[1.2, 1.15], space:[1.2, 1.25] }; for (const q of W.CITY) q.debt = D[q.id]; }
if (typeof TA !== 'undefined') Object.assign(TA.PAL, {
  lava: { ink:'#1a0c10', void:'#2a1218', void2:'#3d1a1e', void3:'#5a2824', land:'#5a3a38', land2:'#6a4640', road:'#4e3e47', road2:'#5b4a54', line:'#ff9a3c', roof:['#c08a78','#ac7868','#cf9a82','#a06c62'], front:['#7e4c50','#71434a','#8a5654','#663c44'], win:'#ffa03c', deco:'#8a4a2a', rub:['#c08a78','#7e4c50','#ff9a3c','#3d1a1e'], water:'#ff6a1c', water2:'#ffd04a', ui:['#93231c','#ffffff','#f6c4b4','#ff8a2a','#ffd60a','#6d1612'] },
  mall: { ink:'#1b1d1f', void:'#2b2f33', void2:'#3a3f44', void3:'#4d5359', land:'#8a8678', land2:'#969283', road:'#a9a595', road2:'#b7b3a3', line:'#f4f1e4', roof:['#f2efe4','#dfe9e4','#f0e2cc','#e3e6ea'], front:['#7fa79a','#c58a6a','#7f9cb0','#b3a06a'], win:'#ffe08a', deco:'#e0553f', rub:['#f2efe4','#c58a6a','#7f9cb0','#4d5359'], ui:['#3d4247','#ffffff','#c9ced2','#f0453a','#ffd60a','#2a2e32'] },
  sky:  { ink:'#3a5a8a', void:'#8fcdf0', void2:'#bfe6fa', void3:'#ffffff', land:'#c4e8d4', land2:'#d6f2e2', road:'#dcecfa', road2:'#f2f9ff', line:'#ffffff', roof:['#ffd9e8','#fff0c2','#d8f0e0','#d6ecfa'], front:['#f0a8c4','#f0cf86','#9cd4b4','#8fc0e0'], win:'#5a7ab8', deco:'#ff9ab8', rub:['#ffd9e8','#fff0c2','#ffffff','#8fc0e0'], ui:['#2a6f9e','#ffffff','#c4e2f2','#f0453a','#ffe14a','#1c527a'] },
  moon: { ink:'#17191c', void:'#1d2024', void2:'#2f3439', void3:'#4b5158', land:'#8e9092', land2:'#9b9d9f', road:'#aaacad', road2:'#babcbd', line:'#ffffff', roof:['#f2f4fa','#e2e6f2','#fafafa','#d8deee'], front:['#b6babf','#a8acb1','#c4c7ca','#9ca0a6'], win:'#3fb8e8', deco:'#ff8a4a', rub:['#f2f4fa','#a8acb1','#8e9092','#2f3439'], ui:['#50565e','#ffffff','#d2d6da','#f0453a','#ffd60a','#383d44'] },
  space:{ ink:'#070b0e', void:'#0a1014', void2:'#16262e', void3:'#24505c', land:'#4c5a62', land2:'#58666e', road:'#647278', road2:'#728086', line:'#ffd86a', roof:['#dfe4e6','#ccd4d8','#e6e2d6','#bfcbd0'], front:['#7d8c94','#707f88','#94907f','#64747c'], win:'#ffd86a', deco:'#5fe0d0', rub:['#dfe4e6','#7d8c94','#94907f','#24505c'], ui:['#1f4a52','#ffffff','#b4d6da','#f0453a','#ffd60a','#143239'] }
});
/* 클리어 조건. 한 구역에 머무는 두 번의 철거 안에 이룬다. sum이면 두 번을 더하고, 아니면 한 번에 이뤄야 한다. v는 이번 철거의 값
   CHAIN 순서로 하나씩 열린다. 반품비를 못 갚아도 조건을 이루면 다음 구역은 열린다 */
W.CHAIN = ['ruin', 'clean', 'old', 'mall', 'lava', 'sky', 'moon', 'space'];
W.GOAL = {
  ruin:  { ic:'house', d:'두 번에 걸쳐 건물 *8채* 철거', n:8, u:'채', sum:true, v:s => s.razed.length },
  clean: { ic:'crush', d:'두 번에 걸쳐 건물 *6채*를 통째로 무너뜨리기', n:6, u:'채', sum:true, v:s => s.crushed },
  old:   { ic:'chain', d:'한 번에 *9번* 이어 터뜨리기', n:9, u:'번', v:s => s.best },
  mall:  { ic:'scare', d:'한 번의 철거에서 놀람 *30* 쌓기', n:30, u:'', v:s => s.tally ? Math.round(s.tally.scare) : s.pct, alt:'한 번의 철거에서 도시 *30%* 부수기' },
  lava:  { ic:'hammer', d:'한 번의 철거에서 도시 *45%* 부수기', n:45, u:'%', v:s => s.pct },
  sky:   { ic:'bump', d:'한 번의 철거에서 부딪힘 *22* 쌓기', n:22, u:'', v:s => s.tally ? Math.round(s.tally.crash) : s.pct, alt:'한 번의 철거에서 도시 *22%* 부수기' },
  moon:  { ic:'coin', d:'한 번의 철거에서 *2,500원* 벌기', n:2500, u:'원', v:s => Math.round(s.cash) },
  space: { ic:'hammer', d:'한 번의 철거에서 도시 *65%* 부수기', n:65, u:'%', v:s => s.pct }
};
if (typeof module !== 'undefined') module.exports = W;
