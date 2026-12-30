// Small enamel-and-brass treasures. Inline paints are scoped per token.
(() => {
  'use strict';
  const palette = {
    gold: ['#a54c20','#ffc04d','#fff8bb','#ef9f33','#954418'],
    rim: ['#ffffc8','#ffd26c','#c9671d','#87401d'],
    ruby: ['#ffb687','#ff3035','#cd003c','#650a37'],
    blue: ['#80e6ff','#296cff','#143fda','#12156c'],
    silk: ['#1d1f74','#215df9','#79ddff','#275ffe','#1a1e96'],
    glass: ['#255594','#6ae2ff','#c9fffc','#4467b2','#112454'],
    ivory: ['#fffceb','#f8d583','#c17d3e']
  };
  let serial = 0;
  const ink = '#2a1122', gleam = '#ffffcc', gold = '#ffd25c', brown = '#83401d';
  const curve = (d, fill, stroke=ink, width=2.7) =>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const fill = (d,c) => curve(d,c,'none',0);
  const line = (d,c,w=2) => curve(d,'none',c,w);
  const band = (d,c,w=5) => line(d,ink,w+4)+line(d,c,w);
  const oval = (x,y,rx,ry,c,edge=ink,w=2.5) =>
    '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const dot = (x,y,r,c) => oval(x,y,r,r,c,'none',0);
  const set = (transform,items) => '<g transform="'+transform+'">'+items+'</g>';
  const glint = (x,y,scale=1) => set('translate('+x+' '+y+') scale('+scale+')',
    fill('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',gleam));
  const gem = (x,y,r,c) => oval(x,y,r,r,c,ink,1.8)+dot(x-r*.32,y-r*.35,r*.27,gleam);

  globalThis.relicArt = function relicArt(key) {
    const prefix='atelier-jewel-'+(++serial)+'-';
    const colors=new Set();
    function paint(k) {
      colors.add(k);
      return 'url(#'+prefix+k+')';
    }
    function gradient(k) {
      const stops=palette[k], axis=['gold','glass','silk'].includes(k)?'':' x2="0" y2="1"';
      return '<linearGradient id="'+prefix+k+'"'+axis+'>'+stops.map((c,i)=>
        '<stop offset="'+(i/(stops.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
    }
    function prism(){
      return set('rotate(12 48 48)',
        curve('M48 4 72 25 75 64 48 91 21 64 24 25Z',paint('ruby'),ink,4)+
        fill('M24 25 48 4 36 29 33 59 21 64Z','#ff7467')+
        fill('M36 29 48 4 58 29Z','#ffdcc3')+
        fill('M58 29 72 25 75 64 60 59Z','#a00c4b')+
        fill('M48 91 60 59 75 64Z','#610a42')+
        fill('M48 91 33 59 36 29 53 46Z','#ff314d')+
        line('M24 25 36 29 58 29 72 25M48 4 36 29 33 59 48 91 60 59 58 29 48 4M21 64 33 59 60 59 75 64','#ffd7bd',1.5)+
        curve('M13 45 24 53 39 56 48 49 57 56 72 53 83 45 74 65 56 72 48 85 40 72 22 65Z',paint('rim'))+
        line('M23 56 43 65 48 75 53 65 73 56',brown,2.3)+
        gem(48,62,7,paint('blue'))+glint(35,29,1.25))+glint(77,16,.78)+glint(14,72,.62);
    }
    function bell(){
      return set('rotate(-16 48 48)',
        oval(48,13,9,9,'none',ink,9)+oval(48,13,9,9,'none',gold,4.5)+
        curve('M12 68Q23 60 24 39C25 9 71 9 72 39Q73 60 84 68Z',paint('gold'))+
        line('M36 28Q30 36 30 51',gleam,3)+
        curve('M23 43 Q48 35 73 43 L76 54 Q48 46 20 54Z',paint('blue'),brown,1.8)+
        line('M26 45 33 48 40 42 48 45 56 42 63 48 70 45',gold,1.6)+
        curve('M11 66 Q48 50 85 66 Q89 72 84 76 H12 Q7 72 11 66',paint('rim'))+
        oval(48,74,37,9,'#6d281b')+
        oval(48,75,29,5,ink,'none',0)+gem(48,76,9,paint('rim'))+
        gem(48,20,7,paint('ruby'))+glint(32,35,.8))+
        line('M67 12Q76 16 78 25M76 8Q84 12 87 22',gold,3)+glint(15,20,.7);
    }
    function spindle(){
      const ripples=Array.from({length:8},(_,i)=>line('M25 '+(24+6*i)+'q21 8 43 0',i%2?'#0f299e':'#89cfff',1.8)).join('');
      return set('rotate(22 46 48)',
        curve('M17 76 V67 H75 V76 Q69 87 46 87 Q23 87 17 76Z',paint('gold'))+
        oval(46,68,29,10,paint('rim'))+
        curve('M24 20Q19 42 24 67 Q46 79 68 67 Q73 42 68 20Z',paint('silk'))+ripples+
        line('M24 59 69 30M24 48 68 66','#6dcfff',2)+
        curve('M17 16V24Q22 35 46 35T75 24V16Z',paint('gold'))+
        oval(46,16,29,10,paint('ivory'))+
        oval(46,16,9,4,'#642819',brown,2)+
        line('M21 21Q44 30 71 21',gleam,2)+glint(29,24,.8))+
        band('M54 54 Q90 68 74 81 Q62 87 58 77 Q55 68 73 71L88 77','#5397ff',3.2)+
        gem(83,39,5,paint('ruby'));
    }
    function broom(){
      return band('M46 55 78 14',paint('gold'),8)+line('M53 47 77 16',gleam,2)+
        gem(78,14,8,paint('rim'))+gem(78,14,5,paint('ruby'))+
        curve('M43 42Q16 42 5 68L16 67 9 78 30 75 21 87Q49 87 60 56Z',paint('blue'))+
        curve('M44 43Q19 46 10 73L21 68 16 81 37 72 31 82Q47 75 54 54Z',paint('ruby'))+
        curve('M43 45Q30 47 17 73Q36 70 40 59L38 65Q49 58 50 50Z',paint('ivory'),brown,1.5)+
        line('M46 49 21 70M51 55 35 77M55 57 43 75','#fff2c5',1.5)+
        curve('M39 41 51 31 68 46 59 60Z',paint('gold'))+
        line('M46 38 61 51',brown,2.4)+gem(54,45,5,paint('blue'))+
        glint(17,30,1)+glint(30,15,.65)+glint(77,65,.92)+glint(69,80,.5);
    }
    function teapot(){
      return band('M68 36 C97 11 96 69 69 64',paint('gold'),6)+
        line('M73 35Q87 25 88 42',gleam,2)+
        curve('M33 68H62L69 79Q49 89 26 79Z',paint('gold'))+
        curve('M30 48C18 47 19 31 6 33L3 39 Q10 38 15 57Q20 69 34 68Z',paint('gold'))+
        curve('M30 31Q13 44 24 65Q29 78 50 78Q72 78 78 58Q83 42 66 31Z',paint('gold'))+
        curve('M22 45 Q50 53 78 45 L78 56 Q51 68 22 56Z',paint('blue'),brown,2)+
        line('M26 49 33 55 39 52 50 56 61 52 67 55 74 49',gold,1.8)+
        oval(50,55,9,11,paint('rim'),brown,2)+gem(50,55,6,paint('ruby'))+
        line('M35 37 31 43 M27 62Q31 69 38 71',gleam,3)+
        curve('M25 32Q48 5 71 32Q54 42 25 32Z',paint('rim'))+
        gem(48,19,6,paint('ruby'))+line('M27 31Q49 37 69 31',gleam,2)+
        line('M5 26Q0 20 9 16T13 6M17 29 Q25 24 20 18','#fff4bc',2.4)+glint(66,28,.8);
    }
    function hourglass(){
      return set('rotate(9 48 48)',
        band('M21 17V79M75 17V79',paint('gold'),6)+
        curve('M27 16 H69 C69 41 53 41 53 48 C53 55 69 55 69 80 H27 C27 55 43 55 43 48 C43 41 27 41 27 16Z',paint('glass'))+
        fill('M32 29Q46 26 64 29Q61 35 48 45Q36 36 32 29M30 75Q39 71 48 63 Q55 70 66 75Z','#f32739')+
        line('M48 43V57 M48 61V62','#ff3033',2.5)+
        line('M34 21Q36 33 42 36 M35 67 40 60',gleam,2.5)+
        curve('M16 9Q48 3 80 9V17H16ZM16 79H80V87Q48 93 16 87Z',paint('gold'))+
        gem(21,48,5,paint('ruby'))+gem(75,48,5,paint('ruby'))+glint(58,16,.93));
    }
    function compass(){
      const marks=Array.from({length:16},(_,i)=>set('rotate('+22.5*i+' 48 53)',
        line('M48 27V'+(i%4===0?34:30),gold,2.2))).join('');
      return oval(48,11,10,8,'none',ink,8)+oval(48,11,10,8,'none',gold,4)+
        oval(48,54,38,38,paint('gold'))+oval(48,52,33,33,paint('rim'),brown,2)+
        oval(48,53,29,29,paint('blue'))+marks+
        set('rotate(33 48 53)',
          curve('M48 24 58 53 48 82 38 53Z',paint('ivory'))+
          curve('M48 24 58 53 38 53Z',paint('ruby'),ink,1.5)+
          fill('M48 28V52H40Z','#ff8273')+fill('M48 54H56L48 77Z','#c47d3b'))+
        gem(48,53,6,paint('rim'))+glint(22,31,1.05);
    }
    function locket(){
      const heart='M48 88C42 79 9 63 9 41C9 19 35 14 48 31C61 14 87 19 87 41C87 63 54 79 48 88Z';
      return oval(48,14,11,10,'none',ink,9)+oval(48,14,11,10,'none',gold,5)+
        gem(48,24,7,paint('ruby'))+
        curve(heart,paint('gold'))+
        set('translate(48 52) scale(.82) translate(-48 -52)',curve(heart,paint('ruby'),brown,2.2))+
        set('translate(48 52) scale(.69) translate(-48 -52)',line(heart,gold,1.9))+
        fill('M48 35Q48 51 65 52 Q49 53 48 70 Q47 53 31 52 Q47 51 48 35',gold)+
        gem(48,52,7,paint('blue'))+glint(24,32,1)+glint(73,37,.7);
    }
    const art = {prism,bell,spindle,broom,teapot,hourglass,compass,locket};
    if(!Object.hasOwn(art,key))return '';
    const body=art[key]();
    return '<svg class="relic-art" aria-hidden="true" viewBox="0 0 96 96" width="48" height="48" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><defs>'+
      [...colors].map(gradient).join('')+'</defs>'+body+'</svg>';
  };
})();
