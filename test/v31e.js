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
 const probe=()=>ev(()=>{
   var c=document.getElementById('content');
   var cr=c.getBoundingClientRect();
   var a=document.activeElement;
   if(!a||!a.classList.contains('card'))return {focus:a?a.className:'none'};
   var r=a.getBoundingClientRect();
   var row=a.closest('.row');
   var h=row?row.querySelector('h2'):null;
   var hr=h?h.getBoundingClientRect():null;
   var rr=row?row.getBoundingClientRect():null;
   return {row:row?(row.querySelector('h2')||{}).textContent:'',rowTop:rr?Math.round(rr.top-cr.top):0,
     titleTop:hr?Math.round(hr.top-cr.top):null,titleVisible:hr?hr.top>=cr.top-1:null,
     cardTop:Math.round(r.top-cr.top),cardBottom:Math.round(r.bottom-cr.top),cardLeft:Math.round(r.left),cardRight:Math.round(r.right),
     vpH:Math.round(cr.height),scrollTop:Math.round(c.scrollTop),
     cutTop:r.top<cr.top-1,cutBottom:r.bottom>cr.bottom-1};
 });
 await ev(()=>{document.querySelector('[data-tab=movies]').click();});await sleep(2500);
 console.log('page:',await ev(()=>window.__app.st.tab),'rows:',await ev(()=>document.querySelectorAll('#content .row').length));
 for(let i=0;i<8;i++){
   await p.keyboard.press('ArrowDown');await sleep(700);
   console.log('DOWN'+(i+1),JSON.stringify(await probe()));
 }
 await p.screenshot({path:'/tmp/s31-rows.png'});
 for(let i=0;i<3;i++){
   await p.keyboard.press('ArrowRight');await sleep(400);
   console.log('RIGHT'+(i+1),JSON.stringify(await probe()));
 }
 await p.keyboard.press('ArrowDown');await sleep(700);
 console.log('DOWN after right',JSON.stringify(await probe()));
 for(let i=0;i<6;i++){
   await p.keyboard.press('ArrowUp');await sleep(600);
   console.log('UP'+(i+1),JSON.stringify(await probe()));
 }
 await p.screenshot({path:'/tmp/s31-rows2.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
