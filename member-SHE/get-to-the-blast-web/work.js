// Get to Work, Bombs! 화면과 조작. 규칙은 logic.js의 L.chain에 있다.
(() => {
  const { c, m, snd, text } = UI, CW = 226, CH = 142, BX = 84, BY = 150, HY = 1000, W = 1360, EMB = 'ember';
  const cx = i => BX + (i % 5) * CW + CW / 2, cy = i => BY + (i / 5 | 0) * CH + CH * .62;
  let deck, money, z, city, hand, pile, got, shots, phase, held, off, armed, q, qt, embers, run, pop, tilt, fin, runs = 0, best = 0, seed, r;
  const home = i => [W / 2 + (i - (hand.length - 1) / 2) * 210, HY];
  // 폭탄은 바닥에서 떠 있으므로 3D에서는 화면에 보이는 위치로 고른다
  const seen = b => View.on() ? View.screen(b.x, b.y, .22) : [b.x, b.y];
  const cellAt = q => { const p = UI.board(q), x = Math.floor((p.x - BX) / CW), y = Math.floor((p.y - BY) / CH); return x >= 0 && x < 5 && y >= 0 && y < 5 ? y * 5 + x : -1; };
  const Z = () => L.A.ZONES[z];
  function start() { runs++; seed = Date.now() & 0xffffff; r = L.rng(seed); deck = L.A.DECK.map((type, id) => ({ id, type, quirk:null })); money = 0; z = 0; run = { best:0, total:0, naps:0 }; zone(); }
  function zone() { city = L.city(r); got = 0; shots = L.A.SHOTS; pile = []; phase = 'place'; $('over').hidden = true; deal(); UI.toast(Z().name, z ? `목표 잔해 ${Z().goal}` : '첫날은 말 잘 듣는 애들만 왔습니다.'); }
  function deal() { let h; if (z === 0) h = ['hot','grudge','hot','grudge','hot'].map((type, i) => ({ id:100 + i, type, quirk:null })); else { if (pile.length < 5) pile = L.shuffle(deck.slice(), r); h = pile.splice(0, 5); }
    hand = h.map(b => ({ ...b, cell:-1 })); hand.forEach((b, i) => { [b.x, b.y] = home(i); b.y += 200; b.mood = 'sleep'; }); held = armed = null; embers = new Set(); phase = 'place'; side(); }
  function side() { $('zone').textContent = `${z + 1}구역, ${Z().name}`; $('got').textContent = got; $('goal').textContent = Z().goal; $('fill').style.width = Math.min(100, got / Z().goal * 100) + '%'; $('shots').textContent = `남은 망치질 ${shots}번`; const w = got >= Z().goal && phase === 'place'; $('nextz').hidden = !w; $('nextz').textContent = z === 4 ? '마지막 철거로' : `다음 구역으로 (+${shots * L.A.SPARE})`; $('reset').disabled = phase !== 'place'; info(); }
  function info(b) { const e = $('info'); b = b || held || armed; if (b) { const T = L.TYPES[b.type]; e.innerHTML = `<h3>${T.name}</h3><b>“${T.say}”</b><p>${T.a}</p>` + (b.quirk ? `<b style="margin-top:10px">${L.QUIRKS[b.quirk].name}</b><p>${L.QUIRKS[b.quirk].d}</p>` : ''); }
    else { const n = hand.filter(b => b.cell >= 0).length; e.innerHTML = got >= Z().goal ? '<h3>목표 달성</h3><p>넘어가도 되고, 남은 망치질로 잔해를 더 벌어도 됩니다.</p>' : n ? '<h3>누구를 깨울까요</h3><p>놓은 폭탄을 클릭하면 망치를 듭니다. 한 번 더 클릭하면 깨웁니다.</p><p>n번째 폭발은 건물을 n층 깎습니다. 높은 건물은 나중에 터뜨리세요.</p>' : '<h3>빈 땅에 놓으세요</h3><p>아래에서 자는 폭탄을 끌어다 놓습니다. 폭탄끼리 붙어 있어야 불씨가 옮겨 갑니다.</p>'; } }
  function fire(b) { const placed = hand.filter(b => b.cell >= 0).map(({ id, type, quirk, cell }) => ({ id, type, quirk, cell })); const o = L.chain(city, placed, b.id); armed = null; phase = 'chain'; shots--; q = [{ k:'hit', id:b.id }, ...o.ev, { k:'done', o }]; qt = 0; run.best = Math.max(run.best, o.n); best = Math.max(best, o.n); run.total += o.total; run.naps += o.asleep.length; side(); }
  const by = id => hand.find(b => b.id === id);
  function play(e) { const b = by(e.id);
    if (e.k === 'hit') { tilt = { x:b.x, y:b.y, l:.35 }; snd('bonk'); b.mood = 'lit'; return .55; }
    if (e.k === 'wake') { b.mood = 'lit'; return .06; }
    if (e.k === 'snooze') { UI.say(b.x, b.y - 80, '5분만…', '#d9b8ff', 38); return .25; }
    if (e.k === 'move') { b.cell = e.to; b.sy = 1.25; b.sx = .8; snd('flee'); UI.say(b.x, b.y - 80, e.why === 'flee' ? '저 말고요!' : '이리 와!', e.why === 'flee' ? '#9adfff' : '#ff8fb0', 34); return .28; }
    if (e.k === 'boom') { b.x = cx(e.cell); b.y = cy(e.cell); UI.burst(b.x, b.y - 10, 112, e.n); snd('boom', e.n); for (const h of e.hits) { city[h.cell] = h.left; pop[h.cell] = .35; UI.chips(cx(h.cell), cy(h.cell) - 40, ['#f27d62','#fff0cf','#58c0b6','#f6a13c'][h.cell % 4], 4 + h.d * 2); got += h.d; UI.say(cx(h.cell), cy(h.cell) - 60, '+' + h.d, '#ffc531', 34 + h.d * 3); } if (e.ember) embers.add(e.cell); if (e.again) { b.mood = 'soot'; UI.say(b.x, b.y - 90, '한 번 더!', '#ffc531', 34); setTimeout(() => b.mood === 'soot' && (b.mood = 'lit'), 250); } else { b.gone = 1; b.h = .2; b.hv = 4.2; b.mood = 'soot'; b.vy = -900; b.vx = (Math.random() - .5) * 500; } side(); return Math.max(.2, .5 - e.n * .03); }
    if (e.k === 'done') { const n = e.o.n; if (n >= 4) { UI.say(W / 2, 380, `${n}연쇄!`, '#ffc531', 110, true); } for (const i of e.o.asleep) { const s = by(i); s.mood = 'sleep'; UI.say(s.x, s.y - 70, '꿀잠 성공', '#fff6e3', 32); } phase = 'rest'; setTimeout(after, 1100, run); return 9; } return 0; }
  function after(R) { if (R !== run || phase !== 'rest' || $('aside').hidden) return; if (got >= Z().goal) { snd('win'); if (!shots) return clear(); deal(); UI.toast('목표 달성!', '다음 구역으로 가거나, 더 터뜨리세요.'); } else if (shots) deal(); else fail(); }
  function clear() { money += got + shots * L.A.SPARE; phase = 'shop'; if (z === 4) return finale(); shop(); }
  function shop() { let pick = null; const o = UI.over(`<h2>${Z().name} 철거 끝</h2><p>가진 잔해 <b id="cash" style="font-size:42px;color:var(--red)"></b>. 살 것을 고르고, 아래에서 폭탄을 고르세요.</p><div class="row" id="goods"></div><div id="deck"></div><div class="row"><button id="on">다음: ${L.A.ZONES[z + 1].name}</button></div>`);
    const T = Object.keys(L.TYPES), s = [T[r() * 5 | 0]]; s.push(T.filter(t => t !== s[0])[r() * 4 | 0]); const goods = [...Object.entries(L.QUIRKS).map(([k, v]) => ({ k, n:v.name, d:v.d, cost:v.cost })), ...s.map(k => ({ k, swap:1, n:L.TYPES[k].name + ' 채용', d:'고른 폭탄과 바꾼다.', cost:L.SWAP_COST }))];
    const show = () => { $('cash').textContent = money; $('goods').innerHTML = goods.map((g, i) => `<button class="good${pick === i ? ' on' : ''}" ${g.cost > money ? 'disabled' : ''} data-g="${i}">${g.n}<i>${g.cost}</i><small>${g.d}</small></button>`).join(''); $('deck').innerHTML = deck.map((b, i) => `<button data-b="${i}" ${pick === null || (goods[pick].swap ? b.type === goods[pick].k : b.quirk) ? 'disabled' : ''}><canvas width="192" height="184"></canvas>${L.TYPES[b.type].name}<small>${b.quirk ? L.QUIRKS[b.quirk].name : ''}</small></button>`).join(''); document.querySelectorAll('#deck canvas').forEach((e, i) => { const x = e.getContext('2d'); x.scale(2, 2); Art.tone(View.S.body); Art.bomb(x, 46, 54, 30, deck[i].type, { quirk:deck[i].quirk }); Art.tone(); }); };
    show(); o.onclick = e => { const g = e.target.closest('[data-g]'), b = e.target.closest('[data-b]'); if (g && !g.disabled) { pick = pick === +g.dataset.g ? null : +g.dataset.g; show(); } if (b && !b.disabled && pick !== null) { const G = goods[pick], d = deck[+b.dataset.b]; money -= G.cost; if (G.swap) { d.type = G.k; d.quirk = null; } else d.quirk = G.k; pick = null; snd('buy'); show(); } if (e.target.id === 'on') { o.onclick = null; z++; zone(); } }; }
  const stats = () => `<div class="stats"><div><b>${z + (phase === 'end' ? 1 : 0)}</b>끝낸 구역</div><div><b>${run.best}</b>최고 연쇄</div><div><b>${run.total}</b>깎은 층수</div><div><b>${runs}</b>번째 도전</div></div>`;
  function ends(o) { $('aAgain').onclick = start0; $('aB').onclick = () => UI.go('dig'); $('aH').onclick = () => UI.go('menu'); }
  const start0 = () => { fin = null; $('aside').hidden = false; $('over').removeAttribute('style'); start(); };
  const btn = '<div class="row"><button id="aAgain">다시 도전</button><button id="aB" class="quiet">굴착 해 보기</button><button id="aH" class="quiet">처음 화면</button></div>';
  function fail() { phase = 'fail'; snd('fail'); ends(UI.over(`<h2>오늘은 여기까지</h2><p>${Z().name}에서 ${Z().goal - got}층이 모자랐습니다. 폭탄들은 좋아합니다.</p>${stats()}${btn}`)); }
  // 엔딩: 본사 철거. 여덟이 스스로 나온다. 1+2+…+8 = 36층
  function finale() { phase = 'end'; UI.P.length = 0; $('aside').hidden = true; $('over').hidden = true; $('toast').hidden = true; fin = { t:0, n:0, hp:36, st:'walk', next:0, b:deck.map((b, i) => { const a = -Math.PI / 2 + i * Math.PI / 4; return { ...b, x:-120 - i * 130, y:930, tx:960 + Math.cos(a) * 560, ty:640 + Math.sin(a) * 300, mood:'idle' }; }) }; }
  function drawFin(dt, t) { UI.flat.begin(); const f = fin; f.t += dt; c.fillStyle = '#ffb16b'; c.fillRect(-40, -40, 2000, 1160); c.fillStyle = '#ffe28a'; Art.el(c, 960, 430, 330, 330); c.fill(); c.fillStyle = '#d97c5a'; c.fillRect(-40, 560, 2000, 600); c.fillStyle = '#c4653f'; Art.el(c, 960, 700, 760, 330); c.fill();
    if (f.st === 'walk') { f.b.forEach((b, i) => { const k = Math.min(1, Math.max(0, f.t * .55 - i * .16)); const e = k * k * (3 - 2 * k); b.dx = -140 + (b.tx + 140) * e; b.dy = 930 + (b.ty - 930) * e; b.step = k > 0 && k < 1; }); if (f.t > 4.2) f.st = 'wait'; } else f.b.forEach(b => { if (!b.gone) { b.dx = b.tx; b.dy = b.ty; b.step = false; } else { b.vy += 1500 * dt; b.dx += b.vx * dt; b.dy += b.vy * dt; if (b.dy > 1010) { b.dy = 1010; b.vy = 0; b.vx = 190; b.step = true; } } });
    if (f.st === 'boom') { f.next -= dt; if (f.next <= 0 && f.n < 8) { const b = f.b[f.i]; f.n++; f.hp -= f.n; UI.burst(b.tx, b.ty, 120 + f.n * 14, f.n); snd('boom', f.n * 3); UI.chips(960, 600, '#ef3e36', 14); b.gone = 1; b.mood = 'soot'; b.vy = -800; b.vx = (Math.random() - .5) * 300; f.i = (f.i + 1) % 8; if (f.n < 8) f.b[f.i].mood = 'lit'; f.next = .55 - f.n * .035; if (f.n === 8) { f.st = 'over'; f.t = 0; snd('win'); } } }
    const back = f.b.filter(b => b.dy < 640), front = f.b.filter(b => b.dy >= 640), D = b => Art.bomb(c, b.dx, b.dy, 54, b.type, { mood:b.mood, t, step:b.step, quirk:b.gone ? null : b.quirk }); back.forEach(D);
    if (f.hp > 0) { const h = 40 + f.hp * 12; Art.house(c, 960, 790, 380, h, 0, Math.max(1, Math.ceil(f.hp / 4)), f.st === 'boom' ? Math.sin(t * 50) * 5 : 0); text('철거 회사 본사', 960, 790 - Math.max(60, h - 70), 46, '#fff6e3', 'center'); text(f.hp + '층', 960, 790 - Math.max(60, h - 70) + 62, 56, '#ffc531', 'center'); } else { c.fillStyle = '#8f4a3a'; Art.el(c, 960, 790, 240, 50); c.fill(); }
    front.forEach(D);
    if (f.st === 'walk') text('마지막 현장. 이번엔 아무도 집어 오지 않았는데 전부 나왔다.', 960, 90, 46, '#fff6e3', 'center'); if (f.st === 'wait') { text('아무나 한 번만 깨워 주세요', 960, 90, 54, '#fff6e3', 'center'); const h = f.b.find(b => Math.hypot(b.dx - m.x, b.dy - m.y) < 70); if (h) Art.hammer(c, m.x + 60, m.y - 60, -.3 + Math.sin(t * 6) * .1); }
    if (f.st === 'over' && f.t > 3.2 && !f.card) { f.card = 1; const o = UI.over(`<h2>전원 퇴사</h2><p>회사가 없어졌으니 출근할 곳도 없다. 그을린 폭탄들이 다 같이 집에 간다.</p>${stats()}${btn}`); o.style.background = 'none'; o.style.alignItems = 'start'; o.style.paddingTop = '110px'; ends(o); } UI.flat.end(); UI.parts(dt); }
  $('nextz').onclick = () => { if (phase === 'place' && got >= Z().goal) clear(); };
  const undo = () => { if (phase !== 'place') return; hand.forEach(b => b.cell = -1); armed = null; info(); }; $('reset').onclick = undo;

  UI.scenes.work = {
    get s() { return { hand, city, phase, got, shots, z, money, fin, deck }; }, home, cx, cy,
    enter() { pop = {}; q = []; fin = null; $('aside').hidden = false; $('toast').style.cssText = 'left:680px;top:24px'; $('over').removeAttribute('style'); start(); }, exit() { phase = 'none'; fin = null; run = null; $('over').onclick = null; $('over').removeAttribute('style'); },
    find(p) { return hand.filter(b => !b.gone).map(b => { const [x, y] = seen(b); return [Math.hypot(x - p.x, y - p.y), b]; }).filter(a => a[0] < 78).sort((a, b) => a[0] - b[0])[0]?.[1]; },
    down(p) { if (fin) { if (fin.st === 'wait') { const i = fin.b.findIndex(b => Math.hypot(b.dx - p.x, b.dy - p.y) < 80); if (i >= 0) { fin.i = i; fin.b[i].mood = 'lit'; fin.st = 'boom'; fin.next = .6; snd('bonk'); } } return; } if (phase !== 'place') return; const b = this.find(p); if (!b) { armed = null; return info(); } held = b; off = { x:p.x, y:p.y, moved:b.cell < 0 }; b.from = b.cell; info(); if (off.moved) snd('grab'); },
    move(p) { if (held && m.down && !off.moved && Math.hypot(p.x - off.x, p.y - off.y) > 14) { off.moved = true; armed = null; snd('grab'); } if (phase === 'place' && !held && !fin) { const b = this.find(p); if (b !== this.hov) { this.hov = b; info(b); } } },
    up(p) { const b = held; held = null; if (!b) return; if (!off.moved) { if (armed === b) fire(b); else { armed = b; snd('pop'); info(b); } return; } const t = cellAt(p); if (t >= 0 && !city[t]) { const o = hand.find(h => h !== b && h.cell === t); if (o) o.cell = b.from; b.cell = t; b.sy = .6; b.sx = 1.3; snd('drop'); } else { if (t >= 0) UI.say(p.x, p.y - 60, '여긴 건물이에요', '#fff6e3', 32, true); b.cell = -1; } info(); },
    key(k) { if (k === 'KeyR') undo(); if (k === 'Space' && armed && phase === 'place') fire(armed); },
    draw(dt, t) {
      if (fin) return drawFin(dt, t); if (!hand) return; const D3 = View.use('A', dt);
      if (phase === 'chain') { qt -= dt; while (qt <= 0 && q.length) qt += play(q.shift()); }
      if (D3) return this.draw3(dt, t);
      c.fillStyle = '#5cc4cf'; c.fillRect(-40, -40, W + 100, 1160); c.fillStyle = '#ffe28a'; Art.el(c, 1180, 60, 90, 90); c.fill(); c.fillStyle = '#8ad8dc'; for (const [x, w, h] of [[80,130,90],[240,90,130],[380,160,70],[760,120,110],[930,80,80]]) c.fillRect(x, 150 - h, w, h + 40);
      c.beginPath(); c.roundRect(BX - 30, BY - 6, CW * 5 + 60, CH * 5 + 46, 34); Art.paint(c, '#d97c3f', 7);
      const tgt = held && off.moved ? cellAt(m) : -1, a = armed && phase === 'place' ? new Set(L.reachCells(armed.type, armed.quirk, armed.cell).map(p => p.cell)) : null;
      for (let i = 0; i < 25; i++) { const x = BX + (i % 5) * CW, y = BY + (i / 5 | 0) * CH + 14; c.beginPath(); c.roundRect(x + 5, y + 5, CW - 10, CH - 10, 16); c.fillStyle = i === tgt ? (city[i] ? '#ef8a7a' : '#fff6e3') : a?.has(i) ? '#ff9d5c' : (i + (i / 5 | 0)) % 2 ? '#f2b56b' : '#efab5c'; c.fill(); if (embers.has(i)) { for (let k = 0; k < 3; k++) { Art.el(c, x + 80 + k * 32, y + 86 - Math.abs(Math.sin(t * 5 + k)) * 18, 9, 15); c.fillStyle = k % 2 ? '#ffc531' : '#ef3e36'; c.fill(); } } }
      for (let y = 0; y < 5; y++) { for (let x = 0; x < 5; x++) { const i = y * 5 + x; if (pop[i] > 0) pop[i] -= dt; if (!city[i]) continue; const s = pop[i] > 0 ? Math.sin(t * 70) * 8 : 0, h = 30 + city[i] * 11; Art.house(c, cx(i) - 8, cy(i) + 44, 128, h, i, city[i], s); text(city[i], cx(i) - 8, cy(i) + 44 - h / 2 - 2, 58, '#fff6e3', 'center'); }
        for (const b of hand) if (!b.gone && b !== held && b.cell >= 0 && (b.cell / 5 | 0) === y) this.bomb(b, dt, t, cx(b.cell), cy(b.cell) + 6); }
      c.fillStyle = '#8a4f35'; c.fillRect(-40, 922, W + 40, 200); c.fillStyle = '#fff0cf'; c.fillRect(-40, 930, W + 40, 190); c.fillStyle = Art.INK; c.fillRect(-40, 920, W + 40, 7); text('휴게실', 26, 962, 32);
      hand.forEach((b, i) => { if (!b.gone && b !== held && b.cell < 0) this.bomb(b, dt, t, ...home(i)); });
      for (const b of hand) if (b.gone) { b.vy += 2400 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 1250) Art.bomb(c, b.x, b.y, 44, b.type, { mood:'soot', rot:b.y * .006 }); }
      if (armed && phase === 'place' && !held) Art.hammer(c, armed.x + 74, armed.y - 74, -.35 + Math.sin(t * 6) * .12, .85);
      if (tilt) { tilt.l -= dt; Art.hammer(c, tilt.x + 66, tilt.y - 60, -1.15 + Math.max(0, tilt.l - .2) * 5, .9); if (tilt.l <= 0) tilt = null; }
      if (held && off.moved) { held.x = m.x; held.y = m.y; Art.bomb(c, m.x, m.y - 10, 56, held.type, { mood:'held', t, quirk:held.quirk, rot:Math.sin(t * 8) * .1 }); UI.bubble(L.TYPES[held.type].say, m.x, m.y - 128); } else if (held) this.bomb(held, dt, t, held.x, held.y);
      UI.parts(dt);
    },
    draw3(dt, t) { const lift = held && off.moved, B = UI.board(m), a = armed && phase === 'place' ? new Set(L.reachCells(armed.type, armed.quirk, armed.cell).map(p => p.cell)) : null;
      for (const i in pop) if (pop[i] > 0) pop[i] -= dt; if (lift) { held.x = B.x; held.y = B.y; }
      hand.forEach((b, i) => { if (b.gone) { b.x += b.vx * dt * .4; return; } if (!(lift && b === held)) this.ease(b, dt, ...(b.cell >= 0 ? [cx(b.cell), cy(b.cell) + 6] : home(i))); b.mode = this.mood(b); });
      View.work({ city, pop, hand, held:lift ? held : null, reach:a, target:lift ? cellAt(m) : -1, embers }, dt, t);
      if (armed && phase === 'place' && !held) View.hammer(armed.x, armed.y, .55, -.35 + Math.sin(t * 6) * .12); if (tilt) { tilt.l -= dt; View.hammer(tilt.x, tilt.y, .45, -1.15 + Math.max(0, tilt.l - .2) * 5); if (tilt.l <= 0) tilt = null; } View.render();
      for (let i = 0; i < 25; i++) if (city[i]) { const [x, y] = View.screen(cx(i), cy(i) + 26, city[i] * View.floor / 2 + .02); text(city[i], x, y, 44, '#fff', 'center'); }
      if (lift) UI.bubble(L.TYPES[held.type].say, m.x, m.y - 140); UI.parts(dt); },
    ease(b, dt, x, y) { const k = 1 - Math.exp(-dt * 14); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.sx = 1 + ((b.sx || 1) - 1) * Math.exp(-dt * 10); b.sy = 1 + ((b.sy || 1) - 1) * Math.exp(-dt * 10); },
    mood(b) { return b.mood === 'sleep' && b.cell >= 0 && b.type !== 'lazy' ? phase === 'place' ? 'idle' : phase === 'chain' ? 'scared' : b.mood : b.mood; },
    // 한 칸에 네 마리. 규칙은 한 덩어리로 움직인다.
    bomb(b, dt, t, x, y) { const k = 1 - Math.exp(-dt * 14); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.sx = 1 + ((b.sx || 1) - 1) * Math.exp(-dt * 10); b.sy = 1 + ((b.sy || 1) - 1) * Math.exp(-dt * 10); const mood = b.mood === 'sleep' && b.cell >= 0 && b.type !== 'lazy' && phase === 'place' ? 'idle' : b.mood === 'sleep' && b.cell >= 0 && b.type !== 'lazy' && phase === 'chain' ? 'scared' : b.mood, o = { mood, t, sx:b.sx, sy:b.sy };
      Art.bomb(c, b.x - 56, b.y - 4, 23, b.type, { ...o, t:t + 1, quiet:1 }); Art.bomb(c, b.x + 56, b.y - 2, 23, b.type, { ...o, t:t + 2, quiet:1 }); Art.bomb(c, b.x, b.y, 42, b.type, { ...o, quirk:b.quirk }); Art.bomb(c, b.x + 40, b.y + 27, 21, b.type, { ...o, t:t + 3, quiet:1 }); }
  };
})();
