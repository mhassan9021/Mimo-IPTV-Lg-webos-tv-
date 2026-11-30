const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en',tmdbKey:'abcdef1234567890'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4200);
 await ev(()=>{
  var orig=window.fetch;
  var LOGO='/assets/logo256.png';
  window.fetch=function(u,o){
    u=String(u);
    if(u.indexOf('site.api.espn.com')>=0){
      var m=/dates=(\d{8})/.exec(u),day=m?m[1]:'';
      var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
      var mk=function(id,lg,slug,h,hid,al,aid,utcH,state,hs,as,ven){
        var iso=new Date(Date.UTC(y,mo,da,utcH,0,0)).toISOString().replace('.000Z','Z');
        return {id:String(id),uid:'s:600~l:'+lg+'~e:'+id,date:iso,name:al+' at '+h,season:{slug:slug},
          competitions:[{date:iso,status:{displayClock:state==='in'?"67'":"",type:{state:state,completed:state==='post',description:'',shortDetail:state==='post'?'FT':state==='in'?"67'":'Scheduled'}},venue:{fullName:ven},
            competitors:[{homeAway:'home',score:hs,team:{id:hid,displayName:h,logo:LOGO}},
                         {homeAway:'away',score:as,team:{id:aid,displayName:al,logo:LOGO}}]}]};
      };
      return Promise.resolve(new Response(JSON.stringify({events:[
        mk(11,700,'x','Arsenal','359','Liverpool','364',17,'pre','','','Emirates Stadium'),
        mk(12,740,'x','Real Madrid','86','Barcelona','83',20,'pre','','','Santiago Bernabeu'),
        mk(13,2391,'x','Al Ahly','104153','Zamalek','104154',15,'pre','','','Cairo International Stadium'),
        mk(14,730,'x','AC Milan','103','Cagliari','2925',13,'post','2','1','San Siro'),
        mk(15,3946,'x','Galatasaray','4328','Besiktas','4329',18,'in','1','0','Rams Park'),
        mk(16,720,'x','Bayern Munich','132','Dortmund','124',16,'pre','','','Allianz Arena'),
        mk(17,710,'x','PSG','160','Marseille','176',19,'pre','','','Parc des Princes'),
        mk(18,775,'x','Inter','110','Ajax','139','21','pre','','','San Siro')
      ]}),{status:200,headers:{'content-type':'application/json'}}));
    }
    return orig(u,o);
  };
 });
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1600);
 await ev(()=>{var r=document.querySelectorAll('.mtrow')[1];r.focus();});await sleep(300);
 await p.screenshot({path:'/tmp/s34d-1.png'});
 // match dialog
 await ev(()=>{var r=[...document.querySelectorAll('.mtrow')].find(x=>/Al Ahly/.test(x.textContent));r.click();});await sleep(600);
 await p.screenshot({path:'/tmp/s34d-2.png'});
 // follow both, close
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .row2')].find(x=>/Follow Al Ahly/.test(x.textContent));b.click();});await sleep(500);
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent.trim()==='Close');b.click();});await sleep(500);
 // my teams
 await ev(()=>{[...document.querySelectorAll('.mtchip')].find(c=>c.textContent==='My teams').click();});await sleep(600);
 await p.screenshot({path:'/tmp/s34d-3.png'});
 await ev(()=>{[...document.querySelectorAll('.mtchip')].find(c=>c.textContent==='Top leagues').click();});await sleep(400);
 // arabic
 await ev(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);
 await ev(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1400);
 await ev(()=>{var r=document.querySelectorAll('.mtrow')[1];r.focus();});await sleep(300);
 await p.screenshot({path:'/tmp/s34d-4.png'});
 // arabic dialog
 await ev(()=>{var r=[...document.querySelectorAll('.mtrow')].find(x=>/Al Ahly/.test(x.textContent));r.click();});await sleep(600);
 await p.screenshot({path:'/tmp/s34d-5.png'});
 await ev(()=>{var b=[...document.querySelectorAll('#dialog .btn')].find(x=>/إغلاق/.test(x.textContent));b.click();});await sleep(400);
 // settings rail (Arabic) to check the last entry fits
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(800);
 console.log('RAIL AR:',JSON.stringify(await ev(()=>[...document.querySelectorAll('.srail .ritem')].map(b=>({t:b.textContent,y:Math.round(b.getBoundingClientRect().bottom)})))));
 await p.screenshot({path:'/tmp/s34d-6.png'});
 await ev(()=>{var b=[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent.indexOf('TMDB')>=0);b.click();});await sleep(900);
 await p.screenshot({path:'/tmp/s34d-7.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
