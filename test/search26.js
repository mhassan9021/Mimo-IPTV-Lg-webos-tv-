const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=search]').focus();});
 await p.keyboard.press('Enter');await sleep(800);
 const type=async(q)=>{await ev(q=>{var i=document.getElementById('f_q');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));},q);await sleep(900);};
 const state=()=>ev(()=>({
   chips:Array.prototype.map.call(document.querySelectorAll('.schip'),function(x){return x.textContent+(x.classList.contains('primary')?'*':'');}),
   rows:Array.prototype.map.call(document.querySelectorAll('.sres .row h2'),function(h){return h.textContent;}),
   items:Array.prototype.map.call(document.querySelectorAll('.sres .row .card:not(.seeall)'),function(c){return c.textContent.replace(/\s+/g,' ').trim();}),
   hint:document.querySelector('.shint')?document.querySelector('.shint').textContent:'',
   sbarBottom:Math.round(document.querySelector('.sbar').getBoundingClientRect().bottom),
   firstRowTop:Math.round((document.querySelector('.sres .row')||{getBoundingClientRect:function(){return {top:0};}}).getBoundingClientRect().top),
   rtl:document.body.classList.contains('rtl')
 }));
 const clickChip=t=>ev(t=>{var c=Array.prototype.filter.call(document.querySelectorAll('.schip'),function(x){return x.textContent===t;})[0];if(c){c.focus();c.click();return true;}return false;},t);
 await type('xm');
 let s=await state();console.log('ALL:',JSON.stringify(s));
 await p.screenshot({path:'/tmp/s26-all.png'});
 console.log('click 8+:',await clickChip('8+'));await sleep(700);
 s=await state();console.log('RATE8:',JSON.stringify(s));
 await p.screenshot({path:'/tmp/s26-rate8.png'});
 const cat=await ev(()=>{var gs=Array.prototype.filter.call(document.querySelectorAll('.sfgroup'),function(g){return /Action|Drama/.test(g.textContent);});if(!gs.length)return null;var bs=gs[0].querySelectorAll('.schip');return bs.length>1?bs[1].textContent:null;});
 console.log('cat chip:',cat,'clicked:',cat?await clickChip(cat):false);await sleep(700);
 s=await state();console.log('CAT:',JSON.stringify(s));
 await p.screenshot({path:'/tmp/s26-cat.png'});
 console.log('click Series:',await clickChip('Series'));await sleep(700);
 s=await state();console.log('SERIES-EMPTY:',JSON.stringify(s));
 await p.screenshot({path:'/tmp/s26-empty.png'});
 console.log('click Clear filters:',await clickChip('Clear filters'));await sleep(700);
 s=await state();console.log('CLEARED:',JSON.stringify(s));
 await ev(()=>{Store.setPref('lang','ar');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
 await ev(()=>{document.querySelector('[data-tab=search]').focus();});
 await p.keyboard.press('Enter');await sleep(900);
 await type('xm');
 s=await state();console.log('AR:',JSON.stringify(s));
 await p.screenshot({path:'/tmp/s26-ar.png'});
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
