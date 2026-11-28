const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(1900);
 const ev=(f,...a)=>p.evaluate(f,...a);
 await ev(()=>document.querySelector('.hero.welcome .btn').click());await sleep(200);
 await ev(()=>[...document.querySelectorAll('#dialog .btn')].find(b=>/Playlist link/.test(b.textContent)).click());await sleep(200);
 await ev(()=>document.getElementById('f_name').focus());
 await p.keyboard.type('Test');await p.keyboard.press('ArrowDown');await p.keyboard.type('http://127.0.0.1:8099/list.m3u');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await sleep(2500);
 const names=["AR | MBC Group","AR | Egypt","AR | Saudi","AR | Kuwait","bein_SPORTS","belN Sports Xtra","Sports Live","Movies HD","Cinema Classics","Kids Zone","Cartoons","News 24","Switzerland","India","Sweden","Africa","Brazil","Russia","Kurdish","Armenian","Albania","Poland","Spain","Italy","Germany","Turkey","France","Cuba"];
 await ev((names)=>{const l=__app.st.data.live;for(let i=0;i<l.length;i++){l[i].cat=names[i%names.length];}for(let i=0;i<3;i++)l.push({id:'z'+i,name:'x'+i,cat:'Tiny group '+i,type:'live',url:''});},names);
 await ev(()=>{document.querySelector('[data-tab=live]').focus();document.querySelector('[data-tab=live]').click();});await sleep(500);
 await ev(()=>document.getElementById('live_cat').click());await sleep(400);
 await p.screenshot({path:'test/s90-cat-option-a.png'});
 await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await sleep(300);
 await p.screenshot({path:'test/s91-cat-option-a-scrolled.png'});
 await b.close();
})();
