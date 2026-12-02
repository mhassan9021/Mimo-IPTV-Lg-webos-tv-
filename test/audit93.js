/* 0.9.93: automated overflow / clipped-text sweep across the reachable screens, EN and AR */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCAN=`(()=>{
 const vw=window.innerWidth,vh=window.innerHeight,out=[];
 const scrollable=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if((cs.overflowX==='auto'||cs.overflowX==='scroll'||cs.overflowY==='auto'||cs.overflowY==='scroll')&&(p.scrollWidth>p.clientWidth+2||p.scrollHeight>p.clientHeight+2))return true;}return false;};
 const vis=e=>{const cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&parseFloat(cs.opacity||'1')>0.05;};
 document.querySelectorAll('body *').forEach(e=>{
   if(!vis(e))return;const r=e.getBoundingClientRect();if(r.width<3||r.height<3)return;
   const t=(e.textContent||'').replace(/\\s+/g,' ').trim();
   if(!t)return;
   const name=e.tagName.toLowerCase()+'.'+String(e.className||'').split(' ').slice(0,2).join('.')+(e.id?'#'+e.id:'');
   if((r.right>vw+2||r.left<-2)&&!scrollable(e))out.push({k:'off',n:name,t:t.slice(0,36),x:[Math.round(r.left),Math.round(r.right)]});
   else{
     const cs=getComputedStyle(e);
     if(e.children.length===0&&cs.textOverflow!=='ellipsis'&&!cs.webkitLineClamp&&cs.webkitLineClamp!=='3'&&(cs.overflow==='hidden'||cs.overflowX==='hidden')&&e.scrollWidth>e.clientWidth+3&&cs.whiteSpace==='nowrap')
       out.push({k:'clip',n:name,t:t.slice(0,36),w:[e.clientWidth,e.scrollWidth]});
   }
 });
 if(document.documentElement.scrollWidth>vw+2)out.push({k:'pageX',n:'html',t:'',w:[vw,document.documentElement.scrollWidth]});
 return out.slice(0,12);
})()`;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const res={};
for(const lang of ['en','ar']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 const steps=[];
 for(const tab of ['home','live','movies','series','my']){
   await p.evaluate(t=>{const a=window.__app;a.st.tab=t;a.st.view='rows';a.render();},tab);
   await sleep(1400);steps.push([tab,await p.evaluate(SCAN)]);
 }
 // detail (movie)
 await p.evaluate(()=>{const a=window.__app;const m=(a.st.data.movies||[])[0];if(m)a.openItem(m);});
 await sleep(1800);steps.push(['movie-detail',await p.evaluate(SCAN)]);
 await p.evaluate(()=>{try{window.__app.closeDialog();}catch(e){}});await sleep(400);
 // series episode page
 await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='310')[0]||all[0];a.episodesDialog(s,null,true);});
 await sleep(1800);steps.push(['series-eps',await p.evaluate(SCAN)]);
 await p.evaluate(()=>{try{window.__app.closeDialog();}catch(e){}});await sleep(400);
 // search with no results and with results
 await p.evaluate(()=>{const a=window.__app;try{a.st.tab='search';a.render();}catch(e){}});await sleep(1200);
 steps.push(['search-empty',await p.evaluate(SCAN)]);
 // settings
 await p.evaluate(()=>{try{window.__app.openSettings?window.__app.openSettings():document.querySelector('#tabs [data-tab=settings]').click();}catch(e){}});await sleep(1500);
 steps.push(['settings',await p.evaluate(SCAN)]);
 res[lang]={steps:steps.filter(s=>s[1].length),errs:errs.slice(0,4)};
 await p.close();
}
for(const lang of ['en','ar']){
 console.log('== '+lang+' errors:',JSON.stringify(res[lang].errs));
 for(const [name,list] of res[lang].steps)console.log('  '+name+': '+JSON.stringify(list));
}
await b.close();
})();
