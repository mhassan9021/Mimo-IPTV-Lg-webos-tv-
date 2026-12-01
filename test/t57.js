const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
// open Settings -> Prayer times
await p.evaluate(()=>{const a=window.__app;a.st.tab='settings';a.render();});await sleep(600);
await p.evaluate(()=>{const bs=document.querySelectorAll('.srail .f');for(let i=0;i<bs.length;i++){if(bs[i].textContent.trim().toLowerCase().indexOf('clock')===0){bs[i].click();return;}}});
await sleep(1500);
// find and click the city button
const clicked=null;
await sleep(1800);
const m=await p.evaluate(()=>{
  const cs=Array.prototype.slice.call(document.querySelectorAll('.ccard'));
  const rects=cs.map(e=>{const r=e.getBoundingClientRect();return{l:Math.round(r.left),r:Math.round(r.right),over:Math.round(r.right)-1920};});
  const on=document.querySelector('.ccard.on');
  const cs2=on?getComputedStyle(on):null;
  const imgs=Array.prototype.slice.call(document.querySelectorAll('.ccard img')).slice(0,4).map(i=>i.currentSrc||i.src);
  const grid=document.querySelector('.cgrid');
  return{n:cs.length,rects:rects.slice(0,8),worst:rects.reduce((a,c)=>Math.max(a,c.over),-9999),
   onShadow:cs2?cs2.boxShadow:null,onTransform:cs2?cs2.transform:null,onColor:cs2?cs2.backgroundColor:null,
   imgs:imgs,gridScrollW:grid?grid.scrollWidth:null,gridClientW:grid?grid.clientWidth:null};});
console.log('CITY',JSON.stringify(m));
await p.screenshot({path:'/downloads/t57-city.png'});
console.log('CLICKED',clicked);
console.log('ERRS',JSON.stringify(errs));await b.close();})();
