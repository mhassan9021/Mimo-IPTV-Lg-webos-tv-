const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
const out={};
for(const sid of ['310','330']){
  out[sid]=await p.evaluate(async(sid)=>{
    const a=window.__app,all=a.st.data.series||[];const s=all.filter(x=>String(x.seriesId)===sid)[0];
    a.episodesDialog(s,null,true);
    await new Promise(r=>setTimeout(r,2200));
    const rows=[...document.querySelectorAll('.eplist .ep')];
    const first=rows[0];
    const pp=first?first.querySelector('.epp'):null;
    const R=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),h:Math.round(r.height)}};
    return {n:rows.length,epKeys:(window.__eps&&window.__eps[0])?Object.keys(window.__eps[0]):null,
      hasPp:!!pp,ppTxt:pp?pp.textContent.slice(0,60):'',ppRect:pp?R(pp):null,rowR:first?R(first):null,
      ppStyle:pp?(getComputedStyle(pp).display+'/'+getComputedStyle(pp).height+'/'+getComputedStyle(pp).webkitLineClamp):'',
      scroll:{h:document.querySelector('.eplist')?document.querySelector('.eplist').scrollHeight:0}};
  },sid);
  await p.screenshot({path:'/downloads/epp96-'+sid+'.png'});
  await p.evaluate(()=>{const d=document.getElementById('dialog');d.className='hidden';d.innerHTML='';});
  await sleep(400);
}
console.log(JSON.stringify(out,null,1));console.log(errs.slice(0,3));
await b.close();})();
