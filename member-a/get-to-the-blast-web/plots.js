// 판 모양. 좁은 길에서만 쓴다. tight.js와 stages.js 다음에 읽는다
// lots는 건물 자리 [x, y, 너비, 깊이], open은 건물 없는 빈터. 건물 둘레 한 칸은 저절로 길이 된다. k는 기본 판에 견준 벌이(봇)
W.PLOT = { now:'base', LIST:{} };
{ const Q = W.PLOT, sum = a => a.reduce((x, y) => x + y, 0), P = W.Site.prototype;
  // cols, rows는 건물 크기. on(i, j)가 거짓이면 비운다. 가운데(13, 10)에 맞춘다
  const grid = (cols, rows, on = () => true) => { const w = sum(cols) + cols.length + 1, h = sum(rows) + rows.length + 1, a = []; let y = Math.floor(10 - h / 2) + 1; rows.forEach((d, j) => { let x = Math.floor(13 - w / 2) + 1; cols.forEach((c, i) => { if (on(i, j)) a.push([x, y, c, d]); x += c + 1; }); y += d + 1; }); return a; };
  // 줄마다 건물 수가 달라 엇갈린다
  const rowsOf = (ns, w, d) => { const h = ns.length * (d + 1) + 1, a = []; let y = Math.floor(10 - h / 2) + 1; for (const n of ns) { let x = Math.floor(13 - (n * (w + 1) + 1) / 2) + 1; for (let i = 0; i < n; i++) { a.push([x, y, w, d]); x += w + 1; } y += d + 1; } return a; };
  const put = (id, n, d, f) => Q.LIST[id] = { n, d, k:1, ...f() };
  Q.LIST.base = { n:'기본 4×3', d:'지금까지의 판. 들를 때마다 크기가 조금씩 다르다', k:1 };
  put('g33', '3×3', '건물 아홉. 좁아서 폭탄끼리 자주 만난다', () => ({ lots:grid([4,4,4], [4,4,4]) }));
  put('g44', '4×4', '작은 건물 열여섯. 네거리가 아홉이라 꺾을 곳이 많다', () => ({ lots:grid([4,4,4,4], [3,3,3,3]) }));
  put('g22', '2×2', '덩치 큰 건물 넷. 한 채에 화력을 모아야 한다', () => ({ lots:grid([8,8], [7,7]) }));
  put('dia', '다이아몬드', '가운데가 두껍고 끝이 뾰족하다. 튕긴 폭탄이 계단진 가장자리에 막힌다', () => ({ lots:grid([3,3,3,3,3], [2,2,2,2,2], (i, j) => Math.abs(i - 2) + Math.abs(j - 2) <= 2) }));
  put('plus', '십자', '건물 다섯. 어디서 터져도 가운데가 맞는다', () => ({ lots:grid([5,5,5], [4,4,4], (i, j) => i === 1 || j === 1) }));
  put('ring', '광장', '한가운데가 비었다. 폭탄을 모아 놓고 치기 좋다', () => { const g = grid([4,4,4,4], [3,3,3,3]), c = g.filter((q, n) => [5, 6, 9, 10].includes(n)); return { lots:g.filter(q => !c.includes(q)), open:[[c[0][0], c[0][1], 9, 7]] }; });
  put('brick', '벽돌', '줄마다 반 칸씩 어긋난다. 세로로는 멀리 못 간다', () => ({ lots:rowsOf([4,3,4,3], 4, 3) }));
  put('pyra', '피라미드', '위는 한 채, 아래는 네 채. 아래쪽에서 크게 이어진다', () => ({ lots:rowsOf([1,2,3,4], 4, 3) }));
  put('long', '큰길', '두 줄 사이로 넓은 길 하나. 끝에서 끝까지 튕긴다', () => { const a = []; let x = 2; for (const w of [4,3,4,3,4]) { a.push([x, 3, w, 5], [x, 11, w, 5]); x += w + 1; } return { lots:a, open:[[1, 8, 24, 3]] }; });
  put('core', '큰 건물 하나', '작은 집들이 큰 건물을 둘러싼다. 가운데를 뚫는 판', () => { const x = 3, y = 3, a = []; for (let i = 0; i < 4; i++) a.push([x + i * 5, y, 4, 3], [x + i * 5, y + 11, 4, 3]); a.push([x, y + 4, 4, 6], [x + 5, y + 4, 9, 6], [x + 15, y + 4, 4, 6]); return { lots:a, hub:9 }; });
  put('isle', '두 섬', '다리 둘로 이어진 두 동네. 건너보낼 폭탄을 정한다', () => { const a = []; for (const x of [2, 15]) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) a.push([x + i * 5, 3 + j * 5, 4, 4]); return { lots:a, open:[[12, 7, 2, 1], [12, 12, 2, 1]] }; });
  // 봇이 하루에 번 돈과 부순 비율(420판, 기본 판이 1). k는 목표 점수와 반품비에, p는 비율 목표에 곱한다
  const M = { g33:[.99, 1.2], g44:[1.06, .96], g22:[1.29, 1.17], dia:[.62, 1.41], plus:[.79, 1.39], ring:[.65, .93], brick:[1.03, 1.05], pyra:[.87, 1.24], long:[.9, .94], core:[1.2, 1.09], isle:[1, .94] }; for (const id in M) [Q.LIST[id].k, Q.LIST[id].p] = M[id];
  Q.IDS = Object.keys(Q.LIST);
  // 섞기: 구역마다 정해진 순서로 돌아가며 나온다. 같은 도전이면 같은 판
  const at = n => Q.IDS[(n % Q.IDS.length + Q.IDS.length) % Q.IDS.length], real = id => Q.LIST[id] ? id : 'base'; Q.pick = s => s.o.plot || (Q.now === 'mix' ? at(s.o.seed >>> 3) : real(Q.now));
  // 도전에서는 구역(의뢰)마다 하나. 목표와 반품비도 그 판의 벌이에 맞춘다
  Q.of = (run, i = run.job ? run.job.i : run.leg) => run.style !== 'tight' ? 'base' : Q.now === 'mix' ? at((run.seed >>> 2) + i * 5) : real(Q.now);
  const getter = (P, k, f) => { const g = Object.getOwnPropertyDescriptor(P, k).get; Object.defineProperty(P, k, { configurable:true, get() { return f.call(this, g.call(this)); } }); }, due = P => { const was = P.due; P.due = function (i = this.job ? this.job.i : this.leg, ...a) { const v = was.call(this, i, ...a); return this.style === 'tight' ? Math.round(v * Q.LIST[Q.of(this, i)].k / 50) * 50 : v; }; };
  for (const R of [T.Run, typeof N !== 'undefined' && N.Job]) if (R) { getter(R.prototype, 'opts', function (o) { return { ...o, plot:Q.of(this) }; }); due(R.prototype); }
  if (typeof N !== 'undefined' && N.usual) { const was = N.usual; N.usual = s => was(s) * (s.tight ? Q.LIST[s.plot]?.k || 1 : 1); }
  // 건물 수, 부순 비율, 번 돈을 세는 목표는 판에 맞게 줄이거나 늘린다
  const G0 = new Map(); Q.goals = id => { const q = real(id), L0 = Q.LIST[q], H0 = typeof H !== 'undefined' ? H.WISH : null, all = [...Object.values(W.GOAL || {}), ...(typeof J !== 'undefined' ? Object.values(J.WHO).map(w => w.like) : []), ...(H0 ? [H0.bowl, H0.crowd, H0.rocket] : [])]; for (const g of all) { const k = { house:Math.min(1, (L0.lots?.length || 12) / 12), crush:Math.min(1, (L0.lots?.length || 12) / 12), hammer:L0.p || 1, coin:L0.k }[g.ic]; if (!k) continue; if (!G0.has(g)) G0.set(g, [g.n, g.d]); const [n, d] = G0.get(g), v = n * k; g.n = g.ic === 'coin' ? Math.round(v / 100) * 100 : g.ic === 'hammer' ? Math.min(90, Math.round(v)) : Math.max(1, Math.round(v)); if (d) g.d = d.replace(n.toLocaleString('en-US'), g.n.toLocaleString('en-US')); } };
  // 칸의 종류. 1 길, 2 땅, 0 없음
  Q.cells = L0 => { const C = T.C, R = T.R, K = new Uint8Array(C * R), fill = (x, y, w, d, v, keep) => { for (let i = Math.max(0, x); i < Math.min(C, x + w); i++) for (let j = Math.max(0, y); j < Math.min(R, y + d); j++) if (!keep || !K[j * C + i]) K[j * C + i] = v; }; for (const [x, y, w, d] of L0.lots) fill(x - 1, y - 1, w + 2, d + 2, 1); for (const q of L0.open || []) fill(...q, 1); for (const q of L0.lots) fill(...q, 2); return K; };
  Q.box = L0 => { const a = [...L0.lots, ...L0.open || []]; return [Math.min(...a.map(q => q[1])) - 1, Math.max(...a.map(q => q[1] + q[3])) + 1]; };
}
if (typeof module !== 'undefined') module.exports = W;
