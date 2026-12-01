const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const a=window.__app;a.st.tab='settings';a.render();});await sleep(800);
await p.evaluate(()=>{const bs=document.querySelectorAll('.srail .f');for(let i=0;i<bs.length;i++){if(bs[i].textContent.trim().toLowerCase().indexOf('prayer')===0){bs[i].click();return;}}});
await sleep(1500);
const before=await p.evaluate(()=>{const a=window.__app;return{tab:a.st.tab,view:a.st.view};});
const clicked=await p.evaluate(()=>{const bs=Array.prototype.slice.call(document.querySelectorAll('.spane button'));
 for(let i=0;i<bs.length;i++){if((bs[i].textContent||'').toLowerCase().indexOf('test the banner')>=0){bs[i].click();return true;}}return false;});
await sleep(1200);
const st1=await p.evaluate(()=>{const box=document.getElementById('adhan');const r=box.getBoundingClientRect();
 const sws=document.querySelectorAll('#adhan .adsw');
 return{shown:!box.classList.contains('hidden'),cls:box.className,w:Math.round(r.width),h:Math.round(r.height),
  left:Math.round(r.left),top:Math.round(r.top),swatches:sws.length,
  swOn:(document.querySelector('#adhan .adsw.on')||{}).textContent||'',
  title:(document.querySelector('#adhan .adt')||{}).textContent||'',
  tab:window.__app.st.tab,theme:(function(){try{return Store.prefs().adhanTheme||'(none)';}catch(e){return 'err';}})()};});
console.log('PREVIEW',JSON.stringify(st1),'clicked',clicked,'before',JSON.stringify(before));
await p.screenshot({path:'/downloads/t62-adhan-night.png'});
// pick the green theme
await p.evaluate(()=>{document.querySelector('#adhan .adsw-mamluk').click();});
await sleep(800);
const st2=await p.evaluate(()=>{const box=document.getElementById('adhan');
 return{cls:box.className,theme:(function(){try{return Store.prefs().adhanTheme;}catch(e){return 'err';}})(),
  swOn:(document.querySelector('#adhan .adsw.on')||{}).textContent||'',tab:window.__app.st.tab};});
console.log('AFTER_THEME',JSON.stringify(st2));
await p.screenshot({path:'/downloads/t62-adhan-green.png'});
// close returns to the same settings section
await p.evaluate(()=>{const bs=Array.prototype.slice.call(document.querySelectorAll('#adhan .adr button'));bs[bs.length-1].click();});
await sleep(700);
const st3=await p.evaluate(()=>{const box=document.getElementById('adhan');
 return{hidden:box.classList.contains('hidden'),tab:window.__app.st.tab,sec:window.__app.st.secNow,
  paneKids:document.querySelector('.spane').children.length};});
console.log('CLOSED',JSON.stringify(st3));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
