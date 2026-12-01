const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const lang of ['en','ar']){
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
 await p.evaluate(()=>{const S=window.Prayer.state;
   if(!S.times)S.times={Fajr:"05:02",Sunrise:"06:34",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"};
   if(!S.hijri)S.hijri={day:"22",month:{number:6,en:"Jumada al-Thani",ar:"جمادى الآخرة"},year:"1448"};
   window.__app.st.tab='prayer';window.__app.st.view='rows';window.__app.render();});
 await sleep(2000);
 const R=await p.evaluate(()=>({h1:(document.querySelector('.ppttl h1')||{}).textContent,city:(document.querySelector('.ppcity')||{}).textContent,
  time:(document.querySelector('.pptime')||{}).textContent,greg:(document.querySelector('.ppsub')||{}).textContent,
  hij:(document.querySelector('.ppsub2')||{}).textContent,next:(document.querySelector('.ppnext')||{}).textContent,
  cd:(document.querySelector('.ppchip')||{}).textContent,tiles:document.querySelectorAll('.pptile').length,on:document.querySelectorAll('.pptile.on').length,
  dua:(document.querySelector('.ppdua1')||{}).textContent.slice(0,30)}));
 console.log(lang,JSON.stringify(R));
 await p.screenshot({path:'/downloads/pray85-'+lang+'.png'});
}
console.log('errs',errs.slice(0,3));
await b.close();})();
