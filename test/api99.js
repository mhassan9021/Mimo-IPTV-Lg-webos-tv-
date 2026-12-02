const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const R=await p.evaluate(()=>({keys:Object.keys(window.__app||{}),
  settingsTabs:[...document.querySelectorAll('[data-tab="sources"]')].length,
  q:document.querySelectorAll('#content input').length}));
console.log(JSON.stringify(R));
// settings panels: click the sources tab and list buttons
await p.evaluate(()=>{document.querySelector('[data-tab="sources"]').click();});
await sleep(2000);
const S=await p.evaluate(()=>({btns:[...document.querySelectorAll('#content .btn,#content .row2,#content button')].map(b=>(b.textContent||'').trim().slice(0,28)).slice(0,30),
  heads:[...document.querySelectorAll('#content h2,#content h3')].map(h=>h.textContent.trim()).slice(0,10)}));
console.log(JSON.stringify(S));
await p.screenshot({path:'/downloads/audit-settings.png'});
await b.close();})();
