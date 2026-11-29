/* Desktop comfort: fit the 1920x1080 layout into the real window, let a mouse,
   touchpad or a drag scroll every list and panel, and give Backspace and the mouse
   Back button the same meaning as the remote's Back. On a TV the scale stays 1 and
   the remote-first behaviour is untouched. */
(function(){
function fit(){
  var w=window.innerWidth||1920,h=window.innerHeight||1080;
  var k=Math.min(1,w/1920,h/1080);
  var d=document.documentElement;
  d.style.transformOrigin="0 0";
  if(k<0.999){
    var ox=Math.max(0,Math.round((w-1920*k)/2)),oy=Math.max(0,Math.round((h-1080*k)/2));
    d.style.transform="translate("+ox+"px,"+oy+"px) scale("+k+")";
  }else{
    d.style.transform="none";
  }
  d.style.marginLeft="0px";d.style.marginTop="0px";
  window.__fitK=k;
}
window.addEventListener("resize",fit);
window.addEventListener("orientationchange",fit);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fit);else fit();

/* A TV has no mouse and no touchpad: keep its remote-only behaviour. Anywhere
   else (Windows, macOS, Linux, a browser tab) the mouse and touchpad helpers run
   even when the device reports a coarse pointer, as some Windows touchpads do. */
var tvShell=false;
try{tvShell=!!(window.luna||window.tizen);}catch(e){}
var fine=false;
try{
  var mq=window.matchMedia?window.matchMedia("(pointer:fine)").matches:false;
  var any=window.matchMedia?window.matchMedia("(any-pointer:fine)").matches:false;
  fine=!tvShell&&(mq||any||!/webOS|Tizen|SMART-TV|BRAVIA|NetCast/i.test(navigator.userAgent||""));
}catch(e){fine=!tvShell;}

function content(){return document.getElementById("content");}
function closest(el,sel){while(el&&el.nodeType===1){if(el.matches&&el.matches(sel))return el;el=el.parentNode;}return null;}
function backKey(){
  try{
    var ev=document.createEvent("Event");ev.initEvent("keydown",true,true);
    ev.keyCode=Nav.KEY.BACK;ev.which=Nav.KEY.BACK;
    (document.activeElement||document).dispatchEvent(ev);
  }catch(e){}
}
function scrollBox(el,dx,dy){
  var n=el;
  while(n&&n.nodeType===1&&n!==document.body){
    var cs=getComputedStyle(n);
    if(dy&&(cs.overflowY==="auto"||cs.overflowY==="scroll"||cs.overflowY==="hidden")&&n.scrollHeight>n.clientHeight+4){n.scrollTop+=dy;return true;}
    if(dx&&(cs.overflowX==="auto"||cs.overflowX==="scroll"||cs.overflowX==="hidden")&&n.scrollWidth>n.clientWidth+4){n.scrollLeft+=dx;return true;}
    n=n.parentNode;
  }
  return false;
}

if(fine){
  document.addEventListener("wheel",function(e){
    var c=content(),strip=closest(e.target,".strip");
    var dx=e.deltaX||0,dy=e.deltaY||0;
    if(strip&&(Math.abs(dx)>Math.abs(dy)||e.shiftKey)){strip.scrollLeft+=(dx||dy);e.preventDefault();e.stopPropagation();return;}
    if(dy&&scrollBox(e.target,0,dy)){e.preventDefault();e.stopPropagation();return;}
    if(c&&dy){c.scrollTop+=dy;e.preventDefault();e.stopPropagation();}
  },{capture:true,passive:false});

  var dragging=false,lastX=0,lastY=0,downX=0,downY=0,moved=false,el=null,axis=null;
  document.addEventListener("pointerdown",function(e){
    if(e.pointerType==="mouse"&&e.button!==0)return;
    if(closest(e.target,"input,textarea,select,#dialog"))return;
    dragging=true;moved=false;axis=null;el=e.target;lastX=downX=e.clientX;lastY=downY=e.clientY;
  },true);
  document.addEventListener("pointermove",function(e){
    if(!dragging)return;
    if(!moved){
      var ax=Math.abs(e.clientX-downX),ay=Math.abs(e.clientY-downY);
      if(ax+ay<=7)return;
      moved=true;axis=ax>ay?"x":"y";
    }
    var dx=e.clientX-lastX,dy=e.clientY-lastY,c=content(),strip=closest(el,".strip");
    if(axis==="x"&&strip)strip.scrollLeft-=dx;
    else if(axis==="y"&&scrollBox(el,0,-dy)){}
    else if(c)c.scrollTop-=dy;
    else if(strip)strip.scrollLeft-=dx;
    lastX=e.clientX;lastY=e.clientY;
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  document.addEventListener("pointerup",function(){dragging=false;setTimeout(function(){moved=false;},0);},true);
  document.addEventListener("pointercancel",function(){dragging=false;moved=false;},true);
  document.addEventListener("click",function(e){if(moved){e.stopPropagation();e.preventDefault();}},true);
  document.addEventListener("mousedown",function(e){if(e.button===3||e.button===4)e.preventDefault();},true);
  document.addEventListener("mouseup",function(e){if(e.button===3||e.button===4){e.preventDefault();backKey();}},true);
  document.addEventListener("auxclick",function(e){if(e.button===3||e.button===4)e.preventDefault();},true);
}
/* Backspace means Back everywhere except while typing. */
document.addEventListener("keydown",function(e){
  var a=document.activeElement,tag=a&&a.tagName;
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")return;
  if(e.keyCode===8){e.preventDefault();e.stopPropagation();backKey();}
},true);
})();
