const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 await p.goto('http://127.0.0.1:8100/index.html');await p.evaluate(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.reload();await sleep(4500);
 const r=await p.evaluate(()=>({t:document.getElementById('content').textContent,btn:!!document.getElementById('retrybtn'),st:document.getElementById('status').textContent}));
 console.log(JSON.stringify(r));
 console.log(!/Not asking the provider/.test(r.t)&&!r.btn?'PASS old persisted guard no longer blocks a fresh start':'FAIL '+r.t.slice(0,120));
 await p.screenshot({path:'test/s47-gate-error.png'});await b.close();})();
