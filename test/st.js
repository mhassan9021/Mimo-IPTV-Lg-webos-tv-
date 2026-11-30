const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:1366,height:768});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(2500);
const clk=()=>p.evaluate(()=>document.getElementById('clock').innerText.replace(/\n/g,' | '));
console.log('default',await clk());
await p.evaluate(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.clockCity='Tokyo';localStorage.setItem('prefs',JSON.stringify(pr));});
await p.reload();await sleep(3000);console.log('tokyo',await clk());
for(const sec of ['prayer','clock','tmdb','language']){
 await p.evaluate((s)=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.clockCity='';localStorage.setItem('prefs',JSON.stringify(pr));document.querySelector('[data-tab=settings]').click();},sec);await sleep(600);
 await p.evaluate((s)=>{var b=[...document.querySelectorAll('.srail .ritem, .srail button')].find(x=>x.getAttribute('data-sec')===s||/./.test('')&&false);if(b)b.click();},sec);
 await sleep(400);
}
console.log(await p.evaluate(()=>[...document.querySelectorAll('.srail > *')].slice(0,20).map(x=>x.tagName+'.'+x.className+':'+(x.dataset.sec||x.textContent.slice(0,20))).join('\n')));
console.log('errs',JSON.stringify(errs));
await b.close();})();
