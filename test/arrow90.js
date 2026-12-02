const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:1920,height:1080}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});await sleep(2500);
let m=await p.evaluate(()=>{
  var row=document.querySelectorAll('#content .row')[1];   // Your Next Watch
  var s=row.querySelector('.strip');
  var L=row.querySelector('.sedge.l'),R=row.querySelector('.sedge.r');
  var lr=L?L.getBoundingClientRect():null,rr=R?R.getBoundingClientRect():null;
  return {stripW:s.clientWidth,scrollW:s.scrollWidth,sl:s.scrollLeft,cards:s.querySelectorAll('.card').length,
    L:{on:L.classList.contains('on'),x:lr?Math.round(lr.left):null,w:lr?Math.round(lr.width):null,disp:getComputedStyle(L).display},
    R:{on:R.classList.contains('on'),x:rr?Math.round(rr.left):null,w:rr?Math.round(rr.width):null,disp:getComputedStyle(R).display}};});
console.log('BEFORE',JSON.stringify(m));
// pointer click the right chevron
await p.evaluate(()=>{document.querySelectorAll('#content .row')[1].querySelector('.sedge.r').click();});await sleep(600);
let m2=await p.evaluate(()=>{var row=document.querySelectorAll('#content .row')[1],s=row.querySelector('.strip');
  return {sl:s.scrollLeft,L:row.querySelector('.sedge.l').classList.contains('on'),R:row.querySelector('.sedge.r').classList.contains('on')};});
console.log('AFTER CLICK',JSON.stringify(m2));
await p.screenshot({path:'/downloads/arrow90.png'});
// remote right at the end of the row: focus the last card, press right 3x
let m3=await p.evaluate(()=>{
  var row=document.querySelectorAll('#content .row')[1],s=row.querySelector('.strip');
  var cards=s.querySelectorAll('.card');var last=cards[cards.length-1];
  last.focus({preventScroll:true});
  var K=window.Nav.KEY;
  for(var i=0;i<3;i++){var e=document.createEvent('Event');e.initEvent('keydown',true,true);e.keyCode=K.RIGHT;e.which=K.RIGHT;document.dispatchEvent(e);}
  var a=document.activeElement,r=a.getBoundingClientRect(),sr=s.getBoundingClientRect();
  return {sl:s.scrollLeft,focusName:(a.querySelector('.t')||{}).textContent||'',
    visible:r.left>=sr.left-1&&r.right<=sr.right+1,L:row.querySelector('.sedge.l').classList.contains('on'),R:row.querySelector('.sedge.r').classList.contains('on')};});
console.log('REMOTE',JSON.stringify(m3));
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
