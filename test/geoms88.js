const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const R=e=>e?{x:Math.round(e.x),w:Math.round(e.width),r:Math.round(e.x+e.width)}:null;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const [w,h] of [[1920,1080],[1280,720]]){
 for(const lang of ['en','ar']){
  const p=await b.newPage();await p.setViewport({width:w,height:h});
  await p.goto('http://127.0.0.1:8100/index.html');
  await p.evaluate(l=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
  await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
  const g=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
   return {brand:q('#brand'),blogo:q('#blogo'),tabs:q('#tabs'),fs:q('#navfs'),clock:q('#clock'),fsParent:document.getElementById('navfs').parentNode.id};});
  const t=R(g.tabs),f=R(g.fs),c=R(g.clock),br=R(g.brand);
  console.log(JSON.stringify({vp:w+'x'+h,lang,tabs:t,fs:f,clock:c,brand:br,fsParent:g.fsParent,fsInsideTabs:!!(f&&t&&f.x>=t.x&&f.r<=t.r),gapTabsToClock:t&&c?c.x-t.r:null,gapBrandToTabs:t&&br?t.x-br.r:null}));
  await p.close();
 }
}
await b.close();})();
