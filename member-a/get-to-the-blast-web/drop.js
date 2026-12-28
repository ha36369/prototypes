// 로그라이크 규칙. 화면은 모른다. L.Site = 현장 한 판, L.Run = 덱과 지도와 빚을 가진 한 번의 도전
// 압박: 폭탄 every개마다 땅이 한 층 솟는다. 위험선을 넘은 채 grace개가 더 나오면 매몰. 숫자는 L.PRESS에서 바꾼다
Object.assign(L.TYPES, {
  ball: { name:'통통이', say:'한 번만 더 튈게!' }, walk: { name:'몽유병', say:'음냐… 어디 가지…' }, talk: { name:'수다쟁이', say:'얘들아 일어나 봐!' }
});
// nap: 잠든 뒤 폭탄 몇 개가 더 나올 때까지 버티나 / hit: 옆 폭발에 휘말렸을 때 몇 초 뒤 터지나
L.BOMB = {
  hot:    { fuse:0,   R:126, pow:3, nap:2, hit:.08, move:'벽에 튕기며 빠르게 오간다', act:'누르는 즉시 터진다', idle:'오래 두면 혼자 터진다' },
  att:    { fuse:2.4, R:196, pow:3, nap:3, hit:.9,  move:'무대처럼 크게 좌우로 흔들린다', act:'그 자리에 멈춰 포즈를 잡고 2.4초 뒤 크게 터진다', idle:'연쇄에 휘말리면 늦게 터진다' },
  shy:    { fuse:.9,  R:132, pow:3, nap:3, hit:.3,  move:'다른 폭탄을 피해 달아난다', act:'놀라서 튀어 올랐다가 0.9초 뒤 터진다', idle:'휘말리면 옆으로 뛴 뒤 터진다' },
  lazy:   { fuse:3,   R:200, pow:4, nap:6, hit:.6,  move:'낙엽처럼 천천히 떨어진다', act:'계속 내려가다 3초 뒤 세게 터진다', idle:'가장 오래 잔다' },
  grudge: { fuse:0,   R:130, pow:3, nap:4, hit:.2,  move:'가장 높은 건물로 다가간다', act:'즉시 터지고 불씨를 4초 남긴다', idle:'불씨에 닿은 폭탄은 깨어난다' },
  ball:   { fuse:0,   R:138, pow:2, nap:3, hit:.35, move:'건물과 벽에 통통 튄다', act:'즉시 터진다. 튄 횟수만큼 세진다', idle:'다섯 번 튀면 잠든다' },
  walk:   { fuse:1.6, R:150, pow:3, nap:4, hit:.25, move:'곧게 떨어진다', act:'1.6초 뒤 터진다', idle:'잠든 채 걸어 다닌다' },
  talk:   { fuse:0,   R:100, pow:2, nap:3, hit:.1,  move:'좌우로 가볍게 흔들린다', act:'즉시 터지며 멀리 있는 폭탄까지 깨운다', idle:'폭발은 약하다' }
};
L.QUIRK2 = {
  again: { name:'한 번 더', d:'0.5초 뒤 같은 자리에서 다시 터진다', cost:20 }, big: { name:'큰 몸', d:'폭발 범위가 30% 넓어진다', cost:16 },
  split: { name:'쪼개기', d:'터지면서 꼬마 폭탄 둘을 양옆으로 던진다', cost:20 }, hug: { name:'끌어안기', d:'터지기 직전, 근처에 잠든 폭탄을 끌어당긴다', cost:14 }, stay: { name:'엉덩이 무거움', d:'잠들면 절대 떠나지 않는다', cost:12 }
};
L.RELIC = {
  whistle: { name:'여분 망치', d:'현장마다 망치를 한 번 더 쓴다' }, coffee: { name:'푹신한 베개', d:'잠든 폭탄이 폭탄 2개만큼 더 버틴다' }, horn: { name:'확성기', d:'연쇄 5번째 폭발부터 피해가 두 배' },
  spread: { name:'기름통', d:'연쇄가 이어질수록 범위가 넓어진다' }, pay: { name:'보너스 봉투', d:'연쇄로 버는 돈이 1.3배' }, clone: { name:'복사기', d:'덱을 섞을 때마다 폭탄 하나가 한 번 더 나온다' },
  lunch: { name:'도시락', d:'모든 연쇄가 2번째 폭발부터 시작한다' }, dust: { name:'무너지는 벽', d:'떨어진 블록이 아래 블록에 피해 1을 준다' }
};
L.MODS = { steel:{ name:'철골', d:'회색 블록은 연쇄 3번째 폭발부터 부서진다' }, wind:{ name:'강풍', d:'떨어지는 폭탄이 한쪽으로 밀린다' }, grow:{ name:'흔들리는 땅', d:'폭탄 7개마다 땅이 한 층 더 솟는다' } };
L.PRESS = { every:2, line:3, grace:3, stop:3, maxHold:6, maxPay:6, station:5, boss:20, sweep:50 };
L.F = { C:10, R:12, S:76, W:760, H:912, B:26 };

