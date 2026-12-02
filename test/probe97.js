const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const t=document.querySelector('[data-tab="series"]');if(t)t.click();});
await sleep(3000);
const R=await p.evaluate(()=>{
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)}};
 const row=document.querySelector('.catrow');
 const chain=[];if(row){let e=row;for(let i=0;i<3&&e;i++,e=e.firstElementChild){const cs=getComputedStyle(e);chain.push({cls:e.className,bg:cs.backgroundColor,bd:cs.borderTopWidth+' '+cs.borderTopColor,rad:cs.borderTopLeftRadius,rect:R2(e),pad:cs.paddingLeft+'/'+cs.paddingRight});}}
 const strip=document.querySelector('.row .strip');
 const cards=[...document.querySelectorAll('.row .strip .card')];
 const f=cards[0],l=cards[cards.length-1];
 const bd=f?f.querySelector('.badge'):null;
 const navfs=document.getElementById('navfs');
 const ncs=navfs?getComputedStyle(navfs):null;
 const plat=document.documentElement.getAttribute('data-plat')||document.body.className;
 return {catChain:chain,
  strip:strip?{rect:R2(strip),scrollLeft:Math.round(strip.scrollLeft),sw:strip.scrollWidth,cw:strip.clientWidth,dir:getComputedStyle(strip).direction,ml:getComputedStyle(strip).marginLeft,mr:getComputedStyle(strip).marginRight,padl:getComputedStyle(strip).paddingLeft,padr:getComputedStyle(strip).paddingRight}:null,
  firstCard:f?R2(f):null,firstBadge:bd?{rect:R2(bd),txt:bd.textContent}:null,lastCard:l?R2(l):null,
  navfs:navfs?{disp:ncs.display,rect:R2(navfs),fsApi:!!document.documentElement.requestFullscreen}:null,
  plat:plat,rows:[...document.querySelectorAll('.row')].map(x=>({cls:x.className,r:R2(x)})),
  mainH:document.getElementById('main')?R2(document.getElementById('main')):null,
  contentPadB:getComputedStyle(document.getElementById('content')).paddingBottom};
});
console.log(JSON.stringify({catChain:R.catChain,strip:R.strip,firstCard:R.firstCard,firstBadge:R.firstBadge,lastCard:R.lastCard},null,1));
await b.close();})();
