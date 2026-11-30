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
function card(value,title,sub,cls,fn){
  var b=el("button","tnc f"+(cls?" "+cls:""));
  if(value)b.appendChild(el("div","tnv",value));
  b.appendChild(el("div","tnt",title));
  if(sub)b.appendChild(el("div","tns",sub));
  b.onclick=fn;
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
    strip.appendChild(card(P.times[P.next.name]||"",I18N.t(P.next.name),P.left+I18N.t(" left"),"tnprayer",toPrayer));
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
    strip.appendChild(card("\u25B6",it.name,left?left+I18N.t(" min left"):"","tncont",function(){
      var a=A();if(a.openItem)a.openItem(it,[it]);
    }));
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
