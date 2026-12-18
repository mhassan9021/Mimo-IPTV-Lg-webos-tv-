/* "Type from your phone", the QR sign-in and the phone remote: small pages
   served on the home Wi-Fi by the TV itself. ES5 style.
   Three modes:
     key     - one-shot form, sends a TMDB key or an account to the TV
     login   - the QR sign-in: the phone pastes the provider login, the TV tests
               it against the provider, saves it and loads the library by itself
     remote  - a remote control page; every press is queued and the TV drains
               the queue on each poll, so nothing leaves the home network.
   The pairing URL carries a random token and stops working when the TV stops
   the server (10 minutes for the forms, 6 hours for the remote). The login mode
   also carries a four digit code that is only shown on the TV screen, so a
   scanned or photographed code is not enough to pair: the person holding the
   phone has to be looking at that TV. Five wrong codes close the pairing. */
var http=require("http"),os=require("os"),crypto=require("crypto"),qs=require("querystring");
var S={label:"",mode:"",server:null,port:0,token:"",result:null,timer:null,queue:[],
       code:"",tv:"",tries:0,status:"",detail:"",channels:"",paired:false};
function lanIp(){
  var n=os.networkInterfaces(),best="";
  Object.keys(n).forEach(function(k){(n[k]||[]).forEach(function(a){if(a.family==="IPv4"&&!a.internal&&!best)best=a.address;});});
  return best;
}
/* 0.9.257: a paired session is the sign-in and the portal in one page, so the
   same scan can do either. Both carry the four digit code shown on the TV. */
function pairMode(){return S.mode==="login"||S.mode==="pair";}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var CSS='<style>body{font-family:Arial,sans-serif;background:#0c0d12;color:#eceef5;margin:0;padding:18px;-webkit-user-select:none;user-select:none}'+
 'h1{font-size:20px;margin:0 0 4px}p{color:#868ca1;font-size:13px;margin:4px 0 14px}'+
 '.pad{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:10px;max-width:330px;margin:0 auto}'+
 'button{font-size:22px;font-weight:700;padding:18px 0;border:0;border-radius:14px;background:#1c2030;color:#fff}'+
 'button:active,button.hit{background:#8d6bff}'+
 'button.ok{background:#2b2350}button.ok:active,button.ok.hit{background:#8d6bff}'+
 '.row{display:grid;grid-template-columns:1fr 1fr;grid-gap:10px;max-width:330px;margin:10px auto 0}'+
 '.row3{display:grid;grid-template-columns:1fr 1fr 1fr;grid-gap:10px;max-width:330px;margin:10px auto 0}'+
 '.tx{max-width:330px;margin:16px auto 0;display:flex;gap:8px}'+
 '.tx input{flex:1;font-size:17px;padding:12px;border-radius:12px;border:1px solid #444;background:#161824;color:#fff}'+
 '.tx button{font-size:17px;padding:12px 16px}'+
 '.st{max-width:330px;margin:10px auto 0;font-size:13px;color:#33d6c5;min-height:18px;text-align:center}</style>';
