const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1440,900'],headless:'new',defaultViewport:null});
const p=(await b.pages())[0]||await b.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const env=await p.evaluate(()=>({iw:window.innerWidth,ih:window.innerHeight,dpr:window.devicePixelRatio,
  docW:document.documentElement.clientWidth,bodyW:document.body.clientWidth,
  vv:window.visualViewport?{w:Math.round(window.visualViewport.width),scale:window.visualViewport.scale}:null}));
console.log('ENV',JSON.stringify(env));
// Movies tab
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});
await sleep(3000);
const mv=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
  const cards=Array.prototype.map.call(document.querySelectorAll('.row .card'),e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height);});
  const rows=Array.prototype.map.call(document.querySelectorAll('.row'),e=>{const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height)};});
  return {pill:g('#tabs'),firstCard:g('.row .card'),sizes:cards.slice(0,8),rows:rows.slice(0,6),content:g('#content'),
    contentScroll:{sw:document.getElementById('content').scrollWidth,cw:document.getElementById('content').clientWidth}};
});
console.log('MOVIES',JSON.stringify(mv));
await p.screenshot({path:'/downloads/desk89-movies.png'});
// grid
await p.evaluate(()=>{var l=window.__app.st.data.movies||[];var c=(l[0]&&l[0].cat)||'';window.__app.openCat(c);});
await sleep(2000);
const gr=await p.evaluate(()=>{
  const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
  const cards=Array.prototype.map.call(document.querySelectorAll('.gridin .card'),e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height);});
  return {gridin:g('.gridin'),card:g('.gridin .card'),sizes:cards.slice(0,6),docH:document.documentElement.scrollHeight,winH:window.innerHeight};
});
console.log('GRID',JSON.stringify(gr));
await p.screenshot({path:'/downloads/desk89-grid.png'});
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
