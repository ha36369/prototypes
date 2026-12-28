// 의뢰: 손님이 점수를 정해 오고, 세 번의 출근 안에 합쳐서 넘긴다. 일찍 끝낼수록 보상이 크다. 한 번이라도 못 넘기면 도전이 끝난다
// 숫자는 J에서 바꾼다. goal 의뢰 순서대로의 목표 점수(넓은 길 기준), tight 좁은 길의 배수, days 출근 횟수, like 취향을 맞췄을 때 그날 점수에 더하는 몫
const J = { goal:[1000, 2100, 2700, 3300, 3900, 4600, 5400, 6700], tight:1.4, days:3, like:.25, train:2,
  level:[0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8] };
// 손님. 구역마다 한 명. say 의뢰, thx 마쳤을 때, fail 못 마쳤을 때. like는 그날의 취향
J.WHO = {
  ruin:  { name:'비둘기 통장', say:'옥상마다 남의 화분이라 앉을 데가 없어요. 평평하게 부탁해요.', thx:'구구. 넓네요. 바로 앉을게요.', fail:'폭탄들은 비둘기 둥지의 받침이 되었습니다.', like:{ ic:'house', d:'하루에 건물 *5채* 철거', n:5, u:'채', v:s => s.razed.length } },
  clean: { name:'낮잠 고양이', say:'볕이 가려요. 키 큰 애들만 눕혀 주세요. 통째로요.', thx:'볕이 드네. 깨우지 마세요.', fail:'폭탄들은 고양이의 방석이 되었습니다.', like:{ ic:'crush', d:'하루에 건물 *5채*를 통째로 무너뜨리기', n:5, u:'채', v:s => s.crushed } },
  old:   { name:'두더지 문화부장', say:'굴을 파는데 위가 무거워요. 한 번에 쾅, 아시죠?', thx:'굴이 한결 가볍습니다. 도장 찍어 드리죠.', fail:'폭탄들은 두더지 박물관에 전시되었습니다. 제목은 \u201c안 터짐\u201d.', like:{ ic:'chain', d:'*10번* 이어 터뜨리기', n:10, u:'번', v:s => s.best } },
  mall:  { name:'퇴직한 에스컬레이터', say:'11년째 오르내렸어요. 이제 좀 시끄럽게 끝내 주세요.', thx:'드디어 멈췄다… 다리가 없는데 다리가 아팠어요.', fail:'폭탄들은 에스컬레이터를 타고 11년을 오르내립니다.', like:{ ic:'scare', d:'하루에 놀람 *35* 쌓기', n:35, u:'', v:s => Math.round(s.tally?.scare || 0) } },
  lava:  { name:'도롱뇽 온천 사장', say:'탕을 넓히려고요. 넓게, 아주 넓게 부탁합니다.', thx:'물 좋네요. 수건은 셀프입니다.', fail:'폭탄들은 온천의 달걀 자리에서 삶아지고 있습니다. 따뜻하답니다.', like:{ ic:'hammer', d:'하루에 도시 *50%* 부수기', n:50, u:'%', v:s => s.pct } },
  sky:   { name:'먹구름 과장', say:'비 내릴 자리가 필요해요. 쿵쿵거리는 소리가 좋더라고요.', thx:'우르릉. 만족했다는 뜻입니다.', fail:'폭탄들은 구름 속에서 천둥 소리를 맡게 되었습니다.', like:{ ic:'bump', d:'하루에 부딪힘 *25* 쌓기', n:25, u:'', v:s => Math.round(s.tally?.crash || 0) } },
  moon:  { name:'토끼 방앗간 주인', say:'떡메가 하나 더 들어와요. 박자 맞춰 이어서 터뜨려 주세요.', thx:'쿵덕. 인절미 드시고 가세요.', fail:'폭탄들은 떡메 대신 떡을 치고 있습니다.', like:{ ic:'chain', d:'*12번* 이어 터뜨리기', n:12, u:'번', v:s => s.best } },
  space: { name:'외계인 새 세입자', say:'오늘 이사 들어옵니다. 방은 하나면 되고요, 행성만 한 걸로.', thx:'좋은 집이네요. 벽이 없는 게 특히.', fail:'폭탄들은 외계인의 새 가구가 되었습니다.', like:{ ic:'hammer', d:'하루에 도시 *62%* 부수기', n:62, u:'%', v:s => s.pct } }
};
N.Job = class extends N.Run {
  constructor(seed, ex) { super(seed, ex); const id = k => W.CITY.findIndex(c => c.id === k); this.job = { i:0, day:0, list:[id('ruin'), ...L.shuffle(['clean', 'old', 'mall', 'lava', 'sky', 'moon'], L.rng(this.seed ^ 4099)).map(id), id('space')], done:[] }; this.gold = 0; }
  get city() { return this.job.list[this.job.i]; } get who() { return J.WHO[W.CITY[this.city].id]; } get last() { return this.job.i === J.goal.length - 1; } get left() { return J.days - 1 - this.job.day; }
  due(i = this.job.i) { return Math.round(J.goal[i] * (this.style === 'tight' ? J.tight : 1) * (W.CITY[this.job.list[i]].debt[1] || 1) / 50) * 50; }
  get debt() { return this.due(); } get second() { return this.left === 0; } get leg() { return Math.min(2, this.job.i / 3 | 0); }
  get rule() { return J.RULE ||= { ...super.rule, level:J.level }; }
  // lv 1: 첫 구역의 덤(넓은 폭발)은 빼서 목표가 꾸준히 오른다
  get opts() { return { city:this.city, leg:this.leg, lv:1, seed:this.seed * 31 + this.at * 977 | 0, deck:this.deck, draw:this.rule.draw, orders:this.orders }; }
  liked(s) { const k = this.who.like; return k.v(s) >= k.n; }
  tip(s) { return this.liked(s) ? Math.round(Math.max(0, s.cash) * J.like) : 0; }
  result(s) { super.result(s); this.gold = Math.round(this.gold + this.tip(s)); }
  skip() {}
  get canFire() { return this.fired !== this.job.i && this.deck.length > this.rule.min; }
  fire(type) { if (!this.canFire || !this.fits(type)) return; this.deck = this.deck.filter(b => b.type !== type); this.fired = this.job.i; }
  // 특훈: 한 종류의 화력을 모두 올린다
  drill(type) { for (const b of this.deck) if (b.type === type) (b.up ||= {}).pow = (b.up.pow || 0) + J.train; }
  // 하루가 끝났다. done이면 의뢰를 마쳤고 left는 남긴 날
  next() { this.at++; if (this.gold >= this.debt) { const left = this.left; this.job.done.push(left); if (this.last) return { k:'win', left }; this.job.i++; this.job.day = 0; this.gold = 0; return { k:'done', left }; } if (!this.left) return { k:'lose', left:0 }; this.job.day++; return { k:'go', left:this.left }; }
};
if (typeof module !== 'undefined') module.exports = J;
