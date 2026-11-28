/* Minimal ZIP reader: returns the first .srt (else .vtt) entry. Stored or deflate. ES5 style. */
var zlib=require("zlib");
exports.firstSubtitle=function(b){
  var e=-1,i;
  for(i=b.length-22;i>=Math.max(0,b.length-65600);i--){if(b.readUInt32LE(i)===0x06054b50){e=i;break;}}
  if(e<0)throw new Error("not a zip");
  var n=b.readUInt16LE(e+10),off=b.readUInt32LE(e+16),list=[];
  for(i=0;i<n;i++){
    if(b.readUInt32LE(off)!==0x02014b50)break;
    var nl=b.readUInt16LE(off+28),xl=b.readUInt16LE(off+30),cl=b.readUInt16LE(off+32);
    list.push({method:b.readUInt16LE(off+10),csize:b.readUInt32LE(off+20),lho:b.readUInt32LE(off+42),name:b.toString("utf8",off+46,off+46+nl)});
    off+=46+nl+xl+cl;
  }
  var pick=null;
  list.forEach(function(x){if(!pick&&/\.srt$/i.test(x.name))pick=x;});
  list.forEach(function(x){if(!pick&&/\.vtt$/i.test(x.name))pick=x;});
  if(!pick)throw new Error("no .srt inside");
  var h=pick.lho,start=h+30+b.readUInt16LE(h+26)+b.readUInt16LE(h+28),data=b.slice(start,start+pick.csize);
  if(pick.method===0)return data;
  if(pick.method===8)return zlib.inflateRawSync(data);
  throw new Error("unsupported zip method");
};
