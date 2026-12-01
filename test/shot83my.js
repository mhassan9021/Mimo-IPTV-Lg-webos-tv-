const pp=require('/downloads/tvplayer/node_modules/puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(const lang of ['en','ar']){
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(l=>{localStorage.clear();
  localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'اشتراكي',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));
  localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:l}));},lang);
 await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(6000);
 await p.evaluate(()=>{const a=window.__app,st=a.st;const s=st.data.series[0],m=st.data.movies[0];
   Store.touch({id:s.id,type:"episode",show:s.name,season:5,ep:9,epName:"The One with Ross's Sandwich",name:s.name,logo:s.logo,pos:900,dur:1800},900,1800);
   Store.touch({id:m.id,type:"movies",name:m.name,logo:m.logo,pos:2400,dur:6300},2400,6300);
   Store.toggleFav(m);Store.toggleFav(s);
   st.tab='my';a.render();});
 await sleep(3500);
 const M=await p.evaluate(()=>({rows:[].slice.call(document.querySelectorAll('.row h2')).map(x=>x.textContent),wide:document.querySelectorAll('.card.land').length,bars:document.querySelectorAll('.card .bar').length,next:document.querySelectorAll('.cnext').length,tab:!!document.querySelector('.tab[data-tab=my]')}));
 console.log(lang,'MY',JSON.stringify(M));
 await p.screenshot({path:'/downloads/my83-'+lang+'.png'});
}
console.log('errs',errs.slice(0,3));
await b.close();})();
