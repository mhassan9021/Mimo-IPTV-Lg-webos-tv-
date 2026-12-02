const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
// series list
await p.evaluate(()=>{const t=document.querySelector('[data-tab="series"]');if(t)t.click();});
await sleep(3000);
const L=await p.evaluate(()=>{
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)}};
 const hero=document.querySelector('.hero');
 const meta=hero?[...hero.querySelectorAll('.meta,.hinfo .meta,.hero .meta')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).join(' || '):'';
 const badges=[...document.querySelectorAll('.card .badge,.tile .badge')].map(e=>e.textContent.trim());
 const strip=document.querySelector('.catrow .catstrip');
 const cs=strip?getComputedStyle(strip):null;
 const vm=document.getElementById('vmore');
 const chev=vm?vm.querySelector('.vmchev'):null;
 const cards=[...document.querySelectorAll('.row .strip .card')];
 const lastC=cards[cards.length-1];
 return {heroText:hero?hero.textContent.replace(/\s+/g,' ').slice(0,240):'',meta,
   badges:badges.slice(0,14),
   catBg:cs?(cs.backgroundColor+'/'+cs.borderTopWidth):'none',catR:strip?R2(strip):null,
   vmore:vm?{cls:vm.className,l:Math.round(vm.getBoundingClientRect().left),w:Math.round(vm.getBoundingClientRect().width),chevR:chev?R2(chev):null}:null,
   lastCard:lastC?R2(lastC):null,
   en:[...new Set([...document.querySelectorAll('h1,h2,h3,.cn,.cc,.t,.hints,.meta,.badge')].map(e=>(e.textContent||'').replace(/\s+/g,' ').trim()).filter(t=>/^[A-Za-z]/.test(t)&&!/^Mimo/.test(t)))].slice(0,10)};
});
await p.screenshot({path:'/downloads/ar96-list.png'});
// episode page
await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)==='330')[0];a.episodesDialog(s,null,true);});
await sleep(2400);
await p.evaluate(()=>{const rows=[].slice.call(document.querySelectorAll('.srow'));if(rows[4])rows[4].click();});
await sleep(1200);
const E=await p.evaluate(()=>{
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)}};
 const m=document.querySelector('.epshowmeta'),note=document.querySelector('.eps .note,.epnote,.hero .note');
 const row=document.querySelector('.eplist .ep'),em=row?row.querySelector('.epm'):null;
 return {meta:m?m.textContent.replace(/\s+/g,' ').trim():'',metaBidi:m?getComputedStyle(m).unicodeBidi:'',
   note:note?note.textContent.replace(/\s+/g,' ').slice(0,80):'',noteBidi:note?getComputedStyle(note).unicodeBidi:'',
   rowR:row?R2(row):null,emR:em?R2(em):null,
   en:[...new Set([...document.querySelectorAll('#dialog h2,#dialog h3,.epcap,.epshowmeta,.hints,.epmore,.ep .ept')].map(e=>(e.textContent||'').replace(/\s+/g,' ').trim()).filter(t=>/^[A-Za-z]/.test(t)))].slice(0,8)};
});
await p.screenshot({path:'/downloads/ar96-ep.png'});
await p.keyboard.press('Escape');await sleep(600);
// player, Arabic, seek to the middle
await p.evaluate(()=>{window.__app.play([{id:'v1',type:'movie',name:'Seek Test Movie',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0);});
await sleep(4000);
await p.evaluate(()=>{const a=window.__app;if(a.showCtl)a.showCtl();});
await p.keyboard.press('ArrowRight');await sleep(300);
const P=await p.evaluate(()=>{
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width)}};
 const f=document.getElementById('cfill'),k=document.getElementById('cknob'),bar=document.getElementById('cbar');
 const cf=getComputedStyle(f),ck=getComputedStyle(k);
 return {fill:{left:cf.left,right:cf.right,w:cf.width},knob:{left:ck.left,right:ck.right},bar:R2(bar),
   fillR:R2(f),knobR:R2(k),cur:document.getElementById('ccur').textContent,dur:document.getElementById('cdur').textContent};
});
await p.screenshot({path:'/downloads/ar96-play.png'});
console.log(JSON.stringify({L,E,P,errs:errs.slice(0,3)},null,1).slice(0,4000));
const F=[];
if(/Drama|Comedy|Family|Classic/.test(L.meta))F.push('English genre in the hero meta: '+L.meta);
if(!L.badges.length)F.push('no card badges found');
if(L.badges.some(x=>!/\/10/.test(x)))F.push('badge not in the x/10 form: '+L.badges.join(' | '));
if(L.badges.some(x=>/★\s*0(\.0)?(\/10)?/.test(x)))F.push('a zero rating still shows a badge: '+L.badges.join(' | '));
if(L.catBg&&!/rgba\(0, 0, 0, 0\)/.test(L.catBg))F.push('categories row still draws a panel: '+L.catBg);
if(L.vmore&&(!L.vmore.w||L.vmore.l<0))F.push('vmore box not positioned: '+JSON.stringify(L.vmore));
if(L.en.length)F.push('English on the Arabic list: '+L.en.join(' | '));
if(/IMDb/.test(E.meta)&&!/\/10/.test(E.meta))F.push('episode meta rating form differs: '+E.meta);
if(E.noteBidi!=='plaintext'&&E.note)F.push('provider note is not isolated: '+E.noteBidi);
if(E.en.length)F.push('English in the Arabic episode page: '+E.en.join(' | '));
if(E.emR&&E.rowR&&E.emR.w>1400)F.push('episode text column still spans the row: '+E.emR.w);
if(P.fill.right!=='auto'||P.fill.left!=='auto')F.push('fill is not anchored on one side: '+JSON.stringify(P.fill));
if(!(P.fillR.w>P.bar.w*0.3&&P.fillR.w<P.bar.w*0.9))F.push('fill width wrong: '+JSON.stringify(P.fillR)+' of '+JSON.stringify(P.bar));
if(!(P.knobR.l>P.bar.l+P.bar.w*0.3))F.push('knob not near the middle: '+JSON.stringify(P.knobR));
if(errs.length)F.push('page errors: '+errs[0]);
console.log(F.length?('FAIL: '+F.join(' | ')):'PASS');
await b.close();})();
