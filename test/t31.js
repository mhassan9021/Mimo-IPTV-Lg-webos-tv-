/* 0.9.68: splash line animation + the two player skins (remote overlay and mouse bar). */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
/* splash: the line must move with transform, never with margin */
const pr=p.goto('http://127.0.0.1:8100/index.html?nogate');
await sleep(250);
console.log('SPLASH',JSON.stringify(await p.evaluate(()=>{const i=document.querySelector('.sp-line i');if(!i)return {none:1};
  const cs=getComputedStyle(i);return {anim:cs.animationName,dur:cs.animationDuration,tf:cs.transform,ml:cs.marginLeft};})));
await p.screenshot({path:'/downloads/t31-splash.png'});
await pr;await sleep(4000);
await p.evaluate(()=>{const a=window.__app;const m=a.st.data.movies[0];a.play([m],0);});
await sleep(3000);
await p.evaluate(()=>{window.__app.showCtl();});
await sleep(600);
await p.screenshot({path:'/downloads/t31-player.png'});
await p.evaluate(()=>{document.getElementById('player').dispatchEvent(new MouseEvent('mousemove',{bubbles:true}));});
await sleep(800);
console.log('MBAR',JSON.stringify(await p.evaluate(()=>{const m=document.getElementById('mbar');return {on:m&&m.classList.contains('on'),labels:[].slice.call(m?m.querySelectorAll('button'):[]).map(x=>x.textContent)};})));
await p.screenshot({path:'/downloads/t31-mousebar.png'});
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
