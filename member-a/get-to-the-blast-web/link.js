// 연계 선택지 버전. 낮은 블록 규칙(wide.js) 위에 다리 셋, 마무리 셋, 세 자리 규칙을 얹는다
// 받는 상태와 내는 상태가 이어지면 길이 된다: 재료 → 다리 → 불씨 → 마무리
const N = { DEBT:[1600, 3000, 4500], S:['잠', '부딪힘', '놀람'], RULE:{ next:.6, yell:6, cry:4.6, faint:5, call:20, sleep:12, touch:2.2, wait:8, out:8, carry:{ bowl:[1, 7], chief:[0, 0] }, step:{ 불씨:1, 다리:2, 마무리:3 }, offer:3, pick:1, max:20, level:[0, 1, 1, 2, 2, 3], up:{ pow:1, rad:.5 } } };
N.LINK = { lazy:[0,'잠','재료'], dash:[0,'부딪힘','재료'], ball:[0,'부딪힘','재료'], spin:[0,'부딪힘','재료'], crowd:[0,'놀람','재료'], hop:[0,'놀람','재료'], rocket:[0,'놀람','재료'],
  walk:['잠','부딪힘','다리'], grudge:['부딪힘','놀람','다리'], faint:['놀람','잠','다리'], talk:['잠','쾅','불씨'], hot:['부딪힘','쾅','불씨'], shy:['놀람','쾅','불씨'],
  alarm:['잠','모두','마무리'], bowl:['부딪힘','모두','마무리'], chief:['놀람','모두','마무리'], att:[0,0,'어디에나'] };
N.KINDS = Object.keys(N.LINK); N.ROLE = ['재료', '다리', '불씨', '마무리'];
Object.assign(T.BOMB, { faint:{ name:'기절이', spd:4.6, fuse:8, rad:2, pow:3 }, alarm:{ name:'알람이', spd:0, fuse:3.2, rad:1.4, pow:2 }, bowl:{ name:'볼링이', spd:12, fuse:9, rad:1.7, pow:3 }, chief:{ name:'대피반장', spd:0, fuse:5, rad:1.7, pow:3 } });
Object.assign(T.SAY, { faint:'어… 별이 보여요…', alarm:'다들 일어나세요! 퇴근입니다!', bowl:'비켜요, 저 못 멈춰요!', chief:'이쪽입니다! 줄 서세요!' });
Object.assign(W.BOMB, { faint:{}, alarm:{}, bowl:{ n:1 }, chief:{} });
// 대사는 도감에만 나온다
N.SAY = { lazy:'5분만 더…', walk:'음냐… 이불 저리 가…', talk:'자? 자는 거야? 진짜 자?', alarm:'다들 일어나세요! 퇴근입니다!', dash:'저기까지만! 아니, 저기까지만!', ball:'벽이 먼저 쳤어요.', spin:'야근도 돌고 도는 거죠.', hot:'한 번만 더 부딪혀 봐, 진짜.', grudge:'방금 누가 쿵쿵거렸어?!', bowl:'비켜요, 저 못 멈춰요!', crowd:'꺄아아! 뛰어!', hop:'층간 소음 아니고 업무예요.', rocket:'멈추는 법은 안 배웠는데요!', shy:'바, 방금 무슨 소리예요…?', faint:'깜짝이야… 어, 별이 보여…', chief:'비상! 이쪽입니다! 줄 서세요!', att:'다들 저 보고 있죠?' };
// 도감의 불합격 사유와, 도시를 마칠 때마다 오는 검사관의 말
N.FAIL = { lazy:'점화 시험 중 취침. 깨우자 연차를 신청함.', walk:'출석은 했으나 본인은 기억하지 못함.', talk:'시험 시간의 9할을 대화에 사용함.', alarm:'시각은 정확함. 다만 새벽 4시였음.', dash:'시험장 벽 세 곳 파손. 본인은 직진했다고 진술.', ball:'검사대에 올려놓을 수 없음.', spin:'어느 쪽이 앞인지 확인하지 못함.', hot:'시험 시작 전에 시험을 끝냄.', grudge:'검사관에게 고함. 사과문을 요구하자 한 번 더 고함.', bowl:'시험장 볼링 대회 우승. 볼링 대회는 없었음.', crowd:'수량 오류. 한 개를 넣었는데 네 개가 나옴.', hop:'아래층 민원 14건.', rocket:'정지 항목 0점. 현재 위치 확인 중.', shy:'검사관이 이름을 부르자 상자로 돌아감.', faint:'불합격 통보서를 읽다 기절.', chief:'시험장 전원을 대피시킴. 불은 나지 않았음.', att:'시험 중 카메라만 봄.' };
N.VISIT = ['반품비는 받았습니다. 그래도 불합격품은 불합격품입니다.', '이 도시도 멀쩡한데… 왜 불합격이지?', '기준표를 다시 봐야겠군요.'];
/* 카드에 쓰는 능력. 숫자는 아래 규칙과 같아야 한다. 다른 폭탄의 이름이나 짝은 쓰지 않는다 */
N.ABIL = { lazy:'*12*초 동안 잔다. 자는 동안에는 폭발에 안 깬다', dash:'벽에 *3*번 박는다. 박을 때마다 [부딪힘] *1*, 화력 *+1*', ball:'*4*번 튕긴다. 튕길 때마다 [부딪힘] *1*, 화력 *+1*', spin:'건물 둘레를 *1*층씩 깎으며 돈다. 모서리마다 [부딪힘] *1*', crowd:'*4*개로 갈라져 달린다. [놀람] *3*', hop:'*3*번 뛴다. 찍을 때마다 [놀람] *2*', rocket:'*9*칸을 뚫고 난다. 건물 하나마다 [놀람] *2*, [부딪힘] *1*',
  walk:'[잠]든 폭탄을 걷어찬다. 찰 때마다 [부딪힘] *3*', grudge:'*6*칸 안에서 쿵 부딪힐 때마다 고함친다. [놀람] *2*, 최대 *4*번', faint:'*5*칸 안에서 [놀람] 상태가 된 폭탄을 모두 재운다', talk:'*7*칸 안의 폭탄을 모두 터뜨린다. [잠]든 폭탄은 화력 *+3*', hot:'쌓인 [부딪힘] *2*마다 화력 *+1*, *5*마다 범위 *+1*', shy:'쌓인 [놀람] *2*마다 화력 *+1*, *5*마다 범위 *+1*',
  alarm:'*3*초 뒤 [잠]든 폭탄을 전부 터뜨린다. 화력 *+3*', bowl:'가까운 폭탄을 차례로 쓸어 담아 함께 터진다. 담은 폭탄은 화력 *+7*', chief:'깨어 있는 폭탄을 전부 불러 함께 터진다. 쌓인 [놀람] *3*마다 모두 화력 *+1*', att:'가장 높은 건물로 간다. *3*칸 안의 폭탄 하나마다 화력 *+1*' };
