'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const G = require('../engine.js');
const A = require('../atelier.js');
require('../demos.js');

function game(order = 0, rank = 1, pair = ['weave', 'care']) {
  const s = G.initial(order);
  A.options(s, rank, pair, -1);
  G.accept(s);
  return s;
}
function end(s) {
  while (s.phase === 'day') G.tick(s);
}
function morning(s) {
  G.nextDay(s);
  G.start(s);
}
function unchanged(s, action) {
  const before = G.copy(s);
  assert.throws(action);
  assert.deepEqual(s, before);
}

test('직선 가구 배치는 의자 자체 효과와 합산하고 대각선 제작대는 생산량만 늘린다', () => {
  const cross = game();
  assert.deepEqual(A.formation(cross, 11).cells, [11, 17]);
  assert.equal(A.formation(cross, 12), null);
  const shelters = G.copy(cross);
  G.place(shelters, 17, 'bed');
  assert.deepEqual(A.formation(shelters, 12).cells, [12, 7, 17]);
  assert.equal(A.formation(shelters, 11), null);
  G.tick(cross);
  G.tick(shelters);
  assert.equal(cross.dolls[0].material, 5);
  assert.equal(shelters.dolls[0].material, 4);
  assert.equal(cross.faith, Math.round(11 * 1.25));
  assert.equal(shelters.faith, Math.round(13 * 1.25));
});

test('바람길은 청소 시 정화력을 높이고, 보드 끝에서 다음 행으로 연결되지 않는다', () => {
  const s = game(2);
  G.place(s, 12, 'tent');
  assert.deepEqual(A.formation(s, 11).cells, [11, 12]);
  G.tick(s);
  assert.equal(s.board[11].curse, 0);
  const boundary = game();
  G.movePlot(boundary, 13, 4);
  G.plot(boundary, 5, 'solo');
  G.place(boundary, 5, 'tent');
  assert.equal(A.formation(boundary, 4), null);
  G.movePlot(boundary, 5, 9);
  assert.ok(A.formation(boundary, 4));
});

test('생산 → 제작 → 기도는 같은 인형에 한해 황금실을 한 번 발동하고 부탁을 채운다', () => {
  const s = game(1);
  G.tick(s);
  assert.deepEqual(s.dolls.map(d => d.thread), [1, 0, 0]);
  G.tick(s);
  assert.equal(s.dolls[0].thread, 2);
  assert.equal(A.task(s).done, false);
  const swap = G.copy(s);
  G.deploy(swap, 1, 12);
  G.tick(swap);
  assert.equal(swap.lab.chains.some(c => c.name === '황금실'), false);
  assert.equal(A.task(swap).done, false);
  G.tick(s);
  assert.deepEqual(s.lab.chains, [{name:'황금실', value:8, turn:3}]);
  assert.equal(s.dolls[0].thread, 0);
  assert.equal(A.task(s).done, true);
  end(s);
  assert.equal(s.history[0].task.done, true);
  assert.equal(s.history[0].chains.length, 1);
  morning(s);
  assert.equal(A.task(s).got, 0);
  assert.deepEqual(s.lab.chains, []);
  assert.equal(s.history[0].chains.length, 1);
});

test('특기 조합은 주문 접수 전 서로 다른 두 가지만 허용하며, 재봉과 보살핌이 함께 적용된다', () => {
  const s = G.initial();
  for (const pair of [[], ['care'], ['care', 'care'], ['weave', 'bad'], ['care', 'polish', 'echo']]) {
    unchanged(s, () => A.options(s, 1, pair, -1));
  }
  for (const rank of [-1, 3, '1']) unchanged(s, () => A.options(s, rank, ['weave', 'care'], -1));
  const pair = ['weave', 'care'];
  A.options(s, 1, pair, -1);
  pair[0] = 'echo';
  G.accept(s);
  unchanged(s, () => A.options(s, 1, ['echo', 'polish'], -1));
  s.dolls[2].focus = 0;
  G.tick(s);
  assert.deepEqual(s.dolls.map(d => d.material), [5, 1, 1]);
  assert.equal(s.dolls[2].focus, 5);
});

test('정화는 실제 저주 감소에만 발동하고, 합주는 한 턴에 한 번 화음으로 강화된다', () => {
  const base = game(1);
  const boosted = game(1, 1, ['polish','echo']);
  for (const s of [base, boosted]) {
    G.deploy(s, 0, 12);
    G.tick(s);
  }
  assert.equal(boosted.faith - base.faith, 3 + (10 - 4));
  assert.deepEqual(boosted.lab.chains.map(c => c.value), [3, 10]);
  G.tick(boosted);
  assert.equal(boosted.lab.chains.filter(c => c.name === '정화').length, 1);
});

