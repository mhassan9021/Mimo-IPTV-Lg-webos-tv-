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
/* Curated reciter portraits from Wikimedia Commons. Only reciters whose Commons
   file names the same person are listed; everyone else keeps the initials
   avatar. Licences are credited at the bottom of the Reciters pane. */
var PHOTO_BASE="https://commons.wikimedia.org/wiki/Special:FilePath/";
var PHOTOS={
  51:{f:"Abdul_Basit_Abd_us-Samad_in_South_Africa_in_1966_04.jpg",l:"Public domain",n:"Abdul Basit"},
  118:{f:"Hussary.jpg",l:"Public domain",n:"Al-Husary"},
  112:{f:"Al-Minshawi_1954.jpg",l:"Public domain",n:"Al-Minshawi"},
  54:{f:"Abdul-Rahman_Al-Sudais_(Cropped,_2011).jpg",l:"GODL-India",n:"Al-Sudais"},
  31:{f:"Saud_Shuraim.png",l:"CC0",n:"Al-Shuraim"},
  102:{f:"Mahir_Al-Muaiqly.png",l:"CC0",n:"Al-Muaiqly"},
  30:{f:"Saad_al_Ghamdi.jpg",l:"CC BY-SA 4.0",n:"Al-Ghamdi"},
  74:{f:"Ali_al-Hudhayfi.jpg",l:"CC BY 3.0",n:"Al-Hudhaify"},
  5:{f:"Ahmad_bin_Ali_Al-Ajmi.png",l:"CC BY-SA 3.0",n:"Al-Ajmi"}
};
function qInitials(name){
  var w=String(name||"?").replace(/[^A-Za-z0-9\u0600-\u06FF ]/g," ").trim().split(/\s+/);
  var a=(w[0]||"?").charAt(0);
  if(/[\u0600-\u06FF]/.test(a))return a;            /* Arabic: one clean letter */
  var b=w.length>1?w[1].charAt(0):"";
  return (a+b).toUpperCase();
}
function photoUrl(r){var p=PHOTOS[r&&r.id];return p?(PHOTO_BASE+encodeURIComponent(p.f)+"?width=300"):"";}
function photoCredit(r){var p=PHOTOS[r&&r.id];return p?(p.n+" \u2014 "+p.l):"";}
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
/* Arabic-aware matching: tashkeel, tatweel and the common letter variants are
   folded so a plain keyboard finds a name written with diacritics. */
