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
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(1800);
console.log('EPS',JSON.stringify(await p.evaluate(()=>({n:document.querySelectorAll('#dialog .ep').length,
  bars:[].slice.call(document.querySelectorAll('#dialog .epbar div')).map(x=>x.style.width),
  pct:[].slice.call(document.querySelectorAll('#dialog .eppct')).map(x=>x.textContent),
  mark:document.querySelectorAll('#dialog .epmark').length,
  back:document.querySelectorAll('#dialog .epback').length,
  txt:(document.querySelector('#dialog .ep.next')||document.querySelector('#dialog .ep')).textContent.slice(0,60)}))));
await p.screenshot({path:OUT+'t49-eps.png'});
await p.evaluate(()=>{document.querySelector('#dialog .ep').click();});await sleep(3000);
await p.evaluate(()=>{const a=window.__app;a.showCtl();});await sleep(500);
await p.evaluate(()=>{document.getElementById('c_sl').click();});await sleep(900);
console.log('SLEEP',JSON.stringify(await p.evaluate(()=>({open:!document.getElementById('tracks').classList.contains('hidden'),
  rows:[].slice.call(document.querySelectorAll('#tracks .opt')).map(x=>x.textContent.trim()).slice(0,10)}))));
await p.screenshot({path:OUT+'t49-sleep.png'});
await p.evaluate(()=>{var r=[].slice.call(document.querySelectorAll('#tracks .opt')).filter(x=>/30 minutes/.test(x.textContent))[0];if(r)r.click();});
await sleep(800);
console.log('AFTER',JSON.stringify(await p.evaluate(()=>({btn:document.getElementById('c_sl').textContent,psleep:document.getElementById('psleep').textContent}))));
await p.screenshot({path:OUT+'t49-sleep30.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
