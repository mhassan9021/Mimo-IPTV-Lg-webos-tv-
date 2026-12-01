const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.play([a.st.data.movies[0]],0);});await sleep(3500);
const ct=()=>p.evaluate(()=>+document.getElementById('video').currentTime.toFixed(2));
await p.evaluate(()=>{const v=document.getElementById('video');v.currentTime=30;});await sleep(600);
await p.mouse.move(800,700);await p.mouse.move(810,705);await sleep(500);
const t0=await ct();
await p.click('#m_rw');await sleep(500);const t1=await ct();
await p.click('#m_ff');await sleep(500);const t2=await ct();
await p.keyboard.press('ArrowLeft');await sleep(400);const t3=await ct();
await p.keyboard.press('ArrowRight');await sleep(400);const t4=await ct();
console.log('SEEK',JSON.stringify({t0,t1,t2,t3,t4,d1:+(t1-t0).toFixed(2),d2:+(t2-t1).toFixed(2),d3:+(t3-t2).toFixed(2),d4:+(t4-t3).toFixed(2)}));
console.log('BAR',JSON.stringify(await p.evaluate(()=>{const m=document.getElementById('mbar');const b1=m.querySelector('#m_pv');
 return {on:m.classList.contains('on'),color:getComputedStyle(b1).color,ctlHidden:document.getElementById('ctl').classList.contains('hidden'),
  x:getComputedStyle(document.getElementById('m_close')).display,title:getComputedStyle(document.getElementById('ptitle')).display};})));
await p.screenshot({path:'/downloads/t47-bar.png'});
await sleep(4200);
console.log('AFTERHIDE',JSON.stringify(await p.evaluate(()=>({bar:document.getElementById('mbar').classList.contains('on'),
  x:getComputedStyle(document.getElementById('m_close')).display,title:getComputedStyle(document.getElementById('ptitle')).display,
  ctl:document.getElementById('ctl').classList.contains('hidden')}))));
await p.screenshot({path:'/downloads/t47-clean.png'});
await p.mouse.move(700,600);await sleep(600);
console.log('AGAIN',JSON.stringify(await p.evaluate(()=>({bar:document.getElementById('mbar').classList.contains('on'),x:getComputedStyle(document.getElementById('m_close')).display}))));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
