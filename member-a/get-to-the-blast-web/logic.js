// 규칙만 담은 파일. 화면, 소리, 입력은 모른다. Unity로 옮길 때 이 파일을 기준으로 삼는다.
const L = {};

L.TYPES = {
  hot:    { name:'다혈질', say:'빨리 터지고 집에 갈래!', a:'새치기해서 바로 다음에 터진다.', b:'오래 기다리게 하면 제풀에 터진다.' },
  att:    { name:'관종',   say:'다들 끝나면 제가 할게요.', a:'맨 마지막까지 기다렸다 터진다.' },
  shy:    { name:'소심이', say:'저요? 저 말고요…', a:'옆에서 터지면 한 칸 도망간다. 막히면 터진다. 뒤끝이의 불씨를 밟아도 터진다.', b:'금방 도망간다. 곁에 셋 이상 있으면 안심하고 남는다.' },
  lazy:   { name:'느긋이', say:'5분만 더…', a:'불씨 두 번째에 터진다. 대신 주변 8칸을 친다.', b:'늦게 도망가고, 두 배로 세게 터진다.' },
  grudge: { name:'뒤끝이', say:'시켰다 이거지.', a:'터진 자리에 불씨를 남긴다.' }
};
L.QUIRKS = {
  again: { name:'한 번 더', cost:18, d:'차례를 다시 서서 한 번 더 터진다.' },
  reach: { name:'긴 팔',    cost:14, d:'상하좌우로 한 칸 더 멀리 닿는다.' },
  pull:  { name:'끌어안기', cost:10, d:'터지기 직전, 두 칸 떨어진 폭탄을 옆으로 당긴다.' }
};
L.SWAP_COST = 6;

L.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
L.shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ───────── A. 철거 퍼즐 ───────── */
L.A = { N:5, HAND:5, SHOTS:3, SPARE:5,
  ZONES:[ {name:'첫 현장', goal:15}, {name:'빈 상가', goal:20}, {name:'낡은 사택', goal:26}, {name:'폐공장 단지', goal:33}, {name:'텅 빈 신도시', goal:40} ],
  DECK:['hot','hot','att','shy','shy','lazy','grudge','grudge'] };
const D4 = [[0,-1],[1,0],[0,1],[-1,0]], D8 = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];

L.city = r => { const b = Array(25).fill(0); L.shuffle([...b.keys()], r).slice(0, 12).forEach(c => b[c] = 1 + (r() * 9 | 0)); return b; };

L.reachCells = (type, quirk, cell) => {
  const x = cell % 5, y = cell / 5 | 0, out = [];
  for (const [dx, dy] of type === 'lazy' ? D8 : D4) out.push([dx, dy, 1]);
  if (quirk === 'reach') for (const [dx, dy] of D4) out.push([dx, dy, 2]);
  return out.map(([dx, dy, k]) => ({ dx, dy, x: x + dx * k, y: y + dy * k })).filter(p => p.x >= 0 && p.x < 5 && p.y >= 0 && p.y < 5).map(p => ({ ...p, cell: p.y * 5 + p.x }));
};

// 배치 하나를 끝까지 계산해 사건 목록으로 돌려준다. 같은 배치는 언제나 같은 결과다.
L.chain = (city, placed, startId) => {
  const b = city.slice(), bombs = new Map(placed.map(p => [p.id, { ...p, sparks: 0, left: p.quirk === 'again' ? 2 : 1 }]));
  const q = [startId], late = [], waiting = new Set([startId]), ember = new Set(), ev = [];
  let n = 0, total = 0;
  const at = c => [...bombs.values()].find(o => o.cell === c);
  const add = o => {
    if (waiting.has(o.id)) return;
    waiting.add(o.id); ev.push({ k:'wake', id:o.id });
    if (o.type === 'hot') q.unshift(o.id); else if (o.type === 'att') late.push(o.id); else q.push(o.id);
  };
  while (q.length || late.length) {
    const o = bombs.get(q.length ? q.shift() : late.shift());
    if (o.quirk === 'pull') for (const [dx, dy] of D4) {
      const x = o.cell % 5, y = o.cell / 5 | 0, fx = x + dx * 2, fy = y + dy * 2;
      if (fx < 0 || fx > 4 || fy < 0 || fy > 4) continue;
      const far = at(fy * 5 + fx), mid = (y + dy) * 5 + x + dx;
      if (far && !b[mid] && !at(mid)) { far.cell = mid; ev.push({ k:'move', id:far.id, to:mid, why:'pull' }); }
    }
    n++; o.left--;
    const hits = [], area = L.reachCells(o.type, o.quirk, o.cell);
    for (const p of area) if (b[p.cell] > 0) { const d = Math.min(n, b[p.cell]); b[p.cell] -= d; total += d; hits.push({ cell:p.cell, d, left:b[p.cell] }); }
    waiting.delete(o.id);
    const again = o.left > 0;
    if (!again) bombs.delete(o.id);
    if (o.type === 'grudge') ember.add(o.cell);
    ev.push({ k:'boom', id:o.id, cell:o.cell, n, hits, again, ember:o.type === 'grudge' });
    for (const p of area) {
      const t = at(p.cell); if (!t || t === o || waiting.has(t.id)) continue;
      if (t.type === 'shy') {
        const zx = p.x + p.dx, zy = p.y + p.dy, z = zy * 5 + zx;
        if (zx >= 0 && zx < 5 && zy >= 0 && zy < 5 && !b[z] && !at(z)) {
          t.cell = z; ev.push({ k:'move', id:t.id, to:z, why:'flee' });
          if (ember.has(z)) add(t);
        } else add(t);
      } else if (t.type === 'lazy') { if (++t.sparks > 1) add(t); else ev.push({ k:'snooze', id:t.id }); }
      else add(t);
    }
    if (again) { waiting.add(o.id); (o.type === 'att' ? late : q).push(o.id); }
  }
  return { ev, n, total, city:b, asleep:[...bombs.keys()] };
};

