/* Mimo IPTV - Prayer times.
   Timings come from the Aladhan API (free, no key, no account):
   api.aladhan.com/v1/timingsByCity. Cairo and the Egyptian method are the
   defaults, and the city can be changed. The reminder is off until it is
   turned on: at prayer time a banner offers to pause what is playing.
   Ramadan mode shows the iftar and suhoor countdowns and a Quran shortcut. */
(function(){
function A(){return window.__app||{};}
function el(t,c,x){var a=A();return a.el?a.el(t,c,x):document.createElement("div");}
function $(id){return document.getElementById(id);}
function pad2(n){return (n<10?"0":"")+n;}
function P(){return window.Store?Store.prefs():{};}
function setP(k,v){if(window.Store)Store.setPref(k,v);}
var API="https://api.aladhan.com/v1/timingsByCity/";
var CKEY="mimo_prayer_cache_v1", FKEY="mimo_prayer_fired_v1";
var KEYS=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
var METHODS=[[5,"Egyptian General Authority"],[3,"Muslim World League"],[4,"Umm al-Qura, Makkah"],[2,"Islamic Society of North America"],[1,"University of Islamic Sciences, Karachi"],[8,"Gulf Region"],[9,"Kuwait"],[10,"Qatar"],[13,"Diyanet, Turkey"]];
/* City list: Egyptian governorates first, then the places people travel to. */
var CITIES=[
["Cairo","Egypt","القاهرة"],["Alexandria","Egypt","الإسكندرية"],["Giza","Egypt","الجيزة"],["Shubra El Kheima","Egypt","شبرا الخيمة"],
["Port Said","Egypt","بورسعيد"],["Suez","Egypt","السويس"],["Mansoura","Egypt","المنصورة"],["Tanta","Egypt","طنطا"],
["Ismailia","Egypt","الإسماعيلية"],["Zagazig","Egypt","الزقازيق"],["Assiut","Egypt","أسيوط"],["Sohag","Egypt","سوهاج"],
["Luxor","Egypt","الأقصر"],["Aswan","Egypt","أسوان"],["Hurghada","Egypt","الغردقة"],["Sharm El Sheikh","Egypt","شرم الشيخ"],
["Damanhour","Egypt","دمنهور"],["Banha","Egypt","بنها"],["Kafr El Sheikh","Egypt","كفر الشيخ"],["Minya","Egypt","المنيا"],
["Qena","Egypt","قنا"],["Damietta","Egypt","دمياط"],["Fayoum","Egypt","الفيوم"],["Beni Suef","Egypt","بني سويف"],["Arish","Egypt","العريش"],
["Mecca","Saudi Arabia","مكة المكرمة"],["Medina","Saudi Arabia","المدينة المنورة"],["Riyadh","Saudi Arabia","الرياض"],["Jeddah","Saudi Arabia","جدة"],
["Dubai","United Arab Emirates","دبي"],["Doha","Qatar","الدوحة"],["Kuwait City","Kuwait","الكويت"],["Amman","Jordan","عمّان"],
["Beirut","Lebanon","بيروت"],["Istanbul","Turkey","إسطنبول"],["London","United Kingdom","لندن"]
];
var HMAR=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
var S={day:"",times:null,err:"",busy:false,next:null,left:"",hijri:null,timer:0};
function city(){
  var c=P().prayerCity;
  if(!c)return ["Cairo","Egypt","القاهرة"];
  if(Object.prototype.toString.call(c)==="[object Array]")return c;
  return [c.city||"Cairo",c.country||"Egypt",c.label||c.city||"Cairo"];
}
function cityLabel(c){return (I18N.lang()==="ar"&&c[2])?c[2]:c[0];}
function method(){var m=parseInt(P().prayerMethod,10);return m>0?m:5;}
function adhanOn(){return !!P().prayerAdhan;}
function ramadanOn(){return !!P().prayerRamadan;}

/* ---------- dates ---------- */
function cairoNow(){
  var t=Date.now(),y=new Date(t).getUTCFullYear();
  var start=Date.UTC(y,3,lastDow(y,3,5),0,0)-2*3600000, end=Date.UTC(y,9,lastDow(y,9,4)+1,0,0)-3*3600000;
  var off=(t>=start&&t<end)?3:2;
  var d=new Date(t+off*3600000);
  return {y:d.getUTCFullYear(),mo:d.getUTCMonth(),da:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds()};
}
function lastDow(y,m,dow){var d=new Date(Date.UTC(y,m+1,0));while(d.getUTCDay()!==dow)d=new Date(d.getTime()-86400000);return d.getUTCDate();}
function dstr(){var c=cairoNow();return pad2(c.da)+"-"+pad2(c.mo+1)+"-"+c.y;}
function key(){var c=city();return dstr()+"|"+c[0]+"|"+method();}
function minsOf(hhmm){var m=/^(\d{1,2}):(\d{2})/.exec(String(hhmm||""));return m?(+m[1])*60+(+m[2]):-1;}

/* ---------- cache ---------- */
function cacheAll(){try{var o=JSON.parse(localStorage.getItem(CKEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function cacheGet(k){var o=cacheAll()[k];return o&&o.times?o:null;}
function cachePut(k,v){var all=cacheAll();all[k]={t:Date.now(),times:v.times,hijri:v.hijri};
  var ks=[];for(var d in all)if(all.hasOwnProperty(d))ks.push(d);ks.sort();
  while(ks.length>10)delete all[ks.shift()];
  try{localStorage.setItem(CKEY,JSON.stringify(all));}catch(e){}}

/* ---------- data ---------- */
function load(cb){
  var k=key(),c=cacheGet(k);
  if(c){S.times=c.times;S.hijri=c.hijri;S.err="";S.busy=false;tick();if(cb)cb();return;}
  if(S.busy){S.wait=cb;return;}
  S.busy=true;S.err="";
  var ci=city();
  var url=API+dstr()+"?city="+encodeURIComponent(ci[0])+"&country="+encodeURIComponent(ci[1])+"&method="+method();
  var done=function(){S.busy=false;tick();var w=S.wait;S.wait=null;(w||cb||function(){})();};
  try{
    fetch(url).then(function(r){return r.json();}).then(function(j){
      var d=j&&j.data;
      if(!d||!d.timings){S.err="No answer from the prayer time service.";done();return;}
      S.times=d.timings;S.hijri=d.date&&d.date.hijri||null;
      cachePut(k,{times:S.times,hijri:S.hijri});
      done();
    }).catch(function(){S.err="Could not reach the prayer time service. Check the TV's internet.";done();});
  }catch(e){S.err="Could not reach the prayer time service.";done();}
}

/* ---------- next prayer and countdown ---------- */
function nowMins(){var c=cairoNow();return c.h*60+c.mi+c.s/60;}
function nextPrayer(){
  if(!S.times)return null;
  var n=nowMins(),i,m;
  for(i=0;i<KEYS.length;i++){
    if(KEYS[i]==="Sunrise")continue;
    m=minsOf(S.times[KEYS[i]]);
    if(m>n)return {name:KEYS[i],at:m};
  }
  return {name:"Fajr",at:minsOf(S.times.Fajr)+1440};
}
function leftText(){
  var n=nextPrayer();if(!n)return "";
  var d=n.at-nowMins();if(d<0)d=0;
  var h=Math.floor(d/60),m=Math.round(d%60);
  if(h<=0)return m+I18N.t(" min");
  return h+I18N.t(" h ")+pad2(m)+I18N.t(" min");
}
function tick(){
  S.next=nextPrayer();S.left=leftText();
  var b0=$("adhan");
  if(b0&&!b0.classList.contains("hidden")&&S.shown&&S.shownLang&&S.shownLang!==I18N.lang())showAdhan(S.shown);
  var b=$("prayerstrip");
  if(b&&!b.classList.contains("hidden"))paintStrip();
  checkAdhan();
}
function ramadan(){
  if(!S.hijri)return false;
  var m=S.hijri.month&&S.hijri.month.number;
  return +m===9;
}

/* ---------- adhan reminder ---------- */
function firedKey(){return dstr()+"|";}
function firedList(){try{var o=JSON.parse(localStorage.getItem(FKEY)||"{}");return o&&typeof o==="object"?o:{day:"",list:[]};}catch(e){return {day:"",list:[]};}}
function wasFired(name){
  var f=firedList();
  return f.day===dstr()&&f.list.indexOf(name)>=0;
}
function markFired(name){
  var f=firedList();
  if(f.day!==dstr())f={day:dstr(),list:[]};
  if(f.list.indexOf(name)<0)f.list.push(name);
  try{localStorage.setItem(FKEY,JSON.stringify(f));}catch(e){}
}
function checkAdhan(){
  if(!adhanOn()||!S.times)return;
  var n=nowMins(),i,m;
  for(i=0;i<KEYS.length;i++){
    if(KEYS[i]==="Sunrise")continue;
    m=minsOf(S.times[KEYS[i]]);
    if(m<0)continue;
    if(n>=m&&n<m+1&&!wasFired(KEYS[i])){markFired(KEYS[i]);showAdhan(KEYS[i]);return;}
  }
}
function playing(){
  var v=$("video");
  return !!(v&&!v.paused&&!v.ended&&v.currentTime>0);
}
var MOSQUE_ART='<svg viewBox="0 0 1920 760" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'+
'<path fill-rule="evenodd" fill="rgba(255,255,255,0.20)" d="M1452 150 a64 64 0 1 0 0 128 a64 64 0 1 0 0 -128 Z M1486 176 a50 50 0 1 1 0 100 a50 50 0 1 1 0 -100 Z"/>'+
'<g fill="rgba(255,255,255,0.13)">'+
'<rect x="662" y="330" width="36" height="430" rx="8"/><path d="M680 262 l28 64 h-56 z"/>'+
'<rect x="648" y="392" width="64" height="14" rx="5"/><rect x="648" y="440" width="64" height="10" rx="5"/>'+
'<rect x="1222" y="330" width="36" height="430" rx="8"/><path d="M1240 262 l28 64 h-56 z"/>'+
'<rect x="1208" y="392" width="64" height="14" rx="5"/><rect x="1208" y="440" width="64" height="10" rx="5"/>'+
'<rect x="800" y="520" width="320" height="240"/>'+
'<path d="M800 520 a160 160 0 0 1 320 0 z"/>'+
'<rect x="954" y="322" width="12" height="46" rx="4"/>'+
'<path d="M960 300 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28 Z"/>'+
'<path d="M700 566 a60 60 0 0 1 120 0 z"/><rect x="700" y="566" width="120" height="194"/>'+
'<path d="M1100 566 a60 60 0 0 1 120 0 z"/><rect x="1100" y="566" width="120" height="194"/>'+
'</g>'+
'<g fill="rgba(255,255,255,0.09)">'+
'<path d="M884 760 v-96 a44 44 0 0 1 88 0 v96 z"/>'+
'<path d="M1032 760 v-96 a44 44 0 0 1 88 0 v96 z"/>'+
'<path d="M940 460 a20 20 0 0 1 40 0 v34 h-40 z"/>'+
'</g>'+
'<rect x="0" y="752" width="1920" height="8" fill="rgba(255,255,255,0.10)"/>'+
'</svg>';
var ADTH=[["night","Night sky"],["dawn","Dawn"],["green","Green dome"]];
function adhanThemeKey(){
  var k="night";try{k=Store.prefs().adhanTheme||"night";}catch(e){}
  var ok=false;for(var i=0;i<ADTH.length;i++){if(ADTH[i][0]===k)ok=true;}
  return ok?k:"night";
}
function showAdhan(name,preview){
  var box=$("adhan");
  if(!box)return;
  S.shown=preview?null:name;S.shownLang=I18N.lang();
  box.textContent="";
  box.className="full adth-"+adhanThemeKey();
  var art=el("div","adart");art.innerHTML=MOSQUE_ART;box.appendChild(art);
  var card=el("div","adcard");
  var t=S.times[name]||"";
  card.appendChild(el("div","adt",(preview?I18N.t("Preview")+"   \u00B7   ":"")+I18N.t(name)+(t?"   "+I18N.fmtHM(t):"")));
  card.appendChild(el("div","ads",preview?I18N.t("This is how the prayer banner looks. The background you pick is used for the real one too."):(playing()?I18N.t("It is prayer time. Pause what is playing?"):I18N.t("It is prayer time."))));
  card.appendChild(el("div","adl",I18N.t("Choose a background")));
  var th=el("div","adthrow");
  ADTH.forEach(function(k){
    var b=el("button","adsw f adsw-"+k[0]+(adhanThemeKey()===k[0]?" on":""),I18N.t(k[1]));
    b.onclick=function(){
      try{Store.setPref("adhanTheme",k[0]);}catch(e){}
      showAdhan(name,preview);
      var f=box.querySelector(".adsw.on");if(f)f.focus({preventScroll:true});
    };
    th.appendChild(b);
  });
  card.appendChild(th);
  var row=el("div","adr");
  if(!preview&&playing()){
    var pb=el("button","btn f primary","Pause playback");
    pb.onclick=function(){
      try{var v=$("video");if(v)v.pause();}catch(e){}
      hideAdhan();
      if(A().osd)A().osd(I18N.t("Paused for prayer"),true);
    };
    row.appendChild(pb);
  }
  if(!preview){
    var qb=el("button","btn f","Open Quran");
    qb.onclick=function(){hideAdhan();var a=A();if(a.st){a.st.tab="quran";a.st.view="rows";a.st.fromRows=false;a.render();}};
    row.appendChild(qb);
  }
  var db=el("button","btn f"+(preview?" primary":""),preview?I18N.t("Close"):I18N.t("Dismiss"));
  db.onclick=hideAdhan;row.appendChild(db);
  card.appendChild(row);box.appendChild(card);
  box.classList.remove("hidden");
  try{(row.querySelector(".f")||db).focus({preventScroll:true});}catch(e){}
}
function hideAdhan(){
  var box=$("adhan");
  if(!box)return;
  box.classList.add("hidden");box.textContent="";
  var a=A();
  if(a.st){var f=document.querySelector(".tab.on");if(f)f.focus({preventScroll:true});}
}

/* ---------- the settings page ---------- */
function row(parent,label,value,fn,cls){
  var b=el("button","row2 f"+(cls?" "+cls:""),label+(value!=null?"   \u00B7   "+value:""));
  b.onclick=fn;parent.appendChild(b);return b;
}
function paintTable(box){
  box.textContent="";
  if(S.err){box.appendChild(el("p","ssub",S.err));return;}
  if(!S.times){box.appendChild(el("p","ssub","Loading today's times..."));return;}
  var n=nextPrayer(),tbl=el("div","ptbl");
  KEYS.forEach(function(k){
    var on=n&&n.name===k;
    var r=el("div","ptile"+(on?" on":"")+" p-"+k.toLowerCase());
    var ic=el("span","pic","");
    try{if(window.Icons){var sv=Icons.svg(k.toLowerCase());if(sv)ic.appendChild(sv);}}catch(e){}
    r.appendChild(ic);
    r.appendChild(el("span","pname",I18N.t(k)));
    r.appendChild(el("span","ptime",S.times[k]?I18N.fmtHM(S.times[k]):"--:--"));
    r.appendChild(el("span","pleft",on&&S.left?S.left+I18N.t(" left"):"\u00A0"));
    tbl.appendChild(r);
  });
  box.appendChild(tbl);
}
function cityDialog(pane){
  var a=A();
  a.closeDialog&&0;
  var d=$("dialog");d.textContent="";d.className="compact";
  var f=el("div","dform");
  f.appendChild(el("h2","","Choose a city"));
  f.appendChild(el("p","note","Times are calculated for the city you pick, in Cairo time."));
  var cur=city()[0];
  CITIES.forEach(function(c){
    var b=el("button","row2 f",(c[0]===cur?"\u25CF  ":"")+cityLabel(c));
    b.onclick=function(){
      setP("prayerCity",{city:c[0],country:c[1],label:c[2]});
      S.times=null;S.hijri=null;
      d.classList.add("hidden");d.textContent="";
      load(function(){var a2=A();if(a2.st&&a2.st.tab==="settings")a2.render();});
    };
    f.appendChild(b);
  });
  var cl=el("button","btn f","Close");
  cl.onclick=function(){d.classList.add("hidden");d.textContent="";};
  f.appendChild(cl);
  d.appendChild(f);
  d.classList.remove("hidden");
  var first=d.querySelector(".f");if(first)first.focus({preventScroll:true});
}
function prayerPane(pane){
  pane.textContent="";
  pane.appendChild(el("h2","","Prayer times"));
  pane.appendChild(el("p","ssub","Times for your city, in Cairo time. From the Aladhan API, free and without a key."));
  var wrap=el("div","tmwrap"),left=el("div","tml"),right=el("div","tmqr");
  var c1=setCardL(left,"Today");
  var head=el("div","phead");
  var cty=el("button","btn f sm",cityLabel(city()));
  cty.onclick=function(){cityDialog(pane);};
  head.appendChild(cty);
  c1.appendChild(head);
  if(S.hijri&&S.hijri.day){
    var hd=el("p","ssub",I18N.lang()==="ar"?(S.hijri.day+" "+(S.hijri.month.ar||HMAR[S.hijri.month.number-1]||S.hijri.month.en)+" "+S.hijri.year+" هـ"):(S.hijri.day+" "+S.hijri.month.en+" "+S.hijri.year+" AH"));
    hd.setAttribute("dir","auto");c1.appendChild(hd);
  }
  var table=el("div","");c1.appendChild(table);paintTable(table);
  var c2=setCardL(left,"Reminder");
  var ad=el("button","btn f sm"+(adhanOn()?" primary":""),adhanOn()?"Adhan reminder: on":"Adhan reminder: off");
  ad.onclick=function(){setP("prayerAdhan",adhanOn()?0:1);A().render();};
  c2.appendChild(ad);
  c2.appendChild(el("p","ssub","At prayer time a banner appears over whatever is playing and offers to pause it. Off until you turn it on."));
  var tb=el("button","btn f sm","Test the banner now");
  tb.onclick=function(){showAdhan(S.next?S.next.name:"Maghrib",true);};
  c2.appendChild(tb);
  var c3=setCardL(right,"Ramadan");
  var rd=el("button","btn f sm"+(ramadanOn()?" primary":""),ramadanOn()?"Ramadan mode: on":"Ramadan mode: off");
  rd.onclick=function(){setP("prayerRamadan",ramadanOn()?0:1);A().render();};
  c3.appendChild(rd);
  if(S.times){
    var iftar=el("p","ssub",I18N.t("Iftar at {i}, suhoor ends at {s}.").replace("{i}",I18N.fmtHM(S.times.Maghrib)).replace("{s}",I18N.fmtHM(S.times.Fajr)));
    c3.appendChild(iftar);
    if(ramadan()){
      var n=nextPrayer(),cd=el("p","ssub",(n?I18N.t("{p} in {t}").replace("{p}",I18N.t(n.name)).replace("{t}",S.left):""));
      c3.appendChild(cd);
    }
  }
  var qb=el("button","btn f sm","Quran suggestions");
  qb.onclick=function(){var a=A();if(a.st){a.st.tab="quran";a.st.view="rows";a.st.fromRows=false;a.render();}};
  c3.appendChild(qb);
  var c4=setCardL(right,"Calculation");
  var mb=el("button","btn f sm",I18N.t("Method: ")+methodName());
  mb.onclick=function(){
    var i=0;for(var k=0;k<METHODS.length;k++)if(METHODS[k][0]===method())i=k;
    setP("prayerMethod",METHODS[(i+1)%METHODS.length][0]);S.times=null;S.hijri=null;
    load(function(){var a2=A();if(a2.st&&a2.st.tab==="settings")a2.render();});
  };
  c4.appendChild(mb);
  c4.appendChild(el("p","ssub","The Egyptian General Authority is the default. Change it only if your mosque follows another calculation."));
  wrap.appendChild(left);wrap.appendChild(right);
  pane.appendChild(wrap);
  if(!S.times&&!S.busy&&!S.err)load(function(){var a2=A();if(a2.st&&a2.st.tab==="settings")a2.render();});
}
function methodName(){
  for(var i=0;i<METHODS.length;i++)if(METHODS[i][0]===method())return I18N.t(METHODS[i][1]);
  return String(method());
}
function setCardL(parent,title,sub){
  var c=el("div","scard");if(title)c.appendChild(el("h3","",title));
  if(sub)c.appendChild(el("p","ssub",sub));
  parent.appendChild(c);return c;
}

/* ---------- a small strip on Home ---------- */
function paintStrip(){
  var s=$("prayerstrip");
  if(!s)return;
  s.textContent="";
  if(!S.times)return;
  var n=nextPrayer();
  if(!n)return;
  var left=el("span","psl",I18N.t(n.name)+"  "+I18N.fmtHM(S.times[n.name]));
  var right=el("span","psr",S.left+I18N.t(" left"));
  s.appendChild(left);s.appendChild(right);
}

window.Prayer={pane:prayerPane,tick:tick,load:load,state:S,show:showAdhan,hide:hideAdhan,isRamadan:ramadan};
/* the minute clock: one timer for the countdown and the reminder */
S.timer=setInterval(tick,20000);
setTimeout(function(){load(function(){});},4000);
})();
