const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
let reqs=0;p.on('request',r=>{if(/player_api\.php/.test(r.url()))reqs++;});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},process.env.LANGX||'en');
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
await p.evaluate(()=>{window.__app.st.tab='settings';window.__app.st.view='rows';window.__app.render();});
await sleep(1500);
const rail=await p.evaluate(()=>{var a=document.querySelectorAll('.ritem');var out=[];for(var i=0;i<a.length;i++)out.push(a[i].textContent.trim());return out;});
console.log('rail',JSON.stringify(rail));
const opened=await p.evaluate(()=>{var a=document.querySelectorAll('.ritem');for(var i=0;i<a.length;i++){if(/Maintenance|الصيانة/.test(a[i].textContent)){a[i].click();return true;}}if(a[14]){a[14].click();return 'idx';}return false;});
await sleep(1200);
const has=await p.evaluate(()=>({btn:(document.querySelector('.scard .btn')||{}).textContent,bar:!!document.querySelector('.audbar'),line:(document.querySelector('.scard .ssub:last-of-type')||{}).textContent}));
console.log('opened',opened,JSON.stringify(has));
reqs=0;
await p.evaluate(()=>{var b=document.querySelector('.scard .btn');if(b)b.click();});
for(let i=0;i<14;i++){
  await sleep(1500);
  const s=await p.evaluate(()=>({running:(window.Audit.state()||{}).running,stage:(window.Audit.state()||{}).stage,cursor:(window.Audit.state()||{}).cursor,total:(((window.Audit.state()||{}).series)||[]).length,line:Array.prototype.map.call(document.querySelectorAll('.scard .ssub'),e=>e.textContent).join(' || '),btn:(document.querySelector('.scard .btn')||{}).textContent,rows:document.querySelectorAll('.audrow').length}));
  console.log(i,JSON.stringify(s),'reqs',reqs);
  if(s.stage==='done')break;
}
const final=await p.evaluate(()=>({line:Array.prototype.map.call(document.querySelectorAll('.scard .ssub'),e=>e.textContent).join(' || '),rows:Array.prototype.map.call(document.querySelectorAll('.audrow'),e=>e.textContent).slice(0,6),btn:(document.querySelector('.scard .btn')||{}).textContent,counts:(window.Audit.state()||{}).counts}));
console.log('FINAL',JSON.stringify(final));
await p.screenshot({path:process.env.SHOT||'/downloads/audit89-en.png'});
// leaving the pane must stop a run
await p.evaluate(()=>{var b=document.querySelector('.scard .btn');if(b)b.click();});
await sleep(800);
await p.evaluate(()=>{window.__app.st.tab='home';window.__app.render();});
await sleep(600);
console.log('after leave',JSON.stringify(await p.evaluate(()=>({running:(window.Audit.state()||{}).running}))));
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
