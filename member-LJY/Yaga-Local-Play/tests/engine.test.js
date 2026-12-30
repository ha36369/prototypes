'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine.js');
const A = require('../atelier.js');

const reload = state => JSON.parse(JSON.stringify(state));

function game(order = 0, skills) {
  const s = G.initial(order);
  assert.equal(s.phase, 'counter');
  if (skills) A.options(s, 1, skills, -1);
  G.accept(s);
  assert.equal(s.phase, 'day');
  return s;
}

function rejected(s, action) {
  const before = structuredClone(s);
  assert.throws(action);
  assert.deepEqual(s, before, '거절된 행동은 게임 상태를 바꾸면 안 됩니다.');
}

function runDay(s) {
  const turns = Math.max(...s.dolls.map(d => d.energy));
  for (let turn = 0; turn < turns; turn++) {
    assert.equal(s.phase, 'day');
    const before = s.dolls.map(d => d.energy);
    G.tick(s);
    assert.deepEqual(s.dolls.map(d => d.energy), before.map(e => Math.max(0, e - 1)));
  }
  assert.ok(s.dolls.every(d => d.energy === 0));
  assert.ok(['night', 'done'].includes(s.phase));
}

test('주문 접수 전과 작업 도중에는 다음 날로 넘길 수 없다', () => {
  const s = G.initial(0);
  rejected(s, () => G.tick(s));
  rejected(s, () => G.nextDay(s));
  G.accept(s);
  rejected(s, () => G.accept(s));
  G.tick(s);
  assert.ok(s.dolls.some(d => d.energy));
  rejected(s, () => G.nextDay(s));
  rejected(s, () => G.start(s));
});

test('출근한 인형의 에너지를 모두 써야 정산하고 조수 작업대에서 새날을 연다', () => {
  for (const order of [0, 1, 2]) {
    const s = game(order);
    assert.ok(s.dolls.every(d => Number.isInteger(d.max) && d.max >= 2 && d.max <= 5 && d.energy === d.max));
    runDay(s);
    assert.equal(s.phase, 'night');
    rejected(s, () => G.tick(s));
    G.nextDay(s);
    assert.equal(s.phase, 'bench');
    assert.equal(s.day, 2);
    rejected(s, () => G.tick(s));
    G.start(s);
    assert.equal(s.phase, 'day');
    assert.ok(s.dolls.every(d => d.energy === d.max));
  }
});

test('타일 배치는 경계, 겹침, 주문별 재고를 확인하고 회수한 도구를 돌려준다', () => {
  const s = game(0);
  rejected(s, () => G.plot(s, 0, 'cw'));
  rejected(s, () => G.plot(s, 12, 'solo'));
  rejected(s, () => G.place(s, 0, 'bed'));
  for (const i of [0, 1, 2]) G.plot(s, i, 'solo');
  rejected(s, () => G.plot(s, 3, 'solo'));
  G.place(s, 0, 'bed');
  rejected(s, () => G.place(s, 1, 'bed'));
  rejected(s, () => G.removePlot(s, 12));
  G.removePlot(s, 0);
  G.place(s, 1, 'bed');
  G.plot(s, 3, 'solo');
  assert.equal(s.board[1].tool, 'bed');
  const third = game(2);
  for (const i of [-1, 1.5, 4, 13, 25]) rejected(third, () => G.plot(third, i, 'orbit'));
});

test('큰 판 이동은 인형, 도구, 저주를 함께 옮기고 겹치는 목적지는 거절한다', () => {
  const s = game(1);
  rejected(s, () => G.movePlot(s, 7, 7));
  G.movePlot(s, 7, 0);
  assert.equal(s.dolls[0].pos, 0);
  assert.deepEqual([0, 1, 5, 6].map(i => s.board[i].tool), ['produce', 'craft', 'chair', 'prayer']);
  assert.ok([0, 1, 5, 6].every(i => s.board[i].anchor === 0 && s.board[i].curse === 1));
  assert.ok([7, 11, 12].every(i => !s.board[i]));
});

test('첫 턴이 지난 뒤에는 편집이 잠기고 턴마다 한 번만 인형을 이동하거나 맞바꾼다', () => {
  const s = game(0);
  G.tick(s);
  rejected(s, () => G.plot(s, 0, 'solo'));
  rejected(s, () => G.place(s, 7, null));
  rejected(s, () => G.movePlot(s, 13, 0));
  rejected(s, () => G.removePlot(s, 13));
  rejected(s, () => G.deploy(s, 0, 0));
  G.deploy(s, 0, 12);
  assert.deepEqual(s.dolls.map(d => d.pos), [12, 11, 7]);
  rejected(s, () => G.deploy(s, 1, 17));
  G.tick(s);
  G.deploy(s, 1, 17);
  assert.equal(s.dolls[1].pos, 17);
});

