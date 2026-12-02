/* Mimo IPTV - Matches section.
   Fixtures, live scores and results from ESPN's public soccer scoreboard
   (free, no key, no account: one request per day, all competitions in one
   answer). Kick-off times are converted to Cairo time on the TV, so the list
   reads the same whatever timezone the device is set to.
   Everything is cached on the TV for a few minutes; nothing is sent anywhere
   except the day number to ESPN. */
(function(){
function A(){return window.__app||{};}
function el(t,c,x){var a=A();return a.el?a.el(t,c,x):document.createElement("div");}
function $(id){return document.getElementById(id);}
function pad2(n){return (n<10?"0":"")+n;}
var API="https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?dates=";
var PKEY="mimo_matches_v1", CKEY="mimo_matches_cache_v1";
var PER=6;
var TTL_NOW=10*60*1000, TTL_PAST=6*60*60*1000;

/* Leagues we name ourselves (ESPN league id, English, Arabic). A competition
   that is not in this list still shows under "All competitions", named from
   ESPN's own season slug, so nothing is invented. */
var LEAGUES=[
["700","English Premier League","الدوري الإنجليزي الممتاز"],
["3914","English Championship","دوري البطولة الإنجليزي"],
["740","Spanish LaLiga","الدوري الإسباني"],
["730","Italian Serie A","الدوري الإيطالي"],
["720","German Bundesliga","الدوري الألماني"],
["710","French Ligue 1","الدوري الفرنسي"],
["725","Dutch Eredivisie","الدوري الهولندي"],
["715","Portuguese Primeira Liga","الدوري البرتغالي"],
["3946","Turkish Super Lig","الدوري التركي"],
["735","Scottish Premiership","الدوري الاسكتلندي"],
["3901","Belgian Pro League","الدوري البلجيكي"],
["3955","Greek Super League","الدوري اليوناني"],
["3939","Russian Premier League","الدوري الروسي"],
["21231","Saudi Pro League","الدوري السعودي"],
["2391","CAF Champions League","دوري أبطال أفريقيا"],
["18000","CAF Confederation Cup","كأس الكونفدرالية الأفريقية"],
["775","UEFA Champions League","دوري أبطال أوروبا"],
["776","UEFA Europa League","الدوري الأوروبي"],
["20296","UEFA Conference League","دوري المؤتمر الأوروبي"],
["770","MLS","الدوري الأمريكي"],
["760","Liga MX","الدوري المكسيكي"],
["630","Brazilian Serie A","الدوري البرازيلي"],
["745","Argentine Liga","الدوري الأرجنتيني"],
["8316","Indian Super League","الدوري الهندي"],
["750","J.League","الدوري الياباني"],
["3906","A-League","الدوري الأسترالي"],
["606","FIFA World Cup","كأس العالم"],
["5501","FIFA Club World Cup","كأس العالم للأندية"]
];
var TOP=["700","740","730","720","710","775","776","2391","18000","21231","725","715","3946","3914"];

/* 0.9.103: four stadium looks behind the Matches header. Drawn in the app as
   one SVG over a CSS gradient: no photos, no downloads, nothing added to the
   install. The shape is translucent white so each look is its own sky. */
var ART_DAY='<svg viewBox="0 0 1920 192" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+
'<circle cx="1520" cy="44" r="26" fill="rgba(255,255,255,0.50)"/>'+
'<rect x="0" y="52" width="1920" height="8" fill="rgba(255,255,255,0.34)"/>'+
'<rect x="0" y="60" width="1920" height="92" fill="rgba(255,255,255,0.15)"/>'+
'<rect x="0" y="106" width="1920" height="5" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="120" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="420" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="720" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="1020" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="1320" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="1620" y="60" width="7" height="92" fill="rgba(255,255,255,0.10)"/>'+
'<rect x="0" y="152" width="1920" height="40" fill="rgba(255,255,255,0.22)"/>'+
'<rect x="0" y="169" width="1920" height="4" fill="rgba(255,255,255,0.40)"/>'+
'<circle cx="960" cy="192" r="40" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="3"/>'+
'</svg>';
var ART_NIGHT='<svg viewBox="0 0 1920 192" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+
'<path d="M253 24 120 192h266z" fill="rgba(255,255,255,0.09)"/>'+
'<path d="M1667 24 1534 192h266z" fill="rgba(255,255,255,0.09)"/>'+
'<rect x="0" y="56" width="1920" height="8" fill="rgba(255,255,255,0.26)"/>'+
'<rect x="0" y="64" width="1920" height="88" fill="rgba(255,255,255,0.12)"/>'+
'<rect x="0" y="108" width="1920" height="4" fill="rgba(255,255,255,0.08)"/>'+
'<rect x="250" y="18" width="7" height="134" fill="rgba(255,255,255,0.38)"/>'+
'<rect x="1664" y="18" width="7" height="134" fill="rgba(255,255,255,0.38)"/>'+
'<rect x="212" y="8" width="84" height="16" rx="3" fill="rgba(255,255,255,0.80)"/>'+
'<rect x="1626" y="8" width="84" height="16" rx="3" fill="rgba(255,255,255,0.80)"/>'+
'<rect x="0" y="152" width="1920" height="40" fill="rgba(255,255,255,0.16)"/>'+
'<rect x="0" y="169" width="1920" height="4" fill="rgba(255,255,255,0.34)"/>'+
'<circle cx="960" cy="192" r="40" fill="none" stroke="rgba(255,255,255,0.30)" stroke-width="3"/>'+
'</svg>';
var ART_DUSK='<svg viewBox="0 0 1920 192" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+
'<circle cx="960" cy="132" r="52" fill="rgba(255,255,255,0.42)"/>'+
'<path d="M0 192v-34q240 -34 480 -8q240 26 480 -6q240 -32 480 6q240 38 480 -12v54z" fill="rgba(255,255,255,0.16)"/>'+
'<path d="M300 150q5 -46 3 -70h7q2 26 -3 70z" fill="rgba(255,255,255,0.32)"/>'+
'<path d="M303 82q-38 -20 -66 -10q34 -32 68 -8z" fill="rgba(255,255,255,0.28)"/>'+
'<path d="M303 82q38 -20 66 -10q-34 -32 -68 -8z" fill="rgba(255,255,255,0.28)"/>'+
'<path d="M303 82q-10 -32 0 -42q10 10 0 42z" fill="rgba(255,255,255,0.28)"/>'+
'<path d="M1600 150q5 -46 3 -70h7q2 26 -3 70z" fill="rgba(255,255,255,0.28)"/>'+
'<path d="M1603 82q-38 -20 -66 -10q34 -32 68 -8z" fill="rgba(255,255,255,0.24)"/>'+
'<path d="M1603 82q38 -20 66 -10q-34 -32 -68 -8z" fill="rgba(255,255,255,0.24)"/>'+
'<rect x="0" y="158" width="1920" height="34" fill="rgba(255,255,255,0.16)"/>'+
'<rect x="0" y="173" width="1920" height="4" fill="rgba(255,255,255,0.32)"/>'+
'</svg>';
var ART_ARENA='<svg viewBox="0 0 1920 192" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">'+
'<ellipse cx="960" cy="196" rx="1010" ry="112" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="34"/>'+
'<ellipse cx="960" cy="196" rx="900" ry="90" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="22"/>'+
'<circle cx="330" cy="118" r="8" fill="rgba(255,255,255,0.60)"/>'+
'<circle cx="620" cy="98" r="8" fill="rgba(255,255,255,0.60)"/>'+
'<circle cx="960" cy="90" r="8" fill="rgba(255,255,255,0.60)"/>'+
'<circle cx="1300" cy="98" r="8" fill="rgba(255,255,255,0.60)"/>'+
'<circle cx="1590" cy="118" r="8" fill="rgba(255,255,255,0.60)"/>'+
'<rect x="0" y="158" width="1920" height="34" fill="rgba(255,255,255,0.18)"/>'+
'<rect x="0" y="173" width="1920" height="4" fill="rgba(255,255,255,0.36)"/>'+
'<circle cx="960" cy="192" r="38" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="3"/>'+
'</svg>';
var STAD=[
 {k:"day",label:"Daylight",art:ART_DAY},
 {k:"night",label:"Floodlit night",art:ART_NIGHT},
 {k:"dusk",label:"Desert dusk",art:ART_DUSK},
 {k:"arena",label:"Arena evening",art:ART_ARENA}
];
/* "auto" follows this device's clock: daylight 6 to 18, floodlit after. */
function stadiumPref(){var k="auto";try{k=prefs().stadium||"auto";}catch(e){}return k;}
function stadiumKey(){
  var k=stadiumPref();
  if(k==="auto"){var h=new Date().getHours();return (h>=6&&h<18)?"day":"night";}
  for(var i=0;i<STAD.length;i++)if(STAD[i].k===k)return k;
  return "night";
}
function stadiumArt(k){
  for(var i=0;i<STAD.length;i++)if(STAD[i].k===k)return STAD[i].art;
  return STAD[1].art;
}
function stadiumDialog(){
  M.dlg=true;M.retFocus=document.activeElement;
  dialog("compact",function(d){
    var f=el("div","dform");
    f.appendChild(el("h2","","Stadium look"));
    f.appendChild(el("p","note","The backdrop behind the Matches header. Automatic follows the clock on this device: daylight from 6:00 to 18:00, floodlit after that."));
    var key=stadiumKey();
    var prev=el("div","stprev mtst-"+key);
    var stage=el("div","mtstage");stage.innerHTML=stadiumArt(key);prev.appendChild(stage);
    f.appendChild(prev);
    var row=el("div","strow");
    row.appendChild(fbtn("stsw stsw-auto"+(stadiumPref()==="auto"?" on":""),"Automatic","",function(){pick("auto");}));
    STAD.forEach(function(o){
      var b=fbtn("stsw"+(stadiumPref()===o.k?" on":""),"",o.k,function(){pick(o.k);});
      var a2=el("div","stswart mtst-"+o.k);a2.innerHTML=o.art;b.appendChild(a2);
      b.appendChild(el("span","stswlab",I18N.t(o.label)));
      row.appendChild(b);
    });
    f.appendChild(row);
    f.appendChild(fbtn("btn","Close","",function(){
      closeMine();
      if(A().st&&A().st.tab==="matches")A().render();
    }));
    d.appendChild(f);
    function pick(k){
      setPref("stadium",k);
      var kk=stadiumKey();
      prev.className="stprev mtst-"+kk;
      stage.innerHTML=stadiumArt(kk);
      var all=d.querySelectorAll(".stsw");
      for(var i=0;i<all.length;i++)all[i].classList.remove("on");
      var want=(k==="auto")?"stsw-auto":"stsw-"+k;
      var on=d.querySelector("."+want);if(on)on.classList.add("on");
      note(I18N.t("Stadium look saved"));
    }
  });
}

var M={loaded:false,busy:false,err:"",win:"today",comp:"top",page:0,dayOff:0,
       ev:[],updated:0,focusKey:"",dlg:false,retFocus:null};

/* ---------- saved choices and followed teams (this TV only) ---------- */
function prefs(){try{var o=JSON.parse(localStorage.getItem(PKEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function setPref(k,v){var o=prefs();o[k]=v;try{localStorage.setItem(PKEY,JSON.stringify(o));}catch(e){}}
function teams(){var o=prefs();return (o.teams||[]).filter(function(t){return t&&t.id;});}
function isFollowed(id){var a=teams();for(var i=0;i<a.length;i++)if(a[i].id===id)return true;return false;}
function toggleTeam(t){
  var a=teams(),out=[],had=false;
  for(var i=0;i<a.length;i++){if(a[i].id===t.id){had=true;}else{out.push(a[i]);}}
  if(!had)out.push({id:t.id,n:t.n,l:t.l||""});
  setPref("teams",out);
  return !had;
}

/* ---------- day cache ---------- */
function cacheAll(){try{var o=JSON.parse(localStorage.getItem(CKEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function cacheGet(k){var o=cacheAll()[k];return o&&o.ev?o:null;}
function cachePut(k,ev){
  var all=cacheAll();all[k]={t:Date.now(),ev:ev};
  var keys=[];for(var d in all)if(all.hasOwnProperty(d))keys.push(d);
  keys.sort();
  while(keys.length>12)delete all[keys.shift()];
  try{localStorage.setItem(CKEY,JSON.stringify(all));}catch(e){}
}
function cacheClear(){try{localStorage.removeItem(CKEY);}catch(e){}}

/* ---------- Cairo time ----------
   Egypt runs UTC+2, and UTC+3 from 00:00 on the last Friday of April until
   24:00 on the last Thursday of October (the rule in force since 2023).
   The conversion is done here rather than trusting the device clock, so the
   list reads in Cairo time even if the TV is set to another timezone. */
function lastDow(y,m,dow){
  var d=new Date(Date.UTC(y,m+1,0));
  while(d.getUTCDay()!==dow)d=new Date(d.getTime()-86400000);
  return d.getUTCDate();
}
function egyOffset(t){
  var y=new Date(t).getUTCFullYear();
  var start=Date.UTC(y,3,lastDow(y,3,5),0,0)-2*3600000;      /* 00:00 local +2 */
  var end=Date.UTC(y,9,lastDow(y,9,4)+1,0,0)-3*3600000;      /* 24:00 local +3 */
  return (t>=start&&t<end)?3:2;
}
function cairoOf(t){
  if(typeof t==="string")t=Date.parse(t);
  var d=new Date(t+egyOffset(t)*3600000);
  return {y:d.getUTCFullYear(),mo:d.getUTCMonth(),da:d.getUTCDate(),wd:d.getUTCDay(),h:d.getUTCHours(),mi:d.getUTCMinutes()};
}
function hm(t){var c=cairoOf(t);return I18N.fmtHM(c.h,c.mi);}
function todayTok(){var c=cairoOf(Date.now());return Date.UTC(c.y,c.mo,c.da);}
function dkey(tok){var d=new Date(tok);return d.getUTCFullYear()+pad2(d.getUTCMonth()+1)+pad2(d.getUTCDate());}
function dayLabel(tok){var d=new Date(tok),D=I18N.days(),MO=I18N.months();return D[d.getUTCDay()]+" "+d.getUTCDate()+" "+MO[d.getUTCMonth()];}
function evTok(e){var c=cairoOf(e.d);return Date.UTC(c.y,c.mo,c.da);}

/* ---------- windows ---------- */
function toksFor(w){
  var t0=todayTok(),a=[],i;
  if(w==="tomorrow")a=[t0+86400000];
  else if(w==="next7"){for(i=0;i<7;i++)a.push(t0+i*86400000);}
  else if(w==="results"){for(i=-4;i<=0;i++)a.push(t0+i*86400000);}
  else if(w==="day")a=[t0+M.dayOff*86400000];
  else a=[t0];
  return a;
}

/* ---------- data ---------- */
function compact(e){
  var c=(e.competitions&&e.competitions[0])||{},cs=c.competitors||[],h=null,a=null,i;
  for(i=0;i<cs.length;i++){
    var x=cs[i],t=x.team||{};
    var o={id:String(t.id||""),n:t.displayName||t.shortDisplayName||t.name||"?",l:t.logo||"",
           sc:(x.score==null?"":String(x.score)),w:!!x.winner};
    if(x.homeAway==="home")h=o;else if(!a)a=o;
  }
  var stt=(c.status&&c.status.type)||{};
  var lid="",m=/l:(\d+)/.exec(String(e.uid||""));
  if(m)lid=m[1];
  return {id:String(e.id||""),d:e.date||"",lg:lid,sl:(e.season&&e.season.slug)||"",
          h:h||{id:"",n:"?",l:"",sc:""},a:a||{id:"",n:"?",l:"",sc:""},
          s:stt.state||"pre",sd:stt.shortDetail||stt.detail||"",dc:(c.status&&c.status.displayClock)||"",
          v:(c.venue&&c.venue.fullName)||""};
}
function fetchDay(tok,cb){
  var k=dkey(tok),c=cacheGet(k),now=Date.now(),ttl=(tok<todayTok()?TTL_PAST:TTL_NOW);
  if(c&&(now-c.t)<ttl){cb(null,c.ev);return;}
  var done=false,fin=function(err,ev){if(done)return;done=true;cb(err,ev);};
  var to=setTimeout(function(){fin("timeout",c?c.ev:[]);},15000);
  try{
    fetch(API+k).then(function(r){return r.json();}).then(function(j){
      clearTimeout(to);
      var ev=((j&&j.events)||[]).map(compact);
      if(ev.length||!c)cachePut(k,ev);
      fin(null,ev.length?ev:(c?c.ev:[]));
    }).catch(function(){clearTimeout(to);fin("err",c?c.ev:[]);});
  }catch(e){clearTimeout(to);fin("err",c?c.ev:[]);}
}
function load(cb){
  if(M.busy){M.wait=cb;return;}
  M.busy=true;M.err="";
  var toks=toksFor(M.win),out=[],need=toks.length,errs=0;
  toks.forEach(function(tok){
    fetchDay(tok,function(err,ev){
      if(err)errs++;
      out=out.concat(ev||[]);
      if(--need>0)return;
      var seen={},uniq=[];
      for(var i=0;i<out.length;i++){if(!seen[out[i].id]){seen[out[i].id]=1;uniq.push(out[i]);}}
      M.ev=uniq;M.loaded=true;M.busy=false;M.updated=Date.now();
      M.err=(errs===toks.length&&!uniq.length)?"Could not load the fixtures. Check the TV's internet, then press Refresh.":"";
      var w=M.wait;M.wait=null;(w||cb||function(){})();
    });
  });
}
function leagueName(e){
  for(var i=0;i<LEAGUES.length;i++)if(LEAGUES[i][0]===e.lg)
    return I18N.lang()==="ar"&&LEAGUES[i][2]?LEAGUES[i][2]:LEAGUES[i][1];
  var s=String(e.sl||"").replace(/^\d{4}(-\d{2,4})?-/,"").replace(/-/g," ").replace(/^\s+|\s+$/g,"");
  if(!s||s==="regular season"||s==="final stage"||s==="round of 32")return "";
  return s.replace(/\b[a-z]/g,function(ch){return ch.toUpperCase();});
}
function filtered(){
  var list=M.ev.slice(),i;
  if(M.win==="results")list=list.filter(function(e){return e.s==="post";});
  var c=M.comp;
  if(c==="top")list=list.filter(function(e){return TOP.indexOf(e.lg)>=0;});
  else if(c==="myteams"){
    var ids={},tt=teams();
    for(i=0;i<tt.length;i++)ids[tt[i].id]=1;
    list=list.filter(function(e){return ids[e.h.id]||ids[e.a.id];});
  }else if(c&&c!=="all")list=list.filter(function(e){return e.lg===c;});
  list.sort(function(x,y){
    var dx=Date.parse(x.d),dy=Date.parse(y.d);
    if(dx===dy)return String(x.id)<String(y.id)?-1:1;
    return M.win==="results"?(dy-dx):(dx-dy);
  });
  return list;
}
function chipLeagues(){
  var seen={},out=[],i;
  for(i=0;i<M.ev.length;i++){
    var e=M.ev[i];
    if(M.win==="results"&&e.s!=="post")continue;
    if(!e.lg)continue;
    var nm=leagueName(e);
    if(!nm)continue;
    if(!seen[e.lg]){seen[e.lg]=0;out.push(e.lg);}
    seen[e.lg]++;
  }
  out.sort(function(a,b){return seen[b]-seen[a];});
  return out.slice(0,10);
}

/* ---------- small builders ---------- */
function fbtn(cls,label,key,fn){
  var b=el("button",cls,label);
  b.className=(cls.indexOf("f")<0?cls+" f":cls);
  b._k=key;
  b.onclick=fn;
  return b;
}
function dialog(cls,build){
  var d=$("dialog");
  if(!d)return;
  d.textContent="";d.className=cls||"";build(d);d.classList.remove("hidden");
  var f=Nav.focusables()[0];if(f)f.focus({preventScroll:true});
}
function closeMine(){
  M.dlg=false;
  A().closeDialog();
  var r=M.retFocus;M.retFocus=null;
  if(r&&document.body.contains(r)){try{r.focus({preventScroll:true});}catch(e){}}
}
function note(msg){var st=$("status");if(st)st.textContent=msg;}
function statusText(e){
  if(e.s==="in")return I18N.t("Live")+(e.dc?"  "+e.dc:"");
  if(e.s==="post")return I18N.t("Finished")+(e.sd&&e.sd!=="FT"?"  ("+e.sd+")":"");
  return I18N.t("Not started");
}
function scoreText(e){
  if(e.s==="pre")return "";
  var a=e.h.sc===""?"0":e.h.sc,b=e.a.sc===""?"0":e.a.sc;
  return a+" - "+b;
}

/* ---------- the page ---------- */
function paintList(w){
  var box=el("div","mtlist");
  var rows=filtered();
  var pages=Math.max(1,Math.ceil(rows.length/PER));
  if(M.page>pages-1)M.page=pages-1;
  if(M.page<0)M.page=0;
  if(!M.loaded&&!M.err){
    box.appendChild(el("div","mtmsg","Loading the fixtures..."));
  }else if(M.err){
    box.appendChild(el("div","mtmsg",M.err));
    box.appendChild(fbtn("btn","Try again","a:retry",function(){M.err="";M.loaded=false;cacheClear();A().render();}));
  }else if(!rows.length){
    box.appendChild(el("div","mtmsg",M.comp==="myteams"?"No matches for the teams you follow in this range.":"No matches in this range."));
  }else{
    var from=M.page*PER,to=Math.min(rows.length,from+PER);
    for(var i=from;i<to;i++){
      (function(e){
        var b=el("button","mtrow f");
        if(e.s==="in")b.className+=" live";
        if(isFollowed(e.h.id)||isFollowed(e.a.id))b.className+=" fav";
        b._k="e:"+e.id;
        var hs=el("div","mth");
        var hl=el("span","mtlogo");
        if(e.h.l)hl.style.backgroundImage='url("'+e.h.l.replace(/["\\\n\r]/g,"")+'")';
        var hn=el("span","mtname",e.h.n);hn.setAttribute("dir","auto");
        hs.appendChild(hl);hs.appendChild(hn);
        var mid=el("div","mtmid");
        var t1=el("div","mttime",e.s==="pre"?hm(e.d):scoreText(e));
        t1.setAttribute("dir","ltr");
        var t2=el("div","mtlg",leagueName(e)||I18N.t("Football"));t2.setAttribute("dir","auto");
        var t3=el("div","mtdt",dayLabel(evTok(e))+(e.s==="in"?"  \u00B7  "+I18N.t("Live"):e.s==="post"?"  \u00B7  "+I18N.t("Finished"):""));
        mid.appendChild(t1);mid.appendChild(t2);mid.appendChild(t3);
        var as=el("div","mta");
        var an=el("span","mtname",e.a.n);an.setAttribute("dir","auto");
        var al=el("span","mtlogo");
        if(e.a.l)al.style.backgroundImage='url("'+e.a.l.replace(/["\\\n\r]/g,"")+'")';
        as.appendChild(an);as.appendChild(al);
        b.appendChild(hs);b.appendChild(mid);b.appendChild(as);
        b.onclick=function(){matchDialog(e,b);};
        box.appendChild(b);
      })(rows[i]);
    }
  }
  w.appendChild(box);
  return {pages:pages,count:rows.length};
}

function page(c){
  var sk=stadiumKey();
  var w=el("div","mtc mtst-"+sk);
  var stage=el("div","mtstage");stage.innerHTML=stadiumArt(sk);w.appendChild(stage);
  var head=el("div","mthead");
  var tl=el("div","mtt");
  tl.appendChild(el("h1","","Matches"));
  tl.appendChild(el("p","ssub","Fixtures, live scores and results. Times are Cairo time."));
  head.appendChild(tl);
  var acts=el("div","mtacts");
  acts.appendChild(fbtn("btn","My teams","a:teams",function(){teamsDialog();}));
  acts.appendChild(fbtn("btn","Alerts","a:alerts",function(){alertsDialog();}));
  acts.appendChild(fbtn("btn","Stadium look","a:stadium",function(){
    M.focusKey="a:stadium";stadiumDialog();
  }));
  acts.appendChild(fbtn("btn","Refresh","a:refresh",function(){
    M.focusKey="a:refresh";M.loaded=false;M.err="";cacheClear();
    A().render();
  }));
  head.appendChild(acts);
  w.appendChild(head);

  var fr=el("div","mtf");
  var wins=[["today","Today"],["tomorrow","Tomorrow"],["next7","Next 7 days"],["results","Results"],["day","Choose a day"]];
  for(var i=0;i<wins.length;i++){
    (function(key,label){
      var on=(M.win===key);
      var b=fbtn("btn"+(on?" on":""),label,"d:"+key,function(){
        M.focusKey="d:"+key;M.win=key;M.page=0;
        if(key==="day"){dayDialog();return;}
        A().render();
      });
      fr.appendChild(b);
    })(wins[i][0],wins[i][1]);
  }
  w.appendChild(fr);

  var chips=el("div","mtchips");
  var cdefs=[["top","Top leagues"],["all","All competitions"],["myteams","My teams"]];
  for(var j=0;j<cdefs.length;j++){
    (function(key,label){
      var b=fbtn("mtchip"+(M.comp===key?" on":""),label,"c:"+key,function(){
        M.focusKey="c:"+key;M.comp=key;M.page=0;A().render();
      });
      chips.appendChild(b);
    })(cdefs[j][0],cdefs[j][1]);
  }
  var lids=chipLeagues();
  for(var k=0;k<lids.length;k++){
    (function(lid){
      var nm="",probe=null,ii;
      for(ii=0;ii<M.ev.length;ii++)if(M.ev[ii].lg===lid){probe=M.ev[ii];break;}
      if(probe)nm=leagueName(probe);
      if(!nm)return;
      var b=fbtn("mtchip"+(M.comp===lid?" on":""),nm,"c:"+lid,function(){
        M.focusKey="c:"+lid;M.comp=lid;M.page=0;A().render();
      });
      b.setAttribute("dir","auto");
      chips.appendChild(b);
    })(lids[k]);
  }
  chips.addEventListener("focusin",function(e){
    var t=e.target;
    if(!t||!t.classList||!t.classList.contains("mtchip"))return;
    try{t.scrollIntoView({block:"nearest",inline:"nearest"});}catch(x){}
  });
  w.appendChild(chips);

  var info=paintList(w);

  var foot=el("div","mtfoot");
  var credit=el("div","mtcredit",(M.win==="day"?dayLabel(todayTok()+M.dayOff*86400000)+"  \u00B7  ":"")+I18N.t("Times are Cairo time")+"  \u00B7  "+I18N.t("Data: ESPN")+(M.updated?"  \u00B7  "+I18N.t("Updated ")+hm(M.updated):""));
  credit.setAttribute("dir","auto");
  foot.appendChild(credit);
  var pg=el("div","mtpager");
  if(info.pages>1){
    pg.appendChild(fbtn("btn","Previous","p:prev",function(){
      if(M.page>0){M.page--;M.focusKey="p:prev";A().render();}
    }));
    var pnum=el("div","mtpage");pnum.appendChild(el("span","",I18N.t("Page ")));
    var pn2=el("span","",(M.page+1)+" / "+info.pages);pn2.setAttribute("dir","ltr");
    pnum.appendChild(pn2);pg.appendChild(pnum);
    pg.appendChild(fbtn("btn","Next","p:next",function(){
      if(M.page<info.pages-1){M.page++;M.focusKey="p:next";A().render();}
    }));
  }
  foot.appendChild(pg);
  w.appendChild(foot);
  c.appendChild(w);

  /* focus: back to what the user last chose, otherwise the first match */
  var target=null;
  if(M.focusKey){
    var all=w.querySelectorAll(".f");
    for(var q=0;q<all.length;q++){if(all[q]._k===M.focusKey){target=all[q];break;}}
    if(target&&M.focusKey.indexOf("e:")===0&&!document.body.contains(target))target=null;
  }
  M.focusKey="";
  if(!target)target=w.querySelector(".mtrow")||w.querySelector(".mtf .f")||w.querySelector(".f");
  if(target&&!A().st.noFocus)target.focus({preventScroll:true});

  if(!M.busy&&(!M.loaded||(Date.now()-M.updated)>5*60*1000)){
    load(function(){if(A().st&&A().st.tab==="matches")A().render();});
  }
}

/* ---------- dialogs ---------- */
function matchDialog(e,fromEl){
  M.dlg=true;M.retFocus=fromEl||document.activeElement;
  dialog("compact",function(d){
    var f=el("div","dform");
    var h=el("h2","",e.h.n+"  "+I18N.t("vs")+"  "+e.a.n);h.setAttribute("dir","auto");
    f.appendChild(h);
    var l1=el("p","mtline",dayLabel(evTok(e))+"  \u00B7  "+hm(e.d)+"  "+I18N.t("Cairo time")+"  \u00B7  "+statusText(e)+(scoreText(e)?"  \u00B7  "+scoreText(e):""));
    l1.setAttribute("dir","auto");
    f.appendChild(l1);
    var lg=leagueName(e);
    if(lg){var l2=el("p","mtline",lg);l2.setAttribute("dir","auto");f.appendChild(l2);}
    if(e.v){var l3=el("p","mtline",I18N.t("Venue: ")+e.v);l3.setAttribute("dir","auto");f.appendChild(l3);}

    [e.h,e.a].forEach(function(t){
      if(!t.id)return;
      var on=isFollowed(t.id);
      f.appendChild(fbtn("row2",(on?"\u2605  ":"\u2606  ")+(on?I18N.t("Following "):I18N.t("Follow "))+t.n,"",function(){
        var now=toggleTeam(t);
        note((now?I18N.t("Following "):I18N.t("Stopped following "))+t.n);
        matchDialog(e,fromEl);
      }));
      f.appendChild(fbtn("row2","\u2315  "+I18N.t("Search channels for ")+t.n,"",function(){
        closeMine();
        var a=A();
        if(a.st){a.st.query=t.n;a.st.tab="search";a.st.view="rows";a.st.fromRows=false;a.render();}
      }));
    });
    f.appendChild(fbtn("btn","Close","",function(){closeMine();}));
    d.appendChild(f);
  });
}
function teamsDialog(){
  M.dlg=true;M.retFocus=document.activeElement;
  dialog("compact",function(d){
    var f=el("div","dform");
    f.appendChild(el("h2","","My teams"));
    f.appendChild(el("p","note","Follow a team from any match and its fixtures show up under My teams."));
    var list=teams();
    if(!list.length)f.appendChild(el("p","mtline","No teams followed yet."));
    list.forEach(function(t){
      var b=fbtn("row2","\u2605  "+t.n+"   \u2014   "+I18N.t("Remove"),"",function(){
        toggleTeam(t);note(I18N.t("Stopped following ")+t.n);teamsDialog();
      });
      b.setAttribute("dir","auto");
      f.appendChild(b);
    });
    f.appendChild(fbtn("btn","Close","",function(){closeMine();}));
    d.appendChild(f);
  });
}
function dayDialog(){
  M.dlg=true;M.retFocus=document.activeElement;
  dialog("compact",function(d){
    var f=el("div","dform");
    f.appendChild(el("h2","","Choose a day"));
    f.appendChild(el("p","note","Kick-off times are Cairo time. Days with no matches still open, empty."));
    var t0=todayTok();
    for(var i=-3;i<=10;i++){
      (function(off){
        var on=(M.win==="day"&&M.dayOff===off);
        var b=fbtn("row2",(on?"\u25CF  ":"")+dayLabel(t0+off*86400000),"",function(){
          M.dayOff=off;M.win="day";M.page=0;M.focusKey="d:day";
          M.dlg=false;A().closeDialog();A().render();
        });
        f.appendChild(b);
      })(i);
    }
    f.appendChild(fbtn("btn","Close","",function(){closeMine();}));
    d.appendChild(f);
  });
}

/* Back inside this section closes our own dialogs first. */
document.addEventListener("keydown",function(e){
  var a=A();
  if(!a.st||a.st.tab!=="matches")return;
  var k=e.keyCode;
  if(k===Nav.KEY.BACK||k===Nav.KEY.ESC||k===Nav.KEY.BKSP){
    if(M.dlg){e.stopPropagation();e.preventDefault();closeMine();}
  }
},true);


/* ---------- what the Tonight row shows ----------
   Live matches and the next kick-offs, in Cairo time and in the current
   language, from the day already loaded for the Matches section. */
function tonightInfo(){
  var out={live:[],later:[]};
  for(var i=0;i<M.ev.length;i++){
    var e=M.ev[i];
    if(e.s==="in")out.live.push({id:e.id,h:e.h.n,a:e.a.n,sc:scoreText(e),lg:leagueName(e),t:hm(e.d)});
    else if(e.s==="pre")out.later.push({id:e.id,h:e.h.n,a:e.a.n,lg:leagueName(e),t:hm(e.d),tok:evTok(e)});
  }
  out.live.sort(function(x,y){return 0;});
  out.later.sort(function(x,y){return x.tok-y.tok;});
  return out;
}
/* ---------- match alerts ----------
   While Mimo is open, one poll of today's scoreboard watches the teams he
   follows and raises a banner when one kicks off, when a goal goes in and at
   full time. A TV web app has no background push: nothing here runs unless
   the app is open, and the panel says so. Alerts are off until he turns them
   on. */
var AKEY="mimo_match_alerts_v1";
var AL={last:0,busy:false,shown:0};
function alertsOn(){var o=prefs();return !!o.alerts;}
function alWant(k){var o=prefs();return o[k]==null?true:!!o[k];}
function alSnap(){try{var o=JSON.parse(localStorage.getItem(AKEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function alSave(o){try{localStorage.setItem(AKEY,JSON.stringify(o));}catch(e){}}
function num(x){var n=parseInt(x,10);return isNaN(n)?0:n;}
function alMine(e){var t=teams(),i;for(i=0;i<t.length;i++){if(t[i].id&&(t[i].id===e.h.id||t[i].id===e.a.id))return true;}return false;}
function alPlaying(){var p=$("player");if(!p||p.classList.contains("hidden"))return false;var v=$("video");return !!(v&&!v.paused&&!v.ended);}
function fetchFresh(tok,cb){
  var k=dkey(tok),done=false,fin=function(err,ev){if(done)return;done=true;cb(err,ev);};
  var to=setTimeout(function(){fin("timeout",null);},15000);
  try{
    fetch(API+k).then(function(r){return r.json();}).then(function(j){
      clearTimeout(to);
      var ev=((j&&j.events)||[]).map(compact);
      if(ev.length)cachePut(k,ev);
      fin(null,ev);
    }).catch(function(){clearTimeout(to);fin("err",null);});
  }catch(e){clearTimeout(to);fin("err",null);}
}
function hideAlert(){var b=$("malert");if(b)b.classList.add("hidden");}
function showAlert(kind,e){
  var box=$("malert");if(!box)return;
  box.textContent="";
  var sc=scoreText(e),lg=leagueName(e),DOT="  \u00B7  ";
  var title="",sub="";
  if(kind==="kick"){title=I18N.t("Kick-off");sub=e.h.n+"  "+I18N.t("vs")+"  "+e.a.n+(lg?DOT+lg:"");}
  else if(kind==="goal"){title=I18N.t("Goal! ")+(sc||"");sub=e.h.n+"  "+I18N.t("vs")+"  "+e.a.n+(e.dc?DOT+e.dc:"");}
  else{title=I18N.t("Full time")+(sc?" "+sc:"");sub=e.h.n+"  "+I18N.t("vs")+"  "+e.a.n+(lg?DOT+lg:"");}
  var t1=el("div","adt",title);t1.setAttribute("dir","auto");
  var t2=el("div","ads",sub);t2.setAttribute("dir","auto");
  box.appendChild(t1);box.appendChild(t2);
  var row=el("div","adr");
  var ob=el("button","btn f primary",I18N.t("Open Matches"));
  ob.onclick=function(){
    hideAlert();
    var a=A();
    if(a.st){a.st.tab="matches";a.st.view="rows";a.st.fromRows=false;a.render();}
  };
  var db=el("button","btn f",I18N.t("Dismiss"));
  db.onclick=hideAlert;
  row.appendChild(ob);row.appendChild(db);
  box.appendChild(row);
  /* never over the adhan banner, and never steal focus from a running video */
  var ad=$("adhan");
  box.style.bottom=(ad&&!ad.classList.contains("hidden"))?"330px":"";
  box.classList.remove("hidden");
  if(!alPlaying()){try{ob.focus({preventScroll:true});}catch(x){}}
  clearTimeout(AL.shown);
  AL.shown=setTimeout(hideAlert,25000);
}
function alPoll(force){
  if(!alertsOn()||!teams().length)return;
  if(AL.busy)return;
  var now=Date.now(),snap=alSnap();
  var live=false,k;
  for(k in snap)if(snap.hasOwnProperty(k)&&snap[k]&&snap[k].s==="in")live=true;
  var wait=live?60000:300000;
  if(!force&&AL.last&&now-AL.last<wait)return;
  AL.last=now;
  /* after a gap the app was closed: take stock without replaying old news */
  var stale=!(snap.__t&&now-snap.__t<15*60000);
  AL.busy=true;
  fetchFresh(todayTok(),function(err,ev){
    AL.busy=false;
    if(err||!ev)return;
    var next={__t:Date.now()},fired=null;
    for(var i=0;i<ev.length;i++){
      var e=ev[i];
      if(!alMine(e))continue;
      var p=snap[e.id];
      if(p&&!stale){
        if(alWant("alKick")&&p.s==="pre"&&e.s==="in")fired=fired||["kick",e];
        else if(alWant("alGoal")&&p.s==="in"&&e.s==="in"&&(num(e.h.sc)>num(p.hs)||num(e.a.sc)>num(p.as)))fired=fired||["goal",e];
        else if(alWant("alEnd")&&p.s==="in"&&e.s==="post")fired=fired||["end",e];
      }
      next[e.id]={s:e.s,hs:e.h.sc,as:e.a.sc};
    }
    alSave(next);
    if(fired)showAlert(fired[0],fired[1]);
  });
}
function alertsDialog(){
  M.dlg=true;M.retFocus=document.activeElement;
  dialog("compact",function(d){
    var f=el("div","dform");
    f.appendChild(el("h2","",I18N.t("Match alerts")));
    f.appendChild(el("p","note",I18N.t("A banner appears over whatever is playing when a team you follow kicks off, scores or reaches full time. Alerts only work while Mimo IPTV is open: the TV app cannot be woken in the background.")));
    var list=teams();
    f.appendChild(el("p","mtline",list.length?(list.length===1?I18N.t("You follow 1 team."):I18N.t("You follow ")+list.length+I18N.t(" teams.")):I18N.t("You follow no teams yet. Follow one from any match.")));
    var rows=[["alerts","Match alerts"],["alKick","Alert me when a followed team kicks off"],["alGoal","Alert me when a followed team scores"],["alEnd","Alert me at full time"]];
    rows.forEach(function(r){
      var on=(r[0]==="alerts")?alertsOn():alWant(r[0]);
      var b=fbtn("row2",I18N.t(r[1])+"   \u2014   "+I18N.t(on?"On":"Off"),"",function(){
        setPref(r[0],!on);
        if(r[0]==="alerts"&&!on){AL.last=0;alPoll(true);}
        alertsDialog();
      });
      b.setAttribute("dir","auto");
      f.appendChild(b);
    });
    f.appendChild(fbtn("btn","My teams","",function(){teamsDialog();}));
    f.appendChild(fbtn("btn","Close","",function(){closeMine();}));
    d.appendChild(f);
  });
}
window.Matches={page:page,load:load,state:M,alerts:alertsOn,poll:alPoll,tonight:tonightInfo,ready:function(){return !!M.loaded;},refresh:function(){cacheClear();M.loaded=false;}};
setTimeout(function(){alPoll(true);},15000);
setInterval(function(){alPoll();},60000);
})();
