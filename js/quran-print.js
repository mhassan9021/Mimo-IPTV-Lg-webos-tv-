/* 0.9.181: the printed page, built from the print itself.
   The frame, the surah plate, the juz plate and the page cartouche are 1:1
   cuts of the Madinah page; the words are the page's own QCF glyph font. Nothing
   on the page is drawn, recoloured or scaled: the page is laid out at the
   print's own 1280x1830 size and the whole page is scaled only to fit the
   screen. */
(function(){
var W=1280,H=1830;
/* every page asset is fetched: the records, the frame, the plates, the scans */
var D=(window.APP_CONFIG&&APP_CONFIG.quranBase)||"quran/";
var G={frame:D+"assets/print/frame.webp"};
var facesOn=0,data={},wait={};
function style(){
  if(document.getElementById("qpstyle"))return;
  var s=document.createElement("style");s.id="qpstyle";
  s.textContent=
   ".mshpg{position:relative;background:#fff;transform-origin:0 0;overflow:hidden}"+
   ".mshpg img{position:absolute;display:block}"+
   ".mshpg .mshtxt{position:absolute;color:#141414}"+
   ".mshpg .mshln{display:flex;direction:rtl;justify-content:center;align-items:center;white-space:nowrap;line-height:1}"+
   
   ".mshpg .w{unicode-bidi:bidi-override;direction:rtl}"+
   ".mshpg .w.hl{background:rgba(214,168,60,.30);border-radius:6px}";
  document.head.appendChild(s);
}
function faces(){if(facesOn)return;facesOn=1;}
/* one font per mushaf page, fetched when the page is opened */
var faceJobs={};
function pageFace(p){
  if(faceJobs[p])return faceJobs[p];
  faceJobs[p]=fetch(D+"assets/qcf2/p"+p+".woff2").then(function(r){
      if(!r.ok)throw new Error("HTTP "+r.status);return r.arrayBuffer();})
    .then(function(b){
      if(typeof FontFace==="undefined")throw new Error("no FontFace");
      return new FontFace("qcf"+p,b).load();})
    .then(function(f){document.fonts.add(f);return 1;})
    .catch(function(e){delete faceJobs[p];throw e;});
  return faceJobs[p];
}
function load(p,cb){
  if(data[p])return cb(data[p]);
  if(wait[p]){wait[p].push(cb);return;}
  wait[p]=[cb];
  /* the record is fetched as text and read as JSON: raw.githubusercontent serves
     .js as text/plain with nosniff, so it cannot be loaded as a script */
  fetch(D+"data/print/"+p+".js").then(function(r){
    if(!r.ok)throw new Error("HTTP "+r.status);return r.text();})
   .then(function(txt){
      var k=txt.indexOf("window.QPRINT["+p+"]="),rec=null;
      try{var a=txt.indexOf("{",k),b=txt.lastIndexOf("}");rec=JSON.parse(txt.slice(a,b+1));}catch(e){rec=null;}
      data[p]=rec;var q=wait[p];wait[p]=null;for(var i=0;i<q.length;i++)q[i](rec);
   })
   .catch(function(){wait[p]=null;cb(null);});
}
function im(src,x,y,w,h){
  var i=document.createElement("img");i.src=src;i.alt="";i.draggable=false;
  i.style.left=x+"px";i.style.top=y+"px";i.style.width=w+"px";i.style.height=h+"px";
  return i;
}
function build(el,p){
  el.innerHTML="";
  /* pages 1 and 2 are the printed frontispiece: their ayahs sit inside a
     patterned medallion, so the print itself is the page. */
  if(p<=2){el.appendChild(im(D+"pages/"+p+".jpg",0,0,W,H));el.setAttribute("data-ready","1");return;}
  el.appendChild(im(G.frame,0,0,W,H));
  var fp=pageFace(p).catch(function(){});
  load(p,function(rec){
    if(!rec)return;
    /* a page whose words do not land on the print's rows is the print itself */
    if(rec.scan){el.appendChild(im(D+"pages/"+p+".jpg",0,0,W,H));el.setAttribute("data-ready","1");el.setAttribute("data-scan","1");return;}
    /* the page's own plates and cartouche, on the shared frame */
    if(rec.st){
      for(var k in rec.st){var s2=rec.st[k];if(s2&&s2.img)el.appendChild(im(D+String(s2.img).replace(/^quran\//,""),s2.x,s2.y,s2.w,s2.h));}
    }
    if(rec.bad){el.setAttribute("data-error",rec.bad);el.setAttribute("data-ready","1");return;}
    fp.then(function(){
      var t=document.createElement("div");t.className="mshtxt";
      t.style.cssText="left:0;top:0;width:1280px;height:1830px;font-family:'qcf"+p+"'";
      for(var i=0;i<rec.b.length;i++){
        var b=rec.b[i];
        /* a surah heading or basmala row is the print's own row, placed as it is */
        if(b.img){el.appendChild(im(D+String(b.img).replace(/^quran\//,""),b.x,b.y,b.w,b.h));continue;}
        if(!b.x0)continue;
        var d=document.createElement("div"),j;
        d.className="mshln";
        d.style.cssText="position:absolute;left:"+b.x0+"px;top:"+(b.y+(b.dy||0))+"px;width:"+(b.x1-b.x0)+"px;height:"+b.h+"px;font-size:"+rec.fs+"px";
        for(j=0;j<b.w.length;j++){
          var w=document.createElement("span");
          w.className="w";w.textContent=b.w[j][0];w.setAttribute("data-v",b.w[j][1]);
          d.appendChild(w);
        }
        t.appendChild(d);
      }
      el.appendChild(t);
      el.setAttribute("data-ready","1");
      try{window.dispatchEvent(new Event("resize"));}catch(e){}
    });
  });
}
function pageEl(p){
  style();faces();
  var out=document.createElement("div");
  out.className="mshim";out.setAttribute("data-w",W);out.setAttribute("data-h",H);
  out.style.position="relative";out.style.overflow="hidden";
  var inner=document.createElement("div");
  inner.className="mshpg";inner.style.width=W+"px";inner.style.height=H+"px";
  out.appendChild(inner);
  build(inner,p);
  if(window.ResizeObserver){
    var ro=new ResizeObserver(function(){
      var w=out.clientWidth;if(!(w>0))return;
      var k=w/W;
      inner.style.transform="scale("+k+")";
      /* 0.9.181: the page is scaled by a transform, and a transform does not
         grow the box around it. The wrapper kept the page's own 1830 px height,
         so in zoom the mushaf could only pan inside that box while the visible
         page was taller, and the rest of the page could never be reached. The
         box now takes the scaled height, which is what the pan limits are read
         from in mshBounds. */
      out.style.height=Math.round(H*k)+"px";
    });
    ro.observe(out);
  }
  return out;
}
function mark(host,v){
  var el=host&&host.querySelector?host.querySelector(".mshpg"):null;
  if(!el)return 0;
  var ws=el.querySelectorAll(".w"),n=0;
  for(var i=0;i<ws.length;i++){
    var on=!!v&&ws[i].getAttribute("data-v")===v;
    if(on)ws[i].className="w hl";else ws[i].className="w";
    if(on)n++;
  }
  return n;
}
window.QPrint={pageEl:pageEl,mark:mark,load:load};
})();
