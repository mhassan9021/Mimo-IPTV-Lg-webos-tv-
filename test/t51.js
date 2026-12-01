const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{const x=m.text();if(x.indexOf('MD')===0)console.log('  console:',x);});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{window.__md=0;const v=document.getElementById('video');v.addEventListener('loadedmetadata',()=>{window.__md++;});v.addEventListener('emptied',()=>{window.__emp=(window.__emp||0)+1;});v.addEventListener('loadstart',()=>{window.__ls=(window.__ls||0)+1;});});
const state=()=>p.evaluate(()=>({md:window.__md||0,emp:window.__emp||0,ls:window.__ls||0,src:((document.getElementById('video').currentSrc||'').split('/').slice(-1)[0]),ct:Math.round(document.getElementById('video').currentTime),dur:Math.round(document.getElementById('video').duration)||0,
  id:(window.__app.player.items[window.__app.player.idx]||{}).id,idx:window.__app.player.idx,
  pending:window.__app.player.pendingSeek,osd:(document.getElementById('osd')||{}).textContent||''}));
/* open the series and play episode 1, with its own saved progress already there */
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(1500);
await p.evaluate(()=>{const a=window.__app;const it=a.player.items&&null;const eps=[];const dlg=document.querySelectorAll('#dialog .ep');});
await p.evaluate(()=>{window.__seed=function(){const a=window.__app;const eps=document.querySelectorAll('#dialog .ep');return eps.length;};});
await p.evaluate(()=>{document.querySelector('#dialog .ep').click();});await sleep(2500);
console.log('EP1_START',JSON.stringify(await state()));
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);
await p.evaluate(()=>{const v=document.getElementById('video');v.currentTime=300;window.__app.saveProgress();});await sleep(400);
console.log('EP1_SEEK',JSON.stringify(await state()));
/* next: episode 2 has no progress of its own, so it must start at 0 */
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);
await p.evaluate(()=>{document.getElementById('c_nx').click();});await sleep(3000);
console.log('NEXT',JSON.stringify(await state()));
/* prev: episode 1 must come back to its own saved position */
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);
await p.evaluate(()=>{document.getElementById('c_pv').click();});await sleep(3500);
console.log('PREV',JSON.stringify(await state()));
/* next into an episode that has its own saved progress must resume it */
await p.evaluate(()=>{const a=window.__app;const it=a.player.items[a.player.idx+1];window.Store.touch(it,240,1800);a.showCtl();});await sleep(400);
await p.evaluate(()=>{document.getElementById('c_nx').click();});await sleep(3500);
console.log('NEXT_SAVED',JSON.stringify(await state()));
/* hero backdrop after leaving the player */
await p.evaluate(()=>{window.__app.closePlayer();});await sleep(2500);
console.log('HERO',JSON.stringify(await p.evaluate(()=>{const h=document.querySelector('#content .hero');if(!h)return{hero:false};
  const bg=h.querySelector('.bg'),cs=bg?getComputedStyle(bg):null;
  return{hero:true,img:bg?(bg.style.backgroundImage||'').slice(0,100):'',op:cs?cs.opacity:'',poster:bg?bg.classList.contains('poster'):false,
   title:(h.querySelector('h1')||{}).textContent||''};})));
await p.screenshot({path:'/downloads/t51-hero.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
