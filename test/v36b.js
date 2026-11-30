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
     localStorage.setItem('history',JSON.stringify({'s1|m1':{id:'m1',name:'The Equalizer',type:'movies',cat:'Movies',url:'http://127.0.0.1:8099/x.mp4',streamId:1,t:Date.now(),pos:1800,dur:6600}}));
   }
   var orig=window.fetch;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0)return Promise.resolve(new Response(JSON.stringify({code:200,data:{timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"},date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah"},year:"1448"}},meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     if(u.indexOf('site.api.espn.com')>=0){
       var m=/dates=(\d{8})/.exec(u),day=m?m[1]:'';
       var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
       var mk=function(id,lg,slug,h,hid,al,aid,utcH,state,hs,as){
         var iso=new Date(Date.UTC(y,mo,da,utcH,0,0)).toISOString().replace('.000Z','Z');
         return {id:String(id),uid:'s:600~l:'+lg+'~e:'+id,date:iso,name:al+' at '+h,season:{slug:slug},
           competitions:[{date:iso,status:{displayClock:state==='in'?"67'":"",type:{state:state,completed:false,description:'',shortDetail:'Scheduled'}},
             competitors:[{homeAway:'home',score:hs,team:{id:hid,displayName:h,logo:''}},{homeAway:'away',score:as,team:{id:aid,displayName:al,logo:''}}]}]};
       };
       return Promise.resolve(new Response(JSON.stringify({events:[mk(13,2391,'x','Al Ahly','1','Zamalek','2',15,'in','0','0'),mk(11,700,'x','Arsenal','3','Liverpool','4',17,'pre','','')]}),{status:200,headers:{'content-type':'application/json'}}));
     }
     return orig(u,o);};
 });
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6500);
 // focus path from the hero to the row
 console.log('STARTFOCUS',JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,30),cls:document.activeElement.className,scroll:document.getElementById('content').scrollTop}))));
 await p.keyboard.press('ArrowDown');await sleep(350);
 console.log('DOWN1',JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,30),cls:document.activeElement.className,scroll:document.getElementById('content').scrollTop,inRow:!!document.activeElement.closest('.tnrow')}))));
 await p.keyboard.press('ArrowDown');await sleep(350);
 console.log('DOWN2',JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,30),cls:document.activeElement.className,inRow:!!document.activeElement.closest('.tnrow')}))));
 await p.keyboard.press('ArrowUp');await sleep(350);
 console.log('UP1',JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,30),cls:document.activeElement.className,inRow:!!document.activeElement.closest('.tnrow')}))));
 // the row must not appear on other tabs
 await ev(()=>{document.querySelector('[data-tab=live]').click();});await sleep(1200);
 console.log('LIVE',JSON.stringify(await ev(()=>({tn:document.querySelectorAll('.tnrow').length}))));
 await ev(()=>{document.querySelector('[data-tab=movies]').click();});await sleep(1200);
 console.log('MOVIES',JSON.stringify(await ev(()=>({tn:document.querySelectorAll('.tnrow').length}))));
 // back home: row is still first
 await ev(()=>{document.querySelector('[data-tab=home]').click();});await sleep(900);
 console.log('HOME',JSON.stringify(await ev(()=>({first:(document.querySelector('#content .rows > .row')||{}).className,n:document.querySelectorAll('#content .tnrow .tnc').length}))));
 // pressing OK on a live tile goes to Matches
 await ev(()=>{document.querySelector('#content .tnlive').focus();});await sleep(200);
 await p.keyboard.press('Enter');await sleep(1500);
 console.log('OK',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,rows:document.querySelectorAll('.mtrow').length,focus:document.activeElement.className}))));
 await p.screenshot({path:'/tmp/s36-after-ok.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
