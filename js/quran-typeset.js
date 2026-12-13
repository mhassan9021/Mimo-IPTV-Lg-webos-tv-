/* Typeset mushaf page: the 604-page Madinah layout drawn from text instead of
   the scanned JPEGs. Page data: quran/data/pages.json (page -> 15 lines -> words
   with verse key, Uthmani text, end-marker flag). Page furniture: quran/assets,
   cut from the printed pages and recoloured. */
(function(){
var PX=1280, PY=1830;                 /* the scan's coordinate space */
var COL={x:205,y:215,w:955,h:1450,lines:15};
var R={band:[250,186,860,114],surah:[250,92,282,86],juz:[858,92,284,86],page:[600,1632,100,74]};
var DATA=null,META=null,QP=null;
function q(s){return new URLSearchParams(location.search).get(s);}
function pct(v,total){return (v/total*100)+'%';}
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e;}
function place(e,r){e.style.left=pct(r[0],PX);e.style.top=pct(r[1],PY);e.style.width=pct(r[2],PX);e.style.height=pct(r[3],PY);}
function img(src){var i=document.createElement('img');i.src=src;i.alt='';i.draggable=false;return i;}
function medallion(n){
  var s='<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#171310" stroke-width="1.6">'+
    '<path d="M20 2.5 L28.5 6 L34 13.5 L34 26.5 L28.5 34 L20 37.5 L11.5 34 L6 26.5 L6 13.5 L11.5 6 Z" fill="#e8c872" fill-opacity=".55"/>'+
    '<circle cx="20" cy="20" r="11.5" stroke="#b8912f" stroke-width="1.1"/></g></svg>';
  var d=el('span','end');d.innerHTML=s;
  var b=el('b');b.textContent=n;d.appendChild(b);
  return d;
}
function render(page,hl,host,bw,bh){
  var wrap=host||document.getElementById('qp');
  var vw=bw||+(q('w')||window.innerWidth),vh=bh||+(q('h')||window.innerHeight);
  var h=Math.min(vh,vw*PY/PX), w=h*PX/PY;
  wrap.style.width=w+'px';wrap.style.height=h+'px';
  wrap.innerHTML='';
  /* the two illuminated opening pages stay as printed images */
  if((page===1||page===2)&&q('flat')!=='1'){
    var im=img('quran/pages/'+page+'.jpg');im.className='fr';im.style.objectFit='fill';wrap.appendChild(im);return;
  }
  var f=img('quran/assets/frame.webp');f.className='fr';wrap.appendChild(f);
  var segs=DATA[page-1]||[];
  var m=(META&&META[page-1])||[0,0,0];
  var sn=m[0], juz=m[1], banded=!!m[2];
  if(sn){var c=img('quran/assets/cart-surah/'+sn+'.webp');place(c,R.surah);wrap.appendChild(c);}
  if(juz){var j=img('quran/assets/cart-juz/'+juz+'.webp');place(j,R.juz);wrap.appendChild(j);}
  var pn=img('quran/assets/cart-page/'+page+'.webp');place(pn,R.page);wrap.appendChild(pn);
  if(banded){var b=img('quran/assets/surah/'+sn+'.webp');place(b,R.band);wrap.appendChild(b);}
  var box=el('div','txt');
  box.style.left=pct(COL.x,PX);box.style.top=pct(COL.y,PY);box.style.width=pct(COL.w,PX);box.style.height=pct(COL.h,PY);
  var rows=[],texts=[];
  for(var i=1;i<=COL.lines;i++){
    var row=el('div','ln'),line=null;
    for(var k=0;k<segs.length;k++)if(segs[k][0]===i)line=segs[k][1];
    if(line){
      for(var t=0;t<line.length;t++){
        var vk=line[t][0],txt=line[t][1],isEnd=line[t][2];
        if(isEnd){row.appendChild(medallion(txt));}
        else{
          var sp=el('span','w');sp.textContent=txt;
          if(hl&&vk===hl)sp.className='w hl';
          row.appendChild(sp);
        }
      }
      texts.push(line.filter(function(x){return !x[2];}).map(function(x){return x[1];}).join(' '));
    } else {
      if(i===2&&banded){var bs=el('div','basm');bs.textContent='بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';row.appendChild(bs);row.style.justifyContent='center';}
      texts.push('');
    }
    box.appendChild(row);rows.push(row);
  }
  wrap.appendChild(box);
  /* one font size per page: measure the widest line with the rows laid out
     from the start, then let them justify to the column */
  var probeFs=40;
  for(var r0=0;r0<rows.length;r0++){rows[r0].style.fontSize=probeFs+'px';rows[r0].style.justifyContent='flex-start';}
  var widest=0;
  for(var r1=0;r1<rows.length;r1++)widest=Math.max(widest,rows[r1].scrollWidth);
  var colPx=w*COL.w/PX;
  var fs=widest>0?probeFs*colPx/widest:probeFs;
  var variant=(q('v')||'a').toLowerCase();
  if(variant==='b')fs=fs*1.45;
  for(var r3=0;r3<rows.length;r3++){rows[r3].style.fontSize=fs+'px';rows[r3].style.justifyContent='space-between';}
  if(variant==='b'){
    /* recover the print's type size and pull each line back to the column with
       tracking instead of letting it overflow */
    for(var r4=0;r4<rows.length;r4++){
      var rw=rows[r4].scrollWidth, ch=rows[r4].textContent.length||1;
      if(rw>colPx){var ls=Math.max(-0.055*fs,(colPx-rw)/ch);rows[r4].style.letterSpacing=ls+'px';}
    }
  }
  window.__mimoPage={page:page,variant:(q('v')||'a'),fontSize:Math.round(fs*10)/10,width:Math.round(w),height:Math.round(h),colPx:Math.round(colPx),widest:widest,banded:!!banded};
  document.title=JSON.stringify(window.__mimoPage);
}
function start(){
  Promise.all([fetch('quran/data/pages.json').then(function(r){return r.json();}),fetch('quran/data/pages-meta.json').then(function(r){return r.json();})]).then(function(dd){
    DATA=dd[0];META=dd[1];
    var go=function(){
      var sp=q('spread');
      if(sp){
        var body=document.body;
        body.style.gap='8px';
        var pg=+(sp);
        var vw=+(q('w')||window.innerWidth),vh=+(q('h')||window.innerHeight);
        var half=(vw-8)/2;
        var host1=document.getElementById('qp');
        render(pg,q('hl')||'',host1,half,vh);
        var host2=document.createElement('div');host2.className='qp';document.body.appendChild(host2);
        render(pg+1,'',host2,half,vh);
        var r1=host1.getBoundingClientRect(), r2=host2.getBoundingClientRect();
        document.title=JSON.stringify({right_page:r1.left>r2.left?pg:pg+1,left_page:r1.left>r2.left?pg+1:pg,order:[pg,pg+1],dir:getComputedStyle(document.body).direction,r1:Math.round(r1.left),r2:Math.round(r2.left)});
        return;
      }
      render(+(q('page')||300),q('hl')||'');
    };
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);else go();
  });
}
if(document.readyState!=='loading')start();else document.addEventListener('DOMContentLoaded',start);
})();
