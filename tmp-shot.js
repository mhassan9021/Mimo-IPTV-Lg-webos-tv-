const puppeteer=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080']});
 const p=await b.newPage();
 await p.setViewport({width:1920,height:1080,deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('PAGE EXC',String(e).slice(0,200)));
 await p.goto('http://localhost:8173/index.html?nogate',{waitUntil:'networkidle2',timeout:60000});
 await sleep(2500);
 await p.evaluate(()=>{var b=Array.from(document.querySelectorAll('button')).find(x=>/Quran/.test(x.textContent||''));if(b)b.click();});
 await sleep(2500);
 await p.evaluate(()=>window.Quran.openMushaf(300));
 await sleep(3000);
 await p.screenshot({path:'/tmp/app300_single.png'});
 await p.evaluate(()=>window.Quran.setSpread(1));
 await sleep(2500);
 await p.screenshot({path:'/tmp/app300_spread.png'});
 // play the first ayah on the page and shoot while it plays
 await p.evaluate(()=>window.Quran.play(18,54));
 await sleep(2500);
 const st=await p.evaluate(()=>window.Quran.state());
 const hl=await p.evaluate(()=>document.querySelectorAll('.mshpg .w.hl').length);
 console.log('playing state',JSON.stringify(st),'highlighted words',hl);
 await p.screenshot({path:'/tmp/app300_play.png'});
 await b.close();
})().catch(e=>{console.log('FAIL',String(e).slice(0,300));process.exit(1);});
