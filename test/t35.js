/* 0.9.68: no square focus box anywhere: tabs, cards, episode rows. */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.st.cat=null;a.st.fromRows=false;a.render();});
await sleep(1200);
const info=await p.evaluate(()=>{
  const card=document.querySelectorAll('#content .rows .row')[1].querySelectorAll('.card')[1];
  card.focus({preventScroll:true});
  const cs=getComputedStyle(card),r=card.getBoundingClientRect();
  const tab=[].slice.call(document.querySelectorAll('.tab')).filter(t=>t.dataset.tab==='series')[0];
  return {active:document.activeElement===card,outline:cs.outlineStyle,shadow:cs.boxShadow.slice(0,80),tf:cs.transform,w:Math.round(r.width)};
});
console.log('CARD',JSON.stringify(info));
await sleep(300);
await p.screenshot({path:'/downloads/t35-card.png'});
await p.evaluate(()=>{[].slice.call(document.querySelectorAll('.tab')).filter(t=>t.dataset.tab==='series')[0].focus({preventScroll:true});});
await sleep(400);
console.log('TAB',JSON.stringify(await p.evaluate(()=>{const t=document.activeElement,cs=getComputedStyle(t);
  return {txt:t.textContent.trim(),bg:cs.backgroundColor,color:cs.color,outline:cs.outlineStyle+' '+cs.outlineWidth,shadow:cs.boxShadow.slice(0,50)};})));
await p.screenshot({path:'/downloads/t35-tab.png'});
await p.evaluate(()=>{const a=window.__app;const s=a.st.data.series.filter(x=>x.seriesId===301)[0];a.episodesDialog(s);});
await sleep(2000);
console.log('EP',JSON.stringify(await p.evaluate(()=>{const e=document.querySelector('#dialog .ep');const cs=getComputedStyle(e);
  return {active:document.activeElement===e,outline:cs.outlineStyle,shadow:cs.boxShadow.slice(0,50)};})));
await p.screenshot({path:'/downloads/t35-eps.png'});
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
