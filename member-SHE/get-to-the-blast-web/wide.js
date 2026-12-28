// 낮은 블록 도시 규칙. 눈짐작이 되게: 건물은 크고 적게, 길은 넓게, 폭탄은 화살표 쪽으로 한 가지 일만 한다
const W = { RULE:{ crush:.12, calm:.9, heavy:8, rad:.8, mini:.4, tnt:5, pace:.6, touch:1.15, ear:6, reach:4.5, fling:[2, 2.5], draw:7, risk:5, pair:1, offer:4, pick:2, level:[0, 1, 2, 4, 6, 8], first:true, min:4, lean:8, train:['rad','pow'] }, DEBT:[1800, 2200, 3400], START:['dash','crowd','lazy'], GROW:{ hot:[.2, .7], shy:[.22, .7], max:14 } };
W.CITY = [
  { id:'ruin', name:'폐허 도시', why:'다들 이사 가고 구경꾼만 남은 도시. 곳곳에 화약고가 남아 있습니다.', rule:'맞은 칸은 한 층씩 내려앉습니다. 화력이 8 이상인 폭탄은 건물을 통째로 무너뜨립니다.', shapes:['ragged','tower','ell','twin'], park:2, fine:0, box:'금고', pool:['powder','powder','bank','agency'] },
  { id:'clean', name:'새 도시', why:'다 지었는데 한 집도 팔리지 않았습니다. 멀쩡하지만 없애야 합니다.', rule:'높은 탑이 많습니다. 높은 쪽을 노리면 빨리 무너집니다.', shapes:['tower','step','twin','ell'], park:1, fine:0, box:'금고', pool:['bank','bank','gym','agency','powder'] },
  { id:'old', name:'고대 마을', why:'곧 댐에 잠깁니다. 주민은 이미 옮겨 갔습니다.', rule:'집이 다닥다닥 붙어 있습니다. 한 번에 여럿을 노리세요.', shapes:['temple','houses','court','houses'], park:1, fine:0, box:'금고', river:true, pool:['bank','gym','powder','agency'], last:['relic','bank','gym','powder','agency'] }
];
// 무엇을 무너뜨릴까. need는 무너지기까지 부숴야 할 몫
W.KIND = {
  home:  { name:'빈집', need:.4, w:1 },
  bank:  { name:'은행', need:.6, w:2, tag:'+300원', d:'튼튼하다. 절반 넘게 부수면 300원', col:'#ffd23c', cash:300 },
  powder:{ name:'화약고', need:.3, w:2, tag:'크게 폭발', d:'약하다. 조금만 부숴도 크게 터져 옆 건물까지 친다', col:'#ff5a44' },
  agency:{ name:'인력사무소', need:.45, w:2, tag:'채용', d:'절반쯤 부수면 적힌 폭탄이 바로 오고, 덱에도 들어온다', col:'#5fb4ff' },
  gym:   { name:'훈련소', need:.5, w:2, tag:'영구 훈련', d:'절반쯤 부수면 마무리한 폭탄의 화력이 이번 도전 내내 +1', col:'#8fe08a' },
  relic: { name:'유적', need:.5, w:-3, tag:'-200원', d:'절반쯤 부수면 벌금 200원', col:'#7ff0dc', cash:-200 }
};
// 화살표 쪽으로 가서 하는 일 하나. n은 끈기, 없으면 심지 시간으로 터진다
W.ORDER = { bumper:'부딪힘이 두 배로 쌓인다', noise:'놀람이 두 배로 쌓인다', lean:'덱이 8개 이하면 연쇄 배수 +1', powder:'화약고를 터뜨리면 오늘만 일할 폭탄이 하나 온다' };
W.BOMB = {
  hot:   { n:1, go:'화살표 쪽으로 내달린다', end:'처음 막힌 곳에서 터진다. 이번 구역에서 누가 부딪힌 만큼 크다' },
  dash:  { n:3, go:'화살표 쪽 벽에 박고 되돌아오기를 되풀이한다', end:'세 번째 박을 때 터진다' },
  ball:  { n:4, go:'화살표 쪽으로 비스듬히 튄다', end:'네 번째 튕길 때 터진다. 튕긴 건물도 부순다' },
  hop:   { n:3, go:'화살표 쪽으로 세 칸씩 뛴다. 지붕도 밟는다', end:'세 번 밟고 터진다' },
  rocket:{ n:9, go:'화살표 쪽으로 건물을 뚫고 아홉 칸 난다', end:'다 날면 터진다' },
  spin:  { n:1, go:'화살표 쪽 첫 건물을 갈아 내며 한 바퀴 돈다', end:'다 돌면 터진다' },
  crowd: { n:1, go:'넷이 네 방향으로 흩어져 달린다', end:'저마다 막힌 곳에서 터진다' },
  walk:  { go:'어디로 갈지 자기도 모른다', end:'6초 뒤 꿈에서 깨며 터진다' },
  talk:  { go:'가장 가까운 폭탄에게 간다', end:'곁에서 터지며 멀리까지 깨운다. 자던 폭탄은 훨씬 크게 터진다' },
  shy:   { go:'화살표 쪽으로 가다 막히면 숨어서 떤다', end:'5초 뒤 터진다. 이번 구역에서 누가 놀란 만큼 크다' },
  att:   { go:'가까운 가장 높은 건물 앞으로 간다', end:'도착하면 터진다' },
  grudge:{ n:1, go:'화살표 쪽으로 걷는다', end:'막힌 곳에서 터지고, 옆 건물을 5초 태운다' },
  lazy:  { go:'떨어진 자리에서 잔다', end:'10초 뒤 넓게 터진다. 옆에서 터지면 바로 깬다' }
};
const DIRS = [[1,0],[0,1],[-1,0],[0,-1]], RIGHT = d => [-d[1], d[0]], BACK = d => [-d[0], -d[1]];
// 건물 모양. 칸마다 [높이, 색 바꿈]을 준다. 뒤쪽 길을 가리지 않게 북쪽 줄은 낮게 잘린다
W.shape = (t, w, d, r) => { const n = Array.from({ length:w * d }, r), a = r() < .5, b = r() < .5, X = i => a ? i : w - 1 - i, Y = j => b ? j : d - 1 - j, q = (i, j) => n[j * w + i], mid = (i, j) => Math.min(i, j, w - 1 - i, d - 1 - j);
  if (t === 'ragged') return (i, j) => { const v = 1 + (q(i, j) * 2 | 0) + (X(i) > w / 2 ? 1 : 0) + (q(i, j) > .85 ? 1 : 0); return [mid(i, j) === 0 && q(i, j) < .1 ? 0 : v, 0]; };
  if (t === 'tower') return (i, j) => X(i) < 2 && j >= d - 2 ? [5, 1] : [q(i, j) < .25 ? 1 : 2, 0];
  if (t === 'step') return (i, j) => [1 + Math.min(4, Math.round(X(i) * 3.4 / Math.max(1, w - 1)) + (j > d / 2 ? 1 : 0)), 0];
  if (t === 'twin') return (i, j) => w > 2 && i > 0 && i < w - 1 ? [1, 0] : [i === (a ? 0 : w - 1) ? 4 : 3, i ? 1 : 0];
  if (t === 'ell') return (i, j) => X(i) >= Math.ceil(w / 2) && Y(j) >= Math.ceil(d / 2) ? [0, 0] : X(i) < Math.ceil(w / 2) && Y(j) >= Math.ceil(d / 2) ? [4, 1] : [2, 0];
  if (t === 'temple') return (i, j) => [1 + mid(i, j) * 2 + (mid(i, j) ? 1 : 0), 0];
  if (t === 'court') return (i, j) => mid(i, j) ? [1, 2] : [(i === 0 || i === w - 1) && (j === 0 || j === d - 1) ? 4 : 2, 0];
  return (i, j) => { const k = (i >> 1) + (j >> 1) * 2; return [1 + (n[k] * 3 | 0) + (q(i, j) > .8 ? 1 : 0), k % 4]; }; };
