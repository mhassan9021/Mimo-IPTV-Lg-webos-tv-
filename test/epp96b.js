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
 const R=await p.evaluate(async()=>{
  const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='310')[0];
  a.episodesDialog(s,null,true);await new Promise(r=>setTimeout(r,2200));
  const rows=[...document.querySelectorAll('.eplist .ep')];
  const f=rows[0],pp1=f.querySelector('.epp'),mid=f.querySelector('.epm'),th=f.querySelector('.epth');
  const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),h:Math.round(r.height)}};
  const cs=pp1?getComputedStyle(pp1):null;
  const lh=cs?parseFloat(cs.lineHeight):0;
  return {n:rows.length,plot:pp1?pp1.textContent.slice(-30):'',plotH:pp1?R2(pp1).h:0,lh:lh,
   clamp:cs?cs.webkitLineClamp:'',disp:cs?cs.display:'',dir:pp1?pp1.getAttribute('dir'):'',
   overlap:pp1&&th?(R2(pp1).r>R2(th).l&&R2(pp1).l<R2(th).r):false,
   midR:mid?R2(mid):null,rowR:R2(f),scrollH:document.querySelector('.eplist').scrollHeight,
   bodyDir:document.body.getAttribute('dir')};
 });
 await p.screenshot({path:'/downloads/epp96-'+lang+'.png'});
 console.log(lang,JSON.stringify(R),errs.slice(0,2));
 await p.close();
}
await b.close();})();
