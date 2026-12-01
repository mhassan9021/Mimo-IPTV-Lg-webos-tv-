const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const S=window.Prayer.state;
 if(!S.times)S.times={Fajr:"05:02",Sunrise:"06:34",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"};
 window.__app.st.tab='prayer';window.__app.st.view='rows';window.__app.render();});
await sleep(1200);
const before=await p.evaluate(()=>({tab:window.__app.st.tab,cls:document.body.className,clock:getComputedStyle(document.getElementById('clock')).display}));
await p.evaluate(()=>{var ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=461;ev.which=461;document.dispatchEvent(ev);});
await sleep(1200);
const after=await p.evaluate(()=>({tab:window.__app.st.tab,cls:document.body.className,clock:getComputedStyle(document.getElementById('clock')).display,
 quranVisible:!!document.querySelector('.quranpage,.qpage,#quranpage,.qwrap')}));
console.log(JSON.stringify({before,after,errs:errs.slice(0,3)}));
await b.close();})();
