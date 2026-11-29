const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080','--autoplay-policy=no-user-gesture-required'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,160)));
 await p.goto('http://127.0.0.1:8100/index.html');
 const rec=[{id:7,name:'Test Reciter',moshaf:[{id:1,name:'رواية حفص عن عاصم',server:'http://127.0.0.1:8099/q/',surah_list:'110,111,112'}]}];
 await ev((rec)=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');localStorage.setItem('mimo_quran_v1',JSON.stringify({t:Date.now(),reciters:rec,radios:[]}));},rec);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=quran]').click();});await sleep(1500);
 await ev(()=>{document.querySelectorAll('.qgrid .qcard')[0].click();});await sleep(1200);
 console.log('surahs on page:',await ev(()=>document.querySelectorAll('.qsurah').length));
 await ev(()=>{document.querySelectorAll('.qsurah')[0].click();});await sleep(2000);
 const st=async()=>ev(()=>({title:document.querySelector('#audioscr .aname').textContent,sub:document.querySelector('#audioscr .asub').textContent,osd:document.getElementById('osd').textContent,idx:window.__app.player.idx,next:document.getElementById('c_nx').style.display,audioSrc:(document.getElementById('audio').src||'').split('/').pop()}));
 console.log('PLAYING 1:',JSON.stringify(await st()));
 // fire ended
 await ev(()=>{var a=document.getElementById('audio');a.dispatchEvent(new Event('ended'));});await sleep(1800);
 console.log('AFTER ENDED 1:',JSON.stringify(await st()));
 await ev(()=>{var a=document.getElementById('audio');a.dispatchEvent(new Event('ended'));});await sleep(1800);
 console.log('AFTER ENDED 2:',JSON.stringify(await st()));
 await ev(()=>{var a=document.getElementById('audio');a.dispatchEvent(new Event('ended'));});await sleep(1200);
 console.log('AFTER LAST ENDED:',JSON.stringify(await st()));
 // previous works
 await ev(()=>{document.getElementById('c_pv').click();});await sleep(1500);
 console.log('AFTER PREV:',JSON.stringify(await st()));
 // sleep timer "end of episode" stops instead of continuing
 await ev(()=>{window.__app.player.sleepM='ep';var a=document.getElementById('audio');a.dispatchEvent(new Event('ended'));});await sleep(1500);
 console.log('AFTER ENDED with sleep=ep:',JSON.stringify(await ev(()=>({hidden:document.getElementById('player').classList.contains('hidden'),sleepM:window.__app.player.sleepM}))));
 await p.screenshot({path:'/tmp/s31-surah.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
