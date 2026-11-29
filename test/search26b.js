const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=search]').focus();});
 await p.keyboard.press('Enter');await sleep(800);
 await ev(()=>{var i=document.getElementById('f_q');i.value='xm';i.dispatchEvent(new Event('input',{bubbles:true}));});await sleep(900);
 const clickChip=t=>ev(t=>{var c=Array.prototype.filter.call(document.querySelectorAll('.schip'),function(x){return x.textContent===t;})[0];if(c){c.focus();c.click();return true;}return false;},t);
 console.log('click Action:',await clickChip('Action'));await sleep(800);
 const st=await ev(()=>({chips:Array.prototype.map.call(document.querySelectorAll('.schip'),function(x){return x.textContent+(x.classList.contains('primary')?'*':'');}),
  hint:document.querySelector('.shint').textContent,
  names:Array.prototype.map.call(document.querySelectorAll('.sres .card:not(.seeall)'),function(c){return c.textContent.replace(/\s+/g,' ').trim().slice(0,12);}),
  focus:document.activeElement?document.activeElement.textContent:''}));
 console.log('ACTION:',JSON.stringify(st));
 await p.screenshot({path:'/tmp/s26-action.png'});
 await ev(()=>{document.getElementById('f_q').focus();});await sleep(200);
 await p.keyboard.press('ArrowDown');await sleep(300);
 const f1=await ev(()=>document.activeElement?document.activeElement.textContent+'|'+document.activeElement.className:'');
 await p.keyboard.press('ArrowRight');await sleep(300);
 const f2=await ev(()=>document.activeElement?document.activeElement.textContent+'|'+document.activeElement.className:'');
 await p.keyboard.press('Enter');await sleep(800);
 const f3=await ev(()=>({chips:Array.prototype.map.call(document.querySelectorAll('.schip'),function(x){return x.textContent+(x.classList.contains('primary')?'*':'');}).join(','),hint:document.querySelector('.shint').textContent,focus:document.activeElement.textContent}));
 console.log('NAV down:',f1);
 console.log('NAV right:',f2);
 console.log('NAV enter:',JSON.stringify(f3));
 await p.screenshot({path:'/tmp/s26-nav.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
