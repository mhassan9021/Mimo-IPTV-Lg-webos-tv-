const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,300)));
 for(const lang of ['en','ar']){
  await p.evaluateOnNewDocument((lang)=>{localStorage.clear();
     localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
     localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:lang}));},lang);
  await p.goto('http://127.0.0.1:8100/index.html?nogate&x='+lang);await sleep(4500);
  const tabs=await ev(()=>[...document.querySelectorAll('.tab')].filter(t=>t.offsetParent).map(t=>{var r=t.getBoundingClientRect();return [t.dataset.tab,!!t.querySelector('.ico'),Math.round(r.left),Math.round(r.right),Math.round(r.height)]}));
  console.log(lang,'TABS',JSON.stringify(tabs));
  await p.screenshot({path:'/tmp/s41-home-'+lang+'.png'});
  await ev(()=>{var a=window.__app;a.st.tab='settings';a.st.view='rows';a.st.secNow='prayer';a.render();});await sleep(1200);
  const rail=await ev(()=>{var it=[...document.querySelectorAll('.ritem')];var rr=document.querySelector('.srail').getBoundingClientRect();var l=it[it.length-1].getBoundingClientRect();
    return {n:it.length,withIco:it.filter(x=>x.querySelector('.ico')).length,lastBottom:Math.round(l.bottom),railBottom:Math.round(rr.bottom),maxRight:Math.max.apply(null,it.map(x=>Math.round(x.scrollWidth-x.clientWidth))),h2:!!document.querySelector('.spane h2 .ico'),
     labelsClip:it.filter(x=>x.scrollWidth>x.clientWidth+1).length}});
  console.log(lang,'RAIL',JSON.stringify(rail));
  await p.screenshot({path:'/tmp/s41-set-'+lang+'.png'});
  await p.keyboard.press('ArrowDown');await sleep(200);
  await p.screenshot({path:'/tmp/s41-focus-'+lang+'.png'});
 }
 await b.close();
})().catch(e=>{console.log('FATAL',e.message);process.exit(1);});
