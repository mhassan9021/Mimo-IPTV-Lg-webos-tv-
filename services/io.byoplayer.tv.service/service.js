var Service=require("webos-service");
var fetcher=require("./fetcher");
var service=new Service("io.byoplayer.tv.service");
var store={},seq=0,CHUNK=200000;
service.register("fetch",function(message){
  var a=message.payload||{};
  if(!a.url||!/^https?:\/\//i.test(a.url)){message.respond({returnValue:false,error:"bad url"});return;}
  fetcher(a.url,{ua:a.ua,timeout:a.timeout,headers:a.headers},function(r){
    if(r.error){message.respond({returnValue:false,error:r.error});return;}
    var id="b"+(++seq);store[id]=r.text;setTimeout(function(){delete store[id];},120000);
    message.respond({returnValue:true,id:id,status:r.status,type:r.type,bytes:r.bytes,len:r.text.length,chunk:CHUNK,finalUrl:r.finalUrl});
  });
});
service.register("read",function(message){
  var a=message.payload||{},t=store[a.id];
  if(t==null){message.respond({returnValue:false,error:"expired"});return;}
  message.respond({returnValue:true,text:t.substr(a.offset|0,CHUNK)});
});
var unzip=require("./unzip");
/* subtitle download: fetches bytes, unpacks a ZIP (SubDL) and hands back base64 of the first .srt/.vtt */
service.register("subfetch",function(message){
  var a=message.payload||{};
  if(!a.url||!/^https?:\/\//i.test(a.url)){message.respond({returnValue:false,error:"bad url"});return;}
  fetcher(a.url,{ua:a.ua||"Mimo-IPTV/0.7",timeout:a.timeout||20000,maxBytes:8*1024*1024},function(r){
    if(r.error){message.respond({returnValue:false,error:r.error});return;}
    if(r.status>=400){message.respond({returnValue:false,error:"Subtitle server answered "+r.status});return;}
    var b=r.buf;
    if(b.length>3&&b[0]===0x50&&b[1]===0x4b){try{b=unzip.firstSubtitle(b);}catch(e){message.respond({returnValue:false,error:"zip: "+e.message});return;}}
    var id="b"+(++seq),t=b.toString("base64");store[id]=t;setTimeout(function(){delete store[id];},120000);
    message.respond({returnValue:true,id:id,len:t.length,chunk:CHUNK});
  });
});
var phone=require("./phone");
var keep=null;
function keepOn(){if(keep||!service.activityManager)return;try{service.activityManager.create("mimo-phone",function(act){keep=act;});}catch(e){}}
function keepOff(){var k=keep;keep=null;try{if(k&&service.activityManager)service.activityManager.complete(k,function(){});}catch(e){}}
phone.onstop=keepOff;
service.register("phoneStart",function(message){keepOn();phone.start(function(r){if(r.error)message.respond({returnValue:false,error:r.error});else{r.returnValue=true;message.respond(r);}},(message.payload||{}).mode,(message.payload||{}).label,(message.payload||{}).start);});
service.register("phonePoll",function(message){var r=phone.poll((message.payload||{}).token);r.returnValue=true;message.respond(r);});
service.register("phoneStop",function(message){phone.stop();message.respond({returnValue:true});});
service.register("phoneReport",function(message){message.respond(phone.report(message.payload||{}));});
