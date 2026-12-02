const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
for(const lang of ['en','ar']){
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(l=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{window.__app.play([{id:'v1',type:'movie',name:'OSD Test',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0);});
await sleep(4000);
await p.evaluate(()=>{document.getElementById('video').pause();window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
const k=async(c)=>{await p.evaluate(c=>{var ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=c;ev.which=c;document.dispatchEvent(ev);},c);};
for(let i=0;i<3;i++){await p.keyboard.press('ArrowRight');await sleep(160);}
await sleep(500);
const R=await p.evaluate(()=>{const R2=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
 const cs=document.getElementById('cscrub'),bar=document.getElementById('cbar'),ch=document.getElementById('cchips'),ctl=document.getElementById('ctl');
 const overlap=(a,b)=>!(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]);
 const csR=cs?R2(cs):null,chR=ch?R2(ch):null,barR=bar?R2(bar):null,ctlR=ctl?R2(ctl):null;
 return {scrub:csR,chips:chR,bar:barR,ctl:ctlR,vis:cs?getComputedStyle(cs).display:'',
   border:cs?getComputedStyle(cs).borderTopColor+' '+getComputedStyle(cs).borderTopWidth:'',
   overChips:csR&&chR?overlap(csR,chR):null,overBar:csR&&barR?overlap(csR,barR):null,
   txt:cs?cs.textContent.replace(/\s+/g,' '):''};});
await p.screenshot({path:'/downloads/osd99-'+lang+'.png'});
// auto-hide check
await sleep(9000);
const H=await p.evaluate(()=>({ctlHidden:document.getElementById('ctl').classList.contains('hidden')}));
console.log(lang,JSON.stringify(R),JSON.stringify(H),errs.slice(0,2));
await p.close();
}
await b.close();})();
