const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,160)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 console.log('ICONS:',JSON.stringify(await ev(()=>{
   var ic=Array.prototype.slice.call(document.querySelectorAll('#tabs .tab.ic'));
   return ic.map(function(b){var r=b.getBoundingClientRect();return {tab:b.dataset.tab,svg:!!b.querySelector('svg'),label:b.getAttribute('aria-label'),title:b.title,text:b.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.left)};});
 })));
 console.log('NAVFS:',JSON.stringify(await ev(()=>{
   var b=document.getElementById('navfs'),r=b.getBoundingClientRect(),c=document.getElementById('clock').getBoundingClientRect();
   return {svg:!!b.querySelector('svg'),label:b.getAttribute('aria-label'),title:b.title,text:b.textContent.trim(),x:Math.round(r.left),right:Math.round(r.right),y:Math.round(r.top),clockLeft:Math.round(c.left),overlap:r.right>c.left&&r.left<c.right};
 })));
 // click search icon
 await ev(()=>{document.querySelector('[data-tab=search]').click();});await sleep(1200);
 console.log('CLICK search -> tab:',await ev(()=>window.__app.st.tab));
 await ev(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(1200);
 console.log('CLICK settings -> tab:',await ev(()=>window.__app.st.tab),'pane:',await ev(()=>(document.querySelector('.spane h2')||{}).textContent));
 // remote: focus home then arrow right until an icon tab is focused
 await ev(()=>{document.querySelector('[data-tab=home]').focus();});
 let seen=[];
 for(let i=0;i<9;i++){await p.keyboard.press('ArrowRight');await sleep(250);seen.push(await ev(()=>{var a=document.activeElement;return (a.dataset&&a.dataset.tab)||a.id||a.className;}));}
 console.log('ARROWRIGHT focus chain:',JSON.stringify(seen));
 await ev(()=>{document.querySelector('[data-tab=search]').focus();});
 await p.keyboard.press('Enter');await sleep(1000);
 console.log('ENTER on search icon -> tab:',await ev(()=>window.__app.st.tab));
 await ev(()=>{document.querySelector('[data-tab=home]').click();});await sleep(1200);
 await p.screenshot({path:'/tmp/s30-navicons.png'});
 // RTL
 await ev(()=>{Store.setPref('lang','ar');I18N.apply();window.__app.render();});await sleep(1500);
 console.log('RTL:',JSON.stringify(await ev(()=>{
   var g=function(s){var e=document.querySelector(s);var r=e.getBoundingClientRect();return {x:Math.round(r.left),label:e.getAttribute('aria-label')};};
   var nf=document.getElementById('navfs').getBoundingClientRect(),ck=document.getElementById('clock').getBoundingClientRect();
   return {home:g('[data-tab=home]'),search:g('[data-tab=search]'),sources:g('[data-tab=sources]'),navfs:{x:Math.round(nf.left),label:document.getElementById('navfs').getAttribute('aria-label')},clockLeft:Math.round(ck.left)};
 })));
 await p.screenshot({path:'/tmp/s30-navicons-rtl.png'});
 await ev(()=>{Store.setPref('lang','en');I18N.apply();window.__app.render();});await sleep(800);
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
