const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{document.querySelector('[data-tab="movies"]').click();});await sleep(2500);
await p.evaluate(()=>{var a=window.__app;a.openCat('All categories',(a.st.data.movies||[]));});await sleep(2500);
const before=await p.evaluate(()=>({view:window.__app.st.view,top:document.getElementById('content').scrollTop,h:document.querySelectorAll('.gridin .card').length}));
await p.mouse.move(960,600);
for(let i=0;i<5;i++){await p.mouse.wheel({deltaY:220});await sleep(120);}
await sleep(400);
const after=await p.evaluate(()=>({top:Math.round(document.getElementById('content').scrollTop),
  maxScroll:Math.round(document.getElementById('content').scrollHeight-document.getElementById('content').clientHeight)}));
// focus the last tile via keyboard End-ish: focus last card directly
const foc=await p.evaluate(()=>{const cs=[...document.querySelectorAll('.gridin .card')];const last=cs[cs.length-1];last.focus();return true;});
await sleep(600);
const vis=await p.evaluate(()=>{const cs=[...document.querySelectorAll('.gridin .card')];const last=cs[cs.length-1];
 const r=last.getBoundingClientRect(),c=document.getElementById('content').getBoundingClientRect();
 return {inView:r.bottom<=c.bottom+2&&r.top>=c.top-2,top:Math.round(document.getElementById('content').scrollTop)};});
await p.screenshot({path:'/downloads/grid99.png'});
console.log(JSON.stringify({before,after,vis,errs:errs.slice(0,2)}));
await b.close();})();
