const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const port of [8101,8100]){
  const p=await b.newPage();await p.setViewport({width:1366,height:768});
  await p.setRequestInterception(true);let ext=0;
  p.on('request',r=>{const u=r.url();if(!/127\.0\.0\.1/.test(u)){ext++;setTimeout(()=>{try{r.abort()}catch(e){}},3000);}else r.continue();});
  await p.goto('http://127.0.0.1:'+port+'/index.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
  const t1=Date.now();await p.goto('http://127.0.0.1:'+port+'/index.html?nogate',{waitUntil:'domcontentloaded'});
  let t=null;for(let i=0;i<600;i++){const gone=await p.evaluate(()=>{const s=document.getElementById('splash');return !s||s.style.display==='none'||s.classList.contains('out')});if(gone){t=Date.now()-t1;break;}await sleep(100);}
  await sleep(3000);const cnt=await p.evaluate(()=>window.__app&&__app.st.data?[__app.st.data.live.length,__app.st.data.movies.length,__app.st.data.series.length]:null);console.log('counts',cnt);const m=await p.metrics();
  console.log(port,'splash gone ms',t,'ext',ext,'scriptSec',m.ScriptDuration.toFixed(2),'layoutSec',m.LayoutDuration.toFixed(2),'nodes',m.Nodes);
  await p.close();}
await b.close();})();
