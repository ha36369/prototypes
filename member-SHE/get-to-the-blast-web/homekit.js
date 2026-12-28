// 집 화면 UI 배치 10종과 그림체, 배치를 고르는 단추. 그림은 homestyles.js, 내용은 homeui.js의 side()
const HK = (() => {
  const $ = i => document.getElementById(i);
  // k, ox, oy: 집을 줄이고 옮기는 값(px). m: 고르는 목록의 작은 그림
  const L = [
    { n:'오른쪽 판', v:[1, 0, 0], m:[[67, 0, 29, 54]] },
    { n:'왼쪽 자재함', v:[1, 545, 0], m:[[1, 1, 26, 52]] },
    { n:'아래 작업줄', v:[.8, 420, 0], m:[[0, 43, 96, 11]] },
    { n:'책상 위 쪽지', v:[.76, 447, 0], m:[[3, 41, 20, 13], [26, 43, 18, 11], [47, 41, 18, 13], [78, 42, 14, 12]] },
    { n:'집 위에 바로', v:[1, 285, 0], m:[[30, 1, 34, 6], [30, 12, 10, 8], [50, 18, 10, 8], [40, 47, 16, 6]] },
    { n:'둥근 알약', v:[.9, 353, 24], m:[[1, 2, 26, 7], [86, 14, 8, 8], [86, 25, 8, 8], [34, 45, 28, 8]] },
    { n:'양옆 나눔', v:[.82, 407, 46], m:[[1, 1, 20, 52], [75, 10, 20, 43]] },
    { n:'펼친 공책', v:[.74, 0, 118], m:[[50, 5, 22, 44], [73, 5, 22, 44]] },
    { n:'식구 게시판', v:[.95, 629, 27], m:[[1, 1, 31, 18], [1, 21, 31, 14], [1, 37, 31, 16]] },
    { n:'휴대폰', v:[1, 25, 0], m:[[72, 3, 20, 48]] }];
  let id = 1, K = null, mode = ''; try { id = Math.max(1, Math.min(10, +localStorage.getItem('gtb.homehud') || 1)); } catch {}
  const st = () => $('stage'), apply = () => { st().dataset.hh = id; $('hartn').textContent = HZ.id; $('hcamn').textContent = HZ.view; $('hcam').dataset.tip = `집 카메라 시점 (C). 지금은 ${HZ.view}. ${HZ.VIEWS[HZ.view - 1].n}`; $('hlayn').textContent = id; $('hart').dataset.tip = `집 그림체 (V). 지금은 ${HZ.id}. ${HZ.now.n}`; $('hlay').dataset.tip = `집 화면 배치 (U). 지금은 ${id}. ${L[id - 1].n}`; $('hskl').querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === (mode === 'art' ? HZ.id : mode === 'cam' ? HZ.view : id))); };
  const of = k => k === 'art' ? HZ.S : k === 'cam' ? HZ.VIEWS : L;
  function set(kind, n, quiet) { const T = of(kind).length; n = (n + T - 1) % T + 1; if (kind === 'art' || kind === 'cam') { if (kind === 'art') HZ.id = n; else HZ.view = n; K.art(kind === 'cam'); } else { id = n; try { localStorage.setItem('gtb.homehud', n); } catch {} } apply(); K.lay(); if (!quiet) UI.toast(`${n}. ${of(kind)[n - 1].n}`, '', 1100); }
  function list(kind) { const p = $('hskl'); if (!kind || mode === kind && !p.hidden) { p.hidden = true; mode = ''; } else { mode = kind; const art = kind === 'art', cam = kind === 'cam'; p.innerHTML = `<h3>${art ? '집 그림체' : cam ? '집 카메라 시점' : '집 화면 배치'}</h3><div>${of(kind).map((q, i) => `<button class="quiet" data-k="${i + 1}">${art ? `<svg viewBox="0 0 96 54" aria-hidden="true"><rect width="96" height="54" fill="${q.sw[0]}"/><path d="M14 22L48 6l34 16z" fill="${q.sw[1]}"/><path d="M20 22h56v26H20z" fill="${q.sw[2]}"/><path d="M26 26h12v9H26zM42 26h12v9H42zM58 26h12v9H58z" fill="${q.sw[3]}"/></svg>` : cam ? `<svg viewBox="0 0 96 54" aria-hidden="true"><rect width="96" height="54" fill="#6b7088"/><g fill="#ffffff">${q.m}</g></svg>` : `<svg viewBox="0 0 96 54" aria-hidden="true"><rect width="96" height="54" fill="#6b7088"/><path d="M30 20l18-10 18 10v22H30z" fill="#efd6a4"/>${q.m.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#17603f" stroke="#ffffff"/>`).join('')}</svg>`}<span>${i + 1}. ${q.n}</span></button>`).join('')}</div>`; p.hidden = false; } $('hart').setAttribute('aria-expanded', mode === 'art'); $('hcam').setAttribute('aria-expanded', mode === 'cam'); $('hlay').setAttribute('aria-expanded', mode === 'lay'); apply(); }
  function start(k) { K = k; $('hart').insertAdjacentHTML('afterbegin', IC.svg('paint')); $('hlay').insertAdjacentHTML('afterbegin', IC.svg('panes')); $('hcam').insertAdjacentHTML('afterbegin', IC.svg('camera')); $('hcam').onclick = () => { UI.snd('pop'); list('cam'); $('hcam').blur(); }; $('hart').onclick = () => { UI.snd('pop'); list('art'); $('hart').blur(); }; $('hlay').onclick = () => { UI.snd('pop'); list('lay'); $('hlay').blur(); };
    $('hskl').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { UI.snd('pop'); set(mode, +b.dataset.k, true); b.blur(); } };
    addEventListener('keydown', e => { if (!K.on() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const d = e.shiftKey ? -1 : 1; if (e.code === 'KeyV') { UI.snd('pop'); set('art', HZ.id + d); } if (e.code === 'KeyC') { UI.snd('pop'); set('cam', HZ.view + d); } if (e.code === 'KeyU') { UI.snd('pop'); set('lay', id + d); } if (e.code === 'Escape' && mode) list(0); }); apply(); }
  return { L, start, apply, list, get id() { return id; }, get view() { const [k, ox, oy] = L[id - 1].v; return { k, ox, oy }; } };
})();
