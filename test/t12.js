const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const port of [8101,8100]){
 for(const run of ['cold','warm']){
  const p=await b.newPage();await p.setViewport({width:1366,height:768});
  const reqs=[];const t0=Date.now();
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url();const ext=!/127\.0\.0\.1/.test(u);reqs.push([Date.now()-t0,ext?'EXT':'loc',u.slice(0,70)]);
    if(ext){setTimeout(()=>{try{r.abort()}catch(e){}},3000);} else r.continue();});
  if(run==='cold'){await p.goto('http://127.0.0.1:'+port+'/index.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});reqs.length=0;}
  const t1=Date.now();
  await p.goto('http://127.0.0.1:'+port+'/index.html?nogate',{waitUntil:'domcontentloaded'});
  let t=null;for(let i=0;i<100;i++){const gone=await p.evaluate(()=>{const s=document.getElementById('splash');return !s||s.style.display==='none'||s.classList.contains('out')});if(gone){t=Date.now()-t1;break;}await sleep(100);}
  const ext=reqs.filter(r=>r[1]==='EXT'&&r[0]<(t||99999)+0);
  console.log(port,run,'splash gone ms',t,'ext reqs before:',ext.length,'total reqs',reqs.length);
  if(run==='cold')console.log(ext.slice(0,8).map(r=>r.join(' ')).join('\n'));
  await p.close();}}
await b.close();})();
