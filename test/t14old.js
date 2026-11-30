const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1366,height:768});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8101/index.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
for(const run of ['first','second']){
 const t1=Date.now();await p.goto('http://127.0.0.1:8101/index.html?nogate',{waitUntil:'domcontentloaded'});
 let t=null;for(let i=0;i<600;i++){const n=await p.evaluate(()=>window.__app&&__app.st.loaded?__app.st.data.movies.length:-1);if(n>0){t=Date.now()-t1;break;}await sleep(50);}
 await sleep(2500);
 console.log(run,'library visible after ms',t,JSON.stringify(await p.evaluate(()=>[__app.st.data.live.length,__app.st.data.movies.length,document.querySelector('#status,.status')?document.querySelector('#status,.status').textContent.slice(0,90):''])));}
console.log(JSON.stringify(errs));await b.close();})();
