const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
 localStorage.setItem('hist',JSON.stringify({}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
// play a movie briefly so it lands in continue watching, then back home
await p.evaluate(async()=>{const a=window.__app;const m=a.st.data.movies[1];a.play([m],0);});
await sleep(5000);
await p.evaluate(()=>{const a=window.__app;a.closePlayer? a.closePlayer():document.getElementById('video').dispatchEvent(new Event('x'));});
await sleep(2500);
await p.evaluate(()=>{const a=window.__app;if(a.go)a.go('home');});await sleep(2500);
console.log('CW',JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.row .card');const r=c.getBoundingClientRect();
 const bar=c.querySelector('.bar'),mn=c.querySelector('.mins'),t=c.querySelector('.t');
 return {has:[!!bar,!!mn],barY:bar?Math.round(bar.getBoundingClientRect().top-r.top):null,
  barH:bar?Math.round(bar.getBoundingClientRect().height):null,
  mnY:mn?Math.round(mn.getBoundingClientRect().top-r.top):null,
  tH:Math.round(t.getBoundingClientRect().height),txt:c.querySelector('.t').textContent.slice(0,20)};})));
await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.row .card').focus();});await sleep(500);
await p.screenshot({path:'/downloads/t40-cw.png'});
await p.evaluate(()=>{localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.screenshot({path:'/downloads/t40-ar-rows.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
