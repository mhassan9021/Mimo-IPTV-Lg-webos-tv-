/* 0.9.68 Arabic check: category chips, episode progress and the player overlay in RTL. */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));
  localStorage.setItem('history',JSON.stringify({'s1|e911':{id:'e911',name:'S1 E1',type:'episode',show:'Breaking Bad',season:1,ep:1,seriesId:301,t:Date.now(),pos:600,dur:2700}}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.st.cat=null;a.st.fromRows=false;a.render();});
await sleep(800);
console.log('AR CHIPS',JSON.stringify(await p.evaluate(()=>[].slice.call(document.querySelectorAll('.catrow h2,.catrow .cchip')).map(x=>x.textContent.trim()))));
await p.screenshot({path:'/downloads/t33-ar-cats.png'});
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(2000);
console.log('AR EPS',JSON.stringify(await p.evaluate(()=>({pct:[].slice.call(document.querySelectorAll('#dialog .eplft')).map(x=>x.textContent),
  left:[].slice.call(document.querySelectorAll('#dialog .epleft')).map(x=>x.textContent),
  cue:(document.querySelector('#dialog .epcue')||{}).textContent}))));
await p.screenshot({path:'/downloads/t33-ar-eps.png'});
await p.evaluate(()=>{const a=window.__app;a.closeDialog();const m=a.st.data.movies[0];a.play([m],0);});
await sleep(3000);
await p.evaluate(()=>{window.__app.showCtl();});
await sleep(700);
await p.screenshot({path:'/downloads/t33-ar-player.png'});
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
