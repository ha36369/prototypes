// Each hint describes a route that can also be replayed using only normal workshop actions.
((G) => {
  'use strict';
  const tips = [
    '잉크를 D3 정화 솔에, 단추를 C2 의자에 놓으세요. 첫 턴과 둘째 턴이 끝날 때마다 단추와 방울을 맞바꾸면 휴식 직후에 기도할 수 있어요.',
    '매일 단추 C3, 방울 D2, 잉크 C4로 시작하세요. 2턴 직전에 잉크를 C3로, 3턴 직전에 단추를 D2로, 마지막에는 방울을 C3로 옮겨 보세요.',
    'D1 황동판을 C1으로 옮겨 E3 기도대를 놓고, D3 의자를 C2로 옮기세요. A2와 C2에 의자가 하나씩 있으면 반전 후에도 B2의 신앙 보너스가 유지돼요.'
  ];

  // Each row gives the starting cells in cast order, then up to one move before each later turn.
  const fox = [['C2','C3','D3'], [0,'C3'], [1,'C3'], null];
  const owl = [['C3','D2','C4'], [2,'C3'], [0,'D2'], [1,'C3']];
  const lynxOdd = [['B2','C1','B3'], null, [2,'C2'], [2,'B2'], [0,'C1']];
  const lynxEven = [['A2','C2','B3'], [0,'B2'], [1,'C1'], [0,'A2'], [0,'C1']];
  const cell = code => G.LOC.indexOf(code);

  function arrangeMirror(s) {
    G.movePlot(s,cell('D1'),cell('C1'));
    G.place(s,cell('E3'),null);
    G.place(s,cell('C1'),'prayer');
    G.place(s,cell('D3'),null);
    G.place(s,cell('C2'),'chair');
  }

  function example(index = 0, rank = 1) {
    const s = G.initial(index);
    s.lab.rank = rank;
    G.accept(s);
    if(index === 2) arrangeMirror(s);
    while(s.phase === 'day') {
      const route = [fox, owl, s.day % 2 ? lynxOdd : lynxEven][index];
      route[0].forEach((pos,id) => G.deploy(s,id,cell(pos)));
      while(G.left(s)) {
        const move = s.turn && route[s.turn];
        if(move) G.deploy(s,move[0],cell(move[1]));
        G.tick(s);
      }
      if(s.phase === 'night') {
        G.nextDay(s);
        G.start(s);
      }
    }
    return s;
  }
  globalThis.Demos = {tips,example};
})(globalThis.G);
