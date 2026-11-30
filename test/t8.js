const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en','ar']){const p=await b.newPage();await p.setViewport({width:1600,height:900});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'MohamedAhmedHassan',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
console.log(L,await p.evaluate(()=>document.querySelector('#clock .cd').textContent+' | '+document.getElementById('who').textContent));
await p.screenshot({path:'/downloads/t8-'+L+'.png',clip:{x:0,y:0,width:900,height:200}});
if(L==='en'){await p.evaluate(()=>{const s=JSON.parse(localStorage.prefs);s.lang='ar';localStorage.prefs=JSON.stringify(s);});}
await p.close();}
await b.close();})();
