const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1280,height:1000,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8100/docs/install.html');await sleep(800);
await p.click('.dev[data-dev="windows"]');await sleep(600);
console.log('DL',JSON.stringify(await p.evaluate(()=>{const a=[].slice.call(document.querySelectorAll('#p-windows .dlrow a'));
 return a.map(x=>[x.textContent.trim().replace(/\s+/g,' '),x.getAttribute('href').split('/').pop(),Math.round(x.getBoundingClientRect().width)]);})));
const el=await p.$('#p-windows');await el.screenshot({path:'/downloads/t45-install.png'});
await p.click('#langbtn');await sleep(400);
const el2=await p.$('#p-windows');await el2.screenshot({path:'/downloads/t45-install-en.png'});
console.log('EN',JSON.stringify(await p.evaluate(()=>[].slice.call(document.querySelectorAll('#p-windows .dlrow a')).map(x=>x.textContent.trim().replace(/\s+/g,' ')))));
await p.screenshot({path:'/downloads/t45-page.png',fullPage:false});
await b.close();})();
