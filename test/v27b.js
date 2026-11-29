const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=movies]').focus();});
 await p.keyboard.press('Enter');await sleep(2000);
 await ev(()=>{var c=document.querySelector('.rows .card');if(c)c.focus();});
 await p.keyboard.press('Enter');await sleep(2000);
 const d=await ev(()=>{var dlg=document.getElementById('dialog');return {open:!dlg.classList.contains('hidden'),title:(dlg.querySelector('h2,h3,.dt')||{}).textContent};});
 console.log('DETAIL:',JSON.stringify(d));
 // press the primary play button in the dialog
 const clicked=await ev(()=>{var b=document.querySelector('#dialog .btn.primary')||document.querySelector('#dialog .btn');if(b){b.click();return b.textContent;}return null;});
 await sleep(2500);
 const pl=await ev(()=>({n:window.__app.player.items.length,idx:window.__app.player.idx,cur:(window.__app.player.items[window.__app.player.idx]||{}).name,pv:window.__app.canPrev(),nx:window.__app.canNext()}));
 console.log('PLAY btn:',clicked,'state:',JSON.stringify(pl));
 await ev(()=>{window.__app.nextItem();});await sleep(2500);
 const pl2=await ev(()=>({idx:window.__app.player.idx,cur:(window.__app.player.items[window.__app.player.idx]||{}).name}));
 console.log('after nextItem:',JSON.stringify(pl2));
 // subtitle panel
 await ev(()=>{document.getElementById('c_cc').click();});await sleep(1200);
 const has=await ev(()=>{var t=document.getElementById('tracks');return {open:t&&!t.classList.contains('hidden'),txt:t?t.textContent.slice(0,120):''};});
 console.log('TRACKS:',JSON.stringify(has));
 await ev(()=>{var bs=Array.prototype.slice.call(document.querySelectorAll('#tracks .f'));var b=bs.filter(function(x){return /Find subtitles/.test(x.textContent);})[0];if(b)b.click();});
 await sleep(9000);
 const sub=await ev(()=>{var t=document.getElementById('tracks');return t?t.textContent.replace(/\s+/g,' ').slice(0,700):'';});
 console.log('SUBSCREEN:',sub);
 await p.screenshot({path:'/tmp/s27-subs.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
