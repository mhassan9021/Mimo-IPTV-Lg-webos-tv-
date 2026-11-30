const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
const vis=()=>p.evaluate(()=>!document.getElementById('navback').classList.contains('hidden'));
const out={};
for(const t of ['home','live','movies','series','settings','matches','quran']){await p.evaluate(t=>{const a=window.__app;a.st.tab=t;a.st.view='rows';a.st.cat=null;a.render();},t);await sleep(500);out[t]=await vis();}
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.st.view='rows';a.render();});await sleep(500);
await p.evaluate(()=>{const a=window.__app;a.openCat('Movies',a.st.data.movies.slice(0,10));});await sleep(800);
out.grid=await vis();out.view=await p.evaluate(()=>window.__app.st.view);
await p.evaluate(()=>document.getElementById('navback').click());await sleep(600);
out.after=await p.evaluate(()=>window.__app.st.view+'/'+window.__app.st.tab);
console.log(JSON.stringify(out));await b.close();})();
