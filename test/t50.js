const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(1500);
await p.evaluate(()=>{document.querySelector('#dialog .ep').click();});await sleep(3000);
await p.evaluate(()=>{document.getElementById('video').currentTime=60;});await sleep(800);
console.log('BEFORE',JSON.stringify(await p.evaluate(()=>({ct:Math.round(document.getElementById('video').currentTime),
  idx:window.__app.player.idx,items:window.__app.player.items.length,id:window.__app.player.items[window.__app.player.idx].id}))));
await p.evaluate(()=>{const a=window.__app;a.showCtl();});
await sleep(400);
await p.evaluate(()=>{document.getElementById('c_nx').click();});await sleep(3000);
console.log('AFTER NEXT',JSON.stringify(await p.evaluate(()=>({ct:Math.round(document.getElementById('video').currentTime),
  idx:window.__app.player.idx,id:window.__app.player.items[window.__app.player.idx].id,
  pending:window.__app.player.pendingSeek,last:window.__app.player.lastPos}))));
await p.evaluate(()=>{document.getElementById('video').currentTime=45;});await sleep(600);
await p.evaluate(()=>{document.getElementById('c_pv').click();});await sleep(3000);
console.log('AFTER PREV',JSON.stringify(await p.evaluate(()=>({ct:Math.round(document.getElementById('video').currentTime),
  idx:window.__app.player.idx,id:window.__app.player.items[window.__app.player.idx].id}))));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
