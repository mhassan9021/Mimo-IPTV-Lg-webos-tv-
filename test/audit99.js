const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCAN=`(function(){
  var W=1920,H=1080,bad=[];
  var els=[].slice.call(document.querySelectorAll('#app *, #dialog *, #player *'));
  els.forEach(function(e){
    var r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    var cs=getComputedStyle(e);
    if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
    if(r.right>W+2||r.left<-2)bad.push({k:'off-x',cls:(e.className||e.tagName)+'',txt:(e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,40),x:[Math.round(r.left),Math.round(r.right)]});
    if(e.children.length===0){
      var t=(e.textContent||'').trim();
      if(t&&e.scrollWidth>e.clientWidth+2&&cs.textOverflow!=='ellipsis'&&cs.overflow!=='visible')
        bad.push({k:'clip',cls:(e.className||e.tagName)+'',txt:t.slice(0,40),w:[e.clientWidth,e.scrollWidth]});
    }
  });
  var m=document.getElementById('main');
  if(m&&m.scrollWidth>W+2)bad.push({k:'page-overflow',cls:'#main',x:[m.clientWidth,m.scrollWidth]});
  return bad;
})()`;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
for(const lang of ['en','ar']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 const screens=[
  ['home',()=>{}],
  ['live',()=>{document.querySelector('[data-tab="live"]').click();}],
  ['live-group-picker',()=>{window.__app.liveCatDialog();}],
  ['matches',()=>{var d=document.getElementById('dialog');d.className='hidden';d.innerHTML='';document.querySelector('[data-tab="matches"]').click();}],
  ['quran',()=>{document.querySelector('[data-tab="quran"]').click();}],
  ['movies',()=>{document.querySelector('[data-tab="movies"]').click();}],
  ['series',()=>{document.querySelector('[data-tab="series"]').click();}],
  ['series-episodes',()=>{var a=window.__app,all=a.st.data.series||[];var s=all.filter(x=>String(x.seriesId)==='310')[0];a.episodesDialog(s,null,true);}],
  ['search-empty',()=>{var d=document.getElementById('dialog');d.className='hidden';d.innerHTML='';document.querySelector('[data-tab="search"]').click();}],
  ['search-results',()=>{var i=document.querySelector('#content input');if(i){i.value='percy';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new KeyboardEvent('keydown',{keyCode:13,bubbles:true}));}}],
  ['my',()=>{var d=document.getElementById('dialog');d.className='hidden';d.innerHTML='';document.querySelector('[data-tab="my"]').click();}],
  ['settings',()=>{document.querySelector('[data-tab="sources"]').click();}],
  ['tracks',()=>{window.__app.play([{id:'v1',type:'movie',name:'Audit Movie',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0);}],
  ['dead-stream',()=>{window.__app.play([{id:'v2',type:'movie',name:'Dead Stream',url:'http://127.0.0.1:8101/missing.mp4'}],0);}]
 ];
 const report={};
 for(const [name,fn] of screens){
   try{await p.evaluate(fn);}catch(e){report[name]={err:String(e).slice(0,80)};continue;}
   await sleep(name==='dead-stream'?4500:1800);
   let r;try{r=await p.evaluate(SCAN);}catch(e){r=[{k:'scan-fail',txt:String(e).slice(0,60)}];}
   // dedupe by class+text
   const seen=new Set(),keep=[];
   for(const x of r){const key=x.k+'|'+x.cls+'|'+x.txt;if(seen.has(key))continue;seen.add(key);keep.push(x);}
   report[name]=keep.slice(0,10);
   await p.screenshot({path:'/downloads/audit99-'+lang+'-'+name+'.png'});
 }
 console.log(lang,JSON.stringify(report),'ERRS',JSON.stringify(errs.slice(0,4)));
 await p.close();
}
await b.close();})();
