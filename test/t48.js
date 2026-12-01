const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.play([a.st.data.movies[0]],0);});await sleep(3000);
await p.evaluate(()=>{document.getElementById('video').currentTime=30;});await sleep(400);
await p.mouse.move(800,700);await p.mouse.move(820,710);await sleep(400);
await p.screenshot({path:'/downloads/t48-mousebar.png'});
await sleep(4300);
await p.screenshot({path:'/downloads/t48-clean.png'});
console.log('CLEAN',JSON.stringify(await p.evaluate(()=>({x:getComputedStyle(document.getElementById('m_close')).display,t:getComputedStyle(document.getElementById('ptitle')).display,ctl:document.getElementById('ctl').classList.contains('hidden')}))));
await b.close();})();
