const puppeteer=require('puppeteer-core');const fs=require('fs');
const a=+process.argv[2],b=+process.argv[3];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 fs.mkdirSync('/tmp/qp',{recursive:true});
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--window-size=1400,1900']});
 const p=await br.newPage();
 await p.setViewport({width:1280,height:1830,deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('EXC',String(e).slice(0,150)));
 await p.goto('http://localhost:8180/qprint-test.html?page=300',{waitUntil:'networkidle2',timeout:60000});
 await sleep(1500);
 for(let n=a;n<=b;n++){
   const f='/tmp/qp/'+n+'.png';
   if(fs.existsSync(f))continue;
   await p.evaluate(x=>window.__renderPage(x),n);
   await sleep(500);
   await p.screenshot({path:f});
 }
 await br.close();
 console.log('done',a,b);
})().catch(e=>{console.log('FAIL',String(e).slice(0,300));process.exit(1);});
