// Arabic + English UI verification shots against the demo catalog (mockpub).
const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'Demo playlist',kind:'xtream',server:'http://127.0.0.1:8099',user:'demo',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|demo|pw');});
 const fresh=async()=>{await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);};
 const warm=async()=>{
   await ev(async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms));const ct=document.querySelector('#content');
     [...document.querySelectorAll('.strip,.mstrip')].forEach(s=>{const c=[...s.querySelectorAll('.card')];for(let i=0;i<c.length;i+=5)c[i].focus();});
     if(ct){for(let y=0;y<=ct.scrollHeight;y+=450){ct.scrollTop=y;ct.dispatchEvent(new Event('scroll'));await z(150);}ct.scrollTop=0;}
     [...document.querySelectorAll('.strip,.mstrip')].forEach(s=>{s.scrollLeft=0;});
     if(document.activeElement)document.activeElement.blur();});
   await p.waitForFunction(()=>[...document.querySelectorAll('.card')].every(c=>{const i=c.querySelector('img');return !i||i.src;}),{timeout:20000}).catch(()=>{});
   await sleep(800);};
 const tab=async n=>{await ev(n2=>{const b=document.querySelector('[data-tab='+n2+']');if(b)b.click();},n);await sleep(2200);};
 // English control
 await fresh();await warm();
 await p.screenshot({path:'/tmp/ar-0-home-en.png'});
 // Switch to Arabic via the setting
 await ev(()=>{localStorage.setItem('prefs',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('prefs')||'{}'),{lang:'ar'})));});
 await fresh();await warm();
 console.log('dir:',await ev(()=>document.documentElement.dir));
 await p.screenshot({path:'/tmp/ar-1-home.png'});
 await tab('movies');await warm();
 await p.screenshot({path:'/tmp/ar-2-movies.png'});
 await tab('live');await sleep(1500);
 await ev(()=>{var r=document.querySelector('.lcB .lrow2');if(r)r.focus();});
 try{await p.waitForFunction(()=>{var v=document.querySelector('.pvv');return v&&!v.paused&&v.currentTime>0;},{timeout:12000});}catch(e){console.log('preview not playing');}
 await sleep(1200);
 await ev(()=>{if(document.activeElement)document.activeElement.blur();});
 await p.screenshot({path:'/tmp/ar-3-live.png'});
 await fresh();await tab('sources');
 await ev(()=>{var b=[...document.querySelectorAll('.ritem')].find(r=>/language|اللغة/.test(r.textContent));if(b)b.click();});
 await sleep(1200);
 await ev(()=>{if(document.activeElement)document.activeElement.blur();});
 await p.screenshot({path:'/tmp/ar-4-settings.png'});
 // detail in Arabic
 await fresh();await tab('movies');
 await ev(()=>{var s=document.querySelector('.rows .row .seeall');if(s)s.click();});await sleep(1800);
 await ev(()=>{var c=document.querySelector('.gridin .card');if(c)c.click();});await sleep(2200);
 await p.screenshot({path:'/tmp/ar-5-detail.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
