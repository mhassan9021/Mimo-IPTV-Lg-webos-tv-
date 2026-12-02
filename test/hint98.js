const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const R=await p.evaluate(async()=>{
 const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='310')[0];
 a.episodesDialog(s,null,true);await new Promise(r=>setTimeout(r,2200));
 const h=document.querySelector('.hints');
 const t=h?h.textContent:'';
 return {txt:t,segs:h?[...h.childNodes].map(n=>n.textContent):[],rj:(t.match(/رجوع/g)||[]).length};
});
console.log(JSON.stringify(R));
await b.close();})();
