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
 console.log('rows:',await ev(()=>document.querySelectorAll('#content .row').length),'scrollTop:',await ev(()=>document.getElementById('content').scrollTop));
 const sweep=async(tag)=>{
   const bad=[];
   for(let y=150;y<=1050;y+=50){
     for(const x of [180,640,1100,1500,1850]){
       await p.mouse.move(x,y);
       const s=await ev(()=>({t:document.getElementById('content').scrollTop,a:(document.activeElement&&document.activeElement.className||'body').toString().slice(0,20)}));
       bad.push([x,y,s.t,s.a]);
     }
   }
   const tops=[...new Set(bad.map(r=>r[2]))];
   const foc=[...new Set(bad.map(r=>r[3]))];
   console.log(tag,'distinct scrollTop:',JSON.stringify(tops),'distinct focus:',JSON.stringify(foc));
 };
 await sweep('A top');
 await ev(()=>{document.getElementById('content').scrollTop=700;});await sleep(400);
 await sweep('B at 700');
 await ev(()=>{document.getElementById('content').scrollTop=0;});await sleep(300);
 await p.mouse.move(600,760);await sleep(300);
 console.log('C hover:',JSON.stringify(await ev(()=>{var h=Array.prototype.slice.call(document.querySelectorAll(':hover')).map(function(e){return e.className.toString().slice(0,18);});return {hovered:h.slice(-3),focus:(document.activeElement&&document.activeElement.tagName)};})));
 await p.screenshot({path:'/tmp/s31-home.png'});
 await p.mouse.move(900,600);await p.mouse.wheel({deltaY:100});await sleep(400);
 console.log('D wheel scrollTop:',await ev(()=>document.getElementById('content').scrollTop));
 await ev(()=>{document.getElementById('content').scrollTop=0;});await sleep(300);
 await p.mouse.click(200,700);await sleep(1500);
 console.log('E click opened:',await ev(()=>!!document.querySelector('#dialog .det, .det')));
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
