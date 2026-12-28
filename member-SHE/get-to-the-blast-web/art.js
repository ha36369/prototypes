// 폭탄, 노움, 건물 그림. 모두 코드로 그린다. 나중에 아티스트의 스프라이트로 바꾸면 되는 자리다.
const Art = (() => {
  const INK = '#1d1b33', B0 = '#3d3f68';
  let BODY = B0, LITE = '#5f63a0', DARK = '#2a2b4c';
  const mix = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, parseInt(h.substr(i, 2), 16) * k | 0)).toString(16).padStart(2, '0')).join('');
  function tone(h) { BODY = h || B0; LITE = h ? mix(h, 1.6) : '#5f63a0'; DARK = h ? mix(h, .68) : '#2a2b4c'; }
  const el = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); };
  const paint = (c, f, w = 5) => { c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
  // mood: sleep, idle, held, scared, lit, soot
  function bomb(c, x, y, r, type, o = {}) {
    const m = o.mood || 'idle', t = o.t || 0, k = r / 50; c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k * (o.flip ? -1 : 1), k); c.lineJoin = c.lineCap = 'round';
    const br = m === 'sleep' ? Math.sin(t * 2.2 + x) * .03 : 0; c.translate(0, 46); c.scale((o.sx || 1) * (1 + br), (o.sy || 1) * (1 - br)); c.translate(0, -46);
    const sh = m === 'lit' ? Math.sin(t * 60) * 3 : m === 'scared' || (m === 'held' && type === 'shy') ? Math.sin(t * 45) * 2 : 0; c.translate(sh, 0);
    const wig = m === 'held' ? Math.sin(t * 16) * 10 : o.step ? Math.sin(t * 14) * 7 : 0;
    for (const s of [-1, 1]) { el(c, s * 20, 44 + s * wig * (m === 'held' ? 1 : .4), 14, 9); paint(c, '#ef7d3a'); }
    if (m === 'held' || m === 'lit') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 42, 0); c.quadraticCurveTo(s * 62, -10, s * 58, -34 - wig * s); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = LITE; c.stroke(); }
    // 심지
    if (type !== 'lazy' && type !== 'shy') { c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(4, -70, 22, -68); c.lineWidth = 13; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#f3e3bd'; c.stroke(); }
    el(c, 0, 0, 48, 46); c.save(); c.fillStyle = m === 'soot' ? '#25243a' : BODY; c.fill(); c.clip();
    el(c, 8, 30, 58, 34); c.fillStyle = m === 'soot' ? '#191829' : DARK; c.fill(); el(c, -20, -24, 15, 9, -.6); c.fillStyle = m === 'soot' ? '#4a4860' : LITE; c.fill(); c.restore();
    el(c, 0, 0, 48, 46); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    hat(c, type, t, m);
    if (type !== 'walk') hat2(c, type, t, m); else if (m === 'soot') hat2(c, 'walk', t, m);
    face(c, type, m, t); if (type === 'walk' && m !== 'soot') hat2(c, type, t, m);
    if (o.quirk) { c.save(); c.translate(36, 24); el(c, 0, 0, 17, 17); paint(c, '#ffc531', 4); c.fillStyle = INK; c.font = '24px Jua'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (o.flip) c.scale(-1, 1); c.fillText({ again:'2', reach:'↔', pull:'♥', big:'+', split:'Y', hug:'♥', stay:'∞' }[o.quirk], 0, 1); c.restore(); }
    if (m === 'lit') { const a = t * 20; c.translate(type === 'lazy' || type === 'shy' ? 0 : 24, type === 'lazy' || type === 'shy' ? -62 : -70); star(c, 0, 0, 24 + Math.sin(a) * 6, 10, 7, a); paint(c, '#ffc531', 4); star(c, 0, 0, 11, 5, 6, -a); c.fillStyle = '#fff'; c.fill(); }
    c.restore();
    if (m === 'sleep' && !o.quiet) { const p = (t * .5 + x * .013) % 1; c.save(); c.globalAlpha = 1 - p; c.fillStyle = INK; c.font = `${r * (.35 + p * .3)}px Jua`; c.fillText('z', x + r * (.7 + p * .3), y - r * (.7 + p * .9)); c.restore(); }
  }
  function star(c, x, y, R, r, n, a = 0) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r : R, w = a + i * Math.PI / n; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }
  function hat(c, type, t, m) {
    if (type === 'hot') { const f = Math.sin(t * 12) * 4; c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(-46, -62, -26 + f, -76); c.quadraticCurveTo(-18, -60, -10, -58); c.quadraticCurveTo(-10, -84, 6 - f, -98); c.quadraticCurveTo(12, -72, 18, -62); c.quadraticCurveTo(30, -66, 32 + f, -82); c.quadraticCurveTo(46, -52, 34, -30); c.quadraticCurveTo(0, -50, -34, -30); paint(c, '#ef3e36'); c.beginPath(); c.moveTo(-18, -40); c.quadraticCurveTo(-18, -56, -2, -70); c.quadraticCurveTo(6, -54, 16, -42); c.quadraticCurveTo(0, -48, -18, -40); c.fillStyle = '#ffc531'; c.fill(); }
    if (type === 'att') { star(c, 24, -70, 26, 12, 5, -1.57 + Math.sin(t * 3) * .25); paint(c, '#ffc531'); }
    if (type === 'shy') { c.beginPath(); c.moveTo(-54, -14); c.quadraticCurveTo(-50, -72, 0, -72); c.quadraticCurveTo(50, -72, 54, -14); c.quadraticCurveTo(0, -30, -54, -14); paint(c, '#4db6e8'); c.beginPath(); c.moveTo(-12, -70); c.lineTo(-10, -26); c.lineTo(10, -26); c.lineTo(12, -70); c.closePath(); paint(c, '#d9f1ff', 4); }
    if (type === 'lazy') { c.beginPath(); c.moveTo(-42, -24); c.quadraticCurveTo(-24, -84, 22, -82); c.quadraticCurveTo(58, -78, 62, -40); c.quadraticCurveTo(40, -58, 38, -26); c.quadraticCurveTo(0, -46, -42, -24); paint(c, '#a46be0'); c.beginPath(); c.moveTo(-45, -20); c.quadraticCurveTo(0, -46, 43, -22); c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff6e3'; c.stroke(); el(c, 63, -36, 12, 12); paint(c, '#fff6e3'); }
    if (type === 'grudge') { c.beginPath(); c.moveTo(-47, -14); c.quadraticCurveTo(0, -36, 47, -14); c.lineTo(45, -29); c.quadraticCurveTo(0, -52, -45, -29); c.closePath(); paint(c, '#35b37a'); poly(c, [[45,-22],[72,-38],[66,-20],[76,-6]]); paint(c, '#35b37a'); }
  }
  function hat2(c, type, t, m) {
    if (type === 'ball') { for (let i = 0; i < 3; i++) { el(c, 0, -52 - i * 11, 24 - i * 3, 7); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ff8fb0'; c.stroke(); } el(c, 0, -90, 13, 13); paint(c, '#ff8fb0'); }
    if (type === 'walk') { c.beginPath(); c.moveTo(-50, -18); c.quadraticCurveTo(0, -30, 50, -18); c.lineTo(46, 10); c.quadraticCurveTo(24, 16, 0, 4); c.quadraticCurveTo(-24, 16, -46, 10); c.closePath(); paint(c, '#5ad0c0'); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 23, -8, 8, .3, 2.84); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); } }
    if (type === 'talk') { poly(c, [[-10,-58],[34,-88],[40,-36],[-6,-42]]); paint(c, '#ff7a2c'); el(c, 38, -62, 9, 27, .1); paint(c, '#ffe0b0'); }
  }
  function face(c, type, m, t) {
    if (type === 'walk' && m !== 'soot') { el(c, 0, 26, 5, m === 'lit' ? 9 : 5); c.fillStyle = m === 'lit' ? '#ef3e36' : '#fff6e3'; c.fill(); return; }
    const line = (w = 5, s = '#fff6e3') => { c.lineWidth = w; c.strokeStyle = s; c.stroke(); };
    if (m === 'sleep' || (type === 'lazy' && m !== 'lit' && m !== 'soot')) { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 17, -2, 9, .3, 2.84); line(); } el(c, 0, 18, 5, m === 'sleep' ? 6 + Math.sin(t * 2.2) * 2 : 4); c.fillStyle = '#fff6e3'; c.fill(); return; }
    const big = m === 'lit' || m === 'scared' ? 1.25 : 1, lx = type === 'grudge' ? 5 : 0;
    for (const s of [-1, 1]) { el(c, s * 17, -3, 12 * big, 14 * big); c.fillStyle = '#fff'; c.fill(); el(c, s * 17 + lx, m === 'lit' ? -3 : 0, m === 'lit' ? 4 : 6.5, m === 'lit' ? 4 : 7.5); c.fillStyle = INK; c.fill(); }
    if (type === 'hot' || type === 'grudge') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -12); c.lineTo(s * 32, -22); c.lineWidth = 12; c.strokeStyle = m === 'soot' ? '#25243a' : BODY; c.stroke(); c.beginPath(); c.moveTo(s * 6, -9); c.lineTo(s * 30, -18); line(5, INK); }
    if (type === 'att') for (const s of [-1, 1]) { el(c, s * 33, 13, 7, 4); c.fillStyle = '#ff7f9a'; c.fill(); }
    c.beginPath();
    if (m === 'lit' || m === 'scared') { el(c, 0, 22, 8, 10); c.fillStyle = '#ef3e36'; c.fill(); }
    else if (m === 'soot') { c.arc(0, 12, 12, .2, 2.94); line(); }
    else if (type === 'att' || type === 'talk' || type === 'ball') { c.arc(0, 11, 13, 0, 3.14); c.closePath(); c.fillStyle = '#fff'; c.fill(); }
    else if (type === 'shy') { c.moveTo(-10, 20); c.quadraticCurveTo(-5, 14, 0, 20); c.quadraticCurveTo(5, 26, 10, 20); line(); el(c, 42, -4, 5, 8); c.fillStyle = '#9adfff'; c.fill(); }
    else { c.moveTo(-9, 22); c.lineTo(10, type === 'grudge' ? 18 : 22); line(); }
  }
  function gnome(c, x, y, k, t) { c.save(); c.translate(x, y); c.scale(k, k * (1 + Math.sin(t * 2 + x) * .02)); c.lineJoin = 'round'; el(c, 0, 26, 44, 30); paint(c, '#1f9e9a'); el(c, 0, -14, 32, 28); paint(c, '#ffd2ab'); c.beginPath(); c.moveTo(-32, -10); c.quadraticCurveTo(-30, 40, 0, 44); c.quadraticCurveTo(30, 40, 32, -10); c.quadraticCurveTo(0, 14, -32, -10); paint(c, '#fff6e3'); c.beginPath(); c.moveTo(-40, -24); c.quadraticCurveTo(-10, -92, 46, -92); c.quadraticCurveTo(28, -60, 40, -24); c.quadraticCurveTo(0, -42, -40, -24); paint(c, '#ef3e36'); el(c, 0, -2, 9, 7); paint(c, '#ff9d86', 4); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 15, -17, 6, .3, 2.84); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); } c.restore(); }
  function hammer(c, x, y, a, k = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.lineJoin = 'round'; c.beginPath(); c.roundRect(-8, -6, 16, 118, 6); paint(c, '#d99a55'); c.beginPath(); c.roundRect(-52, -44, 104, 50, 14); paint(c, '#ef3e36'); c.fillStyle = '#ff8a7a'; c.fillRect(-38, -36, 70, 9); for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 52 - 8, -50, 16, 62, 6); paint(c, '#ffc531'); } c.restore(); }
  const COL = [['#f27d62','#c9553f'],['#fff0cf','#d9bf8e'],['#58c0b6','#2f8f89'],['#f6a13c','#c97620']];
  function house(c, x, y, w, h, i, floors, shake = 0) { const [a, b] = COL[i % 4], d = 20; c.save(); c.translate(x + shake, y); c.lineJoin = 'round';
    poly(c, [[w / 2, 0],[w / 2 + d, -d],[w / 2 + d, -h - d],[w / 2, -h]]); paint(c, b); poly(c, [[-w / 2, -h],[-w / 2 + d, -h - d],[w / 2 + d, -h - d],[w / 2, -h]]); paint(c, '#fff6e3'); c.beginPath(); c.rect(-w / 2, -h, w, h); paint(c, a);
    c.fillStyle = b; for (let f = 0; f < floors; f++) for (const s of [-1, 1]) c.fillRect(s * (w / 2 - 17) - 7, -8 - (f + 1) * (h - 16) / floors + 5, 14, Math.max(4, (h - 16) / floors - 5)); c.restore(); }
  return { INK, tone, bomb, gnome, hammer, house, star, paint, poly, el };
})();
