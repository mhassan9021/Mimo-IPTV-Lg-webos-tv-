const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'Home',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'},{id:'s2',name:'Second é',kind:'m3u',url:'http://example.com/list.m3u?x=1'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
await p.evaluate(()=>{const a=window.__app;a.st.secNow='accounts';a.st.tab='settings';a.render();});await sleep(900);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.spane .btn')].map(x=>x.textContent).join(' | ')));
await p.evaluate(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>/Show code/.test(x.textContent)).click();});await sleep(600);
const code=await p.evaluate(()=>document.querySelector('.codebox').textContent);console.log(code.slice(0,40),code.length);
await p.screenshot({path:'/downloads/t27-share.png'});
await p.keyboard.press('Escape');await sleep(300);
// import into cleared storage
await p.evaluate(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s9',name:'Other',kind:'m3u',url:'http://other.example/a.m3u'}]));localStorage.setItem('active','"s9"');});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3000);
await p.evaluate(()=>{const a=window.__app;a.st.secNow='add';a.st.tab='settings';a.render();});await sleep(800);
await p.evaluate(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>/Import code/.test(x.textContent)).click();});await sleep(500);
await p.evaluate((c)=>{const i=document.getElementById('f_code');i.value=c;},code);
await p.screenshot({path:'/downloads/t27-import.png'});
await p.evaluate(()=>{[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent==='Import').click();});await sleep(600);
console.log(await p.evaluate(()=>({d:(document.querySelector('#dialog')||{}).innerText,src:JSON.parse(localStorage.getItem('sources')).map(s=>s.name+':'+s.id),act:localStorage.getItem('active')})));
// bad code
await p.keyboard.press('Escape');await sleep(300);
await p.evaluate(()=>{[...document.querySelectorAll('.spane .btn')].find(x=>/Import code/.test(x.textContent)).click();});await sleep(400);
await p.evaluate(()=>{document.getElementById('f_code').value='MIMO1.abc';[...document.querySelectorAll('#dialog .btn')].find(x=>x.textContent==='Import').click();});await sleep(300);
console.log(await p.evaluate(()=>document.querySelector('#dialog .note:last-of-type').textContent));
await b.close();})();
