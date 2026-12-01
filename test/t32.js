/* 0.9.68 smoke: every tab draws, nothing throws. */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
for(const t of ['home','live','movies','series','matches','quran','search','settings']){
  await p.evaluate((t)=>{const a=window.__app;a.st.tab=t;a.st.view='rows';a.st.fromRows=false;a.st.cat=null;a.render();},t);
  await sleep(900);
  console.log(t,JSON.stringify(await p.evaluate(()=>({cards:document.querySelectorAll('#content .card').length,rows:document.querySelectorAll('#content .row').length,txt:document.getElementById('content').textContent.slice(0,60)}))));
}
console.log('ERRS',JSON.stringify(errs));
await b.close();})();
