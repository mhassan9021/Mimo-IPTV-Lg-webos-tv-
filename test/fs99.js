const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--mute-audio'],headless:'new'});
const out={};
for(const [name,ua] of [['desktop','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'],
                        ['webos','Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/68 Safari/537.36 WebAppManager'],
                        ['tizen','Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) 76.0.3809.146 TV Safari/537.36']]){
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 await p.setUserAgent(ua);
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(()=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 out[name]=await p.evaluate(()=>{const f=document.getElementById('navfs');
  return {present:!!f,display:f?getComputedStyle(f).display:null,rect:f?Math.round(f.getBoundingClientRect().width):0};});
 await p.close();
}
console.log(JSON.stringify(out));
await b.close();})();
