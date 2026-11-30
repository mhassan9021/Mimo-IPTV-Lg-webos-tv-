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
     localStorage.setItem('prefs',JSON.stringify({lang:'en',profiles:[{id:'main',name:'Everyone',kids:false,pin:''},{id:'kid1',name:'Kids',kids:true,pin:'1234'}],profile:'main'}));
     localStorage.setItem('history',JSON.stringify({'s1|h1':{id:'h1',name:'Watched by a grown-up',type:'movies',cat:'Movies',t:Date.now(),pos:100,dur:600}}));
   }
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     if(u.indexOf('site.api.espn.com')>=0)return Promise.resolve(new Response(JSON.stringify({events:[]}),{status:200,headers:{'content-type':'application/json'}}));
     return orig(u,o);};
 });
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 // inject one adult-named title and one clean one, then compare the two profiles
 const probe=()=>ev(()=>{
   var raw=window.__app.st.raw;
   raw.movies.push({id:'a1',name:'XXX Adult Night',cat:'Movies',type:'movies'});
   raw.movies.push({id:'c1',name:'Clean Movie',cat:'Movies',type:'movies'});
   window.__app.st.raw=raw;
   window.__app.applyPrefs();
   return {kids:JSON.parse(localStorage.getItem('prefs')||'{}').profile};
 });
 console.log('PROBE',JSON.stringify(await probe()));
 // use the app's own switch (via the pane) and read the filtered lists
 const lists=()=>ev(()=>({movies:window.__app.st.data.movies.filter(x=>/XXX|Clean/.test(x.name)).map(x=>x.name),
   hist:window.Store.history().map(x=>x.name)}));
 await ev(()=>{window.Store.setPref('profile','kid1');window.__app.applyPrefs();});await sleep(500);
 console.log('KIDS LIST',JSON.stringify(await lists()));
 await ev(()=>{window.Store.setPref('profile','main');window.__app.applyPrefs();});await sleep(500);
 console.log('MAIN LIST',JSON.stringify(await lists()));
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
