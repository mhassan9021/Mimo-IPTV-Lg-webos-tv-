const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);

async function run(lang,tag){
  await p.evaluate(l=>{const a=window.__app;try{Store.setPref('lang',l);I18N.set(l);}catch(e){}document.body.classList.toggle('rtl',l==='ar');document.documentElement.dir=(l==='ar')?'rtl':'ltr';a.st.tab='series';a.render();},lang);
  await sleep(1200);
  const opened=await p.evaluate(()=>{
    const a=window.__app;const list=(a.st.data.series||[]);
    let s=list.filter(x=>String(x.seriesId)==='310')[0];
    if(!s){s={seriesId:310,name:'Long Season Show',cover:'',plot:''};}
    a.episodesDialog(s);return s.name;});
  await sleep(2500);
  const m=await p.evaluate(()=>{
    const box=document.querySelector('#dialog .eplist');
    const eps=Array.prototype.slice.call(document.querySelectorAll('#dialog .ep'));
    const r0=eps.length?eps[0].getBoundingClientRect():null;
    const rr=eps.length?eps[eps.length-1].getBoundingClientRect():null;
    const dr=document.querySelector('#dialog').getBoundingClientRect();
    const bk=document.querySelector('#dialog .epback');
    const bkr=bk?bk.getBoundingClientRect():null;
    const bcs=bk?getComputedStyle(bk):null;
    const h2=document.querySelector('#dialog .ephead h2');
    const h2r=h2?h2.getBoundingClientRect():null;
    const pEl=document.querySelector('#dialog .epp');
    const pcs=pEl?getComputedStyle(pEl):null;
    return{count:eps.length,boxScrollTop:box?box.scrollTop:null,boxScrollH:box?box.scrollHeight:null,boxClientH:box?box.clientHeight:null,
      boxOverflowY:box?getComputedStyle(box).overflowY:null,
      firstLeft:r0?Math.round(r0.left):null,firstRight:r0?Math.round(r0.right):null,
      lastRight:rr?Math.round(rr.right):null,dialogLeft:Math.round(dr.left),dialogRight:Math.round(dr.right),
      backLeft:bkr?Math.round(bkr.left):null,backRight:bkr?Math.round(bkr.right):null,backBg:bcs?bcs.backgroundColor:null,backRadius:bcs?bcs.borderRadius:null,
      titleLeft:h2r?Math.round(h2r.left):null,titleRight:h2r?Math.round(h2r.right):null,
      pWhite:pcs?pcs.whiteSpace:null,rowH:Math.round((document.querySelector('#dialog .ep')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height),barW:Math.round((document.querySelector('#dialog .epbar')||{getBoundingClientRect:()=>({width:0})}).getBoundingClientRect().width),rowW:Math.round((document.querySelector('#dialog .ep')||{getBoundingClientRect:()=>({width:0})}).getBoundingClientRect().width),pScrollW:pEl?pEl.scrollWidth:null,pClientW:pEl?pEl.clientWidth:null,
      backText:bk?bk.textContent.trim():null};});
  // wheel over the list
  const box=await p.$('#dialog .eplist');
  if(box){const bb=await box.boundingBox();
    await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);
    for(let i=0;i<12;i++){await p.mouse.wheel({deltaY:220});await sleep(60);}
    await sleep(500);}
  const after=await p.evaluate(()=>{const box=document.querySelector('#dialog .eplist');
    const eps=Array.prototype.slice.call(document.querySelectorAll('#dialog .ep'));
    const last=eps[eps.length-1].getBoundingClientRect();
    return{scrollTop:Math.round(box.scrollTop),lastTop:Math.round(last.top),lastVisible:last.top<window.innerHeight-40,
      focused:(document.activeElement||{}).className||''};});
  console.log(tag,JSON.stringify(m));
  console.log(tag+'_AFTER_WHEEL',JSON.stringify(after));
  await p.screenshot({path:'/downloads/t58-'+tag+'.png'});
}
await run('ar','AR');
await run('en','EN');
console.log('ERRS',JSON.stringify(errs));await b.close();})();
