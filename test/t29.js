const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('C',m.text().slice(0,150)));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(3500);
const st=()=>p.evaluate(()=>{const v=document.getElementById('video');return {src:v.currentSrc.slice(-30),rs:v.readyState,ct:v.currentTime,err:v.error&&v.error.code,paused:v.paused,hls:!!window.__app.player.hls}});
await p.evaluate(()=>{const v=document.getElementById('video');['loadstart','suspend','stalled','error','emptied','abort','loadedmetadata','canplay','playing','waiting'].forEach(e=>v.addEventListener(e,()=>console.log('EV',e,v.error&&(v.error.code+':'+v.error.message))));window.__app.play([{id:'c1',name:'Chan1',type:'live',url:'http://127.0.0.1:8100/live/u/p/5.webm#.m3u8'}],0);});
for(let i=0;i<5;i++){await sleep(3000);console.log(i,JSON.stringify(await st()));}
await b.close();})();
