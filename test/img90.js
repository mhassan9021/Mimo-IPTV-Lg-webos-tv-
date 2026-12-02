const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new',defaultViewport:{width:1920,height:1080}});
const p=await b.newPage();const reqs=[];p.on('requestfailed',r=>reqs.push('FAIL '+r.url()+' '+(r.failure()||{}).errorText));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();
 localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'x',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
 localStorage.setItem('active',JSON.stringify('s1'));localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
await p.evaluate(()=>{window.__app.st.tab='movies';window.__app.st.view='rows';window.__app.render();});await sleep(4000);
const d=await p.evaluate(()=>{
 var cards=Array.prototype.slice.call(document.querySelectorAll('#content .row .card')).slice(0,4);
 var out=cards.map(function(c){
   var im=c._img,ph=c.querySelector('.ph');
   return {cls:c.className,name:(c._item||{}).name,itemLogo:(c._item||{}).logo,_src:c._src,_lazy:c._lazy,
     src:im?im.getAttribute('src'):null,complete:im?im.complete:null,nw:im?im.naturalWidth:null,
     disp:im?im.style.display:null,ph:!!ph,phText:ph?ph.textContent:null,needPoster:c._needPoster,stage:c._stage,tries:c._tries};});
 var IQ=window.__IQ||{pending:[],active:[]};
 return {player:document.getElementById('player').className,pumpCalls:window.__pumpCalls||0,
   IQpending:IQ.pending.length,IQactive:IQ.active.length,
   firstPendingSrc:IQ.pending[0]?IQ.pending[0]._src:null,
   cards:out,
   imgCount:document.querySelectorAll('#content .row .card img').length,
   dataFirst3:(window.__app.st.data.movies||[]).slice(0,3).map(function(i){return {n:i.name,logo:i.logo,type:i.type};})};
});
console.log(JSON.stringify(d,null,1));
console.log('failed requests',JSON.stringify(reqs.slice(0,8),null,1));
await b.close();})();
