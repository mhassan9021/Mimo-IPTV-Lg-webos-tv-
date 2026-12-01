/* 0.9.68: categories, episode progress, Back to the episode list, and a
   stream that picks itself up after a pause or a drop. */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT='/downloads/';
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
  localStorage.setItem('history',JSON.stringify({'s1|e911':{id:'e911',name:'S1 E1',type:'episode',show:'Breaking Bad',season:1,ep:1,seriesId:301,t:Date.now(),pos:600,dur:2700}}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);

/* ---- 1. every category is on the page ---- */
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.st.cat=null;a.st.fromRows=false;a.render();});
await sleep(600);
console.log('MOVIE CHIPS',JSON.stringify(await p.evaluate(()=>[].slice.call(document.querySelectorAll('.catrow .cchip')).map(x=>x.textContent.trim()))));
await p.screenshot({path:OUT+'t30-cats.png'});
await p.evaluate(()=>{[].slice.call(document.querySelectorAll('.catrow .cchip')).filter(x=>/Kids VOD/.test(x.textContent))[0].click();});
await sleep(2000);
console.log('KIDS GRID',JSON.stringify(await p.evaluate(()=>({title:(document.querySelector('.gridwrap h2')||{}).textContent,n:document.querySelectorAll('.gridin .card').length,view:window.__app.st.view}))));
await p.screenshot({path:OUT+'t30-catgrid.png'});

await p.evaluate(()=>{const a=window.__app;a.st.tab='series';a.st.view='rows';a.st.cat=null;a.st.fromRows=false;a.render();});
await sleep(600);
console.log('SERIES CHIPS',JSON.stringify(await p.evaluate(()=>[].slice.call(document.querySelectorAll('.catrow .cchip')).map(x=>x.textContent.trim()))));
await p.evaluate(()=>{[].slice.call(document.querySelectorAll('.catrow .cchip')).filter(x=>/Drama Series/.test(x.textContent))[0].click();});
await sleep(2000);
console.log('DRAMA GRID',JSON.stringify(await p.evaluate(()=>({title:(document.querySelector('.gridwrap h2')||{}).textContent,n:document.querySelectorAll('.gridin .card').length}))));

/* ---- 2. episode list: progress on every episode ---- */
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(2000);
console.log('EPS',JSON.stringify(await p.evaluate(()=>({n:document.querySelectorAll('#dialog .ep').length,
  bars:[].slice.call(document.querySelectorAll('#dialog .epprog div')).map(x=>x.style.width),
  pct:[].slice.call(document.querySelectorAll('#dialog .eplft')).map(x=>x.textContent),
  left:[].slice.call(document.querySelectorAll('#dialog .epleft')).map(x=>x.textContent)}))));
await p.screenshot({path:OUT+'t30-eps.png'});

/* ---- 3. play an episode, then Back must return to that list ---- */
await p.evaluate(()=>{document.querySelector('#dialog .ep').click();});
await sleep(3500);
console.log('PLAYING',JSON.stringify(await p.evaluate(()=>({open:!document.getElementById('player').classList.contains('hidden'),src:document.getElementById('video').currentSrc.slice(-24),paused:document.getElementById('video').paused,ct:Math.round(document.getElementById('video').currentTime)}))));
await p.evaluate(()=>{const a=window.__app;a.showCtl();});
await sleep(700);
console.log('CTL',JSON.stringify(await p.evaluate(()=>{const c=document.getElementById('ctl'),big=document.getElementById('c_big');
  return {vis:!c.classList.contains('hidden'),big:big&&big.textContent,fill:getComputedStyle(document.getElementById('cfill')).backgroundColor,
    ttl:document.getElementById('ctitle').textContent,meta:document.getElementById('cmeta').textContent,
    icons:[].slice.call(document.querySelectorAll('#cbtns .cb')).map(x=>x.textContent)};})));
await p.screenshot({path:OUT+'t30-player.png'});
/* first Back hides the controls, second Back closes the player */
await p.evaluate(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:27,which:27,bubbles:true}));});
await sleep(400);
await p.evaluate(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{keyCode:27,which:27,bubbles:true}));});
await sleep(2500);
console.log('AFTER BACK',JSON.stringify(await p.evaluate(()=>({player:!document.getElementById('player').classList.contains('hidden'),
  dlg:!document.getElementById('dialog').classList.contains('hidden'),eps:document.getElementById('dialog').classList.contains('eps'),
  focused:(document.activeElement&&(document.activeElement.className||document.activeElement.tagName)),
  pct:[].slice.call(document.querySelectorAll('#dialog .eplft')).map(x=>x.textContent)}))));
await p.screenshot({path:OUT+'t30-back.png'});

/* ---- 4. a paused or dropped stream picks itself up ---- */
await p.evaluate(()=>{const a=window.__app;a.closeDialog();const m=a.st.data.movies[0];a.play([m],0);});
await sleep(4000);
console.log('VOD',JSON.stringify(await p.evaluate(()=>({ct:document.getElementById('video').currentTime,rs:document.getElementById('video').readyState,paused:document.getElementById('video').paused}))));
await p.evaluate(()=>{const v=document.getElementById('video');v.dispatchEvent(new Event('error'));});
await sleep(3500);
console.log('AFTER ERROR',JSON.stringify(await p.evaluate(()=>({ct:Math.round(document.getElementById('video').currentTime),paused:document.getElementById('video').paused,reloads:window.__app.player.vodReloads,osd:document.getElementById('osd').textContent.slice(0,50)}))));
await p.evaluate(()=>{window.__app.player.pauseAt=Date.now()-70000;document.getElementById('video').dispatchEvent(new Event('play'));});
await sleep(3000);
console.log('AFTER LONG PAUSE',JSON.stringify(await p.evaluate(()=>({ct:Math.round(document.getElementById('video').currentTime),paused:document.getElementById('video').paused,reloads:window.__app.player.vodReloads}))));
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
