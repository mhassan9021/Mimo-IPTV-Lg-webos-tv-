const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
for(const lang of ['ar','en']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 await p.evaluate(()=>{const t=document.querySelector('[data-tab="series"]');if(t)t.click();});
 await sleep(3000);
 const L=await p.evaluate(()=>{
  const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)}};
  const cr=document.querySelector('.row.catrow'),cs=cr?getComputedStyle(cr):null;
  const cards=[...document.querySelectorAll('.row:not(.catrow) .strip .card')].filter(c=>c.getBoundingClientRect().right>0&&c.getBoundingClientRect().left<1920);
  const bd=cards.map(c=>{const g=c.querySelector('.badge');return g?{card:R2(c),badge:R2(g),txt:g.textContent.trim()}:null}).filter(Boolean);
  const nav=document.getElementById('navfs');
  const glyphs=(document.body.innerText.match(/[\u25BE\u25BC\u25B8\u25B6\u203A\u2039\u2190\u2192\u2304\u275A]/g)||[]);
  return {cat:{h:cr?R2(cr).h:0,bg:cs?cs.backgroundColor:'',rad:cs?cs.borderTopLeftRadius:''},
    badges:bd.slice(0,6),
    clipped:bd.filter(x=>x.badge.l<x.card.l+4||x.badge.r>x.card.r-4).length,
    navfs:!!nav,glyphs:glyphs,arrows:document.querySelectorAll('.arw').length,
    en:[...new Set([...document.querySelectorAll('h1,h2,h3,.t,.hints,.meta,.badge,.catstrip *')].map(e=>(e.textContent||'').trim()).filter(t=>/^[A-Za-z]/.test(t)&&!/^Mimo|^XSeries/.test(t)))].slice(0,8)};
 });
 await p.screenshot({path:'/downloads/v97-'+lang+'-list.png'});
 await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='310')[0];a.episodesDialog(s,null,true);});
 await sleep(2400);
 const E=await p.evaluate(()=>({plots:document.querySelectorAll('.eplist .ep .epp').length,
   more:(document.querySelector('.epmore')||{}).textContent||'',moreArw:document.querySelectorAll('.epmore .arw,.epmore .epchev').length,
   backArw:document.querySelectorAll('.epback .arw').length,
   glyphs:(document.getElementById('dialog').innerText.match(/[\u25BE\u25BC\u25B8\u25B6\u203A\u2039\u2190\u2192\u2304\u275A]/g)||[])}));
 await p.screenshot({path:'/downloads/v97-'+lang+'-ep.png'});
 console.log(lang,JSON.stringify(L),JSON.stringify(E),errs.slice(0,2));
 await p.close();
}
await b.close();})();
