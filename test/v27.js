const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 const ev=(f,...a)=>p.evaluate(f,...a);
 await p.goto('http://127.0.0.1:8100/index.html');
 await ev(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);

 // --- Quran rail: arrow focus switches the pane, no OK ---
 await ev(()=>{document.querySelector('[data-tab=quran]').focus();});
 await p.keyboard.press('Enter');await sleep(2500);
 const q1=await ev(()=>({pane:(document.querySelector('.spane h2')||{}).textContent,focus:(document.activeElement||{}).textContent}));
 await ev(()=>{document.querySelectorAll('.srail .ritem')[0].focus();});await sleep(300);
 await p.keyboard.press('ArrowDown');await sleep(1200);
 const q2=await ev(()=>({pane:(document.querySelector('.spane h2')||{}).textContent,focus:(document.activeElement||{}).textContent,sel:(document.querySelector('.ritem.on')||{}).textContent}));
 console.log('QURAN start:',JSON.stringify(q1));
 console.log('QURAN after ArrowDown:',JSON.stringify(q2));
 await p.screenshot({path:'/tmp/s27-quran.png'});
 // hover switch back to Reciters
 const box=await ev(()=>{var r=document.querySelectorAll('.srail .ritem')[0].getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
 await p.mouse.move(box.x,box.y);await sleep(1200);
 const q3=await ev(()=>({pane:(document.querySelector('.spane h2')||{}).textContent,sel:(document.querySelector('.ritem.on')||{}).textContent}));
 console.log('QURAN after mouse hover:',JSON.stringify(q3));

 // --- Settings rail: focus switch ---
 await ev(()=>{document.querySelector('[data-tab=sources]').focus();});
 await p.keyboard.press('Enter');await sleep(1200);
 const s1=await ev(()=>({sec:document.querySelector('.spane h2')?document.querySelector('.spane h2').textContent:'',focus:(document.activeElement||{}).textContent}));
 await p.keyboard.press('ArrowDown');await sleep(900);
 const s2=await ev(()=>({sec:document.querySelector('.spane h2')?document.querySelector('.spane h2').textContent:'',on:(document.querySelector('.ritem.on')||{}).textContent,focus:(document.activeElement||{}).textContent}));
 console.log('SETTINGS:',JSON.stringify(s1),'->',JSON.stringify(s2));
 await p.screenshot({path:'/tmp/s27-settings.png'});

 // --- Tabs: focus switches ---
 await ev(()=>{document.querySelector('[data-tab=home]').focus();});
 await p.keyboard.press('Enter');await sleep(1500);
 await ev(()=>{document.querySelector('[data-tab=movies]').focus();});await sleep(900);
 const t1=await ev(()=>({tab:window.__app.st.tab,h:(document.querySelector('.rows h2')||{}).textContent}));
 await p.keyboard.press('ArrowRight');await sleep(1200);
 const t2=await ev(()=>({tab:window.__app.st.tab,h:(document.querySelector('.rows h2')||{}).textContent,focus:(document.activeElement||{}).textContent}));
 console.log('TABS:',JSON.stringify(t1),'->',JSON.stringify(t2));

 // --- Player bar Previous / Next on a live list ---
 await ev(()=>{document.querySelector('[data-tab=live]').focus();});
 await p.keyboard.press('Enter');await sleep(2000);
 await ev(()=>{var r=document.querySelectorAll('.lrow2')[1];if(r)r.focus();});
 await p.keyboard.press('Enter');await sleep(2500);
 await p.mouse.move(900,700);await p.mouse.move(910,705);await sleep(800);
 const b1=await ev(()=>({prev:!!document.getElementById('m_pv'),next:!!document.getElementById('m_nx'),
   pvDis:document.getElementById('m_pv')?document.getElementById('m_pv').disabled:null,
   nxDis:document.getElementById('m_nx')?document.getElementById('m_nx').disabled:null,
   cur:(window.__app.player.items[window.__app.player.idx]||{}).name,idx:window.__app.player.idx,
   labels:[document.getElementById('m_pv')?document.getElementById('m_pv').textContent:'',document.getElementById('m_nx')?document.getElementById('m_nx').textContent:'']}));
 console.log('BAR at item 2:',JSON.stringify(b1));
 await p.screenshot({path:'/tmp/s27-bar.png'});
 await ev(()=>{document.getElementById('m_nx').click();});await sleep(2500);
 const b2=await ev(()=>({cur:(window.__app.player.items[window.__app.player.idx]||{}).name,idx:window.__app.player.idx,pvDis:document.getElementById('m_pv').disabled,nxDis:document.getElementById('m_nx').disabled}));
 console.log('BAR after Next:',JSON.stringify(b2));
 await ev(()=>{document.getElementById('m_pv').click();});await sleep(2500);
 const b3=await ev(()=>({cur:(window.__app.player.items[window.__app.player.idx]||{}).name,idx:window.__app.player.idx}));
 console.log('BAR after Previous:',JSON.stringify(b3));
 await b.close();
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