L.Site = class {
  constructor(o) { const { C, R } = L.F; this.r = L.rng(o.seed); this.o = o; this.rel = new Set(o.relics || []); this.mod = o.mod || null; this.level = o.level; this.cells = Array(C * R).fill(null); this.gen();
    this.base = o.deck; this.deck = []; this.refill(); this.next = this.row();
    this.used = new Set(); this.cur = null; this.bombs = []; this.embers = []; this.n = 0; this.live = 0; this.best = 0; this.wait = 1.1; this.t = 0; this.hammers = this.rel.has('whistle') ? 2 : 1; this.over = false; this.ev = []; this.id = 0; this.drops = 0; this.wind = this.mod === 'wind' ? (this.r() < .5 ? -1 : 1) * 70 : 0;
    this.depth = 0; this.count = 0; this.hold = 0; this.danger = 0; this.cash = 0; this.pile = 0; this.dealt = 0; this.due = false; this.station = false; }
  // 자고 있는 폭탄을 뺀 나머지로 덱을 다시 섞는다
  refill() { const busy = new Set((this.bombs || []).filter(b => b.st !== 'gone').map(b => b.uid)), a = this.base.filter(b => !busy.has(b.uid)).map(b => ({ ...b })); if (this.rel.has('clone')) a.push({ ...this.base[this.r() * this.base.length | 0], ghost:true }); if (!a.length) a.push({ ...this.base[0] }); this.deck.push(...L.shuffle(a, this.r)); if (this.used) { this.used.clear(); this.ev.push({ k:'shuffle' }); } }
  row() { const hue = this.r() * 4 | 0; return Array.from({ length:L.F.C }, () => this.r() < .88 ? this.block(9, 9, hue) : null); }
  get lv() { return this.level + (this.depth || 0) / 7; }
  get high() { let h = 99; for (let c = 0; c < L.F.C; c++) h = Math.min(h, this.top(c)); return h; }
  get overLine() { return this.high < L.PRESS.line; }
  get toRise() { return this.hold + L.PRESS.every - this.count; }
  rise() { const { C, R, S } = L.F; if (this.high <= 0) return; for (let i = 0; i < C * (R - 1); i++) this.cells[i] = this.cells[i + C]; for (let c = 0; c < C; c++) this.cells[C * (R - 1) + c] = this.next[c]; for (const q of this.cells) if (q) q.oy = (q.oy || 0) + S; for (const b of this.bombs) if (b.st === 'nap' || (b.st === 'lit' && (b.land || !b.pressed))) { b.y -= S; b.oy = S; } for (const e of this.embers) e.y -= S; this.depth++; this.next = this.row(); this.ev.push({ k:'rise', depth:this.depth }); if (this.o.boss ? this.depth >= L.PRESS.boss : this.depth % L.PRESS.station === 0) this.due = true; }
  gen() { const { C, R } = L.F; let c = this.r() * 2 | 0, hue = this.r() * 4 | 0; while (c < C) { const w = Math.min(C - c, 2 + (this.r() * 2 | 0)), h = 3 + (this.r() * 2.4 | 0); for (let x = c; x < c + w; x++) for (let y = 0; y < h; y++) this.cells[(R - 1 - y) * C + x] = this.block(y, h, hue); c += w + (this.r() < .6 ? 1 : 0); hue = (hue + 1) % 4; } }
  block(y, h, hue) { const k = this.lv, hp = 1 + (this.r() * (2 + k * .5) | 0) + (y < 1 ? 1 : 0) + (k / 3 | 0); return { hp, max:hp, hue, oy:0, vy:0, steel:this.mod === 'steel' && this.r() < .22 }; }
  sum() { return this.cells.reduce((a, b) => a + (b ? b.hp : 0), 0); }
  at(x, y) { const { C, R, S } = L.F, c = Math.floor(x / S), r = Math.floor(y / S); return c < 0 || c >= C || r >= R ? true : r < 0 ? null : this.cells[r * C + c]; }
  top(c) { for (let r = 0; r < L.F.R; r++) if (this.cells[r * L.F.C + c]) return r; return L.F.R; }
  R(b, n = this.n + 1) { return L.BOMB[b.type].R * (b.mini ? .62 : 1) * (b.quirk === 'big' ? 1.3 : 1) * (this.rel.has('spread') ? 1 + Math.min(n - 1, 10) * .05 : 1); }
  pow(b, n) { let p = L.BOMB[b.type].pow + (b.type === 'ball' ? b.hops || 0 : 0) + n - 1 + (b.pressed ? 2 : 0); if (b.mini) p = Math.max(1, n - 1); return this.rel.has('horn') && n >= 5 ? p * 2 : p; }
  napMax(b) { return b.quirk === 'stay' ? 99 : L.BOMB[b.type].nap + (this.rel.has('coffee') ? 2 : 0); }
  crew(s) { return this.bombs.filter(b => b.st === s); }
  spawn() { if (this.overLine) { if (++this.danger >= L.PRESS.grace) { this.over = true; this.win = false; this.ev.push({ k:'over', win:false }); return; } this.ev.push({ k:'danger', left:L.PRESS.grace - this.danger }); } else this.danger = 0;
    if (this.deck.length < 4) this.refill(); if (this.hold > 0) this.hold--; else if (++this.count >= L.PRESS.every) { this.count = 0; this.rise(); } if (this.mod === 'grow' && this.drops % 7 === 6) this.rise();
    const b = this.deck.shift(); this.drops++; Object.assign(b, { id:++this.id, st:'fall', x:120 + this.r() * (L.F.W - 240), y:-34, vx:0, vy:0, t:0, dir:this.r() < .5 ? -1 : 1, hops:0, age:0 }); if (b.type === 'att') b.ph = this.r() * 6; this.cur = b; this.bombs.push(b); if (!b.ghost) this.used.add(b.uid); this.ev.push({ k:'spawn', b });
    for (const o of this.crew('nap')) if (++o.age > this.napMax(o)) { if (o.type === 'hot') { this.light(o, .5); this.ev.push({ k:'self', b:o }); } else { o.st = 'leave'; this.ev.push({ k:'leave', b:o }); } } }
  // 성향별 좌우 움직임. 미리보기 계산에도 그대로 쓴다
  fly(b, dt, soft) { const W = L.F.W, B = L.F.B; b.t += dt; let vx = 0, vy = 150; const lit = b.st === 'lit';
    if (b.hop > 0) { b.hop -= dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.x = Math.max(B, Math.min(W - B, b.x)); return; }
    switch (b.type) {
      case 'hot': vx = b.dir * 340; vy = 175; break;
      case 'att': vx = Math.cos(b.t * 1.5 + b.ph) * 400; vy = 105; break;
      case 'shy': { let q = null, d = 330; for (const o of this.bombs) if (o !== b && (o.st === 'nap' || o.st === 'lit')) { const e = Math.abs(o.x - b.x); if (e < d) { d = e; q = o; } } vx = q ? (b.x < q.x ? -1 : 1) * 150 : Math.sin(b.t * 5) * 90; vy = 140; break; }
      case 'lazy': vx = Math.cos(b.t * 1.9) * 105; vy = 78 + Math.sin(b.t * 3.8) * 30; break;
      case 'grudge': { let c0 = 0, h = 99; for (let c = 0; c < L.F.C; c++) { const y = this.top(c); if (y < h || (y === h && Math.abs(c * 76 + 38 - b.x) < Math.abs(c0 * 76 + 38 - b.x))) { h = y; c0 = c; } } const d = c0 * 76 + 38 - b.x; vx = Math.max(-165, Math.min(165, d * 3)); vy = 150; break; }
      case 'walk': vy = 185; break; case 'talk': vx = Math.cos(b.t * 2.4) * 210; vy = 130; break;
      case 'ball': b.vy += 900 * dt; vx = b.dir * 235; vy = b.vy; break; }
    if (this.fast && !lit && b.type !== 'ball' && !soft) vy *= 3; b.x += (vx + this.wind) * dt; if (b.x < B || b.x > W - B) { b.x = Math.max(B, Math.min(W - B, b.x)); b.dir *= -1; }
    if (b.y > 0 && vx && this.at(b.x + Math.sign(vx) * B, b.y)) { b.x -= vx * dt; b.dir = -Math.sign(vx); }
    b.y += vy * dt; }
  floor(b) { const B = L.F.B; return b.y + B >= L.F.H || (b.y > -B && !!this.at(b.x, b.y + B)); }
  rest(b) { const S = L.F.S, r = Math.floor((b.y + L.F.B) / S); b.y = Math.min(r * S, L.F.H) - L.F.B; }
  settle(b, dt) { b.vy = Math.min(900, (b.vy || 0) + 1500 * dt); b.y += b.vy * dt; if (this.floor(b)) { while (b.y > 0 && this.at(b.x, b.y)) b.y -= L.F.S / 2; this.rest(b); b.vy = 0; for (const o of this.bombs) if (o !== b && o.st === 'nap' && Math.abs(o.x - b.x) < 46 && Math.abs(o.y - b.y) < 30 && o.id < b.id) { const nx = b.x + ((b.x >= o.x && b.x < L.F.W - 50) || b.x < 50 ? 1 : -1) * 240 * dt; if (nx > 26 && nx < L.F.W - 26 && !this.at(nx, b.y)) b.x = nx; }; return true; } return false; }
  light(b, f) { if (b.st === 'lit' || b.st === 'pose') { b.fuse = Math.min(b.fuse, f); return; } if (b === this.cur) { this.cur = null; this.wait = .5; } b.st = 'lit'; b.fuse = f; this.ev.push({ k:'wake', b }); }
  press() { if (this.over) return false; const b = this.cur; if (b) { if (b.y < 6) return false; const T = L.BOMB[b.type]; this.cur = null; this.wait = .5; b.pressed = 1; if (b.type === 'att') { b.st = 'pose'; b.fuse = T.fuse; } else { b.st = 'lit'; b.fuse = T.fuse; if (b.type === 'shy') { b.hop = .42; b.vy = -330; b.vx = b.dir * 60; } } this.ev.push({ k:'press', b }); return true; }
    return false; }
  // 망치: 떨어지는 폭탄에서 가장 가까운 잠든 폭탄을 깨운다
  hammer() { if (this.over || !this.hammers) return null; const x = this.cur ? this.cur.x : L.F.W / 2, t = this.crew('nap').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (!t) return null; this.hammers--; this.light(t, .3); this.ev.push({ k:'bonk', b:t }); return t; }
  leave() { this.over = true; this.win = true; this.station = false; this.ev.push({ k:'over', win:true }); }
  stay() { this.station = false; this.danger = 0; this.wait = Math.max(this.wait, .6); }
  boom(b) { const { C, R, S } = L.F; if (this.n === 0 && this.rel.has('lunch')) this.n = 1; this.n++; const n = this.n, rad = this.R(b, n), p = this.pow(b, n), hits = []; this.live = .4;
    if (b.quirk === 'hug') for (const o of this.crew('nap')) { const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < rad * 2.1 && d > 40) { o.x += (b.x - o.x) * .6; o.y += (b.y - o.y) * .6; o.vy = 0; this.ev.push({ k:'hug', b:o }); } }
    let dealt = 0; for (let i = 0; i < C * R; i++) { const c = this.cells[i]; if (!c) continue; const x = (i % C) * S + 38, y = (i / C | 0) * S + 38; if (Math.hypot(x - b.x, y - b.y) > rad + 14) continue; if (c.steel && n < 3) { hits.push({ x, y, d:0 }); continue; } const d = Math.min(p, c.hp); c.hp -= d; dealt += d; hits.push({ x, y, d, dead:c.hp <= 0, hue:c.hue }); if (c.hp <= 0) this.cells[i] = null; }
    this.dealt += dealt; this.pile += dealt; this.best = Math.max(this.best, n); this.fall();
    const reach = b.type === 'talk' ? 420 : rad + 105; for (const o of this.bombs) { if (o === b || !['fall','nap','lit','pose'].includes(o.st) || Math.hypot(o.x - b.x, o.y - b.y) > reach) continue; if (o.age === -1) continue; const f = L.BOMB[o.type].hit; if (o.st === 'nap' || o.st === 'fall') { this.light(o, f); if (o.type === 'shy') { o.hop = .3; o.vy = -260; o.vx = (o.x < b.x ? -1 : 1) * 260; } if (o.type === 'ball') { o.vy = -420; o.hops++; } } else this.light(o, f); }
    if (b.type === 'grudge' && !b.mini) this.embers.push({ x:b.x, y:b.y, l:4 });
    if (b.quirk === 'split' && !b.mini) for (const s of [-1, 1]) this.bombs.push({ id:++this.id, type:b.type, mini:true, st:'lit', fuse:.55, x:b.x, y:b.y, hop:.6, vx:s * 260, vy:-380, t:0, dir:s, age:0, hops:0 });
    this.ev.push({ k:'boom', b, x:b.x, y:b.y, n, R:rad, p, dealt, hits });
    if (b.quirk === 'again' && !b.twice) { b.twice = 1; b.st = 'pose'; b.fuse = .5; } else b.st = 'gone'; }
  fall() { const { C, R, S } = L.F; for (let c = 0; c < C; c++) { let w = R - 1; for (let r = R - 1; r >= 0; r--) { const q = this.cells[r * C + c]; if (!q) continue; if (r !== w) { this.cells[r * C + c] = null; q.oy = (q.oy || 0) - (w - r) * S; q.vy = 0; if (this.rel.has('dust') && w < R - 1) { const u = this.cells[(w + 1) * C + c]; if (u && u.hp > 1) { u.hp--; this.dealt++; } } this.cells[w * C + c] = q; } w--; } } }
  ghost(b) { const f = L.BOMB[b.type].fuse; if (!f || b.type === 'att') return { x:b.x, y:b.y }; const g = { ...b, st:'lit' }; if (b.type === 'shy') { g.hop = .42; g.vy = -330; g.vx = b.dir * 60; } for (let t = 0; t < f; t += 1 / 40) { if (g.land) continue; this.fly(g, 1 / 40, true); if (!(g.hop > 0) && this.floor(g)) { this.rest(g); g.land = 1; } } return { x:g.x, y:g.y }; }
  step(dt) { if (this.over || this.station) return; this.t += dt; const busy = this.bombs.some(b => b.st === 'lit' || b.st === 'pose');
    for (const c of this.cells) if (c && c.oy < 0) { c.vy += 2600 * dt; c.oy = Math.min(0, c.oy + c.vy * dt); if (c.oy === 0) this.ev.push({ k:'thud' }); } else if (c && c.oy > 0) c.oy = Math.max(0, c.oy - 420 * dt);
    for (const b of this.bombs) if (b.oy > 0) b.oy = Math.max(0, b.oy - 420 * dt);
    if (!this.cur) { this.wait -= dt; if (this.wait <= 0 && !this.due) this.spawn(); if (this.over) return; }
    for (const b of this.bombs) {
      if (b.st === 'fall') { this.fly(b, dt); if (b.y > 0 && this.floor(b)) { this.rest(b); if (b.type === 'ball' && b.hops < 5) { b.hops++; b.vy = -470 + b.hops * 30; b.y -= 4; this.ev.push({ k:'hop', b }); } else { b.st = 'nap'; b.age = 0; b.vy = 0; if (this.cur === b) { this.cur = null; this.wait = .45; } this.ev.push({ k:'nap', b }); } } }
      else if (b.st === 'nap') { const on = this.settle(b, dt); if (b.type === 'walk' && on) { const nx = b.x + b.dir * 62 * dt; if (nx < 28 || nx > L.F.W - 28 || this.at(nx + b.dir * 26, b.y)) b.dir *= -1; else b.x = nx; } for (const e of this.embers) if (Math.hypot(e.x - b.x, e.y - b.y) < 62) { this.light(b, .25); break; } }
      else if (b.st === 'lit') { if (b.pressed && !b.land || b.hop > 0) { this.fly(b, dt); if (!(b.hop > 0) && this.floor(b)) { this.rest(b); b.land = 1; b.vy = 0; } } else this.settle(b, dt); b.fuse -= dt; }
      else if (b.st === 'pose') b.fuse -= dt; else if (b.st === 'leave') { b.y -= 260 * dt; if (b.y < -60) b.st = 'gone'; } }
    for (const b of this.bombs.slice()) if ((b.st === 'lit' || b.st === 'pose') && b.fuse <= 0) this.boom(b);
    this.bombs = this.bombs.filter(b => b.st !== 'gone'); for (const e of this.embers) { e.l -= dt; e.y = Math.min(e.y + 260 * dt, Math.max(e.y, this.top(Math.max(0, Math.min(9, e.x / 76 | 0))) * 76 - 12)); if (this.cur && Math.hypot(e.x - this.cur.x, e.y - this.cur.y) < 50) this.light(this.cur, .15); } this.embers = this.embers.filter(e => e.l > 0);
    if (this.n && !this.bombs.some(b => b.st === 'lit' || b.st === 'pose')) { this.live -= dt; if (this.live <= 0) { const n = this.n, x = Math.min(n, L.PRESS.maxPay), pay = Math.round(this.pile * x * (this.rel.has('pay') ? 1.3 : 1) * (this.o.pay || 1)); this.cash += pay; this.pile = 0; if (n >= L.PRESS.stop) this.hold = Math.min(L.PRESS.maxHold, this.hold + n - L.PRESS.stop + 1); this.ev.push({ k:'end', n, x, pay, hold:n >= L.PRESS.stop ? n - L.PRESS.stop + 1 : 0 }); this.n = 0; } }
    if (this.sum() === 0 && !this.n && !busy && !this.due) { this.cash += L.PRESS.sweep; this.ev.push({ k:'sweep' }); this.rise(); this.rise(); }
    if (this.due && !this.cur && !busy && !this.n) { this.due = false; if (this.o.boss) { this.over = true; this.win = true; this.ev.push({ k:'over', win:true }); } else { this.station = true; this.ev.push({ k:'station' }); } } }
};

