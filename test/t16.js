const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const setup=await (async()=>{const p=await b.newPage();await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');});await p.close();})();
for(const [w,h] of [[1920,1080],[1366,768],[1000,640]]){
const p=await b.newPage();await p.setViewport({width:w,height:h});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
await p.evaluate(()=>{const a=window.__app;a.st.tab='movies';a.render();});await sleep(500);
await p.evaluate(()=>{const f=document.querySelector('#content .card');if(f)f.click();});await sleep(2000);
console.log(w,JSON.stringify(await p.evaluate(()=>{const m=document.querySelector('.more');if(m){m.style.display='block';var s=m.querySelector('.mstrip');for(var i=0;i<8;i++){var c=document.createElement('div');c.className='card';s.appendChild(c);}}
const r=e=>{e=document.querySelector(e);if(!e)return null;const x=e.getBoundingClientRect();return [Math.round(x.left),Math.round(x.top),Math.round(x.right),Math.round(x.bottom)]};return {art:r('.det .art'),h3:r('.more h3'),strip:r('.mstrip')}})));
await p.screenshot({path:'/downloads/t16-'+w+'.png'});await p.close();}
await b.close();})();
