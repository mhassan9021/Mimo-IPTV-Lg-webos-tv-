const puppeteer=require('puppeteer-core');const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const pages=process.argv.slice(2).map(Number);
 fs.mkdirSync('/tmp/qp2',{recursive:true});
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--window-size=1400,1900']});
 const p=await br.newPage();await p.setViewport({width:1280,height:1830});
 p.on('pageerror',e=>console.log('EXC',String(e).slice(0,150)));
 for(const n of pages){
   await p.goto('http://localhost:8182/qprint-test.html?page='+n,{waitUntil:'networkidle2',timeout:60000});
   await p.waitForFunction(()=>document.title==='ready',{timeout:20000}).catch(()=>console.log('timeout title',n));
   await sleep(300);
   await p.screenshot({path:'/tmp/qp2/'+n+'.png'});
   console.log('shot',n);
 }
 await br.close();
})().catch(e=>console.log('FAIL',String(e).slice(0,200)));
