const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
/* A: a Continue Watching episode with no art anywhere and a show the library does not know */
await p.evaluate(()=>{const S=window.Store;
 S.touch({id:'e-unknown',name:'Some Show  ·  S2 E4',show:'Some Show Nobody Knows',season:2,ep:4,type:'episode',url:'http://127.0.0.1:8099/series/u/pw/999.mp4',logo:'',thumb:''},120,1800);
 S.touch({id:'e911',name:'Breaking Bad  ·  S1 E1',show:'Breaking Bad',season:1,ep:1,type:'episode',url:'http://127.0.0.1:8099/series/u/pw/911.mp4',logo:'',thumb:''},300,2700);
 window.__app.render();});
await sleep(1800);
const hero=()=>p.evaluate(()=>{const h=document.querySelector('#content .hero');if(!h)return{hero:false};
 const bg=h.querySelector('.bg');
 return{title:(h.querySelector('h1')||{}).textContent||'',img:bg?(bg.style.backgroundImage||'').slice(0,100):'',
  poster:bg?bg.classList.contains('poster'):false,artless:bg?bg.classList.contains('artless'):false,
  bgimg:bg?getComputedStyle(bg).backgroundImage.slice(0,60):''};});
console.log('HERO_ARTLESS',JSON.stringify(await hero()));
await p.screenshot({path:'/downloads/t55-hero-artless.png'});
/* B: drop the unknown show, the Breaking Bad entry becomes the hero and must reuse the series poster */
await p.evaluate(()=>{const h=JSON.parse(localStorage.getItem('history'));Object.keys(h).forEach(k=>{if(k.indexOf('e-unknown')>=0)delete h[k];});localStorage.setItem('history',JSON.stringify(h));window.__app.render();});
await sleep(1500);
console.log('HERO_SERIES',JSON.stringify(await hero()));
await p.screenshot({path:'/downloads/t55-hero-series.png'});
/* C: the sleep sheet has a drawn clock, and the bar button shows it with the running time */
await p.evaluate(()=>{const a=window.__app;a.openSleep();});await sleep(800);
console.log('SLEEP_SHEET',JSON.stringify(await p.evaluate(()=>{const hd=document.querySelector('#tracks .thead');
 const clk=hd?hd.querySelector('svg.clk'):null;
 return{head:(hd||{}).textContent||'',clk:!!clk,stroke:clk?getComputedStyle(clk).color:''};})));
await p.screenshot({path:'/downloads/t55-sleep.png'});
await p.evaluate(()=>{const bs=document.querySelectorAll('#tracks .opt');for(let i=0;i<bs.length;i++){if(/30 minutes/.test(bs[i].textContent)){bs[i].click();break;}}});
await sleep(600);
await p.evaluate(()=>{window.__app.closePanel();window.__app.showCtl();});
await sleep(500);
console.log('BAR_BUTTON',JSON.stringify(await p.evaluate(()=>{const b=document.getElementById('c_sl');
 return{clk:!!(b&&b.querySelector('svg.clk')),text:b?b.textContent.trim():''};})));
await p.screenshot({path:'/downloads/t55-sleepbar.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
