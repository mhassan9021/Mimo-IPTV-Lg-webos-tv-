const puppeteer=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--window-size=1400,1900']});
 const p=await br.newPage();await p.setViewport({width:1280,height:1830});
 p.on('pageerror',e=>console.log('EXC',String(e).slice(0,200)));
 p.on('console',m=>console.log('LOG',m.text().slice(0,120)));
 await p.goto('http://localhost:8181/qprint-test.html?page=300',{waitUntil:'networkidle2'});
 await sleep(1500);
 console.log('has fn',await p.evaluate(()=>typeof window.__renderPage));
 const r=await p.evaluate(()=>{try{return window.__renderPage(151).then(()=>'ok');}catch(e){return 'ERR '+e;}});
 console.log('call',r);
 await sleep(1500);
 console.log('cart src',await p.evaluate(()=>{var i=document.querySelectorAll('.mshpg img');return Array.from(i).map(x=>x.src.split('/').pop()).join(',');}));
 await p.screenshot({path:'/tmp/one151.png'});
 await br.close();
})().catch(e=>console.log('FAIL',String(e).slice(0,200)));