// 골목 스타일: 한 덩어리를 작은 집 여러 채로 채운다. 집마다 색과 높이가 다르고 칸마다 또 조금씩 다르다
// 첫 구역: 가운데 은행만 높고, 옆의 화약고 셋이 연쇄로 가운데를 한 층씩 주저앉힌다. 낡아서 폭발도 넓게 번진다
W.FIRST = { high:[4,5], low:[2,3], pool:['bank','powder','powder','powder','agency'], rad:1.3, tnt:6, need:.15 };
W.MIX = { ruin:{ h:[1,4], gap:.1, wear:.3 }, clean:{ h:[1,5], gap:.03, wear:.12 }, old:{ h:[1,3], gap:.1, wear:.18 } };
W.patch = (id, w, d, r, range) => { const M = W.MIX[id], own = Array(w * d).fill(-1), hs = [], [lo, hi] = range || M.h, free = (x, y, a, b) => { if (x + a > w || y + b > d) return false; for (let i = x; i < x + a; i++) for (let j = y; j < y + b; j++) if (own[j * w + i] >= 0) return false; return true; };
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { if (own[j * w + i] >= 0) continue; const [a, b] = L.shuffle([[2,2],[2,1],[1,2],[1,1],[3,1],[2,2]], r).find(([a, b]) => free(i, j, a, b)); const near = [i && hs[own[j * w + i - 1]], j && hs[own[(j - 1) * w + i]]].filter(Boolean).map(q => q.h); let h = 0; for (let t = 0; t < 6; t++) { h = lo + (r() * (hi - lo + 1) | 0) + (r() < .12 ? 1 : 0); if (!near.includes(h)) break; } hs.push({ h, hue:r() * 4 | 0, yard:a * b === 1 && r() < M.gap * 3 }); for (let x = i; x < i + a; x++) for (let y = j; y < j + b; y++) own[y * w + x] = hs.length - 1; }
  const main = hs.reduce((m, q, i) => q.h > hs[m].h && !q.yard ? i : m, 0), dip = own.map(() => r() < M.wear ? 1 : 0);
  return (i, j) => { const k = own[j * w + i], q = hs[k]; return [q.yard && hs.length > 3 ? 0 : Math.max(1, q.h - dip[j * w + i]), q.hue, k === main]; }; };
