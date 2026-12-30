// node pack.js [output.html] — package the local game without any runtime dependencies.
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file));
const code=file=>read(file).toString('utf8');
const css=code('style.css').replace(/url\('([\w]+\.png)'\)/g,(_,file)=>
  'url("data:image/png;base64,'+read(file).toString('base64')+'")');
const images={};
for(const name of ['assistant','faces']){
  for(let i=1;i<=3;i++){
    const file=name+i+'.png';
    images[file]=read(file).toString('base64');
  }
}
// Blob URLs stay short enough for large illustrations used in CSS custom properties.
const preload=`globalThis.embeddedArt={};
for(const [file,data] of Object.entries(${JSON.stringify(images)})){
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  embeddedArt[file]=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
}`;
const scripts=[preload];
const html=code('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script defer src="([\w-]+\.js)"><\/script>/g,(_,file)=>{scripts.push(code(file));return '';})
  .replace('</body>',()=>scripts.map(js=>'<script>\n'+js+'\n</script>').join('\n')+'\n</body>');
fs.writeFileSync(process.argv[2]||'Clockwork-Atelier.html',html);
