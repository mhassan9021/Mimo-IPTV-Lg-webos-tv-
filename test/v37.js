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
     localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
     localStorage.setItem('mimo_matches_v1',JSON.stringify({alerts:true,teams:[{id:'104153',n:'Al Ahly',l:''}]}));
     localStorage.setItem('mimo_match_alerts_v1',JSON.stringify({__t:Date.now(),'13':{s:'pre',hs:'',as:''}}));
   }
   /* one fixture we control: Al Ahly v Zamalek */
   window.__ev={state:'pre',hs:'',as:'',dc:''};
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('site.api.espn.com')>=0){
       var s=window.__ev;
       var d=new Date();d.setUTCHours(15,0,0,0);
       var iso=d.toISOString().replace('.000Z','Z');
       return Promise.resolve(new Response(JSON.stringify({events:[{id:'13',uid:'s:600~l:2391~e:13',date:iso,name:'Zamalek at Al Ahly',season:{slug:'x'},
         competitions:[{date:iso,status:{displayClock:s.dc,type:{state:s.state,completed:s.state==='post',description:'',shortDetail:s.state==='post'?'FT':'Scheduled'}},
           competitors:[{homeAway:'home',score:s.hs,team:{id:'104153',displayName:'Al Ahly',logo:''}},
                        {homeAway:'away',score:s.as,team:{id:'104154',displayName:'Zamalek',logo:''}}]}]}]}),
         {status:200,headers:{'content-type':'application/json'}}));
     }
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     return orig(u,o);};
 });
 await p.goto('http://127.0.0.1:8100/index.html?nogate');
 await sleep(4500);
 const banner=()=>ev(()=>{var b=document.getElementById('malert');
   return {hidden:b.classList.contains('hidden'),title:(b.querySelector('.adt')||{}).textContent||'',sub:(b.querySelector('.ads')||{}).textContent||'',
     btns:[...b.querySelectorAll('.btn')].map(x=>x.textContent),focus:(document.activeElement.textContent||'').slice(0,24),
     rect:(function(r){return {left:Math.round(r.left),right:Math.round(r.right),bottom:Math.round(r.bottom)};})(b.getBoundingClientRect())};});
 // 1. kick-off
 await ev(()=>{window.__ev={state:'in',hs:'0',as:'0',dc:"1'"};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('KICK',JSON.stringify(await banner()));
 await p.screenshot({path:'/tmp/s37-kick.png'});
 // 2. goal
 await ev(()=>{window.__ev={state:'in',hs:'1',as:'0',dc:"23'"};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('GOAL',JSON.stringify(await banner()));
 await p.screenshot({path:'/tmp/s37-goal.png'});
 // 3. full time
 await ev(()=>{window.__ev={state:'post',hs:'2',as:'1',dc:'FT'};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('END',JSON.stringify(await banner()));
 await p.screenshot({path:'/tmp/s37-end.png'});
 // 3b. a running video must not lose focus to the banner
 await ev(()=>{var pl=document.getElementById('player');pl.classList.remove('hidden');
   var v=document.getElementById('video');Object.defineProperty(v,'paused',{get:function(){return false;},configurable:true});
   document.getElementById('malert').classList.add('hidden');
   var o=JSON.parse(localStorage.getItem('mimo_match_alerts_v1')||'{}');o['13']={s:'in',hs:'1',as:'1'};o.__t=Date.now();localStorage.setItem('mimo_match_alerts_v1',JSON.stringify(o));
   window.__ev={state:'in',hs:'2',as:'1',dc:"55'"};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('PLAYING',JSON.stringify(await ev(()=>({hidden:document.getElementById('malert').classList.contains('hidden'),
   title:(document.querySelector('#malert .adt')||{}).textContent||'',focus:(document.activeElement.textContent||'').slice(0,20),
   playerOpen:!document.getElementById('player').classList.contains('hidden')}))));
 await p.screenshot({path:'/tmp/s37-playing.png'});
 await ev(()=>{document.getElementById('player').classList.add('hidden');});
 // 4. alerts off: nothing new
 await ev(()=>{document.getElementById('malert').classList.add('hidden');
   var o=JSON.parse(localStorage.getItem('mimo_matches_v1')||'{}');o.alerts=false;localStorage.setItem('mimo_matches_v1',JSON.stringify(o));});
 await ev(()=>{window.__ev={state:'in',hs:'3',as:'1',dc:"70'"};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('OFF',JSON.stringify(await banner()));
 // 5. back on, sub-switch for goals off
 await ev(()=>{var o=JSON.parse(localStorage.getItem('mimo_matches_v1')||'{}');o.alerts=true;o.alGoal=false;localStorage.setItem('mimo_matches_v1',JSON.stringify(o));});
 await ev(()=>{window.__ev={state:'in',hs:'4',as:'1',dc:"80'"};});
 await ev(()=>window.Matches.poll(true));await sleep(1200);
 console.log('GOALOFF',JSON.stringify(await banner()));
 // 6. the panel
 await ev(()=>{window.Matches.poll(true);document.querySelector('[data-tab=matches]').click();});await sleep(1600);
 await ev(()=>{[...document.querySelectorAll('.mtacts .btn')].find(x=>/Alerts/.test(x.textContent)).click();});await sleep(900);
 console.log('DIALOG',JSON.stringify(await ev(()=>{var d=document.getElementById('dialog');
   return {open:!d.classList.contains('hidden'),rows:[...d.querySelectorAll('.row2')].map(x=>x.textContent.trim()),
     note:(d.querySelector('.note')||{}).textContent||'',focus:(document.activeElement.textContent||'').slice(0,30)};})));
 await p.screenshot({path:'/tmp/s37-panel.png'});
 // toggle the master switch through the panel
 await ev(()=>{[...document.querySelectorAll('#dialog .row2')].find(x=>/^Match alerts/.test(x.textContent.trim())).click();});await sleep(700);
 console.log('TOGGLED',JSON.stringify(await ev(()=>({pref:JSON.parse(localStorage.getItem('mimo_matches_v1')||'{}').alerts,
   rows:[...document.querySelectorAll('#dialog .row2')].map(x=>x.textContent.trim()).slice(0,2)}))));
 // 7. Arabic banner
 await ev(()=>{[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent==='Close').click();
   var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));
   var o=JSON.parse(localStorage.getItem('mimo_matches_v1')||'{}');o.alerts=true;o.alGoal=true;localStorage.setItem('mimo_matches_v1',JSON.stringify(o));
   window.__app.render();});
 await sleep(900);
 await ev(()=>{window.__ev={state:'in',hs:'5',as:'1',dc:"88'"};window.Matches.poll(true);});await sleep(1400);
 console.log('AR',JSON.stringify(await banner()));
 await p.screenshot({path:'/tmp/s37-ar.png'});
 // 8. no teams followed: silent
 await ev(()=>{document.getElementById('malert').classList.add('hidden');
   localStorage.setItem('mimo_matches_v1',JSON.stringify({alerts:true}));window.__ev={state:'in',hs:'6',as:'1',dc:"90'"};window.Matches.poll(true);});
 await sleep(1200);
 console.log('NOTEAMS',JSON.stringify(await banner()));
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
