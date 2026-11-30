const pp=require('puppeteer-core');const http=require('http');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);

 const openCard=async(name)=>{
   await ev(n=>{var cs=[...document.querySelectorAll('#content .card')];var c=cs.find(x=>{var t=x.querySelector('.t');return t&&t.textContent.trim()===n;});if(!c)console.log('no card '+n);if(c)c.click();},name);
   await sleep(1800);
 };
 const read=()=>ev(()=>{
   var d=document.getElementById('dialog');
   var meta=d.querySelector('.meta'),cast=d.querySelectorAll('.castm'),tr=[...d.querySelectorAll('button')].find(x=>/Trailer/.test(x.textContent));
   var box=d.querySelector('.castwrap'),more=d.querySelector('.more'),strip=d.querySelector('.mstrip');
   return {
     meta:meta?meta.textContent:null,
     castCount:cast.length,
     cast:[...cast].slice(0,3).map(m=>({n:(m.querySelector('.cn')||{}).textContent,r:(m.querySelector('.cr')||{}).textContent,av:(m.querySelector('.cav')||{}).style.backgroundImage||'',bg:(m.querySelector('.cav')||{}).style.background||''})),
     trailer:tr?(tr.style.display==='none'?'hidden':'shown'):'none',
     castBox:box?{display:box.style.display,h:box.offsetHeight,top:box.offsetTop}:null,
     moreTop:more?more.offsetTop:null,castBottomAbs:box?(box.offsetTop+box.offsetHeight+(d.querySelector('.txt')||{}).offsetTop):null,moreDisp:more?more.style.display:null,
     plotH:d.querySelector('.plot')?d.querySelector('.plot').offsetHeight:null,
     stripH:strip?strip.offsetHeight:null
   };
 });
 const back=async()=>{await ev(()=>{var b=[...document.querySelectorAll('#dialog button')].find(x=>/^Back$/.test(x.textContent.trim()));if(b)b.click();});await sleep(700);};

 await p.screenshot({path:'/tmp/s33-home.png'});
 await ev(()=>{document.querySelector('[data-tab=movies]').click();});await sleep(2500);
 console.log('movie cards:',JSON.stringify(await ev(()=>[...document.querySelectorAll('#content .card')].slice(0,4).map(c=>c.textContent.trim().slice(0,20)))));

 // 1. provider carries everything (vod_id 200)
 await openCard('XMovie 1');
 console.log('A provider-full:',JSON.stringify(await read()));
 await p.screenshot({path:'/tmp/s33-movie.png'});
 await back();

 // 2. provider carries nothing (vod_id 201) and no key -> no cast, no trailer
 await openCard('XMovie 2');
 console.log('B provider-empty no key:',JSON.stringify(await read()));
 await back();

 // 3. same title, now with a TMDB key and stubbed TMDB answers
 await ev(()=>{
   var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.tmdbKey='TESTKEY';localStorage.setItem('prefs',JSON.stringify(pr));
   var of=window.fetch;
   window.fetch=function(u,o){
     u=String(u);
     if(u.indexOf('api.themoviedb.org')>=0){
       if(u.indexOf('/search/movie')>=0||u.indexOf('/search/tv')>=0)
         return Promise.resolve(new Response(JSON.stringify({results:[{id:550,title:'XMovie 2',name:'XSeries 1'}]}),{status:200,headers:{'content-type':'application/json'}}));
       return Promise.resolve(new Response(JSON.stringify({id:550,vote_average:7.4,
         credits:{cast:[{name:'Sylvester Stallone',character:'Dwight Manfredi',profile_path:'/logo/M1.svg'},{name:'Martin Starr',character:'Bodhi',profile_path:'/logo/M2.svg'},{name:'Andrea Savage',character:'Stacy Beale',profile_path:null}]},
         videos:{results:[{site:'YouTube',type:'Trailer',key:'dQw4w9WgXcQ'}]}}),{status:200,headers:{'content-type':'application/json'}}));
     }
     return of.apply(window,arguments);
   };
 });
 await p.setRequestInterception(true);
 p.on('request',req=>{
   const u=req.url();
   if(u.indexOf('image.tmdb.org')>=0){
     const nm=(u.match(/\/(M\d+)\.svg$/)||[])[1]||'M1';
     http.get('http://127.0.0.1:8099/logo/'+nm+'.svg',r=>{const ch=[];r.on('data',c=>ch.push(c));r.on('end',()=>req.respond({status:200,contentType:'image/svg+xml',body:Buffer.concat(ch)}));});
     return;
   }
   req.continue();
 });
 await openCard('XMovie 2');
 console.log('C provider-empty with TMDB:',JSON.stringify(await read()));
 await p.screenshot({path:'/tmp/s33-tmdb.png'});
 await back();

 // 4. series detail: provider cast + trailer, then the episodes dialog still works
 await ev(()=>{document.querySelector('[data-tab=series]').click();});await sleep(2200);
 await openCard('XSeries 1');
 console.log('D series provider:',JSON.stringify(await read()));
 await p.screenshot({path:'/tmp/s33-series.png'});
 await back();

 // 5. Arabic layout
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));});
 await p.reload({waitUntil:'load'});await sleep(5000);
 await ev(()=>{document.querySelector('[data-tab=movies]').click();});await sleep(2200);
 await openCard('XMovie 1');
 console.log('E arabic:',JSON.stringify(await read()));
 console.log('E rtl margins:',JSON.stringify(await ev(()=>{var m=document.querySelector('.castm'),h=document.querySelector('.casth');var cs=m?getComputedStyle(m):null;return {mr:cs&&cs.marginRight,ml:cs&&cs.marginLeft,head:h&&h.textContent,bodyRTL:document.body.classList.contains('rtl')};})));
 await p.screenshot({path:'/tmp/s33-ar.png'});
 await back();
 console.log('F credit:',JSON.stringify(await ev(()=>{var c=document.getElementById('credit');if(!c)return null;var r=c.getBoundingClientRect();return {text:c.textContent,right:Math.round(1920-r.right),bottom:Math.round(1080-r.bottom),fs:getComputedStyle(c).fontSize,pe:getComputedStyle(c).pointerEvents};})));
 await p.screenshot({path:'/tmp/s33-credit.png'});
 await ev(()=>{window.open=function(){return null;};});
 await openCard('XMovie 1');
 await ev(()=>{var b=[...document.querySelectorAll('#dialog button')].find(x=>/الإعلان|Trailer/.test(x.textContent));if(b)b.click();});
 await sleep(900);
 console.log('G qr:',JSON.stringify(await ev(()=>{var q=document.querySelector('#dialog img.qr');var u=document.querySelector('#dialog .qrurl');return {qr:q?{w:q.offsetWidth,h:q.offsetHeight,src:(q.src||'').slice(0,22)}:null,url:u?u.textContent:null,title:(document.querySelector('#dialog h2')||{}).textContent};})));
 await p.screenshot({path:'/tmp/s33-qr.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
