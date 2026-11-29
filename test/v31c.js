const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,160)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 const info=await ev(()=>{
   var r=document.querySelectorAll('#content .row')[0];
   var a=r.querySelector('.sedge.r'),c=a?a.querySelector('.sg'):null;
   var ar=a?a.getBoundingClientRect():null,cr=c?c.getBoundingClientRect():null;
   var cs=c?getComputedStyle(c):null,af=c?getComputedStyle(c,'::after'):null;
   return {on:a?a.classList.contains('on'):null,btn:ar?{x:Math.round(ar.left),w:Math.round(ar.width),h:Math.round(ar.height)}:null,
     circle:cr?{w:Math.round(cr.width),h:Math.round(cr.height)}:null,
     radius:cs?cs.borderTopLeftRadius:null,bg:cs?cs.backgroundColor:null,border:cs?cs.borderTopWidth+' '+cs.borderTopColor:null,
     chev:af?{w:af.width,h:af.height,br:af.borderRightWidth,rot:af.transform}:null,
     scrollTop:document.getElementById('content').scrollTop};
 });
 console.log('ARROW:',JSON.stringify(info));
 await p.screenshot({path:'/tmp/s31-arrow.png'});
 // move the row with the arrow, confirm it scrolls and the left arrow appears
 await ev(()=>{document.querySelectorAll('#content .row')[0].querySelector('.sedge.r').click();});await sleep(600);
 console.log('AFTER CLICK:',JSON.stringify(await ev(()=>{var r=document.querySelectorAll('#content .row')[0];var s=r.querySelector('.strip');return {left:Math.round(s.scrollLeft),lOn:r.querySelector('.sedge.l').classList.contains('on'),rOn:r.querySelector('.sedge.r').classList.contains('on'),pageScroll:document.getElementById('content').scrollTop};})));
 await p.screenshot({path:'/tmp/s31-arrow2.png'});
 // RTL: arrows swap sides and chevrons flip
 await ev(()=>{Store.setPref('lang','ar');I18N.apply();window.__app.render();});await sleep(1500);
 console.log('RTL:',JSON.stringify(await ev(()=>{
   var r=document.querySelectorAll('#content .row')[0];
   var R=r.querySelector('.sedge.r'),L=r.querySelector('.sedge.l');
   var rb=R.getBoundingClientRect(),lb=L.getBoundingClientRect();
   var rc=getComputedStyle(R.querySelector('.sg'),'::after'),lc=getComputedStyle(L.querySelector('.sg'),'::after');
   return {rX:Math.round(rb.left),lX:Math.round(lb.left),rowW:Math.round(r.getBoundingClientRect().width),rRot:rc.transform,lRot:lc.transform};
 })));
 await p.screenshot({path:'/tmp/s31-arrow-rtl.png'});
 await ev(()=>{Store.setPref('lang','en');I18N.apply();window.__app.render();});await sleep(600);
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