test('정산마다 서로 다른 미보유 부품 3개를 제시하고, 하루에 한 개만 장착한다', () => {
  const s = game(2);
  const replay = G.copy(s);
  unchanged(s, () => A.pick(s, 'prism'));
  for (let day=1; day<=4; day++) {
    end(s);
    end(replay);
    const offers = s.lab.offers;
    assert.deepEqual(offers, replay.lab.offers);
    assert.equal(offers.length, 3);
    assert.equal(new Set(offers).size, 3);
    assert.ok(offers.every(k => A.relics[k] && !s.lab.parts.includes(k)));
    unchanged(s, () => A.pick(s, 'unknown'));
    for (const state of [s, replay]) {
      A.pick(state, offers[0]);
      assert.equal(state.lab.parts.length, day);
      unchanged(state, () => A.pick(state, offers[1]));
      unchanged(state, () => A.reroll(state));
      morning(state);
      assert.equal(state.lab.offers.length, 0);
    }
  }
  end(s);
  assert.equal(s.phase, 'done');
  assert.deepEqual(s.lab.offers, []);
});

test('부탁 보상은 정산의 한 번뿐인 재추첨이며, 미달성 시 받을 수 없다', () => {
  const s = game(), missed = game();
  G.deploy(missed, 2, 13);
  end(missed);
  assert.equal(A.task(missed).done, false);
  unchanged(missed, () => A.reroll(missed));
  G.tick(s);
  assert.equal(A.task(s).got, 1);
  assert.equal(A.task(s).done, false);
  end(s);
  assert.equal(A.task(s).done, true);
  const original = s.lab.offers;
  const restored = JSON.parse(JSON.stringify(s));
  A.reroll(s);
  A.reroll(restored);
  assert.deepEqual(s.lab.offers, restored.lab.offers);
  assert.equal(new Set(s.lab.offers).size, 3);
  assert.ok(s.lab.offers.every(k => !original.includes(k)));
  unchanged(s, () => A.reroll(s));
  A.pick(s, s.lab.offers[1]);
  morning(s);
  assert.equal(s.lab.rerolled, false);
  assert.equal(A.task(s).key, 'wash');
});

test('장착 부품은 기도 전 집중 4 이상, 최초 기도, 마지막 턴 등 해당 조건에서만 적용된다', () => {
  const s = game();
  s.lab.parts = ['prism','hourglass','bell','teapot'];
  const totals = [];
  for (let turn=1; turn<=4; turn++) {
    G.tick(s);
    totals.push(s.faith);
  }
  assert.deepEqual(totals, [22, 38, 52, 73]);
  assert.deepEqual(s.lab.chains.map(c => [c.value,c.turn]), [[6,1],[7,4]]);
  assert.equal(s.dolls[1].focus, 1);
  morning(s);
  assert.equal(s.dolls[1].focus, 5);
});

test('은실 북, 깃털 솔, 별자리 나침반, 심장 태엽은 각각 작업에 적용된다', () => {
  const s = game(2);
  s.lab.parts = ['spindle','broom','compass','locket'];
  G.tick(s);
  assert.equal(s.board[11].curse, 0);
  assert.equal(s.faith, 11);
  assert.equal(s.dolls[1].material, 2);
  G.tick(s);
  assert.equal(s.dolls[1].material, 1);
  const t = game();
  t.lab.parts = ['locket'];
  G.tick(t);
  G.deploy(t, 2, 12);
  G.tick(t);
  assert.deepEqual(t.lab.chains, [{name:'심장 태엽',value:5,turn:2}]);
});

test('견습은 집중이 완전히 회복되고 명장의 마지막 목표는 기본 목표보다 높다', () => {
  const s = game(0, 0);
  end(s);
  assert.equal(s.history[0].goal, 28);
  morning(s);
  assert.ok(s.dolls.every(d => d.focus===5));
  const expert = game(0, 2);
  assert.deepEqual([1,2,3].map(day => A.target(expert, G.order(expert), day)), [28, 37, 47]);
});

test('명장에서는 마지막 날과 전체 일수의 절반 이상 목표를 달성해야 납품한다', () => {
  for (const [rank, firstDaySuccess, outcome] of [[1,false,true], [2,false,false], [2,true,true]]) {
    const s = game(0, rank);
    G.deploy(s, 2, 13);
    if (!firstDaySuccess) G.deploy(s, 1, 7);
    end(s);
    morning(s);
    G.deploy(s, 1, 7);
    end(s);
    morning(s);
    G.deploy(s, 1, 12);
    end(s);
    assert.ok(s.history.at(-1).ok);
    assert.equal(s.result!=='납품 실패', outcome);
    assert.equal(s.lab.book[0].won, outcome);
  }
});

