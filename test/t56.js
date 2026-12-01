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
const measure=()=>p.evaluate(()=>{
  const W=1920;
  const cards=Array.prototype.map.call(document.querySelectorAll('.spane .scard'),e=>{const r=e.getBoundingClientRect();return{l:Math.round(r.left),r:Math.round(r.right),over:Math.round(r.right)-W};});
  const pane=document.querySelector('.spane');const pr=pane?pane.getBoundingClientRect():null;
  const top=document.getElementById('top');const tr=top?top.getBoundingClientRect():null;
  const h2=document.querySelector('.spane h2');const hr=h2?h2.getBoundingClientRect():null;
  const intro=document.querySelector('.spane h2 + .ssub');const ir=intro?intro.getBoundingClientRect():null;
  return{paneRight:pr?Math.round(pr.right):null,paneScrollW:pane?pane.scrollWidth:null,paneClientW:pane?pane.clientWidth:null,
   topBottom:tr?Math.round(tr.bottom):null,h2Top:hr?Math.round(hr.top):null,introTop:ir?Math.round(ir.top):null,
   cards:cards,worst:cards.reduce((a,c)=>Math.max(a,c.over),-9999)};});
const go=async(sec)=>{await p.evaluate(()=>{const a=window.__app;a.st.tab='settings';a.render();});await sleep(600);
 await p.evaluate(s=>{const bs=document.querySelectorAll('.srail .f');for(let i=0;i<bs.length;i++){const t=bs[i].textContent.trim().toLowerCase();if(t.indexOf(s)===0){bs[i].click();return;}}},sec);
 await sleep(1400);};
for(const sec of ['prayer','clock','profiles','accounts','playback','library']){
  await go(sec);
  console.log(sec.toUpperCase(),JSON.stringify(await measure()));
}
await go('prayer');await p.screenshot({path:'/downloads/t56-prayer.png'});
await go('clock');await p.screenshot({path:'/downloads/t56-clock.png'});
await go('profiles');await p.screenshot({path:'/downloads/t56-profiles.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
