'use strict';
const hairNames=['밤빛 올림머리','흑단 단발','은빛 땋은 머리'];
const expressions=['차분함','단호함','환한 미소'];
const eyeColors=[['사파이어','#2282f6'],['호박','#f29319'],['비취','#24be79'],['자수정','#ab68f4'],['석류','#d83e48']];
// Iris centers in each 724px portrait, grouped by hair then expression.
const eyes=[
 [[308,297,426,262],[307,300,426,271],[308,295,426,261]],
 [[303,283,424,253],[304,284,426,258],[306,282,427,255]],
 [[306,275,422,241],[305,275,421,245],[306,274,421,241]]
];
const benchEyes=[[1166,204,1249,174],[1168,201,1253,175],[1165,202,1249,172]];
const lookText=look=>[hairNames[look.hair],expressions[look.face],eyeColors[look.eye][0]+' 눈'].join(' · ');
const pct=n=>n*100/724+'%';
function bust(look,onBench=false){
  const {hair,face,eye}=look;
  const [x,y,u,v]=eyes[hair][face];
  const angle=Math.atan2(v-y,u-x);
  let placement='';
  if(onBench){
    // Align the two portrait landmarks to the same hair's wide workbench illustration.
    const [a,b,c,d]=benchEyes[hair];
    const scale=Math.hypot(c-a,d-b)/Math.hypot(u-x,v-y);
    const rot=Math.atan2(d-b,c-a)-angle;
    placement=`width:${724*scale*100/1774}%;left:${(a-x*scale)*100/1774}%;top:${(b-y*scale)*100/887}%;transform-origin:${pct(x)} ${pct(y)};transform:rotate(${rot}rad);`;
  }
  const iris=(cx,cy)=>`<i class="iris" style="left:${pct(cx)};top:${pct(cy)};transform:translate(-50%,-50%) rotate(${angle}rad)"></i>`;
  return `<div role="img" aria-label="${lookText(look)}" class="bust" style="${placement}--iris:${eyeColors[eye][1]};background-image:url('${asset('faces'+(hair+1)+'.png')}');background-position:${face*50}% center">${iris(x,y)}${iris(u,v)}</div>`;
}
function benchArt(){
  return `<div class="benchArt" style="background-image:url('${asset('assistant'+(s.look.hair+1)+'.png')}')">${bust(s.look,true)}</div>`;
}
let draftLook;
function openProfiles(){
  draftLook={...s.look};
  modal('비스크 조수 꾸미기','<div id="dress"></div>');
  dialog.classList.add('closet');drawLook();
}
function drawLook(){
  const group=(name,key,values)=>`<fieldset><legend>${name}</legend><div class="choices">${values.map((v,i)=>{
    const on=draftLook[key]===i;
    return btn('custom:'+key+':'+i,key==='eye'?'<i class="swatch" style="--tone:'+v[1]+'"></i>'+v[0]:v,on?'on':'','aria-pressed="'+on+'"');
  }).join('')}</div></fieldset>`;
  $('dress').innerHTML=`<div class="portraitPreview">${bust(draftLook)}<small aria-live="polite">${lookText(draftLook)}</small></div>
    <div class="lookOptions">${group('눈 색','eye',eyeColors)}${group('인상','face',expressions)}${group('머리 스타일','hair',hairNames)}
    <div class="actions">${btn('randomLook','무작위 조합','blue')}${btn('saveLook','외형 적용','primary')}</div></div>`;
}
function customAction(a,b,k){
  if(a==='saveLook'){
    s.look={...draftLook};persist();render();dialog.close();notify('조수 외형을 저장했어요.');return;
  }
  if(a==='randomLook'){
    draftLook={hair:Math.floor(Math.random()*3),face:Math.floor(Math.random()*3),eye:Math.floor(Math.random()*eyeColors.length)};
  }else draftLook[b]=+k;
  drawLook();
  const focus=a==='randomLook'?a:[a,b,k].join(':');
  dialog.querySelector('[data-action="'+focus+'"]').focus({preventScroll:true});
}

