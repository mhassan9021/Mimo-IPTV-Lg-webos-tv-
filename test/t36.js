const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.st.cat=null;a.st.fromRows=false;a.render();});
await sleep(1200);
console.log('CARD',JSON.stringify(await p.evaluate(()=>{const c=document.querySelectorAll('#content .rows .row')[1].querySelectorAll('.card')[1];
  c.focus({preventScroll:true});const r=c.getBoundingClientRect();const img=c.querySelector('img');
  return {w:Math.round(r.width),h:Math.round(r.height),imgH:img?Math.round(img.getBoundingClientRect().height):0,
    cap:(c.querySelector('.t')||{}).textContent,capTop:Math.round((c.querySelector('.t')||{getBoundingClientRect:()=>({top:0})}).getBoundingClientRect().top-r.top)};})));
await sleep(300);await p.screenshot({path:'/downloads/t36-rows.png'});
await p.evaluate(()=>{const a=window.__app;a.st.tab='home';a.render();});
await sleep(1500);await p.screenshot({path:'/downloads/t36-home.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
