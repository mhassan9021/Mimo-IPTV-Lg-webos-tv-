const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NAMES=["عربي يرضان الآن","تركي يرضان الآن","تركي مدبلج يرضان الآن","مسلسلات اجنبي تعرض الآن","مسلسلات مصرية 2026","مدبلج هندي","أنمي مترجم"];
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:1920,height:1080}});
const p=await b.newPage();
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
await p.evaluate((NAMES)=>{var S=window.__app.st,arr=S.data.series||[];
 S.cats.series=NAMES.map(function(n,i){return {category_id:String(100+i),category_name:(i%4===0?(19+i*7)+" - "+n:n)};});
 arr.forEach(function(it,i){it.cat=S.cats.series[i%NAMES.length].category_name;});
 S.tab='series';S.view='rows';window.__app.render();},NAMES);
await sleep(3500);
await p.screenshot({path:'/downloads/z90-tv-series-ar.png'});
const m=await p.evaluate(()=>({imgs:Array.prototype.filter.call(document.querySelectorAll('#content .row .card img'),function(i){return i.naturalWidth>0;}).length,
 total:document.querySelectorAll('#content .row .card img').length,
 phs:document.querySelectorAll('#content .row .card .ph').length}));
console.log('AR',JSON.stringify(m));
await b.close();})();
