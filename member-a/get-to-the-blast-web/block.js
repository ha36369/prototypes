// 블록 도시 규칙. 걷는 방식은 town.js를 그대로 쓰고, 건물만 한 칸짜리 블록 더미로 바꾼다
// 폭발은 폭탄 높이의 블록을 빼내고, 위에 쌓인 블록은 한 칸씩 내려앉는다. 숫자는 K.RULE, K.CITY에서 바꾼다
const K = { N:14, RULE:{ block:2, spark:.8, tnt:{ rad:2.3, pow:5 } }, DEBT:[2200, 3600, 5000] };
K.CITY = [
  { id:'ruin', name:'폐허 도시', why:'다들 이사 가고 구경꾼만 남은 도시. 버려진 화약통이 층층이 끼어 있습니다.', rule:'화약통은 땅까지 내려앉으면 터집니다. 밑을 빼서 떨어뜨리세요.', tall:[3,7], tnt:9, safe:3, value:120, fine:0, box:'금고' },
  { id:'clean', name:'새 도시', why:'다 지었는데 한 집도 팔리지 않았습니다. 멀쩡하지만 없애야 합니다.', rule:'금고는 부수지 말고 땅까지 내리면 120원입니다.', tall:[5,9], tnt:4, safe:8, value:120, fine:0, box:'금고' },
  { id:'old', name:'고대 마을', why:'곧 댐에 잠깁니다. 주민은 이미 옮겨 갔습니다.', rule:'유적은 땅까지 내리면 220원, 부수면 벌금 100원입니다.', tall:[4,7], tnt:4, safe:5, value:220, fine:100, box:'유적' }
];
const STEP4 = [[1,0],[0,1],[-1,0],[0,-1]];
K.Site = class extends T.Town {
  constructor(o) { super(o); this.iso = true; this.city = this.cities[o.city]; this.total = this.B.reduce((a, c) => a + c.c.filter(b => !b.t).length, 0); this.lv = 0; this.tnts = []; this.saved = 0; }
  get cities() { return K.CITY; }
  get W() { return K.N; } get D() { return K.N; }
  H(x, y) { return x < 0 || y < 0 || x >= this.W || y >= this.D ? 0 : this.B[(y | 0) * this.W + (x | 0)].c.length; }
  // 눈에 보이는 바닥 높이. 내려앉는 중이면 그만큼 높다
  top(x, y) { if (x < 0 || y < 0 || x >= this.W || y >= this.D) return 0; const c = this.B[(y | 0) * this.W + (x | 0)].c, b = c[c.length - 1]; return c.length + (b ? b.off : 0); }
  gen() { const N = K.N, r = this.r, C = K.CITY[this.o.city], id = C.id, lv = this.o.lv || 0, h = Array(N * N).fill(0), hue = Array(N * N).fill(0), bld = Array(N * N).fill(0); let n = 0;
    const free = (x, y, w, d) => { for (let i = x - 1; i <= x + w; i++) for (let j = y - 1; j <= y + d; j++) if (i >= 0 && j >= 0 && i < N && j < N && bld[j * N + i]) return false; return true; };
    const sizes = id === 'old' ? [[5,5],[4,4],[3,3],[2,3],[2,2]] : id === 'clean' ? [[3,3],[2,3],[3,2],[2,2],[2,2]] : [[4,3],[3,4],[3,3],[2,3],[2,2],[1,2]];
    for (let t = 0; t < 500; t++) { const [w, d] = sizes[Math.min(sizes.length - 1, t / 90 | 0)], x = r() * (N - w + 1) | 0, y = r() * (N - d + 1) | 0; if (!free(x, y, w, d) || (t < 90 && n >= (id === 'old' ? 1 : 2))) continue; n++; const H = C.tall[0] + lv + (r() * (C.tall[1] - C.tall[0] + 1) | 0), q = r() * 4 | 0, kind = r();
      for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const ring = Math.min(i, j, w - 1 - i, d - 1 - j), p = (y + j) * N + x + i; let v = H; if (id === 'old') v = w > 3 ? 2 + lv + ring * 2 + (ring > 1 ? 2 : 0) : Math.min(H, 3 + (r() * 2 | 0)); else if (id === 'clean') v = kind < .4 && w > 2 ? H - (ring ? 0 : 2) : H; else v = Math.max(1, H - (r() < .4 ? 1 + (r() * 3 | 0) : 0)); h[p] = v; hue[p] = q; bld[p] = n; }
      // 옆구리에 붙은 계단. 폭탄이 지붕으로 올라가는 길
      if (id !== 'clean' ? r() < .75 : r() < .3) { const k = r() * 4 | 0, [a, b] = STEP4[k], sx = a ? (a > 0 ? x + w : x - 1) : x, sy = b ? (b > 0 ? y + d : y - 1) : y, L = a ? d : w; for (let i = 0; i < L; i++) { const X = a ? sx : x + i, Y = b ? sy : y + i; if (X < 0 || Y < 0 || X >= N || Y >= N || bld[Y * N + X]) continue; h[Y * N + X] = Math.min(H - 1, i + 1 + (L < 3 ? 1 : 0)); hue[Y * N + X] = q; bld[Y * N + X] = n; } } }
    this.B = h.map((v, p) => ({ i:p, x:p % N, y:p / N | 0, w:1, d:1, st:'up', crack:0, g:r(), c:Array.from({ length:v }, () => ({ t:0, hue:hue[p], v:r() * 4 | 0, off:0, p:0 })), get h() { return this.c.length; } }));
    this.stash(C); }
  stash(C) { const r = this.r;
    const put = (t, cnt, a, b) => { const cs = L.shuffle(this.B.filter(c => c.h > a && !c.c.some(q => q.t)), r).sort((p, q) => (this.edge(q) - this.edge(p))).slice(0, cnt * 2); L.shuffle(cs, r).slice(0, cnt).forEach(c => { c.c[Math.min(c.h - 1, a + (r() * (b - a + 1) | 0))].t = t; }); }; put(1, C.tnt, 1, 3); put(2, C.safe, 1, 3); }
  edge(c) { return STEP4.some(([a, b]) => { const x = c.x + a, y = c.y + b; return x < 0 || y < 0 || x >= this.W || y >= this.D || this.B[y * this.W + x].h < 2; }) ? 1 : 0; }
  /* 층을 오르내리는 걷기: 한 칸은 올라가고, 내려가는 것은 얼마든지 */
  k(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.D ? 1 : 0; }
  open(x, y) { return this.k(x, y) > 0 && this.H(x, y) <= this.lv + 1; }
  bat(x, y) { return this.k(x, y) && this.H(x, y) > this.lv + 1 ? y * this.W + x : -1; }
  stand(b) { this.who = b; if (b.type === 'rocket' && b.fz == null) b.fz = this.H(b.cx, b.cy); this.lv = b.type === 'rocket' ? b.fz - 1 : b.type === 'hop' ? 99 : this.H(b.cx, b.cy); }
  walk(b, dt) { this.stand(b); return super.walk(b, dt); }
  bfs(x, y, max = 40) { const C = T.C, D = new Int16Array(C * T.R).fill(-1), F = new Int16Array(C * T.R).fill(-1), q = [y * C + x]; D[q[0]] = 0; for (let i = 0; i < q.length; i++) { const p = q[i], a = p % C, b = p / C | 0; if (D[p] >= max) continue; for (const [u, v] of STEP4) if (this.k(a + u, b + v) && this.H(a + u, b + v) <= this.H(a, b) + 1) { const n = (b + v) * C + a + u; if (D[n] < 0) { D[n] = D[p] + 1; F[n] = p; q.push(n); } } } return { D, F, q }; }
  spot(x, y) { x = Math.floor(x); y = Math.floor(y); return this.k(x, y) ? [x, y] : null; }
  level(b) { return b.type === 'rocket' && b.fz != null ? b.fz : this.H(b.x, b.y); }
  make(c, x, y) { const b = super.make(c, x, y); b.hz = this.top(x, y); return b; }
  guess(x, y) { const g = super.guess(x, y); if (!g) return null; const b = T.BOMB[g.type], fz = g.type === 'rocket' ? this.H(...g.start) : null; g.pts = g.pts.map(([a, c]) => [a, c, fz ?? this.H(a, c)]); g.z = fz ?? this.H(g.x, g.y); g.cut = this.cut(g.x, g.y, g.z, g.rad, b.pow + (this.deck[0].up?.pow || 0)); return g; }
  cap(pow) { return Math.max(1, Math.min(4, Math.round(pow / 2))); }
  // 폭발이 빼낼 블록. 폭탄 높이에서 가까운 것부터, 가운데일수록 많이
  cut(x, y, z, R, pow) { const cap = this.cap(pow), out = []; for (const c of this.B) { const d = Math.hypot(c.x + .5 - x, c.y + .5 - y); if (d >= R || !c.h) continue; const k = []; for (let i = 0; i < c.h; i++) { if (c.c[i].t === 2 && d > 1.15) continue; // 금고는 바로 옆에서 맞을 때만 부서진다
      const e = Math.abs(i + .5 - z - .3); if (Math.hypot(d, e * .8) < R) k.push([e, i]); } k.sort((a, b) => a[0] - b[0]); const m = d > R * .62 ? Math.max(1, cap - 1) : cap; if (k.length) out.push([c, k.slice(0, m).map(q => q[1]).sort((a, b) => b - a)]); } return out; }
  worth(x, y, R) { let v = 0; for (const [c, k] of this.cut(x, y, this.H(x, y), R, 4)) for (const i of k) v += c.c[i].t === 1 ? 5 : c.c[i].t === 2 ? -5 : 1; return v; }
  /* 빼내고 내려앉기 */
  pull(c, i) { const b = c.c[i]; if (!b) return; c.c.splice(i, 1); for (let j = i; j < c.c.length; j++) c.c[j].off += 1; const at = { x:c.x + .5, y:c.y + .5, z:i + b.off, b }; if (b.t === 1) this.tnts.push({ ...at, cr:this.cr, t:.16 }); else if (b.t === 2) { this.cash -= this.city.fine; this.ev.push({ k:'lost', ...at }); } else { this.down++; this.pile++; this.by[this.cr] = (this.by[this.cr] || 0) + 1; } this.quiet = 0; this.ev.push({ k:'gone', ...at, left:c.h }); }
  hit(i, p) { const c = this.B[i], w = this.who; if (!w) return; const own = c.x === w.cx && c.y === w.cy; if (own) { if (w.type === 'hop' && c.h) this.pull(c, c.h - 1); return; } const z = this.level(w); if (c.h <= z) return; if ((c.crack += p) >= 2) { c.crack = 0; this.pull(c, z); } }
  blast(x, y, z, R, pow, src) { this.count(src); this.quiet = 0; this.ev.push({ k:'boom', x, y, z, R, n:this.n, b:src }); for (const [c, k] of this.cut(x, y, z, R, pow + Math.min(3, this.n - 1))) for (const i of k) this.pull(c, i); const far = src?.type === 'talk' ? 7 : R + K.RULE.spark; for (const o of this.others(src)) { const d = Math.hypot(o.x - x, o.y - y, (this.level(o) - z) * .5); if (o.st !== 'walk' || o.air > 0) continue; if (d < far) this.light(o, .14 + d * .05, src?.type); else if (o.spd && !o.pose && d < far + (this.ear || 3)) { if (o.panic <= 0) this.emit({ k:'scare', b:o }); o.panic = T.RULE.panic; } } }
  boom(b) { b.st = 'gone'; const z = this.level(b); this.blast(b.x, b.y, z, b.rad, Math.round(b.pow), b); if (b.type === 'grudge') this.fires.push({ x:b.x, y:b.y, t:5, tick:1 }); }
  burn(f) { const c = this.B[(f.y | 0) * this.W + (f.x | 0)]; if (c.h) this.pull(c, c.h - 1); }
  // 쌓인 블록은 한 칸 떨어지고, 잠깐 멈추고, 또 한 칸 떨어진다
  settle(dt) { let any = false; for (const c of this.B) { let thud = 0; for (const b of c.c) if (b.off > 0) { any = true; if (b.p > 0) { b.p -= dt; continue; } const w = Math.ceil(b.off - 1e-6), v = b.off - dt * (this.city.fall || (this.tight ? W.TIGHT.fall : 7)); if (v <= w - 1) { b.off = w - 1; b.p = this.tight ? W.TIGHT.pause : .1; thud++; } else b.off = v; } if (thud) { this.ev.push({ k:'thud', x:c.x + .5, y:c.y + .5, z:0, n:thud }); if (thud > 2) for (const o of this.bombs) if (o.st === 'walk' && o.spd && o.air <= 0 && !o.pose && o.panic <= 0 && Math.hypot(o.x - c.x - .5, o.y - c.y - .5) < 1.7) { o.panic = .8; this.emit({ k:'scare', b:o }); } }
      const b = c.c[0]; if (b && b.t && b.off <= 0) { c.c.shift(); for (const q of c.c) q.off += 1; const at = { x:c.x + .5, y:c.y + .5, z:0, b }; if (b.t === 1) { this.tnts.push({ ...at, cr:this.cr, t:.12 }); if (this.has('powder')) this.more(() => true, 1); } else { this.saved++; this.cash += this.city.value; this.ev.push({ k:'save', ...at }); } any = true; } } return any; }
  step(dt) { if (this.over) return; this.t += dt; this.cool -= dt; this.crash(); for (const b of this.bombs) { if (b.st === 'walk') { if (this.walk(b, dt)) this.boom(b); } else if (b.st === 'lit') { b.lit -= dt; if (b.lit <= 0) this.boom(b); } if (b.st === 'gone') continue; const g = b.type === 'rocket' && b.fz != null && b.air <= 0 ? Math.max(b.fz, 0) + .25 : this.top(b.x, b.y); b.hz = b.leap ? g : b.hz > g ? Math.max(g, b.hz - dt * 10) : Math.min(g, b.hz + dt * 9); } this.bombs = this.bombs.filter(b => b.st !== 'gone');
    for (const q of this.tnts.slice()) if ((q.t -= dt) <= 0) { this.tnts.splice(this.tnts.indexOf(q), 1); this.cr = q.cr; this.blast(q.x, q.y, q.z, q.R || K.RULE.tnt.rad, q.pow || K.RULE.tnt.pow, null); } const fall = this.settle(dt);
    for (const f of this.fires) { this.cr = 'grudge'; f.t -= dt; f.tick -= dt; for (const o of this.bombs) if (o.st === 'walk' && o.air <= 0 && Math.hypot(o.x - f.x, o.y - f.y) < .8) this.light(o, .1); if (f.tick <= 0) { f.tick = 1; this.burn(f); } } this.fires = this.fires.filter(f => f.t > 0);
    const busy = fall || this.tnts.length || this.bombs.some(b => b.st === 'lit'); if (this.pile || this.n) { if (busy) this.quiet = 0; else if ((this.quiet += dt) > .35) { this.settleUp(K.RULE.block); } }
    if (!busy && !this.n && !this.pile) { const all = this.down >= this.total; if (!all && !this.deck.length && !this.bombs.length && !this.fires.length && this.encore()) return; if (all || (!this.deck.length && !this.bombs.length && !this.fires.length)) { if (all) this.cash += this.bonus = (this.deck.length + this.bombs.length) * T.RULE.clear + 100; this.over = true; this.ev.push({ k:'over', all }); } } }
};
K.Run = class extends T.Run { get pool() { return Object.keys(T.ORDER); } get debts() { return K.DEBT; } site() { return new K.Site(this.opts); } };
if (typeof module !== 'undefined') module.exports = K;
