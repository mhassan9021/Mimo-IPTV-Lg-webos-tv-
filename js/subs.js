// Subtitle search: MySubs (no key) and SubDL (user's own free key). ES5 style.
(function(){
var MY="https://www.mysubs.org/api/v1";
function jget(url){return fetch(url).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();});}
function b64ToBuf(b){var s=atob(b),n=s.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=s.charCodeAt(i);return u.buffer;}
function cleanTitle(n){
  n=String(n||"").replace(/^(S\d+\s*E\d+)\s+/i,"");
  n=n.replace(/[\[\(][^\]\)]*[\]\)]/g,function(m){return /^[\[\(](19|20)\d\d[\]\)]$/.test(m)?"":" ";});
  n=n.replace(/\b(4k|uhd|fhd|hd|1080p|720p|480p|x264|x265|hevc|web-?dl|bluray|brrip|webrip|multi|ar|en|vod)\b/ig," ").replace(/[|_.]+/g," ").replace(/^\s*[A-Z]{2,3}\s*[-:]\s+/,"");
  return n.replace(/\s+/g," ").replace(/^[\s\-:]+/,"").replace(/[\s\-:]+$/,"").trim();
}
function yearOf(n){var m=/\b((?:19|20)\d\d)\b/.exec(String(n||""));return m?m[1]:"";}
/* provider 1: MySubs, called straight from the TV's browser (open CORS) */
function mySubs(q){
  var tail="?lang="+encodeURIComponent(q.lang)+(q.season?"&season="+q.season:"")+(q.episode?"&episode="+q.episode:"");
  var fromTitle=function(id){
    return jget(MY+"/titles/"+encodeURIComponent(id)+"/subtitles"+tail).then(function(j){
      return (j.data||[]).map(function(s){
        var u=s.urls&&(s.urls.srt||s.urls.download);
        return {src:"MySubs",lang:q.lang,label:(s.title&&s.title.name||"")+(s.title&&s.title.year?" ("+s.title.year+")":"")+(s.file&&s.file.name?" \u00B7 "+String(s.file.name).split("/").pop():""),
          votes:(s.votes&&(s.votes.up-s.votes.down))||0,dl:s.download_count||0,get:function(){return fetch(u).then(function(r){if(!r.ok)throw new Error("Subtitle server answered "+r.status);return r.arrayBuffer();});}};
      });
    });
  };
  var id=q.imdb||q.tmdb;
  var byId=id?fromTitle(id).catch(function(){return [];}):Promise.resolve([]);
  return byId.then(function(r){
    if(r.length)return r;
    var name=q.title;if(!name)return [];
    return jget(MY+"/search?q="+encodeURIComponent(name)).then(function(j){
      var t=(j.data||[]).filter(function(x){return !q.season||x.type!=="movie";});
      if(q.year){var ys=t.filter(function(x){return String(x.year)===String(q.year);});if(ys.length)t=ys;}
      t=t.filter(function(x){return !x.languages||x.languages.indexOf(q.lang)>=0;}).slice(0,3);
      var out=[],i=0,next=function(){if(i>=t.length)return Promise.resolve(out);var s=t[i++].slug;return fromTitle(s).then(function(a){out=out.concat(a);return next();},function(){return next();});};
      return next();
    });
  });
}
/* provider 2: SubDL, user's own free key, downloads are ZIP files unpacked by the helper service */
var SD_LANG={pt:"BR_PT",zh:"ZH",fa:"FA"};
function subDl(q,env){
  if(!env.key)return Promise.resolve([]);
  var p="api_key="+encodeURIComponent(env.key)+"&languages="+encodeURIComponent(SD_LANG[q.lang]||String(q.lang).toUpperCase())+"&subs_per_page=30&type="+(q.season?"tv":"movie");
  if(q.imdb)p+="&imdb_id="+encodeURIComponent(q.imdb);else if(q.tmdb)p+="&tmdb_id="+encodeURIComponent(q.tmdb);else p+="&film_name="+encodeURIComponent(q.title)+(q.year?"&year="+q.year:"");
  if(q.season)p+="&season_number="+q.season;if(q.episode)p+="&episode_number="+q.episode;
  return env.text("https://api.subdl.com/api/v1/subtitles?"+p).then(function(t){
    var j;try{j=JSON.parse(t);}catch(e){throw new Error("SubDL gave an unreadable answer");}
    if(j.status===false)throw new Error(String(j.error||"SubDL refused the request (check the key)"));
    return (j.subtitles||[]).map(function(s){
      var u="https://dl.subdl.com"+s.url;
      return {src:"SubDL",lang:q.lang,label:(s.release_name||s.name||"")+(s.author?" \u00B7 "+s.author:""),votes:0,dl:0,get:function(){return env.bin(u);}};
    });
  });
}
function search(q,env){
  var errs=[];
  var a=mySubs(q).catch(function(e){errs.push("MySubs: "+e.message);return [];});
  var b=subDl(q,env).catch(function(e){errs.push("SubDL: "+e.message);return [];});
  return Promise.all([a,b]).then(function(r){return {items:r[1].concat(r[0]),errors:errs};});
}
window.Subs={search:search,cleanTitle:cleanTitle,yearOf:yearOf,b64ToBuf:b64ToBuf};
if(typeof module!=="undefined")module.exports=window.Subs;
})();
