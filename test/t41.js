const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
// inject a progress card into the first row, using the app's own card classes
console.log(JSON.stringify(await p.evaluate(()=>{
 const row=document.querySelector('.row .strip');const c=row.querySelector('.card').cloneNode(true);
 c.querySelectorAll('.bar,.mins').forEach(x=>x.remove());
 const bar=document.createElement('div');bar.className='bar';const i=document.createElement('i');i.style.width='42%';bar.appendChild(i);
 const mn=document.createElement('div');mn.className='mins';mn.textContent='35 min left';
 c.appendChild(bar);c.appendChild(mn);
 c.querySelector('.t').textContent='A long movie title that wraps onto two lines here';
 c.style.background='linear-gradient(160deg,#3a2a6b,#7b3fa0 60%,#c0567a)';c.querySelectorAll('img,.ph').forEach(x=>x.style.display='none');row.insertBefore(c,row.firstChild);
 const r=c.getBoundingClientRect();const g=s=>{const e=c.querySelector(s);const b2=e.getBoundingClientRect();return [Math.round(b2.top-r.top),Math.round(b2.bottom-r.top)];};
 return {card:Math.round(r.height),t:g('.t'),mins:g('.mins'),bar:g('.bar')};})));
await p.evaluate(()=>{document.querySelector('.row .card').focus();});await sleep(400);
await p.screenshot({path:'/downloads/t41-cw.png'});
console.log('ERRS',JSON.stringify(errs));await b.close();})();
