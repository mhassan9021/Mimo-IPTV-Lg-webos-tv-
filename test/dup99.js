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
const R=await p.evaluate(()=>{
 const hs=[...document.querySelectorAll('.rows h2')].map(h=>h.textContent.trim());
 const dup=hs.filter((t,i)=>hs.indexOf(t)!==i);
 const hero=document.querySelector('.hero');
 const heroName=hero?((hero.querySelector('h1')||{}).textContent||''):null;
 return {n:hs.length,dup,hero:!!hero,heroName,hs:hs.slice(0,12)};});
await p.screenshot({path:'/downloads/dup99.png'});
console.log(JSON.stringify(R),errs.slice(0,2));
await b.close();})();
