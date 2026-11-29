const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080','--autoplay-policy=no-user-gesture-required'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=series]').click();});await sleep(2500);
 const cards=await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#content .row .card')).slice(0,4).map(c=>c.textContent.slice(0,40)));
 console.log('series cards:',JSON.stringify(cards));

 // helper: open card at index i, then press its "Episodes" button in the detail dialog
 const openEps=async(i)=>{
   await ev(idx=>{var cs=document.querySelectorAll('#content .row .card');cs[idx].click();},i);await sleep(1200);
   await ev(()=>{var b=[...document.querySelectorAll('#dialog button')].find(x=>/^Episodes/.test(x.textContent.trim()));if(b)b.click();});await sleep(1600);
 };
 const closeDlg=async()=>{await ev(()=>{var b=[...document.querySelectorAll('#dialog button')].find(x=>/Back/.test(x.textContent));if(b)b.click();});await sleep(600);};
 // order is newest-first: XSeries 8..1, Breaking Bad is index 6, XSeries 3 index 2, XSeries 1 index 7
 // 1. series 300 "XSeries 1": provider gives real titles (Pilot / Two)
 await openEps(7);
 console.log('REAL rows:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .ep .ept')).map(e=>e.textContent))));
 await closeDlg();

 // 2. series 301 "Breaking Bad": generic provider titles -> TVMaze fills real names
 await openEps(6);
 console.log('BB rows before/at lookup:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .ep .ept')).map(e=>e.textContent))));
 await sleep(3500);
 console.log('BB rows after lookup:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .ep .ept')).map(e=>e.textContent))));
 console.log('cache:',await ev(()=>localStorage.getItem('mimo.epttl.v1')));
 // play first ep, check player title line shows real name
 await ev(()=>{var e=document.querySelector('#dialog .ep');if(e)e.click();});await sleep(2500);
 console.log('PLAYER:',JSON.stringify(await ev(()=>{var pl=window.__app.player||{};var it=(pl.items&&pl.items[pl.idx])||{};return {epName:it.epName||null,show:it.show||null,ptitle:document.getElementById('ptitle').textContent};})));
 await p.screenshot({path:'/tmp/s32-player.png'});
 await ev(()=>{history.back&&0;document.getElementById('c_back')&&document.getElementById('c_back').click();});await sleep(800);
 await closeDlg();

 // 3. series 302 "XSeries 3": generic titles, no TVMaze match -> fallback "<Series> - S1 E01"
 await openEps(5);await sleep(2500);
 console.log('FALLBACK rows:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .ep .ept')).map(e=>e.textContent))));
 await p.screenshot({path:'/tmp/s32-fallback.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
