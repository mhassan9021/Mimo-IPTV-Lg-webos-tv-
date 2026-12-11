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
var Q={reciters:null,radios:null,err:"",busy:false,sub:"",rec:null,loaded:false,readSurah:0,open:0};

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

/* ---------- 0.9.168: surahs are the page, and a surah opens to read ---------- */
var QTEXT=null;
function qtext(){
  if(QTEXT)return QTEXT;
  var raw=(window.QURAN_TEXT_RAW||"").split("\n"),by={},i,parts;
  for(i=0;i<raw.length;i++){
    var l=raw[i];if(!l||l.charAt(0)==="#")continue;
    parts=l.split("|");if(parts.length<3)continue;
    var n=+parts[0];if(!by[n])by[n]=[];
    by[n].push(parts[2]);
  }
  QTEXT=by;return by;
}
function qPos(){try{return JSON.parse(localStorage.getItem("mimo_quran_pos")||"{}")||{};}catch(e){return {};}}
function qSavePos(n,v){try{var o=qPos();o[n]=v;localStorage.setItem("mimo_quran_pos",JSON.stringify(o));}catch(e){}}
function qSurahMeta(n){
  var m=(window.SURAH_META||[])[n-1]||[0,"M"];
  var s=(window.SURAHS||[])[n-1]||[n,"",""];
  return {n:n,ar:s[1],en:s[2],verses:m[0],where:(m[1]==="D"?"Madani":"Makki")};
}
function vnSvg(n){
  var d='<svg viewBox="0 0 40 40"><g fill="none" stroke="#e8c872" stroke-width="1.6"><path d="M20 2 L30 8 L38 20 L30 32 L20 38 L10 32 L2 20 L10 8 Z"/></g><text x="20" y="26" text-anchor="middle" font-size="15" fill="#e8c872">'+n+'</text></svg>';
  var w=document.createElement("span");w.className="vn";w.innerHTML=d;return w;
}
function renderHome(pane){
  var w=el("div","qwrap");pane.appendChild(w);
  var head=el("div","qhead2"),left=el("div","");
  left.appendChild(el("div","qeye","QURAN"));
  left.appendChild(el("div","qtitle","القرآن الكريم"));
  left.appendChild(el("div","qsub2","114 surahs. Open one to read, and pick up where you stopped."));
  head.appendChild(left);
  var ctl=el("div","qctrls");
  var inp=document.createElement("input");inp.className="qsearch";inp.placeholder="Search a surah";inp.setAttribute("autocomplete","off");
  ctl.appendChild(inp);
  var rec=el("button","qrec f",(Q.rec&&Q.rec.name)||"Choose a reciter");
  rec.onclick=function(){A().st.tab="quran";Q.sub="reciters";A().render();};
  ctl.appendChild(rec);
  head.appendChild(ctl);w.appendChild(head);
  var pos=qPos(),last=0,lastV=0;
  for(var k in pos){if(pos.hasOwnProperty(k)&&pos[k]&&pos[k].t>lastV){lastV=pos[k].t;last=+k;}}
  if(last){
    var m=qSurahMeta(last),v=(pos[last]&&pos[last].v)||1;
    var c=el("button","qcont f","");
    c.appendChild(el("div","","\u25B6"));
    var ct=el("div","");ct.appendChild(el("b","","Continue \u00B7 "+m.ar+" \u00B7 verse "+v));
    ct.appendChild(el("small","",(Q.rec&&Q.rec.name)||""));
    c.appendChild(ct);
    c.onclick=function(){openSurah(last);};
    w.appendChild(c);
  }
  var g=el("div","qgrid2");w.appendChild(g);
  var cards=[];
  for(var n=1;n<=114;n++){
    (function(n){
      var m=qSurahMeta(n),b=el("button","qsc f","");
      b.appendChild(el("div","t","")).appendChild(el("b","",m.ar));
      b.querySelector(".t").appendChild(el("i","",m.en+" \u00B7 "+m.verses+" verses \u00B7 "+m.where));
      b.appendChild(el("div","num",String(n)));
      b.onclick=function(){openSurah(n);};
      b._s=n;cards.push(b);g.appendChild(b);
    })(n);
  }
  inp.oninput=function(){
    var q=inp.value.trim().toLowerCase();
    cards.forEach(function(c){var m=qSurahMeta(c._s);
      var hit=!q||m.ar.indexOf(q)>=0||m.en.toLowerCase().indexOf(q)>=0||String(m.n)===q;
      c.style.display=hit?"":"none";});
  };
  if(!A().st.noFocus)cards[0].focus({preventScroll:true});
}
function openSurah(n){
  Q.readSurah=n;A().render();
}

