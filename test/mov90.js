const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=parseInt(process.env.W||'1920',10),H=parseInt(process.env.H||'1080',10),TAG=process.env.TAG||'pre';
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:W,height:H}});
const p=await b.newPage();
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
await p.evaluate(()=>{var a=(window.__app.st.data.movies||[]).slice(0,3);
 a.forEach(function(it,i){window.Store.touch(it,120+i*90,6900);});
 if(a[0])window.Store.toggleFav(a[0]);if(a[1])window.Store.toggleFav(a[1]);
 window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});
await sleep(2500);
const m=await p.evaluate(()=>{
  var iw=window.innerWidth,ih=window.innerHeight,body=document.body.getBoundingClientRect();
  var rows=Array.prototype.map.call(document.querySelectorAll('#content .row'),function(e){
    var r=e.getBoundingClientRect(),c=e.querySelector('.card'),cr=c?c.getBoundingClientRect():null;
    var t=e.querySelector('.t'),tr=t?t.getBoundingClientRect():null;
    var img=e.querySelector('.card>img'),ir=img?img.getBoundingClientRect():null;
    return {title:(e.querySelector('h2')||{}).textContent||'',top:Math.round(r.top),rowH:Math.round(r.height),
      card:cr?Math.round(cr.width)+'x'+Math.round(cr.height):null,cls:c?c.className:'',
      capTop:tr?Math.round(tr.top-r.top):null,img:ir?Math.round(ir.width)+'x'+Math.round(ir.height):null,
      mins:Array.prototype.map.call(e.querySelectorAll('.mins'),function(x){return x.textContent;}).slice(0,3)};
  });
  return {iw:iw,ih:ih,bodyW:Math.round(body.width),bodyH:Math.round(body.height),zoom:document.documentElement.style.zoom||'',
    contentScrollW:document.getElementById('content').scrollWidth,
    rows:rows.slice(0,6)};
});
console.log(TAG,JSON.stringify(m,null,1));
await p.screenshot({path:'/downloads/mov90-'+TAG+'-'+W+'.png'});
await b.close();})();
