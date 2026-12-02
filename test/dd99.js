const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
const R=await p.evaluate(()=>{
 const f=window.dedupeRows;if(!f)return {err:'not exposed'};
 const out=f([{title:'Documentary film',items:[{id:1}]},{title:'Documentary film',items:[{id:2}]},{title:'Action',items:[{id:3}]}]);
 return {n:out.length,titles:out.map(x=>x.title),counts:out.map(x=>x.items.length)};});
console.log(JSON.stringify(R));
await b.close();})();
