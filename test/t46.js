const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1100,height:900,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8100/docs/install.html');await sleep(700);
await p.click('.dev[data-dev="windows"]');await sleep(500);
const card=await p.evaluateHandle(()=>document.querySelectorAll('#p-windows .card')[1]);
await card.asElement().screenshot({path:'/downloads/t46-dlcard.png'});
await p.evaluate(()=>{document.querySelectorAll('#p-windows .card')[0].style.display='none';});
const sec=await p.$('#p-windows');await sec.screenshot({path:'/downloads/t46-panel-ar.png'});
console.log('ok');await b.close();})();
