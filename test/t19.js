const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
for(const L of ['en']){const p=await b.newPage();await p.setViewport({width:1600,height:900});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate((L)=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:L}));},L);
const res=await p.evaluate(async()=>{var out=[];Tracks.begin(document.createElement('video'),null,{},null);
for(var i of ['a.ass','w.srt']){try{var b=await fetch('/test/sd/'+i).then(r=>r.arrayBuffer());var t=await Tracks.addBuffer(b,'t'+i,'ar');var c=t.cues;out.push(i+': '+c.length+' cues, first "'+c[0].text.slice(0,25)+'" @'+c[0].startTime);}catch(e){out.push(i+': FAIL '+e.message);}}return out;});
console.log(res.join('\n'));
await b.close();}})();
