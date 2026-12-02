/* 0.9.94: the Arabic series page row by row - names, stills or placeholders, counts, durations, genres, hints */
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
await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];
 const s=all.filter(x=>String(x.seriesId)==='330')[0];
 a.episodesDialog(s,null,true);});
await sleep(2500);
// go to season 5 (30 episodes)
await p.evaluate(()=>{const rows=[].slice.call(document.querySelectorAll('.srow'));if(rows[4])rows[4].click();});
await sleep(1200);
const R=await p.evaluate(()=>{
 const R2=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)}};
 const rows=[].slice.call(document.querySelectorAll('.eplist .ep'));
 const dlg=document.getElementById('dialog');
 const rowInfo=rows.map(e=>{const t=e.querySelector('.ept'),th=e.querySelector('.epth'),pl=e.querySelector('.epp'),du=e.querySelector('.epd');
   const cs=getComputedStyle(th);
   return {name:t?t.textContent.trim():'',nameW:t?Math.round(t.getBoundingClientRect().width):0,
     still:(cs.backgroundImage||'none')!=='none',noimg:th.className.indexOf('noimg')>=0,ph:th.querySelector('.epthn')?th.querySelector('.epthn').textContent:'',
     dur:du?du.textContent:'',durL:du?Math.round(du.getBoundingClientRect().left):0,plot:pl?pl.textContent.slice(0,20):'',rect:R2(e)};});
 const txt=dlg.textContent;
 return {n:rows.length,rowInfo,
   cap:(document.querySelector('.epcap')||{}).textContent||'',
   meta:(document.querySelector('.epshowmeta')||{}).textContent||'',
   srown:(document.querySelector('.srow.on .srown')||{}).textContent||'',
   srowns:[].slice.call(document.querySelectorAll('.srown')).map(x=>x.textContent),
   more:(document.querySelector('.epmore')||{}).textContent||'',
   chev:document.querySelectorAll('.epmore .epchev').length,
   hints:(document.querySelector('.hints')||{}).textContent||'',
   tofu:txt.indexOf('\u25BE')>=0,
   dir:document.body.getAttribute('dir')};
});
console.log(JSON.stringify(R,null,1).slice(0,3000));
const F=[];
const rowHasName=R.rowInfo.every(r=>r.name.length>0);
if(!rowHasName)F.push('a row has no name');
if(R.rowInfo.some(r=>/^\d+$/.test(r.name)))F.push('a row name is only a number');
if(R.rowInfo.some(r=>!r.still&&!r.noimg))F.push('a row has neither a still nor a placeholder');
if(R.rowInfo.some(r=>r.noimg&&!r.ph))F.push('a placeholder without its number');
if(!/30 حلقة/.test(R.cap))F.push('cap count: '+R.cap);
if(R.srowns.some(x=>/حلقات/.test(x)))F.push('season rows still say حلقات: '+R.srowns.slice(0,3).join('|'));
if(R.rowInfo.some(r=>/min/.test(r.dur)))F.push('duration not in Arabic: '+R.rowInfo[0].dur);
if(R.rowInfo.some(r=>!/دقيقة/.test(r.dur)))F.push('duration missing دقيقة');
if(/كلاسيك/.test(R.meta))F.push('category leaked into the meta: '+R.meta);
if(/Drama|Comedy|Family/.test(R.meta))F.push('English genres in the Arabic meta: '+R.meta);
if(!/كوميديا/.test(R.meta))F.push('genres not translated: '+R.meta);
if(!/المزيد من الحلقات/.test(R.more))F.push('more-below not translated: '+R.more);
if(R.chev<1)F.push('chevron is not drawn');
if(R.tofu)F.push('tofu character still in the dialog text');
if(R.rowInfo.some(r=>r.durL<R.rowInfo[0].rect.l+300))F.push('episode length is pinned to the row edge, away from the name');
if(R.hints.indexOf('·')<0)F.push('hints have no separators: '+R.hints);
if(/★/.test(R.meta)&&R.meta.indexOf('★')>R.meta.indexOf('8.0'))F.push('star after the number: '+R.meta);
if(errs.length)F.push('page errors: '+errs[0]);
await p.screenshot({path:'/downloads/ar94.png'});
console.log(F.length?('FAIL: '+F.join(' | ')):'PASS');
await b.close();
})();
