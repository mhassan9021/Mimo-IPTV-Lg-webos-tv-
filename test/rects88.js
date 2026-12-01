const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const R=e=>e?{x:Math.round(e.x),y:Math.round(e.y),w:Math.round(e.width),h:Math.round(e.height),r:Math.round(e.x+e.width),b:Math.round(e.y+e.height)}:null;
const ov=(a,b)=>a&&b&&!(a.r<=b.x||b.r<=a.x||a.b<=b.y||b.b<=a.y);
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const errs=[];
for(const [w,h] of [[1920,1080],[1280,720]]){
 for(const lang of ['en','ar']){
  const p=await b.newPage();await p.setViewport({width:w,height:h});p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8100/index.html');
  await p.evaluate(l=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
  await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
  const home=await p.evaluate(()=>{
    const g=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
    const cd=document.querySelector('#clock .cd');const cr=cd?cd.getBoundingClientRect():null;
    return {clock:g('clock'),cd:cr?{x:cr.x,y:cr.y,width:cr.width,height:cr.height}:null,fs:g('navfs'),clockDisp:getComputedStyle(document.getElementById('clock')).display,acts:document.querySelectorAll('.ppacts').length};
  });
  await p.evaluate(()=>{const S=window.Prayer.state;
   if(!S.times)S.times={Fajr:"05:02",Sunrise:"06:34",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"};
   window.__app.st.tab='prayer';window.__app.st.view='rows';window.__app.render();});
  await sleep(1500);
  const pr=await p.evaluate(()=>{
    const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
    const cl=document.getElementById('clock');
    return {clock:cl?g('#clock'):null,fs:g('#navfs'),clockDisp:cl?getComputedStyle(cl).display:null,acts:document.querySelectorAll('.ppacts').length,bodyCls:document.body.className};
  });
  const c=R(home.clock),cd=R(home.cd),f=R(home.fs),pc=R(pr.clock),pf=R(pr.fs);
  console.log(JSON.stringify({vp:w+'x'+h,lang,home:{clock:c,cd,fs:f,ovClockFs:ov(c,f),ovCdFs:ov(cd,f),gap:cd&&f?f.x-cd.r:null,clockDisp:home.clockDisp,acts:home.acts},
    prayer:{clock:pc,fs:pf,ov:ov(pc,pf),clockDisp:pr.clockDisp,acts:pr.acts,bodyCls:pr.bodyCls}}));
  if(lang==='ar'&&w===1920)await p.screenshot({path:'/downloads/fix88-prayer-ar.png'});
  if(lang==='en'&&w===1920)await p.screenshot({path:'/downloads/fix88-prayer-en.png'});
  await p.close();
 }
}
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
