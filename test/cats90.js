const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=parseInt(process.env.W||'1920',10),H=parseInt(process.env.H||'1080',10),TAG=process.env.TAG||'tv';
const NAMES=["عربي يرضان الآن","تركي يرضان الآن","تركي مدبلج يرضان الآن","مسلسلات اجنبي تعرض الآن","مسلسلات مصرية 2026","مدبلج هندي","أنمي مترجم","عربي قديم","رمضان 2026","تركي مدبلج","أفلام وثائقية","كوري"];
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:W,height:H}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5500);
const inject=async(tab)=>p.evaluate((tab,NAMES)=>{
  var S=window.__app.st,arr=S.data[tab]||[];
  S.cats[tab]=NAMES.map(function(n,i){return {category_id:String(100+i),category_name:(i%4===0?(19+i*7)+" - "+n:n)};});
  arr.forEach(function(it,i){var c=S.cats[tab][i%NAMES.length];it.cat=c.category_name;});
  S.tab=tab;S.view='rows';window.__app.render();
},tab,NAMES);

await inject('series');await sleep(1600);
let m=await p.evaluate(()=>{
  var row=document.querySelector('.catrow'),strip=row?row.querySelector('.catstrip'):null;
  var tiles=Array.prototype.map.call(row?row.querySelectorAll('.cattile'):[],function(t){
    var r=t.getBoundingClientRect(),cn=t.querySelector('.cn'),cc=t.querySelector('.cc');
    return {w:Math.round(r.width),h:Math.round(r.height),left:Math.round(r.left),
      name:cn?cn.textContent:'',count:cc?cc.textContent:'',title:t.title||''};});
  return {heading:(row&&row.querySelector('h2'))?row.querySelector('h2').textContent:'',
    stripW:strip?Math.round(strip.clientWidth):0,stripScroll:strip?Math.round(strip.scrollWidth):0,tiles:tiles};});
console.log(TAG,'CATROW',JSON.stringify(m,null,1));
await p.screenshot({path:'/downloads/c90-'+TAG+'-catrow.png'});
// focus the third tile
await p.evaluate(()=>{var t=document.querySelectorAll('.cattile');if(t[2])t[2].focus({preventScroll:true});});await sleep(400);
let f=await p.evaluate(()=>{var a=document.activeElement,r=a.getBoundingClientRect(),s=getComputedStyle(a);
 return {cls:a.className,w:Math.round(r.width),h:Math.round(r.height),bg:s.backgroundColor,shadow:s.boxShadow,outline:s.outlineStyle,color:getComputedStyle(a.querySelector('.cn')).color};});
console.log(TAG,'FOCUS',JSON.stringify(f));
await p.screenshot({path:'/downloads/c90-'+TAG+'-catfocus.png'});
// all categories dialog
await p.evaluate(()=>{var t=document.querySelectorAll('.cattile');t[t.length-1].click();});await sleep(900);
let d=await p.evaluate(()=>{var dg=document.getElementById('dialog'),g=dg.querySelector('.catgrid');
 var tiles=Array.prototype.map.call(dg.querySelectorAll('.cattile'),function(t){var r=t.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),name:t.querySelector('.cn').textContent,count:t.querySelector('.cc').textContent};});
 return {hidden:dg.classList.contains('hidden'),cls:dg.className,n:tiles.length,tiles:tiles.slice(0,7),
  scrollH:dg.scrollHeight,clientH:dg.clientHeight,active:(document.activeElement.querySelector('.cn')||{}).textContent||''};});
console.log(TAG,'DLG',JSON.stringify(d,null,1));
await p.screenshot({path:'/downloads/c90-'+TAG+'-catdlg.png'});
// arrow navigation inside the dialog: right x3, down x1
await p.evaluate(()=>{var K=window.Nav.KEY;function k(c){var e=document.createEvent('Event');e.initEvent('keydown',true,true);e.keyCode=c;e.which=c;document.activeElement.dispatchEvent(e);document.dispatchEvent(e);}
 [K.RIGHT,K.RIGHT,K.RIGHT,K.DOWN].forEach(k);});await sleep(500);
let n2=await p.evaluate(()=>({active:(document.activeElement.querySelector('.cn')||{}).textContent||'',scrollTop:document.getElementById('dialog').scrollTop}));
console.log(TAG,'NAV',JSON.stringify(n2));
await p.screenshot({path:'/downloads/c90-'+TAG+'-catdlgnav.png'});
// arabic
await p.evaluate(()=>{window.__app.closeDialog&&window.__app.closeDialog();var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';localStorage.setItem('prefs',JSON.stringify(pr));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(5000);
await inject('series');await sleep(1500);
await p.screenshot({path:'/downloads/c90-'+TAG+'-catrow-ar.png'});
let ar=await p.evaluate(()=>{var r=document.querySelector('.catrow'),t=r.querySelectorAll('.cattile');
 var a=Array.prototype.map.call(t,function(x){return {name:x.querySelector('.cn').textContent,count:x.querySelector('.cc').textContent,left:Math.round(x.getBoundingClientRect().left)};});
 return {heading:r.querySelector('h2').textContent,rtl:document.body.className,tiles:a.slice(0,6),stripScroll:Math.round(r.querySelector('.catstrip').scrollWidth)};});
console.log(TAG,'AR',JSON.stringify(ar,null,1));
console.log('errs',JSON.stringify(errs.slice(0,3)));
await b.close();})();
