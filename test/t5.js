const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:1600,height:900});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
const info=await p.evaluate(()=>{
 const c=document.getElementById('content');c.textContent='';
 const r=window.Tonight.row();if(r)c.appendChild(r);
 const st=document.querySelector('.tnstrip');
 // fake match + continue tiles for the screenshot
 if(st){const mk=(cls,v,t,s)=>{const b=document.createElement('button');b.className='tnc f '+cls;b.innerHTML='<div class="tnv">'+v+'</div><div class="tnt">'+t+'</div><div class="tns">'+s+'</div>';return b;};
  const x=document.createElement('script');}
 return !!r;});
console.log('row',info,JSON.stringify(errs));
await p.screenshot({path:'/downloads/t5-tonight.png'});
await b.close();})();