test('순행판은 매 턴, 역행판은 두 턴마다 반대 방향으로 돌고 황동판은 고정된다', () => {
  const s = game(1);
  for (const expected of [[7, 8, 17], [12, 13, 17], [11, 13, 17], [6, 14, 17]]) {
    G.tick(s);
    assert.deepEqual(s.dolls.map(d => d.pos), expected);
  }
});

test('공전판은 두 턴마다 인형을 반시계 방향으로 돌리고 중앙은 고정한다', () => {
  const s = game(2);
  G.changePlate(s, 11, 'orbit');
  G.deploy(s, 0, 5);
  assert.ok([5, 6, 7, 10, 11, 12, 15, 16, 17].every(i => s.board[i].curse === 2));
  for (const expected of [5, 15, 15, 17]) {
    G.tick(s);
    assert.equal(s.dolls[0].pos, expected);
    assert.equal(s.dolls[2].pos, 11);
  }
});

test('거울판은 가구만 좌우 반전하고 중앙 열과 기구에 막힌 가구를 고정한다', () => {
  const s = game(2);
  G.place(s, 13, null);
  G.place(s, 6, 'chair');
  G.place(s, 12, 'tent');
  G.place(s, 17, 'bed');
  const read = () => [5, 6, 7, 10, 11, 12, 15, 16, 17].map(i => s.board[i].tool);
  const initial = read();
  G.tick(s);
  assert.deepEqual(read(), [null, 'chair', 'chair', 'tent', 'clean', 'bed', 'produce', 'craft', 'bed']);
  assert.equal(s.dolls[0].pos, 6);
  G.tick(s);
  assert.deepEqual(read(), initial);
});

test('재봉 없이 만든 생산품은 작업자에게 남고 향과 황금실은 다음 기도에만 적용된다', () => {
  const s = game(0, ['polish', 'echo']);
  G.deploy(s, 2, 17);
  G.tick(s);
  // 대각선 작업대의 엇갈린 톱니로 (기본 3 + 1) × 황동판 1.25
  assert.deepEqual(s.dolls.map(d => d.material), [5, 0, 0]);
  assert.equal(s.dolls[2].incense, false, '같은 턴에 다른 인형이 만든 재료를 쓸 수 없다');
  G.deploy(s, 0, 17);
  G.tick(s);
  assert.equal(s.dolls[0].incense, true);
  assert.equal(s.dolls[0].material, 3);
  G.deploy(s, 0, 12);
  const before = s.faith;
  G.tick(s);
  // 단추의 기도 8, 의자 +1, 황동판 ×1.25, 향 ×2. 황금실 연쇄는 배율 적용 후 +8.
  assert.equal(s.faith - before, Math.round(9 * 1.25 * 2) + 8);
  assert.equal(s.dolls[0].incense, false);
  assert.equal(s.dolls[0].thread, 0);
});

test('집중 차를 만들면 집중력이 오르고 실패한 제작에는 재료가 들지 않는다', () => {
  const s = game();
  G.recipe(s, 17, 'tea');
  rejected(s, () => G.recipe(s, 11, 'charm'));
  G.deploy(s, 0, 17);
  G.tick(s);
  assert.equal(s.dolls[0].material, 0);
  G.deploy(s, 0, 11);
  G.tick(s);
  const d = s.dolls[0];
  const before = d.material;
  d.focus = 2;
  G.deploy(s, 0, 17);
  G.tick(s);
  assert.equal(d.material, before - 2);
  assert.equal(d.focus, 5);
});

test('가구는 휴식 후 한 번만 작업을 1.5배로 높이고 의자는 이웃 기도대도 강화한다', () => {
  for (const [key, recovery] of [['chair', 1], ['bed', 2], ['tent', 1]]) {
    const s = game(0, ['polish', 'weave']);
    if (key !== 'chair') G.place(s, 7, key);
    const d = s.dolls[1];
    d.focus = 3;
    G.deploy(s, 1, 7);
    G.tick(s);
    assert.equal(d.focus, 3 + recovery);
    G.deploy(s, 1, 12);
    const base = (key === 'chair' ? 11 : 10) * 1.25;
    const before = s.faith;
    G.tick(s);
    assert.equal(s.faith - before, Math.round(base * 1.5));
    const after = s.faith;
    G.tick(s);
    assert.equal(s.faith - after, Math.round(base));
  }
});

test('집중이 낮으면 생산량과 신앙이 모두 줄어든다', () => {
  const strong = game(), tired = game();
  for (const d of tired.dolls) d.focus = 1;
  G.tick(strong);
  G.tick(tired);
  assert.ok(tired.faith < strong.faith);
  assert.ok(tired.dolls[0].material < strong.dolls[0].material);
});

