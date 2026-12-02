/* 0.9.94: Arabic list page + episode page - chevrons mirrored and in the gutter, cards inside the panel, no English headings, no dead fullscreen */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.evaluateOnNewDocument(()=>{try{Object.defineProperty(Document.prototype,'fullscreenEnabled',{get:()=>false});Object.defineProperty(Document.prototype,'webkitFullscreenEnabled',{get:()=>false});Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined});Object.defineProperty(Element.prototype,'webkitRequestFullscreen',{value:undefined});}catch(e){}});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{const a=window.__app;a.st.tab='series';a.st.view='rows';a.render();});await sleep(2000);
const L=await p.evaluate(()=>{
 const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom)}};
 const rows=[].slice.call(document.querySelectorAll('.row'));
 const row=rows.filter(x=>x.querySelector('.strip .card'))[0];
 const strip=row.querySelector('.strip');
 const on=row.querySelector('.sedge.on')||row.querySelector('.sedge');const more=on,back=null;
 const cards=[].slice.call(strip.querySelectorAll('.card'));
 const last=cards[cards.length-1];
 const en=[].slice.call(document.querySelectorAll('h1,h2,h3,.cn,.cc,.t,.hints,.tab')).map(e=>(e.textContent||'').replace(/\s+/g,' ').trim()).filter(t=>/^[A-Za-z]/.test(t)&&!/^Mimo/.test(t)&&!/^[A-Z]{1,2}\d/.test(t));
 return {stripR:R(strip),more:R(more),back:R(back),moreOn:more?more.className:'',backOn:'',
   cardsN:cards.length,lastCard:R(last),panel:document.documentElement.clientWidth,
   navfs:!!document.getElementById('navfs'),vmore:(document.getElementById('vmore')||{}).className||'',
   en:[...new Set(en)].slice(0,14),
   moreArrow:more?getComputedStyle(more.querySelector('.sg'),':after').borderTopWidth:'',
   backDir:back?getComputedStyle(back).left+'/'+getComputedStyle(back).right:''};
});
await p.screenshot({path:'/downloads/ar94list.png'});
// episode page
await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='330')[0];a.episodesDialog(s,null,true);});
await sleep(2200);
await p.evaluate(()=>{const rows=[].slice.call(document.querySelectorAll('.srow'));if(rows[4])rows[4].click();});
await sleep(1000);
const E=await p.evaluate(()=>{const du=document.querySelector('.eplist .ep .epd');const en=[].slice.call(document.querySelectorAll('#dialog h2,#dialog h3,.epcap,.epshowmeta,.hints,.epmore')).map(e=>(e.textContent||'').replace(/\s+/g,' ').trim()).filter(t=>/^[A-Za-z]/.test(t));
 return {epdPos:getComputedStyle(du).position,epdAlign:getComputedStyle(du).textAlign,dur:du.textContent,en:[...new Set(en)].slice(0,10)};});
console.log(JSON.stringify({L,E,errs:errs.slice(0,3)},null,1));
const F=[];
if(L.navfs)F.push('fullscreen button still in the header');
if(!L.more||!L.moreOn.includes('on'))F.push('no more-chevron on the row');
if(L.more&&!(L.more.l<70||L.more.r>1850))F.push('chevron is not in a gutter ('+L.more.l+'..'+L.more.r+')');
if(L.stripR.l<56&&L.stripR.r>1864)F.push('strip spans the panel edge to edge');

if(L.en.length)F.push('English text on the Arabic page: '+L.en.join(' | '));
if(E.en.length)F.push('English text in the Arabic episode page: '+E.en.join(' | '));
if(E.epdPos!=='static')F.push('episode length still absolutely positioned');
if(errs.length)F.push('page errors: '+errs[0]);
console.log(F.length?('FAIL: '+F.join(' | ')):'PASS');
await b.close();})();
