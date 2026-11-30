const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en']){const p=await b.newPage();await p.setViewport({width:1600,height:900});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
console.log(L,'clock',await p.evaluate(()=>document.querySelector('#clock .ct').textContent));
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.render();});await sleep(600);
await p.evaluate(()=>{const f=document.querySelector('#content .card');if(f)f.click();});await sleep(2000);
await p.evaluate(()=>{document.getElementById('dialog')._extras({cast:[],rating:9,trailer:'dQw4w9WgXcQ'});});await sleep(500);
const st=async(l)=>console.log(l,await p.evaluate(()=>({ov:!!document.getElementById('trailerov'),dlg:!document.getElementById('dialog').classList.contains('hidden'),act:(document.activeElement.className||'').slice(0,30)+'|'+(document.activeElement.textContent||'').slice(0,12)})));
for(const [name,kc,key] of [['461',461,''],['Esc',27,'Escape'],['Bksp',8,'Backspace'],['10009',10009,''],['GoBack',0,'GoBack']]){
 await p.evaluate(()=>{[...document.querySelectorAll('#dialog .btn')].find(b=>/Trailer/.test(b.textContent)).click();});await sleep(700);
 if(name==='461')await p.screenshot({path:'/downloads/t23-trailer.png'});
 await st('open '+name);
 await p.evaluate((kc,key)=>{var ev=new KeyboardEvent('keydown',{keyCode:kc,which:kc,key:key,bubbles:true,cancelable:true});Object.defineProperty(ev,'keyCode',{get:()=>kc});(document.activeElement||document).dispatchEvent(ev);},kc,key);await sleep(400);
 await st('after '+name);
}
await b.close();}})();
