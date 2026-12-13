/* Desktop comfort: fit the 1920x1080 layout into the real window, let a mouse,
   touchpad or a drag scroll every list and panel, and give Backspace and the mouse
   Back button the same meaning as the remote's Back. On a TV the scale stays 1 and
   the remote-first behaviour is untouched. */
(function(){
/* A TV has no mouse and no touchpad: keep its remote-first behaviour and its
   native 1920x1080 canvas. Anywhere else the layout is fitted to the window. */
var tvShell=false;
try{tvShell=!!(window.luna||window.tizen);}catch(e){}
var lastW=0,lastH=0;
function viewSize(){
  var vv=window.visualViewport,d=document.documentElement;
  var w=(vv&&vv.width)||window.innerWidth||d.clientWidth||1920;
  var h=(vv&&vv.height)||window.innerHeight||d.clientHeight||1080;
  return {w:Math.round(w),h:Math.round(h)};
}
function fit(){
  var d=document.documentElement,b=document.body,s=viewSize(),w=s.w,h=s.h;
  lastW=w;lastH=h;
  /* 0.9.131: a 4K panel gives the app a 3840x2160 viewport, and keeping the
     canvas at 1920x1080 left the app in the middle of the screen with black
     all round it. A TV still never shrinks below the native canvas, but it
     now grows to fill a screen that is bigger than 1920x1080. */
  var k=tvShell?Math.max(1,Math.min(w/1920,h/1080)):Math.min(w/1920,h/1080);
  if(!(k>0))k=1;
  /* 0.9.178: the floor was 0.25, so a 390 or 440 CSS px phone got a 480px canvas
     and lost 45px at each edge, which cut the start of every RTL row. The floor
     only exists to stop a degenerate window from shrinking the app to nothing;
     0.15 still fits a 320px phone and leaves desktop and TV at 1. */
  k=Math.max(0.15,Math.min(3,k));
  /* A fractional scale leaves the 1920x1080 canvas straddling a device pixel
     row. Chromium then paints the half-covered edge row of a hardware video
     surface with whatever was in the texture, which is the green strip people
     see at the top of the picture in fullscreen on Windows. Snapping the scale
     to 1/120 makes 1920*k and 1080*k whole numbers, so every edge lands on a
     real pixel. The cost is at most 8px of unused space. */
  if(!tvShell){k=Math.round(k*120)/120;if(k<0.25)k=0.25;}
  /* The 1920x1080 canvas is the body, pinned to the top-left corner of a
     viewport-sized page and scaled from there. Scaling the page root instead
     let an Arabic (rtl) body overflow to the left, which shifted the whole
     canvas off the left edge and left the right third of the window empty. */
  d.style.width="100%";d.style.height="100%";
  d.style.transform="none";d.style.marginLeft="0px";d.style.marginTop="0px";
  if(b){
    b.style.position="absolute";b.style.left="0px";b.style.top="0px";
    b.style.width="1920px";b.style.height="1080px";
    b.style.transformOrigin="0 0";
    if(Math.abs(k-1)>0.002){
      var ox=Math.round((w-1920*k)/2),oy=Math.round((h-1080*k)/2);
      b.style.transform="translate("+ox+"px,"+oy+"px) scale("+k+")";
    }else{
      b.style.transform="none";
    }
  }
  /* Arabic content can push the document sideways (focus, RTL overflow), which
     drags the whole canvas off the left edge. The canvas is the only thing on
     the page, so the document itself never scrolls. */
  try{
    if(window.scrollX||window.scrollY)window.scrollTo(0,0);
    if(d.scrollLeft)d.scrollLeft=0;
    if(d.scrollTop)d.scrollTop=0;
    if(document.body&&document.body.scrollLeft)document.body.scrollLeft=0;
    if(document.body&&document.body.scrollTop)document.body.scrollTop=0;
  }catch(e){}
  window.__fitK=k;
}
/* Maximizing, restoring, snapping, F11 and a display-scale change do not all
   raise the same event in the desktop shell, so the size is also watched. */
function fitIfChanged(){var s=viewSize();if(s.w!==lastW||s.h!==lastH)fit();}
window.addEventListener("resize",fit);
/* 0.9.131: the first fit can run before the body is there, which left a 4K
   TV unscaled until something happened to resize the window. Run it again
   once the page is parsed and once everything has loaded. */
try{document.addEventListener("DOMContentLoaded",fit);}catch(e){}
window.addEventListener("load",fit);
setTimeout(fit,0);setTimeout(fit,300);setTimeout(fit,1500);
window.addEventListener("orientationchange",fit);
document.addEventListener("fullscreenchange",fit);
try{if(window.visualViewport)window.visualViewport.addEventListener("resize",fit);}catch(e){}
window.addEventListener("focus",fitIfChanged);
document.addEventListener("visibilitychange",fitIfChanged);
setInterval(fitIfChanged,500);
window.addEventListener("scroll",function(){try{if(window.scrollX||window.scrollY)window.scrollTo(0,0);}catch(e){}},{passive:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fit);else fit();

/* The mouse and touchpad helpers run anywhere except on a TV, even when the
   device reports a coarse pointer, as some Windows touchpads do. */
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
  /* 0.9.76: two passes. A real scroll container (auto/scroll) always wins over a
     clipped card, so a row whose text overflows can never swallow the wheel. */
  var modes=[["auto","scroll"]],pass,n,cs,ov;
  for(pass=0;pass<1;pass++){
    n=el;
    while(n&&n.nodeType===1&&n!==document.body){
      cs=getComputedStyle(n);
      /* 0.9.44: poster rows (.strip) only scroll sideways; their hidden overflow must never swallow a vertical wheel */
      if(dy&&!dx&&n.classList&&n.classList.contains("strip")){n=n.parentNode;continue;}
      ov=dy?cs.overflowY:cs.overflowX;
      if(ov===modes[pass][0]||ov===modes[pass][1]){
        if(dy&&n.scrollHeight>n.clientHeight+4){n.scrollTop+=dy;return true;}
        if(dx&&n.scrollWidth>n.clientWidth+4){n.scrollLeft+=dx;return true;}
      }
      n=n.parentNode;
    }
  }
  return false;
}

/* Moving the focus with the arrow keys must carry its box with it, or a
   Settings pane stays where it was and the rows above can never be reached. */
document.addEventListener("focusin",function(e){
  /* 0.9.31: focus that came from a pointer must not scroll anything. */
  if(window.__ptrNavAt&&Date.now()-window.__ptrNavAt<600)return;
  var el=e.target;
  if(!el||el.nodeType!==1||!el.getBoundingClientRect)return;
  /* 0.9.158: the Live TV page scrolls its own columns and must never drag the
     page with it. */
  if(el.closest&&el.closest(".lcw"))return;
  if(el.closest&&el.closest(".mtc"))return;
  var n=el.parentNode;
  while(n&&n.nodeType===1&&n!==document.body){
    var cs=getComputedStyle(n);
    var scrollable=(cs.overflowY==="auto"||cs.overflowY==="scroll")&&n.scrollHeight>n.clientHeight+2;
    if(scrollable){
      var r=el.getBoundingClientRect(),b=n.getBoundingClientRect();
      if(r.top<b.top+8)n.scrollTop-=(b.top+8-r.top);
      else if(r.bottom>b.bottom-8)n.scrollTop+=(r.bottom-b.bottom+8);
    }
    n=n.parentNode;
  }
},true);

if(fine){
  document.addEventListener("wheel",function(e){
    var c=content(),strip=closest(e.target,".strip");
    /* 0.9.30: one wheel notch moves less, so a scroll is easier to stop where
       you want it. Settings > Performance > Scrolling can put it back. */
    var f=1;try{f=(Store.prefs().scrollSpeed==="normal")?1:0.45;}catch(x){f=0.45;}
    var dx=(e.deltaX||0)*f,dy=(e.deltaY||0)*f;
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
