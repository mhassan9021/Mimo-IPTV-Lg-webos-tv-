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
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     if(u.indexOf('site.api.espn.com')>=0)return Promise.resolve(new Response(JSON.stringify({events:[]}),{status:200,headers:{'content-type':'application/json'}}));
     return orig(u,o);};
 });
 const railClick=async(label)=>{await ev((l)=>{var it=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent===l);if(it)it.click();},label);await sleep(700);};
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(800);
 console.log('RAIL',JSON.stringify(await ev(()=>{var it=[...document.querySelectorAll('.srail .ritem')];var rail=document.querySelector('.srail');
   return {n:it.length,labels:it.map(x=>x.textContent),lastBottom:Math.round(it[it.length-1].getBoundingClientRect().bottom),
     railBottom:Math.round(rail.getBoundingClientRect().bottom),scrollH:rail.scrollHeight,clientH:rail.clientHeight};})));
 await railClick('Profiles');
 const pane=()=>ev(()=>{var p=document.querySelector('.spane');
   return {h2:(p.querySelector('h2')||{}).textContent,
     rows:[...p.querySelectorAll('.prow')].map(r=>({name:(r.querySelector('.pname')||{}).textContent||'',sub:(r.querySelector('.psub')||{}).textContent||'',
       btns:[...r.querySelectorAll('.btn')].map(x=>x.textContent),now:(r.querySelector('.pnow')||{}).textContent||''})),
     cards:[...p.querySelectorAll('.ssub')].map(x=>x.textContent).slice(0,3)};});
 console.log('PANE',JSON.stringify(await pane()));
 await p.screenshot({path:'/tmp/s39-profiles.png'});
 // add a second profile
 await ev(()=>{var i=[...document.querySelectorAll('.spane input.sinput')][0];i.value='Kids';i.dispatchEvent(new Event('input',{bubbles:true}));});
 await ev(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Add').click();});await sleep(800);
 console.log('ADDED',JSON.stringify(await pane()));
 // make it a kids profile and give it a PIN
 await ev(()=>{var r=[...document.querySelectorAll('.spane .prow')].find(x=>(x.querySelector('.pname')||{}).textContent==='Kids');
   [...r.querySelectorAll('.btn')].find(x=>x.textContent==='Kids').click();});await sleep(800);
 console.log('KIDS',JSON.stringify(await pane()));
 await ev(()=>{var r=[...document.querySelectorAll('.spane .prow')].find(x=>(x.querySelector('.pname')||{}).textContent==='Kids');
   [...r.querySelectorAll('.btn')].find(x=>/Set PIN/.test(x.textContent)).click();});await sleep(600);
 console.log('PAD',JSON.stringify(await ev(()=>({open:!document.getElementById('dialog').classList.contains('hidden'),
   keys:[...document.querySelectorAll('#dialog .pinkey')].map(x=>x.textContent),focus:(document.activeElement.textContent||'')}))));
 await p.screenshot({path:'/tmp/s39-pin.png'});
 for(const d of ['1','2','3','4']){await ev((k)=>{[...document.querySelectorAll('#dialog .pinkey')].find(x=>x.textContent===k).click();},d);await sleep(200);}
 await sleep(900);
 console.log('PIN SET',JSON.stringify(await pane()));
 // switch to the kids profile
 await ev(()=>{var r=[...document.querySelectorAll('.spane .prow')].find(x=>(x.querySelector('.pname')||{}).textContent==='Kids');
   [...r.querySelectorAll('.btn')].find(x=>x.textContent==='Use').click();});await sleep(1200);
 console.log('SWITCHED',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('prefs')||'{}').profile,
   who:(document.getElementById('who')||{}).textContent,tab:window.__app.st.tab}))));
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(800);
 console.log('KIDSPANE',JSON.stringify(await ev(()=>({h2:(document.querySelector('.spane h2')||{}).textContent,
   warn:(document.getElementById('kidswarn')||{}).textContent||'',rows:[...document.querySelectorAll('.prow')].length,
   btns:[...document.querySelectorAll('.prow .btn')].map(x=>x.textContent)}))));
 // locked sections
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 await railClick('Accounts');
 console.log('LOCKED',JSON.stringify(await ev(()=>({h2:(document.querySelector('.spane h2')||{}).textContent,
   txt:(document.querySelector('.spane .ssub')||{}).textContent,btns:[...document.querySelectorAll('.spane .btn')].map(x=>x.textContent)}))));
 await p.screenshot({path:'/tmp/s39-locked.png'});
 // per-profile favourites
 console.log('FAVS',JSON.stringify(await ev(()=>{
   var it={id:'m1',name:'X',type:'movies'};
   var kidsHas=window.Store.isFav(it);
   window.Store.toggleFav(it);
   return {kidsHas:kidsHas,kidsNow:window.Store.isFav(it)};})));
 // switch back: needs the kids PIN
 await railClick('Profiles');
 await ev(()=>{var r=[...document.querySelectorAll('.spane .prow')].find(x=>(x.querySelector('.pname')||{}).textContent==='Everyone');
   [...r.querySelectorAll('.btn')].find(x=>x.textContent==='Use').click();});await sleep(700);
 console.log('ASKED',JSON.stringify(await ev(()=>({open:!document.getElementById('dialog').classList.contains('hidden'),
   title:(document.querySelector('#dialog h2')||{}).textContent}))));
 for(const d of ['9','9','9','9']){await ev((k)=>{[...document.querySelectorAll('#dialog .pinkey')].find(x=>x.textContent===k).click();},d);await sleep(200);}
 await sleep(600);
 console.log('WRONG',JSON.stringify(await ev(()=>({open:!document.getElementById('dialog').classList.contains('hidden'),
   msg:(document.querySelector('#dialog .ssub')||{}).textContent,pref:JSON.parse(localStorage.getItem('prefs')||'{}').profile}))));
 for(const d of ['1','2','3','4']){await ev((k)=>{[...document.querySelectorAll('#dialog .pinkey')].find(x=>x.textContent===k).click();},d);await sleep(200);}
 await sleep(1000);
 console.log('BACK',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('prefs')||'{}').profile,
   who:(document.getElementById('who')||{}).textContent,fav:window.Store.isFav({id:'m1',name:'X',type:'movies'})}))));
 // Arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(800);
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 await ev(()=>{var it=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent.indexOf('الملفات')>=0);if(it)it.click();});await sleep(800);
 console.log('AR',JSON.stringify(await ev(()=>{var p=document.querySelector('.spane');
   return {h2:(p.querySelector('h2')||{}).textContent,dir:document.body.getAttribute('dir'),
     rows:[...p.querySelectorAll('.prow')].map(r=>({name:(r.querySelector('.pname')||{}).textContent||'',sub:(r.querySelector('.psub')||{}).textContent||'',
       btns:[...r.querySelectorAll('.btn')].map(x=>x.textContent)})),
     firstRect:(function(r){return {left:Math.round(r.left),right:Math.round(r.right)};})(p.querySelector('.prow').getBoundingClientRect())};})));
 await p.screenshot({path:'/tmp/s39-profiles-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
