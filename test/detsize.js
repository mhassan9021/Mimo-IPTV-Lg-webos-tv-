const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const [w,h,label] of [[1920,1080,'tv'],[1536,864,'laptop'],[1280,720,'small']]){
 for(const lang of ['en','ar']){
  const p=await b.newPage();await p.setViewport({width:w,height:h});
  await p.goto('http://127.0.0.1:8100/index.html');
  await p.evaluate((L)=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},lang);
  await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
  // open a movie detail page
  await p.evaluate(()=>{var it=(window.__app.st.data.movies||[])[0];if(it)window.__app.showDetail(it);});
  await sleep(2500);
  const m=await p.evaluate(()=>{
    const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
    const card=document.querySelector('.det .mstrip .card');
    const cs=card?getComputedStyle(card):null;
    const cap=document.querySelector('.det .mstrip .card .cap, .det .mstrip .card .ct, .det .mstrip .card span');
    const cs2=cap?getComputedStyle(cap):null;
    const strip=document.querySelector('.det .mstrip');
    return {iw:window.innerWidth,ih:window.innerHeight,dpr:window.devicePixelRatio,
      card:g('.det .mstrip .card'),cardCss:cs?{w:cs.width,h:cs.height}:null,
      img:g('.det .mstrip .card img'),
      strip:strip?{cw:strip.clientWidth,sw:strip.scrollWidth,h:Math.round(strip.getBoundingClientRect().height),top:Math.round(strip.getBoundingClientRect().top)}:null,
      capFont:cs2?cs2.fontSize:null,
      hero:g('.det .hero, .det .art, .det'),
      docH:document.documentElement.scrollHeight,winH:window.innerHeight};
  });
  console.log(label,lang,JSON.stringify(m));
  await p.close();
 }
}
await b.close();})();
