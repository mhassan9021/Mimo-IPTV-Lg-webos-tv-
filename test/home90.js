const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
await p.evaluate(()=>{window.__app.st.tab='home';window.__app.st.view='rows';window.__app.render();});
await sleep(3000);
const m=await p.evaluate(()=>{
  const rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),e=>{
    const r=e.getBoundingClientRect();
    const c=e.querySelector('.card');const cr=c?c.getBoundingClientRect():null;
    const h2=e.querySelector('h2');
    return {title:h2?h2.textContent:'',rowH:Math.round(r.height),card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,
      cls:c?c.className:'',mins:Array.prototype.map.call(e.querySelectorAll('.mins'),x=>x.textContent).slice(0,3),
      badges:Array.prototype.map.call(e.querySelectorAll('.badge'),x=>x.textContent).slice(0,3)};
  });
  return {rows:rows.slice(0,8),firstCardCss:(function(){var c=document.querySelector('#content .row .card');if(!c)return null;var s=getComputedStyle(c);return {w:s.width,h:s.height};})()};
});
console.log(JSON.stringify(m,null,1));
await p.screenshot({path:'/downloads/home90-1920.png'});
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