L.START = ['hot','hot','shy','shy','grudge','grudge','att','lazy'];
L.PRICE = { bomb:90, bombq:60, quirk:130, relic:240, del:70 };
L.NODE = { site:'철거 현장', hard:'위험 현장', shop:'중고 장터', rest:'휴게실', boss:'본사' };
L.DEBT = [600, 2400];
L.Run = class {
  constructor(seed = Date.now() & 0xfffffff) { this.seed = seed; this.r = L.rng(seed); this.id = 0; this.deck = L.START.map(type => ({ uid:++this.id, type, quirk:null })); this.gold = 0; this.paid = 0; this.relics = []; this.step = -1; this.lane = null; this.st = { best:0, dealt:0, sites:0, deep:0, earned:0, buried:0 }; this.map = this.mk(); }
  // 현장 셋마다 상환일. 상환 직후에는 장터나 휴게실이 온다
  mk() { const r = this.r, K = [['site'],['site','site','site'],['site','hard','site'],['shop','rest','shop'],['site','site','hard'],['site','hard','site'],['hard','site','site'],['shop','rest','shop'],['boss']];
    const m = K.map((k, s) => L.shuffle(k.slice(), r).map((type, i) => ({ s, i, type, seed:r() * 1e9 | 0, mod:type === 'hard' ? Object.keys(L.MODS)[r() * 3 | 0] : null, to:[] }))); for (let s = 0; s < m.length - 1; s++) { const b = m[s + 1].length; m[s].forEach((n, i) => { if (m[s].length === 1) n.to = m[s + 1].map((_, j) => j); else if (b === 1) n.to = [0]; else { n.to = [i]; if (r() < .6) n.to.push(i + (i === 0 ? 1 : i === 2 ? -1 : r() < .5 ? -1 : 1)); } }); } return m; }
  options() { return this.step < 0 ? [0] : this.step >= this.map.length - 1 ? [] : this.map[this.step][this.lane].to; }
  enter(i) { this.step++; this.lane = i; return this.node = this.map[this.step][i]; }
  get debt() { return L.DEBT[this.paid] ?? 0; }
  get left() { return this.paid > 1 ? 0 : [2, 6][this.paid] - this.step; } // 상환까지 남은 현장 수(지금 현장을 끝낸 뒤 기준)
  get payday() { return this.step === [2, 6][this.paid]; }
  repay() { if (this.gold < this.debt) return false; this.gold -= this.debt; this.paid++; return true; }
  site() { const n = this.node; return new L.Site({ seed:n.seed, level:1 + this.step * .3, deck:this.deck, relics:this.relics, mod:n.mod, pay:n.type === 'hard' ? 1.5 : 1, boss:n.type === 'boss' }); }
  result(s) { const t = this.st; t.best = Math.max(t.best, s.best); t.dealt += s.dealt; t.deep = Math.max(t.deep, s.depth); if (!s.win) { t.buried++; return 0; } t.sites++; t.earned += s.cash; this.gold += s.cash; return s.cash; }
  pick(a, n) { return L.shuffle(a.slice(), this.r).slice(0, n); }
  bombs(n, luck = 0) { return this.pick(Object.keys(L.BOMB), n).map(type => ({ type, quirk:this.r() < .08 + this.step * .03 + luck ? this.pick(Object.keys(L.QUIRK2), 1)[0] : null })); }
  relicPick(n) { return this.pick(Object.keys(L.RELIC).filter(k => !this.relics.includes(k)), n); }
  add(b) { this.deck.push({ uid:++this.id, type:b.type, quirk:b.quirk || null }); }
  remove(uid) { this.deck = this.deck.filter(b => b.uid !== uid); }
};
