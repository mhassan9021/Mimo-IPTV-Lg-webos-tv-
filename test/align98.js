const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const R=await p.evaluate(async()=>{
 const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='310')[0];
 a.episodesDialog(s,null,true);await new Promise(r=>setTimeout(r,2200));
 const row=document.querySelectorAll('.eplist .ep')[1];
 const t=row.querySelector('.ept'),pp1=row.querySelector('.epp'),mid=row.querySelector('.epm');
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right)}};
 const rg=document.createRange();rg.selectNodeContents(pp1);const rects=[...rg.getClientRects()].map(x=>Math.round(x.left)+'..'+Math.round(x.right));
 return {ept:getComputedStyle(t).textAlign+'/'+getComputedStyle(t).direction,
  epp:getComputedStyle(pp1).textAlign+'/'+getComputedStyle(pp1).direction+'/'+getComputedStyle(pp1).display,
  mid:getComputedStyle(mid).textAlign+'/'+getComputedStyle(mid).direction,
  rowDir:getComputedStyle(row).direction,bodyCls:document.body.className,
  eppInline:pp1.style.textAlign,rects:rects,midR:R2(mid),ppR:R2(pp1),csv:getComputedStyle(pp1).webkitLineClamp};
});
console.log(JSON.stringify(R));
await b.close();})();
