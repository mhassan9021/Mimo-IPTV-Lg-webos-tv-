const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=parseInt(process.env.W||'1920',10),H=parseInt(process.env.H||'1080',10),TAG=process.env.TAG||'tv';
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:W,height:H}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
// seed a realistic history: one resumable movie, one finished movie, one opened-not-started movie,
// and one show with 3 finished episodes + 1 in progress (the case that made 4 identical posters)
await p.evaluate(()=>{
  var M=(window.__app.st.data.movies||[]).slice(0,3);
  if(M[0])window.Store.touch(M[0],600,6900);                 // resumable
  if(M[1])window.Store.touch(M[1],6850,6900);                // finished
  if(M[2])window.Store.touch(M[2],0,6900);                   // opened, left
  var show="The Fresh Prince of Bel-Air",logo=(window.__app.st.data.series[0]||{}).logo||"";
  [1,2,3,4].forEach(function(n){
    var it={id:"e"+n,type:"episode",name:"S1 E"+n,show:show,season:1,ep:n,logo:logo,dur:1500};
    window.Store.touch(it,n<4?1480:(n===4?300:0),1500);
  });
});
// ---------- 1. movies rows
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});await sleep(1800);
let m=await p.evaluate(()=>{var rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),function(e){
 var r=e.getBoundingClientRect(),c=e.querySelector('.card'),cr=c?c.getBoundingClientRect():null;
 return {t:(e.querySelector('h2')||{}).textContent||'',rowH:Math.round(r.height),card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:''};});
 var ct=document.querySelectorAll('.cattile').length;
 return {tiles:ct,rows:rows.slice(0,4)};});
console.log(TAG,'MOVIES',JSON.stringify(m));
await p.screenshot({path:'/downloads/z90-'+TAG+'-movies.png'});
// ---------- 2. my tab
await p.evaluate(()=>{window.__app.st.tab='my';window.__app.st.view='rows';window.__app.render();});await sleep(1800);
let my=await p.evaluate(()=>{
 var rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),function(e){
  var names=Array.prototype.map.call(e.querySelectorAll('.card .t'),function(x){return x.textContent;});
  var c=e.querySelector('.card'),cr=c?c.getBoundingClientRect():null;
  return {t:(e.querySelector('h2')||{}).textContent||'',card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,
    n:e.querySelectorAll('.card').length,names:names};});
 var tabs=Array.prototype.map.call(document.querySelectorAll('.tab'),function(b){return b.textContent;});
 return {rows:rows,tabs:tabs};});
console.log(TAG,'MY',JSON.stringify(my,null,1));
await p.screenshot({path:'/downloads/z90-'+TAG+'-my.png'});
// ---------- 3. series rows + all-categories dialog
await p.evaluate(()=>{window.__app.st.tab='series';window.__app.st.view='rows';window.__app.render();});await sleep(1600);
await p.screenshot({path:'/downloads/z90-'+TAG+'-series.png'});
await p.evaluate(()=>{var t=document.querySelectorAll('.cattile');if(t.length)t[t.length-1].click();});await sleep(800);
let d=await p.evaluate(()=>({n:document.querySelectorAll('#dialog .cattile').length,open:!document.getElementById('dialog').classList.contains('hidden')}));
console.log(TAG,'CATDLG',JSON.stringify(d));
await p.screenshot({path:'/downloads/z90-'+TAG+'-catdlg.png'});
await p.evaluate(()=>{var K=window.Nav.KEY;function k(c){var e=document.createEvent('Event');e.initEvent('keydown',true,true);e.keyCode=c;e.which=c;document.activeElement.dispatchEvent(e);document.dispatchEvent(e);}[K.RIGHT,K.RIGHT,K.RIGHT,K.DOWN].forEach(k);});await sleep(400);
let nav=await p.evaluate(()=>({active:(document.activeElement.querySelector('.cn')||{}).textContent||''}));
console.log(TAG,'CATNAV',JSON.stringify(nav));
// ---------- 4. detail
await p.evaluate(()=>{window.__app.closeDialog&&window.__app.closeDialog();var it=(window.__app.st.data.movies||[])[0];window.__app.openItem(it,(window.__app.st.data.movies||[]).slice(0,20));});await sleep(1600);
let det=await p.evaluate(()=>{var s=document.querySelector('.det .mstrip'),c=s?s.querySelector('.card'):null,cr=c?c.getBoundingClientRect():null,img=c?c.querySelector('img'):null;
 return {stripClient:s?Math.round(s.clientWidth):0,stripScroll:s?Math.round(s.scrollWidth):0,card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:'',fit:img?getComputedStyle(img).objectFit:''};});
console.log(TAG,'DETAIL',JSON.stringify(det));
await p.screenshot({path:'/downloads/z90-'+TAG+'-detail.png'});
console.log('errs',JSON.stringify(errs.slice(0,4)));
await b.close();})();
