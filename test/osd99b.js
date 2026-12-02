const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{window.__app.play([{id:'v1',type:'movie',name:'OSD Test',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0);});
let d=0;for(let i=0;i<40;i++){await sleep(250);d=await p.evaluate(()=>{const v=document.getElementById('video');return isFinite(v.duration)?v.duration:0;});if(d>0)break;}
await p.evaluate(()=>{document.getElementById('video').pause();window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
await sleep(400);
for(let i=0;i<3;i++){await p.keyboard.press('ArrowRight');await sleep(200);}
const R=await p.evaluate(()=>{const cs=document.getElementById('cscrub'),bar=document.getElementById('cbar'),ch=document.getElementById('cchips'),cb=document.getElementById('cbot');
 const R2=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
 const ov=(a,b)=>!(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]);
 return {vis:getComputedStyle(cs).display,scrub:R2(cs),bar:R2(bar),chips:R2(ch),cbot:R2(cb),
  overChips:ov(R2(cs),R2(ch)),overBar:ov(R2(cs),R2(bar)),txt:cs.textContent.replace(/\s+/g,' '),
  ctlVis:!document.getElementById('ctl').classList.contains('hidden'),focus:document.activeElement.id};});
await p.screenshot({path:'/downloads/osd99b.png'});
console.log(JSON.stringify(R),errs.slice(0,2));
await b.close();})();