W.Site = class extends K.Site {
  // 써먹는 폭탄은 뒤에 나온다. 먼저 쌓고 나중에 터뜨린다
  constructor(o) { super(o); const late = b => T.TAG[b.type]?.[1] === 0; this.deck = [...this.deck.filter(b => !late(b)), ...this.deck.filter(late)]; for (const b of [...this.deck, ...this.rest]) b.dir ??= this.r() * 4 | 0; this.tn = 0; this.trained = []; this.hired = []; this.crushed = 0; this.razed = []; this.tally = { crash:0, scare:0 }; }
  get cities() { return W.CITY; }
  get ear() { return W.RULE.ear; }
  get W() { return T.C; } get D() { return T.R; }
  k(x, y) { const v = T.Town.prototype.k.call(this, x, y); return this.raw ? v : v ? 1 : 0; }
  // 블록이 있으면 벽, 없으면 길. 폭탄은 땅으로만 다닌다
  open(x, y) { return this.k(x, y) > 0 && this.H(x, y) === 0; }
  mult(n) { return 1 + (Math.max(1, n) - 1) * .5 + (this.has('lean') && this.o.deck.length <= W.RULE.lean ? 1 : 0); }
  bat(x, y) { return this.raw ? T.Town.prototype.bat.call(this, x, y) : this.k(x, y) && this.H(x, y) > 0 ? y * T.C + x : -1; }
  /* 두 칸 길과 큰 건물 열한두 채 */
  lay(small, river, r) { const x0 = small ? 4 : 0, x1 = T.C - x0; // 첫 구역은 3 × 3. 가운데만 높고 둘레는 낮아서 약한 폭탄으로도 거의 다 부서진다
    const cols = small ? [3,4,3] : L.shuffle(r() < .5 ? [4,4,4,4] : [3,5,4,4], r), rows = small ? [3,4,3] : L.shuffle([4,4,3], r), X = [], Y = []; let p = x0 + 2; for (const w of cols) { X.push([p, w]); p += w + 2; } p = 3; for (const d of rows) { Y.push([p, d]); p += d + (small && p === 3 ? 3 : 2); } return { X, Y, x0, x1, y0:1, y1:T.R }; }
  gen() { const { C, R } = T, r = this.r, city = W.CITY[this.o.city], id = city.id, Kd = this.kind, small = this.first, { X, Y, x0, x1, y0, y1, at } = this.lay(small, city.river, r), tight = this.tight, FH = tight ? W.TIGHT : W.FIRST, plot = tight && W.PLOT ? W.PLOT.pick(this) : 'base', PL = plot === 'base' ? null : W.PLOT.LIST[plot]; this.plot = plot;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) Kd[y * C + x] = 1; for (const [a, b] of tight ? [] : [[x0,1],[x1-1,1],[x0,R-1],[x1-1,R-1]]) { const n = this.o.style === 'big' ? 1 : 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) Kd[(b === 1 ? 1 + j : R - 1 - j) * C + (a > x0 ? x1 - 1 - i : x0 + i)] = 0; }
    if (PL) { Kd.set(W.PLOT.cells(PL)); this.box = W.PLOT.box(PL); }
    let lots = PL ? PL.lots.map(q => q.slice()) : []; if (!PL) Y.forEach(([y, d]) => X.forEach(([x, w]) => lots.push([x, y, w, d]))); lots = L.shuffle(lots, r); const parks = lots.splice(0, small || PL ? 0 : city.park); for (const [x, y, w, d] of [...parks, ...lots]) for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) Kd[j * C + i] = 2;
    if (city.river && !PL) { const x = X[at ?? 1 + (r() * 3 | 0)][0] - 2, br = tight ? [y0] : [1, 2]; for (const [y, d] of Y) br.push(y + d, ...tight ? [] : [y + d + 1]); this.water = new Set(); for (let y = y0; y < y1; y++) for (const q of [x, x + 1]) { Kd[y * C + q] = br.includes(y) ? 4 : 0; this.water.add(y * C + q); } }
    const sp = (small ? W.FIRST.pool : this.o.lv && city.last || city.pool).slice(), near = q => Math.hypot(q[0] + q[2] / 2 - 13, q[1] + q[3] / 2 - 10), core = PL && lots.reduce((m, q) => near(q) < near(m) ? q : m), mid = q => PL ? q === core : q[0] === X[1][0] && q[1] === Y[1][0]; if (id !== 'clean' && !PL) lots = lots.flatMap(q => q[2] === 5 && r() < .5 ? [[q[0], q[1], 2, q[3]], [q[0] + 3, q[1], 2, q[3]]] : [q]); lots.sort((a, b) => b[2] * b[3] - a[2] * a[3]); lots = [...L.shuffle(lots.slice(0, 7), r), ...lots.slice(7)]; if (small) { const side = q => mid(q) ? 0 : PL ? 1 + near(q) / 9 : q[0] === X[1][0] || q[1] === Y[1][0] ? 1 : 2; lots = L.shuffle(lots, r).sort((a, b) => side(a) - side(b)); } /* 은행은 가운데, 화약고는 그 바로 옆 */ this.hs = lots.map(([x, y, w, d], i) => { const kind = sp.shift() || 'home'; const kinds = T.KINDS; return { i, kind, x, y, w, d, h:0, hue:r() * 4 | 0, n0:0, left:0, down:false, hire:kind === 'agency' ? kinds[r() * kinds.length | 0] : null }; });
    this.B = Array.from({ length:C * R }, (_, p) => ({ i:p, x:p % C, y:p / C | 0, w:1, d:1, st:'up', crack:0, g:r(), own:-1, c:[], get h() { return this.c.length; } }));
    for (const h of this.hs) { const f = this.o.style === 'big' ? W.shape(city.shapes[r() * city.shapes.length | 0], h.w, h.d, r) : W.patch(id, h.w, h.d, r, small && FH[h.i ? 'low' : 'high']), [lo, hi] = small ? FH[h.i ? 'low' : 'high'] : [0, 9]; for (let i = 0; i < h.w; i++) for (let j = 0; j < h.d; j++) { const c = this.B[(h.y + j) * C + h.x + i], [z, u, main] = f(i, j), v = Math.max(0, Math.min(z && Math.max(lo, Math.min(hi, z)), small && !h.i ? 5 : tight ? 2 + j : 3 + j * 2, 5)); if (!v) continue; c.own = h.i; this.at[c.i] = h.i; h.n0 += v; h.left += v; h.h = Math.max(h.h, v); for (let k = 0; k < v; k++) c.c.push({ t:0, hue:(h.hue + u) % 4, v:r() * 4 | 0, off:0, p:0, kind:h.kind, dim:main === false }); } } }
  get first() { return W.CITY[this.o.city].id === 'ruin' && !this.o.lv && !this.o.leg; }
  prog(h) { return Math.min(1, (h.n0 - h.left) / (h.n0 * (this.first && h.kind === 'powder' ? W.FIRST.need : W.KIND[h.kind].need))); }
  /* 맞은 칸은 한 층씩 내려앉는다. 화력이 heavy를 넘는 폭발이 crush 넘게 부수면 그때만 통째로 무너진다 */
  pull(c, i) { if (this.city.lift && !this.up && c.c[i]) { this.up = true; for (let k = c.h - 1; k > i; k--) this.pull(c, k); this.up = false; } const h = this.hs[c.own], had = c.h; super.pull(c, i); if (!h || c.h === had) return; h.left--; if (h.down) return; h.burst = (h.burst || 0) + 1; if (!h.done && this.prog(h) >= 1) this.done(h); if (this.force >= W.RULE.heavy && h.left > 3 && h.burst >= h.n0 * W.RULE.crush) this.raze(h); }
  // 보상은 충분히 부수면 받는다. 통째로 무너지지 않아도 된다
  done(h) { const k = W.KIND[h.kind], x = h.x + h.w / 2, y = h.y + h.d / 2, kind = h.kind; h.done = true; this.razed.push(kind); if (k.cash) this.cash += k.cash; if (k.cash > 0) this.earn[this.cr] = (this.earn[this.cr] || 0) + k.cash; if (kind === 'powder') { this.tnts.push({ x, y, z:0, R:this.first ? W.FIRST.tnt : 4.2, pow:W.RULE.tnt, cr:this.cr, t:.3 }); if (this.has('powder')) this.temp(1); } if (kind === 'agency') { this.hired.push(h.hire); this.temp(1, h.hire); } if (kind === 'gym') this.trained.push(this.cu); this.ev.push({ k:'done', x, y, z:2, h:{ ...h }, cu:this.cu }); for (const c of this.B) if (c.own === h.i) for (const b of c.c) b.kind = 'home'; h.kind = 'home'; }
  raze(h) { const x = h.x + h.w / 2, y = h.y + h.d / 2; h.down = true; if (!h.done) this.done(h); h.cr = this.cr; h.t = .1; this.n++; this.crushed++; this.shock(x, y, 6); this.ev.push({ k:'raze', x, y, z:2, h:{ ...h } }); }
  // 오늘만 일하는 폭탄
  temp(n, t) { const a = this.o.deck; for (let i = 0; i < n; i++) this.deck.push({ uid:-1000 - ++this.tn, type:t || a[this.r() * a.length | 0].type, up:{}, dir:this.r() * 4 | 0, temp:true }); this.ev.push({ k:'more', n }); }
  settle(dt) { this.soar(dt); for (const h of this.hs) if (h.burst > 0) h.burst = Math.max(0, h.burst - dt * h.n0 * W.RULE.calm); let any = super.settle(dt); for (const h of this.hs) if (h.down && h.left > 0) { any = true; if ((h.t -= dt) > 0) continue; h.t = this.tight ? W.TIGHT.sink : .13; this.cr = h.cr; for (let i = h.x; i < h.x + h.w; i++) for (let j = h.y; j < h.y + h.d; j++) { const c = this.B[j * T.C + i]; if (c.h) this.pull(c, 0); } } return any; }
  burn(f) { const a = this.B.filter(c => c.h && this.near(c, f.x, f.y) < 1.3); if (a.length) this.pull(a[this.r() * a.length | 0], 0); }
  spot(x, y) { x = Math.floor(x); y = Math.floor(y); let g = null, m = 9; for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (this.open(i, j)) { const d = Math.hypot(i - x, j - y); if (d < m) { m = d; g = [i, j]; } } return g; }
  cap(pow) { return pow >= 9 ? 3 : pow >= 6 ? 2 : 1; }
  make(c, x, y) { const b = super.make(c, x, y), q = W.BOMB[c.type]; b.rad += (c.type === 'mini' ? W.RULE.mini : W.RULE.rad) + (c.up?.rad || 0) * .2; b.spd *= W.RULE.pace; if (this.first) b.rad += W.FIRST.rad; if (c.type === 'mini') return b; b.dir = c.dir ?? (this.r() * 4 | 0); b.d = DIRS[b.dir].slice(); if (q.n) { b.n = b.n0 = q.n + (c.up?.fuse || 0) * (c.type === 'rocket' ? 3 : 1); b.fuse = b.max = 99; } const w = c.type === 'hot' ? 'crash' : c.type === 'shy' ? 'scare' : null; if (w) { b.gr = this.stack(w); b.rad += b.gr * W.GROW[c.type][0]; b.pow += b.gr * W.GROW[c.type][1]; } return b; }
  // 이번 구역에 쌓인 부딪힘과 놀람. 다혈질과 소심이가 그만큼 커진다
  stack(w) { return Math.min(W.GROW.max, this.tally?.[w] | 0); }
  // 쿵, 뚫는 소리, 흩어지는 비명은 곁에 아무도 없어도 놀람으로 쌓인다
  shock(x, y, R, t, src) { this.sx = x; this.sy = y; super.shock(x, y, R, t, src); if (!this.tally) return; const was = this.stack('scare'); this.tally.scare += (src?.type === 'crowd' ? 3 : 1.5) * (this.has('noise') ? 2 : 1); this.rise('scare', was); }
  emit(e) { this.ev.push(e); if (e.k === 'scare') this.flee(e.b); if (!this.tally) return; if (e.k === 'bump' && this.has('wall')) this.cash += T.RULE.wall; const w = e.k === 'scare' ? 'scare' : 'crash', was = this.stack(w); this.tally[w] += (e.k === 'bump' ? .5 : 1) * (this.has(w === 'scare' ? 'noise' : 'bumper') ? 2 : 1); this.rise(w, was); }
  rise(w, was) { const up = this.stack(w) - was, t = w === 'scare' ? 'shy' : 'hot'; if (up > 0) for (const b of this.bombs) if (b.type === t && b.st === 'walk') { b.gr += up; b.rad += up * W.GROW[t][0]; b.pow += up * W.GROW[t][1]; this.ev.push({ k:'grow', b }); } }
  stand(b) { this.who = b; if (b.type === 'rocket') b.fz = 1; this.lv = 0; }
  level(b) { return b.type === 'rocket' ? 1 : this.H(b.x, b.y); }
  mine(b) { this.cu = b.src ?? b.uid; }
  count(b) { if (b) this.mine(b); super.count(b); }
  walk(b, dt) { this.mine(b); if (b.roll && !b.to && b.air <= 0) { const [i, j] = b.roll; if (this.open(b.cx + i, b.cy + j)) { b.to = [b.cx + i, b.cy + j]; b.from = [b.x, b.y]; } else { const k = this.bat(b.cx + i, b.cy + j); if (k >= 0) this.hit(k, 2); this.emit({ k:'bump', x:b.x + i * .5, y:b.y + j * .5 }); b.roll = null; b.mv = false; } } return super.walk(b, dt); }
  hit(i, p) { super.hit(i, this.who?.type === 'hop' ? p * 2 : p); }
  split(b) { b.st = 'gone'; this.ev.push({ k:'split', x:b.x, y:b.y }); this.shock(b.x, b.y, 3.2, undefined, b); DIRS.forEach(d => { this.id++; const q = this.make({ uid:-this.id, type:'mini', up:b.up }, b.cx, b.cy); q.id = this.id; q.src = b.uid; q.air = 0; q.fuse = q.max = 99; q.n = q.n0 = 1 + (b.up?.fuse || 0); q.d = d.slice(); q.bump = .8; this.bombs.push(q); }); }
  /* 화살표 쪽으로 한 가지 일만 */
  next(b) { const y = b.type, ok = d => this.open(b.cx + d[0], b.cy + d[1]), go = d => { b.d = d; return [b.cx + d[0], b.cy + d[1]]; };
    if (b.roll) return 'here'; if (y === 'walk') return this.roam(b);
    if (y === 'hop') { if (b.n-- <= 0) return 'end'; for (const s of [3, 2, 1]) { const q = [b.cx + b.d[0] * s, b.cy + b.d[1] * s]; if (this.k(...q)) { b.leap = 1; return q; } } return 'end'; }
    if (y === 'att') { const S = this.bfs(b.cx, b.cy, 7); let g = -1, m = -1; for (const p of S.q) for (const [i, j] of DIRS) { const c = this.B[((p / T.C | 0) + j) * T.C + p % T.C + i]; if (c && c.h && c.kind !== 'relic' && c.h * 9 - S.D[p] > m) { m = c.h * 9 - S.D[p]; g = p; } } const me = b.cy * T.C + b.cx; if (g < 0 || g === me) return 'end'; while (S.F[g] !== me) g = S.F[g]; return [g % T.C, g / T.C | 0]; }
    if (y === 'talk') { const o = this.others(b).filter(q => q.air <= 0); if (o.length) { if (o.some(q => Math.hypot(q.x - b.x, q.y - b.y) < 1.6)) return 'end'; const S = this.bfs(b.cx, b.cy, 30); let g = -1, m = 99; for (const q of o) { const p = q.cy * T.C + q.cx; if (S.D[p] >= 0 && S.D[p] < m) { m = S.D[p]; g = p; } } const me = b.cy * T.C + b.cx; if (g >= 0 && g !== me) { while (S.F[g] !== me) g = S.F[g]; return [g % T.C, g / T.C | 0]; } } return 'here'; }
    if (y === 'spin' && b.wall != null) { const w = RIGHT(b.d); for (const [i, j] of [w, b.d]) { const c = this.bat(b.cx + i, b.cy + j); if (c >= 0) { this.hit(c, 1); this.ev.push({ k:'grind', x:b.x + i * .5, y:b.y + j * .5 }); } } if (++b.steps > 70 * b.n0 || this.hs[b.wall]?.left === 0) return 'end'; if (b.steps > 3 && b.cx === b.at0[0] && b.cy === b.at0[1]) { this.emit({ k:'bump', x:b.x, y:b.y }); if (--b.n <= 0) return 'end'; b.steps = 0; } const o = [w, b.d, BACK(w), BACK(b.d)].find(ok); return o ? go(o) : 'end'; }
    if (ok(b.d)) return go(b.d);
    if (y === 'shy') return 'here';
    const k = this.bat(b.cx + b.d[0], b.cy + b.d[1]); if (y !== 'mini') this.emit({ k:'bump', x:b.x + b.d[0] * .5, y:b.y + b.d[1] * .5 });
    if (y === 'spin') { if (k < 0) { if (b.turns++) return 'end'; const d = BACK(b.d); return ok(d) ? go(d) : 'end'; } b.wall = this.B[k].own; b.at0 = [b.cx, b.cy]; b.steps = 0; this.hit(k, 1); const d = BACK(RIGHT(b.d)), o = [d, BACK(b.d)].find(ok); return o ? go(o) : 'end'; }
    if (y === 'dash') { b.spd = Math.min(13, b.spd * 1.16); b.pow = Math.min(7, b.pow + .5); if (k >= 0) this.hit(k, 2); if (--b.n <= 0) return 'end'; const d = BACK(b.d); return ok(d) ? go(d) : 'end'; }
    if (--b.n <= 0) return 'end'; const d = [RIGHT(b.d), BACK(RIGHT(b.d))].find(ok); return d ? go(d) : 'end'; }
  // 통통이는 거울처럼 튕기고, 로켓이는 곧게 뚫는다
  fly(b, dt) { b.mv = true; let left = this.pace(b) * dt; if (b.type === 'rocket') { while (left > 0) { const s = Math.min(.2, left), X = b.x + b.d[0] * s, Y = b.y + b.d[1] * s; left -= s; b.face = Math.sign(b.d[0]) || b.face; const x = Math.floor(X), y = Math.floor(Y); if (!this.k(x, y) && !this.water?.has(y * T.C + x)) { b.fuse = 0; return; } b.x = X; b.y = Y; b.n -= s; if (x !== b.cx || y !== b.cy) { b.cx = x; b.cy = y; const c = this.B[y * T.C + x]; if (c.h) { if (b.in !== c.own) { this.emit({ k:'bump', x:b.x, y:b.y }); this.shock(b.x, b.y, 1.8, undefined, b); } this.pull(c, Math.min(this.tight ? b.fz : 1, c.h - 1)); } b.in = c.h ? c.own : -1; } if (b.n <= 0) { b.fuse = 0; return; } } return; }
    if (!b.dg) { b.dg = 1; b.d = [[1,1],[-1,1],[-1,-1],[1,-1]][b.dir].map(v => v * .72); } b.face = Math.sign(b.d[0]); while (left > 0) { const s = Math.min(.15, left); left -= s; for (const ax of [0, 1]) { const x = b.x + (ax ? 0 : b.d[0] * s), y = b.y + (ax ? b.d[1] * s : 0), X = Math.floor(x), Y = Math.floor(y); if (this.open(X, Y)) { b.x = x; b.y = y; continue; } b.d[ax] *= -1; b.pow = Math.min(9, b.pow + 1); const k = this.bat(X, Y); if (k >= 0) { this.hit(k, 2); this.hit(k, 2); } this.emit({ k:'bump', x, y }); if (--b.n <= 0) { b.fuse = 0; return; } } } b.cx = Math.floor(b.x); b.cy = Math.floor(b.y); }
  /* 간섭. 부딪히면 튕겨 나가고, 놀라면 도망치고, 자던 폭탄은 차이면 굴러간다 */
  crash() { const a = this.bombs; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j]; if (p.st !== 'walk' || q.st !== 'walk' || p.air > 0 || q.air > 0 || p.z > .6 || q.z > .6 || p.bump > 0 || q.bump > 0 || !(p.mv || q.mv || p.roll || q.roll) || Math.hypot(p.x - q.x, p.y - q.y) > W.RULE.touch) continue; p.bump = q.bump = .7; this.emit({ k:'crash', p, q, x:(p.x + q.x) / 2, y:(p.y + q.y) / 2 }); const u = this.way(p), v = this.way(q); this.knock(p, v, u); this.knock(q, u, v); } }
  way(b) { const d = b.roll || (b.mv && b.d) || null; return d && (Math.abs(d[0]) >= Math.abs(d[1]) ? [Math.sign(d[0]), 0] : [0, Math.sign(d[1])]); }
  // 맞은 쪽으로 튕긴다. 정면이면 옆 골목으로. 한 번 더 움직일 힘이 생긴다
  knock(b, hit, me) { b.hurt = (b.hurt || 0) + 1; if (b.hurt > 4) { this.light(b, .1); return; } if (b.type === 'rocket' || b.type === 'hop') return; if (!hit) hit = me && BACK(me); if (!hit) return; if (b.type === 'ball') { if (b.dg) b.d = [hit[0] ? hit[0] * .72 : -b.d[0], hit[1] ? hit[1] * .72 : -b.d[1]]; return; } if (!b.spd || (b.type === 'shy' && !b.mv)) { b.roll = hit; this.ev.push({ k:'roll', b }); return; }
    const front = me && hit[0] === -me[0] && hit[1] === -me[1], o = (front ? [RIGHT(me), BACK(RIGHT(me)), hit] : [hit, RIGHT(hit), BACK(hit)]), d = o.find(d => this.open(b.cx + d[0], b.cy + d[1])); if (!d) return; this.turn(b, d); if (b.n0 && b.n < b.n0 + 2) b.n++; b.panic = Math.max(b.panic, .7); }
  turn(b, d) { b.d = d; b.wall = null; if (b.to && !b.leap && (b.to[0] - b.cx !== d[0] || b.to[1] - b.cy !== d[1])) { const back = [b.cx, b.cy]; [b.cx, b.cy] = b.to; b.to = back; } }
  // 폭발에 휘말리면 그 자리에서 터지지 않고 날아가 떨어진 곳에서 터진다
  light(b, s, by) { const was = b.st; super.light(b, s, by); if (was === 'lit' || b.st !== 'lit' || this.sx == null) return; let x = b.x - this.sx, y = b.y - this.sy, d = Math.hypot(x, y); if (d > W.RULE.reach) return; if (d < .3) { const a = b.r() * 6.28; x = Math.cos(a); y = Math.sin(a); d = 1; } const q = (b.r() - .5) * .9, c = Math.cos(q), z = Math.sin(q), far = W.RULE.fling[0] + b.r() * W.RULE.fling[1]; b.lit = b.air0 = .55; b.roll = null; b.to = null; b.throw = [(x * c - y * z) / d * far / .55, (x * z + y * c) / d * far / .55]; this.ev.push({ k:'fling', b }); }
  soar(dt) { for (const b of this.bombs) if (b.st === 'lit' && b.throw) { const x = b.x + b.throw[0] * dt, y = b.y + b.throw[1] * dt; if (this.k(x | 0, y | 0) || this.water?.has((y | 0) * T.C + (x | 0))) { b.x = x; b.y = y; b.cx = x | 0; b.cy = y | 0; } b.z = Math.sin(Math.PI * Math.max(0, Math.min(1, 1 - b.lit / b.air0))) * 2.2; } }
  blast(x, y, ...o) { this.sx = x; this.sy = y; this.force = o[2]; super.blast(x, y, ...o); this.force = 0; }
  // 놀란 폭탄은 소리 난 쪽의 반대로 달아난다
  flee(b) { if (!['dash','hot','grudge','mini','shy','spin'].includes(b.type) || b.air > 0) return; const x = b.x - this.sx, y = b.y - this.sy, d = DIRS.filter(d => this.open(b.cx + d[0], b.cy + d[1])).sort((p, q) => q[0] * x + q[1] * y - p[0] * x - p[1] * y)[0]; if (d && d[0] * x + d[1] * y > 0) this.turn(b, d); }
  /* 눈짐작. 봇과 첫 화면만 쓴다. 화살표와 규칙 한 줄로 떠올릴 수 있는 자리 */
  imagine(type, x, y, dir) { const run = d => { let a = x, b = y, n = 0; while (this.open(a + d[0], b + d[1]) && n++ < 26) { a += d[0]; b += d[1]; } return [a + .5, b + .5]; }, d = DIRS[dir], at = [x + .5, y + .5]; if (type === 'crowd') return DIRS.map(run); if (['hot','dash','shy','grudge','spin'].includes(type)) return [run(d)]; if (type === 'hop' || type === 'rocket') { let e = at; for (let i = 1; i <= 9; i++) if (this.k(x + d[0] * i, y + d[1] * i)) e = [x + d[0] * i + .5, y + d[1] * i + .5]; return [e]; } if (type === 'ball') { const g = [[1,1],[-1,1],[-1,-1],[1,-1]][dir]; let a = x, b = y, n = 0; while (this.open(a + g[0], b + g[1]) && n++ < 9) { a += g[0]; b += g[1]; } return [[a + .5, b + .5]]; } if (type === 'talk') { const o = this.others(null)[0]; return o ? [[o.x, o.y]] : [at]; } return [at]; }
  guess(x, y) { const c = this.deck[0], g = c && this.spot(x, y); if (!g) return null; const S = T.BOMB[c.type], pts = this.imagine(c.type, ...g, c.dir), rad = c.type === 'crowd' ? T.MINI.rad + W.RULE.mini : S.rad + W.RULE.rad; return { start:g, type:c.type, dir:c.dir, pts, x:pts[0][0], y:pts[0][1], rad }; }
  worth(x, y, R) { let v = 0; for (const c of this.B) if (c.h && Math.hypot(c.x + .5 - x, c.y + .5 - y) < R) { const h = this.hs[c.own]; if (!h.down) v += W.KIND[h.kind].w * (1 + this.prog(h) * 1.5); } return v; }
};
W.Run = class extends T.Run { get rule() { return W.RULE2 ||= { ...T.RULE, ...W.RULE }; } get start() { return W.START; } get debts() { return W.DEBT; } get pool() { return Object.keys(T.ORDER); } site() { return new W.Site({ ...this.opts, style:this.style }); } result(s) { super.result(s); for (const t of s.hired) this.deck.push({ uid:++this.id, type:t, up:{} }); for (const u of s.trained) { const b = this.deck.find(b => b.uid === u); if (b) (b.up ||= {}).pow = (b.up.pow || 0) + 1; } for (const k of s.razed) this.st.razed = { ...this.st.razed, [k]:(this.st.razed?.[k] || 0) + 1 }; } };
if (typeof module !== 'undefined') module.exports = W;
