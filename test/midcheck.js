const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
await p.evaluate(()=>{
  var orig=window.fetch;
  window.fetch=function(u,o){u=String(u);
    if(u.indexOf('espn')>=0){
      var day=(/dates=(\d{8})/.exec(u)||[])[1]||'20261130';
      var y=+day.slice(0,4),mo=+day.slice(4,6)-1,da=+day.slice(6,8);
      var iso=new Date(Date.UTC(y,mo,da,18,0,0)).toISOString().replace('.000Z','Z');
      return Promise.resolve(new Response(JSON.stringify({events:[{id:'1',uid:'s:600~l:700~e:1',date:iso,name:'x',season:{slug:'x'},
        competitions:[{date:iso,status:{displayClock:'',type:{state:'pre',completed:false,description:'',shortDetail:'Scheduled'}},venue:{fullName:'V'},
        competitors:[{homeAway:'home',score:'',team:{id:'1',displayName:'Arsenal',logo:'/assets/logo256.png'}},{homeAway:'away',score:'',team:{id:'2',displayName:'Liverpool',logo:'/assets/logo256.png'}}]}]}]}),{status:200,headers:{'content-type':'application/json'}}));
    }
    return orig(u,o);};
});
await p.evaluate(()=>{document.querySelector('[data-tab=matches]').click();});await sleep(1500);
console.log(JSON.stringify(await p.evaluate(()=>{
  var r=document.querySelector('.mtrow'),c=r.querySelector('.mtc'),cs=getComputedStyle(c);
  var kids=[...c.children].map(k=>({t:k.textContent,h:k.offsetHeight,top:Math.round(k.getBoundingClientRect().top),bottom:Math.round(k.getBoundingClientRect().bottom),lh:getComputedStyle(k).lineHeight,fs:getComputedStyle(k).fontSize}));
  return {row:{top:Math.round(r.getBoundingClientRect().top),bottom:Math.round(r.getBoundingClientRect().bottom),h:r.offsetHeight},
    mtc:{h:c.offsetHeight,top:Math.round(c.getBoundingClientRect().top),bottom:Math.round(c.getBoundingClientRect().bottom),align:cs.alignItems,of:cs.overflow,disp:cs.display},
    kids:kids};
})));
await b.close();})();
