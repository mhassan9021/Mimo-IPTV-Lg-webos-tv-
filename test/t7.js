const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'ar'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
const clk=()=>p.evaluate(()=>document.querySelector('#clock .cd').textContent);
console.log('ar start',await clk());
await p.evaluate(()=>{const a=window.__app;a.st.secNow='general';a.st.tab='settings';a.render();});await sleep(500);
await p.evaluate(()=>{const s=JSON.parse(localStorage.prefs);s.lang='en';localStorage.prefs=JSON.stringify(s);});
// switch via real handler: find cycle button
await p.evaluate(()=>{const bs=[...document.querySelectorAll('button')];const x=bs.find(e=>/العربية|Arabic/.test(e.textContent)&&/لغة|Language/.test(e.parentNode.textContent));if(x)x.click();});
await sleep(600);console.log('after',await clk());
const AR=/[\u0600-\u06FF]/;
for(const t of ['home','live','movies','series','search','settings','prayer','matches','quran']){
 await p.evaluate((t)=>{const a=window.__app;a.st.tab=t;a.st.view='rows';a.render();},t);await sleep(1500);
 const r=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const s=n.nodeValue.trim();if(/[\u0600-\u06FF]/.test(s)&&n.parentNode.offsetParent)o.push(s.slice(0,40));}return o.slice(0,8)});
 console.log(t,JSON.stringify(r));}
await b.close();})();
