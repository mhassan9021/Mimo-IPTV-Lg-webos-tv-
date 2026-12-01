const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.st.tab='matches';a.st.view='rows';a.render();});await sleep(2500);
const m=await p.evaluate(()=>{const rows=Array.prototype.slice.call(document.querySelectorAll(".mtf,.mtchips"));
 return{count:rows.length,rows:rows.map(r=>{const b=r.getBoundingClientRect();const cs=getComputedStyle(r);
  return{bg:cs.backgroundColor,radius:cs.borderRadius,left:Math.round(b.left),right:Math.round(b.right),
   over:Math.round(b.right)-1920,scrollW:r.scrollWidth,clientW:r.clientWidth,ovf:cs.overflowX};})};});
console.log('MTCHIPS',JSON.stringify(m));
await p.screenshot({path:'/downloads/t63-matches.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