test('마지막 부탁 보너스는 하루 마지막 턴에 한 번만 반영된다', () => {
  for (let order=0; order<3; order++) {
    const s = globalThis.Demos.example(order);
    assert.ok(s.history.at(-1).task.done);
    const bonus = s.history.flatMap(h => h.chains).filter(c => c.name==='마지막 부탁');
    assert.deepEqual(bonus, [{name:'마지막 부탁', value:5, turn:s.turn}]);
    assert.equal(s.history.at(-1).faith, s.faith);
  }
});

test('납품 기록과 선택한 기념품만 다음 주문의 설정으로 이어진다', () => {
  const win = globalThis.Demos.example(0);
  const s = G.initial(0, win.look, win.lab);
  assert.ok(win.newSeal);
  assert.equal(s.lab.book[0].visits, 1);
  assert.ok(s.lab.book[0].special);
  unchanged(s, () => A.options(s, 2, ['care','polish'], 1));
  unchanged(s, () => A.options(s, 2, ['care','polish'], '0'));
  A.options(s, 2, ['care','polish'], 0);
  G.accept(s);
  assert.ok(s.dolls.every(d => d.material===2));
  G.place(s, 12, null);
  end(s);
  A.pick(s, s.lab.offers[0]);
  morning(s);
  end(s);
  morning(s);
  end(s);
  assert.equal(s.result, '납품 실패');
  assert.equal(s.lab.book[0].visits, 2);
  assert.equal(s.lab.book[0].best, win.faith);
  assert.equal(win.lab.book[0].visits, 1);
  assert.equal(s.newSeal, false);
  const next = G.initial(1,s.look,s.lab);
  assert.equal(next.lab.rank, 2);
  assert.equal(next.lab.seal, 0);
  assert.deepEqual(next.lab.skills, ['care','polish']);
  assert.deepEqual(next.lab.book, s.lab.book);
  assert.deepEqual(next.lab.parts, []);
  assert.deepEqual(next.lab.offers, []);
  assert.equal(next.lab.progress, 0);
});

test('올빼미 기념품은 첫 턴 빈칸, 스라소니 기념품은 첫 저주 기도에만 적용된다', () => {
  const owl = G.initial(0, undefined, globalThis.Demos.example(1).lab);
  A.options(owl, 1, ['weave','care'], 1);
  G.accept(owl);
  G.place(owl, 12, null);
  const actor = owl.dolls[1];
  actor.focus = 0;
  assert.equal(G.recoveryChance(owl, actor), 100);
  G.tick(owl);
  assert.equal(actor.focus, 2);
  assert.equal(G.recoveryChance(owl, actor), 10);
  const lynx = G.initial(2, undefined, globalThis.Demos.example(2).lab);
  A.options(lynx, 1, ['weave','care'], 2);
  G.accept(lynx);
  G.deploy(lynx, 2, 3);
  end(lynx);
  assert.deepEqual(lynx.lab.chains.filter(c=>c.name==='반지'), [{name:'반지',value:6,turn:1}]);
});

test('솜똑은 한 기도대만 쓰므로 휴식 후 기도할 때 화음의 보너스를 대신 받는다', () => {
  const base = game(0);
  const boosted = game(0, 1, ['care','echo']);
  for (const s of [base,boosted]) {
    G.tick(s);
    G.deploy(s, 2, 12);
    G.tick(s);
  }
  assert.equal(boosted.faith - base.faith, 2);
  assert.deepEqual(boosted.lab.chains, [{name:'화음',value:2,turn:2}]);
});

test('모든 주문과 등급에서 사용할 수 있는 부품만 제시하고 다시 뽑을 때 새 후보를 먼저 소진한다', () => {
  for (let i=0; i<3; i++) for (let rank=0; rank<3; rank++) {
    const s = game(i, rank);
    while (s.day<G.order(s).days) {
      end(s);
      const usable = Object.keys(A.relics).filter(k => !s.lab.parts.includes(k)
        && (i || k!=='compass') && (rank || k!=='teapot'));
      const first = s.lab.offers;
      assert.ok(first.every(k => usable.includes(k)));
      s.lab.progress = A.task(s).need;
      A.reroll(s);
      assert.equal(new Set(s.lab.offers).size,3);
      assert.ok(s.lab.offers.every(k => usable.includes(k)));
      assert.equal(s.lab.offers.filter(k => !first.includes(k)).length, Math.min(3,usable.length-3));
      A.pick(s, s.lab.offers[0]);
      morning(s);
    }
  }
});

test('기본 특기만으로 세 주문과 세 난이도에서 특급 납품 경로를 재현할 수 있다', () => {
  for (let i=0; i<3; i++) for (let rank=0; rank<3; rank++) {
    const s = globalThis.Demos.example(i,rank);
    assert.equal(s.lab.rank,rank);
    assert.equal(s.result,'특급 납품');
    assert.equal(s.lab.parts.length,0);
    assert.equal(s.lab.seal,-1);
  }
});
