const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;const m=a.st.data.movies[0];a.play([m],0);});
await sleep(4000);
await p.evaluate(()=>{const v=document.getElementById('video');v.currentTime=8;window.__app.showCtl();});
await sleep(800);
console.log('BAR',JSON.stringify(await p.evaluate(()=>{const g=id=>document.getElementById(id);
 return {cur:g('ccur').textContent,rem:g('cdur').textContent,fill:getComputedStyle(g('cfill')).backgroundImage.slice(0,60),
  rs:g('c_rs')&&g('c_rs').style.display,icons:[].slice.call(document.querySelectorAll('#cbtns .cb')).map(x=>x.textContent),
  big:getComputedStyle(g('c_big')).backgroundColor};})));
await p.screenshot({path:'/downloads/t37-bar.png'});
await p.evaluate(()=>{document.getElementById('c_rs').click();});
await sleep(1200);
console.log('RESTART',JSON.stringify(await p.evaluate(()=>({ct:+document.getElementById('video').currentTime.toFixed(1),paused:document.getElementById('video').paused}))));
await p.evaluate(()=>{document.getElementById('player').dispatchEvent(new MouseEvent('mousemove',{bubbles:true}));});
await sleep(700);await p.screenshot({path:'/downloads/t37-mouse.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
