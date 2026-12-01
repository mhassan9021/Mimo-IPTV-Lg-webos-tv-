const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
for(const lang of ['en','ar']){
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await p.evaluate(()=>{const a=window.__app;
  a.play([{id:'m1',type:'episode',name:'S1 E1',url:'http://127.0.0.1:8099/media/multi.m3u8'},{id:'m2',type:'episode',name:'S1 E2',url:'http://127.0.0.1:8099/media/movie.mp4'}],0);});
 await sleep(5000);
 const m=await p.evaluate(()=>{const a=window.__app;const v=document.getElementById('video');
  v.pause();a.showCtl('c_pp');
  const g=id=>document.getElementById(id);
  return {t:Math.round(v.currentTime*10)/10,dur:Math.round(v.duration),paused:v.paused,
   pp:g('c_pp').textContent,ppVis:getComputedStyle(g('c_pp')).visibility,
   cur:g('ccur').textContent,total:g('cdur').textContent,
   chips:[].slice.call(document.querySelectorAll('#cchips .chip')).filter(x=>getComputedStyle(x).display!=='none').map(x=>x.textContent.replace(/\s+/g,' ').trim()),
   osdPad:getComputedStyle(g('osd')).paddingLeft,osd:g('osd').textContent.slice(0,40),
   focus:document.activeElement.id};});
 console.log(lang,JSON.stringify(m));
 await p.screenshot({path:'/downloads/t80-'+lang+'.png'});
 // and with the subtitle chip focused, to show what focus looks like
 await p.evaluate(()=>{document.getElementById('ch_subs').focus();window.__app.showCtl('ch_subs');});
 await sleep(200);await p.screenshot({path:'/downloads/t80-'+lang+'-focus.png'});
}
await b.close();
})();
