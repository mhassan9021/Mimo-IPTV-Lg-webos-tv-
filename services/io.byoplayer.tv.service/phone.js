/* "Type from your phone" and the phone remote: small pages served on the home
   Wi-Fi by the TV itself. ES5 style.
   Two modes:
     key     - one-shot form, sends a TMDB key or an account to the TV
     remote  - a remote control page; every press is queued and the TV drains
               the queue on each poll, so nothing leaves the home network.
   The pairing URL carries a random token and stops working when the TV stops
   the server (10 minutes for the key form, 6 hours for the remote). */
var http=require("http"),os=require("os"),crypto=require("crypto"),qs=require("querystring");
var S={label:"",mode:"",server:null,port:0,token:"",result:null,timer:null,queue:[]};
function lanIp(){
  var n=os.networkInterfaces(),best="";
  Object.keys(n).forEach(function(k){(n[k]||[]).forEach(function(a){if(a.family==="IPv4"&&!a.internal&&!best)best=a.address;});});
  return best;
}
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
function page(token){
  if(S.mode==="remote")return remotePage(token);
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
function handler(q,r){
  var u=require("url").parse(q.url,true);
  if(u.pathname==="/ping"){r.writeHead(204);return r.end();}
  if(q.method==="GET"&&u.pathname==="/"){
    if(u.query.t!==S.token){r.writeHead(403,{"content-type":"text/plain"});return r.end("Link expired. Scan the code on the TV again.");}
    r.writeHead(200,{"content-type":"text/html; charset=utf-8","cache-control":"no-store"});return r.end(page(S.token));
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
    var body="";q.on("data",function(c){body+=c;if(body.length>5000){q.destroy();}});
    q.on("end",function(){
      var f=qs.parse(body);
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
function start(cb,mode,label){
  stop();S.mode=mode||"";S.label=String(label||"").slice(0,40);S.token=crypto.randomBytes(9).toString("hex");S.result=null;
  var port=8765,tries=0,ip=lanIp();
  if(!ip)return cb({error:"The TV has no home network address. Check Wi-Fi or cable."});
  var tryListen=function(){
    var srv=http.createServer(handler);
    srv.on("error",function(e){if(tries++<10){port++;tryListen();}else cb({error:"Could not open a port: "+e.message});});
    srv.listen(port,"0.0.0.0",function(){
      S.server=srv;S.port=port;
      S.timer=setTimeout(stop,S.mode==="remote"?6*60*60*1000:600000);
      var res={ip:ip,port:port,token:S.token,url:"http://"+ip+":"+port+"/?t="+S.token},fin=false;
      var done=function(ok,why){if(fin)return;fin=true;res.selfTest=ok;if(why)res.selfWhy=String(why).slice(0,80);cb(res);};
      try{var rq=http.get({host:ip,port:port,path:"/ping",timeout:2500},function(rs){rs.resume();done(rs.statusCode===204||rs.statusCode===200);});
        rq.on("timeout",function(){try{rq.abort();}catch(e){}done(false,"timeout");});rq.on("error",function(e){done(false,e.code||e.message);});}catch(e){done(false,e.message);}
    });
  };
  tryListen();
}
function poll(token){
  if(token!==S.token)return{done:false,expired:true};
  var out=S.queue.slice(0);S.queue=[];
  if(S.mode==="remote")return{done:false,cmds:out};
  return S.result?{done:true,data:S.result}:{done:false,cmds:out};
}
module.exports={start:start,poll:poll,stop:stop};
