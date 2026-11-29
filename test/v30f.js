const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,160)));
 await p.goto('http://127.0.0.1:8100/index.html');
 const rec=["محمد صديق المنشاوي","القارئ عبد الباسط عبد الصمد","محمود خليل الحصري","أحمد العجمي","ماهر المعيقلي"].map((n,i)=>({id:100+i,name:n,moshaf:[{id:1,name:"رواية حفص عن عاصم",server:"http://127.0.0.1:8099/q/",surah_list:"1,2"}]}));
 const rad=["إذاعة القرآن الكريم","Radio one","إذاعة تفسير"].map((n,i)=>({id:i+1,name:n,url:"http://127.0.0.1:8099/r"+i+".mp3"}));
 await ev(({rec,rad})=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');localStorage.setItem('mimo_quran_v1',JSON.stringify({t:Date.now(),reciters:rec,radios:rad}));},{rec,rad});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
 await ev(()=>{document.querySelector('[data-tab=quran]').click();});await sleep(1800);
 console.log('RECITER ORDER:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('.qgrid .qcard .qnm')).map(function(e){return e.textContent;}))));
 await ev(()=>{document.querySelectorAll('.srail .ritem')[1].click();});await sleep(1200);
 console.log('RADIO ORDER:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('.qgrid .qradio')).map(function(e){return e.textContent;}))));
 // global search
 await ev(()=>{document.querySelector('[data-tab=search]').click();});await sleep(1200);
 await ev(()=>{var i=document.getElementById('f_q');i.value='a';i.dispatchEvent(new Event('input'));});await sleep(2500);
 console.log('SEARCH GROUPS:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('.sres .sgroup, .sres > div')).map(function(g){var h=g.querySelector('h3,h2,.sgh');var ns=Array.prototype.slice.call(g.querySelectorAll('.card .t, .card .n, .rname')).map(function(e){return e.textContent;});return {head:h?h.textContent.slice(0,20):'',n:ns.length,names:ns.slice(0,6)};}).slice(0,4))));
 // live search
 await ev(()=>{document.querySelector('[data-tab=live]').click();});await sleep(2000);
 await ev(()=>{var i=document.getElementById('live_q');i.value='a';i.dispatchEvent(new Event('input'));});await sleep(1500);
 console.log('LIVE ORDER:',JSON.stringify(await ev(()=>Array.prototype.slice.call(document.querySelectorAll('.lclist .lrow2 .ln2')).map(function(e){return e.textContent;}).slice(0,12))));
 await p.screenshot({path:'/tmp/s30-sorted.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
