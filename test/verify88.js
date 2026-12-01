const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const R=e=>e?{x:Math.round(e.x),w:Math.round(e.width),r:Math.round(e.x+e.width)}:null;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const errs=[];
for(const lang of ['en','ar']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 const home=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  return {tabs:q('#tabs'),fs:q('#navfs'),clock:q('#clock'),fsParent:document.getElementById('navfs').parentNode.id,
   fsInPill:document.getElementById('tabs').contains(document.getElementById('navfs')),
   clockDisp:getComputedStyle(document.getElementById('clock')).display,bodyCls:document.body.className};});
 await p.evaluate(()=>{const S=window.Prayer.state;
  if(!S.times)S.times={Fajr:"05:02",Sunrise:"06:34",Dhuhr:"11:44",Asr:"14:36",Maghrib:"16:55",Isha:"18:17"};
  window.__app.st.tab='prayer';window.__app.st.view='rows';window.__app.render();});
 await sleep(1600);
 const pr=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  const cl=document.getElementById('clock');
  return {tabs:q('#tabs'),fs:q('#navfs'),clock:q('#clock'),clockDisp:cl?getComputedStyle(cl).display:null,
   acts:document.querySelectorAll('.ppacts').length,btns:document.querySelectorAll('.ppbtn').length,bodyCls:document.body.className,
   h1:(document.querySelector('.ppttl h1')||{}).textContent};});
 // remote BACK from the prayer page
 await p.keyboard.press('Escape');
 await sleep(300);
 const kb=await p.evaluate(()=>{var ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=461;ev.which=461;document.dispatchEvent(ev);return 1;});
 await sleep(900);
 const after=await p.evaluate(()=>({tab:window.__app.st.tab,bodyCls:document.body.className,clockDisp:getComputedStyle(document.getElementById('clock')).display}));
 const t=R(home.tabs),f=R(home.fs),c=R(home.clock),pt=R(pr.tabs),pf=R(pr.fs);
 const ovl=(a,b2)=>a&&b2&&!(a.r<=b2.x||b2.r<=a.x);
 console.log(JSON.stringify({lang,home:{tabs:t,fs:f,clock:c,fsInPill:home.fsInPill,fsOverTabs:ovl(f,t),fsOverClock:ovl(f,c),clockDisp:home.clockDisp},
  prayer:{tabs:pt,fs:pf,clock:pr.clock,clockDisp:pr.clockDisp,acts:pr.acts,ppbtn:pr.btns,bodyCls:pr.bodyCls,fsOverTabs:ovl(pf,pt)},
  back:{tab:after.tab,clockDisp:after.clockDisp,bodyCls:after.bodyCls}}));
 if(lang==='ar'){await p.evaluate(()=>{window.__app.st.tab='prayer';window.__app.render();});await sleep(1200);await p.screenshot({path:'/downloads/fix88-prayer-ar.png'});
  await p.evaluate(()=>{window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});await sleep(1200);await p.screenshot({path:'/downloads/fix88-home-ar.png'});}
 if(lang==='en'){await p.evaluate(()=>{window.__app.st.tab='prayer';window.__app.render();});await sleep(1200);await p.screenshot({path:'/downloads/fix88-prayer-en.png'});
  await p.evaluate(()=>{window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});await sleep(1200);await p.screenshot({path:'/downloads/fix88-home-en.png'});}
 await p.close();
}
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
