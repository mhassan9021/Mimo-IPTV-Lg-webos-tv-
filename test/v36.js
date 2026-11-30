const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 // stub + seed before any app script runs
 await p.evaluateOnNewDocument(()=>{
   if(!localStorage.getItem('sources')){
     localStorage.clear();
     localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
     localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));
     var now=Date.now();
     localStorage.setItem('history',JSON.stringify({
       's1|m1':{id:'m1',name:'The Equalizer',type:'movies',cat:'Movies',url:'http://127.0.0.1:8099/x.mp4',streamId:1,t:now,pos:1800,dur:6600},
       's1|e1':{id:'e1',name:'Episode 4',type:'episode',show:'Cairo Files',season:1,ep:4,cat:'Series',url:'http://127.0.0.1:8099/x.mp4',t:now-5000,pos:600,dur:2700}
     }));
   }
   var orig=window.fetch;
   window.__espn=0;
   window.fetch=function(u,o){u=String(u);
     if(u.indexOf('aladhan.com')>=0){
       return Promise.resolve(new Response(JSON.stringify({code:200,data:{
         timings:{Fajr:"05:01",Sunrise:"06:32",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17",Imsak:"04:51",Midnight:"23:29"},
         date:{hijri:{day:"20",month:{number:6,en:"Jumada al-Akhirah",ar:"جمادى الآخرة"},year:"1448"}},
         meta:{timezone:"Africa/Cairo"}}}),{status:200,headers:{'content-type':'application/json'}}));
     }
     if(u.indexOf('site.api.espn.com')>=0){
       window.__espn++;
       var m=/dates=(\d{8})/.exec(u),day=m?m[1]:'';
       var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
       var mk=function(id,lg,slug,h,hid,al,aid,utcH,state,hs,as){
         var iso=new Date(Date.UTC(y,mo,da,utcH,0,0)).toISOString().replace('.000Z','Z');
         return {id:String(id),uid:'s:600~l:'+lg+'~e:'+id,date:iso,name:al+' at '+h,season:{slug:slug},
           competitions:[{date:iso,status:{displayClock:state==='in'?"67'":"",type:{state:state,completed:state==='post',description:'',shortDetail:state==='post'?'FT':state==='in'?"67'":'Scheduled'}},
             competitors:[{homeAway:'home',score:hs,team:{id:hid,displayName:h,logo:''}},
                          {homeAway:'away',score:as,team:{id:aid,displayName:al,logo:''}}]}]};
       };
       return Promise.resolve(new Response(JSON.stringify({events:[
         mk(15,3946,'x','Galatasaray','4328','Besiktas','4329',18,'in','1','0'),
         mk(13,2391,'x','Al Ahly','104153','Zamalek','104154',15,'in','0','0'),
         mk(11,700,'x','Arsenal','359','Liverpool','364',17,'pre','',''),
         mk(12,740,'x','Real Madrid','86','Barcelona','83',20,'pre','',''),
         mk(16,720,'x','Bayern Munich','132','Dortmund','124',21,'pre','','')
       ]}),{status:200,headers:{'content-type':'application/json'}}));
     }
     return orig(u,o);};
 });
 await p.goto('http://127.0.0.1:8100/index.html?nogate');
 await sleep(1000);
 for(let i=0;i<25;i++){const has=await ev(()=>!!document.querySelector('#content .tnlive')&&!!document.querySelector('#content .tnprayer'));if(has)break;await sleep(500);}
 console.log('READY',JSON.stringify(await ev(()=>({live:!!document.querySelector('#content .tnlive'),pray:!!document.querySelector('#content .tnprayer'),tab:window.__app.st.tab}))));
 const m=()=>ev(()=>{
   var rows=[...document.querySelectorAll('#content .rows > .row')];
   var tn=document.querySelector('#content .tnrow');
   var out={firstRowClass:rows[0]?rows[0].className:'',nRows:rows.length,
     title:tn?(tn.querySelector('h2')||{}).textContent:'',
     cards:tn?[...tn.querySelectorAll('.tnc')].map(c=>({cls:c.className.replace('tnc ',''),v:(c.querySelector('.tnv')||{}).textContent||'',t:(c.querySelector('.tnt')||{}).textContent||'',s:(c.querySelector('.tns')||{}).textContent||''})):[]};
   if(tn){var sr=tn.querySelector('.tnstrip').getBoundingClientRect(),r0=tn.getBoundingClientRect();
     out.strip={h:Math.round(sr.height),top:Math.round(sr.top),bottom:Math.round(sr.bottom),scrollW:tn.querySelector('.tnstrip').scrollWidth,clientW:tn.querySelector('.tnstrip').clientWidth};
     out.row={top:Math.round(r0.top),bottom:Math.round(r0.bottom)};
     out.tiles=[...tn.querySelectorAll('.tnc')].map(c=>{var r=c.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),f:c.classList.contains('f')};});
     out.inside=out.tiles.every(t=>t.top>=out.strip.top-1&&t.bottom<=out.strip.bottom+1);
     out.nextTop=rows[1]?Math.round(rows[1].getBoundingClientRect().top):null;
     out.overlap=out.nextTop!=null?out.row.bottom>out.nextTop+2:false;
   }
   return out;});
 console.log('ROW',JSON.stringify(await m()));
 console.log('ESPNCALLS',await ev(()=>window.__espn));
 await p.screenshot({path:'/tmp/s36-home-en.png'});
 await ev(()=>{var t=document.querySelector('#content .tnc.f');if(t)t.focus({preventScroll:true});});
 const k=(key)=>p.keyboard.press(key);
 for(const step of ['ArrowRight','ArrowRight','ArrowRight','ArrowDown']){await k(step);await sleep(300);
   console.log('FOCUS '+step,JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,44),cls:document.activeElement.className,scroll:document.getElementById('content').scrollTop}))));}
 // ArrowUp back into the row
 await ev(()=>{var r=document.querySelectorAll('#content .rows > .row')[1].querySelector('.card.f');if(r)r.focus({preventScroll:true});});await sleep(200);
 await k('ArrowUp');await sleep(300);
 console.log('FOCUSUP',JSON.stringify(await ev(()=>({txt:document.activeElement.textContent.slice(0,44),cls:document.activeElement.className}))));
 // prayer tile opens the prayer pane
 console.log('PRE-CLICK',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,view:window.__app.st.view,tnc:document.querySelectorAll('#content .tnc').length,pray:!!document.querySelector('#content .tnprayer'),rows:[...document.querySelectorAll('#content .rows > .row')].map(r=>r.className)}))));
 await ev(()=>{var c=document.getElementById('content');if(c)c.scrollTop=0;var t=document.querySelector('#content .tnprayer');if(t)t.click();else window.__nopray=1;});await sleep(1200);
 console.log('NOPRAY',JSON.stringify(await ev(()=>window.__nopray||0)));
 console.log('PRAYER NAV',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,sec:window.__app.st.secNow,h2:(document.querySelector('.spane h2')||{}).textContent}))));
 await ev(()=>{window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});await sleep(700);
 await ev(()=>{document.querySelector('#content .tnlive').click();});await sleep(1600);
 console.log('MATCH NAV',JSON.stringify(await ev(()=>({tab:window.__app.st.tab,rows:document.querySelectorAll('.mtrow').length}))));
 await p.screenshot({path:'/tmp/s36-matches.png'});
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});await sleep(1000);
 console.log('AR',JSON.stringify(await m()));
 console.log('ARRTL',JSON.stringify(await ev(()=>{var tn=document.querySelector('#content .tnrow');
   return {dir:document.documentElement.getAttribute('dir'),title:(tn.querySelector('h2')||{}).textContent,
     first:[...tn.querySelectorAll('.tnc')].slice(0,2).map(c=>{var r=c.getBoundingClientRect();return {left:Math.round(r.left),right:Math.round(r.right),text:c.textContent.slice(0,34)};})};})));
 console.log('ARALIGN',JSON.stringify(await ev(()=>{var t=document.querySelector('#content .tnc');var cs=getComputedStyle(t);var cs2=getComputedStyle(t.querySelector('.tnt'));return {align:cs.textAlign,title:cs2.textAlign,mr:cs.marginRight,ml:cs.marginLeft};})));
 await p.screenshot({path:'/tmp/s36-home-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
