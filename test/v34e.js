const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(()=>{localStorage.clear();
   localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
   localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await p.evaluate(()=>{
   var n=0;
   window.PalmServiceBridge=function(){var self=this;this.call=function(uri,params){
     var m=String(uri).split('/').pop();var reply={returnValue:true};
     if(m==='phoneStart')reply={returnValue:true,url:'http://192.168.1.20:8099/phone?t=abc123',token:'tok1'};
     if(m==='phonePoll'){n++;reply={returnValue:true,done:false};}
     setTimeout(function(){self.onservicecallback(JSON.stringify(reply));},30);};};
 });
 await p.evaluate(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(800);
 await p.evaluate(()=>{[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent==='TMDB API key').click();});await sleep(1200);
 await p.evaluate(()=>{var b=[...document.querySelectorAll('.spane .btn')].find(x=>x.textContent==='Show / hide key');if(b)b.click();});await sleep(200);
 await p.screenshot({path:'/tmp/s34e-tmdb-en.png'});
 // Arabic
 await p.evaluate(()=>{var pr=JSON.parse(localStorage.getItem('prefs')||'{}');pr.lang='ar';pr.tmdbKey='abcdef1234567890';localStorage.setItem('prefs',JSON.stringify(pr));window.__app.render();});await sleep(700);
 await p.evaluate(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
 await p.evaluate(()=>{[...document.querySelectorAll('.srail .ritem')].find(x=>x.textContent.indexOf('TMDB')>=0).click();});await sleep(1400);
 await p.screenshot({path:'/tmp/s34e-tmdb-ar.png'});
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