function remotePage(token){
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>Mimo IPTV remote</title>'+CSS+'</head><body>'+
  '<h1>Mimo IPTV remote</h1><p>Same Wi-Fi as the TV. Nothing leaves your home.</p>'+
  '<div class="pad">'+
  '<div></div><button data-c="up">&#9650;</button><div></div>'+
  '<button data-c="left">&#9664;</button><button class="ok" data-c="ok">OK</button><button data-c="right">&#9654;</button>'+
  '<div></div><button data-c="down">&#9660;</button><div></div></div>'+
  '<div class="row"><button data-c="back">&#8592; Back</button><button data-c="play">&#9654;&#8214; Play</button></div>'+
  '<div class="row3"><button data-c="voldn">Vol &#8722;</button><button data-c="mute">Mute</button><button data-c="volup">Vol +</button></div>'+
  '<div class="row"><button data-c="home">Home</button><button data-c="search">Search</button></div>'+
  '<div class="tx"><input id="t" placeholder="Type here, then Send" autocapitalize="off" autocorrect="off"><button id="send">Send</button></div>'+
  '<div class="st" id="st"></div>'+
  '<script>(function(){var T='+JSON.stringify(token)+',S=document.getElementById("st"),q=[];'+
  'function post(body,cb){var x=new XMLHttpRequest();x.open("POST","/cmd");x.setRequestHeader("content-type","application/x-www-form-urlencoded");'+
  'x.onreadystatechange=function(){if(x.readyState===4)cb(x.status===200);};x.send(body);}'+
  'function send(c,b){post("t="+encodeURIComponent(T)+"&c="+encodeURIComponent(c),function(ok){S.textContent=ok?"Sent":("Not sent: "+c);if(b)b.className=b.className.replace(" hit","");});}'+
  'var bs=document.querySelectorAll("button[data-c]");'+
  'for(var i=0;i<bs.length;i++){(function(b){b.addEventListener("click",function(){b.className+=" hit";send(b.getAttribute("data-c"),b);});})(bs[i]);}'+
  'document.getElementById("send").addEventListener("click",function(){var t=document.getElementById("t");if(!t.value)return;send("text:"+t.value);t.value="";});'+
  'document.getElementById("t").addEventListener("keydown",function(e){if(e.keyCode===13){document.getElementById("send").click();}});'+
  '})();<\/script></body></html>';
}
/* The phone side of the QR sign-in. The parser runs on the phone so the pasted
   line is read before anything is sent, and the page shows what it understood. */
var LOGIN_CSS='<style>body{font-family:Arial,sans-serif;background:#0c0d12;color:#eceef5;margin:0;padding:22px}'+
 'h1{font-size:22px;margin:0 0 2px}.tv{color:#33d6c5;font-size:16px;font-weight:700;margin:0 0 18px}'+
 'label{display:block;margin:16px 0 6px;color:#b4b9cb;font-size:14px}'+
 'input,textarea{width:100%;box-sizing:border-box;font-size:17px;padding:12px;border-radius:10px;border:1px solid #444;background:#161824;color:#fff;font-family:inherit}'+
 'textarea{min-height:74px;resize:vertical}'+
 '#code{letter-spacing:10px;font-size:26px;text-align:center;font-weight:700}'+
 'button{margin-top:20px;width:100%;font-size:19px;font-weight:700;padding:15px;border:0;border-radius:12px;background:#8d6bff;color:#fff}'+
 'button[disabled]{background:#2b2350;color:#8c93a8}'+
 '.pv{margin-top:12px;font-size:14px;line-height:1.5;color:#9aa1b8;min-height:20px}'+
 '.pv b{color:#eceef5}.bad{color:#ff9b9b}.good{color:#5ce0b8}'+
 'p{color:#868ca1;font-size:13px;line-height:1.5}</style>';
