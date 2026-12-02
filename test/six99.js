const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
// movie detail
await p.evaluate(()=>{document.querySelector('[data-tab="movies"]').click();});await sleep(2000);
await p.evaluate(()=>{var a=window.__app,it=(a.st.data.movies||[])[0];if(it)a.showDetail(it);});await sleep(2200);
const D=await p.evaluate(()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)]};
 const art=document.querySelector('.det .art'),txt=document.querySelector('.det .txt');
 return {art:art?R(art):null,txt:txt?R(txt):null,meta:(document.querySelector('.det .meta')||{}).textContent||''};});
await p.screenshot({path:'/downloads/six-ar-detail.png'});
// live footer
await p.evaluate(()=>{var d=document.getElementById('dialog');d.className='hidden';d.innerHTML='';document.querySelector('[data-tab="live"]').click();});await sleep(2500);
const L=await p.evaluate(()=>({pv:(document.querySelector('.pvhint')||{}).textContent||'',hks:document.querySelectorAll('.pvhint .hk').length,
  clearX:document.querySelectorAll('.lqclear .arw.x').length,clearTxt:(document.querySelector('.lqclear')||{}).textContent||''}));
await p.screenshot({path:'/downloads/six-ar-live.png'});
// episode page with no descriptions
await p.evaluate(()=>{var a=window.__app,all=a.st.data.series||[];var s=all.filter(x=>String(x.seriesId)==='330')[0];a.episodesDialog(s,null,true);});await sleep(2500);
await p.evaluate(()=>{const rows=[...document.querySelectorAll('.srow')];if(rows[4])rows[4].click();});await sleep(1200);
const E=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.eplist .ep')];const f=rows[0];
 const r=f?f.getBoundingClientRect():null;const nopp=document.querySelectorAll('.eplist .ep.nopp').length;
 return {n:rows.length,nopp,h:f?Math.round(r.height):0,cls:f?f.className:''};});
await p.screenshot({path:'/downloads/six-ar-ep.png'});
console.log(JSON.stringify({D,L,E,errs:errs.slice(0,3)}));
await b.close();})();
