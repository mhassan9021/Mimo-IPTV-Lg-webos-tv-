const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCAN=`(function(){
  var W=1920,H=1080,bad=[];
  function inStrip(e){var n=e;while(n&&n!==document.body){var cs=getComputedStyle(n);
    if((cs.overflowX==='auto'||cs.overflowX==='scroll'||cs.overflowX==='hidden')&&n.scrollWidth>n.clientWidth+4)return true;n=n.parentElement;}return false;}
  var els=[].slice.call(document.querySelectorAll('#app *, #dialog *'));
  els.forEach(function(e){
    var r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    var cs=getComputedStyle(e);
    if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
    if((r.right>W+2||r.left<-2)&&!inStrip(e))
      bad.push({k:'off-x',cls:(e.className||e.tagName)+'',txt:(e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,40),x:[Math.round(r.left),Math.round(r.right)]});
    if(e.children.length===0){
      var t=(e.textContent||'').trim();
      if(t&&e.scrollWidth>e.clientWidth+2&&cs.textOverflow!=='ellipsis'&&cs.overflow!=='visible')
        bad.push({k:'clip',cls:(e.className||e.tagName)+'',txt:t.slice(0,40),w:[e.clientWidth,e.scrollWidth]});
    }
  });
  var m=document.getElementById('main');
  if(m&&m.scrollWidth>W+2)bad.push({k:'page-overflow',x:[m.clientWidth,m.scrollWidth]});
  return bad;
})()`;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
for(const lang of [process.argv[2]||'en']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 const out={};
 async function scan(name,shot){
   await sleep(1000);
   let r=[];try{r=await p.evaluate(SCAN);}catch(e){r=[{k:'scan-fail',txt:String(e).slice(0,50)}];}
   const seen=new Set(),keep=[];
   for(const x of r){const key=x.k+'|'+x.cls+'|'+x.txt;if(seen.has(key))continue;seen.add(key);keep.push(x);}
   if(keep.length)out[name]=keep.slice(0,8);
   if(shot)await p.screenshot({path:'/downloads/a99-'+lang+'-'+name+'.png'});
 }
 async function close(){try{await p.evaluate(()=>{var a=window.__app;if(a.closePanel)a.closePanel();if(a.closeDialog)a.closeDialog();var d=document.getElementById('dialog');if(d)d.className='hidden';});}catch(e){}await sleep(500);}
 await scan('home',true);
 await p.evaluate(()=>document.querySelector('[data-tab="live"]').click());await scan('live',true);
 try{await p.evaluate(()=>{var b=document.getElementById('live_cat');if(b)b.click();});await scan('live-group-picker',true);await close();}catch(e){out['live-group-picker']=[{k:'open-fail',txt:String(e).slice(0,60)}];}
 try{await p.evaluate(()=>document.querySelector('[data-tab="matches"]').click());}catch(e){}await scan('matches',true);
 try{await p.evaluate(()=>document.querySelector('[data-tab="quran"]').click());}catch(e){}await scan('quran',true);
 try{await p.evaluate(()=>document.querySelector('[data-tab="movies"]').click());}catch(e){}await scan('movies',true);
 try{await p.evaluate(()=>{var a=window.__app,it=(a.st.data.movies||[])[0];if(it)a.showDetail(it);});await scan('movie-detail',true);}catch(e){out['movie-detail']=[{k:'open-fail',txt:String(e).slice(0,60)}];}await close();
 try{await p.evaluate(()=>document.querySelector('[data-tab="series"]').click());}catch(e){}await scan('series',true);
 try{await p.evaluate(()=>{var a=window.__app,all=a.st.data.series||[];var s=all.filter(x=>String(x.seriesId)==='310')[0];a.episodesDialog(s,null,true);});await scan('series-episodes',true);}catch(e){out['series-episodes']=[{k:'open-fail',txt:String(e).slice(0,60)}];}await close();
 try{await p.evaluate(()=>document.querySelector('[data-tab="my"]').click());}catch(e){}await scan('my',true);
 await p.evaluate(()=>document.querySelector('[data-tab="search"]').click());await scan('search-empty',true);
 await p.evaluate(()=>{var i=document.querySelector('input');if(i){i.focus();i.value='percy';i.dispatchEvent(new Event('input',{bubbles:true}));}});
 await p.keyboard.press('Enter');await scan('search-results',true);await close();
 await p.evaluate(()=>document.querySelector('[data-tab="sources"]').click());await scan('settings-root',true);
 const panels=await p.evaluate(()=>[...document.querySelectorAll('#content button,#content .btn,#content .row2')].map(b=>(b.textContent||'').trim()).filter(t=>t&&t.length<30));
 for(const label of panels.slice(0,16)){
   const opened=await p.evaluate(t=>{const bs=[...document.querySelectorAll('#content button,#content .btn,#content .row2')];const b=bs.filter(x=>(x.textContent||'').trim()===t)[0];if(b){b.click();return true;}return false;},label);
   if(!opened)continue;
   await scan('set-'+label.replace(/[^a-z0-9]+/gi,'-').toLowerCase().slice(0,20),false);
   await close();
   const still=await p.evaluate(()=>document.querySelectorAll('#content button').length>0);
   if(!still){await p.evaluate(()=>document.querySelector('[data-tab="sources"]').click());await sleep(800);}
 }
 // player panels
 await p.evaluate(()=>window.__app.play([{id:'v1',type:'movie',name:'Audit Movie',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0));await sleep(3500);
 await p.evaluate(()=>{var a=window.__app;if(a.showCtl)a.showCtl();});await scan('player',true);
 await p.evaluate(()=>window.__app.openCC());await scan('player-tracks',true);await close();
 await p.evaluate(()=>window.__app.closePlayer());await sleep(800);
 await p.evaluate(()=>window.__app.play([{id:'v2',type:'movie',name:'Dead Stream',url:'http://127.0.0.1:8101/missing.mp4'}],0));await sleep(5000);await scan('dead-stream',true);
 console.log(lang,JSON.stringify(out),'ERRS',JSON.stringify(errs.slice(0,4)));
 await p.close();
}
await b.close();})();