function loginPage(token){
  var tv=esc(S.tv||"your TV");
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in on your TV</title>'+LOGIN_CSS+'</head><body>'+
  '<h1>Sign in on</h1><div class="tv">'+tv+'</div>'+
  '<label>Type the 4 digit code shown on your TV</label><input id="code" inputmode="numeric" maxlength="4" autocapitalize="off" autocomplete="off">'+
  '<label>Paste the login your provider sent you</label>'+
  '<textarea id="paste" placeholder="http://host:8080/get.php?username=...&amp;password=...  or a playlist link"></textarea>'+
  '<div class="pv" id="pv"></div>'+
  '<button id="go" disabled>Send to TV</button>'+
  '<div class="pv" id="st"></div>'+
  '<p>This page only works on your home Wi-Fi and only until the TV signs in. Nothing goes over the internet.</p>'+
  '<script>(function(){'+
  'var T='+JSON.stringify(token)+',E=function(i){return document.getElementById(i);},'+
  'code=E("code"),paste=E("paste"),pv=E("pv"),st=E("st"),go=E("go"),parsed=null,busy=false;'+
  /* one pasted line to a login: an Xtream link with username and password, a
     provider message with Server/User/Pass labels, or a plain playlist link */
  'function parse(txt){var s=String(txt||"").replace(/^\\s+|\\s+$/g,"");if(!s)return null;'+
  'var m=/(https?:\\/\\/[^\\s"<>]+)/i.exec(s),url=m?m[1]:"",q={},orig="";'+
  'if(url){var qi=url.indexOf("?");if(qi>=0){url.slice(qi+1).split("&").forEach(function(kv){var p=kv.split("=");if(p[0])q[decodeURIComponent(p[0]).toLowerCase()]=decodeURIComponent((p[1]||"").replace(/\\+/g," "));});}orig=(/^(https?:\\/\\/[^\\/?#]+)/i.exec(url)||[])[1]||"";}'+
  'var u1=q.username||q.user||q.login,p1=q.password||q.pass||q.pwd;'+
  'if(u1&&p1&&orig)return{kind:"xtream",server:orig,user:u1,pass:p1};'+
  'function g(names){var r=new RegExp("(?:^|[\\\\s,;])(?:"+names+")\\\\s*[:=]\\\\s*([^\\\\s,;]+)","i"),mm=r.exec(s);return mm?mm[1]:"";}'+
  'var user=g("username|user|login"),pass=g("password|pass|pwd"),host=g("server|host|url|portal");'+
  'if(user&&pass){var srv=orig;if(!srv&&host){var h=/^(https?:\\/\\/)?([^\\/:]+)(?::(\\d+))?/i.exec(host);if(h)srv="http://"+h[2]+(h[3]?":"+h[3]:"");}if(srv)return{kind:"xtream",server:srv,user:user,pass:pass};}'+
  'if(url)return{kind:"m3u",url:url};'+
  'return null;}'+
  'function show(){parsed=parse(paste.value);var okc=/^\\d{4}$/.test(code.value);'+
  'if(!parsed){pv.className="pv"+(paste.value?" bad":"");pv.innerHTML=paste.value?"Could not read a login in that text.":"";go.disabled=true;return;}'+
  'if(parsed.kind==="xtream"){pv.className="pv good";pv.innerHTML="Xtream login<br><b>"+esc2(parsed.server)+"</b><br>user <b>"+esc2(parsed.user)+"</b>, password "+parsed.pass.length+" characters";}'+
  'else{pv.className="pv good";pv.innerHTML="Playlist link<br><b>"+esc2(parsed.url).slice(0,120)+"</b>";}'+
  'go.disabled=!(okc&&parsed);}'+
  'function esc2(x){return String(x).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c];});}'+
  'function post(body,cb){var x=new XMLHttpRequest();x.open("POST","/submit");x.setRequestHeader("content-type","application/x-www-form-urlencoded");'+
  'x.onreadystatechange=function(){if(x.readyState!==4)return;var j=null;try{j=JSON.parse(x.responseText);}catch(e){}cb(x.status,j);};x.send(body);}'+
  'function body(){var b="t="+encodeURIComponent(T)+"&c="+encodeURIComponent(code.value);'+
  'if(parsed.kind==="xtream"){b+="&kind=xtream&server="+encodeURIComponent(parsed.server)+"&user="+encodeURIComponent(parsed.user)+"&pass="+encodeURIComponent(parsed.pass);}'+
  'else{b+="&kind=m3u&url="+encodeURIComponent(parsed.url);}return b;}'+
  'code.addEventListener("input",function(){code.value=code.value.replace(/\\D/g,"").slice(0,4);show();});'+
  'paste.addEventListener("input",show);'+
  'go.addEventListener("click",function(){if(busy||!parsed)return;busy=true;go.disabled=true;st.className="pv";st.textContent="Sending to the TV...";'+
  'post(body(),function(status,j){'+
  'if(status===403&&j&&j.wrongCode){busy=false;show();st.className="pv bad";st.textContent="That code is not the one on the TV. "+(j.left!=null?(j.left+" tries left."):"");return;}'+
  'if(status===403&&j&&j.locked){st.className="pv bad";st.textContent="Pairing closed after five wrong codes. Open it again on the TV.";return;}'+
  'if(status!==200){busy=false;go.disabled=false;st.className="pv bad";st.textContent="The TV did not take it. Try again.";return;}'+
  'st.textContent="Sent. The TV is signing in by itself.";wait();});});'+
  'function wait(){var n=0;var iv=setInterval(function(){n++;if(n>80){clearInterval(iv);st.className="pv bad";st.textContent="The TV stopped answering. Check the TV screen.";return;}'+
  'var x=new XMLHttpRequest();x.open("GET","/status?t="+encodeURIComponent(T)+"&c="+encodeURIComponent(code.value));'+
  'x.onreadystatechange=function(){if(x.readyState!==4||x.status!==200)return;var j;try{j=JSON.parse(x.responseText);}catch(e){return;}'+
  'if(j.status==="testing"){st.className="pv";st.textContent="The TV is testing the login with your provider...";}'+
  'else if(j.status==="ok"){clearInterval(iv);st.className="pv good";st.innerHTML="<b>Signed in.</b><br>"+esc2(j.detail||"")+"<br>You can close this page.";}'+
  'else if(j.status==="fail"){clearInterval(iv);st.className="pv bad";st.innerHTML="<b>Login did not work.</b><br>"+esc2(j.detail||"")+"<br>Check it and scan again on the TV.";}'+
  '};x.send();},1500);}'+
  'show();'+
  '})();<\/script></body></html>';
}
/* 0.9.257: the page behind the TV's code. One scan, two things it can do:
   sign the TV in with a provider login, or add a Stalker portal by address and
   MAC. The TV tests whatever arrives and reports back, so the phone ends on a
   real answer instead of a guess. */
