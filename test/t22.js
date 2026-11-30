const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en']){const p=await b.newPage();await p.setViewport({width:1600,height:900});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
console.log(L,'clock',await p.evaluate(()=>document.querySelector('#clock .ct').textContent));
await p.evaluate(()=>{const a=window.__app;a.st.tab='home';a.render();});await sleep(1500);
const e=await p.$('.sedge.r.on');console.log('edge',!!e);
if(e){const bx=await e.boundingBox();await p.mouse.move(bx.x+bx.width/2,bx.y+bx.height/2);await p.mouse.down();await p.mouse.up();await sleep(500);
console.log(await p.evaluate(()=>{const s=document.querySelector('.sedge:focus')||document.activeElement;const cs=getComputedStyle(s);return [s.className,cs.outlineStyle,cs.outlineWidth]}));
await p.screenshot({path:'/downloads/t22-edge.png',clip:{x:Math.max(0,bx.x-300),y:Math.max(0,bx.y-40),width:520,height:Math.min(600,bx.height+80)}});}
await b.close();}})();
