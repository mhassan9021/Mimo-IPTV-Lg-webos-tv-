/* Opens the phone page in a phone-sized browser and presses it, the way a
   phone would: the page's own buttons must reach the TV's poll. */
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const phone=require("/tmp/mimo-iptv/services/io.byoplayer.tv.service/phone.js");
phone.start(async function(info){
  if(info.error){console.log("NOSTART",info.error);process.exit(0);}
  const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
  const p=await b.newPage();await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  p.on('pageerror',e=>console.log('PAGEERR:',e.message.slice(0,200)));
  await p.goto(info.url);
  await sleep(400);
  console.log('PAGE',JSON.stringify(await p.evaluate(()=>({title:document.title,
    buttons:[...document.querySelectorAll('button[data-c]')].map(x=>x.getAttribute('data-c')),
    text:!!document.getElementById('t')}))));
  await p.screenshot({path:'/tmp/s38-phone.png'});
  await p.click('button[data-c="up"]');await sleep(200);
  await p.click('button[data-c="ok"]');await sleep(200);
  await p.click('button[data-c="back"]');await sleep(200);
  await p.click('button[data-c="volup"]');await sleep(200);
  await p.type('#t','al ahly');
  await p.click('#send');await sleep(400);
  console.log('STATUS',JSON.stringify(await p.evaluate(()=>document.getElementById('st').textContent)));
  console.log('QUEUE',JSON.stringify(phone.poll(info.token).cmds));
  await p.screenshot({path:'/tmp/s38-phone-after.png'});
  await b.close();
  phone.stop();
  process.exit(0);
},'remote','Mimo remote');
