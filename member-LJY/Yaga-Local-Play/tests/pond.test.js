'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine.js');
const A = require('../atelier.js');

function accept(order, rank, skills) {
  const s = G.initial(order);
  A.options(s, rank, skills, -1);
  G.accept(s);
  return s;
}

function startAt(s, positions) {
  positions.forEach((cell, id) => G.deploy(s, id, cell));
}

// Only the first turn permits free placement. Each later pair is one move or swap.
function route(s, positions, ...moves) {
  startAt(s, positions);
  G.tick(s);
  for (const move of moves) {
    if (move) G.deploy(s, ...move);
    G.tick(s);
  }
  assert.equal(G.left(s), 0);
}

function deliver(order, rank, skills, playDay) {
  const s = accept(order, rank, skills);
  for (let day = 1; day <= G.order(s).days; day++) {
    if (day > 1) {
      G.nextDay(s);
      G.start(s);
    }
    assert.equal(A.trial(s).got, 0);
    playDay(s);
  }
  assert.equal(s.phase, 'done');
  assert.deepEqual(s.lab.parts, []);
  assert.equal(s.lab.seal, -1);
  assert.ok(s.history.at(-1).trial.done);
  assert.ok(s.history.at(-1).ok);
  assert.ok(s.lab.book[order].won);
}

function lilyBridge(s) {
  if (s.day === 1) {
    G.plot(s, 12, 'solo');
    G.place(s, 12, 'clean');
    G.place(s, 7, 'prayer');
    G.place(s, 8, 'chair');
  }
  route(s, [6, 7, 12], [0, 7], [1, 7], [0, 7]);
}

function twoIncenses(s) {
  if (s.day === 1) {
    G.plot(s, 12, 'solo');
    G.place(s, 12, 'prayer');
    G.place(s, 7, 'chair');
    G.place(s, 11, 'clean');
    route(s, [17, 12, 11], null, [0, 16], [0, 6]);
  } else if (s.day === 2) {
    // 방울은 첫날 단추의 재봉으로 받은 두 타래를 쓴다.
    route(s, [6, 12, 11], null, [1, 16], [1, 7]);
  } else {
    assert.ok(s.dolls[0].incense && s.dolls[1].incense);
    route(s, [12, 7, 11], [1, 12], [0, 12], [1, 12]);
  }
}

function oppositeWheels(s) {
  const brush = s.day % 2 ? 16 : 18;
  if (s.day === 1) {
    G.place(s, 6, 'craft');
    G.recipe(s, 6, 'tea');
    G.place(s, 13, 'craft');
    G.place(s, 11, 'prayer');
    G.place(s, 14, 'prayer');
    G.place(s, 9, 'chair');
    G.place(s, 19, 'bed');
  } else {
    G.place(s, s.day % 2 ? 18 : 16, null);
    G.place(s, brush, 'clean');
  }
  assert.equal(s.board[5].curse, s.day % 2 ? 2 : 0);
  assert.equal(s.board[8].curse, s.day % 2 ? 0 : 2);
  // 앞 이틀은 방울의 집중을 회복하고 마감일에는 한 번 더 합주한다.
  route(s, [5, 8, brush], [1, 13], null, s.day < 3 ? [1, 19] : [0, 11], [0, 14]);
}

function twinWheels(s) {
  if (s.day === 1) {
    G.changePlate(s, 8, 'cw');
    G.plot(s, 12, 'solo');
    G.place(s, 12, 'tent');
    G.place(s, 6, 'craft');
    G.recipe(s, 6, 'tea');
    G.place(s, 9, 'craft');
    G.place(s, 11, 'prayer');
    G.place(s, 14, 'prayer');
    G.place(s, 13, 'chair');
    G.place(s, 19, 'bed');
  }
  route(s, [5, 8, 16], [2, 11], null, [0, 11], [0, 11]);
}

test('퐁닙은 정화 솔을 중심에 두고 교대하거나 재봉으로 별빛 향을 비축해 납품한다', () => {
  deliver(11, 1, ['polish', 'echo'], lilyBridge);
  deliver(11, 1, ['weave', 'care'], twoIncenses);
  deliver(11, 2, ['polish', 'echo'], lilyBridge);
});

test('나붐은 역행판에서 직접 옮기거나 순행판 두 장의 회전으로 동시 제작한다', () => {
  deliver(12, 1, ['polish', 'echo'], oppositeWheels);
  deliver(12, 1, ['care', 'echo'], twinWheels);
  deliver(12, 2, ['polish', 'echo'], oppositeWheels);
});

test('퐁닙은 어제 조건을 채웠어도 마감일에 저주가 사라진 판을 다시 닦으면 세지 않는다', () => {
  const s = accept(11, 0, ['polish', 'echo']);
  assert.ok(G.anchors(s).every(p => p.curse === 1));
  for (let day = 1; day < G.order(s).days; day++) {
    lilyBridge(s);
    assert.ok(A.trial(s).done);
    G.nextDay(s);
    G.start(s);
  }
  G.movePlot(s, 12, 0);
  route(s, [6, 7, 0], [0, 7], [1, 7], [0, 7]);
  assert.equal(A.trial(s).got, 1);
  assert.ok(s.history.at(-1).ok);
  assert.equal(s.result, '납품 실패');
});

test('나붐은 두 작업대 중 한 곳에서 제작에 실패하거나 같은 물품 두 개를 만들면 세지 않는다', () => {
  const s = accept(12, 1, ['polish', 'echo']);
  G.place(s, 6, 'craft');
  G.place(s, 13, 'craft');
  startAt(s, [5, 8, 16]);
  G.tick(s);
  const failed = G.copy(s);
  G.recipe(failed, 13, 'tea');
  G.deploy(failed, 2, 13);
  assert.equal(G.tick(failed).filter(l => l.crafted).length, 1);
  assert.equal(A.trial(failed).got, 0);
  G.deploy(s, 1, 13);
  assert.equal(G.tick(s).filter(l => l.crafted).length, 2);
  assert.equal(A.trial(s).got, 0);
});

test('연못 손님 둘은 처음 배치 그대로 끝까지 가동하면 납품할 수 없다', () => {
  for (const order of [11, 12]) {
    const s = accept(order, 0, ['polish', 'echo']);
    do {
      if (s.phase === 'night') {
        A.pick(s, s.lab.offers[0]);
        G.nextDay(s);
        G.start(s);
      }
      while (G.left(s)) G.tick(s);
    } while (s.phase === 'night');
    assert.equal(s.result, '납품 실패');
    assert.ok(s.history.every(h => h.trial.got === 0));
  }
});
