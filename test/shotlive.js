const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=live]').focus();});await p.keyboard.press('Enter');await sleep(1000);
 await ev(()=>{var r=document.querySelectorAll('.lrow2')[1];if(r)r.focus();});await sleep(2500);
 const pv=await ev(()=>{var v=document.querySelector('.pvv');return {has:!!v,playing:v?(!v.paused&&v.currentTime>=0):false,src:v?!!(v.src||v.currentSrc):false,on2:document.querySelectorAll('.lrow2.on2').length,tabs:document.querySelectorAll('.ltab').length};});
 console.log('PREVIEW:',JSON.stringify(pv));
 await p.screenshot({path:'/tmp/v-live095.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
