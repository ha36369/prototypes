// 낮과 밤. 낮에는 link.js의 도전을 하고, 밤에는 폭탄들의 집을 짓는다. 이 파일은 규칙만 있고 화면은 homeui.js가 맡는다
// 바꾸기 쉬운 값: H.RULE, H.BUILD(지을 것), H.HAB(버릇), H.BAD(불량), H.WISH(부탁), H.TIER(등급)
const H = { CITY:N.CITY, RULE:{ ...N.RULE, beds:5, maxBeds:12, gen:2, brick:10, reroll:4, box:3 }, TIER:[1, 1.25, 1.5] };
H.BUILD = {
  bed:    { name:'이층침대', d:'식구가 두 마리 더 살 수 있다', cost:[6, 8, 10, 12] },
  room:   { name:'침실', d:'하룻밤에 한 쌍을 더 재울 수 있다', cost:[10, 18] },
  kitchen:{ name:'부엌', d:'부탁을 셋 중에서 고른다', cost:[10] },
  study:  { name:'작업실', d:'작업 지침 셋 중 하나를 들고 출근한다', cost:[14] }
};
/* 물려주는 버릇. n은 같은 버릇이 겹친 수 */
H.HAB = {
  lazy:  n => `할 일을 마치면 *12*초 자고 터진다. 화력 *+${4 * n}*`,
  dash:  n => `터질 때 [부딪힘] *${6 * n}*`,
  hot:   n => `쌓인 [부딪힘] *1*마다 화력 *+${n}*`,
  hop:   n => `터질 때 [놀람] *${6 * n}*`,
  shy:   n => `쌓인 [놀람] *1*마다 화력 *+${n}*`,
  crowd: n => `터질 때 꼬마 *${4 * n}*마리가 달려 나간다`,
  alarm: n => `터질 때 *8*칸 안의 [잠]든 폭탄을 모두 터뜨린다. 화력 *+${5 * n}*`,
  att:   n => `터질 때 *3*칸 안의 폭탄 하나마다 화력 *+${2 * n}*`
};
// 카드에 늘 보이는 짧은 버릇
H.HAB1 = { lazy:n => `{sleep}*12*초 {power}*+${4 * n}*`, dash:n => `{bump}*${6 * n}*`, hot:n => `{bump}*1*마다 {power}*+${n}*`, hop:n => `{scare}*${6 * n}*`, shy:n => `{scare}*1*마다 {power}*+${n}*`, crowd:n => `{bomb}*+${4 * n}*`, alarm:n => `{sleep}점화 {power}*+${5 * n}*`, att:n => `곁마다 {power}*+${2 * n}*` };
H.BAD1 = { hic:'멈칫 {scare}*1*', lost:'반대로 {power}*+3*', head:'느림 {range}*+1*' };
/* 불량. 같은 집안끼리 재웠을 때만 생긴다. 손해와 이득이 한 쌍이다 */
H.BAD = {
  hic:  { name:'딸꾹질', d:'2초마다 멈칫한다. 그때마다 [놀람] *1*' },
  lost: { name:'방향치', d:'화살표 *반대쪽*으로 간다. 화력 *+3*' },
  head: { name:'큰 머리', d:'느리게 걷는다. 범위 *+1*' }
};
// 부탁. at이 run이면 도전 내내 더하고, site면 한 구역에서 이뤄야 한다. v는 지금 구역의 값
{ const razed = k => s => s.razed.filter(q => q === k).length;
H.WISH = {
  lazy:  { item:'금고문', ic:'bank', why:'닫고 자면 조용하대요', want:'은행 무너뜨리기', n:4, at:'run', v:razed('bank') },
  walk:  { item:'화약통 화분', ic:'powder', why:'깨어 보니 안고 있었어요', want:'화약고 무너뜨리기', n:6, at:'run', v:razed('powder') },
  talk:  { item:'커다란 간판', ic:'agency', why:'할 말이 많거든요', want:'인력사무소 무너뜨리기', n:3, at:'run', v:razed('agency') },
  spin:  { item:'돌아가는 의자', ic:'gym', why:'앉아서도 돌고 싶어요', want:'훈련소 무너뜨리기', n:2, at:'run', v:razed('gym') },
  hop:   { item:'1층 문패', ic:'crush', why:'아래층이 없는 방이 좋아요', want:'건물 통째로 무너뜨리기', n:14, at:'run', v:s => s.crushed },
  bowl:  { item:'긴 복도', ic:'crush', why:'끝까지 굴러 보고 싶어요', want:'한 구역에서 통째로 무너뜨리기', n:6, at:'site', v:s => s.crushed },
  dash:  { item:'푹신한 벽지', ic:'bump', why:'밤에도 가끔 박아서요', want:'한 구역에서 부딪힘 쌓기', n:16, at:'site', v:s => s.tally.crash },
  ball:  { item:'트램펄린', ic:'bump', why:'침대는 재미없어요', want:'한 구역에서 부딪힘 쌓기', n:22, at:'site', v:s => s.tally.crash },
  faint: { item:'푹신한 양탄자', ic:'scare', why:'언제 쓰러질지 모르니까요', want:'한 구역에서 놀람 쌓기', n:18, at:'site', v:s => s.tally.scare },
  shy:   { item:'안에서 잠그는 문', ic:'놀람 5↓ 30%↑', why:'혼자 있고 싶어요', want:'놀람 5 이하로 한 구역 30% 철거', n:1, at:'site', v:s => s.over && s.tally.scare <= 5 && s.pct >= 30 ? 1 : 0 },
  hot:   { item:'얼음 베개', ic:'power', why:'머리를 좀 식히려고요', want:'화력 14로 터뜨리기', n:14, at:'site', v:s => Math.round(s.tk.pow) },
  grudge:{ item:'사과 편지함', ic:'noise', why:'다들 써서 넣으세요', want:'한 구역에서 고함 듣기', n:2, at:'site', v:s => s.tk.cry },
  alarm: { item:'방음문', ic:'sleep', why:'이웃이 부탁했어요', want:'잠든 폭탄 한꺼번에 깨우기', n:2, at:'site', v:s => s.tk.wake },
  att:   { item:'전신 거울', ic:'chain', why:'하루에 세 번은 봐야죠', want:'한 번에 이어 터뜨리기', n:13, at:'site', v:s => s.best },
  crowd: { item:'이층침대 둘', ic:'house', why:'넷이 가위바위보로 정해요', want:'한 구역에서 건물 철거', n:8, at:'site', v:s => s.razed.length },
  rocket:{ item:'천장 창문', ic:'hammer', why:'나갈 때 편하게요', want:'한 구역 철거 비율', n:80, at:'site', v:s => s.pct },
  chief: { item:'비상구 표지판', ic:'flag', why:'집에도 하나 있어야죠', want:'구역 무사히 마치기', n:6, at:'run', v:s => s.over ? 1 : 0 }
}; }
H.N = (b, k) => (b.h || []).filter(q => q === k).length;
H.Site = class extends N.Site {
  constructor(o) { super(o); this.tk = { wake:0, cry:0, pow:0 }; }
  make(c, x, y) { const b = super.make(c, x, y); b.h = c.h; b.bad = c.bad; b.name = c.name; if (c.bad === 'head') { b.spd *= .6; b.rad += 1; } if (c.bad === 'lost') { b.pow += 3; b.base = b.pow; if (b.d) { b.d = [-b.d[0], -b.d[1]]; if (b.dir != null) b.dir = (b.dir + 2) % 4; } } if (b.h) this.feed(b); return b; }
  // 넷으로 갈라져도 버릇은 한 마리만 물려받는다
  split(b) { const n = this.bombs.length; super.split(b); if (b.h) { const q = this.bombs.slice(n).find(q => q.type === 'mini'); if (q) q.h = b.h; } }
  feed(b) { super.feed(b); if (!b.h) return; for (const [k, w, t] of [['hot', 'crash', '부딪힘'], ['shy', 'scare', '놀람']]) { const n = H.N(b, k), g = 'g' + k; if (!n) continue; const v = this.stack(w) * n, up = v - (b[g] || 0); if (up > 0) { b[g] = v; b.pow += up; b.why = [t, this.stack(w)]; } } }
  walk(b, dt) { if (b.bad === 'hic' && b.air <= 0 && !b.nap && !b.leap && b.z < .05) { b.hic = (b.hic ?? 2) - dt; if (b.hic <= 0) { b.hic = 2; b.hold2 = .35; this.add('scare', 1); this.ev.push({ k:'cry', b, t:'딸꾹!', c:'#ffffff' }); } if (b.hold2 > 0) { b.hold2 -= dt; b.mv = false; return false; } }
    const end = super.walk(b, dt), n = end && H.N(b, 'lazy'); if (n && !b.slept && b.air <= 0 && b.spd && !N.end(b.type) && !b.carry && !b.call) { b.z = 0; b.leap = null; const i = this.ev.length; this.nap(b); if (b.nap) { b.pow += 4 * n; b.why = ['깨어남']; if (this.ev[i]) this.ev[i].t = '낮잠…'; return false; } } return end; }
  yell(x, y) { const c = () => this.bombs.reduce((a, b) => a + (b.cries || 0), 0), a = c(); super.yell(x, y); if (this.tk) this.tk.cry += Math.max(0, c() - a); }
  boom(b) { const near = (d, f = () => true) => this.others(b).filter(o => o.st === 'walk' && o.air <= 0 && Math.hypot(o.x - b.x, o.y - b.y) <= d && f(o)), q = k => H.N(b, k); let n;
    if (b.h) { if (n = q('att')) { const m = near(3).length * 2 * n; if (m) { b.pow += m; b.why = ['곁의 폭탄', near(3).length]; } } if (n = q('hop')) this.add('scare', 6 * n); if (n = q('dash')) this.add('crash', 6 * n);
      if (n = q('alarm')) { const a = near(8, o => this.asleep(o)); if (a.length) this.ev.push({ k:'ring', b:{ ...b, type:'alarm' }, n:a.length }); this.tk.wake = Math.max(this.tk.wake, a.length); a.forEach(o => { o.pow += 5 * n; this.light(o, .25, 'talk'); }); }
      if (n = q('crowd')) for (let i = 0; i < 4 * n; i++) { this.id++; const m = this.make({ uid:-this.id, type:'mini', up:{} }, b.cx, b.cy); Object.assign(m, { id:this.id, src:b.uid, air:0, fuse:99, max:99, n:1, n0:1, d:[[0,1],[1,0],[0,-1],[-1,0]][i % 4], bump:.8 + (i >> 2) * .3 }); this.bombs.push(m); } }
    const i = this.ev.length; this.tk.pow = Math.max(this.tk.pow, b.pow); super.boom(b); for (const e of this.ev.slice(i)) if (e.k === 'ring' && e.b.type === 'alarm') this.tk.wake = Math.max(this.tk.wake, e.n); }
};
/* 한 번의 도전. ex = { tier, wish, order, box } */
H.Run = class extends N.Run {
  constructor(seed, ex = {}) { super(seed); this.ex = { tier:0, track:0, brick:0, ...ex }; if (ex.box) this.deck = ex.box.map(b => ({ uid:++this.id, type:b.type, up:{ ...b.up }, h:b.h, bad:b.bad, name:b.name, home:b.id })); if (ex.order) this.orders = [ex.order]; }
  get debts() { return super.debts.map(d => Math.round(d * H.TIER[this.ex?.tier || 0] / 50) * 50); }
  site() { return new H.Site({ ...this.opts, style:this.style }); }
  // 버릇이 만드는 양까지 센다
  sum(more = []) { const o = super.sum(more); for (const b of [...this.deck, ...more]) { o[0] += H.N(b, 'lazy') ? 1 : 0; o[1] += 6 * H.N(b, 'dash'); o[2] += 6 * H.N(b, 'hop'); o[3] += 4 * H.N(b, 'crowd'); } return o; }
  get wish() { return H.WISH[this.ex.wish]; }
  // 부탁이 얼마나 됐나. s는 지금 하는 구역
  prog(s) { const w = this.wish; if (!w) return 0; const v = s ? w.v(s) : 0; return Math.min(w.n, w.at === 'run' ? this.ex.track + v : Math.max(this.ex.track, v)); }
  result(s) { this.ex.track = this.prog(s); this.ex.brick += Math.max(1, Math.round(s.pct / H.RULE.brick)); super.result(s); }
  get granted() { return !!this.wish && this.ex.track >= this.wish.n; }
  // 집에 데려갈 수 있는 새 폭탄. 종류마다 하나
  get fresh() { const o = {}; for (const b of this.deck) if (!b.home) o[b.type] ||= b; return Object.values(o); }
};
/* 집 */
H.House = class {
  constructor(o) { Object.assign(this, { id:0, day:1, list:[], bricks:0, built:{ bed:0, room:0, kitchen:0, study:0 }, done:{}, tier:0, top:0, wish:null, offer:[], orders:[], order:null, phase:'morning', runs:0, wins:0, born:0, end:false, last:null, guests:null, mood:null }, o); if (!o) { for (const t of N.STARTS[Math.random() * N.STARTS.length | 0]) this.join({ type:t }); this.dawn(); } }
  get beds() { return H.RULE.beds + this.built.bed * 2; } get rooms() { return 1 + this.built.room; } get full() { return this.list.length > this.beds; }
  get count() { return Object.keys(this.done).length; }
  find(id) { return this.list.find(b => b.id === id); }
  join(b) { const q = { id:++this.id, type:b.type, up:b.up || {}, h:b.h?.length ? b.h : undefined, bad:b.bad, name:b.name, par:b.par, fam:b.fam || [this.id], gen:b.gen || 0 }; this.list.push(q); return q; }
  leave(id) { if (this.list.length <= H.RULE.box) return false; this.list = this.list.filter(b => b.id !== id); this.moved = (this.moved || 0) + 1; if (this.wish && !this.list.some(b => b.type === this.wish)) this.ask(); return true; }
  cost(k) { return H.BUILD[k].cost[this.built[k]] ?? null; }
  can(k) { const c = this.cost(k); return c != null && this.bricks >= c; }
  build(k) { if (!this.can(k)) return false; this.bricks -= this.cost(k); this.built[k]++; if (k === 'kitchen') this.ask(); if (k === 'study') this.deal(); return true; }
  /* 재우기. 몸은 한쪽, 버릇은 다른 쪽. 줄 버릇이 없는 쪽은 몸만 줄 수 있다 */
  gives(b) { return H.HAB[b.type] ? b.type : b.h?.at(-1) || null; }
  kin(a, b) { return a.fam.some(f => b.fam.includes(f)); }
  child(a, b) { const k = this.gives(b); if (!k) return null; const near = this.kin(a, b), h = [...(a.h || []), k, ...(near ? [k] : [])].slice(-2); return { type:a.type, h, bad:near ? 'any' : undefined, up:{ pow:Math.min(H.RULE.gen, Math.max(a.up.pow || 0, b.up.pow || 0) + 1) }, name:H.name(a.type, k), par:[H.face(a), H.face(b)], fam:[...new Set([...a.fam, ...b.fam])], gen:Math.max(a.gen || 0, b.gen || 0) + 1, near }; }
  kids(a, b) { return [this.child(a, b), this.child(b, a)].filter(Boolean); }
  night(pairs) { const out = []; for (const [i, j] of pairs) { const o = this.kids(this.find(i), this.find(j)); if (!o.length) continue; const k = o[Math.random() * o.length | 0]; if (k.bad) k.bad = Object.keys(H.BAD)[Math.random() * 3 | 0]; out.push(this.join(k)); this.born++; } this.day++; this.dawn(); return out; }
  dawn() { this.phase = 'morning'; this.ask(); this.deal(); }
  // 부탁은 아직 방이 없는 식구에게서 나온다
  ask() { const a = L.shuffle([...new Set(this.list.map(b => b.type))].filter(t => !this.done[t]), Math.random); this.offer = a.slice(0, this.built.kitchen ? 3 : 1); this.wish = this.offer[0] || null; }
  reroll() { if (this.bricks < H.RULE.reroll) return false; const was = this.offer.join(), n = [...new Set(this.list.map(b => b.type))].filter(t => !this.done[t]).length; if (n <= this.offer.length) return false; this.bricks -= H.RULE.reroll; for (let i = 0; i < 20 && this.offer.join() === was; i++) this.ask(); return true; }
  deal() { this.orders = this.built.study ? L.shuffle(Object.keys(T.ORDER), Math.random).slice(0, 3) : []; this.order = null; }
  // 도전이 끝나면 벽돌과 부탁을 먼저 챙긴다. 져도 벽돌은 남는다
  settle(run, win) { const b = Math.round(run.ex.brick * H.TIER[run.ex.tier]); this.bricks += b; this.runs++; const got = run.granted && !this.done[run.ex.wish] ? run.ex.wish : null; if (got) this.done[got] = this.day; if (win) { this.wins++; if (run.ex.tier === this.top && this.top < 2) { this.top++; this.rose = true; } } this.phase = 'night'; this.wish = null; this.guests = run.fresh.map(b => b.type); this.last = { b, got, win }; return this.last; }
  welcome(b) { this.guests = null; return this.join({ type:b.type }); }
  save() { const { id, day, list, bricks, built, done, tier, top, wish, offer, orders, order, phase, runs, wins, born, end, last, moved, rose, guests } = this; return { id, day, list, bricks, built, done, tier, top, wish, offer, orders, order, phase, runs, wins, born, end, last, moved, rose, guests }; }
};
H.face = b => ({ type:b.type, h:b.h });
// 몸의 첫 글자 + 버릇의 뒷부분
H.name = (a, k) => { const n = q => T.BOMB[q]?.name || L.TYPES[q]?.name || q, x = n(a), y = n(k); return x[0] + y.slice(1); };
if (typeof module !== 'undefined') module.exports = H;
