'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine.js');
const A = require('../atelier.js');

function accept(order, rank = 1, skills = ['polish', 'echo']) {
  const s = G.initial(order);
  A.options(s, rank, skills, -1);
  G.accept(s);
  return s;
}

function wind(s) {
  while (G.left(s)) G.tick(s);
}

function advance(s) {
  G.nextDay(s);
  G.start(s);
}

test('모든 특기 쌍과 난이도에서 부품을 매일 골라도 초기 보드 자동 가동만으로는 후반 입문을 통과하지 못한다', () => {
  const skills = Object.keys(A.skills);
  for (let order = 7; order <= 10; order++) {
    for (const rank of order >= 9 ? [0, 1, 2] : [1]) {
      for (const [i, first] of skills.entries()) {
        for (const second of skills.slice(i + 1)) {
          const s = accept(order, rank, [first, second]);
          wind(s);
          while (s.phase === 'night') {
            A.pick(s, s.lab.offers[0]);
            advance(s);
            wind(s);
          }
          assert.equal(s.lab.parts.length, G.order(s).days - 1);
          assert.ok(s.history.every(h => !h.trial.done));
          assert.equal(s.result, '납품 실패');
          assert.equal(s.lab.book[order].won, false);
          assert.equal(s.newSeal, false);
        }
      }
    }
  }
});

test('다섯 번째 주문에서 어제의 쉼터 합주가 오늘의 점수 초과와 합쳐지지 않는다', () => {
  const s = accept(7);
  G.place(s, 7, 'prayer');
  G.place(s, 8, 'bed');
  G.deploy(s, 0, 7);
  wind(s);
  assert.ok(A.trial(s).done);
  advance(s);
  G.place(s, 8, null);
  wind(s);
  assert.ok(s.history[0].trial.done);
  assert.ok(s.history[1].faith > s.history[1].goal);
  assert.ok(s.lab.chains.some(c => c.name === '합주'));
  assert.equal(s.history[1].trial.got, 0);
  assert.equal(s.result, '납품 실패');
});

test('여우의 정화 부탁과 목표 점수를 채워도 휴식 후 기도 한 번으로는 부족하다', () => {
  const s = accept(8);
  G.place(s, 12, 'prayer');
  G.place(s, 17, 'bed');
  G.place(s, 13, 'clean');
  G.deploy(s, 2, 13);
  G.deploy(s, 1, 12);
  wind(s);
  advance(s);
  G.deploy(s, 0, 12);
  wind(s);
  const record = s.history.at(-1);
  assert.ok(record.task.done && record.faith > record.goal);
  assert.equal(record.trial.got, 1);
  assert.equal(record.trial.need, 2);
  assert.equal(s.result, '납품 실패');
});

test('순행판에서 황금실만 발동하거나 기도 두 번만 겹친 경우에는 황금실 합주가 아니다', () => {
  const s = accept(9);
  G.place(s, 7, 'craft');
  G.place(s, 12, 'prayer');
  G.place(s, 8, 'prayer');
  G.deploy(s, 0, 6);
  const voices = G.copy(s);
  G.deploy(voices, 0, 12);
  G.deploy(voices, 1, 8);
  G.tick(voices);
  assert.ok(voices.lab.chains.some(c => c.name === '합주'));
  assert.equal(A.trial(voices).got, 0);
  wind(s);
  assert.ok(s.lab.chains.some(c => c.name === '황금실'));
  assert.equal(A.trial(s).got, 0);
});

test('거울판의 가구가 기도 직후 사라져도 그 순간 완성했던 쉼터의 황금실을 기록한다', () => {
  const s = accept(10);
  // A2 mirrors to C2 while C4's workbench keeps the A4 chair in place.
  G.place(s, 15, 'chair');
  G.place(s, 16, 'produce');
  G.place(s, 17, 'craft');
  G.place(s, 5, 'chair');
  G.place(s, 10, 'prayer');
  G.deploy(s, 0, 16);
  G.tick(s);
  G.deploy(s, 0, 17);
  G.tick(s);
  assert.deepEqual(A.formation(s, 10).cells, [10, 5, 15]);
  G.deploy(s, 0, 10);
  G.tick(s);
  assert.ok(A.trial(s).done);
  assert.equal(A.formation(s, 10), null);
  assert.equal(s.board[7].tool, 'chair');
});

test('마감일 재도전은 전날 선택과 아침 보드를 복구하고 수정한 외형과 누적 기록을 보존한다', () => {
  const s = accept(7);
  assert.throws(() => G.retryFinal(s));
  wind(s);
  assert.throws(() => G.retryFinal(s));
  const part = s.lab.offers[0];
  A.pick(s, part);
  advance(s);
  const morning = G.copy(s);
  G.place(s, 7, 'prayer');
  G.deploy(s, 0, 7);
  wind(s);
  assert.equal(s.result, '납품 실패');
  s.look = {hair: 2, eye: 4, face: 1};
  s.lab.quiet = true;
  const restored = G.retryFinal(G.copy(s));
  assert.equal(restored.phase, 'day');
  assert.equal(restored.day, G.order(s).days);
  assert.equal(restored.turn, 0);
  assert.equal(restored.faith, 0);
  assert.deepEqual(restored.dolls, morning.dolls);
  assert.deepEqual(restored.board, morning.board);
  assert.deepEqual(restored.history, morning.history);
  assert.deepEqual(restored.lab.parts, [part]);
  assert.deepEqual(restored.lab.book, s.lab.book);
  assert.deepEqual(restored.look, s.look);
  assert.equal(restored.lab.quiet, true);
  assert.equal(A.trial(restored).got, 0);
  G.place(restored, 7, 'prayer');
  G.place(restored, 8, 'bed');
  G.deploy(restored, 0, 7);
  wind(restored);
  assert.equal(restored.result, '납품 성공');
  assert.equal(restored.lab.book[7].visits, 2);
  assert.ok(restored.lab.book[7].won);
  assert.throws(() => G.retryFinal(restored));
});

test('동선 미리보기는 실제 회전과 가구 반전을 따르고 작업 상태를 바꾸지 않는다', () => {
  for(const [order,id,cell] of [[9,0,6],[1,1,8],[10,0,10]]){
    const s=accept(order);
    if(order===9){G.place(s,7,'craft');G.place(s,12,'prayer');}
    const before=G.copy(s);
    const predicted=G.forecast(s,id,cell);
    assert.deepEqual(s,before);
    assert.equal(predicted.length,s.dolls[id].max);
    G.deploy(s,id,cell);
    for(const step of predicted){
      assert.equal(step.turn,s.turn+1);
      assert.equal(step.pos,s.dolls[id].pos);
      assert.equal(step.tool,s.board[step.pos].tool);
      G.tick(s);
    }
    assert.deepEqual(G.forecast(s,id),[]);
  }
});
