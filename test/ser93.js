/* 0.9.93: series episode page - long titles and plots, list affordance, focus follow, EN and AR */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const measure=`(()=>{
 const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)}};
 const dlg=document.getElementById('dialog'),list=document.querySelector('.eplist'),more=document.querySelector('.epmore');
 const eps=[].slice.call(document.querySelectorAll('.eplist .ep'));
 const one=e=>{const t=e.querySelector('.ept'),pl=e.querySelector('.epp'),m=e.querySelector('.epm'),th=e.querySelector('.epth');
   return {ep:R(e),th:R(th),m:R(m),t:R(t),p:R(pl),pScroll:pl?pl.scrollHeight:0,pClient:pl?pl.clientHeight:0,
     ta:getComputedStyle(m).textAlign,title:t?t.textContent.slice(0,30):''};};
 const lr=R(list);
 return {dlg:R(dlg),list:lr,listScroll:{top:Math.round(list.scrollTop),ch:list.clientHeight,sh:list.scrollHeight},
   n:eps.length,first:one(eps[0]),last:one(eps[eps.length-1]),
   more:{text:more?more.textContent.trim():'',on:more?more.className.indexOf('on')>=0:false,op:more?getComputedStyle(more).opacity:'0'},
   focus:(document.activeElement&&document.activeElement.className)||'',
   focusRect:R(document.activeElement&&document.activeElement.classList&&document.activeElement.classList.contains('ep')?document.activeElement:null),
   docW:document.documentElement.clientWidth,docSW:document.documentElement.scrollWidth};
})()`;
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const out={};
for(const lang of ['en','ar']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 await p.evaluate(()=>{const a=window.__app,all=a.st.data.series||[];
  const s=all.filter(x=>String(x.seriesId)==='310')[0]||all[0];a.episodesDialog(s,null,true);});
 await sleep(2200);
 const before=await p.evaluate(measure);
 await p.screenshot({path:'/downloads/ser93-'+lang+'.png'});
 await p.evaluate(()=>{const a=document.querySelectorAll('.eplist .ep');a[a.length-1].focus({preventScroll:true});});
 await sleep(500);
 const after=await p.evaluate(measure);
 if(lang==='en')await p.screenshot({path:'/downloads/ser93-end.png'});
 out[lang]={before,after,errs:errs.slice(0,3)};
 await p.close();
}
const F=[];
for(const lang of ['en','ar']){
 const o=out[lang],B=o.before;
 if(o.errs.length)F.push(lang+': page errors '+o.errs[0]);
 if(B.docSW!==B.docW)F.push(lang+': page overflows horizontally ('+B.docSW+')');
 const rtl=lang==='ar';
 if(rtl){if(B.first.m.r>B.first.th.l+1)F.push('ar: text column starts under the still');
   if(B.first.t.l<B.first.ep.l+8)F.push('ar: title runs past the row');
   if(B.first.p.l<B.first.ep.l+8)F.push('ar: plot runs past the row');}
 else{if(B.first.m.l<B.first.th.r-1)F.push(lang+': text column starts under the still');
   if(B.first.t.r>B.first.ep.r-8)F.push(lang+': title runs past the row');
   if(B.first.p.r>B.first.ep.r-8)F.push(lang+': plot runs past the row');}
 if(B.first.t.h>70)F.push(lang+': title taller than two lines');
 if(B.first.p.h>62)F.push(lang+': plot taller than two lines ('+B.first.p.h+')');
 if(B.first.pScroll<=B.first.pClient)F.push(lang+': long plot was not clamped');
 if(!B.more.on)F.push(lang+': no affordance while episodes are cut off');
 if(B.more.op!=='1')F.push(lang+': affordance not visible');
 if(lang==='ar'&&B.first.ta!=='right')F.push('ar: text column not right aligned ('+B.first.ta+')');
 const A=o.after;
 if(A.focusRect&&A.list){if(A.focusRect.t<A.list.t-1||A.focusRect.b>A.list.b+1)F.push(lang+': focused episode not fully inside the list');}
 if(A.listScroll.top+A.listScroll.ch<A.listScroll.sh-8&&!A.more.on)F.push(lang+': affordance missing with more below');
 if(A.listScroll.top+A.listScroll.ch>=A.listScroll.sh-8&&A.more.on)F.push(lang+': affordance still on at the end');
}
const C=o=>({first:o.before.first,more:o.before.more,ls:o.before.listScroll,doc:o.before.docSW+'/'+o.before.docW,after:{focus:o.after.focus,focusRect:o.after.focusRect,ls:o.after.listScroll,more:o.after.more}});
console.log(JSON.stringify({en:C(out.en),ar:C(out.ar)},null,1));
console.log(F.length?('FAIL: '+F.join(' | ')):'PASS');
await b.close();
})();
