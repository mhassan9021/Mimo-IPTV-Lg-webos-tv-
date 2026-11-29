const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
 await ev(()=>{document.querySelector('[data-tab=quran]').focus();});
 await p.keyboard.press('Enter');await sleep(9000);
 const st=await ev(()=>{
   var ims=Array.prototype.slice.call(document.querySelectorAll('.qcard .qph'));
   var ok=ims.filter(function(i){return i.complete&&i.naturalWidth>0;});
   var cards=document.querySelectorAll('.qcard').length;
   return {cards:cards,photos:ims.length,loaded:ok.length,
     names:Array.prototype.map.call(document.querySelectorAll('.qcard'),function(c){return c.textContent.slice(0,22);}).slice(0,12),
     cred:(document.querySelector('.qcred')||{}).textContent};
 });
 console.log('PHOTOS:',JSON.stringify(st).slice(0,900));
 await p.screenshot({path:'/tmp/s28-reciters.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
