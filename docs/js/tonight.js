/* Mimo IPTV - the Tonight row.
   One row at the top of Home that answers "what now": the next prayer and its
   countdown, any match in progress, the next kick-offs, and what he was
   watching. It reads what the Matches section and the prayer times already
   hold, and makes no request of its own beyond loading the day's fixtures
   once so the row is not empty on the first screen after start-up. */
(function(){
function A(){return window.__app||{};}
function el(t,c,x){var a=A();return a.el?a.el(t,c,x):document.createElement("div");}
var armed=false,prayerArmed=false;
/* 0.9.46: every tile gets a picture. All art here is drawn in the app (no logos, no downloads). */
function svgUrl(x){return "url(\"data:image/svg+xml,"+encodeURIComponent(x)+"\")";}
var SHADE="linear-gradient(rgba(0,0,0,0.10),rgba(0,0,0,0.62))";
var ART_PRAYER=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="272" height="150" viewBox="0 0 272 150"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1650"/><stop offset="0.55" stop-color="#7b3f9e"/><stop offset="1" stop-color="#ff9a56"/></linearGradient></defs><rect width="272" height="150" fill="url(#g)"/><circle cx="205" cy="98" r="30" fill="#ffd58a" opacity="0.95"/><circle cx="205" cy="98" r="44" fill="#ffd58a" opacity="0.18"/><path d="M44 30a9 9 0 1 0 8 13a7 7 0 0 1-8-13z" fill="#fff3c4"/><circle cx="70" cy="22" r="1.6" fill="#fff"/><circle cx="96" cy="40" r="1.3" fill="#fff"/><circle cx="30" cy="62" r="1.3" fill="#fff"/><g fill="#120d2b"><rect x="0" y="118" width="272" height="32"/><path d="M62 118v-34h10v34z"/><path d="M60 84l7-14l7 14z"/><path d="M92 118a30 30 0 0 1 60 0z"/><rect x="120" y="76" width="4" height="12"/><path d="M118 76l4-9l4 9z"/><path d="M152 118v-26h9v26z"/><path d="M150 92l5.5-12l5.5 12z"/><path d="M178 118a14 14 0 0 1 28 0z"/></g></svg>');
var ART_STADIUM=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="272" height="150" viewBox="0 0 272 150"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1d2e"/><stop offset="1" stop-color="#0f5a36"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="272" height="150" fill="url(#g)"/><path d="M20 0L70 100L0 100z" fill="url(#b)" opacity="0.45"/><path d="M252 0L202 100L272 100z" fill="url(#b)" opacity="0.45"/><circle cx="20" cy="6" r="5" fill="#fff"/><circle cx="252" cy="6" r="5" fill="#fff"/><path d="M0 150L40 78H232L272 150z" fill="#1d8a4f"/><g fill="none" stroke="#e8fff0" stroke-width="2" opacity="0.8"><path d="M40 78H232L272 150H0z"/><path d="M136 78V150"/><ellipse cx="136" cy="116" rx="30" ry="14"/></g><circle cx="136" cy="116" r="3" fill="#e8fff0"/></svg>');
function hueOf(n){var h=0;n=String(n||"?");for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%360;return h;}
function setArt(b,layer){b.style.backgroundImage=SHADE+","+layer;b.style.backgroundSize="cover";b.style.backgroundPosition="center";b.className+=" tnart";}
function titleArt(b,name){var h=hueOf(name);b.style.backgroundImage=SHADE+",linear-gradient(150deg,hsl("+h+",48%,34%),hsl("+((h+40)%360)+",50%,16%))";b.className+=" tnart";}
function posterArt(b,url,name){
  titleArt(b,name);
  if(!url)return;
  var im=new Image();
  im.onload=function(){b.style.backgroundImage=SHADE+",url(\""+String(url).replace(/"/g,"%22")+"\")";b.style.backgroundSize="cover";b.style.backgroundPosition="center top";};
  im.src=url;
}

function card(value,title,sub,cls,fn){
  var b=el("button","tnc f"+(cls?" "+cls:""));
  if(value)b.appendChild(el("div","tnv",value));
  b.appendChild(el("div","tnt",title));
  if(sub)b.appendChild(el("div","tns",sub));
  b.onclick=fn;
  if(cls&&cls.indexOf("tnprayer")>=0)setArt(b,ART_PRAYER);
  else if(cls&&(cls.indexOf("tnlive")>=0||cls.indexOf("tnfix")>=0))setArt(b,ART_STADIUM);
  else if(cls&&cls.indexOf("tncont")>=0)titleArt(b,title);
  return b;
}
function toMatches(){
  var a=A();if(!a.st)return;
  a.st.tab="matches";a.st.view="rows";a.st.fromRows=false;a.render();
}
function toPrayer(){
  var a=A();if(!a.st)return;
  a.st.secNow="prayer";a.st.tab="settings";a.st.view="rows";a.st.fromRows=false;a.render();
}
/* Put the row back with whatever arrived, without moving the page or losing
   the button he was on. Only ever runs while Home is on screen. */
function refreshHome(){
  var a=A();
  if(!a.st||a.st.tab!=="home"||a.st.view!=="rows")return false;
  if(!document.querySelector("#content .tnrow"))return false;
  var act=document.activeElement,txt=act&&act.textContent?act.textContent:"";
  var c=document.getElementById("content"),y=c?c.scrollTop:0;
  a.render();
  c=document.getElementById("content");if(c)c.scrollTop=y;
  if(txt){
    var all=[].slice.call(document.querySelectorAll("#content .f"));
    for(var i=0;i<all.length;i++){if(all[i].textContent===txt){try{all[i].focus({preventScroll:true});}catch(e){}break;}}
  }
  return true;
}
function prayerReady(){return !!(window.Prayer&&Prayer.state&&Prayer.state.times&&Prayer.state.next);}
function waitPrayer(tries){
  if(prayerReady()){refreshHome();return;}
  if(tries<=0)return;
  setTimeout(function(){waitPrayer(tries-1);},500);
}
function row(){
  var st=A().st;
  if(!st)return null;
  /* refresh the countdown in the language now on screen before reading it */
  if(window.Prayer&&Prayer.tick){try{Prayer.tick();}catch(e){}}
  var strip=el("div","strip tnstrip"),n=0;
  /* next prayer and how long is left */
  if(prayerReady()){
    var P=Prayer.state;
    strip.appendChild(card(P.times[P.next.name]?I18N.fmtHM(P.times[P.next.name]):"",I18N.t(P.next.name),P.left+I18N.t(" left"),"tnprayer",toPrayer));
    n++;
  }else if(window.Prayer&&!prayerArmed){
    prayerArmed=true;
    setTimeout(function(){waitPrayer(24);},500);
  }
  /* live matches, then the next kick-offs. Six tiles is what fits across a
     1080p screen without hiding anything off the right edge. */
  var MAX=6;
  if(window.Matches&&window.Matches.ready&&window.Matches.ready()){
    var t=window.Matches.tonight();
    t.live.slice(0,2).forEach(function(m){
      if(n>=MAX)return;
      strip.appendChild(card(m.sc||"\u25CF",m.h+"  \u00B7  "+m.a,m.lg?m.lg+"  \u00B7  "+I18N.t("Live"):I18N.t("Live"),"tnlive",toMatches));
      n++;
    });
  }else if(window.Matches){
    /* not a button: there is nowhere useful to go until the day is in */
    var w=el("div","tnc tnload");
    w.appendChild(el("div","tnt",I18N.t("Loading matches...")));
    strip.appendChild(w);
    n++;
    if(!armed){
      armed=true;
      setTimeout(function(){window.Matches.load(function(){refreshHome();});},600);
    }
  }
  /* what he was watching */
  var ci=(A().contItems?A().contItems():[]).slice(0,2);
  ci.forEach(function(it){
    if(n>=MAX)return;
    var pr=window.Store?Store.progressOf(it):null;
    var left=pr&&pr.dur?Math.max(1,Math.round((pr.dur-pr.pos)/60)):0;
    var cb=card("\u25B6",it.name,left?left+I18N.t(" min left"):"","tncont",function(){
      var a=A();if(a.openItem)a.openItem(it,[it]);
    });
    posterArt(cb,it.logo||"",it.name);
    strip.appendChild(cb);
    n++;
  });
  if(window.Matches&&window.Matches.ready&&window.Matches.ready()){
    var tt=window.Matches.tonight();
    tt.later.forEach(function(m){
      if(n>=MAX)return;
      strip.appendChild(card(m.t,m.h+"  \u00B7  "+m.a,m.lg,"tnfix",toMatches));
      n++;
    });
  }
  if(!n)return null;
  var r=el("section","row tnrow");
  var h=el("h2","",I18N.t("Tonight"));
  h.appendChild(el("span","","  "+I18N.t("now")));
  r.appendChild(h);r.appendChild(strip);
  return r;
}
/* The countdown moves every minute and the next prayer changes; update the
   tile in place rather than rebuilding Home under him. */
setInterval(function(){
  var st=A().st;
  if(!st||st.tab!=="home"||st.view!=="rows")return;
  var t=document.querySelector("#content .tnprayer");
  if(!t||!window.Prayer||!Prayer.state||!Prayer.state.times||!Prayer.state.next)return;
  var P=Prayer.state,v=t.querySelector(".tnv"),n=t.querySelector(".tnt"),l=t.querySelector(".tns");
  if(v)v.textContent=P.times[P.next.name]||"";
  if(n)n.textContent=I18N.t(P.next.name);
  if(l&&P.left)l.textContent=P.left+I18N.t(" left");
},20000);
window.Tonight={row:row,refresh:refreshHome};
})();
