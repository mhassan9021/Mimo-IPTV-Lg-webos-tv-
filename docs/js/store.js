(function(){
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
/* 0.9.39: profiles. The first profile keeps the keys it always had, so nothing
   already watched or saved is lost; every other profile gets its own prefix. */
function prof(){try{var p=load("prefs",{});var id=p.profile||"main";return id==="main"?"":id+"|";}catch(e){return "";}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var S={
  history:function(){var h=load("history",{}),p=prof()+S.active()+"|";return Object.keys(h).filter(function(k){return k.indexOf(p)===0;}).map(function(k){return h[k];}).sort(function(a,b){return b.t-a.t;});},
  progressOf:function(it){var h=load("history",{})[prof()+S.active()+"|"+it.id];return h?{pos:h.pos||0,dur:h.dur||0}:null;},
  touch:function(it,pos,dur){var h=load("history",{}),k=prof()+S.active()+"|"+it.id,o=h[k]||{};
    h[k]={id:it.id,name:it.name,logo:it.logo||o.logo,cat:it.cat,type:it.type,url:it.url,seriesId:it.seriesId,streamId:it.streamId,subs:it.subs,show:it.show,season:it.season,ep:it.ep,thumb:it.thumb,backdrop:it.backdrop,epName:it.epName,tmdb:it.tmdb,imdb:it.imdb,year:it.year,t:Date.now(),pos:pos!=null?pos:(o.pos||0),dur:dur!=null?dur:(o.dur||0)};
    var ks=Object.keys(h);if(ks.length>60){ks.sort(function(a,b){return h[a].t-h[b].t;}).slice(0,ks.length-60).forEach(function(x){delete h[x];});}
    save("history",h);},
  watched:function(it){var w=load("watched",{})[prof()+S.active()+"|"+it.id];return w===true?true:(w===false?false:null);},
  setWatched:function(it,on){var w=load("watched",{}),k=prof()+S.active()+"|"+it.id;w[k]=!!on;save("watched",w);
    if(!on){var h=load("history",{});if(h[k]){h[k].pos=0;save("history",h);}}},
  lastSeen:function(it){var h=load("history",{})[prof()+S.active()+"|"+it.id];return h?(h.t||0):0;},
  prefs:function(){return load("prefs",{});},
  setPref:function(k,v){var p=load("prefs",{});p[k]=v;save("prefs",p);},
  sources:function(){return load("sources",[]);},
  saveSources:function(a){save("sources",a);},
  addSource:function(s){var a=S.sources();s.id="src"+Date.now();a.push(s);S.saveSources(a);S.setActive(s.id);return s;},
  removeSource:function(id){S.saveSources(S.sources().filter(function(s){return s.id!==id;}));if(S.active()===id)S.setActive((S.sources()[0]||{}).id||"");},
  active:function(){return load("active","");},
  setActive:function(id){save("active",id);},
  favs:function(){return load("favs",{});},
  isFav:function(it){return !!S.favs()[prof()+S.active()+"|"+it.id];},
  toggleFav:function(it){var f=S.favs(),k=prof()+S.active()+"|"+it.id;if(f[k])delete f[k];else f[k]={id:it.id,name:it.name,logo:it.logo,backdrop:it.backdrop,cat:it.cat,type:it.type,url:it.url,seriesId:it.seriesId,streamId:it.streamId};save("favs",f);return !!f[k];},
  favItems:function(){var f=S.favs(),p=prof()+S.active()+"|";return Object.keys(f).filter(function(k){return k.indexOf(p)===0;}).map(function(k){return f[k];});}
};
window.Store=S;
})();
