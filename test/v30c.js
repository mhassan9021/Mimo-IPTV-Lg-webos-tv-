const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,160)));
 await p.goto('http://127.0.0.1:8100/index.html');
 const rec=[["501","Abdul Basit"],["502","Al-Husary"],["503","Al-Minshawi"]].map(x=>({id:+x[0],name:x[1],moshaf:[{id:1,name:"رواية حفص عن عاصم",server:"http://127.0.0.1:8099/q/",surah_list:"1,2,3"}]}));
 await ev((rec)=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');localStorage.setItem('mimo_quran_v1',JSON.stringify({t:Date.now(),reciters:rec,radios:[{id:1,name:'Radio one',url:'http://127.0.0.1:8099/r1.mp3'}]}));},rec);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=quran]').click();});await sleep(2000);
 console.log('CARDS:',await ev(()=>document.querySelectorAll('.qgrid .qcard').length));
 // type a filter
 await ev(()=>{var i=document.getElementById('q_search');i.value='Al-';i.dispatchEvent(new Event('input'));});await sleep(800);
 console.log('FILTERED cards:',await ev(()=>document.querySelectorAll('.qgrid .qcard').length),'count:',await ev(()=>document.querySelector('.qcount').textContent));
 // open the first filtered card (Al-Husary)
 await ev(()=>{document.querySelectorAll('.qgrid .qcard')[0].click();});await sleep(1500);
 console.log('SURAH page back button:',JSON.stringify(await ev(()=>{var b=document.querySelector('.qhead .f');return {text:b.textContent,cls:b.className};})),'surahs:',await ev(()=>document.querySelectorAll('.qsurah').length));
 await p.screenshot({path:'/tmp/s30-quran-back.png'});
 // click Back
 await ev(()=>{document.querySelector('.qhead .f').click();});await sleep(1500);
 console.log('AFTER BACK:',JSON.stringify(await ev(()=>{var i=document.getElementById('q_search');var a=document.activeElement;return {q:i?i.value:null,cards:document.querySelectorAll('.qgrid .qcard').length,focusRid:a&&a.getAttribute?a.getAttribute('data-rid'):null,focusText:a?a.textContent.slice(0,30):null,scroll:document.getElementById('content').scrollTop};})));
 // back again via the remote BACK key
 await ev(()=>{document.querySelectorAll('.qgrid .qcard')[0].click();});await sleep(1200);
 await p.keyboard.press('Escape');await sleep(1200);
 console.log('AFTER ESC:',JSON.stringify(await ev(()=>{var a=document.activeElement;return {focusRid:a&&a.getAttribute?a.getAttribute('data-rid'):null,q:document.getElementById('q_search').value};})));
 // arabic label
 await ev(()=>{Store.setPref('lang','ar');I18N.apply();window.__app.render();});await sleep(1200);
 await ev(()=>{document.querySelectorAll('.qgrid .qcard')[0].click();});await sleep(1500);
 console.log('AR back button:',await ev(()=>document.querySelector('.qhead .f').textContent));
 await p.screenshot({path:'/tmp/s30-quran-back-ar.png'});
 await ev(()=>{Store.setPref('lang','en');I18N.apply();window.__app.render();});await sleep(600);
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
