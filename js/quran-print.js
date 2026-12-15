/* 0.9.183: the page is the print's own scan, fetched when the page opens.
   Nothing is drawn with a font: no page font is loaded, no letter is placed and
   no text layer exists. The only thing over the image is our own layer of plain
   rectangles, which is what the ayah band and the highlight are.
   The rectangles come from quran/data/boxes/<page>.json, measured once from the
   scan itself: [x0,x1,y,h,"surah:ayah"] for every word on the page. */
(function(){
var W=1280,H=1830;
var D=(window.APP_CONFIG&&APP_CONFIG.quranBase)||"quran/";
var boxes={},wait={},styleOn=0;
function style(){
  if(styleOn)return;styleOn=1;
  var s=document.createElement("style");s.id="qpstyle";
  s.textContent=
   ".mshpg{position:relative;background:#fff;transform-origin:0 0;overflow:hidden}"+
   ".mshpg img.mshscan{position:absolute;left:0;top:0;width:1280px;height:1830px;display:block}"+
   ".mshpg .mshhl{position:absolute;left:0;top:0;width:1280px;height:1830px;pointer-events:none}"+
   ".mshpg .mshhl i{position:absolute;background:rgba(214,168,60,.30);border-radius:6px}";
  document.head.appendChild(s);
}
function loadBoxes(p,cb){
  if(boxes[p])return cb(boxes[p]);
  if(wait[p]){wait[p].push(cb);return;}
  wait[p]=[cb];
  fetch(D+"data/boxes/"+p+".json").then(function(r){
    if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
   .then(function(j){boxes[p]=j||[];var q=wait[p];wait[p]=null;for(var i=0;i<q.length;i++)q[i](boxes[p]);})
   .catch(function(){boxes[p]=[];var q=wait[p];wait[p]=null;for(var i=0;i<q.length;i++)q[i]([]);});
}
function pageEl(p){
  style();
  var out=document.createElement("div");
  out.className="mshim";out.setAttribute("data-w",W);out.setAttribute("data-h",H);
  out.style.position="relative";out.style.overflow="hidden";
  var inner=document.createElement("div");
  inner.className="mshpg";inner.setAttribute("data-page",p);
  inner.style.width=W+"px";inner.style.height=H+"px";
  var im=document.createElement("img");
  im.className="mshscan";im.alt="";im.draggable=false;
  im.onload=function(){inner.setAttribute("data-ready","1");try{window.dispatchEvent(new Event("resize"));}catch(e){}};
  im.onerror=function(){inner.setAttribute("data-error","1");inner.setAttribute("data-ready","1");};
  im.src=D+"pages/"+p+".webp";
  inner.appendChild(im);
  var hl=document.createElement("div");hl.className="mshhl";inner.appendChild(hl);
  out.appendChild(inner);
  loadBoxes(p,function(){});
  if(window.ResizeObserver){
    var ro=new ResizeObserver(function(){
      var w=out.clientWidth;if(!(w>0))return;
      var k=w/W;
      inner.style.transform="scale("+k+")";
      /* a transform does not grow the box around it, so the wrapper takes the
         scaled height; the pan limits are read from that box */
      out.style.height=Math.round(H*k)+"px";
    });
    ro.observe(out);
  }
  return out;
}
/* the band and the highlight: rectangles only, one per row the ayah covers */
function mark(host,v){
  var el=host&&host.querySelector?host.querySelector(".mshpg"):null;
  if(!el)return 0;
  var layer=el.querySelector(".mshhl");
  if(!layer)return 0;
  while(layer.firstChild)layer.removeChild(layer.firstChild);
  if(!v)return 0;
  var p=+el.getAttribute("data-page"),list=boxes[p]||[],rows={},order=[],i,b,k,r;
  for(i=0;i<list.length;i++){
    b=list[i];
    if(!b||b[4]!==v)continue;
    k=b[2]+":"+b[3];
    if(!rows[k]){rows[k]=[b[0],b[1],b[2],b[3]];order.push(k);}
    else{if(b[0]<rows[k][0])rows[k][0]=b[0];if(b[1]>rows[k][1])rows[k][1]=b[1];}
  }
  for(i=0;i<order.length;i++){
    r=rows[order[i]];
    var d=document.createElement("i");
    d.style.left=r[0]+"px";d.style.top=(r[2]+6)+"px";
    d.style.width=(r[1]-r[0])+"px";d.style.height=(r[3]-12)+"px";
    layer.appendChild(d);
  }
  return order.length;
}
/* kept for callers that ask the page to load its data first */
function load(p,cb){loadBoxes(p,function(){cb(1);});}
window.QPrint={pageEl:pageEl,mark:mark,load:load};
})();
