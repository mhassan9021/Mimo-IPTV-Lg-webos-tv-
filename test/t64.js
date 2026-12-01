/* 0.9.78: the episode list. Checks what he can see on the TV: the show name
   inside the frame, the season that is on screen stated once, the episode
   number shown once, real names, plots and stills filled in from the free
   lookup, a focused season pill that does not look chosen, and Back going to
   the series page instead of out to the grid. */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.evaluateOnNewDocument(()=>{window.__tvmazeBase='http://127.0.0.1:8099/tvmaze';});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);

const out=[];
async function shot(name){await p.screenshot({path:'/downloads/'+name+'.png'});}
async function openEps(lang){
  await p.evaluate(l=>{const a=window.__app;try{Store.setPref('lang',l);I18N.set(l);}catch(e){}
    document.body.classList.toggle('rtl',l==='ar');document.documentElement.dir=(l==='ar')?'rtl':'ltr';
    a.st.tab='series';a.render();},lang);
  await sleep(800);
  const name=await p.evaluate(()=>{
    const a=window.__app;const list=(a.st.data.series||[]);
    const s=list.filter(x=>String(x.seriesId)==='320')[0]||{seriesId:320,name:'The Fresh Prince of Bel-Air',cover:''};
    a.showDetail(s);return s.name;});
  await sleep(600);
  // press the Episodes button the way a remote would
  await p.evaluate(()=>{const bs=Array.from(document.querySelectorAll('#dialog .btn'));
    const e=bs.filter(x=>/Episodes|الحلقات/.test(x.textContent))[0];if(e)e.click();});
  await sleep(2600);
  return name;
}
function measure(){
  return p.evaluate(()=>{
    const d=document.querySelector('#dialog'),dr=d.getBoundingClientRect();
    const h2=d.querySelector('.ephead h2'),h2r=h2.getBoundingClientRect();
    const cap=d.querySelector('.epcap');
    const tabs=Array.from(d.querySelectorAll('.stab'));
    const sel=tabs.filter(t=>t.classList.contains('on'))[0];
    const eps=Array.from(d.querySelectorAll('.ep'));
    const labels=eps.map(e=>{const l=e.querySelector('.epl');return l?l.textContent:'';});
    const plots=eps.filter(e=>e.querySelector('.epp')).length;
    const stills=eps.map(e=>{const t=e.querySelector('.epth');return t?(t.style.backgroundImage||''):'';});
    const uniq={};stills.forEach(s=>{if(s)uniq[s]=1;});
    const nums=eps.map(e=>e.querySelector('.epi')).filter(Boolean).length;
    const first=eps[0]?eps[0].getBoundingClientRect():null;
    return {
      dlg:{l:Math.round(dr.left),r:Math.round(dr.right)},
      title:h2.textContent,titleLeft:Math.round(h2r.left),titleRight:Math.round(h2r.right),
      titleClipped:h2.scrollWidth>h2.clientWidth+1,
      backVisible:(()=>{const k=d.querySelector('.epback');if(!k)return null;const r=k.getBoundingClientRect();const cs=getComputedStyle(k);return {l:Math.round(r.left),w:Math.round(r.width),txt:k.textContent.trim(),color:cs.color,opacity:cs.opacity};})(),
      cap:cap?cap.textContent:null,
      selected:sel?sel.textContent:null,
      labelDup:nums,firstLabel:labels[0],labels:labels.slice(0,3),
      rowLabelHasS:labels.filter(x=>/^S\d/.test(x)).length,
      plots,stillCount:Object.keys(uniq).length,
      rowH:Math.round(first?first.height:0),rowW:Math.round(first?first.width:0),
      scrollbar:getComputedStyle(d.querySelector('.eplist')).overflowY,
      navInDialog:d.querySelectorAll('.tab,.eptab,#tabs').length,
      topbar:(function(){const t=document.getElementById('top');if(!t)return null;const c=getComputedStyle(t);return {display:c.display,z:c.zIndex};})()
    };});
}
async function pressTab(n){
  await p.evaluate(n=>{const tabs=Array.from(document.querySelectorAll('#dialog .stab'));const t=tabs[n];if(t)t.focus({preventScroll:true});},n);
  await sleep(250);
}
async function back(){
  await p.evaluate(()=>{const ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=461;ev.which=461;document.dispatchEvent(ev);});
  await sleep(700);
  return p.evaluate(()=>({hidden:document.querySelector('#dialog').classList.contains('hidden'),
    det:!!document.querySelector('#dialog .det'),eps:document.querySelector('#dialog').classList.contains('eps')}));
}

