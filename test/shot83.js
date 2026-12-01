const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const lang of ['en','ar']){
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'اشتراكي',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
 await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.render();});
 await sleep(4000);
 const M=await p.evaluate(()=>{const q=s=>document.querySelector(s);
  return {hero:!!q('.hero'),h1:(q('.hero h1')||{}).textContent,meta:(q('.hero .meta')||{}).textContent,
   tags:[].slice.call(document.querySelectorAll('.hero .meta .mtag')).map(x=>x.textContent),
   rows:[].slice.call(document.querySelectorAll('.row .rtitle, .rows .rtitle')).map(x=>x.textContent).slice(0,6),
   wide:document.querySelectorAll('.card.land').length, cards:document.querySelectorAll('.card').length};});
 console.log(lang,'M',JSON.stringify(M));
 await p.screenshot({path:'/downloads/mov83-'+lang+'.png'});
}
console.log('errs',errs.slice(0,3));
await b.close();})();
