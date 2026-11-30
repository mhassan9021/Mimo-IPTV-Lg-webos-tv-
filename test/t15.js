const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en','ar']){const p=await b.newPage();await p.setViewport({width:1600,height:900});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
console.log(L,'clock',await p.evaluate(()=>document.querySelector('#clock .ct').textContent));
await p.evaluate(()=>{const a=window.__app;a.st.secNow='clock';a.st.tab='settings';a.render();});await sleep(800);
console.log('cards',await p.evaluate(()=>document.querySelectorAll('.ccard').length));
await p.screenshot({path:'/downloads/t15-city-'+L+'.png'});
if(L==='en'){await p.evaluate(()=>{const a=window.__app;a.st.secNow='profiles';a.st.tab='settings';a.render();});await sleep(800);
 console.log('focus',await p.evaluate(()=>document.activeElement&&document.activeElement.textContent));
 await p.screenshot({path:'/downloads/t15-prof.png',clip:{x:0,y:0,width:1600,height:600}});
 await p.evaluate(()=>{const a=window.__app;a.st.secNow='clock';a.render();});await sleep(500);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(e=>/12-hour/.test(e.textContent));b.click();});await sleep(400);
 console.log('after toggle',await p.evaluate(()=>[JSON.parse(localStorage.prefs).timeFmt,document.querySelector('#clock .ct').textContent]));}
console.log(JSON.stringify(errs));await p.close();}
await b.close();})();
