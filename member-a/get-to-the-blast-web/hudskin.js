// 철거 화면 UI 배치 10종. 규칙과 도시 그림은 그대로 두고 자리와 겉모습만 바꾼다. 플레이 중 U 또는 오른쪽 위 단추
const HS = (() => {
  const $ = i => document.getElementById(i), st = () => $('stage');
  // a: 도시가 들어갈 위아래(px), dx: 도시를 옆으로 미는 만큼, ch: 연쇄 글자 자리(x, 숫자의 y) 또는 'boom' = 터진 곳, m: 고르는 목록의 작은 그림
  const L = [
    { n:'아래 손패', a:[27, 987], ch:[258, 402], m:[[1, 1, 18, 8], [28, 1, 44, 5], [27, 46, 46, 7]] },
    { n:'왼쪽 점수판', a:[40, 1040], dx:180, m:[[0, 0, 23, 54], [80, 30, 15, 22]] },
    { n:'세로 게이지', a:[40, 1040], ch:[258, 402], m:[[1, 1, 16, 5], [92, 9, 4, 38], [3, 40, 12, 12]] },
    { n:'거의 비우기', a:[44, 1010], ch:'boom', m:[[0, 0, 96, 2], [1, 49, 14, 3], [44, 47, 8, 6]] },
    { n:'도시 위에', a:[50, 1030], ch:'boom', m:[[1, 1, 14, 4], [42, 1, 12, 6], [56, 34, 20, 8]] },
    { n:'컨베이어', a:[40, 1040], dx:-70, ch:[196, 660], m:[[1, 1, 16, 14], [82, 8, 13, 46]] },
    { n:'아래 작업대', a:[24, 884], ch:[258, 402], m:[[0, 45, 96, 9]] },
    { n:'작업 지시서', a:[40, 1040], dx:70, ch:[258, 850], m:[[2, 3, 21, 32], [78, 31, 15, 20]] },
    { n:'카드 손패', a:[78, 806], ch:[258, 402], m:[[1, 1, 14, 4], [32, 1, 32, 4], [26, 40, 11, 14], [38, 40, 11, 14], [50, 36, 13, 18], [64, 40, 11, 14]] },
    { n:'전광판', a:[205, 1050], m:[[24, 0, 48, 9], [1, 1, 20, 9], [76, 8, 19, 9], [1, 44, 24, 9], [76, 45, 19, 8]] }];
  let id = 1, K = null, last = {}, hand = [], hk = '', end = { n:0, m:1, pay:0, t:0 }, spot = [960, 540], to = [960, 540], live = 0;
  try { id = Math.max(1, Math.min(10, +localStorage.getItem('gtb.hud') || 1)); } catch {}
  const now = () => L[id - 1], ic = (k, c = '') => `<i class="xi ${c}">${IC.svg(k)}</i>`, v = (k, c = '') => `<b data-v="${k}" class="${c}"></b>`, h = (k, c = '') => `<span data-h="${k}" class="${c}"></span>`, bar = k => `<div class="xb"><i class="${k}"></i></div>`;
  const TPL = {
    2:() => `<div class="sb"><div class="sq red" data-tip="갚을 반품비">${ic('debt', 'big')}<span><small>반품비</small>${v('debt', 'y')}</span></div><div class="sq row" data-tip="지금 가진 돈">${ic('coin')}${v('cash', 'y')}</div><div class="sq dark" data-tip="연쇄 × 배수"><small>연쇄</small><div class="mul">${v('n', 'blue')}<em>×</em>${v('m', 'redb')}</div>${v('pay', 'payl')}</div><div class="sq" data-tip="도시를 부순 비율"><div class="row">${ic('hammer')}${v('pct')}</div>${bar('p')}</div><div class="sq row">${h('goal')}${h('wish')}</div><div class="sq row two"><span data-tip="쌓인 부딪힘">${ic('bump')}${v('crash')}</span><span data-tip="쌓인 놀람">${ic('scare')}${v('scare')}</span></div><div class="row foot">${h('sub')}${h('ord')}</div></div>`,
    5:() => `<button data-deck class="quiet dk" aria-label="내 덱 보기 (D)" data-tip="내 덱 보기 (D)">${IC.svg('deck')}${v('left')}</button>`,
    6:() => '<div class="belt"><i></i></div>',
    7:() => '<div class="desk"><i></i><i></i><i></i></div>',
    8:() => `<div class="paper"><u></u><h3 data-v="city"></h3><hr><div class="row" data-tip="도시를 부순 비율">${ic('hammer')}<span>철거</span>${v('pct', 'pen')}</div><div class="gl"><div class="row" data-h2="goal"></div><div class="bx"></div></div><div class="row wl">${h('wish')}</div><hr><div class="row" data-tip="두 구역을 마치고 갚는다"><span>반품비</span>${v('debt', 'pen')}</div><div class="row" data-tip="지금 가진 돈"><span>모은 돈</span>${v('cash')}</div><div class="row small"><span data-tip="쌓인 부딪힘">${ic('bump')}${v('crash')}</span><span data-tip="쌓인 놀람">${ic('scare')}${v('scare')}</span>${h('ord')}</div><s>완료</s></div>`,
    9:() => `<div class="fan">${[0, 1, 2, 3].map(i => `<button class="cd" data-pick="${i}"></button>`).join('')}</div>`,
    10:() => `<div class="led"><div class="on">${v('n')}<em>×</em>${v('m', 'o')}${v('pay', 'y')}</div><div class="off" data-tip="이번 구역에서 가장 길었던 연쇄">${IC.svg('chain')}<small>최고</small>${v('best')}</div></div><div class="bulbs">${'<i></i>'.repeat(24)}</div><div class="plate pl1"></div><div class="plate pl2"></div>` };
  function build() { const x = $('hx'); st().dataset.hud = id; x.innerHTML = (TPL[id] || (() => ''))(); last = {}; hand = []; hk = ''; const t = document.querySelector('.tray'); t.style.left = t.style.top = ''; $('tskn').textContent = id; $('tsk').dataset.tip = `UI 배치 바꾸기 (U). 지금은 ${id}. ${now().n}`; document.querySelectorAll('[data-sk]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sk === id)); }
  function set(k, quiet) { const from = id; id = (k - 1 + 10) % 10 + 1; try { localStorage.setItem('gtb.hud', id); } catch {} build(); K?.moved(from); if (!quiet) UI.toast(`${id}. ${now().n}`, '', 1100); place(); }
  // 목록은 단추 곁에 뜨고, 열어 둔 채 하나씩 눌러 견줄 수 있다
  function place() { const p = $('skl'); if (p.hidden) return; const S = st().getBoundingClientRect(), k = S.width / 1920, r = $('tsk').getBoundingClientRect(), w = p.offsetWidth, H = p.offsetHeight, x = (r.right - S.left) / k, y = (r.top - S.top) / k; p.style.left = Math.max(20, Math.min(1900 - w, x - w)) + 'px'; p.style.top = (y + 64 + H < 1070 ? y + 64 : Math.max(10, y - H - 14)) + 'px'; }
  const list = on => { const p = $('skl'); p.hidden = !on; $('tsk').setAttribute('aria-expanded', !!on); place(); };
  function put(e, k, x, html) { const q = id + k; if (last[q] === x) return; const was = last[q]; last[q] = x; for (const o of e) { html ? o.innerHTML = x : o.textContent = x; if (was != null && !html) { o.classList.remove('bump'); o.offsetWidth; o.classList.add('bump'); } } }
  const all = q => $('hx').querySelectorAll(q);
  function tick(dt) { const s = K.s; if (!s) return; const f = x => Math.round(x).toLocaleString('ko-KR'), root = st(), G = K.goal(), D = K.debt(), cash = K.cash();
    root.style.setProperty('--pn', s.pct / 100); root.style.setProperty('--dn', D ? Math.min(1, cash / D) : 1); root.classList.toggle('nob', !s.deck.length); root.classList.toggle('nod', !D);
    if (s.n > 1) { end = { n:s.n, m:s.mult(s.n), pay:0, t:1 }; live = 1; } else if (end.t > 0) end.t -= dt; else live = 0; root.classList.toggle('hot', !!live);
    for (let i = 0; i < 2; i++) spot[i] += (to[i] - spot[i]) * Math.min(1, dt * 10);
    if (id === 5) { const m = UI.m, t = document.querySelector('.tray'), w = t.offsetWidth, H = t.offsetHeight; t.style.left = (m.x + 56 + w > 1910 ? m.x - 56 - w : m.x + 56) + 'px'; t.style.top = Math.max(150, Math.min(1066 - H, m.y - 20)) + 'px'; }
    const T = { cash:f(cash), debt:D ? f(D) : '연습', pct:s.pct + '%', n:live ? end.n : 0, m:live ? end.m : 1, pay:end.pay && live ? '+' + f(end.pay) : '', crash:s.tally ? s.stack('crash') : 0, scare:s.tally ? s.stack('scare') : 0, left:s.deck.length, best:Math.max(s.best, live ? end.n : 0), city:K.city() };
    for (const o of all('[data-v]')) if (last[id + o.dataset.v] !== T[o.dataset.v]) put(all(`[data-v=${o.dataset.v}]`), o.dataset.v, T[o.dataset.v]);
    for (const [k, i] of [['goal', 'tgoal'], ['wish', 'twish'], ['ord', 'tord'], ['sub', 'tsub']]) { const e = all(`[data-h=${k}]`); if (!e.length) continue; const o = $(i), x = o.hidden ? '' : o.innerHTML; put(e, k, x, true); for (const q of e) if (o.dataset.tip) q.dataset.tip = o.dataset.tip; }
    if (id === 8) { const g = all('.gl')[0]; g.hidden = !G; if (G) { put(all('[data-h2]'), 'g', `${ic(G.ic)}<span>목표</span><b class="pen">${f(G.v)} / ${f(G.n)}${G.u}</b>`, true); g.dataset.tip = G.tip; put(all('.bx'), 'bx', G.n <= 12 ? '<i class="on"></i>'.repeat(Math.min(G.n, G.v)) + '<i></i>'.repeat(Math.max(0, G.n - G.v)) : `<div class="xb"><i style="width:${Math.min(1, G.v / G.n) * 100}%"></i></div>`, true); } all('.paper')[0].classList.toggle('done', !!G && G.v >= G.n); }
    if (id === 6 && last.b !== s.deck[0]?.uid) { last.b = s.deck[0]?.uid; root.classList.remove('roll'); root.offsetWidth; root.classList.add('roll'); }
    if (id === 9) { const four = s.deck.slice(0, 4); hand = [0, 1, 2, 3].map(i => four.find(b => b.uid === hand[i])?.uid ?? null); for (const b of four) if (!hand.includes(b.uid)) hand[hand.indexOf(null)] = b.uid; const k = hand.join() + '|' + four[0]?.uid + '|' + K.key(); if (k !== hk) { hk = k; all('.cd').forEach((e, i) => { const b = four.find(o => o.uid === hand[i]); e.hidden = !b; if (!b) return; e.innerHTML = `<em>${i + 1}</em><canvas width="22" height="24"></canvas><h3>${K.name(b)}</h3>${K.card(b)}`; K.icon(e.querySelector('canvas'), b.type, s.hs ? b.dir : null, b); e.setAttribute('aria-pressed', b === four[0]); }); } } }
  function start(k) { K = k; $('tsk').insertAdjacentHTML('afterbegin', IC.svg('panes')); $('skl').innerHTML = `<h3>UI 배치</h3><div>${L.map((q, i) => `<button class="quiet" data-sk="${i + 1}"><svg viewBox="0 0 96 54" aria-hidden="true"><rect width="96" height="54" fill="#6b7088"/><path d="M34 14h8v8h-8zM46 12h9v10h-9zM60 14h8v8h-8zM34 28h8v9h-8zM46 26h9v11h-9zM60 28h8v9h-8z" fill="#efd6a4"/>${q.m.map(([x, y, w, H]) => `<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="#15172b" stroke="#ffcf5c"/>`).join('')}</svg><span>${i + 1}. ${q.n}</span></button>`).join('')}</div>`;
    $('tsk').onclick = () => { UI.snd('pop'); list($('skl').hidden); $('tsk').blur(); }; $('skl').onclick = e => { const b = e.target.closest('[data-sk]'); if (b) { UI.snd('pop'); set(+b.dataset.sk, true); b.blur(); } };
    $('hx').onclick = e => { if (e.target.closest('[data-deck]')) return K.deck(); const p = e.target.closest('[data-pick]'); if (p) { p.blur(); pick(+p.dataset.pick); } };
    addEventListener('keydown', e => { if (!K.on() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'KeyU') { UI.snd('pop'); set(id + (e.shiftKey ? -1 : 1)); } if (e.code === 'Escape' && !$('skl').hidden) list(false); if (id === 9 && /^Digit[1-4]$/.test(e.code)) pick(+e.code[5] - 1); }); build(); }
  function pick(i) { const s = K.s, j = s.deck.findIndex((b, n) => n < 4 && b.uid === hand[i]); if (j < 1) return; s.deck.unshift(s.deck.splice(j, 1)[0]); UI.snd('pop'); K.picked(); }
  function purse() { const e = [...all('[data-v=cash]'), $('tcash')].find(o => o.getClientRects().length); if (!e) return null; const S = st().getBoundingClientRect(), k = S.width / 1920, r = e.getBoundingClientRect(); return { e, x:(r.left - S.left) / k - 26, y:(r.top + r.height / 2 - S.top) / k }; }
  return { start, tick, purse, list, get id() { return id; }, get area() { return now(); }, boom(x, y) { to = [Math.max(170, Math.min(1750, x)), Math.max(230, Math.min(860, y))]; if (!live) spot = to.slice(); }, end(n, m, pay) { end = { n, m, pay, t:n > 1 || id === 10 ? 1.7 : .8 }; live = 1; },
    chain() { const c = now().ch; if (id === 8) { const p = all('.paper')[0]; return { x:250, y:Math.min(950, 50 + (p?.offsetHeight || 700) + 120), k:.7 }; } return !c ? null : c === 'boom' ? { x:spot[0], y:spot[1], k:.62 } : { x:c[0], y:c[1], k:1 }; } };
})();
