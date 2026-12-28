// 납작 섬의 색감. 판, 옆면, 금 간 바다의 모양은 그대로 두고 색만 다른 그림체에서 가져온다. artpix.js 다음, wideart.js 앞에 읽는다
// 바꾸기 쉬운 값: MAP(그림체마다 바다, 금, 물가, 바닥을 무엇으로 할지)
{ const { mix } = AK, IDS = Object.keys(AK.FLAT), keep = Object.fromEntries(IDS.map(id => [id, [{ ...AK.FLAT[id] }, { ...AK.PAL.flat[id] }]]));
  const dk = (c, k) => mix(c, '#120c24', k), lt = (c, k) => mix(c, '#ffffff', k), src = (t, id) => t === 'base' ? TA.PAL[id] : AK.PAL[t][id];
  // sea 바다, crack 금, rim 물가, land 바닥, spot 바닥 얼룩, low 옆면이 내려가며 닿는 색
  const MAP = {
    base: p => ({ sea:p.void, crack:p.void3, rim:dk(p.void, .35), land:p.road, spot:mix(p.road, p.ink, .16), low:dk(p.front[1], .62) }),
    den:  p => ({ sea:'#0a0712', crack:'#2a1450', rim:p.void3, land:p.road, spot:p.road2, low:'#1c0a3c' }),
    pond: p => ({ sea:p.void, crack:p.void2, rim:p.void3, land:p.road, spot:mix(p.road, p.road2, .55), low:p.ink }),
    realm:p => ({ sea:p.void, crack:mix(p.void, p.void3, .6), rim:p.void2, land:p.road, spot:mix(p.road, '#6a8ab8', .22), low:mix(p.ink, p.roof[1], .3) }),
    page: p => ({ sea:p.void, crack:p.void2, rim:p.void3, land:p.road, spot:mix(p.road, p.void3, .3), low:p.ink }),
    stone:(p, id) => { const q = AK.STONE[id]; return { sea:'#23234a', crack:'#383870', rim:mix(q.g[1], '#23234a', .35), land:q.g[1], spot:q.g[0], low:dk(q.w[3], .6) }; } };
  const TONES = { own:'제 색', base:'기본', den:'보라 지하', pond:'물웅덩이', realm:'초록 왕국', page:'종이 공책', stone:'등불 유적' }; let tone = 'own';
  const paint = () => { for (const id of IDS) { const [F0, P0] = keep[id], F = AK.FLAT[id], P = AK.PAL.flat[id]; delete F.sides; Object.assign(F, F0); Object.assign(P, P0); if (tone === 'own') continue; const p = src(tone, id), m = MAP[tone](p, id), roof = p.roof.slice(), sides = p.front.map((c, i) => tone === 'realm' ? mix(c, p.roof[i], .3) : c);
      Object.assign(F, { sea:m.sea, crack:m.crack, rim:m.rim, land:m.land, spot:m.spot, slab:roof[0], side:[sides[0], m.low], sides }); Object.assign(P, { ink:m.low, void:m.sea, void2:m.crack, void3:m.rim, roof, front:sides, a:sides, b:sides, win:m.low, rub:[roof[0], sides[0], roof[2], m.low], ui:[mix(m.low, '#0c0a1c', .35), '#f6f0dc', mix(mix(sides[0], m.low, .3), '#f4ecd0', .45), '#ff6a5c', '#f8c43c', mix(m.low, sides[1], .16)] }); } };
  Object.defineProperty(AK, 'tone', { get:() => tone, set(v) { tone = TONES[v] ? v : 'own'; paint(); } }); AK.TONES = TONES;
  AK.toneChip = t => { const was = tone; AK.tone = t; const c = AK.chip('flat'); AK.tone = was; return c; };
}
