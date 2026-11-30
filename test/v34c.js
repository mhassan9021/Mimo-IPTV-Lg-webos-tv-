const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);

 // fake TV helper service: phoneStart / phonePoll / phoneStop
 await ev(()=>{
   window.__calls=[];
   var n=0;
   window.PalmServiceBridge=function(){
     var self=this;
     this.call=function(uri,params){
       var m=String(uri).split('/').pop();
       window.__calls.push(m+' '+params);
       var reply={returnValue:true};
       if(m==='phoneStart')reply={returnValue:true,url:'http://192.168.1.20:8099/phone?t=abc123',token:'tok1'};
       if(m==='phonePoll'){n++;reply=n<2?{returnValue:true,done:false}:{returnValue:true,done:true,data:{key:'tvkey-abcdef-99'}};}
       setTimeout(function(){self.onservicecallback(JSON.stringify(reply));},30);
     };
   };
 });
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(800);
 await ev(()=>{var b=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent==='TMDB API key');b.click();});await sleep(1200);
 const st1=await ev(()=>{
   var pane=document.querySelector('.spane'),qr=pane.querySelector('.tmqr .qr');
   return {qr:qr?{w:Math.round(qr.getBoundingClientRect().width),h:Math.round(qr.getBoundingClientRect().height),src:qr.src.slice(0,30)}:null,
     text:(pane.querySelector('.tmqr')||{}).textContent.slice(0,300),
     calls:window.__calls.slice(0,3)};
 });
 console.log('QR start:',JSON.stringify(st1));
 await p.screenshot({path:'/tmp/s34c-tmdb-qr.png'});
 await sleep(4500);
 console.log('after poll:',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('prefs')||'{}').tmdbKey,
   status:[...document.querySelectorAll('.spane .ssub')].slice(0,3).map(x=>x.textContent),
   calls:window.__calls.filter(c=>c.indexOf('phonePoll')===0).length,
   focus:(document.activeElement||{}).id||document.activeElement.tagName}))));
 await p.screenshot({path:'/tmp/s34c-tmdb-saved.png'});
 // leaving the page must stop the polling
 const before=await ev(()=>window.__calls.filter(c=>c.indexOf('phonePoll')===0).length);
 await ev(()=>{var b=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent==='Playback');b.click();});await sleep(3000);
 const after=await ev(()=>window.__calls.filter(c=>c.indexOf('phonePoll')===0).length);
 console.log('poll stopped on leave:',before,after);
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
