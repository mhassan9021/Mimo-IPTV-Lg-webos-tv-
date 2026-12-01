const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const lang of ['en','ar']){
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'اشتراكي',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
 await p.evaluate(()=>{const a=window.__app;const s=(a.st.data.series||[]).filter(x=>String(x.seriesId)==='320'||/Fresh Prince/.test(x.name))[0]||a.st.data.series[0];a.episodesDialog(s,null,false);});
 await sleep(3500);
 const m=await p.evaluate(()=>{const g=s=>document.querySelector(s);
  const rail=g('.eprail').getBoundingClientRect(),list=g('.eplist').getBoundingClientRect();
  const rows=[].slice.call(document.querySelectorAll('.srow')).slice(0,4).map(x=>({t:x.textContent.replace(/\s+/g,' ').trim(),on:x.classList.contains('on'),w:Math.round(x.getBoundingClientRect().width)}));
  const eps=[].slice.call(document.querySelectorAll('.ep')).slice(0,2).map(x=>{const t=x.querySelector('.epth').getBoundingClientRect();
    return {badge:(x.querySelector('.epbadge')||{}).textContent,still:[Math.round(t.width),Math.round(t.height)],title:(x.querySelector('.ept')||{}).textContent,plot:((x.querySelector('.epp')||{}).textContent||'').slice(0,40),dur:(x.querySelector('.epd')||{}).textContent};});
  return {rail:[Math.round(rail.left),Math.round(rail.width)],list:[Math.round(list.left),Math.round(list.width)],cap:g('.epcap').textContent,meta:g('.epshowmeta').textContent,rows,eps,acts:[].slice.call(document.querySelectorAll('.epact')).map(x=>x.textContent.trim()),focus:document.activeElement.className};});
 console.log(lang,JSON.stringify(m));
 await p.screenshot({path:'/downloads/ep82-'+lang+'.png'});
}
console.log('errs',errs.slice(0,3));
await b.close();})();
