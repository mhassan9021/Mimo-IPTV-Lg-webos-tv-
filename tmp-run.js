const puppeteer=require('puppeteer-core');const fs=require('fs');
const a=+process.argv[2],b=+process.argv[3],workers=+(process.argv[4]||3);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 fs.mkdirSync('/tmp/qp2',{recursive:true});
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--window-size=1400,1900']});
 const list=[];for(let n=a;n<=b;n++){if(!fs.existsSync('/tmp/qp2/'+n+'.png'))list.push(n);}
 let i=0;
 async function worker(){
  const p=await br.newPage();await p.setViewport({width:1280,height:1830});
  while(i<list.length){
   const n=list[i++];
   await p.goto('http://localhost:8184/qprint-test.html?page='+n,{waitUntil:'domcontentloaded',timeout:60000});
   await p.waitForFunction(()=>document.title==='ready',{timeout:15000}).catch(()=>{});
   await sleep(120);
   await p.screenshot({path:'/tmp/qp2/'+n+'.png'});
  }
  await p.close();
 }
 await Promise.all(Array.from({length:workers},worker));
 await br.close();
 console.log('done',a,b,fs.readdirSync('/tmp/qp2').length);
})().catch(e=>console.log('FAIL',String(e).slice(0,200)));
