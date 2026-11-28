const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(1800);
 await ev(()=>document.querySelector('.hero.welcome .btn').click());await sleep(200);
 await ev(()=>[...document.querySelectorAll('#dialog .btn')].find(b=>/Playlist link/.test(b.textContent)).click());await sleep(200);
 await ev(()=>document.getElementById('f_name').focus());
 await p.keyboard.type('T');await p.keyboard.press('ArrowDown');
 await p.keyboard.type('http://127.0.0.1:8099/list.m3u');
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await sleep(2200);
 await ev(()=>{document.querySelector('[data-tab=movies]').focus();});await p.keyboard.press('Enter');await sleep(1200);
 await ev(()=>{var s=document.querySelector('.rows .row .seeall');s.click();});await sleep(1500);
 const m=await ev(()=>{
   var cards=document.querySelectorAll('.gridin>.card');
   if(!cards.length)return{n:0};
   var top=cards[0].offsetTop,row=[];
   cards.forEach(c=>{if(c.offsetTop===top)row.push(c);});
   var r=row[row.length-1].getBoundingClientRect();
   return{n:cards.length,cols:row.length,rightEdge:Math.round(r.right),vw:window.innerWidth};
 });
 console.log('GRID:',JSON.stringify(m));
 await p.screenshot({path:'/tmp/v-grid096.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
