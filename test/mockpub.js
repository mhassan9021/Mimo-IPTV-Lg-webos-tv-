// Publish-safe demo server: invented titles, generated art, demo live feed. For screenshots only.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||8099, H='http://127.0.0.1:'+PORT;
const AC={'access-control-allow-origin':'*'};
const lcats=['News','Sports','Kids','Movies','Docs'];
const chans=[["News 24",1],["Stadium",2],["Kids Club",3],["Silver Screen",4],["Docu World",5],["Music Wire",6],["Travel Lens",7],["Kitchen Live",8],["Reel Classics",9],["Weather Eye",10],["Junior",11],["Motoring Now",12]];
const movies=[["The Last Harbor",1,"8.2"],["Iron Valley",2,"7.4"],["The Glass Tide",3,"7.9"],["Echoes of Mara",4,"8.6"],["The Winter Cartographer",5,"7.1"],["Sands of Kemmet",6,"6.8"],["A Quiet Rebellion",7,"7.7"],["The Night Ferry",8,"8.0"],["Static",9,"6.5"],["The Long Way North",10,"7.3"],["Honey and Rust",11,"6.9"],["The Deep Field",12,"8.4"]];
const genres={1:"Drama",2:"Action",3:"Thriller",4:"Sci-Fi",5:"Adventure",6:"Adventure",7:"Drama",8:"Mystery",9:"Sci-Fi",10:"Adventure",11:"Romance",12:"Documentary"};
const plots={1:"A ferry pilot returns to the harbor town she left behind, and finds the past moored exactly where she left it.",2:"Two estranged brothers run the family trucking route through a valley that wants them gone.",3:"A tide engineer notices the sea keeping a schedule no one taught it.",4:"A radio astronomer answers a signal that answers back in her own voice.",5:"Mapping the last unmapped valley costs him the map, the mule, and almost the truth.",6:"An archaeologist races a sandstorm to a city the desert has kept for three thousand years.",7:"A librarian reshelves the same book every night. Someone keeps moving it for a reason.",8:"The midnight crossing takes fifty minutes. Tonight something came aboard at minute thirty.",9:"After the broadcast ends, the static keeps talking. A sound technician starts listening.",10:"Four seasons, one bicycle, and the road that decides who he becomes.",11:"A beekeeper and a mechanic share a fence, a harvest, and a slow-burning feud.",12:"A year inside the world's deepest radio telescope field, and the people who listen to it."};
const series=[["Harbour Line",1,"8.1"],["The Meridian Club",2,"7.6"],["Second Shift",3,"7.9"],["Northgate",4,"8.3"],["The Antenna Farm",5,"7.2"],["Low Country",6,"7.8"]];
const nownext={"News 24":["Morning Briefing","World at Noon"],"Stadium":["Matchday Warm-Up","Premier Clash: Halverston vs Port Adel"],"Kids Club":["Cartoon Morning","Pip and the Lighthouse"],"Silver Screen":["Classic Matinee","The Glass Tide"],"Docu World":["The Deep Field","Wild Rivers"],"Music Wire":["Acoustic Sessions","Night Mix"],"Travel Lens":["Hidden Coasts","Night Trains of the North"],"Kitchen Live":["Market Fresh","Sunday Roast"],"Reel Classics":["Golden Hour Cinema","Noir After Dark"],"Weather Eye":["National Forecast","Storm Watch"],"Junior":["Sing-Along Club","Bedtime Stories"],"Motoring Now":["Track Test","Garage Rescue"]};
const J=(r,o)=>{r.writeHead(200,{'content-type':'application/json',...AC});r.end(JSON.stringify(o));};
const b64=s=>Buffer.from(s).toString('base64');
http.createServer((q,r)=>{
 const u=new URL(q.url,H);
 if(u.pathname.startsWith('/art/')){const f=path.join(__dirname,'pubart',path.basename(u.pathname));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':'image/png',...AC});return fs.createReadStream(f).pipe(r);}
 const parts=u.pathname.split('/');
 if(parts[1]==='live'&&parts.length>=5){r.writeHead(302,{location:H+'/live/live.m3u8'});return r.end();}
 if(parts[1]==='movie'&&parts.length>=5){r.writeHead(302,{location:H+'/movie.mp4'});return r.end();}
 if(parts[1]==='series'&&parts.length>=5){r.writeHead(302,{location:H+'/movie.mp4'});return r.end();}
 if(u.pathname.startsWith('/live/')){const f=path.join(__dirname,'pubmedia',path.basename(u.pathname));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  const t=f.endsWith('.m3u8')?'application/vnd.apple.mpegurl':'video/mp2t';r.writeHead(200,{'content-type':t,...AC});return fs.createReadStream(f).pipe(r);}
 if(u.pathname==='/movie.mp4'){const f=path.join(__dirname,'media','movie.mp4');if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  const st=fs.statSync(f),rg=q.headers.range;
  if(rg){const m=/bytes=(\d+)-(\d*)/.exec(rg),a=+m[1],b=m[2]?+m[2]:st.size-1;r.writeHead(206,{'content-type':'video/mp4','content-range':`bytes ${a}-${b}/${st.size}`,'accept-ranges':'bytes','content-length':b-a+1,...AC});return fs.createReadStream(f,{start:a,end:b}).pipe(r);}
  r.writeHead(200,{'content-type':'video/mp4','content-length':st.size,'accept-ranges':'bytes',...AC});return fs.createReadStream(f).pipe(r);}
 if(u.pathname==='/player_api.php'){const a=u.searchParams.get('action');
  if(u.searchParams.get('password')!=='pw') return J(r,{user_info:{auth:0}});
  if(!a) return J(r,{user_info:{auth:1,status:'Active',exp_date:'1798761600',max_connections:'2'},server_info:{timezone:'Africa/Cairo'}});
  if(a==='get_live_categories') return J(r,lcats.map((n,i)=>({category_id:String(i+1),category_name:n})));
  if(a==='get_live_streams') return J(r,chans.map((c,i)=>({stream_id:100+i,name:c[0],stream_icon:H+'/art/ch'+c[1]+'.png',category_id:String(i%lcats.length+1),epg_channel_id:'ch'+c[1]})));
  if(a==='get_short_epg'){const sid=+u.searchParams.get('stream_id'),nm=chans[sid-100]?chans[sid-100][0]:'News 24',nn=nownext[nm],now=Math.floor(Date.now()/1000);
   return J(r,{epg_listings:[{id:'1',epg_id:'1',title:b64(nn[0]),description:b64('Live now on '+nm+'.'),start_timestamp:String(now-1800),stop_timestamp:String(now+1800),now_playing:1,has_archive:0},{id:'2',epg_id:'1',title:b64(nn[1]),description:b64('Coming up next on '+nm+'.'),start_timestamp:String(now+1800),stop_timestamp:String(now+5400),now_playing:0,has_archive:0}]});}
  if(a==='get_vod_categories') return J(r,[{category_id:'1',category_name:'Drama'},{category_id:'2',category_name:'Action & Adventure'},{category_id:'3',category_name:'Sci-Fi & Mystery'}]);
  if(a==='get_vod_streams') return J(r,movies.map((m,i)=>({stream_id:200+i,name:m[0],stream_icon:H+'/art/m'+m[1]+'.png',category_id:String(m[1]%3+1),container_extension:'mp4',rating:m[2],added:String(1700000000+i*86400*9)})));
  if(a==='get_vod_info'){const sid=+u.searchParams.get('vod_id'),m=movies[sid-200]||movies[0];
   return J(r,{info:{plot:plots[m[1]],genre:genres[m[1]],releasedate:String(2022+(m[1]%4))+'-05-01',rating:m[2],duration:'01:45:00',backdrop_path:[H+'/art/m'+m[1]+'.png']},movie_data:{stream_id:sid,name:m[0],container_extension:'mp4'}});}
  if(a==='get_series_categories') return J(r,[{category_id:'1',category_name:'Drama'},{category_id:'2',category_name:'Mystery & Crime'}]);
  if(a==='get_series') return J(r,series.map((s,i)=>({series_id:300+i,name:s[0],cover:H+'/art/s'+s[1]+'.png',category_id:String(s[1]%2+1),rating:s[2],last_modified:String(1700000000+i*86400*20)})));
  if(a==='get_series_info'){const sid=+u.searchParams.get('series_id'),s=series[sid-300]||series[0];
   const ep=(n,t,plot)=>({id:900+n,episode_num:n,title:'S1 E0'+n+' '+t,container_extension:'mp4',info:{rating:'8.'+n,duration:'00:4'+n+':10',plot:plot}});
   return J(r,{info:{plot:'Season one of '+s[0]+'. An invented demo series with generated artwork.',genre:'Drama',releaseDate:'2024-01-01',rating:s[2],cover:H+'/art/s'+s[1]+'.png',backdrop_path:[H+'/art/s'+s[1]+'.png']},episodes:{1:[ep(1,'Pilot','The crew meets for the first time.'),ep(2,'Crosswinds','A small job turns bigger than planned.'),ep(3,'Low Water','An old debt comes due.')]}});}
 }
 r.writeHead(404);r.end();
}).listen(PORT,'127.0.0.1',()=>console.log('mockpub on '+PORT));
