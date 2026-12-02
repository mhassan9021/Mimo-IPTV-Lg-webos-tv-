const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs');
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const html=fs.readFileSync('/tmp/mimo-iptv/index.html','utf8');
const noMeta=html.replace('<meta name="viewport" content="width=1920">','');
for(const [w,h] of [[1920,1080],[1536,864],[1280,720]]){
 for(const mode of ['tv','desk']){
  const p=await b.newPage();
  await p.setViewport({width:w,height:h});
  if(mode==='desk'){
    await p.setRequestInterception(true);
    p.on('request',async r=>{
      if(r.url().endsWith('/index.html')||r.url().endsWith('/index.html?nogate')){
        return r.respond({status:200,contentType:'text/html',body:noMeta});
      }
      return r.continue();
    });
  }
  await p.goto('http://127.0.0.1:8100/index.html');
  await p.evaluate(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
  await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
  const m=await p.evaluate(()=>{
    const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
    return {iw:window.innerWidth,ih:window.innerHeight,zoom:getComputedStyle(document.documentElement).zoom||document.documentElement.style.zoom||'1',
      body:g('body'),pill:g('#tabs'),card:g('.row .card'),content:g('#content')};
  });
  await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});
  await sleep(2500);
  const mv=await p.evaluate(()=>{
    const g=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)};};
    const rows=Array.prototype.map.call(document.querySelectorAll('.row'),e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height);});
    return {card:g('.row .card'),pill:g('#tabs'),pillPct:Math.round(1000*g('#tabs').w/window.innerWidth)/10,rows:rows.slice(0,3)};
  });
  console.log(JSON.stringify({vp:w+'x'+h,mode,...m,movies:mv}));
  if(mode==='desk'&&(w===1536||w===1280)){await p.screenshot({path:'/downloads/fit90-'+w+'-movies.png'});
    await p.evaluate(()=>{try{window.__app.openCat((window.__app.st.data.movies[0]||{}).cat||'');}catch(e){window.__app.st.view='grid';window.__app.render();}}).catch(()=>{});await sleep(1500);
    await p.screenshot({path:'/downloads/fit90-'+w+'-grid.png'});}
  if(mode==='desk'&&w===1920){await p.screenshot({path:'/downloads/fit90-1920-movies.png'});}
  await p.close();
 }
}
await b.close();})();
