const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const a=window.__app;a.st.tab='settings';a.render();});await sleep(1500);
const info=await p.evaluate(()=>{const pane=document.querySelector('.spane'),rail=document.querySelector('.srail'),set=document.querySelector('.settings'),c=document.getElementById('content');
 const items=Array.prototype.map.call(rail.querySelectorAll('.ritem'),b=>b.textContent.trim());
 const r={items:items,paneKids:pane.children.length,paneTxt:(pane.textContent||'').trim().slice(0,60),
  setH:Math.round(set.getBoundingClientRect().height),contentH:Math.round(c.getBoundingClientRect().height),
  contentScrollH:c.scrollHeight,contentClientH:c.clientHeight,contentOverflow:getComputedStyle(c).overflowY,
  railScrollH:rail.scrollHeight,railClientH:rail.clientHeight,railOverflow:getComputedStyle(rail).overflowY,
  lastItemBottom:Math.round(rail.querySelectorAll('.ritem')[rail.querySelectorAll('.ritem').length-1].getBoundingClientRect().bottom),
  railBottom:Math.round(rail.getBoundingClientRect().bottom)};
 return r;});
console.log('AR_SETTINGS',JSON.stringify(info));
for(let i=0;i<info.items.length;i++){
  await p.evaluate(i=>{document.querySelectorAll('.srail .ritem')[i].click();},i);
  await sleep(500);
  const k=await p.evaluate(()=>{const pane=document.querySelector('.spane');return{kids:pane.children.length,txt:(pane.textContent||'').trim().slice(0,40)};});
  console.log('SEC',i,JSON.stringify(k));
}
await p.screenshot({path:'/downloads/t60-ar-settings.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
