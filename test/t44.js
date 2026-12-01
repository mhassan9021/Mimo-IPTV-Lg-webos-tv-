const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.setRequestInterception(true);
p.on('request',r=>{if(/8099/.test(r.url())){setTimeout(()=>{try{r.abort()}catch(e){}},9000);}else r.continue();});
await p.goto('http://127.0.0.1:8100/index.html?nogate');
await sleep(2400);await p.screenshot({path:'/downloads/t44-splash.png'});
console.log('EN',JSON.stringify(await p.evaluate(()=>({spl:!!document.getElementById('splash'),op:getComputedStyle(document.querySelector('.sp-plat')).opacity}))));
await p.evaluate(()=>{localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(2400);
await p.screenshot({path:'/downloads/t44-splash-ar.png'});
await b.close();})();
