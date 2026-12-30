// Miniatures drawn on a 48 × 48 pixel lattice. Horizontal colour runs share
// SVG paths so each sprite can be reused at every inventory and board scale.
(() => {
  'use strict';
  const N=48, ink='#100a21', white='#fff8fc';
  const ramp=s=>s.split(' ').map(c=>'#'+c);
  const iron=ramp('201933 332548 50416b 7e70a4 b3adf0 e1e4ff');
  const brass=ramp('482038 77354a b95850 eb8e60 ffd38c fff6be');
  const red=ramp('430d31 740f38 a91143 de143e ff3554 ff8487');
  const blue=ramp('131848 272778 343acb 5864fa 72afff b5edff');
  const magic=ramp('411364 84229f c62ede f467fd ffbffa fff4ff');
  const page=ramp('5e324c 985261 cd8286 e4b3ae ffe3bf fff7dd');
  let pixels;
  const dot=(x,y,c)=>{ if(x>=0&&y>=0&&x<N&&y<N)pixels[y*N+x]=c; };
  function rect(x,y,w,h,c){
    for(let j=0;j<h;j++) for(let i=0;i<w;i++)dot(x+i,y+j,c);
  }
  function line(x,y,u,v,c,w=1){
    const d=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=d;i++)rect(Math.round(x+(u-x)*i/d),Math.round(y+(v-y)*i/d),w,w,c);
  }
  function oval(x,y,rx,ry,c){
    if(ry===0){rect(x-rx,y,rx*2+1,1,c);return;}
    for(let dy=-ry;dy<=ry;dy++){
      const r=Math.round(Math.sqrt(1-dy*dy/(ry*ry))*rx);
      rect(x-r,y+dy,2*r+1,1,c);
    }
  }
  function poly(c,...p){
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const xs=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          xs.push(Math.round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c);
    }
    for(let i=0;i<p.length;i+=2)line(p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length],c);
  }
  function flash(x,y,r,a){
    line(x-r+1,y,x+r-1,y,a[3]);
    line(x,y-r,x,y+r,a[3]);
    if(r>=3)rect(x-1,y-1,3,3,a[4]);
    line(x,y-r+2,x,y+r-2,white);
  }
  function gem(x,y,r,a){
    oval(x,y,r+1,r+1,ink);
    oval(x,y,r,r,a[1]);
    oval(x,y-1,r-1,r-1,a[3]);
    rect(x-1,y-1,2,1,a[5]);
    dot(x,y+1,a[4]);
  }
  function candle(x){
    oval(x,28,4,2,iron[0]); oval(x,27,3,1,iron[4]);
    rect(x-1,17,3,10,iron[1]); rect(x-1,17,1,10,iron[3]);
    rect(x-3,16,7,2,iron[2]); rect(x-2,16,4,1,iron[5]);
    rect(x-2,11,5,5,magic[1]); rect(x-2,11,3,5,magic[3]);
    rect(x-2,11,5,1,magic[5]); rect(x-1,12,1,2,magic[4]);
    poly(magic[2],x-2,8,x-1,6,x+1,5,x+2,2,x+2,6,x+3,8,x+1,10,x-1,10);
    oval(x,8,1,2,magic[4]); dot(x,9,white);
  }
  function prayer(){
    candle(5); candle(42);
    // Carved plinth, sapphire front panel and brilliant inset star.
    poly(iron[0],7,36,15,31,32,31,40,36,40,40,31,43,16,43,7,40);
    poly(iron[2],7,36,15,32,32,32,40,36,31,40,16,40);
    line(7,36,16,40,iron[4]);line(16,40,31,40,iron[5]);line(32,40,40,36,iron[3]);
    rect(13,23,22,13,iron[0]);
    rect(15,25,18,12,blue[1]); rect(17,25,14,13,blue[2]);
    for(const x of [14,32]){rect(x,25,2,11,brass[2]);rect(x,30,1,6,brass[4]);}
    flash(23,34,4,blue);
    // Paired vellum leaves bending towards the spine.
    for(let side=0;side<2;side++){
      const at=(x,y,c)=>dot(side?47-x:x,y,c);
      for(let x=6;x<24;x++){
        const fold=x<18?0:Math.floor((x-15)/2);
        const top=11+fold, bottom=24+fold;
        for(let y=top-1;y<=bottom+5;y++){
          const e=x+Math.max(0,Math.round((bottom-y)*(23-x)/67));
          let colour=ink;
          if(y===bottom+4)colour=red[2];
          else if(y===bottom+3)colour=red[4];
          else if(y===bottom+2)colour=brass[3];
          else if(y===bottom+1)colour=page[1];
          else if(y===bottom)colour=page[3];
          else if(y>=top&&x>6&&x<23)
            colour=y===top||x===7?page[5]:x===22?page[2]:x===21?page[3]:page[4];
          at(e,y,colour);
        }
      }
    }
    for(let i=0;i<3;i++){
      line(12,14+3*i,17,14+3*i,page[1]);
      line(17,14+3*i,20,15+3*i,page[2]);
    }
    poly(red[3],27,25,30,24,30,34,28,32,27,35);
    line(27,26,27,32,red[5]);
    poly(magic[1],30,14,34,17,31,21,27,18);flash(31,17,2,magic);
    flash(23,7,4,magic);dot(17,6,magic[4]);dot(30,5,magic[4]);
  }

  function produce(){
    // Brass wheel behind the spindle. Gaps between spokes stay transparent.
    for(const x of [9,32]){
      line(17,22,x,42,iron[0],4);line(17,22,x,41,iron[3],2);
      rect(x-2,41,8,3,iron[0]);rect(x-1,41,6,1,brass[3]);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      line(18,20,18+Math.round(Math.cos(a)*14),20+Math.round(Math.sin(a)*14),brass[2],2);
      line(18,20,18+Math.round(Math.cos(a)*14),20+Math.round(Math.sin(a)*14),brass[4]);
    }
    for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){
      const r=Math.hypot(x,y);
      if(r>12.5&&r<=16.45)dot(x+18,y+20,r>15.5?brass[y<0?4:1]:r<13.5?brass[5]:brass[y+x<0?3:2]);
    }
    line(18,21,18,39,iron[1],3);line(18,22,18,38,brass[2]);
    rect(7,36,37,5,iron[0]);rect(8,36,35,2,brass[2]);rect(9,36,32,1,brass[4]);
    rect(10,40,6,1,iron[3]);rect(24,40,12,1,iron[2]);
    gem(18,20,4,brass);gem(18,20,2,magic);
    // Bobbin of glowing thread.
    line(24,6,38,21,blue[5]);
    rect(36,10,3,28,iron[2]);rect(36,10,1,27,iron[4]);
    for(const y of [17,35]){
      oval(37,y+1,8,3,iron[0]);oval(37,y,8,2,brass[2]);oval(37,y-1,7,1,brass[4]);
    }
    rect(31,18,13,15,blue[1]);oval(37,33,6,2,blue[1]);
    rect(31,18,10,15,blue[3]);rect(33,19,4,15,blue[4]);
    for(const y of [19,23,27,31]){
      line(31,y,42,y+2,blue[2]);line(32,y+1,38,y+2,blue[5]);
    }
    oval(37,16,7,2,brass[3]);oval(37,15,6,1,brass[5]);oval(37,15,3,1,iron[1]);
    gem(37,11,2,brass);flash(8,9,2,magic);
  }

  function clean(){
    // A twist of bound straw, with individually cut bristle tips.
    line(22,26,39,5,iron[0],5);
    line(23,25,40,5,brass[2],3);line(23,25,40,5,brass[4]);
    line(32,10,38,15,iron[0],2);line(33,10,38,14,brass[4]);
    gem(40,6,4,brass);gem(40,6,2,magic);
    poly(brass[1],17,20,28,27,27,35,28,43,15,41,6,38,3,34,11,29);
    poly(brass[3],17,20,25,26,23,41,12,39,4,34,13,28);
    poly(brass[4],16,23,22,26,16,37,13,39,4,34,12,29);
    for(let i=0;i<6;i++){
      line(16+i*2,25+i,4+i*4,35+Math.round(i*1.5),brass[i<3?3:2]);
      line(15+i*2,26+i,3+i*4,33+Math.round(i*1.5),brass[i<3?5:4]);
    }
    poly(iron[0],19,16,30,25,26,32,12,22);
    poly(red[2],19,17,29,25,26,30,14,22);
    line(19,17,28,24,red[4]);line(14,22,26,30,brass[4]);
    poly(red[3],22,23,16,14,12,15,12,20,19,22);
    poly(red[3],24,23,31,22,36,26,30,29);
    line(12,15,16,15,red[5]);line(31,23,34,25,red[5]);
    gem(22,23,3,brass);gem(22,23,1,blue);
    flash(11,8,3,magic);flash(5,22,2,blue);flash(38,35,4,magic);
    dot(33,40,blue[4]);dot(21,8,magic[3]);dot(40,21,magic[4]);
  }


  function post(x,y,h){
    rect(x-2,y,5,h,ink);rect(x-1,y,3,h-1,iron[2]);rect(x-1,y,1,h-2,iron[4]);
    rect(x-2,y+3,5,2,brass[2]);rect(x-1,y+3,2,1,brass[5]);
    rect(x-1,y+h-3,3,1,brass[3]);gem(x,y,2,brass);
  }
  function bed(){
    // A low diagonal four-poster. A white pillow separates the headboard
    // from the folded ruby quilt.
    poly(iron[1],4,13,12,6,21,5,24,22,5,30);
    line(5,13,13,6,iron[3],2);line(11,7,20,5,iron[4]);
    line(5,17,20,10,brass[3]);post(21,6,20);
    poly(iron[0],5,23,22,13,43,26,43,32,27,41,5,30);
    poly(iron[3],5,22,22,13,43,26,27,35);
    poly(iron[4],6,17,20,10,27,16,10,26);
    poly(iron[5],6,18,9,14,19,10,25,13,25,16,12,23);
    line(7,17,18,11,white,2);line(12,22,24,16,iron[4]);
    poly(red[1],10,23,26,15,42,24,43,31,26,39,10,30);
    poly(red[3],10,23,26,15,42,24,26,33);
    poly(red[2],11,24,25,32,25,38,11,30);
    line(14,23,26,17,red[4],2);line(13,23,26,16,red[5]);
    line(13,24,13,31,brass[4]);line(13,24,28,17,brass[4]);
    line(17,27,17,32,red[1]);line(21,30,21,35,red[1]);
    line(8,31,24,40,brass[2]);
    flash(26,24,3,brass);
    post(5,13,21);
    poly(iron[1],26,31,43,22,43,32,26,41);
    line(27,31,42,23,iron[4],2);line(28,38,42,31,brass[2]);
    post(43,22,14);post(26,31,14);
    gem(35,31,3,brass);gem(35,31,1,red);
  }
  function chair(){
    poly(iron[1],9,32,9,10,16,10,23,3,30,10,37,10,37,32);
    poly(iron[3],10,32,10,10,16,10,23,4,30,10,36,10,36,32);
    poly(brass[2],12,30,12,12,17,12,23,6,29,12,34,12,34,30);
    poly(blue[1],13,29,13,13,18,13,23,8,28,13,33,13,33,29);
    poly(blue[2],14,25,14,14,19,14,23,10,27,14,32,14,32,25);
    for(const x of [17,23,29]){
      const y=x===23?15:20;
      line(x-3,y-3,x+4,y+4,blue[1]);line(x-3,y+3,x+4,y-4,blue[3]);
      rect(x,y,2,2,brass[2]);dot(x,y,brass[5]);
    }
    gem(23,6,3,brass);gem(23,6,1,red);
    for(const x of [10,36]){line(x,6,x,11,iron[5]);gem(x,9,2,brass);}
    for(const x of [10,32]){rect(x,34,5,10,iron[0]);rect(x+1,37,2,6,brass[2]);}
    rect(8,27,31,11,iron[0]);rect(9,36,29,2,brass[2]);rect(9,36,26,1,brass[4]);
    oval(23,31,13,4,blue[1]);oval(23,29,13,4,blue[3]);
    rect(14,30,19,2,blue[4]);rect(16,30,9,1,blue[5]);
    for(const x of [9,37]){
      rect(x-4,24,9,9,iron[1]);oval(x,24,4,3,blue[2]);oval(x,23,3,1,blue[4]);
      gem(x,30,4,brass);gem(x,30,2,red);
    }
    gem(23,37,2,brass);
  }
  function tent(){
    rect(22,3,2,13,brass[4]);
    poly(red[2],24,3,31,3,36,5,32,6,33,10,28,8,24,9);
    line(24,3,31,3,red[5]);dot(27,6,brass[4]);
    poly(iron[0],7,23,39,23,44,40,31,43,15,43,2,40);
    oval(23,39,12,2,magic[0]);
    for(const sign of [-1,1]){
      const x=u=>23+sign*u;
      poly(red[1],23,25,x(16),23,x(20),39,x(9),42,x(7),33);
      poly(red[3],23,25,x(15),23,x(11),32,x(17),40,x(9),41,x(8),34);
      line(x(1),26,x(9),33,brass[4]);line(x(9),34,x(9),41,red[5]);
      line(x(10),33,x(14),39,red[2]);line(x(8),41,x(19),39,brass[3]);
      gem(x(10),32,2,brass);
    }
    poly(blue[1],2,24,12,19,23,10,34,19,44,24,43,27,36,29,23,30,10,29,3,27);
    poly(blue[2],2,24,12,19,23,10,34,19,44,24,23,26);
    for(const sign of [-1,1]){
      const x=u=>23+sign*u;
      poly(magic[1],23,10,x(15),25,x(7),26);
      line(23,10,x(14),25,magic[3]);line(x(20),24,x(1),26,brass[4]);
      line(x(18),27,x(3),29,blue[4]);gem(x(15),28,1,brass);
    }
    flash(23,20,3,magic);gem(23,11,2,brass);
    line(23,29,23,34,brass[4]);flash(23,34,2,magic);
  }

  const cached=Object.create(null);
  cached.craft='<i class="potSprite" aria-hidden="true"></i>';
  for(const [type,draw] of Object.entries({bed,chair,tent,clean,prayer,produce})){
    pixels=Array(N*N).fill(null);
    draw();
    // One-pixel dark contours protect silhouettes against light tiles.
    const original=pixels.slice();
    original.forEach((c,i)=>{
      if(!c)return;
      for(const off of [-N,-1,1,N])if(!original[i+off])pixels[i+off]=ink;
    });
    const runs=new Map();
    for(let y=0;y<N;y++){
      let x=0;
      while(x<N){
        const start=x,c=pixels[y*N+x++];
        if(!c)continue;
        while(x<N&&pixels[y*N+x]===c)x++;
        runs.set(c,(runs.get(c)||'')+'M'+start+' '+y+'h'+(x-start)+'v1H'+start+'z');
      }
    }
    const shapes=[...runs].map(([color,d])=>'<path fill="'+color+'" d="'+d+'"/>').join('');
    cached[type]='<svg class="pixelProp '+type+'Sprite" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" shape-rendering="crispEdges">'+
      '<ellipse cx="24" cy="42" rx="20" ry="4" fill="#0d0528" opacity=".55"/>'+shapes+'</svg>';
  }
  globalThis.furnitureArt=type=>cached[type]||'';
})();
