/* "Type from your phone": a tiny one-shot web page served on the home Wi-Fi. ES5 style. */
var http=require("http"),os=require("os"),crypto=require("crypto"),qs=require("querystring");
var S={label:"",mode:"",server:null,port:0,token:"",result:null,timer:null};
function lanIp(){
  var n=os.networkInterfaces(),best="";
  Object.keys(n).forEach(function(k){(n[k]||[]).forEach(function(a){if(a.family==="IPv4"&&!a.internal&&!best)best=a.address;});});
  return best;
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function page(token){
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
function stop(){if(S.timer){clearTimeout(S.timer);S.timer=null;}if(S.server){try{S.server.close();}catch(e){}S.server=null;}}
function handler(q,r){
  var u=require("url").parse(q.url,true);
  if(q.method==="GET"&&u.pathname==="/"){
    if(u.query.t!==S.token){r.writeHead(403,{"content-type":"text/plain"});return r.end("Link expired. Scan the code on the TV again.");}
    r.writeHead(200,{"content-type":"text/html; charset=utf-8","cache-control":"no-store"});return r.end(page(S.token));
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
    srv.listen(port,"0.0.0.0",function(){S.server=srv;S.port=port;S.timer=setTimeout(stop,600000);cb({ip:ip,port:port,token:S.token,url:"http://"+ip+":"+port+"/?t="+S.token});});
  };
  tryListen();
}
function poll(token){if(token!==S.token)return{done:false,expired:true};return S.result?{done:true,data:S.result}:{done:false};}
module.exports={start:start,poll:poll,stop:stop};