// 카드에 늘 보이는 짧은 능력. {이름}은 아이콘이다. 온전한 문장은 N.ABIL
N.SHORT = { lazy:'{sleep}*12*초', dash:'벽 *3*번 {bump}*1* {power}*+1*', ball:'튕김 *4*번 {bump}*1* {power}*+1*', spin:'한 바퀴 갈기 {bump}*1*', crowd:'*4*갈래 {scare}*3*', hop:'점프 *3*번 {scare}*2*', rocket:'관통 *9*칸 {scare}*2* {bump}*1*', walk:'{sleep}걷어차기 {bump}*3*', grudge:'쿵 소리에 고함 {scare}*2*', faint:'{scare}폭탄 재우기 {sleep}', talk:'*7*칸 점화 {sleep}{power}*+3*', hot:'{bump}*2*마다 {power}*+1*', shy:'{scare}*2*마다 {power}*+1*', alarm:'{sleep}모두 점화 {power}*+3*', bowl:'쓸어 담기 {power}*+7*', chief:'모두 불러 {scare}*3*마다 {power}*+1*', att:'곁의 폭탄마다 {power}*+1*' };
N.ORDER1 = { nap:'{sleep}깨면 {range}*+1*', night:'{sleep}폭탄 *+2*', bumper:'{bump}*×2*', wall:'벽마다 {coin}*10*', drill:'{scare}{chain}*+1*', noise:'{scare}*×2*', lean:'{deck}*8* 이하 {chain}*+1*', powder:'{powder}{bomb}*+1*' };
N.RAD = { lazy:4, crowd:2, mini:2, talk:2, alarm:2 }; N.POW = { ball:2, crowd:2, talk:2, alarm:2, lazy:5, walk:4, grudge:4, hot:4, shy:4 };
N.rad = b => (N.RAD[b.type] || 3) + (b.up?.rad || 0) * N.RULE.up.rad; N.pow = b => (N.POW[b.type] || (b.type === 'mini' ? 2 : 3)) + (b.up?.pow || 0) * N.RULE.up.pow;
// 쌓인 수치로 커지는 폭탄: [무엇, 몇마다 1]
N.GAIN = { hot:['crash', 2], shy:['scare', 2], chief:['scare', 3] };
// 소리의 크기와, 폭탄 하나가 한 구역에서 혼자 만드는 양
N.LOUD = { crowd:3, hop:2, rocket:2, grudge:2 }; N.GIVE = { lazy:[1, 0, 0], dash:[0, 3, 0], ball:[0, 4, 0], spin:[0, 4, 0], crowd:[0, 0, 3], hop:[0, 0, 6], rocket:[0, 1, 2] };
// 시작 덱은 한쪽으로 기울어 있다. 첫 선택부터 이어질 것이 생긴다
N.STARTS = [['lazy', 'lazy', 'dash'], ['dash', 'ball', 'crowd'], ['crowd', 'hop', 'lazy']];
N.BOMB = { grudge:{ n:0 } };
N.end = k => N.LINK[k]?.[2] === '마무리';
{ const D4 = [[1,0],[0,1],[-1,0],[0,-1]], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), rank = b => ['재료','다리','불씨','마무리'].indexOf(N.LINK[b.type]?.[2]) * 1;
N.Site = class extends W.Site {
  // 마무리는 늘 뽑히고 맨 끝에 나온다
  constructor(o) { super(o); for (const b of this.rest.filter(b => N.end(b.type))) { const i = this.deck.findLastIndex(q => !N.end(q.type)); if (i < 0) break; const out = this.deck[i]; this.deck[i] = b; this.rest[this.rest.indexOf(b)] = out; } this.line(); }
  line() { this.deck = this.deck.map((b, i) => [Math.max(0, rank(b)), i, b]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(q => q[2]); }
  temp(n, t) { super.temp(n, t); this.line(); }
  get can() { return !this.over && this.deck.length > 0 && this.cool <= 0 && (this.out < N.RULE.out || N.end(this.deck[0].type)); }
  asleep(b) { return b.st === 'walk' && (b.nap || b.type === 'lazy' || b.type === 'walk'); }
  make(c, x, y) { const b = super.make(c, x, y), t = c.type, u = (c.up?.fuse || 0) * 2; if (t === 'grudge') { b.n = b.n0 = 0; b.fuse = b.max = 9 + u; } if (t === 'walk') b.fuse = b.max = 10 + u; if (t === 'lazy') b.fuse = b.max = N.RULE.sleep; b.rad = N.rad(c) + (this.first ? W.FIRST.rad : 0) + (this.city.rad || 0); b.pow = b.base = N.pow(c); b.gr = 0; this.feed(b); return b; }
  stack(w) { return Math.min(N.RULE.max, this.tally?.[w] | 0); }
  // 쌓인 수치만큼 화력을 올린다
  feed(b) { const g = N.GAIN[b.type]; if (!g) return; if (g[1] === 2) { const w = this.stack(g[0]) / 5 | 0; b.rad += w - (b.wide || 0); b.wide = w; } const v = this.stack(g[0]) / g[1] | 0, up = v - (b.gr || 0); if (up <= 0) return; b.gr = v; b.pow += up; b.why = [g[0] === 'crash' ? '부딪힘' : '놀람', this.stack(g[0])]; if (b.st) this.ev.push({ k:'grow', b }); }
  add(w, n) { this.tally[w] += n * (this.has(w === 'scare' ? 'noise' : 'bumper') ? 2 : 1) * (w === 'scare' ? this.city.echo || 1 : this.city.soft || 1); for (const b of this.bombs) if (b.st === 'walk') this.feed(b); }
  /* 상태를 넘긴다. 폭탄 하나는 한 구역에서 한 번만 재워지고 한 번만 차인다 */
  emit(e) { this.ev.push(e); if (e.k === 'scare') this.flee(e.b); if (!this.tally) return; if (this.mute) return; if (e.k === 'bump' && this.has('wall')) this.cash += T.RULE.wall;
    this.add(e.k === 'scare' ? 'scare' : 'crash', e.n || (e.k === 'crash' ? 2 : 1)); if (e.k !== 'scare') this.yell(e.x, e.y);
    if (e.k === 'scare') { const f = this.bombs.find(f => f.type === 'faint' && f.st === 'walk' && f.air <= 0 && far(f, e.b) < N.RULE.faint); if (f) { this.nap(e.b); this.nap(f); } } }
  // 쿵 소리를 들은 뒤끝이가 버럭 소리친다. 깡충이가 땅을 찍는 소리도 쿵이다
  yell(x, y) { for (const g of this.bombs) if (g.type === 'grudge' && g.st === 'walk' && g.air <= 0 && !g.nap && (g.cries || 0) < 4 && this.t - (g.cry ?? -9) > 1.1 && Math.hypot(g.x - x, g.y - y) < N.RULE.yell) { g.cry = this.t; g.cries = (g.cries || 0) + 1; const a = this.sx, b = this.sy; this.ev.push({ k:'cry', b:g, t:['야!!', '누구야!', '조용히 해!'][g.cries % 3], c:'#ff9a4a' }); this.shock(g.x, g.y, N.RULE.cry, undefined, g); this.sx = a; this.sy = b; } }
  shock(x, y, R, t, src) { this.sx = x; this.sy = y; K.Site.prototype.shock.call(this, x, y, R, t, src); const n = N.LOUD[src?.type]; if (this.tally && n) this.add('scare', n); if (src?.type === 'hop') this.yell(x, y); }
  nap(b) { if (b.slept || b.st !== 'walk' || b.air > 0 || b.z > .05 || b.leap || b.call || b.carry || !b.spd || N.end(b.type)) return; b.slept = b.nap = true; b.spd = 0; b.roll = b.to = null; b.mv = false; b.panic = 0; b.pose = 0; b.cx = Math.floor(b.x); b.cy = Math.floor(b.y); b.n0 = 0; b.fuse = b.max = N.RULE.sleep; this.ev.push({ k:'cry', b, t:'기절…', c:'#c9a8ff' }); }
  kick(b, o) { o.kicked = true; if (this.tight) this.lv = this.H(o.cx, o.cy); const x = o.x - b.x, y = o.y - b.y, d = D4.filter(d => this.open(o.cx + d[0], o.cy + d[1])).sort((p, q) => q[0] * x + q[1] * y - p[0] * x - p[1] * y)[0]; b.bump = o.bump = .8; if (d) o.roll = d; this.emit({ k:'crash', n:3, p:b, q:o, x:(b.x + o.x) / 2, y:(b.y + o.y) / 2 }); this.ev.push({ k:'roll', b:o }); }
  walk(b, dt) { const go = b.air <= 0; this.stand(b); if (b.nap || b.carry || b.call) this.mine(b);
    if (b.carry) { const c = b.carry; if (c.st !== 'walk') { b.carry = null; return true; } b.bump = 9; const a = b.slot * 2.4; b.x = c.x + Math.cos(a) * .55; b.y = c.y + Math.sin(a) * .55; b.cx = c.cx; b.cy = c.cy; b.mv = true; b.to = null; return false; }
    if (b.nap) { b.panic = 0; b.bump -= dt; if ((b.fuse -= dt) <= 0) return true; if (b.roll) { const [i, j] = b.roll, s = 7 * dt; if (this.open(Math.floor(b.x + i * (s + .3)), Math.floor(b.y + j * (s + .3)))) { b.x += i * s; b.y += j * s; b.cx = Math.floor(b.x); b.cy = Math.floor(b.y); } else { const k = this.bat(Math.floor(b.x + i * .8), Math.floor(b.y + j * .8)); if (k >= 0) this.hit(k, 2); this.emit({ k:'bump', x:b.x + i * .5, y:b.y + j * .5 }); b.roll = null; } } return false; }
    if (b.call) { const c = b.call; if (c.st !== 'walk') b.call = null; else if (!b.leap && b.z < .05) { b.bump = Math.max(b.bump, .3); b.panic = .4; if (far(b, c) < 1.5) { b.mv = false; return false; } if (!b.to) { let g = null, m = c.map[b.cy * T.C + b.cx]; if (m < 0) m = 99; for (const [i, j] of D4) { const x = b.cx + i, y = b.cy + j, v = x < 0 || y < 0 || x >= T.C || y >= T.R ? -1 : c.map[y * T.C + x]; if (v >= 0 && v < m) { m = v; g = [x, y]; } } if (!g) { b.call = null; return false; } b.to = g; } const X = b.to[0] + .5 - b.x, Y = b.to[1] + .5 - b.y, d = Math.hypot(X, Y), s = 8.5 * dt; b.mv = true; b.face = Math.sign(X) || b.face; if (d <= s) { b.x += X; b.y += Y; [b.cx, b.cy] = b.to; b.to = null; } else { b.x += X / d * s; b.y += Y / d * s; } return false; } }
    if (go && b.type === 'chief' && !b.map && b.max - b.fuse > .35) this.summon(b);
    if (go && b.hold && !b.roll && !b.to) { if (this.open(b.cx + b.d[0], b.cy + b.d[1]) || b.panic > 0) b.hold = false; else { this.mine(b); b.mv = false; b.bump -= dt; b.fuse -= dt; return b.fuse <= 0; } }
    if (b.wait > 0) { this.mine(b); b.mv = false; b.panic = 0; b.bump -= dt; b.roll = null; return (b.wait -= dt) <= 0 || !this.due(b); }
    const end = super.walk(b, dt); if (end && go && this.due(b)) { b.wait = N.RULE.wait; b.to = null; b.leap = b.z = 0; b.mv = false; b.n0 = 0; b.fuse = b.max = N.RULE.wait; return false; } if (b.type === 'bowl' && go) { b.bump = 9; for (const o of this.others(b)) if (o.st === 'walk' && o.air <= 0 && !o.carry && !o.leap && o.z < .6 && !N.end(o.type) && far(o, b) < N.RULE.touch) { o.carry = b; o.slot = b.load = (b.load || 0) + 1; o.roll = null; o.call = null; this.emit({ k:'crash', p:b, q:o, x:o.x, y:o.y }); } } return end; }
  // 짝이 되는 마무리가 아직 남았으면 재료는 할 일을 마치고 그 자리에서 기다린다
  due(b) { const q = N.LINK[T.who(b)], f = q?.[2] === '재료' && { 부딪힘:'bowl', 놀람:'chief' }[q[1]]; return !!f && (this.deck.some(o => o.type === f) || this.bombs.some(o => o.type === f && o.st === 'walk')); }
  // 막혀도 터지지 않고 서서 기다리는 폭탄들
  next(b) { const y = b.type, ok = this.open(b.cx + b.d[0], b.cy + b.d[1]), go = () => [b.cx + b.d[0], b.cy + b.d[1]]; if (b.roll) return 'here';
    if (y === 'grudge' || y === 'faint') { if (ok) return go(); if (y === 'faint') return 'here'; b.hold = true; return [b.cx, b.cy]; }
    if (y === 'bowl') { if (!b.hunt) { if (ok) return go(); const k = this.bat(...go()); if (k >= 0) this.hit(k, 3); this.emit({ k:'bump', x:b.x + b.d[0] * .5, y:b.y + b.d[1] * .5 }); b.hunt = true; } const g = this.seek(b, this.others(b).filter(o => o.st === 'walk' && o.air <= 0 && !o.carry && !o.leap && !N.end(o.type))); if (!g || g === 'at') return 'end'; b.d = [Math.sign(g[0] - b.cx), Math.sign(g[1] - b.cy)]; return g; }
    if (y === 'walk') { const o = this.others(b).filter(q => q.air <= 0 && !q.kicked && !q.carry && q.type !== 'walk' && this.asleep(q)); if (o.length) { const n = o.find(q => far(q, b) < 1.35); if (n) { this.kick(b, n); return this.roam(b); } const g = this.seek(b, o); if (g && g !== 'at') return g; } return this.roam(b); }
    if (y === 'dash') { const p = b.pow, q = super.next(b); if (b.pow > p) { b.pow = p + 1; b.own = (b.own || 0) + 1; } return q; }
    // 빙글이는 모서리를 돌 때마다 한 번, 네 번까지 부딪힌다
    if (y === 'spin') { if (b.wall == null && b.went) { const d = D4.find(d => this.bat(b.cx + d[0], b.cy + d[1]) >= 0); if (d) b.d = d.slice(); } b.went = true; if (b.steps > 30 || b.cor >= 5) return 'end'; this.mute = true; const q = super.next(b); this.mute = false; if (Array.isArray(q) && b.wall != null) { const d = (q[0] - b.cx) + ',' + (q[1] - b.cy); if (b.ld && b.ld !== d && (b.cor = (b.cor || 0) + 1) <= 4) this.emit({ k:'bump', x:b.x, y:b.y }); b.ld = d; } return q; }
    return super.next(b); }
  fly(b, dt) { const p = b.pow; super.fly(b, dt); b.own = (b.own || 0) + b.pow - p; }
  // 길을 따라 가장 가까운 폭탄 쪽으로 한 칸
  seek(b, o) { const S = this.bfs(b.cx, b.cy, 24); let g = -1, m = 99; for (const q of o) for (const [i, j] of [[0,0], ...D4]) { const x = q.cx + i, y = q.cy + j; if (x < 0 || y < 0 || x >= T.C || y >= T.R) continue; const p = y * T.C + x, v = S.D[p]; if (v >= 0 && v < m) { m = v; g = p; } } const me = b.cy * T.C + b.cx; if (g < 0) return null; if (g === me) return 'at'; while (S.F[g] !== me) g = S.F[g]; return [g % T.C, g / T.C | 0]; }
  // 잠든 폭탄은 옆에서 터져도 안 깬다. 수다쟁이, 알람이, 화약고만 깨운다
  light(b, s, by) { if (this.blasting && by !== 'talk' && (this.asleep(b) || b.wait > 0)) return; if (by === 'talk' && this.asleep(b)) b.why = ['깨어남']; super.light(b, s, by); }
  blast(x, y, z, R, pow, src) { this.blasting = !!src; super.blast(x, y, z, R, pow, src); this.blasting = false; }
  summon(c) { c.map = this.bfs(c.cx, c.cy, N.RULE.call).D; this.ev.push({ k:'cry', b:c, t:'이쪽입니다!', c:'#ffcf5c' }); for (const o of this.others(c)) if (o.st === 'walk' && o.air <= 0 && !o.carry && !N.end(o.type) && !this.asleep(o) && c.map[o.cy * T.C + o.cx] >= 0) { o.call = c; o.roll = null; o.hold = false; this.sx = c.x; this.sy = c.y; this.emit({ k:'scare', b:o }); o.to = null; } }
  // 마무리: 모아 둔 폭탄을 제자리에서 한꺼번에 터뜨린다
  boom(b) { const C = N.RULE.carry[b.type], all = (a, wait) => { a.forEach((o, i) => { this.sx = b.type === 'bowl' ? b.x : null; this.sy = b.y; if (b.type === 'chief' && b.gr) { o.pow += b.gr; o.why = ['놀람', this.stack('scare')]; } if (C) { o.rad += C[0]; o.pow += C[1]; if (C[1]) o.why = ['쓸려 담김']; } this.light(o, wait(o, i), b.type === 'alarm' ? 'talk' : b.type); }); };
    if (b.type === 'att') { const n = this.others(b).filter(o => o.st === 'walk' && o.air <= 0 && far(o, b) <= 3).length; if (n) { b.pow += n; b.why = ['곁의 폭탄', n]; } }
    if (b.type === 'alarm') { const a = this.others(b).filter(o => o.air <= 0 && this.asleep(o)); this.ev.push({ k:'ring', b, n:a.length }); all(a, o => .25 + far(o, b) * .03); }
    if (b.type === 'bowl') { const a = this.others(b).filter(o => o.carry === b); this.ev.push({ k:'ring', b, n:a.length }); a.forEach(o => o.carry = null); all(a, (o, i) => .06 + i * .07); }
    if (b.type === 'chief') { const a = this.others(b).filter(o => o.call === b); a.forEach(o => o.call = null); this.ev.push({ k:'ring', b, n:a.filter(o => far(o, b) < 2.4).length }); all(a.filter(o => far(o, b) < 2.4), (o, i) => .06 + i * .07); }
    // 남의 덕에 얼마나 커졌는지 남긴다
    const from = Math.round((b.base ?? b.pow) + (b.own || 0)), to = Math.round(b.pow); if (to > from) { const u = { k:'up', b, type:T.who(b), from, to, why:b.why }; this.ev.push(u); (this.ups ||= []).push(u); }
    super.boom(b); if (this.city.embers && b.type !== 'grudge' && b.type !== 'mini') this.fires.push({ x:b.x, y:b.y, t:this.city.embers, tick:.8 }); }
  imagine(type, x, y, dir) { return super.imagine(['bowl','faint'].includes(type) ? 'dash' : type, x, y, dir); }
};
N.Run = class extends W.Run {
  get debts() { const k = this.style === 'tight' ? W.TIGHT.debt : [1, 1, 1]; return N.DEBT.map((d, i) => Math.round(d * k[i] / 50) * 50); } get rule() { return N.RULE2 ||= { ...super.rule, level:N.RULE.level, offer:N.RULE.offer, pick:N.RULE.pick }; } get start() { return N.STARTS[Math.abs(this.seed | 0) % 3]; }
  // 덱 전체가 혼자서도 만드는 양: 잠, 부딪힘, 놀람, 터지는 수
  sum(more = []) { const o = [0, 0, 0, 0]; for (const b of [...this.deck, ...more]) { (N.GIVE[b.type] || []).forEach((v, i) => o[i] += v); o[3] += b.type === 'crowd' ? 4 : 1; } return o; }
  site() { return new N.Site({ ...this.opts, style:this.style }); }
  count(t, i) { return this.deck.filter(b => N.LINK[b.type][i] === t).length; }
  tags() { return N.S.map(t => { const m = this.count(t, 1), u = this.count(t, 0); return [t, this.deck.filter(b => N.LINK[b.type].includes(t)).length, m, u]; }).sort((a, b) => b[1] - a[1] || this.late(b[0]) - this.late(a[0])); }
  late(t) { return this.deck.findLastIndex(b => N.LINK[b.type].includes(t)); }
  // 내 길에서 역할마다 가진 폭탄 수. 뽑기만 쓰고 화면에는 안 보인다. 다리는 내 길에서 나가는 것
  path(t = this.tags()[0][0]) { return N.ROLE.map(r => { const ks = N.KINDS.filter(k => N.LINK[k][2] === r && N.LINK[k][r === '재료' ? 1 : 0] === t); return { r, ks, n:this.deck.filter(b => ks.includes(b.type)).length }; }); }
  // 진 까닭에도 짝을 짚어 주지 않는다
  why(x) { return super.why(x).map(w => w.k === 'tip' && !/혼자 터졌|덱이 \d+개/.test(w.t) ? { k:'tip', t:'한꺼번에 가장 크게 터진 순간을 떠올려 보세요.' } : w); }
  /* 셋 중 하나: 내 길, 다음 칸, 옆길 */
  offer() { const r = this.r, pick = a => a[r() * a.length | 0], at = this.at + 1, L2 = N.LINK, open = k => at >= (N.RULE.step[L2[k][2]] || 1); let o = [];
    { const top = this.tags()[0][0], add = f => { const a = N.KINDS.filter(k => open(k) && !o.includes(k) && f(L2[k], k)); if (a.length) o.push(pick(a)); };
      const need = this.path(top).filter(q => q.r !== '재료' && !q.n && open(q.ks[0])).map(q => q.ks[0]).sort((a, b) => N.end(b) - N.end(a) || (L2[b][2] === '불씨') - (L2[a][2] === '불씨')); add(q => q[1] === top);
      if (need.length && (at === 1 || this.miss || r() < N.RULE.next)) { o.push(need[0]); this.miss = 0; } else { this.miss = need.length ? 1 : 0; add((q, k) => q.includes(top) && !need.includes(k)); } add(q => !q.includes(top) && q[2] !== '어디에나'); while (o.length < N.RULE.offer) add(() => true); o = L.shuffle(o, r); }
    return o.map(type => { const up = {}; for (let i = 0; i < this.rule.level[this.at]; i++) { const k = L.shuffle(this.rule.train.slice(), r)[0]; up[k] = (up[k] || 0) + 1; } return { type, up }; }); } };
}
N.CITY = W.CITY;
if (typeof module !== 'undefined') module.exports = N;
