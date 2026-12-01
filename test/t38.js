const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;const c=a.st.data.live[0];a.play([c],0);});
await sleep(3500);
await p.evaluate(()=>{window.__app.showCtl();});await sleep(800);
console.log('LIVE',JSON.stringify(await p.evaluate(()=>{const g=id=>document.getElementById(id);
 return {dir:document.documentElement.dir,cur:g('ccur').textContent,rem:g('cdur').textContent,rs:g('c_rs').style.display,
  seek:getComputedStyle(g('c_seek')).display,title:g('ctitle').textContent};})));
await p.screenshot({path:'/downloads/t38-live-ar.png'});
await p.evaluate(()=>{const a=window.__app;a.closePlayer&&a.closePlayer();});await sleep(1500);
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series[0];a.openSeries?a.openSeries(s):a.play([s],0);});await sleep(2500);
await p.screenshot({path:'/downloads/t38-ar-home.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