/* ───────── B. 굴착 인크리멘탈 ───────── */
L.B = { COLS:25, CELL:60, LAYER:18, ROWS:54, GRAV:1500, LOUNGE:190,
  LAYERS:['말랑한 흙','단단한 바위','뜨거운 속땅'], GATE:[5,10,15],
  FINDS:[ [7,'누군가의 사직서','“저도 낮잠이 필요합니다.”'], [15,'빨간 장갑 한 짝','너무 작다. 폭탄 손에는 딱 맞는다.'], [25,'리본이 묶인 상자','비어 있다. 포장만 완벽하다.'], [34,'반대로 자라는 나무뿌리','아래에서 위로 자란다. 이상하다.'], [46,'뾰족한 빨간 모자','아직 따뜻하다. 바로 아래에 누가 있다.'] ],
  UP:[
    { id:'hire',   name:'폭탄 채용',   d:'폭탄 한 마리가 휴게실에 온다', base:10, g:1.17, max:25 },
    { id:'hand',   name:'큰 손',       d:'한 번에 더 많이 집는다',       base:35, g:2.1,  max:5 },
    { id:'coffee', name:'커피',        d:'도망가기까지 1.2초 더 버틴다',  base:30, g:1.7,  max:5 },
    { id:'powder', name:'매운 화약',   d:'폭발이 1.35배 세진다',         base:25, g:1.6,  max:10 },
    { id:'fuse',   name:'넓은 폭발',   d:'폭발과 불씨가 더 멀리 닿는다',  base:45, g:1.9,  max:5 },
    { id:'boss',   name:'반장 폭탄',   d:'마지막에 놓은 곳으로 대신 나른다', base:120, g:1.9, max:5 },
    { id:'snack',  name:'빠른 출근',   d:'터진 폭탄이 더 빨리 돌아온다',  base:35, g:1.7,  max:5 },
    { id:'bonus',  name:'특근 수당',   d:'광석을 1.4배 비싸게 판다',     base:60, g:1.8,  max:6 }
  ] };
const HANDS = [1,2,3,5,8,12], BOSS = [0,2.4,1.6,1.1,.75,.5];