var PAIR_CSS='<style>body{font-family:Arial,sans-serif;background:#0c0d12;color:#eceef5;margin:0;padding:20px}'+
 'h1{font-size:22px;margin:0 0 2px}.tv{color:#33d6c5;font-size:15px;font-weight:700;margin:0 0 16px}'+
 'label{display:block;margin:12px 0 4px;color:#b4b9cb;font-size:14px}'+
 'input{width:100%;box-sizing:border-box;font-size:17px;padding:12px;border-radius:10px;border:1px solid #444;background:#161824;color:#fff}'+
 'button{width:100%;font-size:18px;font-weight:700;padding:14px;border:0;border-radius:12px;background:#8d6bff;color:#fff;margin-top:20px}'+
 'button.alt{background:#232838;color:#cfd3e2;margin-top:10px}'+
 '.tabs{display:flex;gap:8px;margin:6px 0 2px}.tabs button{margin:0;font-size:15px;padding:10px;background:#1a1e2b;color:#aab0c4}'+
 '.tabs button.on{background:#8d6bff;color:#fff}'+
 '.code{font-size:34px;letter-spacing:12px;text-align:center;font-weight:700}'+
 'p{color:#868ca1;font-size:13px;margin:8px 0}'+
 '.pv{margin-top:16px;padding:14px;border-radius:12px;font-size:15px;line-height:1.4}'+
 '.pv.good{background:#12312b;color:#7ff0d8}.pv.bad{background:#3a1b1b;color:#ffb3b3}.pv.wait{background:#1a1e2b;color:#cfd3e2}'+
 'input[type=password]{-webkit-text-security:disc}</style>';
