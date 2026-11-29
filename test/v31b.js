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
 const r=await ev(()=>{var c=document.querySelectorAll('#content .row .card')[3];if(!c)return null;var b=c.getBoundingClientRect();return {x:Math.round(b.left+b.width/2),y:Math.round(b.top+b.height/2),name:c.textContent.slice(0,20)};});
 console.log('card rect:',JSON.stringify(r));
 await p.mouse.move(r.x,r.y);await sleep(400);
 console.log('hover state:',JSON.stringify(await ev(()=>{
   var cs=Array.prototype.slice.call(document.querySelectorAll('#content .card:hover'));
   var c=document.querySelectorAll('#content .row .card')[3];
   var st=getComputedStyle(c);
   return {hoverCards:cs.length,outline:st.outlineWidth+' '+st.outlineStyle,scrollTop:document.getElementById('content').scrollTop,focus:(document.activeElement.className||'body').toString().slice(0,24)};
 })));
 await p.screenshot({path:'/tmp/s31-hover.png'});
 await p.mouse.click(r.x,r.y);await sleep(1800);
 console.log('click opened detail:',await ev(()=>!!document.querySelector('.det')),'scrollTop:',await ev(()=>document.getElementById('content').scrollTop));
 await p.screenshot({path:'/tmp/s31-detail.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
