const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en',tmdbKey:'abcdef1234567890'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);

 await ev(()=>{
  var orig=window.fetch;
  window.fetch=function(u,o){
    u=String(u);
    if(u.indexOf('site.api.espn.com')>=0){
      var m=/dates=(\d{8})/.exec(u),day=m?m[1]:'';
      var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
      var mk=function(id,lg,slug,h,hid,al,aid,utcH,state,hs,as,ven){
        var iso=new Date(Date.UTC(y,mo,da,utcH,0,0)).toISOString().replace('.000Z','Z');
        return {id:String(id),uid:'s:600~l:'+lg+'~e:'+id,date:iso,name:al+' at '+h,season:{slug:slug},
          competitions:[{date:iso,status:{displayClock:"",type:{state:state,completed:state==='post',
            description:'',shortDetail:state==='post'?'FT':'Scheduled'}},venue:{fullName:ven},
            competitors:[{homeAway:'home',score:hs,team:{id:hid,displayName:h,logo:'/assets/icon192.png'}},
                         {homeAway:'away',score:as,team:{id:aid,displayName:al,logo:'/assets/icon192.png'}}]}]};
      };
      return Promise.resolve(new Response(JSON.stringify({events:[
        mk(1,700,'x','Arsenal','359','Liverpool','364',18,'pre','','','Emirates'),
        mk(2,740,'x','Real Madrid','86','Barcelona','83',20,'pre','','','Bernabeu'),
        mk(3,2391,'x','Al Ahly','104153','Zamalek','104154',17,'pre','','','Cairo Stadium'),
        mk(4,730,'x','AC Milan','103','Cagliari','2925',19,'post','2','1','San Siro'),
        mk(5,3946,'x','Galatasaray','4328','Besiktas','4329',16,'in','1','0','Rams Park'),
        mk(6,720,'x','Bayern Munich','132','Dortmund','124',18,'pre','','','Allianz'),
        mk(7,710,'x','PSG','160','Marseille','176',20,'pre','','','Parc'),
        mk(8,775,'x','Inter','110','Ajax','139',21,'pre','','','San Siro'),
        mk(9,21231,'x','Al Hilal','100','Al Nassr','101',17,'pre','','','Kingdom Arena')
      ]}),{status:200,headers:{'content-type':'application/json'}}));
    }
    return orig(u,o);
  };
 });

 // ---- top bar: does the extra tab still fit? ----
 console.log('TOPBAR',JSON.stringify(await ev(()=>{
   var tabs=[...document.querySelectorAll('.tab')].map(t=>({t:t.textContent.trim()||t.getAttribute('aria-label'),x:Math.round(t.getBoundingClientRect().left),w:Math.round(t.getBoundingClientRect().width),vis:getComputedStyle(t).display!=='none'}));
   var cl=document.getElementById('clock').getBoundingClientRect(),fs=document.getElementById('navfs').getBoundingClientRect();
   var last=tabs.filter(x=>x.vis).pop();
   return {tabs:tabs,clockLeft:Math.round(cl.left),fsLeft:Math.round(fs.left),lastTabRight:Math.round(last.x+last.w)};
 })));

 // ---- matches page, RTL geometry ----
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1600);
 const geo=()=>ev(()=>{
   var rows=[...document.querySelectorAll('.mtrow')];
   var r=rows[0],h=r.querySelector('.mth'),a=r.querySelector('.mta'),hn=r.querySelector('.mth .mtname'),an=r.querySelector('.mta .mtname');
   var chips=document.querySelector('.mtchips');
   var last=[...chips.querySelectorAll('.mtchip')].pop();
   var cr=chips.getBoundingClientRect(),lr=last.getBoundingClientRect();
   return {rowText:r.textContent.slice(0,60),homeBox:Math.round(h.getBoundingClientRect().left)+'..'+Math.round(h.getBoundingClientRect().right),
     awayBox:Math.round(a.getBoundingClientRect().left)+'..'+Math.round(a.getBoundingClientRect().right),
     homeNameX:Math.round(hn.getBoundingClientRect().left),awayNameX:Math.round(an.getBoundingClientRect().left),
     chipsRight:Math.round(cr.right),lastChipRight:Math.round(lr.right),chipsScroll:chips.scrollLeft,chipsW:Math.round(cr.width)};
 });
 console.log('EN geo:',JSON.stringify(await geo()));
 // tab into the last chip and see whether the row scrolls
 await ev(()=>{var cs=[...document.querySelectorAll('.mtchip')];cs[cs.length-1].focus();});await sleep(400);
 console.log('EN chip focus:',JSON.stringify(await ev(()=>{
   var chips=document.querySelector('.mtchips'),last=[...chips.querySelectorAll('.mtchip')].pop();
   return {scroll:chips.scrollLeft,lastRight:Math.round(last.getBoundingClientRect().right),boxRight:Math.round(chips.getBoundingClientRect().right),focused:document.activeElement.textContent};
 })));
 await p.screenshot({path:'/tmp/s34b-en.png'});

 // ---- Arabic ----
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1400);
 console.log('AR geo:',JSON.stringify(await geo()));
 await p.screenshot({path:'/tmp/s34b-ar.png'});
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='en';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);

 // ---- error state text ----
 await ev(()=>{var o=window.fetch;window.fetch=function(u,x){if(String(u).indexOf('espn')>=0)return Promise.reject(new Error('offline'));return o(u,x);};
   var b=[...document.querySelectorAll('.mtacts .btn')].find(x=>x.textContent==='Refresh');if(b)b.click();});await sleep(1500);
 console.log('ERR:',JSON.stringify(await ev(()=>{
   var m=document.querySelector('.mtmsg');
   return {msg:m?m.textContent:null,btn:[...document.querySelectorAll('.mtlist .btn')].map(b=>b.textContent),rows:document.querySelectorAll('.mtrow').length};
 })));
 await p.screenshot({path:'/tmp/s34b-err.png'});

 // ---- TMDB settings page ----
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(900);
 console.log('RAIL:',JSON.stringify(await ev(()=>[...document.querySelectorAll('.srail .ritem')].map(b=>b.textContent))));
 await ev(()=>{var b=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent==='TMDB API key');b.click();});await sleep(700);
 const tm=()=>ev(()=>{
   var pane=document.querySelector('.spane');
   var inp=document.getElementById('f_tmdb');
   var btns=[...pane.querySelectorAll('.btn')].map(b=>b.textContent);
   var qr=pane.querySelector('.tmqr .qr');
   var wrap=pane.querySelector('.tmwrap');
   return {h2:(pane.querySelector('h2')||{}).textContent,
     status:[...pane.querySelectorAll('.ssub')].slice(0,3).map(x=>x.textContent),
     input:inp?{type:inp.type,value:inp.value,len:inp.value.length}:null,
     btns:btns,qr:qr?{w:Math.round(qr.getBoundingClientRect().width),h:Math.round(qr.getBoundingClientRect().height)}:null,
     qrText:(pane.querySelector('.tmqr')||{}).textContent.slice(0,240),
     cols:wrap?[...wrap.children].map(c=>Math.round(c.getBoundingClientRect().left)+'/'+Math.round(c.getBoundingClientRect().width)):null,
     focus:document.activeElement.textContent.slice(0,40)};
 });
 console.log('TMDB page:',JSON.stringify(await tm()));
 await p.screenshot({path:'/tmp/s34b-tmdb.png'});

 // show/hide
 await ev(()=>{var b=[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Show / hide key');b.click();});await sleep(300);
 console.log('after show:',JSON.stringify(await ev(()=>{var i=document.getElementById('f_tmdb');return {type:i.type,value:i.value};})));
 // save a new key
 await ev(()=>{var i=document.getElementById('f_tmdb');i.value='newkey9876543210';var b=[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Save key & refresh');b.click();});await sleep(600);
 console.log('after save:',JSON.stringify({page:await tm(),pref:await ev(()=>JSON.parse(localStorage.getItem('prefs')||'{}').tmdbKey)}));
 // remove
 await ev(()=>{var b=[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Remove key');b.click();});await sleep(600);
 console.log('after remove:',JSON.stringify({page:await tm(),pref:await ev(()=>JSON.parse(localStorage.getItem('prefs')||'{}').tmdbKey)}));
 // arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';pr.tmdbKey='abcdef1234567890';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(600);
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 await ev(()=>{var b=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent.indexOf('TMDB')>=0);b.click();});await sleep(700);
 console.log('AR tmdb:',JSON.stringify(await ev(()=>{
   var pane=document.querySelector('.spane'),wrap=pane.querySelector('.tmwrap');
   return {h2:pane.querySelector('h2').textContent,btns:[...pane.querySelectorAll('.btn')].map(b=>b.textContent),
     cols:[...wrap.children].map(c=>Math.round(c.getBoundingClientRect().left)+'/'+Math.round(c.getBoundingClientRect().width)),
     rail:[...document.querySelectorAll('.srail .ritem')].map(b=>b.textContent)};
 })));
 await p.screenshot({path:'/tmp/s34b-tmdb-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
