const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=parseInt(process.env.W||'1920',10),H=parseInt(process.env.H||'1080',10),TAG=process.env.TAG||'tv';
const box=r=>r?Math.round(r.width)+'x'+Math.round(r.height):null;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:W,height:H}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
await p.evaluate(()=>{var a=(window.__app.st.data.movies||[]).slice(0,3);
 a.forEach(function(it,i){window.Store.touch(it,120+i*90,6900);});
 if(a[0])window.Store.toggleFav(a[0]);if(a[1])window.Store.toggleFav(a[1]);});

// 1. movies rows
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});await sleep(1800);
let m=await p.evaluate(()=>{
 var rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),function(e){
  var r=e.getBoundingClientRect(),c=e.querySelector('.card'),cr=c?c.getBoundingClientRect():null;
  var img=e.querySelector('.card>img'),ir=img?img.getBoundingClientRect():null;
  return {t:(e.querySelector('h2')||{}).textContent||'',top:Math.round(r.top),rowH:Math.round(r.height),
   card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:'',
   img:ir?Math.round(ir.width)+'x'+Math.round(ir.height):null,
   pills:Array.prototype.map.call(e.querySelectorAll('.mins'),function(x){return x.textContent;}).length,
   bars:e.querySelectorAll('.bar').length};});
 var iw=window.innerWidth,bd=document.body.getBoundingClientRect();
 return {iw:iw,zoom:document.documentElement.style.zoom||'',body:Math.round(bd.width)+'x'+Math.round(bd.height),rows:rows.slice(0,4)};});
console.log(TAG,'ROWS',JSON.stringify(m));
await p.screenshot({path:'/downloads/v90-'+TAG+'-rows.png'});

// 2. movies grid
await p.evaluate(()=>{window.__app.st.view='grid';window.__app.render();});await sleep(1500);
m=await p.evaluate(()=>{var g=document.querySelector('.gridin'),c=g?g.querySelector('.card'):null;
 var cr=c?c.getBoundingClientRect():null,gr=g?g.getBoundingClientRect():null;
 var cs=Array.prototype.map.call(g?g.querySelectorAll('.card'):[],function(x){var r=x.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),cls:x.className};});
 return {grid:gr?Math.round(gr.width)+'x'+Math.round(gr.height):null,card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,
  cls:c?c.className:'',first6:cs.slice(0,6),rowsOnScreen:[].concat.apply([],cs.slice(0,12).map(function(x){return [x.top];})).filter(function(v,i,a){return a.indexOf(v)===i;})};});
console.log(TAG,'GRID',JSON.stringify(m));
await p.screenshot({path:'/downloads/v90-'+TAG+'-grid.png'});

// 3. detail page of first movie
await p.evaluate(()=>{var it=(window.__app.st.data.movies||[])[0];window.__app.st.view='rows';window.__app.openItem(it,(window.__app.st.data.movies||[]).slice(0,20));});
await sleep(1800);
m=await p.evaluate(()=>{var s=document.querySelector('.det .mstrip'),c=s?s.querySelector('.card'):null;
 var cr=c?c.getBoundingClientRect():null,sr=s?s.getBoundingClientRect():null;
 var img=c?c.querySelector('img'):null,ir=img?img.getBoundingClientRect():null;
 return {strip:sr?Math.round(sr.width)+'x'+Math.round(sr.height):null,stripClient:s?Math.round(s.clientWidth):null,
  card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:'',
  img:ir?Math.round(ir.width)+'x'+Math.round(ir.height):null,fit:img?getComputedStyle(img).objectFit:''};});
console.log(TAG,'DETAIL',JSON.stringify(m));
await p.screenshot({path:'/downloads/v90-'+TAG+'-detail.png'});

// 4. home rows
await p.evaluate(()=>{window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});await sleep(1500);
m=await p.evaluate(()=>{var rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),function(e){
  var r=e.getBoundingClientRect(),c=e.querySelector('.card'),cr=c?c.getBoundingClientRect():null;
  return {t:(e.querySelector('h2')||{}).textContent||'',rowH:Math.round(r.height),card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:'',pills:e.querySelectorAll('.mins').length};});
 return {rows:rows.slice(0,5)};});
console.log(TAG,'HOME',JSON.stringify(m));
await p.screenshot({path:'/downloads/v90-'+TAG+'-home.png'});
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
