/* 0.9.93: seek cursor on the bar - arrows move it, digits type an exact time, OK jumps, leaving without OK does not */
const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await p.evaluate(()=>{window.__app.play([{id:'v1',type:'movie',name:'Seek Test Movie',url:'http://127.0.0.1:8101/test/sample7200.mp4'}],0);});
let dur=0;
for(let i=0;i<40;i++){await sleep(250);dur=await p.evaluate(()=>{const v=document.getElementById('video');return isFinite(v.duration)?v.duration:0;});if(dur>0)break;}
await p.evaluate(()=>{document.getElementById('video').pause();});await sleep(300);
const read=()=>p.evaluate(()=>{
  const g=id=>document.getElementById(id),v=g('video'),cs=g('cscrub');
  return {t:Math.round(v.currentTime),dur:Math.round(v.duration),paused:v.paused,
    cur:g('ccur').textContent,txt:cs.textContent.replace(/\s+/g,' ').trim(),shown:getComputedStyle(cs).display,
    knob:g('cknob').style.left,fill:g('cfill').style.width,
    box:(function(){const r=cs.getBoundingClientRect();return {x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom)};})(),
    barTop:Math.round(g('cbar').getBoundingClientRect().top),
    focus:document.activeElement.id};
});
await p.evaluate(()=>{window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
await sleep(200);
const start=await read();
for(let i=0;i<3;i++){await p.keyboard.press('ArrowRight');await sleep(140);}
const cursor=await read();
await p.screenshot({path:'/downloads/seek93-cursor.png'});
for(const d of ['Digit1','Digit0','Digit5','Digit0','Digit0']){await p.keyboard.press(d);await sleep(140);}
const typed=await read();
await p.screenshot({path:'/downloads/seek93-typed.png'});
await p.keyboard.press('Enter');await sleep(500);
const jumped=await read();
// second pass: move the cursor, then leave without OK
await p.evaluate(()=>{window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
await sleep(200);
for(let i=0;i<2;i++){await p.keyboard.press('ArrowRight');await sleep(140);}
const beforeLeave=await read();
await p.keyboard.press('Escape');await sleep(400);
const left=await read();
// OK on the bar with no cursor still toggles play/pause
await p.evaluate(()=>{window.__app.showCtl('c_seek');document.getElementById('c_seek').focus();});
await sleep(200);
const pBefore=(await read()).paused;
await p.keyboard.press('Enter');await sleep(400);
const pAfter=(await read()).paused;
// digits on the bar must not jump by percentage any more
const pctJump=await p.evaluate(()=>{const v=document.getElementById('video');return Math.round(v.currentTime);});
console.log(JSON.stringify({dur:Math.round(dur),start,cursor,typed,jumped,beforeLeave,left,pBefore,pAfter,pctJump,errs:errs.slice(0,3)},null,1));
const fail=[];
if(!(dur>7000))fail.push('sample did not load a long duration');
if(cursor.cur!=='0:30')fail.push('cursor did not move with arrows ('+cursor.cur+')');
if(cursor.t!==start.t)fail.push('arrow moved the video instead of the cursor');
if(cursor.shown!=='block')fail.push('no preview shown');
if(cursor.box.bottom>cursor.barTop)fail.push('preview overlaps the bar');
if(!/typed 10500/.test(typed.txt))fail.push('typed digits not shown: '+typed.txt);
if(typed.cur!=='1:05:00')fail.push('typed target not shown: '+typed.cur+' | '+typed.txt);
if(typed.t!==start.t)fail.push('typing seeked before OK');
if(Math.abs(jumped.t-3900)>2)fail.push('OK did not jump to 1:05:00 ('+jumped.t+')');
if(beforeLeave.t!==jumped.t)fail.push('cursor move seeked');
if(left.t!==jumped.t)fail.push('leaving the bar seeked ('+left.t+')');
if(left.shown!=='none')fail.push('preview left on screen');
if(pBefore===pAfter)fail.push('OK on the bar no longer toggles play/pause');
if(errs.length)fail.push('page errors: '+errs[0]);
console.log(fail.length?('FAIL: '+fail.join(' | ')):'PASS');
await b.close();
})();
