const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html');
await sleep(900);
console.log('SPLASH',JSON.stringify(await p.evaluate(()=>{const pl=[].slice.call(document.querySelectorAll('.sp-plat .pl'));
 return {n:pl.length,labels:pl.map(x=>x.textContent),y:pl[0]?Math.round(pl[0].getBoundingClientRect().top):0,
  credit:Math.round(document.querySelector('.sp-credit').getBoundingClientRect().top),op:getComputedStyle(document.querySelector('.sp-plat')).opacity};})));
await p.screenshot({path:'/downloads/t39-splash.png'});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const a=window.__app;const m=a.st.data.movies[0];});
console.log('ROWS',JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.row .card');const r=c.getBoundingClientRect();
 const img=c.querySelector('img,.ph').getBoundingClientRect();const t=c.querySelector('.t').getBoundingClientRect();
 const bar=c.querySelector('.bar')?c.querySelector('.bar').getBoundingClientRect():null;
 return {card:[Math.round(r.width),Math.round(r.height)],img:[Math.round(img.width),Math.round(img.height)],
  tTop:Math.round(t.top-r.top),tBot:Math.round(r.bottom-t.bottom),tBg:getComputedStyle(c.querySelector('.t')).backgroundImage.slice(0,50),
  barY:bar?Math.round(bar.top-r.top):null,txt:c.querySelector('.t').textContent};})));
await p.evaluate(()=>{const a=window.__app;document.querySelector('.row .card').focus();});
await sleep(500);await p.screenshot({path:'/downloads/t39-home.png'});
await p.evaluate(()=>{window.__app.showCtl&&0;});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
