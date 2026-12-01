/* 0.9.80: the player bar follows the reference: back arrow, chips for audio,
   subtitles and the next episode, one thin bar with play/pause, elapsed, track
   and total. No title block and no big centre glyph. */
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
// a series episode, so the next-episode chip has something behind it
await p.evaluate(()=>{const a=window.__app;const s=(a.st.data.series||[])[0];a.play([{id:'e1',type:'episode',name:'S1 E1',url:'x'},{id:'e2',type:'episode',name:'S1 E2',url:'x'}],0);});
await sleep(3000);
const r=await p.evaluate(()=>{
  const a=window.__app;a.showCtl();
  const g=id=>document.getElementById(id);
  const cs=id=>getComputedStyle(g(id));
  const chips=[].slice.call(document.querySelectorAll('#cchips .chip')).map(x=>({id:x.id,text:x.textContent.replace(/\s+/g,' ').trim(),on:cs(x.id).display!=='none'}));
  const mid=id=>{const r=g(id).getBoundingClientRect();return Math.round(r.top+r.height/2);};
  return {chips,
    ctop:cs('ctop').display,cbig:cs('c_big').display,
    back:cs('c_back').display,backRect:g('c_back').getBoundingClientRect().toJSON(),
    barTop:Math.round(g('cbot').getBoundingClientRect().top),ppRow:mid('c_pp'),seekRow:mid('c_seek'),curRow:mid('ctime'),durRow:mid('cdur'),
    seekW:Math.round(document.getElementById('c_seek').getBoundingClientRect().width),curTxt:g('ccur').textContent,durTxt:g('cdur').textContent,
    chipsBottom:Math.round(document.querySelector('#cchips').getBoundingClientRect().bottom),
    focus:document.activeElement.id,
    visibleIcons:[].slice.call(document.querySelectorAll('#cbtns .cb')).filter(x=>getComputedStyle(x).display!=='none').map(x=>x.id)
  };
});
// Up from the bar must reach a chip; Enter on it opens the audio and subtitles panel
const nav=await p.evaluate(async()=>{
  const g=id=>document.getElementById(id);
  g('c_seek').focus();window.__app.showCtl('c_seek');
  return {before:document.activeElement.id};
});
await p.keyboard.press('ArrowUp');await sleep(120);
const upTo=await p.evaluate(()=>document.activeElement.id);
const onChip=await p.evaluate(()=>{document.getElementById('ch_subs').focus();return document.activeElement.id;});
await p.keyboard.press('Enter');await sleep(500);
const panel=await p.evaluate(()=>({open:!document.getElementById('tracks').classList.contains('hidden'),head:(document.querySelector('#tracks h2')||{}).textContent||''}));
console.log(JSON.stringify({r,nav,upTo,onChip,panel,errs:errs.slice(0,3)},null,1));
const fail=[];
if(r.ctop!=='none')fail.push('old title block still drawn');
if(r.cbig!=='none')fail.push('big centre glyph still drawn');
if(r.back==='none')fail.push('no back arrow');
if(!r.chips.some(c=>c.id==='ch_next'&&c.on))fail.push('no next episode chip');
if(!r.chips.some(c=>c.id==='ch_subs'&&c.on&&/Subtitles/.test(c.text)))fail.push('no subtitles chip');
if(Math.abs(r.ppRow-r.seekRow)>2||Math.abs(r.curRow-r.seekRow)>2||Math.abs(r.durRow-r.seekRow)>2)fail.push('bar items not on one line');
if(!(r.chipsBottom<=r.barTop))fail.push('chips not above the bar');
if(upTo!=='ch_audio'&&upTo!=='ch_subs'&&upTo!=='ch_next')fail.push('Up from the bar did not reach a chip ('+upTo+')');
if(!panel.open)fail.push('chip did not open the audio and subtitles panel');
if(errs.length)fail.push('page errors: '+errs[0]);
console.log(fail.length?('FAIL: '+fail.join(' | ')):'PASS');
await p.screenshot({path:'/downloads/t66-en.png'});
await b.close();
})();
