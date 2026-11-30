const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'MohamedAhmedHassan',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
console.log(JSON.stringify(await p.evaluate(()=>{const r=e=>{const x=document.querySelector(e);if(!x)return null;const q=x.getBoundingClientRect();return [e,Math.round(q.top),Math.round(q.bottom)]};const c=document.getElementById('content');return [r('#who'),r('#content'),r('#content .tnrow,#content h2,#content .sec'),c.scrollTop]})));
await p.evaluate(()=>{const c=document.getElementById('content');const t=[...c.querySelectorAll('*')].find(e=>/^Tonight/.test(e.textContent)&&e.children.length===0);t.scrollIntoView({block:'start'});});await sleep(500);console.log(JSON.stringify(await p.evaluate(()=>[document.getElementById('content').scrollTop,document.getElementById('hdr')?1:0])));await p.screenshot({path:'/downloads/t9-home.png'});await b.close();})();
