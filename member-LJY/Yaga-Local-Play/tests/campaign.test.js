'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine.js');
const A = require('../atelier.js');

const reload = state => JSON.parse(JSON.stringify(state));

function lesson(level, profile) {
  const s = G.initial(3 + level, undefined, profile);
  assert.equal(A.level(s), level);
  return s;
}

function finishDay(s) {
  const turns = Math.max(...s.dolls.map(d => d.energy));
  for (let i = 0; i < turns; i++) G.tick(s);
  assert.equal(G.left(s), 0);
  assert.equal(s.phase, s.day === G.order(s).days ? 'done' : 'night');
}

// Build once, then run only the moves a player can perform in the workshop.
function prepareTrial(s) {
  const placements = {
    7: [[7, 'prayer'], [8, 'bed']],
    8: [[12, 'prayer'], [13, 'clean'], [17, 'bed']],
    9: [[7, 'craft'], [12, 'prayer'], [8, 'prayer']],
    10: [[5, 'chair'], [7, 'chair'], [6, 'prayer'], [16, 'craft'], [12, 'tent']]
  };
  for (const [cell, tool] of placements[s.order]) G.place(s, cell, tool);
}

function runTrialDay(s) {
  const [start, ...moves] = {
    7: [[7,12,6]],
    8: [[7,12,13], [0,12], [1,12]],
    9: [[6,8,17]],
    10: [[15,8,11], [0,16], [0,6], s.day === 1 ? [1,5] : s.day === 2 ? [0,5] : null]
  }[s.order];
  start.forEach((pos, id) => G.deploy(s, id, pos));
  while (G.left(s)) {
    const move = moves[s.turn - 1];
    if (move) G.deploy(s, ...move);
    G.tick(s);
  }
}

test('첫 주문은 한 인형이 에너지 두 칸을 써야 끝나고 납품한 뒤에만 다음 손님이 열린다', () => {
  const first = lesson(0);
  assert.deepEqual(G.available(first.lab), [3]);
  assert.equal(first.dolls.length, 1);
  assert.equal(G.left(first), 2);
  G.accept(first);
  const failed = reload(first);
  finishDay(failed);
  assert.equal(failed.result, '납품 실패');
  assert.deepEqual(G.available(failed.lab), [3]);

  G.deploy(first, 0, 12);
  G.tick(first);
  assert.equal(G.left(first), 1);
  assert.equal(first.phase, 'day');
  assert.deepEqual(G.available(first.lab), [3]);
  const restored = reload(first);
  G.tick(restored);
  assert.equal(restored.phase, 'done');
  assert.ok(restored.lab.book[3].won);
  assert.deepEqual(G.available(restored.lab), [3, 4]);
  assert.deepEqual(restored.lab.chains, []);
  assert.deepEqual(restored.lab.offers, []);
  assert.equal(A.task(restored), null);
});

test('두 번째 주문의 침대는 기도대 양쪽 가구 조합을 완성하고 신앙을 높인다', () => {
  const s = lesson(1);
  G.accept(s);
  const plain = reload(s);
  assert.equal(A.formation(plain, 12), null);
  G.place(s, 13, 'bed');
  assert.deepEqual(A.formation(s, 12).cells, [12, 11, 13]);
  finishDay(plain);
  finishDay(s);
  assert.ok(s.faith > plain.faith);
  assert.ok(s.lab.book[4].won);
  assert.deepEqual(s.lab.chains, []);
});

test('세 번째 주문에서는 인형 하나가 세 번의 자동 이동으로 황금실을 발동한다', () => {
  const s = lesson(2);
  G.accept(s);
  G.deploy(s, 0, 6);
  G.tick(s);
  assert.equal(s.dolls[0].thread, 1);
  assert.equal(s.dolls[0].pos, 7);
  G.tick(s);
  assert.equal(s.dolls[0].thread, 2);
  assert.equal(s.dolls[0].pos, 12);
  const restored = reload(s);
  G.tick(restored);
  assert.equal(restored.phase, 'done');
  assert.deepEqual(restored.lab.chains, [{name:'황금실', value:8, turn:3}]);
  assert.ok(restored.lab.book[5].won);
  assert.equal(A.task(restored), null);
});

