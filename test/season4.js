const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const streams=[];p.on('request',r=>{const u=r.url();if(/\/series\/[^/]+\/[^/]+\/[^/]+\.\w+/.test(u))streams.push(u.replace('http://127.0.0.1:8099',''));});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
const S=(id,name)=>({type:'series',id:'s'+id,seriesId:String(id),name:name,logo:'',cat:'Series'});
for(const [id,name] of [[401,'Panel A'],[402,'Panel B'],[403,'Panel C'],[300,'Panel D']]){
  streams.length=0;
  await p.evaluate(s=>{window.__app.episodesDialog(s,null,true);},S(id,name));await sleep(2200);
  // choose season 4 when it exists
  await p.evaluate(()=>{var a=document.querySelectorAll('#dialog .srow');for(var i=0;i<a.length;i++){if(/Season 4/.test(a[i].textContent)){a[i].click();return;}}});
  await sleep(800);
  const rows=await p.evaluate(()=>Array.prototype.map.call(document.querySelectorAll('#dialog .ep'),e=>(e.querySelector('.epbadge')||{}).textContent));
  const clicked=await p.evaluate(()=>{var a=document.querySelectorAll('#dialog .ep');for(var i=0;i<a.length;i++){var b=a[i].querySelector('.epbadge');if(b&&/E10$/.test(b.textContent)){a[i].click();return i;}}return -1;});
  await sleep(2200);
  const src=await p.evaluate(()=>document.getElementById('video').currentSrc||document.getElementById('video').src);
  // neighbours: resolve every row of the season without playing, via the app's own mapping
  const urls=await p.evaluate(s=>{const src=window.__app.st;return null;},S(id,name));
  console.log(JSON.stringify({series:id,rows:rows,clicked,src,streams:streams.slice()}));
  await p.evaluate(()=>{try{window.__app.closePlayer();}catch(e){}});await sleep(500);
  await p.evaluate(()=>{try{window.__app.closeDialog();}catch(e){}});await sleep(300);
}
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
