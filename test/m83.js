const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.render();});await sleep(2500);
console.log(JSON.stringify(await p.evaluate(()=>[].slice.call(document.querySelectorAll('.row')).slice(0,3).map(r=>({t:(r.querySelector('h2')||{}).textContent,top:Math.round(r.getBoundingClientRect().top),h:Math.round(r.getBoundingClientRect().height),strip:Math.round((r.querySelector('.strip')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height),cards:r.querySelectorAll('.card').length})))));
console.log(JSON.stringify(await p.evaluate(()=>{const m=document.querySelector('.hero .meta');return {txt:m.textContent,dir:getComputedStyle(m).direction};})));
await b.close();})();