test('네 번째 주문의 정화와 화음은 실제 저주 감소와 합주 때 함께 적용된다', () => {
  const s = lesson(3);
  A.options(s, 1, ['polish', 'echo'], -1);
  G.accept(s);
  assert.equal(s.board[12].curse, 1);
  G.deploy(s, 0, 11);
  G.tick(s);
  assert.equal(s.board[12].curse, 0);
  assert.deepEqual(s.lab.chains.map(c => [c.name, c.value]), [['정화', 3], ['합주', 10]]);
  G.tick(s);
  assert.deepEqual(s.lab.chains.map(c => c.name), ['정화', '합주', '합주']);
});

test('여덟 주문을 권장 동선으로 연속 납품하면 저장과 주문 변경 후에도 진행을 유지하고 자유 주문 일곱 개를 연다', () => {
  const look = {hair:2, face:1, eye:4};
  let profile = lesson(0).lab;
  const expected = [3];
  for (let i = 3; i <= 10; i++) {
    assert.deepEqual(G.available(profile), expected);
    const s = G.initial(i, look, profile);
    assert.deepEqual(s.lab.book, profile.book);
    if (i === 6) A.options(s, 1, ['polish', 'echo'], -1);
    if (i >= 6) assert.deepEqual(s.lab.skills, ['polish', 'echo']);
    G.accept(s);
    if (i === 3) G.deploy(s, 0, 12);
    if (i === 4) G.place(s, 13, 'bed');
    if (i === 5) G.deploy(s, 0, 6);
    if (i === 6) G.deploy(s, 0, 11);
    if (i >= 7) prepareTrial(s);
    for (let day = 1; day <= G.order(s).days; day++) {
      if (day > 1) {
        G.nextDay(s);
        G.start(s);
      }
      if (i < 7) finishDay(s);
      else runTrialDay(s);
    }
    assert.ok(s.lab.book[i].won, G.order(s).title);
    assert.equal(s.lab.book[i].visits, 1);
    assert.deepEqual(s.lab.parts, []);
    assert.deepEqual(s.look, look);
    assert.equal(profile.book[i], undefined);
    profile = reload(s.lab);
    if (i < 10) expected.push(i + 1);
  }
  assert.deepEqual(G.available(profile), [...expected, 0, 1, 2, 11, 12, 13, 14]);
  for (let i = 0; i < 3; i++) assert.equal(A.level(G.initial(i)), 7);
});

test('특기는 네 번째, 난이도는 일곱 번째 주문부터 설정할 수 있고 이전 주문에서는 효과를 차단한다', () => {
  const previous = G.initial(0);
  const pair = ['polish', 'echo'];
  A.options(previous, 2, pair, -1);
  for (let level = 0; level <= 7; level++) {
    const s = lesson(level, previous.lab);
    if (level < 3) {
      assert.throws(() => A.options(s, 1, pair, -1));
      for (const key of Object.keys(A.skills)) assert.equal(A.has(s, key), false);
    } else {
      A.options(s, 1, pair, -1);
      assert.ok(A.has(s, 'polish') && A.has(s, 'echo'));
    }
    if (level < 6) {
      for (const rank of [0, 2]) assert.throws(() => A.options(s, rank, s.lab.skills, -1));
      assert.equal(A.target(s, G.order(s)), G.order(s).target);
    } else {
      A.options(s, 2, pair, -1);
      assert.ok(A.target(s, G.order(s), G.order(s).days) > G.order(s).target);
    }
  }
});

test('다섯 번째 주문부터 밤마다 후보를 뽑고 여섯 번째부터 부탁과 추가 보상을 제공한다', () => {
  for (let level = 0; level <= 7; level++) {
    const s = lesson(level);
    G.accept(s);
    if (level >= 4) assert.ok(G.order(s).days > 1);
    for (let day = 1; day <= G.order(s).days; day++) {
      const t = A.task(s);
      if (level < 5) assert.equal(t, null);
      else assert.ok(t.name && t.need > 0 && t.got === 0);
      finishDay(s);
      if (level < 5) {
        assert.equal(s.lab.chains.some(c => c.name === '마지막 부탁'), false);
        assert.throws(() => A.reroll(s));
      }
      if (level >= 4 && s.phase === 'night') {
        assert.equal(new Set(s.lab.offers).size, 3);
        assert.ok(s.lab.offers.every(k => A.relics[k] && !s.lab.parts.includes(k)));
        if (level === 4) assert.ok(s.lab.offers.every(k => G.order(s).pool.includes(k)));
        const key = s.lab.offers[0];
        A.pick(s, key);
        G.nextDay(s);
        assert.ok(A.has(s, key));
        G.start(s);
      } else {
        assert.deepEqual(s.lab.offers, []);
        if (s.phase === 'night') {
          G.nextDay(s);
          G.start(s);
        }
      }
    }
  }
});

