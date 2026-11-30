/* Tests the phone page itself, the way a phone would use it: start the helper
   in remote mode, load the page over HTTP, press buttons, and check that the
   TV-side poll receives exactly those presses. */
var http=require("http");
var phone=require("/tmp/mimo-iptv/services/io.byoplayer.tv.service/phone.js");
function req(method,path,body){
  return new Promise(function(res,rej){
    var u=new URL(path);
    var r=http.request({host:u.hostname,port:u.port,path:u.pathname+u.search,method:method,headers:body?{"content-type":"application/x-www-form-urlencoded"}:{}},function(rs){
      var d="";rs.on("data",function(c){d+=c;});rs.on("end",function(){res({status:rs.statusCode,body:d});});
    });
    r.on("error",rej);if(body)r.write(body);r.end();
  });
}
phone.start(function(info){
  if(info.error){console.log("NOSTART",info.error);process.exit(0);}
  console.log("START",JSON.stringify({ip:info.ip,port:info.port,url:info.url.replace(/\?t=.*/,"?t=***")}));
  var base="http://"+info.ip+":"+info.port;
  (async function(){
    var page=await req("GET",info.url);
    console.log("PAGE",JSON.stringify({status:page.status,len:page.body.length,
      hasPad:/data-c="up"/.test(page.body)&&/data-c="ok"/.test(page.body)&&/data-c="back"/.test(page.body),
      hasText:/id="t"/.test(page.body),hasVol:/data-c="volup"/.test(page.body)}));
    var bad=await req("GET",base+"/?t=wrong");
    console.log("BADTOKEN",bad.status);
    for(var c of ["up","ok","back","text:hello there","volup"]){
      var r=await req("POST",base+"/cmd","t="+encodeURIComponent(info.token)+"&c="+encodeURIComponent(c));
      if(r.status!==200)console.log("POSTFAIL",c,r.status);
    }
    var p1=phone.poll(info.token);
    console.log("POLL1",JSON.stringify(p1.cmds));
    var p2=phone.poll(info.token);
    console.log("POLL2",JSON.stringify(p2.cmds));
    var p3=phone.poll("wrong");
    console.log("POLLWRONG",JSON.stringify(p3));
    phone.stop();
    var after=await req("POST",base+"/cmd","t="+encodeURIComponent(info.token)+"&c=up").catch(function(e){return{status:"closed"};});
    console.log("AFTERSTOP",after.status);
  })().catch(function(e){console.log("FATAL",e.message);process.exit(1);});
},'remote','Mimo remote');
