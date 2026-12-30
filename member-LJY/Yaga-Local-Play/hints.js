function showTip(el,x,y){
  previewFootprint(el);
  const [title,...body]=el.dataset.tip.split('\n');
  tip.innerHTML='<b>'+esc(title)+'</b>'+body.map(t=>'<div'+(t.includes('예상 동선')?' class="pathText"':'')+'>'+esc(t)+'</div>').join('');
  tip.hidden=false;
  const w=tip.offsetWidth,h=tip.offsetHeight;
  const preview=app.querySelectorAll('[data-route]');
  if(preview.length){
    // Place the text outside the projected path, even on a narrow touchscreen.
    const cells=Array.from(preview,node=>node.getBoundingClientRect());
    const top=Math.min(...cells.map(c=>c.top)),bottom=Math.max(...cells.map(c=>c.bottom));
    const edge=app.querySelector('.boardFrame').getBoundingClientRect().right+14;
    const wide=innerWidth>edge+w+10;
    const vertical=wide?Math.max(top,innerHeight-h-25):bottom+h+15<innerHeight?bottom+10:top-h-10;
    tip.style.left=(wide?edge:(innerWidth-w)/2)+'px';
    tip.style.top=Math.max(8,Math.min(innerHeight-h-8,vertical))+'px';
    return;
  }
  tip.style.left=Math.max(8,Math.min(innerWidth-w-10,x+14))+'px';
  tip.style.top=Math.max(8,y+h+20>innerHeight?y-h-14:y+15)+'px';
}
let press,held=false;
document.addEventListener('pointerover',e=>{
  const el=e.target.closest('[data-tip]');
  if(el&&e.pointerType==='mouse'&&!el.contains(e.relatedTarget))showTip(el,e.clientX,e.clientY);
});
document.addEventListener('pointerout',e=>{
  const el=e.target.closest('[data-tip]');
  if(el&&!el.contains(e.relatedTarget)&&e.pointerType==='mouse'){tip.hidden=true;clearFootprint();}
});
document.addEventListener('focusin',e=>{
  const el=e.target.closest('[data-tip]');
  if(el&&el.matches(':focus-visible')){
    const r=el.getBoundingClientRect();showTip(el,r.left,r.bottom);
  }
});
for(const k of ['scroll','focusout','resize'])window.addEventListener(k,()=>{tip.hidden=true;clearFootprint();},true);
document.addEventListener('pointerdown',e=>{
  tip.hidden=true;held=false;clearFootprint();
  const el=e.target.closest('[data-tip]');
  if(el&&e.pointerType!=='mouse')press=setTimeout(()=>{held=true;showTip(el,e.clientX,e.clientY);},460);
});
for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>clearTimeout(press));
document.addEventListener('click',e=>{if(held){e.preventDefault();e.stopPropagation();held=false;}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-tip]'))e.preventDefault();});
render();

