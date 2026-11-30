const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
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
 await ev(()=>{
   var orig=window.fetch;
   window.__alCalls=[];
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0){window.__alCalls.push(u);
       return Promise.resolve(new Response(JSON.stringify({code:200,data:{
         timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17",Imsak:"04:51",Midnight:"23:29"},
         date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah",ar:"جمادى الآخرة"},year:"1448"}},
         meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     }
     return orig(u,o);};
 });
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 console.log('RAIL',JSON.stringify(await ev(()=>{var it=[...document.querySelectorAll('.srail .ritem')];
   return {n:it.length,labels:it.map(x=>x.textContent),lastBottom:Math.round(it[it.length-1].getBoundingClientRect().bottom)};})));
 await ev(()=>{[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent==='Prayer times').click();});await sleep(1500);
 const pg=()=>ev(()=>{
   var pane=document.querySelector('.spane');
   var rows=[...pane.querySelectorAll('.prow')];
   return {h2:(pane.querySelector('h2')||{}).textContent,
     city:(pane.querySelector('.phead .btn')||{}).textContent,
     sub:[...pane.querySelectorAll('.ssub')].slice(0,2).map(x=>x.textContent),
     rows:rows.map(r=>r.textContent+(r.className.indexOf('on')>=0?'*':'')),
     btns:[...pane.querySelectorAll('.btn')].map(b=>b.textContent),
     adhan:!document.getElementById('adhan').classList.contains('hidden'),
     adhanText:document.getElementById('adhan').textContent};
 });
 console.log('PAGE',JSON.stringify(await pg()));
 await p.screenshot({path:'/tmp/s35-prayer.png'});
 // toggle adhan
 await ev(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>/Adhan reminder/.test(x.textContent)).click();});await sleep(800);
 console.log('ADHAN ON',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('prefs')||'{}').prayerAdhan,btn:[...document.querySelectorAll('.spane .btn')].find(x=>/Adhan reminder/.test(x.textContent)).textContent}))));
 // test banner
 await ev(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Test the banner now').click();});await sleep(500);
 console.log('BANNER',JSON.stringify(await ev(()=>{var b=document.getElementById('adhan');
   return {hidden:b.classList.contains('hidden'),text:b.textContent,focus:document.activeElement.textContent};})));
 await p.screenshot({path:'/tmp/s35-banner.png'});
 await ev(()=>{[...document.querySelectorAll('#adhan .btn')].find(x=>x.textContent==='Dismiss').click();});await sleep(300);
 console.log('DISMISSED',JSON.stringify(await ev(()=>document.getElementById('adhan').classList.contains('hidden'))));
 // city change
 await ev(()=>{document.querySelector('.phead .btn').click();});await sleep(500);
 console.log('CITY DIALOG',JSON.stringify(await ev(()=>{var d=document.getElementById('dialog');
   return {open:!d.classList.contains('hidden'),n:d.querySelectorAll('.row2').length,first:[...d.querySelectorAll('.row2')].slice(0,3).map(x=>x.textContent)};})));
 await p.screenshot({path:'/tmp/s35-city.png'});
 await ev(()=>{[...document.querySelectorAll('#dialog .row2')].find(x=>/Alexandria/.test(x.textContent)).click();});await sleep(1500);
 console.log('AFTER CITY',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('prefs')||'{}').prayerCity,calls:window.__alCalls.length,
   city:(document.querySelector('.phead .btn')||{}).textContent}))));
 // arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 await ev(()=>{[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent.indexOf('مواقيت')>=0).click();});await sleep(1200);
 console.log('AR',JSON.stringify(await pg()));
 await p.screenshot({path:'/tmp/s35-prayer-ar.png'});
 await ev(()=>{window.Prayer.show('Maghrib');});await sleep(400);
 await p.screenshot({path:'/tmp/s35-banner-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
