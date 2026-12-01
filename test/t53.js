const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
/* history as an older build wrote it: no thumb, no logo, and a show the library does not know */
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
 const hist={};
 hist['|s1|e911']={id:'e911',name:'Breaking Bad  ·  S1 E1',show:'Breaking Bad',season:1,ep:1,type:'episode',url:'http://127.0.0.1:8099/series/u/pw/911.mp4',logo:'',t:Date.now(),pos:300,dur:2700};
 hist['|s1|e-unknown']={id:'e-unknown',name:'Some Show  ·  S2 E4',show:'Some Show Nobody Knows',season:2,ep:4,type:'episode',url:'http://127.0.0.1:8099/series/u/pw/999.mp4',logo:'',t:Date.now()+5000,pos:120,dur:1800};
 localStorage.setItem('history',JSON.stringify(hist));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const hero=()=>p.evaluate(()=>{const h=document.querySelector('#content .hero');if(!h)return{hero:false};
 const bg=h.querySelector('.bg');
 return{title:(h.querySelector('h1')||{}).textContent||'',img:bg?(bg.style.backgroundImage||'').slice(0,110):'',
  poster:bg?bg.classList.contains('poster'):false,artless:bg?bg.classList.contains('artless'):false,
  bgc:bg?getComputedStyle(bg).backgroundImage.slice(0,80):''};});
console.log('HERO_UNKNOWN',JSON.stringify(await hero()));
await p.screenshot({path:'/downloads/t53-hero-artless.png'});
/* drop the unknown show and let the Breaking Bad entry become the hero */
await p.evaluate(()=>{const h=JSON.parse(localStorage.getItem('history'));delete h['|s1|e-unknown'];localStorage.setItem('history',JSON.stringify(h));window.__app.render();});
await sleep(1500);
console.log('HERO_SERIES',JSON.stringify(await hero()));
await p.screenshot({path:'/downloads/t53-hero-series.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
