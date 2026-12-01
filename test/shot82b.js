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
 await p.evaluate(()=>{const a=window.__app;const s=(a.st.data.series||[]).filter(x=>/Fresh Prince/.test(x.name))[0]||a.st.data.series[0];a.openItem(s,[s]);});
 await sleep(4000);
 const A=await p.evaluate(()=>{const q=s=>document.querySelector(s);const g=s=>q(s);
  return {cls:document.getElementById('dialog').className,bg:getComputedStyle(document.getElementById('dialog')).backgroundColor,
   logo:(g('.serlogo')||{}).textContent,meta:(g('.sermeta')||{}).textContent,ep:(g('.serep')||{}).textContent,
   btns:[].slice.call(document.querySelectorAll('.sbtn')).map(x=>x.textContent.replace(/\s+/g,' ').trim()),
   art:(g('.serart')||{style:{}}).style.backgroundImage?'yes':'no',focus:document.activeElement.className};});
 console.log(lang,'A',JSON.stringify(A));
 await p.screenshot({path:'/downloads/ser82-'+lang+'.png'});
 // open More Episodes
 await p.evaluate(()=>{const b=[].slice.call(document.querySelectorAll('.sbtn')).filter(x=>/More Episodes|المزيد/.test(x.textContent))[0];b.click();});
 await sleep(3000);
 const B=await p.evaluate(()=>({cls:document.getElementById('dialog').className,bg:getComputedStyle(document.getElementById('dialog')).backgroundColor,rows:document.querySelectorAll('.srow').length,eps:document.querySelectorAll('.ep').length,cap:(document.querySelector('.epcap')||{}).textContent}));
 console.log(lang,'B',JSON.stringify(B));
 await p.screenshot({path:'/downloads/epl82-'+lang+'.png'});
}
console.log('errs',errs.slice(0,3));
await b.close();})();
