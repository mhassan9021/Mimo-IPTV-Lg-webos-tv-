const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080','--autoplay-policy=no-user-gesture-required'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 p.on('requestfailed',r=>console.log('REQFAIL',r.url().slice(0,90)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=series]').click();});await sleep(2500);
 await ev(()=>{var c=document.querySelector('#content .row .card');if(c)c.click();});await sleep(2000);
 console.log('series dialog rows:',await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .row2, #dialog .ep')).slice(0,4).map(e=>e.textContent.slice(0,40))));
 const eps=await ev(()=>Array.prototype.slice.call(document.querySelectorAll('#dialog .ep')).map(e=>e.textContent.slice(0,40)));
 console.log('episodes:',JSON.stringify(eps));
 await ev(()=>{var e=document.querySelector('#dialog .ep');if(e)e.click();});await sleep(4000);
 console.log('ITEM:',JSON.stringify(await ev(()=>{
   var pl=window.__app.player||{};
   var it=(pl.items&&pl.items[pl.idx])||null;
   var v=document.getElementById('video');
   return {it:it?{name:it.name,type:it.type,url:(it.url||'').slice(0,120),season:it.season,episode:it.episode,epName:it.epName,showName:it.showName}:null,
     src:(v.currentSrc||v.src||'').slice(0,120),err:v.error?v.error.code+':'+v.error.message:null,readyState:v.readyState,networkState:v.networkState,paused:v.paused,
     ctitle:document.getElementById('ctitle').textContent,ptitle:document.getElementById('ptitle').textContent,osd:document.getElementById('osd').textContent};
 })));
 await p.screenshot({path:'/tmp/s31-episode.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
