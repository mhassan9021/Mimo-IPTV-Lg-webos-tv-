const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 await p.evaluateOnNewDocument(()=>{
   if(!localStorage.getItem('sources')){
     localStorage.clear();
     localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
     localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
   }
   window.__q=[];window.__calls=[];
   window.PalmServiceBridge=function(){
     var self=this;
     this.call=function(uri,pl){
       var m=String(uri).split("/").pop();
       window.__calls.push(m);
       var out={returnValue:true};
       if(m==="phoneStart")out={returnValue:true,ip:"10.0.0.5",port:8765,token:"TOK123",url:"http://10.0.0.5:8765/?t=TOK123"};
       else if(m==="phonePoll")out={returnValue:true,done:false,cmds:(window.__q||[]).splice(0)};
       setTimeout(function(){self.onservicecallback(JSON.stringify(out));},5);
     };
   };
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     if(u.indexOf('site.api.espn.com')>=0)return Promise.resolve(new Response(JSON.stringify({events:[]}),{status:200,headers:{'content-type':'application/json'}}));
     return orig(u,o);};
 });
 const openPane=async()=>{
   await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
   await ev(()=>{[...document.querySelectorAll('.srail .ritem')].find(x=>/Phone remote|ريموت/.test(x.textContent)).click();});await sleep(1200);
 };
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 console.log('RAIL',JSON.stringify(await ev(()=>{var it=[...document.querySelectorAll('.srail .ritem')];var rail=document.querySelector('.srail');
   return {n:it.length,idx:it.map(x=>x.textContent).indexOf('Phone remote'),lastBottom:Math.round(it[it.length-1].getBoundingClientRect().bottom),
     railBottom:Math.round(rail.getBoundingClientRect().bottom),scrollH:rail.scrollHeight,clientH:rail.clientHeight};})));
 await openPane();
 const pane=()=>ev(()=>{var p=document.querySelector('.spane');
   return {h2:(p.querySelector('h2')||{}).textContent,
     qr:(function(i){return i?(i.getAttribute('src')||'').slice(0,22):'none';})(p.querySelector('img.qr')),
     url:(p.querySelector('.qrurl')||{}).textContent||'',
     status:(p.querySelector('.tmqrbox .ssub')||{}).textContent||'',
     btns:[...p.querySelectorAll('.sbr .btn')].map(x=>x.textContent),
     paneBottom:Math.round(p.getBoundingClientRect().bottom),scrollH:p.scrollHeight,clientH:p.clientHeight};});
 console.log('PANE',JSON.stringify(await pane()));
 await p.screenshot({path:'/tmp/s38-pane.png'});
 // Right from the phone
 await ev(()=>{var t=document.querySelector('.spane .btn');if(t)t.focus();});
 const before=await ev(()=>document.activeElement.textContent.slice(0,24));
 await ev(()=>{window.__q.push('right');});await sleep(1200);
 console.log('RIGHT',JSON.stringify({before:before,after:await ev(()=>document.activeElement.textContent.slice(0,24)),status:await ev(()=>(document.querySelector('.tmqrbox .ssub')||{}).textContent)}));
 // OK presses the focused button
 const s0=await ev(()=>window.__calls.filter(x=>x==='phoneStart').length);
 await ev(()=>{var b=[...document.querySelectorAll('.spane .sbr .btn')].find(x=>/New code/.test(x.textContent));if(b)b.focus();});
 await ev(()=>{window.__q.push('ok');});await sleep(1500);
 console.log('OK',JSON.stringify({startsBefore:s0,startsAfter:await ev(()=>window.__calls.filter(x=>x==='phoneStart').length),
   qr:await ev(()=>!!document.querySelector('.tmqrbox img.qr'))}));
 // typing from the phone opens Search with the text
 await ev(()=>{window.__q.push('text:movie');});await sleep(1500);
 console.log('TEXT',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,q:window.__app.st.query,
   input:(document.getElementById('f_q')||{}).value||'',results:document.querySelectorAll('.sres .card').length}))));
 await p.screenshot({path:'/tmp/s38-search.png'});
 // volume while a video is playing
 await ev(()=>{document.getElementById('player').classList.remove('hidden');window.__q.push('voldn');window.__q.push('mute');});
 await sleep(1300);
 console.log('VOL',JSON.stringify(await ev(()=>({vol:document.getElementById('video').volume,muted:document.getElementById('video').muted,
   osd:(document.getElementById('osd')||{}).textContent||''}))));
 await ev(()=>{document.getElementById('player').classList.add('hidden');window.__q.push('back');});await sleep(900);
 console.log('BACKHOME',JSON.stringify(await ev(()=>({tab:window.__app.st.tab}))));
 // the remote must survive leaving Settings
 await ev(()=>{document.querySelector('[data-tab=home]').click();});await sleep(900);
 await ev(()=>{window.__q.push('search');});await sleep(1200);
 console.log('AFTERLEAVE',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,calls:window.__calls.slice(-3)}))));
 await ev(()=>{window.__q.push('home');});await sleep(800);
 // stop from the pane
 await openPane();
 await ev(()=>{[...document.querySelectorAll('.spane .sbr .btn')].find(x=>/Stop the phone remote/.test(x.textContent)).click();});await sleep(700);
 console.log('STOP',JSON.stringify(await ev(()=>({status:(document.querySelector('.tmqrbox .ssub')||{}).textContent,
   qr:!!document.querySelector('.tmqrbox img.qr'),calls:window.__calls.slice(-3)}))));
 // Arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);
 await openPane();
 console.log('AR',JSON.stringify(await ev(()=>{var p=document.querySelector('.spane');
   return {h2:(p.querySelector('h2')||{}).textContent,dir:document.body.getAttribute('dir'),
     status:(p.querySelector('.tmqrbox .ssub')||{}).textContent,
     btns:[...p.querySelectorAll('.sbr .btn')].map(x=>x.textContent)};})));
 await p.screenshot({path:'/tmp/s38-pane-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
