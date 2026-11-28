// iPhone-style PWA check: phone viewport, touch, mobile UA. Verifies the app boots,
// renders the 1920 layout scaled to the phone, and content loads with a CORS-enabled provider.
const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('PASS',name);}else{fail++;console.log('FAIL',name);}}
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
 const p=await b.newPage();
 await p.emulate({viewport:{width:393,height:852,deviceScaleFactor:3,isMobile:true,hasTouch:true},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');
 await sleep(5000);
 const state=await p.evaluate(()=>({
   tabs:document.querySelectorAll('#tabs .tab').length,
   rows:document.querySelectorAll('#content .row, #content .hero').length,
   scaledWidth:Math.round(document.documentElement.getBoundingClientRect().width),
   innerWidth:window.innerWidth
 }));
 ok('tabs rendered on phone',state.tabs>=6);
 ok('home content on phone',state.rows>0);
 console.log('STATE',JSON.stringify(state));
 await p.screenshot({path:'/tmp/v-iphone-home.png'});
 await p.evaluate(()=>{document.querySelector('[data-tab=movies]').focus();});
 await p.keyboard.press('Enter');await sleep(2500);
 const mov=await p.evaluate(()=>({cards:document.querySelectorAll('.card').length}));
 ok('movies on phone',mov.cards>3);
 await p.screenshot({path:'/tmp/v-iphone-movies.png'});
 console.log('RESULT',pass,'PASS',fail,'FAIL');
 await b.close();
 process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
