// 화면 글자를 대신하는 12x12 픽셀 아이콘. 색은 아래 글자로 고른다. '#'은 글자색을 따른다
const IC = (() => {
  const C = { k:'#15101f', w:'#ffffff', y:'#ffd23c', o:'#e8952a', r:'#ff5f5a', d:'#a8323a', b:'#5fb4ff', n:'#2f6fb0', g:'#8fe08a', e:'#3f9a54', p:'#c9a0ff', u:'#7a4fc0', t:'#7ff0dc', s:'#2f9c94', a:'#b8bccb', c:'#767c92', m:'#a8683c', l:'#e0a468' };
  const A = {
    coin:   '...yyyyyy...|..yyyyyyyo..|.yyyoooyyyo.|.yyoyyyyyyo.|yyyoyyyyyyoo|yyyyooyyyyoo|yyyyyyooyyoo|yyyyyyyyoyoo|.yyyyyyyoyo.|.yyyoooyyyo.|..yyyyyyoo..|...oooooo...',
    debt:   '.wwwwwwwww..|.wkkkkkkkw..|.wwwwwwwww..|.wkkkkkwww..|.wwwwwwwww..|.wkkkkwwwww.|.wwwwwwwrrr.|.wkkkwwrrrrr|.wwwwwrwwwwr|.wkkkwrwwwwr|.wwwwwrrrrrr|.w.w.w..rrr.',
    bag:    '....mmmm....|.....mm.....|....llll....|...lmmmml...|..lmmmmmml..|.lmmyyymmml.|.lmmymmmmml.|lmmmyyymmmml|lmmmmmymmmml|lmmmyyymmmml|.lmmmmmmmml.|..llllllll..',
    hammer: '..aaaaaa....|.aawwaaaac..|.awaaaaacc..|.aaaaaaacc..|..aaaaaac...|...ccmmc....|.....lmm....|......lmm...|.......lmm..|........lmm.|.........lm.|............',
    chain:  '.aaaa.......|a....a......|a....a......|a..aaaaa....|a.a..a..a...|.aaaa...a...|..a...aaaa..|..a..a..a.a.|...aaaaa..a.|.....a....a.|.....a....a.|......aaaa..',
    house:  '.....rr.....|....rrrr....|...rrrrrr...|..rrrrrrrr..|.rrrrrrrrrr.|..llllllll..|..lkkllkkl..|..lkkllkkl..|..llllllll..|..llkkkkll..|..llkkkkll..|..llkkkkll..',
    crush:  '....r..y....|.y..rr....r.|...rrrr.y...|..l...ll....|.lll.llll...|.lkl..lkl.y.|..ll.lll.l..|l...l..l.lll|ll.lll.l.lkl|lklllkllllll|llllllllllll|cccccccccccc',
    speed:  '....mmmm....|....mmmm....|....lmmm....|....mmmm....|w...mmmm....|....mmmmm...|ww..mmmmmmm.|....mmmmmmmm|w...mmmmmmmm|....wwwwwwww|............|............',
    fuse:   '.........y..|.......y.yy.|........yry.|......y.ryy.|.......l.y..|......l.....|.....l......|....l.......|..ccc.......|.cccccc.....|.cwcccc.....|..cccc......',
    range:  '....wwww....|..ww....ww..|.w........w.|.w...rr...w.|w...rrrr...w|w..rryyrr..w|w..rryyrr..w|w...rrrr...w|.w...rr...w.|.w........w.|..ww....ww..|....wwww....',
    power:  '.....r......|.r...rr...r.|..rr.rr.rr..|..rrrrrrrr..|...ryyyyr...|rrrryyyyrrr.|.rrryyyyrrrr|...ryyyyr...|..rrrrrrrr..|..rr.rr.rr..|.r...rr...r.|......r.....',
    count:  '...ggggg....|..g.....g...|.g.......g..|.g.....ggggg|g.......ggg.|g........g..|..g........g|.ggg.......g|ggggg.....g.|..g.......g.|...g.....g..|....ggggg...',
    sleep:  'ppppppp.....|.....pp.....|....pp......|...pp...pppp|..pp.....pp.|.pp.....pp..|ppppppp.pppp|............|...ppp......|....p.......|...ppp......|............',
    bump:   '......y.....|..y...yy....|...yy.yy.yy.|...yyyyyyy..|yyyyywwyy...|..yywwwwyyyy|..yywwwwyy..|yyyyywwyyyy.|...yyyyyy...|..yy.yy.yyy.|.y...yy...y.|......y.....',
    scare:  '..b......b..|.bbb....bbb.|..b..rr..b..|....rrrr....|....rrrr....|....rrrr....|.....rr.....|.....rr.....|............|.....rr.....|....rrrr....|.....rr.....',
    bank:   '.....yy.....|...yyyyyy...|.yyyyyyyyyy.|oooooooooooo|..yy.yy.yy..|..yy.yy.yy..|..yy.yy.yy..|..yy.yy.yy..|..yy.yy.yy..|.yyyyyyyyyy.|oooooooooooo|............',
    powder: '......y.....|.....yo.....|....yoo.....|...rrrrrr...|..rrrrrrrr..|..kkkkkkkk..|..rrryyrrr..|..rryyyyrr..|..rrryyrrr..|..kkkkkkkk..|..rrrrrrrr..|...dddddd...',
    agency: '...bbbb.....|..bbbbbb....|..bwbbwb....|..bbbbbb....|...bbbb...g.|....bb....g.|..bbbbbb.ggg|.bbbbbbbbggg|.bbbbbbbb.g.|.bbbbbbbb.g.|.bbbbbbbb...|............',
    gym:    '............|.gg......gg.|.gg......gg.|ggg......ggg|ggg......ggg|ggggggggggge|ggggggggggge|ggg......ggg|ggg......ggg|.gg......gg.|.ee......ee.|............',
    relic:  '............|..tttttttt..|.twwtttttts.|twwttttttsss|ttttttttttss|ssssssssssss|.tttttttsss.|..ttttttss..|...ttttss...|....ttss....|.....ts.....|............',
    deck:   '..wwwwwww...|..w.....w...|.wwwwwww.w..|.wkkkkkwww..|.wkkrkkw.w..|.wkrrrkw.w..|.wkrrrkw.w..|.wkkrkkw.w..|.wkkkkkwww..|.wwwwwww....|............|............',
    gear: '.....yy.....|.yy.yyyy.yy.|.yyyyyyyyyy.|..yyyyyyyy..|.yyyy..yyyy.|yyyy....yyyy|yyyy....yyyy|.yyyy..yyyy.|..yyyyyyyy..|.yyyyyyyyyy.|.yy.yyyy.yy.|.....yy.....',
    fast: '............|............|.yy...yy....|.yyy..yyy...|.yyyy.yyyy..|.yyyyyyyyyy.|.yyyyyyyyyy.|.yyyy.yyyy..|.yyy..yyy...|.yy...yy....|............|............',
    eye: '............|............|...cccccc...|..cwwwwwwc..|.cwwwkkwwwc.|cwwwkkkkwwwc|cwwwkkkkwwwc|.cwwwkkwwwc.|..cwwwwwwc..|...cccccc...|............|............',
    panes: '............|.aaaaaaaaaa.|.accccccccaa|.accccccccaa|.aaaaaaaaaa.|.accaaccccaa|.accaaccccaa|.accaaccccaa|.accaaccccaa|.accaaccccaa|.aaaaaaaaaa.|............'.replaceAll('aa|', 'a.|'),
    camera: '............|............|...aaaa.....|..aaaaaa....|.aaaaaaaaaa.|.aaammmmaaa.|.aammccmmaa.|.aammccmmaa.|.aaammmmaaa.|.aaaaaaaaaa.|............|............',
    paint: '..........mm|.........mmm|........mmm.|.......mmm..|......mm....|.....aa.....|...rraa.....|..rrrr......|.rrrrr......|.rrrr.......|rrrr........|rr..........',
    lock: '............|....yyyy....|...yy..yy...|...y....y...|...y....y...|..oooooooo..|..oyyyyyyo..|..oyykkyyo..|..oyykkyyo..|..oyyyyyyo..|..oooooooo..|............',
    check: '............|..........g.|.........gg.|........gg..|.......gg...|.g....gg....|.gg..gg.....|..gggg......|...gg.......|............|............|............',
    brush: '.........oo.|........oooo|.......oooo.|......oooo..|.....wooo...|....www.....|...rrw......|..rrrr......|.rrrrr......|.rrrr.......|rrrr........|rr..........',
    lens: '............|....###.....|.##########.|#....##....#|#...#..#...#|#..#....#..#|#..#....#..#|#...#..#...#|#....##....#|.##########.|............|............',
  rotate: '............|...#####....|..#.....#...|.#.......#..|#......#####|#.......###.|#........#..|#...........|.#.......#..|..#.....#...|...#####....|............',
    info:   '............|....####....|...######...|...######...|....####....|............|...#####....|....####....|....####....|....####....|...######...|............',
    bomb:   '........y...|.......y.y..|......l.....|.....l......|...cccc.....|..cccccc....|.cwwccccc...|.cwcccccc...|.cccccccc...|.cccccccc...|..cccccc....|...cccc.....',
    next:   '............|...##.......|...####.....|...######...|...########.|...#########|...########.|...######...|...####.....|...##.......|............|............',
    make:   '............|.....gg.....|.....gg.....|.....gg.....|.....gg.....|.gggggggggg.|.gggggggggg.|.....gg.....|.....gg.....|.....gg.....|.....gg.....|............',
    use:    '.....yy.....|....yyyy....|...yyyyyy...|..yyyyyyyy..|.yyyyyyyyyy.|....yyyy....|....yyyy....|....yyyy....|....yyyy....|....yyyy....|....yyyy....|............',
    solo:   '....aaaa....|...aaaaaa...|...akaaka...|...aaaaaa...|....aaaa....|............|...aaaaaa...|..aaaaaaaa..|..aaaaaaaa..|..aaaaaaaa..|............|............',
    flag:   '.kw.........|.kwrrrrrrr..|.kwrrrrrrrr.|.kwrrrrrrr..|.kwrrrrrr...|.kwrrrrrrr..|.kwrrrrrrrr.|.kw.........|.kw.........|.kw.........|.kw.........|.kw.........',
    medal:  '.bb......bb.|..bb....bb..|...bb..bb...|....bbbb....|...yyyyyy...|..yywwyyyo..|..ywyyyyyo..|..yyyyyyyo..|..yyyyyyyo..|...yyyyyo...|....oooo....|............',
    low:    '............|....rrrr....|....rrrr....|....rrrr....|....rrrr....|....rrrr....|.rrrrrrrrrr.|..rrrrrrrr..|...rrrrrr...|....rrrr....|.....rr.....|............',
    tip:    '...yyyyyy...|..yywwyyyy..|..ywyyyyyy..|..yyyyyyyy..|..yyyyyyyy..|...yyyyyy...|....yyyy....|....aaaa....|....cccc....|....aaaa....|.....cc.....|............',
    order:  '...mmmmmm...|.wwwmmmmwww.|.wwwwwwwwww.|.wkkwkkkkkw.|.wwwwwwwwww.|.wggwkkkkkw.|.wwwwwwwwww.|.wggwkkkkkw.|.wwwwwwwwww.|.wkkwkkkkkw.|.wwwwwwwwww.|............',
    nap:    '....yyy.....|..yyyy......|.yyyy....pp.|.yyy......p.|yyyy.....p..|yyyy.....pp.|yyyy........|yyyyy......y|.yyyyyy..yy.|.yyyyyyyyyy.|..yyyyyyyy..|....yyyy....',
    night:  '...pppppp...|..p......p..|.p...yy...p.|p....yy....p|p....yy....p|p....yyyy..p|p....yyyy..p|p..........p|.p........p.|..p......p..|...pppppp...|............',
    bumper: '............|............|...rrrrrr...|..rbbrrbbr..|..rbbrrbbr..|.rrrrrrrrrr.|rrrrrrrrrrrr|ryyrrrrrryyr|kkkkkkkkkkkk|.kkk....kkk.|.kak....kak.|............',
    wall:   '............|mmmmmkmmmmmm|mmmmmkmmmmmm|kkkkkkkkkkkk|mmkmmmmmkmmm|mmkmmmmmkmmm|kkkkkkkkkkkk|mmmmmkmmmmmm|mmmmmkmmmmmm|kkkkkkkkkkkk|mmkmmmmmkmmm|mmkmmmmmkmmm',
    drill:  '.y...rr...y.|..y.rrrr.y..|....rrrr....|...rrwrrr...|yy.rrwrrr.yy|...rrrrrr...|...rrrrrr...|...rrrrrr...|..aaaaaaaa..|..cccccccc..|.cccccccccc.|............',
    noise:  '............|..rrr..rrr..|.rrrrrrrrrr.|rrwrrrrrrrrr|rwrrrykrrrrr|rrrryyrrrrrr|.rryyyyyrrr.|..rrryyrrr..|...ryyrrr...|....yrrr....|.....rr.....|............',
    lean:   '.....yy.....|.....yy.....|....yyyy....|yyyyyyyyyyyy|.yyyyyyyyyy.|..yyyyyyyy..|...yyyyyy...|..yyyyyyyy..|..yyyooyyy..|.yyyo..oyyy.|.yoo....ooy.|............',
    layers: '....llll....|....lkkl....|....llll....|....cccc....|..llllllll..|..lkkllkkl..|..llllllll..|.....gg.....|.....gg.....|...gggggg...|....gggg....|.....gg.....'
  };
  const cache = {}; const px = k => { const a = []; (A[k] || A.info).split('|').forEach((row, y) => { for (let x = 0; x < 12;) { const c = row[x]; let n = 1; while (row[x + n] === c && x + n < 12) n++; if (c && c !== '.') a.push([x, y, n, c === '#' ? null : C[c]]); x += n; } }); return a; }, get = k => cache[k] ||= px(k);
  const svg = k => `<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${get(k).map(([x, y, n, c]) => `<path fill="${c || 'currentColor'}" d="M${x} ${y}h${n}v1h-${n}z"/>`).join('')}</svg>`;
  // 저해상도 그림 위에 찍는다. 검은 테두리를 둘러 어떤 지붕에서도 보인다
  const draw = (g, k, x, y, z = 1) => { for (const o of [1, 0]) for (const [a, b, n, c] of get(k)) { g.fillStyle = o ? '#000' : c || '#fff'; g.fillRect(x + a * z - o * z, y + b * z - o * z, n * z + o * 2 * z, z + o * 2 * z); } };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  // 설명이 붙은 아이콘. 옆에 숫자나 글자를 붙일 수 있다
  const tag = (k, tip, text = '', cls = '') => `<span class="ic ${cls}" data-tip="${esc(tip)}" role="img" aria-label="${esc(tip)}">${svg(k)}${text === '' ? '' : `<b>${text}</b>`}</span>`;
  return { A, has:k => !!A[k], svg, draw, tag, esc };
})();