test('빈칸 회복은 부적과 이웃 가구에 따라 달라지며 저장 후에도 같은 확률 판정을 얻는다', () => {
  const s = game();
  const d = s.dolls[0];
  G.plot(s, 16, 'solo');
  G.recipe(s, 17, 'charm');
  G.tick(s);
  G.deploy(s, 0, 17);
  G.tick(s);
  assert.equal(d.charm, true);
  G.deploy(s, 0, 16);
  assert.equal(G.recoveryChance(s, d), 50);

  const state = game();
  const actor = state.dolls[1];
  G.place(state, 12, null);
  assert.equal(G.recoveryChance(state, actor), 10);
  G.place(state, 11, 'tent');
  assert.equal(G.recoveryChance(state, actor), 45);
  G.place(state, 13, 'bed');
  assert.equal(G.recoveryChance(state, actor), 60);
  // 고정된 난수열로 확률 판정을 재현한다. 첫 값은 10%와 60% 사이이다.
  state.seed = 0;
  actor.focus = 0;
  const bare = reload(state);
  G.place(bare, 11, null);
  G.place(bare, 13, null);
  G.tick(bare);
  assert.equal(bare.dolls[1].focus, 0);
  G.tick(state);
  assert.equal(actor.focus, 1);
  const loaded = reload(state);
  runDay(state);
  runDay(loaded);
  assert.deepEqual(loaded, state);
  assert.ok(actor.focus > 0);
});

test('한 판의 모든 칸에 저주가 공유되고 청소가 같은 턴의 기도에 반영된다', () => {
  const dirty = game(2), cleaned = game(2);
  G.deploy(dirty, 2, 3);
  G.tick(dirty);
  G.tick(cleaned);
  const cells = G.area(5, 'mirror');
  assert.ok(cells.every(i => dirty.board[i].curse === 2));
  assert.ok(cells.every(i => cleaned.board[i].curse < 2));
  assert.ok(cleaned.faith > dirty.faith);
});

test('첫 손님의 저주는 둘째 날부터 이웃 타일의 정화 솔로 매일 지울 수 있다', () => {
  const s = game();
  G.deploy(s, 2, 13);
  assert.equal(s.board[12].curse, 0);
  runDay(s);
  for (let day = 2; day <= G.order(s).days; day++) {
    G.nextDay(s);
    assert.equal(s.faith, 0);
    assert.equal(s.board[12].curse, 1);
    G.start(s);
    G.tick(s);
    assert.equal(s.board[12].curse, 0);
    runDay(s);
  }
  assert.equal(s.phase, 'done');
  assert.ok(s.history.every(h => h.ok));
  assert.equal(s.history.length, G.order(s).days);
  rejected(s, () => G.nextDay(s));
});

test('세 주문의 모든 턴은 JSON 저장을 거쳐도 동일한 배치와 일별 정산을 재현한다', () => {
  for (const index of [0, 1, 2]) {
    const s = game(index);
    let saved = reload(s);
    for (let day = 1; day <= G.order(s).days; day++) {
      if (day > 1) {
        for (const state of [s, saved]) {
          G.nextDay(state);
          G.start(state);
        }
      }
      const turns = Math.max(...s.dolls.map(d => d.max));
      for (let t = 0; t < turns; t++) {
        G.tick(s);
        saved = reload(saved);
        G.tick(saved);
        assert.deepEqual(saved, s);
        assert.equal(new Set(s.dolls.map(d => d.pos)).size, s.dolls.length);
        assert.ok(s.dolls.every(d => s.board[d.pos]));
      }
      assert.equal(s.history.length, day);
      assert.equal(s.history.at(-1).faith, s.faith);
    }
    assert.equal(s.phase, 'done');
  }
});


test('어제의 교대와 물품 선택을 재생해도 오늘의 저주와 집중을 사용한다', () => {
  const s=game();
  G.recipe(s,17,'tea');
  G.tick(s);
  G.deploy(s,1,7);
  G.tick(s);
  G.deploy(s,0,17);
  G.tick(s);
  G.tick(s);
  G.nextDay(s);
  G.start(s);
  G.recipe(s,17,'charm');
  const prior=s.history[0].log;
  while(s.phase==='day'){
    const i=s.turn;
    G.follow(s);
    assert.deepEqual(s.dolls.map(d=>d.pos),prior[i].positions);
    assert.equal(s.board[17].recipe,'tea');
    G.tick(s);
    // 방울의 전날 휴식(×1.5)과 오늘의 저주(×0.8)가 모두 반영된다.
    if(!i)assert.equal(s.faith,Math.round(11*1.25*1.5*.8));
  }
  assert.equal(s.history.length,2);
});

test('판이 빠져 동선을 반복할 수 없으면 에너지와 위치를 유지한다', () => {
  const s=game();
  runDay(s);
  G.nextDay(s);
  G.start(s);
  G.deploy(s,1,13);
  G.removePlot(s,12);
  rejected(s,()=>G.follow(s));
});

test('세 손님 특급 납품 동선을 기본 자원으로 재현한다', () => {
  require('../demos.js');
  const result=[0,1,2].map(index=>globalThis.Demos.example(index));
  assert.deepEqual(result.map(s=>s.faith),[71,107,146]);
  assert.ok(result.every(s=>s.result==='특급 납품'&&s.dolls.every(d=>!d.energy)));
});
