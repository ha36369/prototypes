// Get to Dig, Bombs! 화면과 조작. 규칙은 logic.js의 L.Dig에 있다.
(() => {
  const { c, snd, text } = UI, m = { get x() { return at.x; }, get y() { return at.y; }, get down() { return UI.m.down; } }, TOP = L.B.LOUNGE, W = 1500, SAVE = 'gtb.dig.v1';
  const SOIL = [['#c9713f','#a95530','#f4c48f'],['#7d6fa8','#5c4f87','#cfc4ea'],['#d9493f','#a92c35','#ffb48a']];
  let g, held = [], press = null, saveT = 0, ending = 0, spark = [], land = new Map(), acc = 0, tick = 0, at = { x:0, y:0 };
  const fmt = v => v < 1000 ? Math.floor(v) + '' : v < 1e6 ? (v / 1e3).toFixed(v < 1e4 ? 1 : 0) + '천' : (v / 1e6).toFixed(1) + '백만';
  const wy = y => y - TOP + g.cam, sy = y => y + TOP - g.cam;
  const spot = b => b.st === 'rest' ? [b.x, 128] : [b.x, sy(b.y)];
  const near = (x, y, st, d) => g.bombs.filter(b => st.includes(b.st)).map(b => { const [bx, by] = spot(b); return [Math.hypot(bx - x, by - y), b]; }).filter(a => a[0] < d).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(g.save())); } catch {} };
  function side() { const d = Math.min(g.deep, 54); $('layer').textContent = `${L.B.LAYERS[Math.min(2, d / 18 | 0)]} ${d}m`; $('left').textContent = `지구 반대편까지 ${54 - d}m`; $('money').textContent = fmt(g.money);
    for (const u of L.B.UP) { const b = $('u-' + u.id), k = g.cost(u.id), v = g.up[u.id]; b.disabled = g.money < k; b.querySelector('b').textContent = k === Infinity ? '끝' : fmt(k); b.querySelector('span').textContent = u.name + (v ? ' ' + v : ''); } }
  function hint() { const n = g.st.chains, h = $('help'); h.hidden = n > 3; h.textContent = n === 0 ? '휴게실의 폭탄을 끌어다 땅에 놓고, 놓은 폭탄을 클릭해 깨우세요.' : n < 3 ? '많이 모아 터뜨릴수록 뒤 폭발이 세집니다. 너무 기다리면 도망가요.' : '도망가는 폭탄도 다시 잡을 수 있어요. 스페이스를 누르면 가까운 폭탄을 깨웁니다.'; }
  function bonk(b) { const [x, y] = spot(b); if (g.wake(b)) { spark.push({ x, y, l:.3 }); snd('bonk'); } }
  function events() { for (const e of g.ev) {
      if (e.k === 'boom') { const y = sy(e.y); UI.burst(e.x, y, e.R, e.n); snd('boom', e.n); for (const k of e.broke) { const x = k.c * 60 + 30, yy = sy(k.r * 60 + 30); if (k.bounce) { UI.chips(x, yy, '#fff6e3', 1); if (Math.random() < .3) snd('tink'); } else { UI.chips(x, yy, k.kind === 'ore' ? '#ffc531' : (View.S.soil || SOIL)[k.r / 18 | 0][0], k.kind === 'ore' ? 6 : 2); if (k.kind === 'ore') UI.say(x, yy, '+' + fmt(Math.max(1, k.v)), '#ffc531', 30); } } }
      if (e.k === 'sneak') { snd('flee'); UI.say(e.b.x, sy(e.b.y) - 50, '퇴근!', '#fff6e3', 32); }
      if (e.k === 'self') UI.say(e.b.x, sy(e.b.y) - 60, '못 참아!', '#ff8a7a', 40);
      if (e.k === 'back') land.set(e.b.id, .5);
      if (e.k === 'find') { const [, a, b] = L.B.FINDS[e.i]; snd('win'); UI.toast(a, b, 5000); }
      if (e.k === 'end') { if (e.n >= 5) UI.say(W / 2, 430, `${e.n}연쇄!`, '#ffc531', 60 + Math.min(e.n, 30) * 2, true); hint(); put(); }
      if (e.k === 'win') { ending = 2.6; snd('win'); put(); } }
    g.ev.length = 0; }
  function finish() { const s = g.st, mm = Math.max(1, Math.round(g.time / 60)); snd('win'); $('bside').hidden = true; $('help').hidden = true;
    const o = UI.over(`<h2>지구 반대편은 노움 공장이었다</h2><p>노움들도 자고 있었다. 폭탄들은 옆에 나란히 누웠고, 당신도 처음으로 누웠다.</p><div class="stats"><div><b>${mm}분</b>걸린 시간</div><div><b>${s.best}</b>최고 연쇄</div><div><b>${s.chains}</b>깨운 횟수</div><div><b>${s.lost}</b>욕심내다 놓친 폭탄</div></div><div class="row"><button id="eAgain">처음부터 다시</button><button id="eA" class="quiet">철거 퍼즐 해 보기</button><button id="eH" class="quiet">처음 화면</button></div>`);
    o.style.alignItems = 'start'; o.style.paddingTop = '70px'; o.style.background = 'none'; const bye = n => () => { try { localStorage.removeItem(SAVE); } catch {} o.removeAttribute('style'); UI.go(n); }; $('eAgain').onclick = bye('dig'); $('eA').onclick = bye('work'); $('eH').onclick = bye('menu'); }
  $('ups').innerHTML = L.B.UP.map(u => `<button id="u-${u.id}"><span></span><b></b><small>${u.d}</small></button>`).join('');
  for (const u of L.B.UP) $('u-' + u.id).onclick = () => { if (g.buy(u.id)) { snd('buy'); side(); put(); } };

  UI.scenes.dig = {
    get g() { return g; },
    enter() { let s = null; try { s = JSON.parse(localStorage.getItem(SAVE)); } catch {} try { g = s ? new L.Dig(s.seed, s) : new L.Dig(); } catch { g = new L.Dig(); } held = []; press = null; ending = 0; spark = []; $('bside').hidden = false; $('toast').style.cssText = 'left:750px;top:auto;bottom:104px'; side(); hint(); if (g.won) { ending = .01; } else if (!g.st.chains) UI.toast('휴게실에서 폭탄을 집어 오세요', '오래 두면 슬금슬금 도망갑니다.', 5000); },
    exit() { if (g && !g.done) { held.forEach(b => b.st = 'rest'); put(); } $('over').removeAttribute('style'); },
    style() { side(); },
    down(p) { at = p = UI.board(p); if (g.won || p.x > W) return; const b = near(p.x, p.y, ['rest','placed','sneak'], 62)[0]; if (b) press = { b, x:p.x, y:p.y, was:b.st }; if (b?.st === 'rest') this.lift(p); },
    lift(p) { const all = near(p.x, p.y, press.was === 'rest' ? ['rest'] : ['placed','sneak'], press.was === 'rest' ? 2000 : 140); held = [press.b, ...all.filter(b => b !== press.b)].slice(0, g.hand).filter(b => g.grab(b)); if (held.length) snd('grab'); press = null; },
    move(p) { at = p = UI.board(p); if (press && Math.hypot(p.x - press.x, p.y - press.y) > 14 && m.down) this.lift(p); },
    up(p) { at = p = UI.board(p); if (press) { if (press.was !== 'rest') bonk(press.b); press = null; } if (held.length) { let ok = false; held.forEach((b, i) => { const a = i * 2.4, r = i ? 20 + i * 5 : 0; if (p.y < TOP) { b.st = 'rest'; b.x = Math.max(70, Math.min(1430, p.x + r)); } else ok = g.drop(b, p.x + Math.cos(a) * r, wy(p.y) + Math.sin(a) * r * .6) || ok; }); const s = ok && g.snap(Math.max(30, Math.min(W - 30, p.x)), wy(p.y)); if (s) g.flag = { x:s[0], y:s[1] }; else if (!ok && p.y >= TOP) UI.toast('여긴 꽉 막힌 바위예요', '뚫린 굴 가까이에 놓아 주세요.', 2200); held = []; snd('drop'); } },
    key(k) { if (k !== 'Space' || g.won) return; const b = near(m.x, m.y, ['placed','sneak'], 3000)[0]; if (b) bonk(b); },
    draw(dt, t) {
      if (ending) { ending -= dt; if (ending <= 0) { ending = 0; if (!g.done) { g.done = true; finish(); } } }
      if (g.done) return this.end(dt, t);
      acc += dt; while (acc > 1 / 60) { g.step(1 / 60); acc -= 1 / 60; } events(); saveT += dt; if (saveT > .2) { saveT = 0; side(); if ((tick = (tick + 1) % 20) === 0) put(); }
      at = UI.board(UI.m); if (View.use('B', dt)) return this.draw3(dt, t);
      const cam = g.cam; c.save(); c.beginPath(); c.rect(-40, 0, W + 40, 1120); c.clip();
      const r0 = Math.max(-5, Math.floor(cam / 60) - 1), r1 = Math.min(L.B.ROWS + 6, r0 + 21);
      for (let r = r0; r <= r1; r++) { const y = sy(r * 60); if (r < 0) { c.fillStyle = '#8ad8dc'; c.fillRect(-40, y, W + 80, 61); continue; } if (r >= L.B.ROWS) { c.fillStyle = r === L.B.ROWS ? '#ef3e36' : '#ffe28a'; c.fillRect(-40, y, W + 80, 61); if (r === L.B.ROWS) { c.fillStyle = '#fff6e3'; for (let x = 0; x < 13; x++) c.fillRect(x * 120, y, 60, 61); } continue; } c.fillStyle = SOIL[r / 18 | 0][2]; c.fillRect(-40, y, W + 80, 61); }
      for (let r = Math.max(0, r0); r <= Math.min(r1, L.B.ROWS - 1); r++) for (let x = 0; x < 25; x++) { const i = r * 25 + x, h = g.hp[i]; if (h <= 0) continue; const [a, b] = SOIL[r / 18 | 0], px = x * 60, y = sy(r * 60), k = g.kind[i], q = h / g.max[i], open = !g.solid(px + 30, r * 60 - 30);
        c.fillStyle = k === 'hard' ? '#4a4866' : Math.sin(x * 12.9 + r * 78.2) * 43758 % 1 > -.62 ? a : b; c.fillRect(px, y, 61, 61);
        if (k !== 'hard' && Math.abs(Math.sin(x * 39.3 + r * 11.1) * 9871 % 1) < .22) { c.fillStyle = b; Art.el(c, px + 20 + (x * 13 % 20), y + 30, 9, 6); c.fill(); }
        if (k === 'hard') { c.fillStyle = '#666389'; c.fillRect(px + 5, y + 5, 50, 9); c.fillStyle = '#fff6e3'; c.font = '26px Jua'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.B.GATE[r / 18 | 0] + '+', px + 30, y + 36); }
        if (k === 'ore') { Art.poly(c, [[px+12,y+34],[px+24,y+12],[px+42,y+16],[px+50,y+36],[px+32,y+52]]); Art.paint(c, '#ffc531', 4); c.fillStyle = '#fff3b0'; c.fillRect(px + 25, y + 19, 12, 7); }
        if (k.startsWith('find')) { c.beginPath(); c.roundRect(px + 9, y + 13, 42, 36, 8); Art.paint(c, '#58c0b6', 4); text('?', px + 30, y + 32, 28, '#fff6e3', 'center'); }
        if (open) { c.fillStyle = Art.INK; c.fillRect(px, y - 3, 61, 6); } if (!g.solid(px - 30, r * 60 + 30)) { c.fillStyle = Art.INK; c.fillRect(px - 3, y, 6, 61); } if (!g.solid(px + 90, r * 60 + 30)) { c.fillStyle = Art.INK; c.fillRect(px + 57, y, 6, 61); }
        if (q < .7) { c.beginPath(); c.moveTo(px + 10, y + 8); c.lineTo(px + 28, y + 28); c.lineTo(px + 20, y + 48); if (q < .35) { c.moveTo(px + 28, y + 28); c.lineTo(px + 52, y + 36); } c.lineWidth = 4; c.strokeStyle = Art.INK; c.stroke(); } }
      for (const l of [18, 36]) { const y = sy(l * 60); if (y > TOP && y < 1080) text(L.B.LAYERS[l / 18], 30, y + 30, 34); }
      if (g.up.boss && g.flag) { const f = g.flag, y = sy(f.y); if (y > TOP) { c.beginPath(); c.moveTo(f.x, y + 20); c.lineTo(f.x, y - 46); c.lineWidth = 6; c.strokeStyle = Art.INK; c.stroke(); Art.poly(c, [[f.x, y - 46],[f.x + 42, y - 32],[f.x, y - 16]]); Art.paint(c, '#1f9e9a', 4); } }
      const placed = g.bombs.filter(b => ['placed','lit','sneak'].includes(b.st)), hov = !held.length && m.x < W && near(m.x, m.y, ['placed','sneak'], 62)[0];
      if (hov) { c.beginPath(); c.arc(hov.x, sy(hov.y), g.spark, 0, 7); c.setLineDash([14, 12]); c.lineWidth = 5; c.strokeStyle = '#fff6e3'; c.stroke(); c.setLineDash([]); }
      for (const b of placed) { const y = sy(b.y), p = b.t / g.patience(b); Art.bomb(c, b.x, y, 25, b.type, { t, mood:b.st === 'lit' ? 'lit' : b.st === 'sneak' ? 'idle' : p > .7 ? 'scared' : 'idle', step:b.st === 'sneak', rot:b.st === 'sneak' ? Math.sin(t * 9 + b.id) * .2 : 0 });
        if (b.st === 'placed' && !b.brave) { c.beginPath(); c.arc(b.x, y - 46, 9, -1.57, -1.57 + 6.28 * (1 - p)); c.lineWidth = 9; c.strokeStyle = p > .7 ? '#ef3e36' : '#fff6e3'; c.stroke(); } if (b.brave) text('♥', b.x, y - 46, 22, '#ff8fb0', 'center'); }
      c.restore();
      // 휴게실
      c.fillStyle = '#fff0cf'; c.fillRect(-40, -40, W + 40, TOP + 28); c.fillStyle = '#e9c98d'; for (let x = 0; x < W; x += 120) c.fillRect(x, 0, 60, 152); c.fillStyle = '#8a4f35'; c.fillRect(-40, 152, W + 40, 38); c.fillStyle = Art.INK; c.fillRect(-40, 148, W + 40, 6); c.fillRect(-40, TOP - 4, W + 40, 8);
      text('휴게실', 26, 34, 34); const rest = g.crew('rest'); text(`${rest.length}마리 쉬는 중`, 150, 36, 26, '#fff6e3');
      for (const b of rest) { let l = land.get(b.id) || 0; if (l > 0) land.set(b.id, l - dt); const p = Math.max(0, l) / .5; Art.bomb(c, b.x, 112 - p * p * 160, 30, b.type, { t, mood:l > 0 ? 'soot' : b.walk ? 'idle' : 'sleep', step:b.walk, flip:b.dir < 0, quiet:b.id % 3 }); }
      if (held.length && m.x < W && m.y > TOP) { const s = g.snap(m.x, wy(m.y)); if (s) { c.beginPath(); c.arc(s[0], sy(s[1]), g.radius, 0, 7); c.lineWidth = 6; c.setLineDash([16, 12]); c.strokeStyle = '#fff6e3'; c.stroke(); c.setLineDash([]); } }
      if (held.length) { held.slice().reverse().forEach((b, k) => { const i = held.length - 1 - k, a = i * 2.4, r = i ? 20 + i * 5 : 0; Art.bomb(c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .6, 32, b.type, { t:t + i, mood:'held', rot:Math.sin(t * 8 + i) * .12 }); }); UI.bubble(L.TYPES[held[0].type].say, m.x, m.y - 86); }
      else if (m.x < W && m.y < TOP) { const b = near(m.x, m.y, ['rest'], 55)[0]; if (b) UI.bubble(`${L.TYPES[b.type].name}: ${L.TYPES[b.type].b}`, b.x, 224); }
      for (const s of spark) { s.l -= dt; Art.hammer(c, s.x + 60, s.y - 50, -1.1 + Math.max(0, s.l - .15) * 5, .8); } spark = spark.filter(s => s.l > 0);
      if (g.n > 1) text(g.n + '', W / 2, 330, 110 + Math.min(g.n, 30) * 4, '#ffc531', 'center');
      UI.parts(dt);
    },
    // 3D 스타일: 그림은 View가, 글자와 표시만 여기서 그린다
    draw3(dt, t) { const hov = !held.length && m.x < W && near(m.x, m.y, ['placed','sneak'], 62)[0]; let ring = hov ? { x:hov.x, y:sy(hov.y), r:g.spark } : null, sn = null; if (held.length && m.x < W && m.y > TOP) { sn = g.snap(m.x, wy(m.y)); if (sn) ring = { x:sn[0], y:sy(sn[1]), r:g.radius }; }
      View.dig(g, { land, held, m:{ x:at.x, y:at.y }, ring }, dt, t); for (const [k, v] of land) if (v > 0) land.set(k, v - dt);
      for (const s of spark) { s.l -= dt; View.hammer(s.x, s.y, .4, -1.1 + Math.max(0, s.l - .15) * 5); } spark = spark.filter(s => s.l > 0); View.render();
      const r0 = Math.max(0, Math.floor(g.cam / 60)); for (let r = r0; r < Math.min(54, r0 + 16); r++) for (let x = 0; x < 25; x++) { const i = r * 25 + x; if (g.kind[i] !== 'hard' || g.hp[i] <= 0) continue; const y = sy(r * 60 + 32); if (y < TOP + 18 || y > 1066) continue; const [a, b] = View.screen(x * 60 + 30, y, .15); text(L.B.GATE[r / 18 | 0] + '+', a, b, 22, '#fff', 'center'); }
      for (const l of [18, 36]) { const y = sy(l * 60 + 30); if (y > TOP + 20 && y < 1060) text(L.B.LAYERS[l / 18], ...View.screen(60, y, .2), 33); }
      for (const b of g.crew('placed')) { const p = b.t / g.patience(b), [x, y] = View.screen(b.x, sy(b.y) - 46, .1); if (b.brave) text('♥', x, y, 22, '#ff8fb0', 'center'); else { c.fillStyle = '#000'; c.fillRect(x - 21, y - 6, 42, 12); c.fillStyle = p > .7 ? '#ff5a4c' : '#fff'; c.fillRect(x - 18, y - 3, 36 * (1 - p), 6); } }
      if (g.up.boss && g.flag && sy(g.flag.y) > TOP) text('▼', ...View.screen(g.flag.x, sy(g.flag.y) - 60, .1), 33, View.S.ui[4], 'center');
      text('휴게실', 26, 34, 33); text(`${g.crew('rest').length}마리 쉬는 중`, 150, 36, 22);
      if (held.length) UI.bubble(L.TYPES[held[0].type].say, UI.m.x, UI.m.y - 96); else if (m.x < W && m.y < TOP && m.y > 0) { const b = near(m.x, m.y, ['rest'], 55)[0]; if (b) UI.bubble(`${L.TYPES[b.type].name}: ${L.TYPES[b.type].b}`, UI.m.x, 232); }
      if (g.n > 1) text(g.n + '', W / 2, 330, 110 + Math.min(g.n, 30) * 4, '#ffc531', 'center'); UI.parts(dt); },
    end(dt, t) { UI.flat.begin(); c.fillStyle = '#33477a'; c.fillRect(-40, -40, 2000, 1160); c.fillStyle = '#24335c'; for (let i = 0; i < 8; i++) { c.beginPath(); c.roundRect(60 + i * 240, 90, 150, 200, 75); c.fill(); } c.fillStyle = '#ffe28a'; Art.el(c, 1640, 190, 60, 60); c.fill(); c.fillStyle = '#58447a'; c.fillRect(-40, 650, 2000, 500); c.fillStyle = '#46366a'; for (let i = 0; i < 7; i++) c.fillRect(-40, 650 + i * 74, 2000, 6);
      for (let i = 0; i < 9; i++) { const x = 130 + i * 208, y = 850 + (i % 2) * 90; if (i % 2) Art.gnome(c, x, y, 1.35, t); else Art.bomb(c, x, y, 72, ['shy','hot','lazy','grudge','att'][i / 2 | 0], { mood:'sleep', t }); } for (let i = 0; i < 10; i++) Art.bomb(c, 60 + i * 205, 1035, 40, ['lazy','shy','hot'][i % 3], { mood:'sleep', t, quiet:i % 2 }); UI.flat.end(); UI.parts(dt); }
  };
})();
