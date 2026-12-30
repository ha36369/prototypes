'use strict';
// Build the castle parapet at game-pixel resolution. The inner floor is 85% of the square.
(function makeParapet(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=320;
  const c=canvas.getContext('2d');
  function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  const voidInk='#0b081b';
  function stone(x,y,w,h,dark,base,rim){
    block(x,y,w,h,voidInk);block(x+1,y+1,w-2,h-2,dark);
    block(x+1,y+1,w-3,h-4,base);block(x+2,y+1,w-4,1,rim);
    block(x+1,y+2,1,h-6,rim);
  }
  function gem(x,y,r,ink){
    for(let j=-r;j<=r;j++){
      const w=r-Math.abs(j);
      block(x-w,y+j,w*2+1,1,ink[0]);
      if(w>1){block(x-w+1,y+j,w*2-1,1,ink[1]);block(x-w+1,y+j,w,1,ink[2]);}
      if(j<0&&w>2)block(x-w+2,y+j,w-2,1,ink[3]);
    }
  }
  const pink=['#361031','#851158','#ed347c','#ffd1c9'];
  const amethyst=['#180e39','#393383','#8269ed','#e8c8ff'];
  block(2,2,316,316,voidInk);
  block(22,22,276,276,'#1b1536');
  for(let r=0;r<17;r++)for(let col=0;col<17;col++){
    const x=24+col*16,y=24+r*16;
    block(x,y,16,16,(col+r)%2?'#29224a':'#302855');
    block(x+1,y+1,14,1,'#423569');block(x,y+15,16,1,'#1f1a3b');block(x+15,y,1,16,'#22193c');
    if((r*7+col*17)%6<2)block(x+3+(r+col)%6,y+3+(r*2+col)%10,4,1,'#382d61');
  }
  for(let side=0;side<4;side++){
    block(15,2,290,21,'#201738');block(12,3,296,1,'#a293e3');
    for(let n=0;n<16;n++){
      const x=16+18*n;
      stone(x,5,18,12,'#1e1838',n%2?'#45416a':'#494675','#7875b5');
      block(x+3,8,11,1,'#585382');
      if(n%2===0)block(x+5,11,5,1,'#332d54');
    }
    for(let n=0;n<9;n++){
      const x=32+n*32;
      stone(x-7,1,14,13,'#312a55','#67639d','#aba3e9');
      block(x-5,5,10,2,'#565081');
      if(n%2===0)gem(x,8,4,n===4?pink:amethyst);
    }
    block(12,16,296,1,'#6a589c');block(13,17,294,2,'#362858');block(12,21,296,1,'#8d72bc');
    for(let x=28;x<294;x+=12)block(x,19,6,1,'#a958aa');
    c.translate(320,0);c.rotate(Math.PI/2);
  }
  for(const x of [15,305])for(const y of [15,305]){
    stone(x-15,y-10,30,20,'#211536','#604d91','#aaa3ef');
    stone(x-11,y-14,22,28,'#271a46','#473460','#a08bcc');
    gem(x,y,13,['#130d28','#40306c','#8173ac','#c4acf2']);
    gem(x,y,10,['#100823','#221332','#231330','#241344']);
    gem(x,y,8,pink);
    block(x-2,y-3,3,3,'#fff3eb');
    block(x+2,y+2,2,2,'#ff6bb7');
  }
  document.documentElement.style.setProperty('--parapet','url("'+canvas.toDataURL()+'")');
})();

const charmPixels=[
  ['..ww...','..wp...','..pp...','.pppw..','.pwwp..','..ww...','..gg...','..gy...','.yyygg.','..yy...','..gg...'],
  ['.w.........w.','www...g...www','.wwg.gyg.gww.','..gwgggggww..','...gpbbbpw...','....pbwbp....','.....ppp.....'],
  ['b...........b','bb.........bb','bpb..b.b..bpb','.bppbbbbbppb.','..bbbwbwbbb..','..b.bbbbb.b..','.....bbb.....']
];
function familiar(id){
 const rows=charmPixels[id],ink={w:'#fff5df',g:'#c35e48',y:'#ffd471',p:'#ff85dd',b:'#201537'};
 return '<svg class="familiar" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+
  rows.map((r,y)=>[...r].map((k,x)=>ink[k]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+ink[k]+'"/>':'').join('')).join('')+'</svg>';
}
// Job effects are anchored to the working cell, before the rotation is shown.
function enact(worker,square,job){
  const tool=[...square.classList].find(k=>k.startsWith('tool-'))?.slice(5);
  const pose=tool==='prayer'?'bow':G.isRest(tool)?'nap':tool==='clean'?'sweep':tool==='craft'?'stir':tool==='produce'?'spin':'idle';
  worker.classList.add('do-'+pose);
  const effect=document.createElement('span');
  effect.className='jobFX '+pose;
  effect.setAttribute('aria-hidden','true');
  const didWork=!/없음|대기|이미/.test(job.text);
  if(didWork)effect.innerHTML='<i></i><i></i><i></i>';
  const label=job.text.match(/^(신앙|실타래|집중|휴식) [×+][\d.]+/);
  const text=pose==='nap'?'Z z':label?label[0]:didWork&&pose==='sweep'?'정화':didWork&&pose==='stir'?'제작':'';
  if(text){
    const caption=document.createElement('b');
    caption.textContent=text;effect.append(caption);
  }
  square.append(effect);
  setTimeout(()=>{effect.remove();worker.classList.remove('do-'+pose);},980);
}

