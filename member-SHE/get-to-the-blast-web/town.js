// 도시 철거 규칙. 화면은 모른다. 플레이어가 정하는 것은 떨어뜨릴 칸 하나뿐이다.
// T.Town = 구역 한 판, T.Run = 도시 셋과 빚을 가진 한 번의 도전. 숫자는 T.BOMB, T.CITY, T.RULE에서 바꾼다
const T = { C:26, R:20, RULE:{ out:6, cool:.25, panic:1.5, spark:.75, floor:6, clear:20, draw:8, risk:6, skip:30, slots:4, lean:10, wall:10, full:200, min:8 } };
// spd 발(칸/초) fuse 심지(초) rad 범위(칸) pow 화력
T.BOMB = {
  hot:    { spd:6.4, fuse:4.2, rad:2.2, pow:4, go:'씩씩거리며 내달리다 막히면 홱 꺾는다', end:'누가 부딪힐 때마다 부풀고, 네 번 막히면 터진다' },
  dash:   { name:'와리가리', wild:1, spd:5.5, fuse:6, rad:2.3, pow:3, go:'같은 길을 끝에서 끝까지 왔다 갔다 한다', end:'돌 때마다 빨라지고 세진다. 부딪힌 건물에 금이 간다' },
  ball:   { spd:7, fuse:5.5, rad:1.9, pow:2, wild:1, go:'비스듬히 튀며 벽마다 부딪힌다', end:'튈 때마다 건물을 때리고 세진다' },
  hop:    { name:'깡충이', wild:1, spd:6, fuse:5, rad:2, pow:3, go:'건물을 뛰어넘어 아무 데나 착지한다', end:'쿵 찍을 때마다 옆 건물이 상한다' },
  rocket: { name:'로켓이', wild:1, spd:8, fuse:3, rad:1.9, pow:3, go:'건물을 뚫고 날다 끝에 닿으면 꺾는다', end:'뚫린 건물마다 상처가 난다' },
  spin:   { name:'빙글이', wild:1, spd:7.5, fuse:5, rad:2, pow:3, go:'건물 벽을 타고 빙글빙글 돈다', end:'도는 동안 벽을 계속 갈아 낸다' },
  crowd:  { name:'쪼르르', wild:1, spd:5.2, fuse:2.6, rad:1.4, pow:2, go:'떨어지자마자 넷으로 갈라져 흩어진다', end:'꼬마들이 하나씩 따로 터진다' },
  walk:   { spd:3.6, fuse:6, rad:2.4, pow:4, go:'어디로 갈지 자기도 모른다', end:'6초 뒤 꿈에서 깨며 터진다' },
  talk:   { spd:4.6, fuse:6, rad:1.7, pow:2, go:'가까운 폭탄을 졸졸 쫓아다닌다', end:'멀리까지 깨운다. 자다 깬 폭탄은 훨씬 크게 터진다' },
  shy:    { spd:5, fuse:4.5, rad:2.3, pow:4, go:'누가 다가오면 기겁하고 달아난다', end:'누가 놀랄 때마다 부풀다가 구석에서 터진다' },
  att:    { spd:3.6, fuse:7, rad:2.6, pow:3, go:'건물이 가장 많은 자리로 간다', end:'자리를 잡고 포즈를 취한 뒤 터진다' },
  grudge: { spd:4, fuse:9, rad:2.1, pow:4, go:'가장 높은 건물을 찾아간다', end:'벽에 닿으면 터지고 불씨를 남긴다' },
  lazy:   { spd:0, fuse:10, rad:3, pow:5, go:'떨어진 자리에서 잔다. 남이 부딪히면 밀려난다', end:'10초 뒤에나 터진다. 옆에서 터지면 바로 깬다' }
};
T.KINDS = Object.keys(T.BOMB); // 기존 선택지에 나오는 열셋
T.MINI = { name:'꼬마', spd:5.2, fuse:2.6, rad:1.4, pow:2 };
T.SAY = { hot:'빨리 터지고 집에 갈래!', dash:'저기까지만! 아니, 저기까지만!', ball:'벽이 먼저 쳤어요.', hop:'층간 소음 아니고 업무예요.', rocket:'멈추는 법은 안 배웠는데요.', spin:'야근도 돌고 도는 거죠.', crowd:'우리 넷인데 월급은 하나예요?', walk:'음냐… 저 출근했어요…', talk:'있잖아 있잖아, 들었어?', shy:'저요? 저 말고요…', att:'다들 저 보고 있죠?', grudge:'시켰다 이거지.', lazy:'5분만 더…' };
// 상태 셋으로 폭탄을 잇는다. 1은 상태를 만들고 0은 그 상태를 써먹는다
T.TAG = { lazy:['잠',1], walk:['잠',1], talk:['잠',0], dash:['부딪힘',1], ball:['부딪힘',1], spin:['부딪힘',1], hot:['부딪힘',0], crowd:['놀람',1], hop:['놀람',1], rocket:['놀람',1], shy:['놀람',0] };
T.GROW = { hot:[.2, .5], shy:[.3, .6], max:9, wakeR:1, wakeP:3 };
T.ORDER = {
  nap:    { name:'낮잠 시간', tag:'잠', d:'자다가 깨어 터지면 범위가 한 칸 넓다' },
  night:  { name:'야간 근무', tag:'잠', d:'안 뽑힌 느긋이나 몽유병이 끝에 둘까지 더 나온다' },
  bumper: { name:'범퍼카', tag:'부딪힘', d:'폭탄끼리 부딪히면 둘 다 부푼다' },
  wall:   { name:'벽 타기 수당', tag:'부딪힘', d:'건물에 부딪힐 때마다 10원' },
  drill:  { name:'비상 대피 훈련', tag:'놀람', d:'놀란 폭탄이 터지면 연쇄를 하나 더 센다' },
  noise:  { name:'놀란 가슴', tag:'놀람', d:'폭탄이 놀랄 때마다 그 폭탄이 부푼다' },
  lean:   { name:'소수 정예', tag:'', d:'덱이 10개 이하면 연쇄 배수 +1' },
  powder: { name:'화약 관리', tag:'', d:'화약통을 땅까지 내리면 폭탄을 하나 더 뽑는다' }
};
T.STAT = { spd:{ name:'발', add:2 }, fuse:{ name:'심지', add:2.5 }, rad:{ name:'범위', add:.14 }, pow:{ name:'화력', add:2 } };
T.CITY = [
  { id:'ruin', name:'폐허 도시', why:'다들 이사 가고 구경꾼만 남은 도시. 금이 가서 쉽게 무너집니다.', rule:'높은 건물은 폭발 반대쪽으로 넘어지며 옆 건물을 칩니다.', hp:2.4, tall:[1,3] },
  { id:'clean', name:'새 도시', why:'다 지었는데 한 집도 팔리지 않았습니다. 멀쩡하지만 없애야 합니다.', rule:'관리 로봇이 덜 부서진 건물을 고칩니다. 한 번에 끝까지 무너뜨리세요.', hp:2.3, tall:[2,4], heal:4 },
  { id:'old', name:'고대 마을', why:'곧 댐에 잠깁니다. 주민은 이미 옮겨 갔습니다.', rule:'빛나는 사당은 옮길 유적입니다. 부수면 벌금 120원.', hp:3, tall:[1,2], keep:3, fine:120 }
];
T.DEBT = [1900, 3200, 5800];
T.START = ['dash','dash','ball','hop','rocket','crowd','hot','shy','lazy','lazy'];
const DIR4 = [[1,0],[0,1],[-1,0],[0,-1]];
T.who = b => b.type === 'mini' ? 'crowd' : b.type; // 꼬마가 번 돈은 쪼르르 몫
T.Town = class {
  constructor(o) { this.o = o; this.city = T.CITY[o.city]; this.seed = o.seed; this.r = L.rng(o.seed); this.t = 0; this.kind = new Uint8Array(T.C * T.R); this.at = new Int16Array(T.C * T.R).fill(-1); this.B = []; this.gen(); this.total = this.B.filter(b => !b.keep).reduce((a, b) => a + b.h, 0); this.down = 0; this.deck = L.shuffle(o.deck.map(b => ({ ...b })), this.r); this.rest = o.draw ? this.deck.splice(o.draw) : []; this.by = {}; this.earn = {}; this.cr = null; this.alone = 0; this.chains = 0; this.bombs = []; this.fires = []; this.falls = []; this.ev = []; this.id = 0; this.cool = 0; this.n = 0; this.pile = 0; this.quiet = 0; this.cash = 0; this.best = 0; this.over = false; }
  k(x, y) { return x < 0 || y < 0 || x >= T.C || y >= T.R ? 0 : this.kind[y * T.C + x]; }
  bat(x, y) { return x < 0 || y < 0 || x >= T.C || y >= T.R ? -1 : this.at[y * T.C + x]; }
  open(x, y) { return this.k(x, y) > 0 && this.bat(x, y) < 0; }
  /* 도시 만들기. 0 빈 곳, 1 길, 2 마당, 3 잔해, 4 물 위 다리 */
  gen() { const { C, R } = T, r = this.r, id = this.city.id, K = this.kind, set = (x, y, v) => { if (x >= 0 && y >= 0 && x < C && y < R) K[y * C + x] = v; };
    const ph = r() * 6, edge = (x, y) => { const a = Math.atan2(y - R / 2, x - C / 2); return Math.hypot((x + .5 - C / 2) / (C / 2), (y + .5 - R / 2) / (R / 2)) < (id === 'clean' ? 1.3 : id === 'ruin' ? 1.02 : .98) + Math.sin(a * 3 + ph) * .1 + Math.sin(a * 7 + ph * 2) * .06; };
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (y > 0 && edge(x, y)) set(x, y, 2);
    const cut = (len, a, b, w) => { const o = []; let p = a === 0 ? 0 : a + (r() * 2 | 0); while (p < len) { o.push(p); p += w + b[0] + (r() * (b[1] - b[0] + 1) | 0); } return o; };
    const rw = id === 'clean' ? 2 : 1, xs = id === 'clean' ? [0, 6, 12, 18, 24] : cut(C, 2, id === 'ruin' ? [4, 6] : [3, 5], rw), ys = id === 'clean' ? [0, 4, 8, 12, 16] : cut(R, 2, id === 'ruin' ? [4, 4] : [2, 4], rw);
    for (const x of xs) for (let y = 0; y < R; y++) for (let k = 0; k < rw; k++) if (this.k(x + k, y)) set(x + k, y, 1); for (const y of ys) for (let x = 0; x < C; x++) for (let k = 0; k < rw; k++) if (this.k(x, y + k)) set(x, y + k, 1);
    if (id === 'old') { let x = 6 + r() * 12 | 0; for (let y = 0; y < R; y++) { const br = ys.includes(y); for (const q of [x, x + 1]) if (this.k(q, y)) set(q, y, br ? 4 : 0), this.water = (this.water || new Set()).add(y * C + q); if (y % 3 === 2) x = Math.max(3, Math.min(C - 5, x + (r() < .5 ? 1 : -1))); } }
    const plaza = [4 + r() * (C - 10) | 0, 4 + r() * (R - 9) | 0]; const [h0, h1] = this.city.tall;
    const free = (x, y, w, d) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (this.k(i, j) !== 2 || this.bat(i, j) >= 0) return false; return true; };
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { if (this.k(x, y) !== 2 || this.bat(x, y) >= 0) continue; const inP = Math.abs(x - plaza[0]) < 3 && Math.abs(y - plaza[1]) < 2, skip = inP || r() < (id === 'ruin' ? .2 : id === 'old' ? .16 : .02); if (skip) continue;
      const sizes = id === 'clean' ? [[2,2],[2,1]] : id === 'old' ? [[2,2],[2,1],[1,1]] : [[3,2],[2,2],[2,1],[1,1]], s = (r() < .45 ? sizes.slice(1) : sizes).find(([w, d]) => free(x, y, w, d)); if (!s) continue; const [w, d] = s; let h = h0 + (r() * (h1 - h0 + 1) | 0); if (w * d === 1) h = Math.min(h, 2);
      const hp = Math.max(1, Math.round(h * this.city.hp * (1 + (this.o.lv || 0) * .22) * (w * d > 3 ? 1.15 : 1))), i = this.B.push({ x, y, w, d, h, hp, max:hp, hue:r() * 4 | 0, v:r(), st:'up', hurt:-9 }) - 1; for (let a = x; a < x + w; a++) for (let b = y; b < y + d; b++) this.at[b * C + a] = i; }
    if (this.city.keep) L.shuffle(this.B.filter(b => b.w === 2), r).slice(0, this.city.keep).forEach(b => { b.keep = true; b.h = 1; b.hp = b.max = Math.round(4 + (this.o.lv || 0) * 1.5); }); }
  /* 떨어뜨리기 */
  spot(x, y) { x |= 0; y |= 0; let g = null, m = 9; for (let j = y - 2; j <= y + 2; j++) for (let i = x - 2; i <= x + 2; i++) if (this.open(i, j)) { const d = Math.hypot(i - x, j - y); if (d < m) { m = d; g = [i, j]; } } return g; }
  get out() { return this.bombs.filter(b => b.st !== 'gone' && b.type !== 'mini').length; }
  get can() { return !this.over && this.deck.length > 0 && this.cool <= 0 && this.out < T.RULE.out; }
  make(c, x, y) { const S = T.BOMB[c.type] || T.MINI, u = c.up || {}, g = k => S[k] + (u[k] || 0) * T.STAT[k].add; return { uid:c.uid, type:c.type, up:u, x:x + .5, y:y + .5, cx:x, cy:y, to:null, d:null, panic:0, bump:0, z:0, spd:S.spd ? g('spd') : 0, fuse:g('fuse'), max:g('fuse'), rad:g('rad'), pow:g('pow'), st:'walk', turns:0, air:.4, r:L.rng(this.seed * 7 + this.id * 131 + 5) }; }
  drop(x, y) { if (!this.can) return null; const g = this.spot(x, y); if (!g) return null; const b = this.make(this.deck.shift(), ...g); b.id = ++this.id; this.bombs.push(b); this.cool = T.RULE.cool; this.ev.push({ k:'drop', b }); return b; }
  // 지금 떨어뜨리면 갈 길. 다른 폭탄이 움직이면 달라질 수 있다
  guess(x, y) { const c = this.deck[0], g = c && this.spot(x, y); if (!g) return null; this.id++; const b = this.make(c, ...g); this.id--; b.air = 0; b.ghost = true; const pts = [[b.x, b.y]]; for (let i = 0; i < 900; i++) { if (this.walk(b, 1 / 30)) break; if (i % 3 === 0) pts.push([b.x, b.y]); } pts.push([b.x, b.y]); return { pts, x:b.x, y:b.y, rad:b.rad, start:g, sure:!['walk','hop','crowd'].includes(c.type), type:c.type }; }
  /* 상태와 작업 지침 */
  has(k) { return !!this.o.orders?.includes(k); }
  asleep(b) { return (b.type === 'lazy' || b.type === 'walk') && b.st === 'walk'; }
  grow(b, R, p) { if ((b.gr = (b.gr || 0) + 1) > T.GROW.max) return; b.rad += R; b.pow += p; this.ev.push({ k:'grow', b }); }
  emit(e) { this.ev.push(e); if (e.k === 'bump' && this.has('wall')) this.cash += T.RULE.wall; const w = e.k === 'scare' ? 'shy' : 'hot'; for (const b of this.bombs) if (b.type === w && b.st === 'walk' && b.air <= 0) this.grow(b, ...T.GROW[w]); if (e.k === 'scare' && this.has('noise') && e.b.st === 'walk') this.grow(e.b, .35, .8); if (e.k === 'crash' && this.has('bumper')) for (const b of [e.p, e.q]) this.grow(b, .5, 1.3); }
  // 가까운 폭탄을 놀라게 한다
  shock(x, y, R, t = T.RULE.panic, src) { for (const o of this.bombs) if (o !== src && o.st === 'walk' && o.air <= 0 && o.spd && !o.pose && Math.hypot(o.x - x, o.y - y) < R) { if (o.panic <= 0) this.emit({ k:'scare', b:o }); o.panic = Math.max(o.panic, t); } }
  mult(n) { return 1 + (Math.max(1, n) - 1) * .5 + (this.has('lean') && this.o.deck.length <= T.RULE.lean ? 1 : 0); }
  settleUp(floor) { const n = this.n, pay = Math.round(this.pile * floor * this.mult(n)), all = Object.values(this.by).reduce((a, b) => a + b, 0) || 1; for (const k in this.by) this.earn[k] = (this.earn[k] || 0) + pay * this.by[k] / all; this.by = {}; if (n) this.chains++; if (n === 1) this.alone++; this.cash += pay; this.best = Math.max(this.best, n); this.ev.push({ k:'end', n, pay, cut:this.pile }); this.n = 0; this.pile = 0; this.quiet = 0; }
  more(k, n) { const a = this.rest.filter(k).slice(0, n); if (!a.length) return false; this.rest = this.rest.filter(b => !a.includes(b)); this.deck.push(...a); this.ev.push({ k:'more', n:a.length }); return true; }
  encore() { if (this.late || !this.has('night')) return false; this.late = true; return this.more(b => b.type === 'lazy' || b.type === 'walk', 2); }
  /* 걷기 */
  stand() {} // 높낮이가 있는 도시(block.js)가 쓴다
  bfs(x, y, max = 40) { const { C, R } = T, D = new Int16Array(C * R).fill(-1), F = new Int16Array(C * R).fill(-1), q = [y * C + x]; D[q[0]] = 0; for (let i = 0; i < q.length; i++) { const p = q[i], px = p % C, py = p / C | 0; if (D[p] >= max) continue; for (const [a, b] of DIR4) if (this.open(px + a, py + b)) { const n = (py + b) * C + px + a; if (D[n] < 0) { D[n] = D[p] + 1; F[n] = p; q.push(n); } } } return { D, F, q }; }
  near(b, x, y) { const qx = Math.max(b.x, Math.min(b.x + b.w, x)), qy = Math.max(b.y, Math.min(b.y + b.d, y)); return Math.hypot(qx - x, qy - y); }
  worth(x, y, R) { let v = 0; for (const b of this.B) if (b.st === 'up' && this.near(b, x, y) < R) v += b.keep ? -4 : Math.min(b.hp, 5); return v; }
  others(b) { return this.bombs.filter(o => o !== b && o.st !== 'gone'); }
  goal(b) { const { C } = T, S = this.bfs(b.cx, b.cy, b.type === 'grudge' ? 14 : b.type === 'shy' ? 6 : 9), pick = f => { let g = -1, m = -1e9; for (const p of S.q) { const v = f(p % C, p / C | 0, S.D[p]); if (v > m) { m = v; g = p; } } return g; }; let g = -1;
    if (b.type === 'att') g = pick((x, y, d) => this.worth(x + .5, y + .5, b.rad) - d * .3);
    if (b.type === 'grudge') g = pick((x, y, d) => { let v = -99; for (const [i, j] of DIR4) { const k = this.bat(x + i, y + j); if (k >= 0 && !this.B[k].keep) v = Math.max(v, this.B[k].h * 5 - d); } return v; });
    if (b.type === 'shy') { const o = this.others(b); g = pick((x, y, d) => { let w = 0; for (const [i, j] of DIR4) if (!this.open(x + i, y + j)) w++; return w * 1.4 + Math.min(5, ...o.map(q => Math.hypot(q.x - x - .5, q.y - y - .5))) * (o.length ? .9 : 0) - d * .12; }); }
    if (b.type === 'talk') { const o = this.others(b); if (o.length) g = pick((x, y, d) => -Math.min(...o.map(q => Math.hypot(q.x - x - .5, q.y - y - .5))) * 3 - d * .1); else return this.roam(b); }
    if (g < 0) return null; const me = b.cy * C + b.cx; if (g === me) return 'here'; while (S.F[g] !== me) g = S.F[g]; return [g % C, g / C | 0]; }
  roam(b) { const o = DIR4.filter(([i, j]) => this.open(b.cx + i, b.cy + j)); if (!o.length) return 'here'; const f = o.filter(d => !b.d || d[0] !== -b.d[0] || d[1] !== -b.d[1]), a = f.length ? f : o, d = a[b.r() * a.length | 0]; b.d = d; return [b.cx + d[0], b.cy + d[1]]; }
  next(b) { const y = b.type; if (y === 'walk') return this.roam(b);
    if (y === 'mini' || b.panic > 0) return this.roam(b);
    if (y === 'hop') { const o = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = Math.hypot(i, j); if (d >= 2 && d <= 4.2 && this.open(b.cx + i, b.cy + j)) o.push([b.cx + i, b.cy + j]); } if (!o.length) return 'here'; b.leap = 1; return o[b.r() * o.length | 0]; }
    if (y === 'spin') { const ok = d => this.open(b.cx + d[0], b.cy + d[1]), R = d => [-d[1], d[0]]; if (!b.d) { b.d = DIR4.find(d => ok(d) && !ok(R(d))) || DIR4.find(ok); if (!b.d) return 'here'; } const w = R(b.d), k = this.bat(b.cx + w[0], b.cy + w[1]); if (k >= 0) { b.wall = 1; if (!b.ghost) { this.hit(k, .5, w); this.ev.push({ k:'grind', x:b.x + w[0] * .5, y:b.y + w[1] * .5 }); } } const L4 = [b.d[1], -b.d[0]], o = (b.wall ? [w, b.d, L4] : [b.d, L4, w]).concat([[-b.d[0], -b.d[1]]]).find(ok); if (!o) return 'here'; b.d = o; return [b.cx + o[0], b.cy + o[1]]; }
    if (y === 'hot' || y === 'dash') { const ok = d => this.open(b.cx + d[0], b.cy + d[1]); if (!b.d || !b.d[0] === !b.d[1]) { const o = DIR4.map(d => { let n = 0; while (this.open(b.cx + d[0] * (n + 1), b.cy + d[1] * (n + 1))) n++; return [n, d]; }), v = y === 'dash' ? o.map(([n, d], i) => [n + o[(i + 2) % 4][0], d]) : o; v.sort((p, q) => q[0] - p[0]); if (!v[0][0]) return 'here'; b.d = v[0][1]; }
      if (ok(b.d)) return [b.cx + b.d[0], b.cy + b.d[1]]; b.turns++; if (y === 'dash') { const k = this.bat(b.cx + b.d[0], b.cy + b.d[1]); b.spd = Math.min(13, b.spd * 1.16); b.pow = Math.min(7, b.pow + .5); if (!b.ghost) { if (k >= 0) this.hit(k, 2, b.d); this.emit({ k:'bump', x:b.x + b.d[0] * .5, y:b.y + b.d[1] * .5 }); } b.d = [-b.d[0], -b.d[1]]; return ok(b.d) ? [b.cx + b.d[0], b.cy + b.d[1]] : 'here'; }
      if (b.turns >= 4) return 'end'; const s = [[b.d[1], b.d[0]], [-b.d[1], -b.d[0]]].filter(ok); if (!s.length) return 'end'; b.d = s[b.r() * s.length | 0]; return [b.cx + b.d[0], b.cy + b.d[1]]; }
    return this.goal(b); }
  // 참이면 스스로 터질 때
  walk(b, dt) { if (!b.ghost) this.cr = T.who(b); if (b.air > 0) { b.air -= dt; if (b.air <= 0 && !b.ghost) { if (b.type === 'crowd') this.split(b); else this.ev.push({ k:'land', b }); } return false; } if (b.type === 'crowd') return true; b.fuse -= dt; b.bump -= dt; if (b.fuse <= 0 && !b.z) return true; if (b.panic > 0) b.panic -= dt;
    if (b.type === 'ball' || b.type === 'rocket') { this.fly(b, dt); return false; } if (!b.spd && !b.to) return false; if (b.pose) { b.pose -= dt; return b.pose <= 0; }
    if (!b.to) { const g = this.next(b); if (g === 'end') return true; if (g === 'here' || !g) { b.mv = false; if (b.type === 'att') b.pose = Math.min(1, b.fuse); if (b.type === 'grudge') return true; return false; } b.to = g; b.from = [b.x, b.y]; b.face = Math.sign(g[0] - b.cx) || b.face; }
    if (!this.open(...b.to) && !b.leap) { b.to = null; return false; } b.mv = true; const X = b.to[0] + .5, Y = b.to[1] + .5, d = Math.hypot(X - b.x, Y - b.y), s = this.pace(b) * dt; if (b.leap) { const all = Math.hypot(X - b.from[0], Y - b.from[1]); b.z = Math.sin(Math.PI * Math.min(1, 1 - d / all)) * 1.9 + .01; }
    if (d <= s) { b.x = X; b.y = Y; [b.cx, b.cy] = b.to; b.to = null; if (b.leap) { b.leap = 0; b.z = 0; if (!b.ghost) { for (let i = 0; i < this.B.length; i++) { const q = this.B[i]; if (q.st === 'up' && this.near(q, X, Y) < 1) this.hit(i, 1, [Math.sign(q.x + q.w / 2 - X), 0][0] ? [Math.sign(q.x + q.w / 2 - X), 0] : [0, 1]); } this.ev.push({ k:'stomp', x:X, y:Y }); this.shock(X, Y, 2.6, undefined, b); } } } else { b.x += (X - b.x) / d * s; b.y += (Y - b.y) / d * s; } return false; }
  // 겁을 먹거나 심지가 다 타면 빨라진다
  pace(b) { return (b.spd || 7) * (b.panic > 0 && b.type !== 'rocket' ? 1.6 : 1) * (b.fuse < 1.2 && b.type !== 'att' ? 1.35 : 1); }
  // 통통이는 벽에 튕기고, 로켓이는 건물을 뚫고 도시 끝에서만 꺾인다
  fly(b, dt) { const rk = b.type === 'rocket'; if (!b.d) { const o = [[1,1],[-1,1],[1,-1],[-1,-1]].map(d => { let v = 0; for (let i = 1; i < 6; i++) { const x = b.cx + d[0] * i, y = b.cy + d[1] * i; if (rk ? this.k(x, y) : this.open(x, y)) v++; else break; } return [v + b.r() * .5, d]; }).sort((p, q) => q[0] - p[0]); b.d = [o[0][1][0] * .75, o[0][1][1] * .66]; } b.mv = true; b.face = Math.sign(b.d[0]); let left = this.pace(b) * dt; while (left > 0) { const s = Math.min(.2, left); left -= s;
      for (const ax of [0, 1]) { const x = b.x + (ax ? 0 : b.d[0] * s), y = b.y + (ax ? b.d[1] * s : 0), X = Math.floor(x), Y = Math.floor(y), free = rk ? this.k(X, Y) > 0 || this.water?.has(Y * T.C + X) : this.open(X, Y); if (free) { b.x = x; b.y = y; continue; } b.d[ax] *= -1; b.d[1 - ax] = Math.sign(b.d[1 - ax]) * (.45 + b.r() * .45); b.turns++; if (b.ghost) continue; const k = this.bat(X, Y); if (!rk) { b.pow = Math.min(6, b.pow + .4); if (k >= 0) this.hit(k, 1, ax ? [0, -Math.sign(b.d[1])] : [-Math.sign(b.d[0]), 0]); } this.emit({ k:'bump', x, y }); }
      if (rk) { const k = this.bat(Math.floor(b.x), Math.floor(b.y)); if (k !== b.in) { b.in = k; if (k >= 0 && !b.ghost) { this.hit(k, b.pow > 4 ? 2 : 1, Math.abs(b.d[0]) > Math.abs(b.d[1]) ? [Math.sign(b.d[0]), 0] : [0, Math.sign(b.d[1])]); this.emit({ k:'bump', x:b.x, y:b.y }); this.shock(b.x, b.y, 1.8, undefined, b); } } } } b.cx = Math.floor(b.x); b.cy = Math.floor(b.y); }
  split(b) { b.st = 'gone'; this.ev.push({ k:'split', x:b.x, y:b.y }); this.shock(b.x, b.y, 3.2, undefined, b); for (let i = 0; i < 4; i++) { this.id++; const q = this.make({ uid:-this.id, type:'mini', up:b.up }, b.cx, b.cy); q.id = this.id; q.air = 0; q.max = q.fuse += i * .55; q.d = DIR4[i]; q.bump = .8; this.bombs.push(q); } }
  // 서로 부딪히면 튕겨 나가며 더 빨라지고, 자는 폭탄은 밀려난다
  crash() { const a = this.bombs; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j]; if (p.st !== 'walk' || q.st !== 'walk' || p.air > 0 || q.air > 0 || p.z > .6 || q.z > .6 || p.bump > 0 || q.bump > 0 || !(p.mv || q.mv) || Math.hypot(p.x - q.x, p.y - q.y) > .65) continue; p.bump = q.bump = .9; this.emit({ k:'crash', p, q, x:(p.x + q.x) / 2, y:(p.y + q.y) / 2 }); for (const [o, w] of [[p, q], [q, p]]) { this.stand(o); if (!o.spd) { const d = w.d && w.d.every(Number.isInteger) && this.open(o.cx + w.d[0], o.cy + w.d[1]) ? w.d : DIR4.find(d => this.open(o.cx + d[0], o.cy + d[1])); if (d) o.to = [o.cx + d[0], o.cy + d[1]]; } else if (o.type === 'ball' || o.type === 'rocket') { if (o.d) o.d = [-o.d[0], o.d[1]]; } else if (!o.leap && !o.pose) { if (o.d) o.d = [-o.d[0], -o.d[1]]; if (o.to) { const back = [o.cx, o.cy]; o.cx = o.to[0]; o.cy = o.to[1]; o.to = back; if (!this.open(o.cx, o.cy)) [o.cx, o.cy] = back; } o.panic = Math.max(o.panic, .5); } } } }
  /* 터지고 무너지기 */
  light(b, s, by) { if (b.st === 'gone' || b.st === 'lit') return; if (this.asleep(b)) { const t = by === 'talk'; if (t || this.has('nap')) { b.rad += (t ? T.GROW.wakeR : 0) + (this.has('nap') ? 1 : 0); b.pow += t ? T.GROW.wakeP : 1; this.ev.push({ k:'grow', b }); } } b.st = 'lit'; b.lit = s; b.chain = true; this.ev.push({ k:'wake', b }); }
  count(b) { this.cr = b ? T.who(b) : this.cr; this.n += b && b.panic > 0 && this.has('drill') ? 2 : 1; }
  boom(b) { b.st = 'gone'; this.count(b); this.quiet = 0; this.ev.push({ k:'boom', x:b.x, y:b.y, R:b.rad, n:this.n, b }); const p = Math.round(b.pow) + Math.min(3, this.n - 1); for (let i = 0; i < this.B.length; i++) { const q = this.B[i]; if (q.st === 'up' && this.near(q, b.x, b.y) < b.rad) { const dx = q.x + q.w / 2 - b.x, dy = q.y + q.d / 2 - b.y; this.hit(i, p, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1]); } }
    const far = b.type === 'talk' ? 8 : b.rad + T.RULE.spark; for (const o of this.others(b)) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (o.st === 'walk' && o.air <= 0 && d < far) this.light(o, .14 + d * .05, b.type); else if (o.st === 'walk' && o.air <= 0 && o.spd && !o.pose && d < far + 3.5) { if (o.panic <= 0) this.emit({ k:'scare', b:o }); o.panic = T.RULE.panic; } } if (b.type === 'grudge') this.fires.push({ x:b.x, y:b.y, t:5, tick:1 }); }
  hit(i, p, dir) { const q = this.B[i]; if (q.st !== 'up') return; q.hp -= p; q.hurt = this.t; q.shake = .25; if (q.hp > 0) return void this.ev.push({ k:'crack', q }); q.st = 'fall'; for (let x = q.x; x < q.x + q.w; x++) for (let y = q.y; y < q.y + q.d; y++) { this.at[y * T.C + x] = -1; this.kind[y * T.C + x] = 3; } if (q.keep) { this.cash = this.cash - this.city.fine; this.ev.push({ k:'fine', q }); } else { this.down += q.h; this.pile += q.h; this.by[this.cr] = (this.by[this.cr] || 0) + q.h; } this.quiet = 0; q.tip = q.h > 1 && !q.keep; q.dir = dir; this.falls.push({ q, cr:this.cr, t:0, len:q.tip ? .38 + q.h * .07 : .35 }); this.ev.push({ k:'fall', q }); }
  land(f) { this.cr = f.cr; const q = f.q, [a, b] = q.dir || [0, 1]; q.st = 'gone'; if (!q.tip) { this.ev.push({ k:'dust', x:q.x, y:q.y, w:q.w, d:q.d, q }); return; } const z = a > 0 ? [q.x + q.w, q.y, q.h, q.d] : a < 0 ? [q.x - q.h, q.y, q.h, q.d] : b > 0 ? [q.x, q.y + q.d, q.w, q.h] : [q.x, q.y - q.h, q.w, q.h]; let any = 0; const S = new Set(); for (let x = z[0]; x < z[0] + z[2]; x++) for (let y = z[1]; y < z[1] + z[3]; y++) { const i = this.bat(x, y); if (i >= 0) S.add(i); }
    for (const i of S) { const w = this.B[i]; this.hit(i, Math.ceil(q.h * 1.5), q.dir); if (w.st === 'fall') { any++; this.n++; } } for (const o of this.others(null)) if (o.st === 'walk' && o.air <= 0 && o.x > z[0] - .3 && o.x < z[0] + z[2] + .3 && o.y > z[1] - .3 && o.y < z[1] + z[3] + .3) this.light(o, .1); this.ev.push({ k:'dust', x:z[0], y:z[1], w:z[2], d:z[3], q, any, n:this.n }); }
  step(dt) { if (this.over) return; this.t += dt; this.cool -= dt; this.crash(); for (const b of this.bombs) { if (b.st === 'walk') { if (this.walk(b, dt)) this.boom(b); } else if (b.st === 'lit') { b.lit -= dt; if (b.lit <= 0) this.boom(b); } } this.bombs = this.bombs.filter(b => b.st !== 'gone');
    for (const f of this.falls.slice()) { f.t += dt; if (f.t >= f.len) { this.falls.splice(this.falls.indexOf(f), 1); this.land(f); } }
    for (const f of this.fires) { this.cr = 'grudge'; f.t -= dt; f.tick -= dt; for (const o of this.bombs) if (o.st === 'walk' && o.air <= 0 && Math.hypot(o.x - f.x, o.y - f.y) < .8) this.light(o, .1); if (f.tick <= 0) { f.tick = 1; this.B.forEach((q, i) => { if (q.st === 'up' && !q.keep && this.near(q, f.x, f.y) < 1) this.hit(i, 1, [0, 1]); }); } } this.fires = this.fires.filter(f => f.t > 0);
    if (this.city.heal) for (const q of this.B) if (q.st === 'up' && q.hp < q.max && this.t - q.hurt > this.city.heal) { q.hurt = this.t - this.city.heal + 1.2; q.hp = Math.min(q.max, q.hp + 1); this.ev.push({ k:'heal', q }); }
    const busy = this.falls.length || this.bombs.some(b => b.st === 'lit'); if (this.pile || this.n) { if (busy) this.quiet = 0; else if ((this.quiet += dt) > .4) { this.settleUp(T.RULE.floor); } }
    if (!busy && !this.n && !this.pile) { const all = this.down >= this.total; if (!all && !this.deck.length && !this.bombs.length && !this.fires.length && this.encore()) return; if (all || (!this.deck.length && !this.bombs.length && !this.fires.length)) { if (all) this.cash += this.bonus = (this.deck.length + this.bombs.length) * T.RULE.clear + 100; this.over = true; this.ev.push({ k:'over', all }); } } }
  get pct() { return Math.round(this.down / this.total * 100); }
};
T.Run = class { constructor(seed = Date.now() & 0xfffffff) { this.seed = seed; this.r = L.rng(seed); this.id = 0; this.deck = this.start.map(type => ({ uid:++this.id, type, up:{} })); this.gold = 0; this.at = 0; this.risk = false; this.orders = []; this.fired = -1; this.st = { best:0, floors:0, earned:0, earn:{}, used:{}, alone:0, chains:0 }; }
  get rule() { return T.RULE; } get start() { return T.START; } get debts() { return T.DEBT; } // 구역을 골라 다니는 도전이면 route에 고른 순서가 들어 있다
  get leg() { return Math.min(2, this.at >> 1); } get city() { return this.route ? this.route[this.leg] ?? this.route[this.route.length - 1] ?? 0 : this.leg; } get debt() { return this.due(this.leg); } due(i, city = this.route ? this.route[i] : i) { return Math.round(this.debts[i] * (this.route && W.CITY[city]?.debt[i ? 1 : 0] || 1) / 50) * 50; } get second() { return this.at % 2 === 1; }
  get opts() { return { city:this.city, leg:this.leg, lv:this.at % 2, seed:this.seed * 31 + this.at * 977 + (this.risk ? 7 : 0) | 0, deck:this.deck, draw:this.risk ? this.rule.risk : this.rule.draw, orders:this.orders }; }
  site() { return new T.Town(this.opts); }
  result(s) { const t = this.st; this.gold = Math.max(0, this.gold + s.cash); t.best = Math.max(t.best, s.best); t.floors += s.down; t.earned += Math.max(0, s.cash); t.alone += s.alone; t.chains += s.chains; for (const k in s.earn) t.earn[k] = (t.earn[k] || 0) + s.earn[k]; const left = new Set(s.rest.map(b => b.uid)); for (const b of this.deck) if (!left.has(b.uid)) t.used[b.type] = (t.used[b.type] || 0) + 1; }
  // 세 장 중 첫 장은 절반의 확률로 내 덱에 많은 상태와 이어진다
  offer() { const all = L.shuffle(T.KINDS.slice(), this.r), top = this.tags()[0]; if (top && top[1] > 1 && this.r() < .5) { const i = all.findIndex(k => T.TAG[k]?.[0] === top[0]); all.unshift(...all.splice(i, 1)); } return all.slice(0, this.rule.offer || 3).map(type => { const up = {}; for (let i = 0, n = this.rule.level ? this.rule.level[this.at] : 1 + (this.at > 2); i < n; i++) { const k = L.shuffle((this.rule.train || Object.keys(T.STAT)).filter(k => T.BOMB[type].spd || k !== 'spd'), this.r)[0]; up[k] = (up[k] || 0) + 1; } return { type, up }; }); }
  // 상태마다 [이름, 폭탄 수, 만드는 수, 써먹는 수]
  tags() { return ['잠', '부딪힘', '놀람'].map(t => { const a = this.deck.filter(b => T.TAG[b.type]?.[0] === t), m = a.filter(b => T.TAG[b.type][1]).length; return [t, a.length, m, a.length - m]; }).sort((a, b) => b[1] - a[1]); }
  get pool() { return Object.keys(T.ORDER).filter(k => k !== 'powder'); } // 이 도시에는 화약통이 없다
  orderOffer() { return L.shuffle(this.pool.filter(k => !this.orders.includes(k)), this.r).slice(0, 3); }
  add(b) { for (let i = 0; i < (this.rule.pair || 1); i++) this.deck.push({ uid:++this.id, type:b.type, up:{ ...b.up } }); }
  skip() { this.gold += T.RULE.skip; }
  take(k) { if (this.orders.length < T.RULE.slots) this.orders.push(k); }
  get canFire() { return this.fired !== this.leg && this.deck.length > this.rule.min; }
  // 한 종류를 모두 내보낸다
  fits(type) { return this.deck.filter(b => b.type !== type).length >= this.rule.min; }
  fire(type) { if (!this.canFire || !this.fits(type)) return; this.deck = this.deck.filter(b => b.type !== type); this.fired = this.leg; }
  // 왜 졌는지. 많이 번 폭탄, 못 번 폭탄, 고칠 점 하나
  why(short) { const e = Object.keys(this.st.used).map(k => [k, Math.round(this.st.earn[k] || 0), Math.round((this.st.earn[k] || 0) / this.st.used[k])]).sort((a, b) => b[2] - a[2]), out = [], [t, , m, u] = this.tags()[0]; if (e.length > 1) out.push({ k:'good', type:e[0][0], v:e[0][2] }, { k:'bad', type:e[e.length - 1][0], v:e[e.length - 1][2] });
    const solo = this.st.chains ? this.st.alone / this.st.chains : 0; out.push({ k:'tip', t:solo > .5 ? `폭발 ${this.st.chains}번 중 ${this.st.alone}번이 혼자 터졌습니다. 먼저 떨어뜨린 폭탄 곁에 붙여 보세요.` : m > 1 && !u ? `${t} 상태를 만드는 폭탄은 ${m}개인데 써먹는 폭탄이 없었습니다.` : u > 1 && !m ? `${t} 상태를 써먹는 폭탄은 ${u}개인데 만드는 폭탄이 없었습니다.` : this.deck.length > this.rule.draw * 2 ? `덱이 ${this.deck.length}개라 센 폭탄이 잘 안 뽑혔습니다. 먼저 퇴근시키거나 안 데려가 보세요.` : this.tags()[0][1] < 5 ? '덱이 여러 상태로 흩어져 있었습니다. 한 상태로 모아 보세요.' : '덱은 잘 모였습니다. 한 번에 더 길게 이어 보세요.' }); return out; }
  next() { if (this.second) { if (this.gold < this.debt) return 'lose'; this.gold -= this.debt; } this.at++; return this.at >= 6 ? 'win' : 'go'; } };
if (typeof module !== 'undefined') module.exports = T;
