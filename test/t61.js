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
await p.evaluate(()=>{const a=window.__app;a.st.tab='settings';a.render();});await sleep(1200);
const rail=await p.$('.srail');const rb=await rail.boundingBox();
await p.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2);
for(let i=0;i<10;i++){await p.mouse.wheel({deltaY:200});await sleep(80);}
await sleep(400);
const end=await p.evaluate(()=>{const rail=document.querySelector('.srail'),c=document.getElementById('content');
 const items=rail.querySelectorAll('.ritem');const last=items[items.length-1].getBoundingClientRect();
 return{railTop:Math.round(rail.getBoundingClientRect().top),railBottom:Math.round(rail.getBoundingClientRect().bottom),
  railScrollTop:Math.round(rail.scrollTop),railScrollH:rail.scrollHeight,railClientH:rail.clientHeight,
  lastBottom:Math.round(last.bottom),lastTop:Math.round(last.top),gap:Math.round(rail.getBoundingClientRect().bottom-last.bottom),
  contentScrollTop:Math.round(c.scrollTop),contentScrollH:c.scrollHeight,contentClientH:c.clientHeight,
  paneKids:document.querySelector('.spane').children.length};});
console.log('RAIL_END',JSON.stringify(end));
await p.screenshot({path:'/downloads/t61-ar-settings-end.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
