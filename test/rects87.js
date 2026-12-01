const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PER=[["fajr",{Fajr:"00:10",Sunrise:"02:00",Dhuhr:"05:00",Asr:"08:00",Maghrib:"11:00",Isha:"14:00"}],
           ["sunrise",{Fajr:"00:10",Sunrise:"01:30",Dhuhr:"05:00",Asr:"08:00",Maghrib:"11:00",Isha:"14:00"}],
           ["dhuhr",{Fajr:"00:10",Sunrise:"00:30",Dhuhr:"01:20",Asr:"08:00",Maghrib:"11:00",Isha:"14:00"}],
           ["asr",{Fajr:"00:10",Sunrise:"00:20",Dhuhr:"00:30",Asr:"01:20",Maghrib:"11:00",Isha:"14:00"}],
           ["maghrib",{Fajr:"00:10",Sunrise:"00:20",Dhuhr:"00:30",Asr:"00:40",Maghrib:"01:20",Isha:"14:00"}],
           ["isha",{Fajr:"00:10",Sunrise:"00:20",Dhuhr:"00:30",Asr:"00:40",Maghrib:"00:50",Isha:"01:20"}]];
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
const out={};
for(const pair of PER){
 await p.evaluate(t=>{const S=window.Prayer.state;S.times=t;S.hijri={day:"22",month:{number:6,en:"Jumada al-Thani",ar:"جمادى الآخرة"},year:"1448"};
   window.__app.st.tab='prayer';window.__app.st.view='rows';window.__app.render();},pair[1]);
 await sleep(800);
 out[pair[0]]=await p.evaluate(()=>{
   const sel={title:'.ppttl h1',city:'.ppcity',greg:'.ppsub',hijri:'.ppsub2',time:'.pptime',next:'.ppnext',tile:'.pptile:not(.on) .ppv',tileName:'.pptile:not(.on) .ppn',dua:'.ppdua1',dua2:'.ppdua2',lab:'.pplab'};
   const o={};
   for(const k in sel){const e=document.querySelector(sel[k]);if(!e){o[k]=null;continue;}
     const r=e.getBoundingClientRect(),cs=getComputedStyle(e);
     o[k]={c:cs.color,r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};}
   return o;});
 await p.screenshot({path:'/downloads/pd-'+pair[0]+'.png'});
}
require('fs').writeFileSync('/tmp/rects87.json',JSON.stringify(out));
console.log('done');
await b.close();})();
