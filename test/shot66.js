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
 await p.evaluate(()=>{const a=window.__app;a.play([{id:'e1',type:'episode',name:'S1 E1',url:'x'},{id:'e2',type:'episode',name:'S1 E2',url:'x'}],0);});
 await sleep(2500);
 const m=await p.evaluate(()=>{const a=window.__app;a.showCtl('c_pp');
   const g=id=>document.getElementById(id);
   return {focus:document.activeElement.id,chips:[].slice.call(document.querySelectorAll('#cchips .chip')).filter(x=>getComputedStyle(x).display!=='none').map(x=>x.textContent.replace(/\s+/g,' ').trim()),
     pp:g('c_pp').textContent,seekW:Math.round(g('c_seek').getBoundingClientRect().width),dur:g('cdur').textContent,
     chipRects:[].slice.call(document.querySelectorAll('#cchips .chip')).filter(x=>getComputedStyle(x).display!=='none').map(x=>{const r=x.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];}),
     barTop:Math.round(g('cbot').getBoundingClientRect().top),back:g('c_back').getBoundingClientRect().toJSON()};});
 console.log(lang,JSON.stringify(m));
 await p.screenshot({path:'/downloads/t66-'+lang+'.png'});
}
await b.close();
})();
