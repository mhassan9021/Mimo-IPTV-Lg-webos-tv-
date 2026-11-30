const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en','ar']){const p=await b.newPage();
await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.render();});await sleep(2500);
console.log(L,JSON.stringify(await p.evaluate(()=>{const r=document.getElementById('navback').getBoundingClientRect(),f=document.getElementById('navfs').getBoundingClientRect(),c=document.getElementById('clock').getBoundingClientRect();return [r.left,r.right,f.left,f.right,c.left,c.right].map(Math.round)})));
await p.screenshot({path:'/downloads/t6-'+L+'.png',clip:{x:0,y:0,width:1600,height:120}});await p.close();}
await b.close();})();
