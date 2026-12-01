/* 0.9.79: the player while it opens. No pause glyph over a black picture, and
   no information line left behind at the top once frames are moving. */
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
await p.evaluate(()=>{const a=window.__app;const m=(a.st.data.movies||[])[0];a.play([m],0);});
await sleep(400);
const during=await p.evaluate(()=>({
  pp:getComputedStyle(document.getElementById('c_pp')).visibility,
  big:getComputedStyle(document.getElementById('c_big')).visibility,
  osd:document.getElementById('osd').textContent
}));
await sleep(4000);
const after=await p.evaluate(()=>({
  pp:getComputedStyle(document.getElementById('c_pp')).visibility,
  osdFaded:document.getElementById('osd').classList.contains('fade'),
  osd:document.getElementById('osd').textContent,
  paused:document.getElementById('video').paused,
  t:Math.round(document.getElementById('video').currentTime*10)/10
}));
// mouse bar must not exist on a TV; on this desktop page it may, so only check
// that opening the remote bar closes it
const both=await p.evaluate(()=>{
  const a=window.__app;if(a.showCtl)a.showCtl();
  const mb=document.getElementById('mbar');
  return {mbarOn:mb?mb.classList.contains('on'):false};
});
console.log(JSON.stringify({during,after,both,errs:errs.slice(0,3)},null,1));
const fail=[];
if(during.pp!=='hidden')fail.push('pause glyph drawn while loading');
if(during.big!=='hidden')fail.push('big glyph drawn while loading');
if(!after.osdFaded)fail.push('osd line left on screen after playback started');
if(after.paused)fail.push('playback did not start');
if(both.mbarOn)fail.push('mouse bar still on when the remote bar opened');
if(errs.length)fail.push('page errors: '+errs[0]);
console.log(fail.length?('FAIL: '+fail.join(' | ')):'PASS');
await b.close();
})();