L.Dig = class {
  constructor(seed = Date.now(), save) {
    this.r = L.rng(seed); this.seed = seed; const { COLS, ROWS, LAYER, GATE, FINDS } = L.B, r = L.rng(seed ^ 77);
    this.hp = []; this.max = []; this.kind = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const lay = y / LAYER | 0, u = r(), gate = y % LAYER === LAYER - 1;
      this.kind.push(gate ? 'hard' : u < .13 ? 'ore' : u < .13 + lay * .05 && y > 8 ? 'hard' : 'rock');
      const h = 3 * Math.pow(1.105, y) * (gate ? 1.3 : 1); this.hp.push(h); this.max.push(h);
    }
    FINDS.forEach(([y], i) => { this.kind[y * COLS + 3 + (r() * (COLS - 6) | 0)] = 'find' + i; });
    this.money = 0; this.up = Object.fromEntries(L.B.UP.map(u => [u.id, 0]));
    this.deep = 0; this.cam = -200; this.n = 0; this.time = 0; this.flag = null; this.bossT = 0; this.found = [];
    this.st = { best:0, chains:0, booms:0, lost:0, selfies:0 }; this.done = false; this.ev = []; this.bombs = []; this.won = false;
    if (save) { Object.assign(this, { money:save.money, up:save.up, deep:save.deep, time:save.time, found:save.found, st:save.st, won:!!save.won }); save.hp.forEach((v, i) => this.hp[i] = v); this.cam = this.camGoal(); }
    for (let i = 0; i < 5 + this.up.hire; i++) this.hire();
  }
  save() { return { seed:this.seed, money:this.money, up:this.up, deep:this.deep, time:this.time, found:this.found, st:this.st, won:this.won, hp:this.hp.map(v => Math.round(Math.max(0, v) * 10) / 10) }; }
  hire() { const i = this.bombs.length; this.bombs.push({ id:i, type:['shy','hot','lazy'][i % 3], st:'rest', x:120 + this.r() * 1250, y:0, vy:0, t:0, wait:0, dir:this.r() < .5 ? -1 : 1 }); }
  // 수치
  cost(id) { const u = L.B.UP.find(u => u.id === id); return this.up[id] >= u.max ? Infinity : Math.ceil(u.base * Math.pow(u.g, this.up[id])); }
  buy(id) { const c = this.cost(id); if (this.money < c) return false; this.money -= c; this.up[id]++; if (id === 'hire') this.hire(); return true; }
  get hand() { return HANDS[this.up.hand]; }
  get radius() { return 92 + this.up.fuse * 11; }
  get spark() { return 112 + this.up.fuse * 14; }
  get power() { return Math.pow(1.35, this.up.powder); }
  get offTime() { return 5 * Math.pow(.8, this.up.snack); }
  patience(b) { return ({ shy:4.5, hot:7, lazy:13 })[b.type] + this.up.coffee * 1.2; }
  camGoal() { return Math.max(-200, (Math.min(this.deep, L.B.ROWS - 5) - 7) * L.B.CELL); }
  solid(x, y) { const c = Math.floor(x / 60), r = Math.floor(y / 60); if (c < 0 || c >= L.B.COLS) return true; if (r < 0) return false; if (r >= L.B.ROWS) return !this.won; return this.hp[r * L.B.COLS + c] > 0; }
  crew(st) { return this.bombs.filter(b => b.st === st); }
  // 행동
  grab(b) { if (!['rest','placed','sneak'].includes(b.st)) return false; b.st = 'held'; b.vy = 0; return true; }
  drop(b, x, y) {
    x = Math.max(18, Math.min(L.B.COLS * 60 - 18, x));
    if (y < this.cam) { b.st = 'rest'; b.x = Math.max(60, Math.min(1420, x)); return false; }
    const s = this.snap(x, y); if (!s) { b.st = 'rest'; b.x = Math.max(70, Math.min(1430, x)); return false; }
    [x, y] = s;
    b.st = 'placed'; b.x = x; b.y = y; b.vy = 0; b.t = 0; this.flag = { x, y }; return true;
  }
  // 바위 위에 놓으면 가장 가까운 빈 굴로 옮긴다. 너무 멀면 null
  snap(x, y) {
    if (!this.solid(x, y)) return [x, y];
    let best = null, bd = 260; const c0 = Math.floor(x / 60), r0 = Math.floor(y / 60);
    for (let r = r0 - 5; r <= r0 + 5; r++) for (let c = c0 - 5; c <= c0 + 5; c++) { const X = Math.max(c * 60 + 14, Math.min(c * 60 + 46, x)), Y = Math.max(r * 60 + 14, Math.min(r * 60 + 46, y)); if (Y < this.cam + 10 || this.solid(X, Y)) continue; const d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; best = [X, Y]; } }
    return best;
  }
  wake(b) { if (b.st !== 'placed' && b.st !== 'sneak') return false; b.st = 'lit'; b.fuse = .28; this.ev.push({ k:'wake', b }); return true; }
  boom(b) {
    const { COLS, ROWS } = L.B; this.n++; const n = this.n, R = this.radius * (b.type === 'lazy' ? 1.25 : 1), dmg = n * this.power * (b.type === 'lazy' ? 2 : 1);
    let gain = 0; const broke = [];
    for (let r = Math.max(0, Math.floor((b.y - R) / 60)); r <= Math.min(ROWS - 1, Math.floor((b.y + R) / 60)); r++)
      for (let c = Math.max(0, Math.floor((b.x - R) / 60)); c <= Math.min(COLS - 1, Math.floor((b.x + R) / 60)); c++) {
        const i = r * COLS + c; if (this.hp[i] <= 0 || Math.hypot(c * 60 + 30 - b.x, r * 60 + 30 - b.y) > R) continue;
        const k = this.kind[i];
        if (k === 'hard' && n < L.B.GATE[r / L.B.LAYER | 0]) { broke.push({ i, c, r, bounce:true }); continue; }
        this.hp[i] -= dmg;
        if (this.hp[i] <= 0) {
          this.hp[i] = 0; const v = Math.pow(1.062, r) * (k === 'ore' ? 7 : k === 'hard' ? 3 : k === 'rock' ? 1 : 30) * Math.pow(1.4, this.up.bonus) * (1 + Math.min(n, 30) * .06);
          gain += v; broke.push({ i, c, r, kind:k, v });
          if (r + 1 > this.deep) this.deep = r + 1;
          if (k.startsWith('find')) { this.found.push(+k.slice(4)); this.ev.push({ k:'find', i:+k.slice(4) }); }
        }
      }
    this.money += gain; this.st.booms++; this.st.best = Math.max(this.st.best, n);
    let d = 0;
    for (const o of this.bombs) if ((o.st === 'placed' || o.st === 'sneak') && Math.hypot(o.x - b.x, o.y - b.y) < this.spark) { o.st = 'lit'; o.fuse = Math.max(.05, .16 - n * .006) + d; d += Math.max(.025, .07 - n * .002); }
    b.st = 'off'; b.t = this.offTime; this.ev.push({ k:'boom', x:b.x, y:b.y, n, R, broke, gain, type:b.type, b });
    if (this.deep >= ROWS && !this.won) { this.won = true; this.ev.push({ k:'win' }); }
  }
  step(dt) {
    this.time += dt; this.cam += (this.camGoal() - this.cam) * Math.min(1, dt * 2.2);
    if (this.up.boss) { this.bossT += dt; if (this.bossT > BOSS[this.up.boss]) { const b = this.bombs.find(b => b.st === 'rest'); if (b && this.flag) { this.bossT = 0; const f = this.flag; this.drop(b, f.x + (this.r() - .5) * 90, Math.max(this.cam + 20, f.y)); this.flag = f; this.ev.push({ k:'boss', b }); } } }
    const down = this.bombs.filter(b => b.st === 'placed' || b.st === 'lit').sort((a, b) => b.y - a.y);
    for (const b of down) {
      b.vy += L.B.GRAV * dt; let ny = b.y + Math.min(900, b.vy) * dt, stop = this.solid(b.x, ny + 22);
      for (const o of down) { if (o === b) break; if (Math.abs(o.x - b.x) < 24 && o.y > b.y && ny > o.y - 34) { stop = true; ny = o.y - 34; } }
      if (stop) { if (this.solid(b.x, ny + 22)) ny = Math.floor((ny + 22) / 60) * 60 - 22; b.vy = 0; }
      b.y = ny;
    }
    for (const b of this.bombs) {
      if (b.st === 'rest') { b.wait -= dt; if (b.wait < 0) { b.wait = 1 + this.r() * 5; b.walk = this.r() < .35; b.dir = this.r() < .5 ? -1 : 1; } if (b.walk) { b.x += b.dir * 38 * dt; if (b.x < 70 || b.x > 1430) b.dir *= -1, b.x = Math.max(70, Math.min(1430, b.x)); } }
      else if (b.st === 'placed') {
        if (b.y < this.cam - 30) { b.st = 'rest'; continue; }
        const brave = b.type === 'shy' && this.bombs.filter(o => o !== b && o.st === 'placed' && Math.hypot(o.x - b.x, o.y - b.y) < 130).length >= 3;
        b.brave = brave; if (!brave) b.t += dt;
        if (b.t > this.patience(b)) { if (b.type === 'hot') { this.wake(b); this.st.selfies++; this.ev.push({ k:'self', b }); } else { b.st = 'sneak'; b.sx = b.x; this.st.lost++; this.ev.push({ k:'sneak', b }); } }
      }
      else if (b.st === 'sneak') { b.y -= 210 * dt; if (b.y < this.cam) { b.st = 'rest'; b.x = Math.max(70, Math.min(1430, b.x)); } }
      else if (b.st === 'off') { b.t -= dt; if (b.t <= 0) { b.st = 'rest'; b.x = 90 + this.r() * 1320; b.wait = 0; this.ev.push({ k:'back', b }); } }
    }
    const lit = this.bombs.filter(b => b.st === 'lit');
    if (lit.length) this.live = true;
    for (const b of lit) { b.fuse -= dt; if (b.fuse <= 0) this.boom(b); }
    if (this.live && !this.bombs.some(b => b.st === 'lit')) { this.live = false; this.st.chains++; this.ev.push({ k:'end', n:this.n }); this.n = 0; }
  }
};
if (typeof module !== 'undefined') module.exports = L;
