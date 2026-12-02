const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:1920,height:1080}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.render();
 var it=(window.__app.st.data.movies||[])[0];window.__app.openItem(it,(window.__app.st.data.movies||[]).slice(0,20));});
await sleep(2500);
const cast=[["Max Lindsey",""],["Sean William Scott","http://127.0.0.1:8099/logo/M0.svg"],["Fabienne Therese",""],["Ethan Suplee","http://127.0.0.1:8099/logo/M1.svg"],["Russ Tiller",""],["Michalina Scorsone","http://127.0.0.1:8099/logo/M2.svg"],["Kate Cobb",""],["John Doe","http://127.0.0.1:8099/logo/M3.svg"]];
await p.evaluate((cast)=>{var d=document.getElementById('dialog');
 if(d&&d._extras)d._extras({cast:cast.map(function(c){return {name:c[0],role:'',photo:c[1]};}),rating:6.2,trailer:''});},cast);
await sleep(3000);
const m=await p.evaluate(()=>{
 var cavs=Array.prototype.map.call(document.querySelectorAll('.det .cav'),function(a){var r=a.getBoundingClientRect();var s=getComputedStyle(a);
   return {x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),img:!!a.querySelector('img'),txt:a.textContent.trim(),fs:s.fontSize,fw:s.fontWeight,color:s.color};});
 var cns=Array.prototype.map.call(document.querySelectorAll('.det .cn'),function(a){var r=a.getBoundingClientRect();return {y:Math.round(r.top),h:Math.round(r.height),text:a.textContent.trim()};});
 var crs=Array.prototype.map.call(document.querySelectorAll('.det .cr'),function(a){var r=a.getBoundingClientRect();return Math.round(r.top);});
 var more=document.querySelector('.det .more'),ms=more?more.querySelector('.mstrip'):null;
 var L=more?more.querySelector('.sedge.l'):null,R=more?more.querySelector('.sedge.r'):null;
 var card=ms?ms.querySelector('.card'):null,ct=card?card.querySelector('.t'):null;
 var art=document.querySelector('.det .art');
 var ar=art?art.getBoundingClientRect():null;
 return {cavs:cavs,cns:cns,crs:crs,
  moreTop:more?Math.round(more.getBoundingClientRect().top):null,
  stripW:ms?ms.clientWidth:null,stripScroll:ms?ms.scrollWidth:null,sl:ms?ms.scrollLeft:null,
  L:L?{on:L.classList.contains('on'),disp:getComputedStyle(L).display,x:Math.round(L.getBoundingClientRect().left)}:null,
  R:R?{on:R.classList.contains('on'),disp:getComputedStyle(R).display,x:Math.round(R.getBoundingClientRect().left)}:null,
  card:card?{w:Math.round(card.getBoundingClientRect().width),h:Math.round(card.getBoundingClientRect().height)}:null,
  title:ct?{text:ct.textContent,op:getComputedStyle(ct).opacity,top:Math.round(ct.getBoundingClientRect().top)}:null,
  art:ar?{x:Math.round(ar.left),y:Math.round(ar.top),w:Math.round(ar.width),h:Math.round(ar.height)}:null};});
console.log(JSON.stringify(m,null,1));
await p.screenshot({path:'/downloads/det92.png'});
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
