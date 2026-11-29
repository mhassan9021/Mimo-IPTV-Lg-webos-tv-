/* Plain Node fetch with chosen User-Agent. No CORS, follows redirects, unpacks gzip. ES5 style. */
var http=require("http"),https=require("https"),zlib=require("zlib"),urlm=require("url");
function get(u,opt,hops,cb){
  var p;try{p=urlm.parse(u);}catch(e){return cb({error:"bad url"});}
  var lib=p.protocol==="https:"?https:http;
  var done=false,finish=function(r){if(done)return;done=true;cb(r);};
  var hdrs={"User-Agent":opt.ua||"VLC/3.0.18 LibVLC/3.0.18","Accept":"*/*","Accept-Encoding":"gzip, deflate","Connection":"close"};
  if(opt.headers){for(var hk in opt.headers){if(Object.prototype.hasOwnProperty.call(opt.headers,hk)&&opt.headers[hk]!=null)hdrs[hk]=String(opt.headers[hk]);}}
  var req=lib.request({protocol:p.protocol,hostname:p.hostname,port:p.port,path:p.path,method:"GET",rejectUnauthorized:false,
    headers:hdrs},function(res){
    if(res.statusCode>=300&&res.statusCode<400&&res.headers.location&&hops<5){
      res.resume();return get(urlm.resolve(u,res.headers.location),opt,hops+1,finish);
    }
    var chunks=[],size=0,max=opt.maxBytes||60*1024*1024;
    var stream=res,enc=(res.headers["content-encoding"]||"").toLowerCase();
    if(enc==="gzip")stream=res.pipe(zlib.createGunzip());else if(enc==="deflate")stream=res.pipe(zlib.createInflate());
    stream.on("data",function(c){size+=c.length;if(size>max){req.abort();return finish({error:"too large"});}chunks.push(c);});
    stream.on("end",function(){var b=Buffer.concat(chunks);
      if(b.length>1&&b[0]===0x1f&&b[1]===0x8b){try{b=zlib.gunzipSync(b);}catch(e){}}
      finish({buf:b,status:res.statusCode,type:res.headers["content-type"]||"",bytes:b.length,text:b.toString("utf8"),finalUrl:u});});
    stream.on("error",function(e){finish({error:String(e&&e.message||e)});});
  });
  req.setTimeout(opt.timeout||15000,function(){req.abort();finish({error:"timeout"});});
  req.on("error",function(e){finish({error:String(e&&e.message||e)});});
  req.end();
}
module.exports=function(url,opt,cb){get(url,opt||{},0,cb);};
