const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--force-device-scale-factor=1'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080,deviceScaleFactor:1});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'اشتراكي',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(7000);
// the row arrows are pointer-hover furniture; a still for a post reads cleaner without them
await p.addStyleTag({content:'.sedge{display:none!important}#content .row{overflow:hidden!important}'});
// 1 home: nudge the content so the poster queue pumps, then back to the top
await p.evaluate(()=>{const c=document.getElementById('content');c.scrollTop=300;c.dispatchEvent(new Event('scroll'));});
await sleep(2500);
await p.evaluate(()=>{const c=document.getElementById('content');c.scrollTop=0;c.dispatchEvent(new Event('scroll'));
 [].forEach.call(document.querySelectorAll('.row .strip,.row .cards,.row [class*=strip]'),x=>{x.scrollLeft=0;});
 if(document.activeElement)document.activeElement.blur();});
await sleep(1800);
await p.evaluate(()=>{[].forEach.call(document.querySelectorAll('#content .row'),(r,i)=>{if(i>0)r.style.display='none';});});
await sleep(300);
console.log('imgs',JSON.stringify(await p.evaluate(()=>{const im=[].slice.call(document.querySelectorAll('.row .card img'));return {n:im.length,loaded:im.filter(x=>x.naturalWidth>0).length};})));
await p.screenshot({path:'/downloads/promo-1-home-ar.png'});
// 2 live
await p.evaluate(()=>{document.querySelector('.tab[data-tab="live"]').click();});
await sleep(3500);
await p.evaluate(()=>{const c=document.getElementById('content');c.scrollTop=300;c.dispatchEvent(new Event('scroll'));});
await sleep(2000);
await p.evaluate(()=>{const c=document.getElementById('content');c.scrollTop=0;c.dispatchEvent(new Event('scroll'));
 [].forEach.call(document.querySelectorAll('.row .strip,.row .cards,.row [class*=strip]'),x=>{x.scrollLeft=0;});
 [].forEach.call(document.querySelectorAll('.lrow2'),(r,i)=>{if(i>6)r.style.display='none';});
 if(document.activeElement)document.activeElement.blur();});
await sleep(1400);
await p.screenshot({path:'/downloads/promo-2-live-ar.png'});
// 3 movie detail
await p.evaluate(()=>{const a=window.__app;const ms=a.st.data.movies||[];
  let m=ms.filter(x=>x.name&&x.name.indexOf('XMovie')<0)[0]||ms[0];
  a.showDetail(m);});
await sleep(4500);
await p.evaluate(()=>{if(document.activeElement)document.activeElement.blur();});
await sleep(600);
await p.screenshot({path:'/downloads/promo-3-detail-ar.png'});
const info=await p.evaluate(()=>({who:document.getElementById('who').textContent.trim(),
  tab:document.querySelector('.tab.on')&&document.querySelector('.tab.on').dataset.tab,
  dlg:!document.getElementById('dialog').classList.contains('hidden'),
  title:(document.querySelector('#dialog h1')||{}).textContent||'',
  btns:[].slice.call(document.querySelectorAll('#dialog .btn')).map(x=>x.textContent),
  more:(document.querySelector('#dialog .more h3')||{}).textContent||''}));
console.log(JSON.stringify(info));
await b.close();
})();
