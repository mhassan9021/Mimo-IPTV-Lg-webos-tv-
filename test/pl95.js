const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const out={};
for(const lang of ['en','ar']){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
 await p.evaluate(()=>{window.__app.play([{id:'v1',type:'episode',name:'S1 E1 Test',url:'http://127.0.0.1:8101/test/sample7200.mp4',epName:'Test'}],0);});
 let d=0;for(let i=0;i<30;i++){await sleep(250);d=await p.evaluate(()=>{const v=document.getElementById('video');return isFinite(v.duration)?v.duration:0;});if(d>0)break;}
 await p.evaluate(()=>{document.getElementById('video').pause();});
 await p.evaluate(()=>{window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
 await sleep(300);
 for(let i=0;i<2;i++){await p.keyboard.press('ArrowRight');await sleep(140);}
 await sleep(300);
 const M=await p.evaluate(()=>{
  const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)}};
  const cs=document.getElementById('cscrub'),chips=document.getElementById('cchips'),cbot=document.getElementById('cbot');
  const chipEls=[].slice.call(document.querySelectorAll('#cchips .chip'));
  const st=getComputedStyle(cs);
  return {prev:R(cs),chips:R(chips),cbot:R(cbot),prevBorder:st.borderColor,prevBorderW:st.borderWidth,prevOutline:st.outlineStyle,
    chipLast:chipEls.length?R(chipEls[chipEls.length-1]):null,chipFirst:chipEls.length?R(chipEls[0]):null,nchips:chipEls.length,
    panel:document.documentElement.clientWidth,shown:st.display,txt:cs.textContent.replace(/\s+/g,' ').trim().slice(0,40)};
 });
 out[lang]=M;
 if(lang==='en')await p.screenshot({path:'/downloads/pl95-en.png'});
 else await p.screenshot({path:'/downloads/pl95-ar.png'});
 out[lang].errs=errs.slice(0,2);
 await p.close();
}
console.log(JSON.stringify(out,null,1));
const F=[];
for(const k of ['en','ar']){const M=out[k];
 if(M.shown!=='block')F.push(k+': preview not shown');
 if(M.prev&&M.chips&&M.prev.b>M.chips.t-2)F.push(k+': preview overlaps the chips');
 if(M.prev&&M.prev.l<60||M.prev&&M.prev.r>1862)F.push(k+': preview outside the panel margins');
 if(M.chipLast&&M.chipLast.r>1862)F.push(k+': last chip clipped at the panel edge ('+M.chipLast.r+')');
 if(M.chipFirst&&M.chipFirst.l<60)F.push(k+': first chip outside the left margin');
 if(/255, 0, 0|229, 9, 20|red/.test(M.prevBorder))F.push(k+': preview still has a red border');
 if(M.errs.length)F.push(k+': '+M.errs[0]);
}
console.log(F.length?('FAIL: '+F.join(' | ')):'PASS');
await b.close();})();
