/* Mimo IPTV - Quran section.
   Reciters with surah playback, and live Quran radio streams.
   Audio comes from the mp3quran.net public API (no key, no account).
   Every moshaf carries its own server and its own surah list, so we never
   assume a reciter has all 114: some recordings list fewer. */
(function(){
var REC_URL="https://mp3quran.net/api/v3/reciters?language=ar";
var RAD_URL="https://mp3quran.net/api/v3/radios?language=ar";
var CKEY="mimo_quran_v1", TTL=7*24*3600*1000;
function A(){return window.__app||{};}
function el(){var a=A();return a.el?a.el.apply(null,arguments):document.createElement("div");}
function play(){var a=A();if(a.play)a.play.apply(null,arguments);}
var Q={reciters:null,radios:null,err:"",busy:false,sub:"reciters",rec:null,loaded:false};

function readCache(){
  try{
    var raw=localStorage.getItem(CKEY);if(!raw)return null;
    var o=JSON.parse(raw);if(!o||!o.t||(Date.now()-o.t)>TTL)return null;
    if(!o.reciters||!o.reciters.length)return null;
    return o;
  }catch(e){return null;}
}
function writeCache(){
  try{localStorage.setItem(CKEY,JSON.stringify({t:Date.now(),reciters:Q.reciters,radios:Q.radios}));}catch(e){}
}
function load(cb){
  if(Q.loaded){cb();return;}
  var c=readCache();
  if(c){Q.reciters=c.reciters;Q.radios=c.radios||[];Q.loaded=true;cb();return;}
  if(Q.busy){Q.wait=cb;return;}
  Q.busy=true;Q.err="";
  var need=2,done=function(){if(--need>0)return;Q.busy=false;Q.loaded=!!(Q.reciters&&Q.reciters.length);writeCache();var w=Q.wait;Q.wait=null;(w||cb)();};
  var fail=function(m){Q.err=m||"Could not load the Quran lists.";done();};
  fetch(REC_URL).then(function(r){return r.json();}).then(function(j){Q.reciters=(j&&j.reciters)||[];done();}).catch(function(){fail();});
  fetch(RAD_URL).then(function(r){return r.json();}).then(function(j){Q.radios=(j&&j.radios)||[];done();}).catch(function(){done();});
}
function pad3(n){n=String(n);while(n.length<3)n="0"+n;return n;}
function surahName(n){
  var L=window.SURAHS||[];
  for(var i=0;i<L.length;i++)if(L[i][0]===n)return I18N.lang()==="ar"?L[i][1]:L[i][2];
  return String(n);
}
function moshafOf(r){
  var m=(r&&r.moshaf)||[];
  for(var i=0;i<m.length;i++)if(m[i].server)return m[i];
  return null;
}
function surahItems(r){
  var m=moshafOf(r);if(!m)return [];
  var list=(m.surah_list?String(m.surah_list).split(","):[]),out=[];
  for(var i=0;i<list.length;i++){
    var n=parseInt(list[i],10);if(!n)continue;
    out.push({id:"quran:"+r.id+":"+n,name:n+" \u00b7 "+surahName(n),url:m.server+pad3(n)+".mp3",type:"vod",quran:true});
  }
  return out;
}
function radioItems(){
  var out=[],rs=Q.radios||[];
  for(var i=0;i<rs.length;i++)if(rs[i].url)out.push({id:"qradio:"+rs[i].id,name:rs[i].name,url:rs[i].url,type:"live",quran:true});
  return out;
}
function grid(parent,items,cls){
  var g=el("div",cls||"qgrid");
  for(var i=0;i<items.length;i++)parent.appendChild(items[i]);
  return g;
}
function msg(pane,text,btn){
  var d=el("div","empty",text);pane.appendChild(d);
  if(btn){var b=el("button","btn f primary",btn[0]);b.onclick=btn[1];pane.appendChild(b);if(!A().st.noFocus)b.focus({preventScroll:true});}
}
function renderReciters(pane){
  pane.textContent="";
  if(!Q.loaded&&!Q.err){msg(pane,"Loading the Quran lists...");return;}
  if(Q.err&&!(Q.reciters||[]).length){
    msg(pane,Q.err,["Try again",function(){Q.err="";Q.busy=false;Q.loaded=false;A().render();}]);
    return;
  }
  pane.appendChild(el("h2","","Reciters"));
  pane.appendChild(el("p","ssub","Choose a reciter, then a surah. Audio comes from mp3quran.net."));
  var g=el("div","qgrid"),rs=Q.reciters||[];
  for(var i=0;i<rs.length;i++){
    (function(r){
      var b=el("button","qcard f",r.name);
      b.onclick=function(){Q.rec=r;Q.sub="surahs";A().render();};
      g.appendChild(b);
    })(rs[i]);
  }
  pane.appendChild(g);
  var f=pane.querySelector(".f");if(f&&!A().st.noFocus)f.focus({preventScroll:true});
}
function renderSurahs(pane){
  var r=Q.rec;pane.textContent="";
  var head=el("div","qhead");
  var bk=el("button","btn f sm","\u2190 Reciters");
  bk.onclick=function(){Q.sub="reciters";Q.rec=null;A().render();};
  head.appendChild(bk);head.appendChild(el("h2","",r.name));
  pane.appendChild(head);
  var m=moshafOf(r);
  if(m)pane.appendChild(el("p","ssub",m.name||""));
  var items=surahItems(r);
  if(!items.length){msg(pane,"This reciter has no surah list on the server.",["Back",function(){Q.sub="reciters";A().render();}]);return;}
  var list=[];
  for(var i=0;i<items.length;i++){
    (function(it,idx){
      var b=el("button","qsurah f",it.name);
      b.onclick=function(){play(items,idx);};
      list.push(b);
    })(items[i],i);
  }
  var g=el("div","qgrid qsurahs");
  for(var k=0;k<list.length;k++)g.appendChild(list[k]);
  pane.appendChild(g);
  var f=pane.querySelector(".f");if(f&&!A().st.noFocus)f.focus({preventScroll:true});
}
function renderRadio(pane){
  pane.textContent="";
  if(!Q.loaded&&!Q.err){msg(pane,"Loading the Quran lists...");return;}
  pane.appendChild(el("h2","","Quran radio"));
  pane.appendChild(el("p","ssub","Live recitation streams from mp3quran.net. Press OK to listen, Back to stop."));
  var items=radioItems();
  if(!items.length){msg(pane,"No radio streams came back from the server.",["Try again",function(){Q.loaded=false;Q.busy=false;A().render();}]);return;}
  var list=[];
  for(var i=0;i<items.length;i++){
    (function(idx){
      var b=el("button","qcard qradio f",items[idx].name);
      b.onclick=function(){play(items,idx);};
      list.push(b);
    })(i);
  }
  var g=el("div","qgrid qradios");
  for(var k=0;k<list.length;k++)g.appendChild(list[k]);
  pane.appendChild(g);
  var f=pane.querySelector(".f");if(f&&!A().st.noFocus)f.focus({preventScroll:true});
}
function quranPage(c){
  var w=el("div","settings quran"),rail=el("div","srail"),pane=el("div","spane");
  rail.appendChild(el("h2","","Quran"));
  var secs=[["reciters","Reciters"],["radio","Quran radio"]];
  if(Q.sub==="surahs")secs=[["reciters","Reciters"],["radio","Quran radio"]];
  secs.forEach(function(x){
    var b=el("button","ritem f"+((Q.sub===x[0]||(Q.sub==="surahs"&&x[0]==="reciters"))?" on":""),x[1]);
    b.onclick=function(){Q.sub=x[0];Q.rec=null;A().render();};
    b.onfocus=function(){if(Q.sub!==x[0]&&!(Q.sub==="surahs"&&x[0]==="reciters")){Q.sub=x[0];Q.rec=null;A().render();}};
    rail.appendChild(b);
  });
  rail.appendChild(el("p","ssub","Reciters and radio streams from the mp3quran.net public API. Nothing here is recorded or re-hosted by Mimo."));
  w.appendChild(rail);w.appendChild(pane);c.appendChild(w);
  if(Q.sub==="radio")renderRadio(pane);
  else if(Q.sub==="surahs"&&Q.rec)renderSurahs(pane);
  else renderReciters(pane);
  if(!Q.loaded&&!Q.err&&!Q.busy)load(function(){if(A().st.tab==="quran")A().render();});
}
/* Back inside the Quran section steps out one level before leaving the tab. */
document.addEventListener("keydown",function(e){
  if(!st||A().st.tab!=="quran")return;
  var k=e.keyCode;
  if(k===Nav.KEY.BACK||k===Nav.KEY.ESC||k===Nav.KEY.BKSP){
    if(Q.sub==="surahs"){Q.sub="reciters";Q.rec=null;e.stopPropagation();e.preventDefault();A().render();}
    else if(Q.sub==="radio"){Q.sub="reciters";e.stopPropagation();e.preventDefault();A().render();}
  }
},true);
window.Quran={page:quranPage,load:load};
})();
