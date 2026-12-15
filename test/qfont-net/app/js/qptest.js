/* Minimal test: page 3 of the print, drawn exactly as the print build draws it,
   with the page's QCF font fetched from the network instead of bundled.
   The panel says whether the font arrived and whether the glyphs were drawn. */
(function(){
'use strict';
var PAGE=3,FS=55.59;
/* the page is scaled to fit the screen; layout widths are read back through that scale */
var K=0.56831;
var FONT_URL='https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p3.woff2';
/* the advance sums of rows 1-3 of page 3 in its own font, from the font file's hmtx */
var EXP=[873.1,866.9,859.3];
var D={http:'-',bytes:0,how:'fetch',ff:'-',chk:'-',rows:[],ctrl:0,verdict:'waiting…',cls:'wait',err:''};
function $(i){return document.getElementById(i);}
function r1(n){return Math.round(n*10)/10;}
function panel(){
  var L=['<div class="hdr">Mimo · QCF font test · page 3 · font fetched over the network</div>'];
  L.push('<div>1 · font HTTP '+D.http+' · '+D.bytes+' bytes · '+D.how+'</div>');
  L.push('<div>2 · FontFace.load '+D.ff+' · document.fonts.check '+D.chk+'</div>');
  for(var i=0;i<D.rows.length;i++){var r=D.rows[i];
    L.push('<div>3.'+(i+1)+' · row '+(i+1)+' measured '+r1(r.m)+' px · expected '+r1(r.e)+' px · '+r1(r.d)+'%</div>');}
  L.push('<div>4 · the same words in a plain font: '+r1(D.ctrl)+' px</div>');
  L.push('<div class="verdict '+D.cls+'">'+D.verdict+'</div>');
  if(D.err)L.push('<div class="err">'+D.err+'</div>');
  L.push('<div class="url">'+FONT_URL+'</div>');
  $('panel').innerHTML=L.join('');
}
function xhr(url){
  return new Promise(function(res,rej){
    var x=new XMLHttpRequest();x.open('GET',url,true);x.responseType='arraybuffer';
    x.onload=function(){D.http=x.status;var b=x.response;D.bytes=b?b.byteLength:0;
      if(x.status>=200&&x.status<300&&b)res(b);else rej(new Error('XHR HTTP '+x.status));};
    x.onerror=function(){rej(new Error('XHR network error'));};
    x.send();
  });
}
function loadFont(){
  var p=fetch(FONT_URL).then(function(r){
      D.http=r.status;
      return r.arrayBuffer().then(function(b){D.bytes=b.byteLength;if(!r.ok)throw new Error('HTTP '+r.status);return b;});
    });
  return p.catch(function(e){
      D.how='fetch failed ('+e.message+') → XHR';
      return xhr(FONT_URL);
    }).then(function(buf){
      if(typeof FontFace==='undefined')throw new Error('no FontFace on this engine');
      return new FontFace('qcf3',buf).load();
    }).then(function(f){document.fonts.add(f);D.ff='ok';});
}
function buildPage(rec){
  var el=document.createElement('div');el.className='mshpg';
  var fr=new Image();fr.src='quran/assets/print/frame.webp';
  fr.style.cssText='left:0;top:0;width:1280px;height:1830px';el.appendChild(fr);
  if(rec.st){for(var k in rec.st){var s=rec.st[k];
    if(s&&s.img){var i2=new Image();i2.src=s.img;
      i2.style.cssText='left:'+s.x+'px;top:'+s.y+'px;width:'+s.w+'px;height:'+s.h+'px';el.appendChild(i2);}}}
  var t=document.createElement('div');t.className='mshtxt';
  t.style.cssText='left:0;top:0;width:1280px;height:1830px;font-family:qcf3';
  for(var i=0;i<rec.b.length;i++){
    var b=rec.b[i];if(!b.x0)continue;
    var d=document.createElement('div');d.className='mshln';
    d.style.cssText='position:absolute;left:'+b.x0+'px;top:'+(b.y+(b.dy||0))+'px;width:'+(b.x1-b.x0)+'px;height:'+b.h+'px;font-size:'+rec.fs+'px';
    for(var j=0;j<b.w.length;j++){var w=document.createElement('span');w.className='w';w.textContent=b.w[j][0];d.appendChild(w);}
    t.appendChild(d);
  }
  el.appendChild(t);$('host').appendChild(el);
  var first=el.querySelector('.mshln .w');
  if(first){var sb=$('sample').querySelector('b');if(sb)sb.textContent=first.textContent;}
}
function measure(){
  var rows=[].slice.call(document.querySelectorAll('#host .mshln')).slice(0,3);
  D.rows=rows.map(function(d,i){
    var ws=[].slice.call(d.querySelectorAll('.w')),m=0;
    for(var k=0;k<ws.length;k++)m+=ws[k].getBoundingClientRect().width/K;
    var e=EXP[i]||0;return {m:m,e:e,d:e?((m-e)/e*100):0};
  });
  var c=$('ctrl');c.style.fontFamily='serif';c.style.fontSize=FS+'px';c.style.whiteSpace='nowrap';c.textContent='';
  if(rows[0]){var ws2=[].slice.call(rows[0].querySelectorAll('.w'));
    for(var k2=0;k2<ws2.length;k2++)c.appendChild(document.createTextNode(ws2[k2].textContent));}
  D.ctrl=c.getBoundingClientRect().width;
}
function verdict(){
  if(D.ff!=='ok'){D.verdict='FONT DID NOT LOAD';D.cls='bad';return;}
  if(D.rows.length<3){D.verdict='NO ROWS MEASURED';D.cls='bad';return;}
  var worst=0;for(var i=0;i<D.rows.length;i++)worst=Math.max(worst,Math.abs(D.rows[i].d));
  if(worst<=2){D.verdict='GLYPHS OK · the fetched font is what is drawn (worst row '+r1(worst)+'% off)';D.cls='ok';}
  else{D.verdict='FONT LOADED BUT NOT DRAWN · fallback in use (worst row '+r1(worst)+'% off)';D.cls='bad';}
}
function tick(){try{measure();verdict();}catch(e){D.err='measure: '+e.message;}panel();}
window.addEventListener('load',function(){
  loadFont().then(function(){D.chk=String(document.fonts.check(FS+'px qcf3'));})
   .catch(function(e){D.ff='failed';D.err=e.message;
      D.chk=(document.fonts&&document.fonts.check)?String(document.fonts.check(FS+'px qcf3')):'-';})
   .then(function(){
     var rec=(window.QPRINT||{})[PAGE];
     if(!rec)D.err=(D.err?D.err+' | ':'')+'no page record in the package';
     else buildPage(rec);
     tick();setTimeout(tick,2500);setTimeout(tick,7000);
   });
});
})();