function normAr(s){
  s=String(s||"");
  s=s.replace(/[\u064B-\u0652\u0670\u0653-\u0655\u0640]/g,"");
  s=s.replace(/[\u0623\u0625\u0622\u0671]/g,"\u0627");
  s=s.replace(/\u0649/g,"\u064A");
  s=s.replace(/\u0629/g,"\u0647");
  s=s.replace(/[\u0624\u0626]/g,"\u0621");
  s=s.replace(/\s+/g," ");
  return s.replace(/^\s+|\s+$/g,"");
}
var QF={q:"",riwaya:"",focusId:null};
function riwayas(){
  var out=[],seen={},rs=Q.reciters||[];
  for(var i=0;i<rs.length;i++){
    var m=rs[i].moshaf||[];
    for(var j=0;j<m.length;j++){
      var n=String(m[j].name||"").replace(/^\s*\u0631\u0648\u0627\u064A\u0629\s*/,"").trim();
      if(n&&!seen[n]){seen[n]=1;out.push(n);}
    }
  }
  out.sort();return out;
}
/* Only the riwayas that many reciters actually have, so the row stays short. */
function commonRiwayas(limit){
  var counts={},rs=Q.reciters||[];
  for(var i=0;i<rs.length;i++){
    var m=rs[i].moshaf||[];
    for(var j=0;j<m.length;j++){
      var n=String(m[j].name||"").replace(/^\s*\u0631\u0648\u0627\u064A\u0629\s*/,"").trim();
      if(n)counts[n]=(counts[n]||0)+1;
    }
  }
  var arr=[];
  for(var k in counts)if(counts[k]>=3)arr.push([k,counts[k]]);
  arr.sort(function(a,b){return b[1]-a[1];});
  var out=[];
  for(var x=0;x<arr.length&&out.length<(limit||8);x++)out.push(arr[x][0]);
  return out;
}
function hasRiwaya(r,ri){
  if(!ri)return true;
  var m=r.moshaf||[];
  for(var j=0;j<m.length;j++){
    var n=String(m[j].name||"").replace(/^\s*\u0631\u0648\u0627\u064A\u0629\s*/,"").trim();
    if(n===ri)return true;
  }
  return false;
}
function reciterMatches(r){
  if(!hasRiwaya(r,QF.riwaya))return false;
  var q=normAr(QF.q);
  if(!q)return true;
  if(normAr(r.name).indexOf(q)>=0)return true;
  var m=r.moshaf||[];
  for(var j=0;j<m.length;j++)if(normAr(m[j].name).indexOf(q)>=0)return true;
  return false;
}
function renderReciters(pane){
  pane.textContent="";
  if(!Q.loaded&&!Q.err){msg(pane,"Loading the Quran lists...");return;}
  if(Q.err&&!(Q.reciters||[]).length){
    msg(pane,Q.err,["Try again",function(){Q.err="";Q.busy=false;Q.loaded=false;A().render();}]);
    return;
  }
  pane.appendChild(el("h2","","Reciters"));
  var box=el("div","qfind");
  var inp=document.createElement("input");
  inp.className="f qsearch";inp.type="text";inp.id="q_search";
  inp.setAttribute("placeholder","Search reciters by name");
  inp.value=QF.q;
  box.appendChild(inp);
  var chipRow=el("div","qchips");
  var chips=[["","All"]],rw=commonRiwayas(8);
  for(var i=0;i<rw.length;i++)chips.push([rw[i],rw[i]]);
  for(var c=0;c<chips.length;c++){
    (function(val,label){
      var b=el("button","btn f sm qchip"+(QF.riwaya===val?" primary":""),label);
      b.onclick=function(){QF.riwaya=val;paint();};
      chipRow.appendChild(b);
    })(chips[c][0],chips[c][1]);
  }
  box.appendChild(chipRow);
  pane.appendChild(box);
  var count=el("p","ssub qcount","");
  pane.appendChild(count);
  var g=el("div","qgrid");
  pane.appendChild(g);
  function paint(){
    g.textContent="";
    var rs=(Q.reciters||[]).slice().sort(A().byName||function(){return 0;}),shown=0;
    for(var i=0;i<rs.length;i++){
      (function(r){
        if(!reciterMatches(r))return;
        shown++;
        var b=el("button","qcard f"+(photoUrl(r)?" hasph":""),"");
        var pu=photoUrl(r);
        if(pu){
          var im=document.createElement("img");
          im.className="qph";im.loading="lazy";im.decoding="async";im.alt="";
          im.onerror=function(){im.style.display="none";if(b.firstChild&&b.firstChild.classList&&b.firstChild.classList.contains("qini"))b.firstChild.style.display="";};
          im.src=pu;b.appendChild(im);
          var ini=el("span","qini",qInitials(r.name));ini.style.display="none";b.appendChild(ini);
        }else{
          b.appendChild(el("span","qini",qInitials(r.name)));
        }
        b.appendChild(el("span","qnm",r.name));
        if(r.id!=null)b.setAttribute("data-rid",String(r.id));
        b.onclick=function(){Q.rec=r;Q.sub="surahs";A().render();};
        g.appendChild(b);
      })(rs[i]);
    }
    var total=(Q.reciters||[]).length;
    count.textContent=(shown===total?String(total):(shown+" / "+total))+" \u2014 "+(I18N.lang()==="ar"?"\u0642\u0627\u0631\u0626":"reciters");
    if(!shown)g.appendChild(el("div","empty","No reciter matches that name. Try fewer letters."));
    if(shown){
      var cr=[];(Q.reciters||[]).forEach(function(r){if(reciterMatches(r)&&photoUrl(r))cr.push(photoCredit(r));});
      if(cr.length)pane.appendChild(el("p","ssub qcred","Photos: Wikimedia Commons \u2014 "+cr.join("  \u00B7  ")));
    }
  }
  inp.oninput=function(){QF.q=inp.value;paint();};
  paint();
  /* 0.9.30: coming Back from a reciter's surah list puts the focus back on the
     card that was opened, scrolled into view, with the search and filter kept. */
  var fid=QF.focusId;QF.focusId=null;
  var fb=fid!=null?g.querySelector('[data-rid="'+fid+'"]'):null;
  if(fb&&!A().st.noFocus){focusCard(fb);return;}
  /* 0.9.166: the search field took the focus as the page opened, which put the
     on-screen keyboard up before he asked for it. The page opens on its first
     reciter instead, and the search field is only focused when he moves to it. */
  if(!A().st.noFocus){
    var q0=g.querySelector(".qcard")||pane.querySelector(".qgrid .qcard")||pane.querySelector(".f");
    if(q0)focusCard(q0);else inp.focus({preventScroll:true});
  }
}
function focusCard(b){
  try{b.focus({preventScroll:true});}catch(e){b.focus();}
  var c=document.getElementById("content");if(!c)return;
  var pr=b.getBoundingClientRect(),cr=c.getBoundingClientRect();
  if(pr.top<cr.top+150)c.scrollTop-=(cr.top+150-pr.top);
  else if(pr.bottom>cr.bottom-60)c.scrollTop+=(pr.bottom-(cr.bottom-60));
}
function backToReciters(){
  if(Q.rec&&Q.rec.id!=null)QF.focusId=String(Q.rec.id);
  Q.sub="reciters";Q.rec=null;A().render();
}
function renderSurahs(pane){
  var r=Q.rec;pane.textContent="";
  var head=el("div","qhead");
  var bk=el("button","btn f sm","\u2190 Back");
  bk.onclick=backToReciters;
  head.appendChild(bk);head.appendChild(el("h2","",r.name));
  pane.appendChild(head);
  var m=moshafOf(r);
  if(m)pane.appendChild(el("p","ssub",m.name||""));
  var items=surahItems(r);
  if(!items.length){msg(pane,"This reciter has no surah list on the server.",["Back",backToReciters]);return;}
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
  var items=radioItems().sort(A().byName||function(){return 0;});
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
  /* 0.9.85: the prayer screen opens from here, so the bar keeps seven items. */
  var pb=el("button","ritem f",I18N.t("Prayer times"));
  pb.onclick=function(){A().st.tab="prayer";A().st.view="rows";A().render();};
  rail.appendChild(pb);
  var secs=[["reciters","Reciters"],["radio","Quran radio"]];
  if(Q.sub==="surahs")secs=[["reciters","Reciters"],["radio","Quran radio"]];
  var railBtns=[];
  secs.forEach(function(x){
    var b=el("button","ritem f"+((Q.sub===x[0]||(Q.sub==="surahs"&&x[0]==="reciters"))?" on":""),x[1]);
    b._sec=x[0];
    /* 0.9.30: the pane changes only when this item is chosen (OK or click),
       never because the pointer or the arrow keys passed over it. */
    b.onclick=function(){Q.sub=x[0];Q.rec=null;A().render();};
    railBtns.push(b);rail.appendChild(b);
  });
  rail.appendChild(el("p","ssub","Reciters and radio streams from the mp3quran.net public API. Nothing here is recorded or re-hosted by Mimo."));
  w.appendChild(rail);w.appendChild(pane);c.appendChild(w);
  if(Q.sub==="radio")renderRadio(pane);
  else if(Q.sub==="surahs"&&Q.rec)renderSurahs(pane);
  else renderReciters(pane);
  if(Q.railFocus){
    for(var ri=0;ri<railBtns.length;ri++){if(railBtns[ri]._sec===Q.railFocus){railBtns[ri].focus({preventScroll:true});break;}}
    Q.railFocus="";
  }
  if(!Q.loaded&&!Q.err&&!Q.busy)load(function(){if(A().st.tab==="quran")A().render();});
}
/* Back inside the Quran section steps out one level before leaving the tab. */
document.addEventListener("keydown",function(e){
  if(!A().st||A().st.tab!=="quran")return;
  var k=e.keyCode;
  if(k===Nav.KEY.BACK||k===Nav.KEY.ESC||k===Nav.KEY.BKSP){
    if(Q.sub==="surahs"){e.stopPropagation();e.preventDefault();backToReciters();}
    else if(Q.sub==="radio"){Q.sub="reciters";e.stopPropagation();e.preventDefault();A().render();}
  }
},true);
window.Quran={page:quranPage,load:load};
})();
