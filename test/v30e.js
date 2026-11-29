const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 for(const vp of [[1920,1080],[1280,720],[1600,1000]]){
  const p=await b.newPage();await p.setViewport({width:vp[0],height:vp[1]});
  const ev=(f,...a)=>p.evaluate(f,...a);
  p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,140)));
  await p.goto('http://127.0.0.1:8100/index.html');
  const rec=[];for(let i=1;i<=30;i++)rec.push({id:i,name:'Reciter '+i,moshaf:[{id:1,name:'رواية حفص عن عاصم',server:'http://127.0.0.1:8099/q/',surah_list:'1,2,3'}]});
  await ev((rec)=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');localStorage.setItem('mimo_quran_v1',JSON.stringify({t:Date.now(),reciters:rec,radios:[{id:1,name:'Radio one',url:'http://127.0.0.1:8099/r1.mp3'}]}));},rec);
  await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
  await ev(()=>{document.querySelector('[data-tab=quran]').click();});await sleep(1500);
  console.log(vp.join('x'),'PANE:',JSON.stringify(await ev(()=>{
    var sp=document.querySelector('.quran .spane'),c=document.getElementById('content'),m=document.getElementById('main');
    return {paneH:sp.offsetHeight,paneBottom:Math.round(sp.getBoundingClientRect().bottom),canvasBottom:Math.round(m.getBoundingClientRect().bottom),scrollH:sp.scrollHeight,clientH:sp.clientHeight,cards:document.querySelectorAll('.qgrid .qcard').length};
  })));
  // scroll pane to the end, confirm the last card becomes visible
  await ev(()=>{var sp=document.querySelector('.quran .spane');sp.scrollTop=sp.scrollHeight;});await sleep(600);
  console.log(vp.join('x'),'LAST CARD VISIBLE:',JSON.stringify(await ev(()=>{
    var cs=document.querySelectorAll('.qgrid .qcard');var last=cs[cs.length-1];var r=last.getBoundingClientRect();var sp=document.querySelector('.quran .spane').getBoundingClientRect();
    return {visible:r.top>=sp.top-2&&r.bottom<=sp.bottom+2,scrollTop:document.querySelector('.quran .spane').scrollTop};
  })));
  if(vp[0]===1280)await p.screenshot({path:'/tmp/s30-quran-fill.png'});
  await p.close();
 }
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
