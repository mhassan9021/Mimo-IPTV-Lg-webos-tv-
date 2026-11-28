// Verifies the Android bridge path (andFetch/andRead) end-to-end:
// window.MimoNative is shimmed in-page (fetch/read via same-origin /relay), and the
// mock server sends no CORS headers, so the app's plain browser fetch fails and it
// must fall back to the native bridge, exactly like on the Android WebView.
const pp=require('puppeteer-core');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('PASS',name);}else{fail++;console.log('FAIL',name);}}
(async()=>{
 const b=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1920,1080'],headless:'new'});
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.evaluateOnNewDocument(()=>{
   const blobs={};let seq=0;
   window.MimoNative={
     fetch:function(cb,url,ua,timeoutMs){
       fetch('/relay?url='+encodeURIComponent(url)+'&ua='+encodeURIComponent(ua||''),{cache:'no-store'})
        .then(r=>r.arrayBuffer().then(buf=>({status:r.status,buf:buf})))
        .then(x=>{
          const id='s'+(++seq);blobs[id]=new Uint8Array(x.buf);
          const j=JSON.stringify({status:x.status,type:'',len:blobs[id].length,chunk:200001,id:id,finalUrl:url});
          if(window[cb])window[cb](j);
        })
        .catch(e=>{if(window[cb])window[cb](JSON.stringify({error:String(e)}));});
     },
     read:function(id,off){
       const b=blobs[id];if(!b)return '';
       const end=Math.min(b.length,off+200001);
       const sl=b.subarray(off,end);let bin='';const CH=32768;
       for(let i=0;i<sl.length;i+=CH)bin+=String.fromCharCode.apply(null,sl.subarray(i,i+CH));
       if(end>=b.length)delete blobs[id];
       return btoa(bin);
     },
     exit:function(){window.__exited=true;}
   };
 });
 await p.goto('http://127.0.0.1:8100/index.html');
 await p.evaluate(()=>{localStorage.setItem('sources',JSON.stringify([{id:'s1',name:'T',kind:'xtream',server:'http://127.0.0.1:8099',user:'u',pass:'pw'}]));localStorage.setItem('active','"s1"');localStorage.setItem('mimo.last',String(Date.now()));localStorage.setItem('mimo.sig','http://127.0.0.1:8099|u|pw');});
 await p.goto('http://127.0.0.1:8100/index.html?nogate');
 await sleep(5000);
 const state=await p.evaluate(()=>{
   const t=document.querySelectorAll('#tabs .tab').length;
   const rows=document.querySelectorAll('#content .row, #content .hero').length;
   return {tabs:t,rows:rows,who:(document.getElementById('who')||{}).textContent||''};
 });
 ok('bridge present',await p.evaluate(()=>typeof window.MimoNative!=='undefined'));
 ok('app tabs rendered',state.tabs>=6);
 ok('home content rendered via bridge',state.rows>0);
 console.log('STATE',JSON.stringify(state));
 // open Live TV and check channels list loaded through the bridge
 await p.evaluate(()=>{document.querySelector('[data-tab=live]').focus();});
 await p.keyboard.press('Enter');await sleep(3000);
 const live=await p.evaluate(()=>({rows:document.querySelectorAll('.lrow2').length,tabs:document.querySelectorAll('.ltab').length}));
 ok('live channels listed via bridge',live.rows>3);
 console.log('LIVE',JSON.stringify(live));
 // Movies grid
 await p.evaluate(()=>{document.querySelector('[data-tab=movies]').focus();});
 await p.keyboard.press('Enter');await sleep(2500);
 const mov=await p.evaluate(()=>({cards:document.querySelectorAll('.card').length}));
 ok('movies listed via bridge',mov.cards>3);
 console.log('MOVIES',JSON.stringify(mov));
 await p.screenshot({path:'/tmp/v-android-bridge.png'});
 console.log('RESULT',pass,'PASS',fail,'FAIL');
 await b.close();
 process.exit(fail?1:0);
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});
