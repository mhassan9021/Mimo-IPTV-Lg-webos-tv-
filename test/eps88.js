const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const streams=[];const infos=[];
p.on('request',r=>{const u=r.url();
 if(/\/series\/[^/]+\/[^/]+\/\d+\.\w+/.test(u))streams.push(u.replace('http://127.0.0.1:8099',''));
 if(/get_series_info/.test(u))infos.push(u.replace('http://127.0.0.1:8099',''));});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
const series=(id,name)=>({type:'series',id:'s'+id,seriesId:String(id),name:name,logo:'',cat:'Series'});
// 1. series 300 page then Play
await p.evaluate(s=>{window.__app.openItem(s);},series(300,'XSeries 1'));await sleep(2500);
let st1=await p.evaluate(()=>({dlg:document.querySelector('#dialog .serep')?document.querySelector('#dialog .serep').textContent:'(none)',play:(document.querySelector('#dialog .sbtn.primary')||{}).textContent}));
await p.evaluate(()=>{document.querySelector('#dialog .sbtn.primary').click();});await sleep(2500);
let src1=await p.evaluate(()=>document.getElementById('video').currentSrc||document.getElementById('video').src);
await p.evaluate(()=>{window.__app.closePlayer();});await sleep(800);
// 2. series 301 page then Play
await p.evaluate(s=>{window.__app.openItem(s);},series(301,'XSeries 2'));await sleep(2500);
let st2=await p.evaluate(()=>({dlg:document.querySelector('#dialog .serep')?document.querySelector('#dialog .serep').textContent:'(none)',play:(document.querySelector('#dialog .sbtn.primary')||{}).textContent}));
await p.evaluate(()=>{document.querySelector('#dialog .sbtn.primary').click();});await sleep(2500);
let src2=await p.evaluate(()=>document.getElementById('video').currentSrc||document.getElementById('video').src);
await p.evaluate(()=>{window.__app.closePlayer();});await sleep(800);
// 3. episodesDialog for 301, click the second row
await p.evaluate(s=>{window.__app.episodesDialog(s,null,true);},series(301,'XSeries 2'));await sleep(2500);
const rows=await p.evaluate(()=>Array.prototype.map.call(document.querySelectorAll('#dialog .eprow'),e=>e.textContent.replace(/\s+/g,' ').slice(0,60)));
await p.evaluate(()=>{var r=document.querySelectorAll('#dialog .eprow');if(r[1])r[1].click();});await sleep(2500);
let src3=await p.evaluate(()=>document.getElementById('video').currentSrc||document.getElementById('video').src);
// history keys
const hist=await p.evaluate(()=>{var h=JSON.parse(localStorage.getItem('history')||'{}');return Object.keys(h).map(k=>({k:k,show:h[k].show,url:h[k].url,id:h[k].id,name:h[k].name}));});
console.log('s1page',JSON.stringify(st1));
console.log('src1',src1);
console.log('s2page',JSON.stringify(st2));
console.log('src2',src2);
console.log('eprows',JSON.stringify(rows));
console.log('src3',src3);
console.log('infos',JSON.stringify(infos));
console.log('streams',JSON.stringify(streams));
console.log('history',JSON.stringify(hist));
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
