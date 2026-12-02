const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:1920,height:1080}});
const p=await b.newPage();
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
await p.evaluate(()=>{window.__app.st.tab='series';window.__app.st.view='rows';window.__app.render();});await sleep(1500);
// move the mouse onto the second poster of the first row
const r=await p.evaluate(()=>{var c=document.querySelectorAll('#content .row .strip .card')[1];var b=c.getBoundingClientRect();
 return {x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2),w:Math.round(b.width),h:Math.round(b.height)};});
await p.mouse.move(r.x-200,r.y-200);await sleep(300);
await p.mouse.move(r.x,r.y);await sleep(600);
const info=await p.evaluate(()=>{
  var c=document.querySelectorAll('#content .row .strip .card')[1],s=getComputedStyle(c);
  var be=getComputedStyle(c,'::before'),af=getComputedStyle(c,'::after');
  var act=document.activeElement;
  return {hovered:c.matches(':hover'),focused:c===act,cls:c.className,
    outline:s.outline,outlineOffset:s.outlineOffset,boxShadow:s.boxShadow,transform:s.transform,
    before:{content:be.content,border:be.border,width:be.width,height:be.height,display:be.display},
    after:{content:af.content,border:af.border,width:af.width,height:af.height,display:af.display},
    active:act.className||act.tagName};});
console.log(JSON.stringify(info,null,1));
await p.screenshot({path:'/downloads/hover90.png'});
await p.screenshot({path:'/downloads/hover90crop.png',clip:{x:Math.max(0,r.x-260),y:Math.max(0,r.y-220),width:560,height:470}});
await b.close();})();