test('여섯 번째 주문에서 휴식 부탁을 달성하면 한 번 더 뽑고 마지막 정화 부탁은 신앙으로 돌려받는다', () => {
  const s = lesson(5);
  G.accept(s);
  prepareTrial(s);
  assert.equal(A.task(s).key, 'rest');
  runTrialDay(s);
  assert.ok(A.task(s).done);
  A.reroll(s);
  assert.throws(() => A.reroll(s));
  G.nextDay(s);
  G.start(s);
  assert.equal(A.task(s).key, 'wash');
  runTrialDay(s);
  assert.ok(A.task(s).done);
  assert.deepEqual(s.lab.chains.filter(c => c.name === '마지막 부탁').map(c => c.value), [5]);
});

test('후반 네 주문은 고난도에서도 배치와 동선만으로 매일 조건을 충족할 수 있다', () => {
  for (let i = 7; i <= 10; i++) {
    const s = G.initial(i);
    A.options(s, i >= 9 ? 2 : 1, ['polish', 'echo'], -1);
    G.accept(s);
    prepareTrial(s);
    for (let day = 1; day <= G.order(s).days; day++) {
      if (day > 1) {
        G.nextDay(s);
        assert.equal(A.trial(s).got, 0);
        assert.ok(s.history.at(-1).trial.done);
        G.start(s);
      }
      runTrialDay(s);
      const record = s.history.at(-1);
      assert.ok(record.faith >= record.goal, G.order(s).title);
      assert.equal(record.trial.got, record.trial.need);
      assert.deepEqual(record.trial, A.trial(s));
    }
    assert.equal(s.phase, 'done');
    assert.ok(s.lab.book[i].won);
    assert.deepEqual(s.lab.parts, []);
    assert.equal(s.lab.seal, -1);
    assert.throws(() => G.retryFinal(s));
  }
});

test('기념품은 마지막 수업부터 같은 손님의 입문 또는 자유 주문 납품 기록으로 장착한다', () => {
  const pair = ['polish', 'echo'];
  for (let seal = 0; seal < 3; seal++) {
    for (const order of [seal, 8 + seal]) {
      const profile = G.initial(0).lab;
      profile.book[order] = {won:true, visits:1, rank:1, best:80};
      const earlier = lesson(6, profile);
      assert.throws(() => A.options(earlier, 1, pair, seal));
      const s = lesson(7, profile);
      assert.ok(A.unlockedSeal(s, seal));
      assert.ok(!A.unlockedSeal(s, (seal + 1) % 3));
      A.options(s, 1, pair, seal);
      G.accept(s);
      if (seal === 0) assert.ok(s.dolls.every(d => d.material === 2));
      const next = G.initial(0, s.look, reload(s.lab));
      assert.equal(next.lab.seal, seal);
    }
  }
});

test('자유 주문의 설정과 접근 권한은 첫 주문을 복습해도 보존된다', () => {
  const old = G.initial(0);
  old.lab.free = true;
  old.lab.book[0] = {won:true, visits:2, rank:2, best:94};
  A.options(old, 2, ['polish', 'echo'], 0);
  const first = lesson(0, reload(old.lab));
  assert.deepEqual(G.available(first.lab), [3, 0, 1, 2, 11, 12, 13, 14]);
  assert.equal(first.lab.rank, 1);
  assert.equal(first.lab.seal, -1);
  G.accept(first);
  assert.equal(first.dolls[0].material, 0);
  G.deploy(first, 0, 12);
  finishDay(first);
  const returned = G.initial(1, first.look, reload(first.lab));
  assert.deepEqual(G.available(returned.lab), [3, 4, 0, 1, 2, 11, 12, 13, 14]);
  assert.equal(returned.lab.rank, 2);
  assert.deepEqual(returned.lab.skills, ['polish', 'echo']);
  assert.equal(returned.lab.seal, 0);
  assert.deepEqual(returned.lab.book[0], old.lab.book[0]);
});