function pairPage(token){
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>Mimo IPTV</title>'+PAIR_CSS+'</head><body>'+
  '<h1>Add your provider to Mimo IPTV</h1><div class="tv">'+esc(S.tv||"your TV")+'</div>'+
  '<div class="tabs"><button id="t1" class="on">Provider login</button><button id="t2">Portal (Stalker)</button></div>'+
  '<label>Type the 4 digit code shown on your TV</label><input id="code" class="code" inputmode="numeric" maxlength="4" autocapitalize="off" autocomplete="off">'+
  '<div id="p1">'+
    '<label>Name</label><input id="name" value="My provider" autocapitalize="off">'+
    '<label>Server (host or http://host)</label><input id="server" inputmode="url" autocapitalize="off" autocorrect="off">'+
    '<label>Port (optional)</label><input id="port" inputmode="numeric">'+
    '<label>Username</label><input id="user" autocapitalize="off" autocorrect="off">'+
    '<label>Password</label><input id="pass" type="password" autocapitalize="off" autocorrect="off">'+
  '</div>'+
  '<div id="p2" style="display:none">'+
    '<label>Name</label><input id="pname" value="My portal" autocapitalize="off">'+
    '<label>Portal address (http://host:port/c)</label><input id="portal" inputmode="url" autocapitalize="off" autocorrect="off">'+
    '<label>MAC address (as your provider registered it)</label><input id="mac" autocapitalize="off" autocorrect="off" placeholder="00:1A:79:12:34:56">'+
  '</div>'+
  '<button id="send">Send to TV</button>'+
  '<div class="pv wait" id="pv">Nothing is sent until you press Send. This page only exists on your home Wi-Fi.</div>'+
  '<p>Your TV tests what you send before it saves anything.</p>'+
  '<script>(function(){var T='+JSON.stringify(token)+',tab="xtream",pv=document.getElementById("pv");'+
  'var t1=document.getElementById("t1"),t2=document.getElementById("t2"),p1=document.getElementById("p1"),p2=document.getElementById("p2");'+
  'function pick(x){tab=x;t1.className=x==="xtream"?"on":"";t2.className=x==="stalker"?"on":"";p1.style.display=x==="xtream"?"":"none";p2.style.display=x==="stalker"?"":"none";}'+
  't1.onclick=function(){pick("xtream");};t2.onclick=function(){pick("stalker");};'+
  'if('+JSON.stringify(String(S.start||""))+'==="stalker")pick("stalker");'+
  'function v(id){var e=document.getElementById(id);return e?String(e.value||"").trim():"";}'+
  'function esc2(s){return String(s).replace(/[&<>]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;"}[c];});}'+
  'function post(body,cb){var x=new XMLHttpRequest();x.open("POST","/submit");x.setRequestHeader("content-type","application/x-www-form-urlencoded");'+
  'x.onreadystatechange=function(){if(x.readyState!==4)return;var j={};try{j=JSON.parse(x.responseText||"{}");}catch(e){}cb(x.status,j);};x.send(body);}'+
  'function watch(code){var n=0;var iv=setInterval(function(){n++;if(n>40){clearInterval(iv);return;}'+
  'var x=new XMLHttpRequest();x.open("GET","/status?t="+encodeURIComponent(T)+"&c="+encodeURIComponent(code));'+
  'x.onreadystatechange=function(){if(x.readyState!==4)return;var j={};try{j=JSON.parse(x.responseText||"{}");}catch(e){}'+
  'if(j.status==="ok"){clearInterval(iv);pv.className="pv good";pv.innerHTML="<b>&#10003; Done.</b><br>"+esc2(j.detail||"The TV saved it.");}'+
  'else if(j.status==="fail"){clearInterval(iv);pv.className="pv bad";pv.innerHTML="<b>Not added.</b><br>"+esc2(j.detail||"The TV could not use those details.")+"<br>Check them and press Send again.";}'+
  'else{pv.className="pv wait";pv.textContent="The TV is testing it...";}};x.send();},1500);}'+
  'document.getElementById("send").onclick=function(){'+
  'var c=v("code");if(c.length!==4){pv.className="pv bad";pv.textContent="Type the 4 digit code shown on the TV.";return;}'+
  'var b="t="+encodeURIComponent(T)+"&c="+encodeURIComponent(c)+"&kind="+tab;'+
  'if(tab==="stalker"){b+="&name="+encodeURIComponent(v("pname"))+"&portal="+encodeURIComponent(v("portal"))+"&mac="+encodeURIComponent(v("mac"));}'+
  'else{b+="&name="+encodeURIComponent(v("name"))+"&server="+encodeURIComponent(v("server"))+"&port="+encodeURIComponent(v("port"))+"&user="+encodeURIComponent(v("user"))+"&pass="+encodeURIComponent(v("pass"));}'+
  'pv.className="pv wait";pv.textContent="Sending to the TV...";'+
  'post(b,function(st,j){if(st===200&&j.ok){pv.textContent="The TV is testing it...";watch(c);return;}'+
  'if(j.locked){pv.className="pv bad";pv.textContent="Too many wrong codes. Start again on the TV.";return;}'+
  'if(j.wrongCode){pv.className="pv bad";pv.textContent="That code is not the one on the TV"+(j.left!==undefined?(" ("+j.left+" tries left)"):"")+".";return;}'+
  'pv.className="pv bad";pv.textContent=j.expired?"The TV stopped this page. Scan the code on the TV again.":"Something was missing. Fill the fields and press Send again.";});};'+
  '})();<\/script></body></html>';
}
function page(token){
  if(S.mode==="remote")return remotePage(token);
  if(S.mode==="login")return loginPage(token);
  if(S.mode==="pair")return pairPage(token);
  if(S.mode==="key")return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mimo IPTV</title><style>body{font-family:Arial,sans-serif;background:#0c0d12;color:#eceef5;margin:0;padding:22px}h1{font-size:24px}label{display:block;margin:14px 0 4px;color:#b4b9cb}input{width:100%;box-sizing:border-box;font-size:18px;padding:12px;border-radius:10px;border:1px solid #444;background:#161824;color:#fff}button{margin-top:22px;width:100%;font-size:20px;font-weight:700;padding:14px;border:0;border-radius:12px;background:#8d6bff;color:#fff}p{color:#868ca1;font-size:14px}</style></head><body><h1>'+esc(S.label||'Text')+' for Mimo IPTV</h1><form method="post" action="/submit"><input type="hidden" name="t" value="'+esc(token)+'"><label>'+esc(S.label||'Text')+'</label><input name="key" autocapitalize="off" autocorrect="off" required><button type="submit">Send to TV</button></form><p>Works only on your home Wi-Fi until you press Send.</p></body></html>';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mimo IPTV</title>'+
  '<style>body{font-family:Arial,sans-serif;background:#0c0d12;color:#eceef5;margin:0;padding:22px}h1{font-size:24px}label{display:block;margin:14px 0 4px;color:#b4b9cb}'+
  'input{width:100%;box-sizing:border-box;font-size:18px;padding:12px;border-radius:10px;border:1px solid #444;background:#161824;color:#fff}'+
  'button{margin-top:22px;width:100%;font-size:20px;font-weight:700;padding:14px;border:0;border-radius:12px;background:#8d6bff;color:#fff}p{color:#868ca1;font-size:14px}</style></head><body>'+
  '<h1>Add your account to Mimo IPTV</h1><form method="post" action="/submit"><input type="hidden" name="t" value="'+esc(token)+'">'+
  '<label>Name</label><input name="name" value="My provider" autocapitalize="off">'+
  '<label>Server (host or http://host)</label><input name="server" inputmode="url" autocapitalize="off" autocorrect="off" required>'+
  '<label>Port (optional)</label><input name="port" inputmode="numeric">'+
  '<label>Username</label><input name="user" autocapitalize="off" autocorrect="off" required>'+
  '<label>Password</label><input name="pass" autocapitalize="off" autocorrect="off" required>'+
  '<button type="submit">Send to TV</button></form><p>This page works only on your home Wi-Fi and only until you press Send. Nothing goes over the internet.</p></body></html>';
}
function stop(){if(module.exports.onstop)try{module.exports.onstop();}catch(e){}if(S.timer){clearTimeout(S.timer);S.timer=null;}if(S.server){try{S.server.close();}catch(e){}S.server=null;}S.queue=[];}
function json(r,code,o){r.writeHead(code,{"content-type":"application/json","cache-control":"no-store"});r.end(JSON.stringify(o));}
function handler(q,r){
  var u=require("url").parse(q.url,true);
  if(u.pathname==="/ping"){r.writeHead(204);return r.end();}
  if(q.method==="GET"&&u.pathname==="/"){
    if(u.query.t!==S.token){r.writeHead(403,{"content-type":"text/plain"});return r.end("Link expired. Scan the code on the TV again.");}
    r.writeHead(200,{"content-type":"text/html; charset=utf-8","cache-control":"no-store"});return r.end(page(S.token));
  }
  /* the phone asks how the sign-in went; the same code is required */
  if(q.method==="GET"&&u.pathname==="/status"){
    if(u.query.t!==S.token)return json(r,403,{status:"expired"});
    if(pairMode()&&String(u.query.c||"")!==S.code)return json(r,403,{status:"wrong"});
    return json(r,200,{status:S.status||"waiting",detail:S.detail||"",channels:S.channels||"",tv:S.tv||""});
  }
  if(q.method==="POST"&&u.pathname==="/cmd"){
    var b2="";q.on("data",function(c){b2+=c;if(b2.length>8000){q.destroy();}});
    q.on("end",function(){
      var f=qs.parse(b2);
      if(f.t!==S.token){r.writeHead(403,{"content-type":"application/json"});return r.end('{"ok":false}');}
      var c=String(f.c||"").slice(0,300);
      if(!c){r.writeHead(400,{"content-type":"application/json"});return r.end('{"ok":false}');}
      if(S.queue.length<40)S.queue.push(c);
      r.writeHead(200,{"content-type":"application/json","cache-control":"no-store"});r.end('{"ok":true}');
    });
    return;
  }
  if(q.method==="POST"&&u.pathname==="/submit"){
    var body="";q.on("data",function(c){body+=c;if(body.length>6000){q.destroy();}});
    q.on("end",function(){
      var f=qs.parse(body);
      if(f.t!==S.token)return json(r,403,{ok:false,expired:true});
      if(pairMode()){
        if(String(f.c||"")!==S.code){
          S.tries++;
          if(S.tries>=5){S.status="locked";S.detail="";setTimeout(stop,15000);return json(r,403,{ok:false,locked:true});}
          return json(r,403,{ok:false,wrongCode:true,left:5-S.tries});
        }
        var kind=String(f.kind||"xtream");
        if(kind==="stalker"){
          var portal=String(f.portal||"").trim().slice(0,300);
          var mac=String(f.mac||"").toUpperCase().replace(/[^0-9A-F]/g,"").slice(0,12);
          if(mac.length===12)mac=mac.replace(/(..)(?!$)/g,"$1:");
          if(!/^https?:\/\//i.test(portal))portal="http://"+portal;
          if(!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(mac)||portal.length<10)return json(r,400,{ok:false,error:"bad portal or mac"});
          S.result={kind:"stalker",portal:portal,mac:mac,name:String(f.name||"My portal").slice(0,40)};
        }else if(kind==="m3u"){
          var url=String(f.url||"").trim().slice(0,2000);
          if(!/^https?:\/\//i.test(url))return json(r,400,{ok:false,error:"bad link"});
          S.result={kind:"m3u",url:url,name:String(f.name||"").slice(0,40)};
        }else{
          var srv=String(f.server||"").trim().slice(0,200),usr=String(f.user||"").trim().slice(0,200),pwd=String(f.pass||"").slice(0,200);
          if(!srv||!usr||!pwd)return json(r,400,{ok:false,error:"missing"});
          if(!/^https?:\/\//i.test(srv))srv="http://"+srv;
          S.result={kind:"xtream",server:srv,user:usr,pass:pwd,name:String(f.name||"").slice(0,40)};
        }
        S.status="testing";S.detail="";
        return json(r,200,{ok:true});
      }
      if(S.mode==="key"&&f.t===S.token&&f.key){S.result={key:String(f.key).trim().slice(0,2000)};r.writeHead(200,{"content-type":"text/html; charset=utf-8"});r.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:Arial;background:#0c0d12;color:#fff;padding:30px"><h1 style="color:#33d6c5">&#10003; Received by your TV</h1><p style="font-size:20px">'+S.result.key.length+' characters arrived. Look at the TV: it should say Key saved.</p></body>');setTimeout(stop,8000);return;}
      if(f.t!==S.token||!f.server||!f.user||!f.pass){r.writeHead(400,{"content-type":"text/html; charset=utf-8"});return r.end('<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:Arial;background:#0c0d12;color:#fff;padding:30px"><h1 style="color:#ff7b7b">Not received</h1><p>Missing details or the link expired. Scan the code on the TV again.</p></body>');}
      S.result={name:String(f.name||"My provider").slice(0,40),server:String(f.server).trim(),port:String(f.port||"").trim(),user:String(f.user),pass:String(f.pass)};
      r.writeHead(200,{"content-type":"text/html; charset=utf-8"});r.end('<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:Arial;background:#0c0d12;color:#fff;padding:30px"><h2>Sent. Look at your TV.</h2></body>');
      setTimeout(stop,3000);
    });
    return;
  }
  r.writeHead(404);r.end();
}
function start(cb,mode,label,start){
  stop();S.mode=mode||"";S.label=String(label||"").slice(0,40);S.token=crypto.randomBytes(9).toString("hex");S.result=null;
  S.start=String(start||"");S.tries=0;S.status="";S.detail="";S.channels="";S.paired=false;
  S.tv=pairMode()?String(label||"your TV").slice(0,40):"";
  S.code=pairMode()?String(1000+Math.floor(Math.random()*9000)):"";
  var port=8765,tries=0,ip=lanIp();
  if(!ip)return cb({error:"The TV has no home network address. Check Wi-Fi or cable."});
  var tryListen=function(){
    var srv=http.createServer(handler);
    srv.on("error",function(e){if(tries++<10){port++;tryListen();}else cb({error:"Could not open a port: "+e.message});});
    srv.listen(port,"0.0.0.0",function(){
      S.server=srv;S.port=port;
      S.timer=setTimeout(stop,S.mode==="remote"?6*60*60*1000:600000);
      var res={ip:ip,port:port,token:S.token,url:"http://"+ip+":"+port+"/?t="+S.token,code:S.code,tv:S.tv},fin=false;
      var done=function(ok,why){if(fin)return;fin=true;res.selfTest=ok;if(why)res.selfWhy=String(why).slice(0,80);cb(res);};
      try{var rq=http.get({host:ip,port:port,path:"/ping",timeout:2500},function(rs){rs.resume();done(rs.statusCode===204||rs.statusCode===200);});
        rq.on("timeout",function(){try{rq.abort();}catch(e){}done(false,"timeout");});rq.on("error",function(e){done(false,e.code||e.message);});}catch(e){done(false,e.message);}
    });
  };
  tryListen();
}
/* The TV reports how its own login test went, so the phone page can end on a
   result instead of a guess. Called over the helper, not over the network. */
function report(o){
  o=o||{};
  if(o.token!==S.token)return{returnValue:false,error:"expired"};
  if(pairMode()&&String(o.code||"")!==S.code)return{returnValue:false,error:"code"};
  S.status=o.ok?("ok"):("fail");
  S.detail=String(o.detail||"").slice(0,300);
  S.channels=String(o.channels||"").slice(0,60);
  if(S.status==="ok"){S.paired=true;if(S.timer){clearTimeout(S.timer);S.timer=null;}setTimeout(stop,12000);}
  return{returnValue:true,status:S.status};
}
function poll(token){
  if(token!==S.token)return{done:false,expired:true};
  if(S.status==="locked")return{done:false,expired:true,locked:true};
  var out=S.queue.slice(0);S.queue=[];
  if(S.mode==="remote")return{done:false,cmds:out};
  if(pairMode())return S.result?{done:true,data:S.result,code:S.code}:{done:false,cmds:out};
  return S.result?{done:true,data:S.result}:{done:false,cmds:out};
}
module.exports={start:start,poll:poll,stop:stop,report:report};
