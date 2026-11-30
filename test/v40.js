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
     localStorage.setItem('active','"s1"');
     localStorage.setItem('prefs',JSON.stringify({lang:'ar',prayerRamadan:1,prayerAdhan:1,prayerCity:'Cairo'}));
   }
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     if(u.indexOf('site.api.espn.com')>=0)return Promise.resolve(new Response(JSON.stringify({events:[]}),{status:200,headers:{'content-type':'application/json'}}));
     return orig(u,o);};
 });
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{window.__app.settingsPane&&window.__app.showSettings&&window.__app.showSettings();});
 // open prayer pane directly through the settings entry
 await ev(()=>{var a=window.__app;a.st.tab='settings';a.st.view='rows';a.render();});await sleep(800);
 const entry=await ev(()=>{var items=[...document.querySelectorAll('#rows .card,#rows button')].map(e=>e.textContent.trim());return items.slice(0,20);});
 console.log('RAIL',JSON.stringify(entry));
 await ev(()=>{var pane=document.getElementById('pane')||document.getElementById('rows')||document.body;pane.textContent='';window.Prayer.pane(pane);});
 await sleep(1200);
 const txt=await ev(()=>{
   var pane=document.getElementById('pane')||document.body;
   var ps=[...pane.querySelectorAll('p.ssub')].map(x=>x.textContent);
   var dir=getComputedStyle(pane).direction;
   return {ps:ps,dir:dir,rtl:document.documentElement.dir};
 });
 console.log('TEXT',JSON.stringify(txt));
 await p.screenshot({path:'/tmp/s40-prayer-ar.png'});
 // english check: same pane in English
 await ev(()=>{window.Store.setPref('lang','en');var pane=document.getElementById('pane')||document.body;pane.textContent='';window.Prayer.pane(pane);});
 await sleep(800);
 console.log('EN',JSON.stringify(await ev(()=>[...(document.getElementById('pane')||document.body).querySelectorAll('p.ssub')].map(x=>x.textContent))));
 await p.screenshot({path:'/tmp/s40-prayer-en.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