/* --- English --- */
await openEps('en');
const en=await measure();
await shot('t64-EN');
/* move the cursor onto Season 6 without pressing OK: the list must not change */
await pressTab(5);
const foc=await p.evaluate(()=>{
  const tabs=Array.from(document.querySelectorAll('#dialog .stab'));
  const sel=tabs.filter(t=>t.classList.contains('on'))[0],fc=tabs.filter(t=>t===document.activeElement)[0];
  const cs=t=>{const c=getComputedStyle(t);return {bg:c.backgroundColor,bd:c.borderTopColor,sh:c.boxShadow};};
  const eps=Array.from(document.querySelectorAll('#dialog .ep')).map(e=>{const l=e.querySelector('.epl');return l?l.textContent:'';});
  return {selectedText:sel?sel.textContent:null,selected:sel?cs(sel):null,focused:fc?fc.textContent:null,focusStyle:fc?cs(fc):null,
    cap:document.querySelector('.epcap').textContent,firstRowLabel:eps[0]};});
await shot('t64-EN-focus');
/* press OK on Season 6 */
await p.evaluate(()=>{document.activeElement.click();});
await sleep(900);
const s6=await measure();
await shot('t64-EN-s6');
const bk=await back();
const topOnSeries=await p.evaluate(()=>{const t=document.getElementById('top');return t?getComputedStyle(t).display:null;});
await p.evaluate(()=>{const ev=document.createEvent('Event');ev.initEvent('keydown',true,true);ev.keyCode=461;ev.which=461;document.dispatchEvent(ev);});
await sleep(600);
const topBack=await p.evaluate(()=>{const t=document.getElementById('top');return t?getComputedStyle(t).display:null;});
const navInDet=await p.evaluate(()=>document.querySelectorAll('#dialog .tab,#dialog #tabs').length);

/* --- Arabic --- */
await openEps('ar');
const ar=await measure();
await shot('t64-AR');
const arBack=await back();

const res={en,s6,foc,bk,topOnSeries,topBack,navInDet,ar,arBack,errs:errs.slice(0,4)};
console.log(JSON.stringify(res,null,1));
const fail=[];
if(en.titleClipped)fail.push('title clipped');
if(!en.backVisible||en.backVisible.w<20)fail.push('back missing');
if(en.labelDup)fail.push('number gutter still there');
if(en.rowLabelHasS)fail.push('season prefix in row label');
if(!/Season 1/.test(en.cap||''))fail.push('caption season wrong: '+en.cap);
if(foc.selectedText!=='Season 1')fail.push('focus changed the season');
if(foc.focusStyle&&foc.focusStyle.bg===foc.selected.bg)fail.push('focused pill looks like the chosen one');
if(s6.selected!=='Season 6')fail.push('OK on Season 6 did not select it');
if(s6.selected!=='Season 6')fail.push('season 6 not selected: '+s6.selected);
if(!/Season 6/.test(s6.cap||''))fail.push('caption did not follow the season: '+s6.cap);
if(!/^Episode 1$/.test(s6.firstLabel||''))fail.push('season 6 first row label: '+s6.firstLabel);
if(!(s6.stillCount>1))fail.push('stills not filled: '+s6.stillCount);
if(!(s6.plots>3))fail.push('plots not filled: '+s6.plots);
if(!bk.det||bk.hidden)fail.push('Back left the series page: '+JSON.stringify(bk));
if(topOnSeries!=='none')fail.push('top bar still shows on the series page: '+topOnSeries);
if(topBack==='none')fail.push('top bar did not come back on the home screens');
if(navInDet)fail.push('nav still on the series page: '+navInDet);
if(ar.rowLabelHasS)fail.push('AR season prefix');
if(!/الموسم/.test(ar.cap||''))fail.push('AR caption: '+ar.cap);
if(en.navInDialog)fail.push('nav still inside the dialog: '+en.navInDialog);
if(en.topbar&&en.topbar.display!=='none')fail.push('top bar shows on the show screen: '+en.topbar.display);
if(ar.topbar&&ar.topbar.display!=='none')fail.push('top bar shows in AR: '+ar.topbar.display);
if(errs.length)fail.push('page errors: '+errs[0]);
console.log(fail.length?('FAIL: '+fail.join(' | ')):'PASS');
await b.close();process.exit(fail.length?1:0);
})();
