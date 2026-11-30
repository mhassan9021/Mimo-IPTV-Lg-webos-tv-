const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const p=await b.newPage();await p.setViewport({width:1920,height:1080});
await p.goto('http://127.0.0.1:8100/index.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('prefs',JSON.stringify({lang:'en'}));});
await p.goto('http://127.0.0.1:8100/index.html?nogate');await sleep(4000);
await p.evaluate(()=>{document.querySelector('[data-tab=sources]').click();});await sleep(700);
console.log(JSON.stringify(await p.evaluate(()=>{
  var it=document.querySelector('.srail .ritem'),cs=getComputedStyle(it);
  var rail=document.querySelector('.srail');
  return {h:it.offsetHeight,pad:cs.padding,font:cs.fontSize,lh:cs.lineHeight,mb:cs.marginBottom,
    railH:rail.offsetHeight,railScroll:rail.scrollHeight,count:document.querySelectorAll('.srail .ritem').length,
    firstTop:Math.round(it.getBoundingClientRect().top),lastBottom:Math.round([...document.querySelectorAll('.srail .ritem')].pop().getBoundingClientRect().bottom)};
})));
await b.close();})();