/* ---------- 0.9.169: the section is the book ---------- */
function renderBook(c){
  var w=el("div","qbookwrap"),bk=el("button","qbook f","");
  bk.appendChild(el("div","qbk-eye","QURAN"));
  bk.appendChild(el("div","qbk-title","القرآن الكريم"));
  bk.appendChild(el("div","qbk-rule",""));
  bk.appendChild(el("div","qbk-line","114 surahs \u00b7 press OK to open"));
  bk.onclick=function(){Q.open=1;A().render();};
  w.appendChild(bk);c.appendChild(w);
  if(!A().st.noFocus)bk.focus({preventScroll:true});
}
function savedRec(){
  try{var id=localStorage.getItem("mimo_quran_rec");if(!id)return null;
    var rs=Q.reciters||[];for(var i=0;i<rs.length;i++)if(String(rs[i].id)===String(id))return rs[i];}catch(e){}
  return null;
}
function openRecMenu(cb){
  var w=el("div","qrecwrap");
  var box=el("div","qrecbox");
  box.appendChild(el("h3","","Reciter"));
  (Q.reciters||[]).forEach(function(r){
    var b=el("button","qrecrow f"+(Q.rec&&Q.rec.id===r.id?" on":""),r.name||"");
    b.onclick=function(){w.parentNode.removeChild(w);cb(r);};
    box.appendChild(b);
  });
  w.appendChild(box);document.body.appendChild(w);
  var f=box.querySelector(".f");if(f)f.focus({preventScroll:true});
}
function renderRead(pane,n){
  /* the text is a 750 KB bundle: it is fetched the first time a surah is opened,
     never at app start */
  if(!window.QURAN_TEXT_RAW){
    var w0=el("div","qwrap");w0.appendChild(el("div","qsub2","Opening the surah..."));
    pane.appendChild(w0);
    if(window.ensureScript)window.ensureScript("js/quran-text.js",function(){A().render();});
    return;
  }
  var m=qSurahMeta(n),w=el("div","qwrap");pane.appendChild(w);
  var head=el("div","qhead2"),left=el("div","");
  left.appendChild(el("div","qtitle","سورة "+m.ar));
  left.appendChild(el("div","qsub2",m.en+" \u00B7 "+m.verses+" verses \u00B7 "+m.where));
  head.appendChild(left);
  var ctl=el("div","qctrls");
  var rb=el("button","qrec f",(Q.rec&&Q.rec.name)||"Choose a reciter");
  rb.onclick=function(){openRecMenu(function(r){Q.rec=r;try{localStorage.setItem("mimo_quran_rec",String(r.id));}catch(e){}A().render();});};
  ctl.appendChild(rb);
  var pl=el("button","qrec f",(A().player&&A().player.audio)?"\u23F9  Stop":"\u25B6  Play surah");
  pl.onclick=function(){
    if(A().player&&A().player.audio){A().closePlayer();return;}
    if(!Q.rec){openRecMenu(function(r){Q.rec=r;try{localStorage.setItem("mimo_quran_rec",String(r.id));}catch(e){}A().render();});return;}
    var items=surahItems(Q.rec),ix=-1,i;
    for(i=0;i<items.length;i++)if(items[i].url&&items[i].url.indexOf(pad3(n)+".mp3")>=0){ix=i;break;}
    if(ix<0){A().osd&&A().osd("This reciter has no audio for this surah.",true);return;}
    play(items,ix);
  };
  ctl.appendChild(pl);
  var bk=el("button","qrec f","\u2190 All surahs");
  bk.onclick=function(){Q.readSurah=0;A().render();};
  ctl.appendChild(bk);head.appendChild(ctl);w.appendChild(head);
  var mid=el("div","qmid");w.appendChild(mid);
  var box=el("div","qread");mid.appendChild(box);
  var tx=el("div","qtext");box.appendChild(tx);
  var vs=qtext()[n]||[];
  for(var i=0;i<vs.length;i++){tx.appendChild(document.createTextNode(vs[i]+" "));tx.appendChild(vnSvg(i+1));tx.appendChild(document.createTextNode(" "));}
  /* 0.9.169: a short surah ends where its text ends instead of leaving half the screen as empty box;
     a long one keeps the fixed box and scrolls inside it */
  setTimeout(function(){
    try{
      var avail=mid.clientHeight-40;
      var need=tx.offsetHeight+62;
      var h=Math.min(Math.max(need,200),Math.max(avail,200));
      box.style.flex="0 0 auto";box.style.height=Math.round(h)+"px";
    }catch(e){}
  },0);
  var cr=el("div","qcred","Quran text: Tanzil Project \u00B7 tanzil.net \u00B7 bundled offline, unmodified");
  mid.appendChild(cr);
  var pos=qPos()[n];
  if(pos&&pos.v>1){
    var marks=tx.querySelectorAll(".vn");
    if(marks[pos.v-1]){try{box.scrollTop=marks[pos.v-1].offsetTop-140;}catch(e){}}
  }
  var saveT=0;
  box.addEventListener("scroll",function(){
    clearTimeout(saveT);
    saveT=setTimeout(function(){
      var marks=tx.querySelectorAll(".vn"),best=1;
      for(var i=0;i<marks.length;i++){if(marks[i].offsetTop-box.scrollTop<200)best=i+1;else break;}
      qSavePos(n,{v:best,t:Date.now()});
    },400);
  });
  if(!A().st.noFocus){box.setAttribute("tabindex","0");box.focus({preventScroll:true});}
}
function quranPage(c){
  /* 0.9.168: the surah page and the reading page fill the screen on their own;
     the rail stays only for the reciter list and the radio list */
  if(Q.sub!=="radio"&&Q.sub!=="reciters"){
    if(!Q.rec)Q.rec=savedRec();
    if(!Q.open)renderBook(c);
    else if(Q.readSurah)renderRead(c,Q.readSurah);else renderHome(c);
    if(!Q.loaded&&!Q.err&&!Q.busy)load(function(){if(A().st.tab==="quran")A().render();});
    return;
  }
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
  else if(Q.readSurah)renderRead(pane,Q.readSurah);
  else renderHome(pane);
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
    if(Q.readSurah){e.stopPropagation();e.preventDefault();Q.readSurah=0;A().render();}
    else if(Q.open){e.stopPropagation();e.preventDefault();Q.open=0;A().render();}
    else if(Q.sub==="surahs"){e.stopPropagation();e.preventDefault();backToReciters();}
    else if(Q.sub==="radio"){Q.sub="reciters";e.stopPropagation();e.preventDefault();A().render();}
  }
},true);
window.Quran={page:quranPage,load:load};
})();
