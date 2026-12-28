// 누가 얼마나 도왔나. 규칙과 돈은 바꾸지 않고 적기만 한다. link.js 다음에 읽는다
// own은 직접 부순 돈, aid는 남이 벌게 도운 돈. aid는 own에서 빼지 않고 따로 적는다
{ const P = N.Site.prototype, S = Object.getPrototypeOf(P), root = b => b ? b.src ?? b.uid : null;
N.AID = { boss:.5, fire:.15, kick:.15, nap:.2, stack:.6, chain:.8 };
const log = s => s.C ||= { by:{}, own:{}, aid:{}, cut:{}, type:{}, help:{}, st:{ crash:{}, scare:{} }, grow:{}, chain:[], now:null, wide:0 };
const put = (o, k, v) => { o[k] = (o[k] || 0) + v; };
const wrap = (k, f) => { const old = P[k]; P[k] = function (...a) { return f.call(this, (...z) => old.apply(this, z.length ? z : a), ...a); }; };
const help = (s, o, h, w) => { const C = log(s), a = root(o), b = root(h); if (a == null || b == null || a === b) return; const m = C.help[a] ||= {}; m[b] = Math.max(m[b] || 0, w); };
// 번 돈 v를 한 폭탄에게 적고, 그 폭탄을 도운 폭탄들에게도 나눠 적는다
const pay = (s, u, v) => { const C = log(s); put(C.own, u, v); const m = C.help[u] || {}, sum = Object.values(m).reduce((a, b) => a + b, 0), k = sum > N.AID.boss ? N.AID.boss / sum : 1; for (const h in m) put(C.aid, h, v * m[h] * k);
  for (const [w, f] of C.grow[u] || []) { const q = Object.entries(C.st[w]).filter(e => e[0] !== String(u)), all = Object.values(C.st[w]).reduce((a, b) => a + b, 0) || 1; for (const [h, n] of q) put(C.aid, h, v * f * n / all); } };
wrap('make', function (old, c) { const b = old(), C = log(this); if (c.type !== 'mini') C.type[b.uid ?? c.uid] = c.type; return b; });
wrap('pull', function (old, c) { const C = log(this); if (C.in) return old(); C.in = true; const p = this.pile, h = this.hs?.[c.own], u = h?.down && h.cu0 != null ? h.cu0 : this.cu, r = old(); C.in = false; const n = this.pile - p; if (n && u != null) { put(C.by, u, n); put(C.cut, u, n); } return r; });
wrap('raze', function (old, h) { h.cu0 = this.cu; return old(); });
// 화약고는 무너뜨린 폭탄의 공이다
wrap('done', function (old, h) { const n = this.tnts.length, e = { ...this.earn }, u = this.cu, k = W.KIND[h.kind].cash || 0, r = old(); if (k > 0 && u != null) pay(this, u, k); for (const q of this.tnts.slice(n)) { const cr = q.cr; Object.defineProperty(q, 'cr', { get:() => { this.cu = u; return cr; } }); } return r; });
wrap('burn', function (old, f) { if (f.cu0 != null) { this.cu = f.cu0; this.cr = log(this).type[f.cu0] || this.cr; } return old(); });
wrap('boom', function (old, b) { const C = log(this), a = this.act, u = root(b), n = this.fires.length; this.act = b; this.cu = u; const g = [], p = Math.max(1, b.pow), lift = b.type !== 'chief' && b.up2 || 0;
  for (const [w, v] of [[N.GAIN[b.type]?.[0], b.type === 'chief' ? 0 : b.gr], ['crash', b.ghot], ['scare', b.gshy], ['scare', lift]]) if (w && v > 0) g.push([w, Math.min(N.AID.stack, v / p)]); if (g.length) C.grow[u] = g;
  if (b.type === 'chief' && b.gr) for (const o of this.bombs) if (o.call === b) o.up2 = b.gr; put(C.now ||= {}, u, 1); const r = old(); for (const f of this.fires.slice(n)) f.cu0 = u; this.act = a; return r; });
wrap('shock', function (old, x, y, R, t, src) { const a = this.act; if (src) this.act = src; const r = old(); this.act = a; return r; });
wrap('summon', function (old, c) { const a = this.act; this.act = c; const r = old(); this.act = a; return r; });
wrap('light', function (old, o) { const was = o.st, r = old(); if (was === 'walk' && o.st === 'lit' && this.act) help(this, o, this.act, this.act.type === 'talk' || N.end(this.act.type) ? N.AID.boss : N.AID.fire); return r; });
wrap('kick', function (old, b, o) { help(this, o, b, N.AID.kick); return old(); });
wrap('nap', function (old, b) { const was = b.nap, r = old(); if (!was && b.nap && this.napper) help(this, b, this.napper, N.AID.nap); return r; });
wrap('emit', function (old, e) { const C = log(this); if (e.k === 'scare') this.napper = this.bombs.find(f => f.type === 'faint' && f.st === 'walk' && f.air <= 0 && Math.hypot(f.x - e.b.x, f.y - e.b.y) < N.RULE.faint); C.from = e.k === 'crash' ? [root(e.p), root(e.q)] : [this.act ? root(this.act) : this.cu]; const r = old(); this.napper = null; C.from = null; return r; });
wrap('add', function (old, w, n) { const C = log(this), t = this.tally[w], r = old(), d = this.tally[w] - t, a = (C.from || [this.act ? root(this.act) : this.cu]).filter(u => u != null); for (const u of a) put(C.st[w], u, d / a.length); return r; });
wrap('settleUp', function (old) { const C = log(this), n = this.n, all = Object.values(C.by).reduce((a, b) => a + b, 0), c0 = this.cash, r = old(), v = this.cash - c0; const by = {}; if (all) for (const u in C.by) { by[u] = v * C.by[u] / all; pay(this, u, by[u]); }
  // 연쇄가 길수록 돈이 늘어난다. 늘어난 몫은 함께 터진 수대로 나눈다
  if (v > 0 && n > 1 && C.now) { const k = N.AID.chain * (1 - 1 / this.mult(n)), all = Object.values(C.now).reduce((a, b) => a + b, 0); for (const u in C.now) put(C.aid, u, (v - (by[u] || 0)) * k * C.now[u] / all); }
  const us = [...new Set([...Object.keys(C.now || {}).map(Number), ...Object.keys(by).map(Number)])]; if (n || v) { const q = { n, pay:v, us, by }; C.chain.push(q); const e = this.ev[this.ev.length - 1]; if (e?.k === 'end') Object.assign(e, { us, by }); } C.by = {}; C.now = null; return r; });
// 종류마다 모은 값. used는 떨어뜨린 수
P.credit = function () { const C = log(this), o = {}; for (const u in C.type) { const q = o[C.type[u]] ||= { own:0, aid:0, used:0 }; q.own += C.own[u] || 0; q.aid += C.aid[u] || 0; q.used++; } return o; };
// 보통 값. 화살표만 보고 놓는 봇이 한 구역에서 버는 돈이다. 하다 보면 오르는 값이 아니라 늘 같은 자다
N.USUAL = { at:[700, 1050, 1450, 1650, 1950, 1950], first:1750, city:{ ruin:.88, clean:1.04, old:.73, lava:.97, mall:.89, sky:.89, moon:1.17, space:1.41 }, bombs:8, chains:5, good:1.5, great:3 };
N.usual = s => Math.max(1, (s.tight ? W.TIGHT.usual : 1) * (s.first ? N.USUAL.first : N.USUAL.at[Math.min(5, (s.o.leg || 0) * 2 + (s.o.lv || 0))] * (N.USUAL.city[s.city.id] || 1)) * (s.o.draw ? Math.min(1, s.o.draw / N.USUAL.bombs) : 1));
// 연쇄 하나의 도장: 2 대박, 1 잘했다, 0 없음
N.stamp = (s, pay) => { const r = pay / (N.usual(s) / N.USUAL.chains); return r >= N.USUAL.great ? 2 : r >= N.USUAL.good ? 1 : 0; };
// 가장 잘한 한 번과 가장 아까운 한 번
N.look = s => { const C = s.C; if (!C) return {}; const U = N.usual(s), top = C.chain.reduce((a, q) => q.pay > (a?.pay || 0) ? q : a, null), solo = new Set(C.chain.filter(q => q.us.length === 1).map(q => q.us[0])); let low = null;
  for (const u in C.type) { const v = (C.own[u] || 0) + (C.aid[u] || 0); if (v < U / N.USUAL.bombs * .35 && (!low || v < low.v)) low = { u, v, type:C.type[u], cut:C.cut[u] || 0, solo:solo.has(+u) }; }
  const lead = top && Object.entries(top.by).sort((a, b) => b[1] - a[1])[0]; return { top:top && { n:top.n, pay:top.pay, type:C.type[lead?.[0]], x:top.pay / (U / N.USUAL.chains) }, low, x:s.cash / U }; };
{ const R = N.Run.prototype, old = R.result; R.result = function (s) { old.call(this, s); if (!s.C) return; const t = this.st, o = t.cr ||= {}, c = s.credit(); for (const k in c) { const q = o[k] ||= { own:0, aid:0, used:0 }; for (const f in q) q[f] += c[k][f]; } const l = N.look(s).top; if (l && l.pay > (t.top?.pay || 0)) t.top = l; };
  // 한 번 나올 때마다 직접 벌고 도운 돈이 가장 많은 폭탄. 못 번 폭탄은 꼽지 않는다
  const why = R.why; R.why = function (x) { const e = Object.entries(this.st.cr || {}).map(([k, q]) => [k, (q.own + q.aid) / (q.used || 1)]).sort((a, b) => b[1] - a[1]); return e.length ? [{ k:'good', type:e[0][0], v:Math.round(e[0][1]) }] : why.call(this, x).filter(w => w.k === 'good'); }; }
}
if (typeof module !== 'undefined') module.exports = N;
