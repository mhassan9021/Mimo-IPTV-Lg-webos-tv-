const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const errs=[];
async function shot(w,h,name,lang){
 const p=await b.newPage();await p.setViewport({width:w,height:h});p.on('pageerror',e=>errs.push(name+': '+e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 const m=await p.evaluate(()=>{const r=document.body.getBoundingClientRect();
   return{scale:window.__stageScale,vw:document.documentElement.clientWidth,vh:document.documentElement.clientHeight,
    bodyLeft:Math.round(r.left),bodyTop:Math.round(r.top),bodyRight:Math.round(r.right),bodyBottom:Math.round(r.bottom),
    transform:getComputedStyle(document.body).transform};});
 console.log(name,JSON.stringify(m));
 await p.screenshot({path:'/downloads/'+name+'.png'});await p.close();
}
await shot(1920,1080,'t59-tv','en');
await shot(1536,864,'t59-laptop','en');
await shot(1280,720,'t59-small','en');
console.log('ERRS',JSON.stringify(errs));await b.close();})();
