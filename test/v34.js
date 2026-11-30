const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE:',m.text().slice(0,200));});
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);

 // ---- fake ESPN feed, built relative to the requested day ----
 await ev(()=>{
  var orig=window.fetch;
  window.__espn={
    fail:false,
    eventsFor:function(day){
      var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
      var mk=function(id,lg,slug,h,hid,al,aid,utcH,state,hs,as,ven){
        var iso=new Date(Date.UTC(y,mo,da,utcH,0,0)).toISOString().replace('.000Z','Z');
        return {id:String(id),uid:'s:600~l:'+lg+'~e:'+id,date:iso,name:al+' at '+h,
          season:{slug:slug},
          competitions:[{date:iso,status:{displayClock:"",type:{state:state,completed:state==='post',
            description:state==='post'?'Full Time':state==='in'?'In Progress':'Scheduled',
            shortDetail:state==='post'?'FT':state==='in'?"67'":'Scheduled'}},
            venue:{fullName:ven},
            competitors:[{homeAway:'home',score:hs,team:{id:hid,displayName:h,logo:'/assets/icon192.png'}},
                         {homeAway:'away',score:as,team:{id:aid,displayName:al,logo:'/assets/icon192.png'}}]}]};
      };
      return [
        mk(1000+ +day,700,'2026-27-english-premier-league','Arsenal','359','Liverpool','364',18,'pre','','','Emirates Stadium'),
        mk(2000+ +day,740,'2026-27-laliga','Real Madrid','86','Barcelona','83',20,'pre','','','Santiago Bernabeu'),
        mk(3000+ +day,2391,'2026-caf-champions-league','Al Ahly','104153','Zamalek','104154',17,'pre','','','Cairo International Stadium'),
        mk(4000+ +day,730,'2026-27-italian-serie-a','AC Milan','103','Cagliari','2925',19,'post','2','1','San Siro'),
        mk(5000+ +day,3946,'2026-27-turkish-super-lig','Galatasaray','4328','Besiktas','4329',16,'in','1','0','Rams Park'),
        mk(6000+ +day,99999,'2026-some-cup','Team A','9001','Team B','9002',15,'pre','','','Some Ground'),
        mk(7000+ +day,720,'2026-27-german-bundesliga','Bayern Munich','132','Dortmund','124',18,'pre','','','Allianz Arena'),
        mk(8000+ +day,710,'2026-27-french-ligue-1','PSG','160','Marseille','176',20,'pre','','','Parc des Princes'),
        mk(9000+ +day,775,'2026-27-uefa-champions-league','Inter','110','Ajax','139',21,'pre','','','San Siro')
      ];
    }
  };
  window.fetch=function(u,o){
    u=String(u);
    if(u.indexOf('site.api.espn.com')>=0){
      if(window.__espn.fail)return Promise.reject(new Error('offline'));
      var m=/dates=(\d{8})/.exec(u);
      var evs=m?window.__espn.eventsFor(m[1]):[];
      return Promise.resolve(new Response(JSON.stringify({events:evs}),{status:200,headers:{'content-type':'application/json'}}));
    }
    return orig(u,o);
  };
 });

 const tab=async(name)=>{await ev(n=>{document.querySelector('[data-tab='+n+']').click();},name);await sleep(900);};
 const read=()=>ev(()=>{
   var w=document.querySelector('.mtc');
   if(!w)return {none:true};
   var rows=[...w.querySelectorAll('.mtrow')];
   var chips=[...w.querySelectorAll('.mtchip')];
   var days=[...w.querySelectorAll('.mtf .btn')];
   var foot=w.querySelector('.mtfoot');
   var r0=rows[0]?rows[0].getBoundingClientRect():null;
   var h0=rows[0]?rows[0].querySelector('.mth'):null,a0=rows[0]?rows[0].querySelector('.mta'):null;
   return {
     rows:rows.length,
     texts:rows.map(r=>r.querySelector('.mth .mtname').textContent+' | '+r.querySelector('.mttime').textContent+' | '+r.querySelector('.mtlg').textContent+' | '+r.querySelector('.mta .mtname').textContent),
     chips:chips.map(c=>c.textContent+(c.className.indexOf('on')>=0?'*':'')),
     days:days.map(d=>d.textContent+(d.className.indexOf('on')>=0?'*':'')),
     rowH:r0?Math.round(r0.height):null,rowW:r0?Math.round(r0.width):null,
     gap:rows.length>1?Math.round(rows[1].getBoundingClientRect().top-r0.bottom):null,
     homeX:h0?Math.round(h0.getBoundingClientRect().left):null,
     awayRight:a0?Math.round(a0.getBoundingClientRect().right):null,
     listBottom:rows.length?Math.round(rows[rows.length-1].getBoundingClientRect().bottom):null,
     footTop:foot?Math.round(foot.getBoundingClientRect().top):null,
     footText:foot?foot.querySelector('.mtcredit').textContent:null,
     pager:foot?[...foot.querySelectorAll('.mtpager .btn,.mtpage')].map(x=>x.textContent):null,
     focus:document.activeElement?document.activeElement.className+' :: '+(document.activeElement.textContent||'').slice(0,40):null,
     dialogOpen:!document.getElementById('dialog').classList.contains('hidden'),
     dlg:document.getElementById('dialog').textContent.slice(0,300)
   };
 });

 await tab('matches'); await sleep(1600);
 console.log('1 default(today, top):',JSON.stringify(await read(),null,0));
 await p.screenshot({path:'/tmp/s34-matches.png'});

 // today chip -> all competitions
 await ev(()=>{[...document.querySelectorAll('.mtchip')].find(c=>c.textContent==='All competitions').click();});await sleep(500);
 console.log('2 all comps:',JSON.stringify(await read()));

 // results
 await ev(()=>{[...document.querySelectorAll('.mtf .btn')].find(c=>c.textContent==='Results').click();});await sleep(900);
 console.log('3 results:',JSON.stringify(await read()));

 // next 7 days + top leagues
 await ev(()=>{[...document.querySelectorAll('.mtchip')].find(c=>c.textContent==='Top leagues').click();});await sleep(400);
 await ev(()=>{[...document.querySelectorAll('.mtf .btn')].find(c=>c.textContent==='Next 7 days').click();});await sleep(1400);
 const seven=await read();
 console.log('4 next7 top:',JSON.stringify({rows:seven.rows,days:seven.days,chips:seven.chips,pager:seven.pager,foot:seven.footText,rowH:seven.rowH,gap:seven.gap,listBottom:seven.listBottom,footTop:seven.footTop}));
 await p.screenshot({path:'/tmp/s34-next7.png'});

 // paging
 await ev(()=>{var n=[...document.querySelectorAll('.mtpager .btn')].find(x=>x.textContent==='Next');if(n)n.click();});await sleep(500);
 console.log('5 page2:',JSON.stringify(await read()));

 // back to today, open a match
 await ev(()=>{[...document.querySelectorAll('.mtf .btn')].find(c=>c.textContent==='Today').click();});await sleep(1000);
 await ev(()=>{var r=[...document.querySelectorAll('.mtrow')].find(x=>/Al Ahly/.test(x.textContent));r.click();});await sleep(600);
 console.log('6 match dialog:',JSON.stringify(await read()));
 await p.screenshot({path:'/tmp/s34-dialog.png'});

 // follow Al Ahly
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .row2')].find(x=>/Follow Al Ahly/.test(x.textContent));b.click();});await sleep(600);
 console.log('7 after follow:',JSON.stringify((await read()).dlg));
 // close
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent.trim()==='Close');b.click();});await sleep(500);
 // my teams chip
 await ev(()=>{[...document.querySelectorAll('.mtchip')].find(c=>c.textContent==='My teams').click();});await sleep(600);
 const mt=await read();
 console.log('8 my teams:',JSON.stringify({rows:mt.rows,texts:mt.texts,focus:mt.focus,chips:mt.chips}));
 await p.screenshot({path:'/tmp/s34-myteams.png'});

 // my teams dialog
 await ev(()=>{[...document.querySelectorAll('.mtacts .btn')].find(c=>c.textContent==='My teams').click();});await sleep(500);
 console.log('9 teams dialog:',JSON.stringify((await read()).dlg));
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent.trim()==='Close');b.click();});await sleep(400);

 // choose a day
 await ev(()=>{[...document.querySelectorAll('.mtf .btn')].find(c=>c.textContent==='Choose a day').click();});await sleep(500);
 console.log('10 day dialog:',JSON.stringify((await read()).dlg.slice(0,220)));
 await p.screenshot({path:'/tmp/s34-day.png'});
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .row2')][4];b.click();});await sleep(1200);
 const dd=await read();
 console.log('11 chosen day:',JSON.stringify({days:dd.days,rows:dd.rows,foot:dd.footText,texts:dd.texts.slice(0,2)}));

 // Arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(900);
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1200);
 const ar=await read();
 console.log('12 arabic:',JSON.stringify({days:ar.days,chips:ar.chips,rows:ar.rows,homeX:ar.homeX,awayRight:ar.awayRight,foot:ar.footText,focus:ar.focus,texts:ar.texts.slice(0,2)}));
 await p.screenshot({path:'/tmp/s34-ar.png'});
 await ev(()=>{var r=[...document.querySelectorAll('.mtrow')][0];r.click();});await sleep(600);
 console.log('13 arabic dialog:',JSON.stringify((await read()).dlg.slice(0,200)));
 await p.screenshot({path:'/tmp/s34-ar-dialog.png'});
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .btn')].find(x=>/إغلاق|Close/.test(x.textContent));b.click();});await sleep(400);

 // back to English, error state
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='en';localStorage.setItem('prefs',JSON.stringify(pr));window.__espn.fail=true;window.__app.render();});await sleep(600);
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(600);
 await ev(()=>{var r=[...document.querySelectorAll('.mtacts .btn')].find(x=>x.textContent==='Refresh');r.click();});await sleep(1500);
 const er=await read();
 console.log('14 error:',JSON.stringify({rows:er.rows,focus:er.focus,dlg:er.dlg}));
 await p.screenshot({path:'/tmp/s34-error.png'});

 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
