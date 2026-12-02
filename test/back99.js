const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='330')[0];a.episodesDialog(s,null,true);});
await sleep(2500);
await p.evaluate(()=>{const rows=[...document.querySelectorAll('.srow')];if(rows[4])rows[4].click();});
await sleep(1200);
const before=await p.evaluate(()=>({srow:(document.querySelector('.srow.on')||{}).textContent||'',n:document.querySelectorAll('.eplist .ep').length}));
// play the first episode of that season
await p.evaluate(()=>{const r=document.querySelector('.eplist .ep');if(r)r.click();});
await sleep(3500);
const playing=await p.evaluate(()=>({player:!document.getElementById('player').classList.contains('hidden'),title:(document.getElementById('ctitle')||{}).textContent||''}));
const bk=async()=>{await p.evaluate(()=>{var ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=461;ev.which=461;document.dispatchEvent(ev);});};await bk();await sleep(500);await bk();await sleep(1800);
const after=await p.evaluate(()=>({dlg:!document.getElementById('dialog').classList.contains('hidden'),
  srow:(document.querySelector('.srow.on')||{}).textContent||'',n:document.querySelectorAll('.eplist .ep').length,
  hints:(document.querySelector('.hints')||{}).textContent||'',hks:document.querySelectorAll('.hints .hk').length,
  player:!document.getElementById('player').classList.contains('hidden')}));
await p.screenshot({path:'/downloads/back99.png'});
console.log(JSON.stringify({before,playing,after,errs:errs.slice(0,3)}));
await b.close();})();
