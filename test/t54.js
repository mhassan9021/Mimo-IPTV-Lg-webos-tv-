const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
/* a list of three episodes, so prev/next exist */
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});await sleep(1500);
await p.evaluate(()=>{document.querySelector('#dialog .ep').click();});await sleep(2500);
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);
await p.mouse.move(800,430);await sleep(500);
const bar=()=>p.evaluate(()=>{const g=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();
  return{svg:!!e.querySelector('svg'),color:getComputedStyle(e.querySelector('svg')||e).color,disp:getComputedStyle(e).display,w:Math.round(r.width)}};
 return{pv:g('m_pv'),nx:g('m_nx'),pp:g('m_pp'),cl:g('m_close'),fs:g('m_fs')};});
console.log('BAR_LIST',JSON.stringify(await bar()));
await p.screenshot({path:'/downloads/t54-bar-svg.png'});
/* a single-item list: prev/next must be hidden, not dead */
await p.evaluate(()=>{const a=window.__app;a.closePlayer();const m=a.st.data.movies[0];a.play([m],0);});await sleep(2500);
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);
await p.mouse.move(800,430);await sleep(500);
console.log('BAR_SINGLE',JSON.stringify(await bar()));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
