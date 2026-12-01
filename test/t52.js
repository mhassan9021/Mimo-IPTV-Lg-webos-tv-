const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1600,height:900});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4500);
const panel=()=>p.evaluate(()=>{const t=document.getElementById('tracks');const open=t&&!t.classList.contains('hidden');
  const hd=t?t.querySelector('.thead'):null;const bk=hd?hd.querySelector('.theadback'):null;
  return{open:open,player:!document.getElementById('player').classList.contains('hidden'),
   head:hd?(hd.querySelector('h3')||{}).textContent:'',back:bk?bk.textContent.trim():'',
   backRect:bk?(()=>{const r=bk.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width)];})():null,
   items:Array.prototype.map.call(t?t.querySelectorAll('.opt'):[],e=>e.textContent.trim()).slice(0,12)};});
/* open a movie and the player */
await p.evaluate(()=>{const a=window.__app;const m=a.st.data.movies[0];a.play([m],0);});await sleep(3000);
await p.evaluate(()=>{window.__app.showCtl();});await sleep(300);await p.mouse.move(800,420);await sleep(300);
/* CC opens its own small sheet */
await p.evaluate(()=>{document.getElementById('c_cc').click();});await sleep(700);
console.log('CC',JSON.stringify(await panel()));
/* header Back on the sub-screen (full list) and back again */
await p.evaluate(()=>{const bs=document.querySelectorAll('#tracks .opt');for(let i=0;i<bs.length;i++){if(/More audio/.test(bs[i].textContent)){bs[i].click();break;}}});await sleep(600);
console.log('FULL',JSON.stringify(await panel()));
await p.evaluate(()=>{document.querySelector('#tracks .thead .theadback').click();});await sleep(600);
console.log('BACK_TO_CC',JSON.stringify(await panel()));
/* the header Back at the top level closes the panel, not the film */
await p.evaluate(()=>{document.querySelector('#tracks .thead .theadback').click();});await sleep(600);
console.log('TOP_BACK',JSON.stringify(await panel()));
/* aspect sheet, tick moves on click */
await p.evaluate(()=>{document.getElementById('c_as').click();});await sleep(700);
console.log('ASPECT',JSON.stringify(await panel()));
await p.evaluate(()=>{const bs=document.querySelectorAll('#tracks .opt');for(let i=0;i<bs.length;i++){if(/Fill screen/.test(bs[i].textContent)){bs[i].click();break;}}});await sleep(600);
console.log('ASPECT_PICK',JSON.stringify(await p.evaluate(()=>({pref:localStorage.getItem('prefs'),cur:document.querySelector('#tracks .opt.on')?document.querySelector('#tracks .opt.on').textContent.trim():''}))));
await p.screenshot({path:'/downloads/t52-aspect.png'});
await p.evaluate(()=>{document.querySelector('#tracks .thead .theadback').click();});await sleep(500);
await p.evaluate(()=>{document.getElementById('c_cc').click();});await sleep(600);
await p.screenshot({path:'/downloads/t52-cc.png'});
/* the gear still opens Player settings; a sub-page returns to it */
await p.evaluate(()=>{window.__app.closePanel();document.getElementById('c_st').click();});await sleep(700);
console.log('MENU',JSON.stringify(await panel()));
await p.evaluate(()=>{const bs=document.querySelectorAll('#tracks .opt');for(let i=0;i<bs.length;i++){if(/Find subtitles/.test(bs[i].textContent)){bs[i].click();break;}}});await sleep(700);
console.log('FIND',JSON.stringify(await panel()));
await p.screenshot({path:'/downloads/t52-back.png'});
await p.evaluate(()=>{document.querySelector('#tracks .thead .theadback').click();});await sleep(600);
console.log('BACK_TO_MENU',JSON.stringify(await panel()));
/* X and Esc with a panel open must not stop the film */
await p.evaluate(()=>{window.__app.closePanel();document.getElementById('c_cc').click();});await sleep(600);
await p.evaluate(()=>{const c=document.getElementById('m_close');if(c)c.click();});await sleep(500);
console.log('AFTER_X',JSON.stringify(await panel()));
await p.evaluate(()=>{document.getElementById('c_cc').click();});await sleep(500);
await p.keyboard.press('Escape');await sleep(500);
console.log('AFTER_ESC',JSON.stringify(await panel()));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
