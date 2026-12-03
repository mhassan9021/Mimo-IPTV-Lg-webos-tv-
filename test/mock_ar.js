// Local mock IPTV server for testing only: M3U + Xtream API with synthetic placeholder entries.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=+process.env.PORT||8099, H='http://127.0.0.1:'+PORT;
const cats=['News','Sports','Kids'], vcats=['Action','Drama','Kids VOD'], scats=['Comedy','Drama Series'];
const pal=[['#ff7e5f','#6a1b9a'],['#36d1dc','#5b247a'],['#f7971e','#b21f1f'],['#56ab2f','#134e5e'],['#614385','#516395'],['#ee0979','#ff6a00']];
const svg=(t,n)=>{const [c1,c2]=pal[n%pal.length];
 const title=String(t).replace(/[<&>]/g,'');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><defs><linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="v" cx="0.5" cy="0.38" r="0.75"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs><rect width="600" height="900" fill="url(#g)"/><circle cx="300" cy="340" r="210" fill="#ffffff18"/><circle cx="300" cy="340" r="120" fill="#ffffff22"/><path d="M0 640 L600 560 L600 900 L0 900 Z" fill="#00000033"/><rect width="600" height="900" fill="url(#v)"/></svg>`;};
const PM=!!process.env.MOCK_PROMO;
const LNAMES={News:['News Now','Al Youm','News 24','World Report'],Sports:['Sport 1','Sport 2','Match Day','Arena'],Kids:['Kids TV','Cartoon Land','Little Star','Play Time']};
const MNAMES=['The Last Ride','Desert Road','Midnight Train','The Gardener','North Sea','Silent River','The Inheritance','Gold Coast','Wilderness','The Negotiator','Second Wind','Blue Hour','Paper Moon','Iron Coast','The Long Wait','Harbour Lights','Dry Season','The Quiet Hour','River Stone','Last Light','Black Sand','The Return','High Water','Open Road'];
const MPLOTS=['بعد سنوات من الاعتزال، يعود لاعب قديم إلى مدينته لمواجهة ماضيه في مباراة لا تحتمل الخسارة.',
 'رحلة عبر الصحراء تتحول إلى مطاردة حين يجد ثلاثة غرباء خريطة لا تخصهم.',
 'قطار ليلي واحد، اثنا عشر راكبا، ولا أحد يعترف بما رآه في العربة الأخيرة.',
 'بستاني هادئ يعرف أسرار كل بيت في الحي، ويقرر أن يستخدمها مرة واحدة.',
 'جزيرة في بحر شمالي بارد، وعائلة تعود إليها بعد عشرين عاما لتقسم ما بقي.'];

function m3u(){let s='#EXTM3U\n';
 for(let i=1;i<=45;i++) s+=`#EXTINF:-1 tvg-logo="${H}/logo/L${i}.svg" group-title="${cats[i%3]}",Channel ${i}\n${H}/media/live.m3u8\n`;
 for(let i=1;i<=60;i++) s+=`#EXTINF:-1 tvg-logo="${H}/logo/M${i}.svg" group-title="Movies ${i<=50?'Action':'Drama'}",Movie ${i}\n${i===2?'#EXTVLCOPT:sub-file='+H+'/media/side_en.srt\n':''}${i===3?'#EXTVLCOPT:sub-file='+H+'/media/side_ar_cp1256.srt\n':''}${i===1?H+'/media/multi.m3u8':H+'/media/movie.mp4'}\n`;
 return s;}
const J=(r,o)=>{r.writeHead(200,{'content-type':'application/json',...(process.env.NOCORS?{}:{'access-control-allow-origin':'*'})});r.end(JSON.stringify(o));};
http.createServer((q,r)=>{const u=new URL(q.url,H);
 if(u.pathname==='/list.m3u'){r.writeHead(200,{...(process.env.NOCORS?{}:{'access-control-allow-origin':'*'})});return r.end(m3u());}
 if(u.pathname.startsWith('/logo/')){r.writeHead(200,{'content-type':'image/svg+xml',...(process.env.NOCORS?{}:{'access-control-allow-origin':'*'})});{const nm=path.basename(u.pathname,'.svg');return r.end(svg(nm,(nm.charCodeAt(0)+parseInt(nm.slice(1))||0)));}}
 if(u.pathname.startsWith('/media/')){const f=path.join(__dirname,'media',path.basename(u.pathname));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  const t=f.endsWith('.m3u8')?'application/vnd.apple.mpegurl':f.endsWith('.ts')?'video/mp2t':f.endsWith('.vtt')?'text/vtt':f.endsWith('.srt')?'application/x-subrip':'video/mp4';
  const st=fs.statSync(f),rg=q.headers.range;
  if(rg){const m=/bytes=(\d+)-(\d*)/.exec(rg),a=+m[1],b=m[2]?+m[2]:st.size-1;r.writeHead(206,{'content-type':t,'content-range':`bytes ${a}-${b}/${st.size}`,'accept-ranges':'bytes','content-length':b-a+1,...(process.env.NOCORS?{}:{'access-control-allow-origin':'*'})});return fs.createReadStream(f,{start:a,end:b}).pipe(r);}
  r.writeHead(200,{'content-type':t,'content-length':st.size,'accept-ranges':'bytes',...(process.env.NOCORS?{}:{'access-control-allow-origin':'*'})});return fs.createReadStream(f).pipe(r);}
 /* 0.9.78: a stand-in for TVMaze so the episode fill can be tested offline.
    The app is pointed here with window.__tvmazeBase. */
 if(u.pathname==='/tvmaze/search/shows') return J(r,[{score:1,show:{id:1,name:'The Fresh Prince of Bel-Air'}}]);
 if(u.pathname==='/tvmaze/shows/1/episodes'){const out=[];for(let s=1;s<=6;s++){for(let i=1;i<=(s===1?24:12);i++){const n=(s*13+i)%6;out.push({season:s,number:i,name:'Filled Name '+s+'x'+i,summary:'<p>Season '+s+', episode '+i+': the family gets into trouble over a small thing and sorts it out together.</p>',image:{medium:H+'/logo/T'+n+'.svg',original:H+'/logo/T'+n+'.svg'}});}}return J(r,out);}
 if(u.pathname==='/player_api.php'){const a=u.searchParams.get('action');
  if(u.searchParams.get('password')!=='pw') return J(r,{user_info:{auth:0}});
  if(!a) return J(r,{user_info:{auth:1,status:'Active'}});
  if(a==='get_live_categories') return J(r,cats.map((n,i)=>({category_id:String(i),category_name:PM?['أخبار','رياضة','أطفال'][i]:n})));
  if(a==='get_live_streams') return J(r,Array.from({length:PM?7:30},(_,i)=>({stream_id:100+i,name:PM?LNAMES[cats[i%3]][Math.floor(i/3)%4]:'XLive '+(i+1),stream_icon:H+'/logo/L'+i+'.svg',category_id:String(i%3)})));
  if(a==='get_vod_categories') return J(r,vcats.map((n,i)=>({category_id:String(i),category_name:PM?['أكشن','دراما','أطفال'][i]:n})));
  /* 0.9.68: a category the flat list leaves out (Kids VOD) and a per-category
     request, so the category browser can be tested. */
  if(a==='get_vod_streams'){const cid=u.searchParams.get('category_id');
   if(cid==='2') return J(r,Array.from({length:4},(_,i)=>({stream_id:400+i,name:'Kids Movie '+(i+1),stream_icon:H+'/logo/M'+i+'.svg',category_id:'2',container_extension:'mp4',rating:'7.0',added:'1700000000'})));
   const all=Array.from({length:20},(_,i)=>({stream_id:200+i,name:PM?MNAMES[i%MNAMES.length]:'XMovie '+(i+1),stream_icon:H+'/logo/M'+i+'.svg',category_id:String(i%2),container_extension:'mp4',rating:String((i*37%90)/10),added:String(1700000000+i*1000)}));
   return J(r,cid?all.filter(x=>x.category_id===cid):all);}
  if(a==='get_series_categories') return J(r,scats.map((n,i)=>({category_id:String(i),category_name:n})));
  if(a==='get_series'){const cid=u.searchParams.get('category_id');
   if(cid==='1') return J(r,Array.from({length:3},(_,i)=>({series_id:500+i,name:'Drama Series '+(i+1),cover:H+'/logo/S'+i+'.svg',category_id:'1',rating:'8.0',last_modified:'1700000000'})));
   const all=Array.from({length:8},(_,i)=>({series_id:300+i,name:i===1?'Breaking Bad':'XSeries '+(i+1),cover:H+'/logo/S'+i+'.svg',category_id:'0',rating:String(5+i/2),last_modified:String(1700000000+i*5000)}));
   /* 0.9.78: a six season series with a long name, generic episode names and no
      plots or stills, so the episode list can be tested the way his provider
      sends data. */
   all.push({series_id:320,name:'The Fresh Prince of Bel-Air',cover:H+'/logo/S2.svg',category_id:'0',rating:'8.1',last_modified:'1700000000'});
   all.push({series_id:310,name:'Percy Jackson and the Olympians',cover:H+'/logo/S3.svg',category_id:'0',rating:'8.2',last_modified:'1700000000'});
   all.push({series_id:330,name:'يوميات ونيس',cover:H+'/logo/S4.svg',category_id:'0',rating:'8.0',last_modified:'1700000000'});
   return J(r,cid?all.filter(x=>x.category_id===cid):all);}
  if(a==='get_vod_info'){
    const vid=u.searchParams.get('vod_id');
    /* 0.9.33: 200 carries the full provider detail set (cast, rating, trailer);
       201 carries none of it, so the TMDB gap-filling path can be tested. */
    if(vid==='200'){if(PM)return J(r,{info:{plot:MPLOTS[2],genre:'دراما',releasedate:'2024-05-01',rating:'7.9',duration:'01:45:00',backdrop_path:[]}});return J(r,{info:{plot:'A synthetic test plot used only by the mock server. It shows how the description area looks when a provider supplies one.',genre:'Action, Test',releasedate:'2024-05-01',rating:'7.9',duration:'01:45:00',director:'Taylor Sheridan',cast:'Sylvester Stallone, Martin Starr, Jay Will, Vincent Piazza, Andrea Savage, Chris Calderon, Garrett Hedlund',youtube_trailer:'hX9wOZ7j5lQ',backdrop_path:[]}});}
    if(PM){const k=(parseInt(vid,10)-200+MPLOTS.length)%MPLOTS.length;return J(r,{info:{plot:MPLOTS[k],genre:'دراما',releasedate:'2024-05-01',rating:'7.6',duration:'01:45:00',backdrop_path:[]}});}
    return J(r,{info:{plot:'Provider sent the plot only: no cast, no rating and no trailer.',genre:'Action, Test',releasedate:'2024-05-01',rating:'0',duration:'01:45:00',backdrop_path:[]}});
  }
  if(a==='get_series_info'&&process.env.MOCK_CLEAN==='1'){const sid=u.searchParams.get('series_id');const ep={};for(let s=1;s<=3;s++){ep[s]=Array.from({length:5},(_,i)=>({id:+sid*1000+s*100+i+1,episode_num:i+1,title:'Episode '+(i+1),container_extension:'mp4',info:{duration:'2400'}}));}return J(r,{info:{plot:'Clean panel: every episode carries its own id.',rating:'8.0'},episodes:ep});}
  if(a==='get_series_info'&&u.searchParams.get('series_id')==='330'){
    const ep={};
    for(let s=1;s<=8;s++){const n=s===5?30:12;ep[s]=Array.from({length:n},(_,i)=>({id:5000+s*100+i,episode_num:i+1,title:'',container_extension:'mp4',info:{duration:'3120'}}));}
    return J(r,{info:{plot:'',genre:'Comedy, Drama, Family',releaseDate:'1994-01-01',rating:'8.0'},episodes:ep});
  }
  if(a==='get_series_info'){
    const sid=u.searchParams.get('series_id');
    if(sid==='320'){const ep={};for(let s=1;s<=6;s++){ep[s]=Array.from({length:s===1?24:12},(_,i)=>({id:1000+s*100+i,episode_num:i+1,title:'Episode '+(i+1),container_extension:'mp4',info:{duration:'1380',plot:'حلقة تجريبية بالعربية لفحص البطاقة الكبيرة: يتشاور محمد مع قادة الجيش قبل المعركة، ويشرح خطته في مجلس طويل يوضح كيف يظهر الوصف حين يرسل المزوّد نصاً عربياً كاملاً بدل أن يتركه فارغاً كما يفعل الآن.'}}));}return J(r,{info:{plot:'Six seasons from the provider: generic episode names, no plots, no stills.',rating:'8.1'},episodes:ep});}
    if(sid==='310') return J(r,{info:{plot:'Fourteen episodes in one season.',genre:'Drama',releaseDate:'2023-01-01',rating:'8.2',backdrop_path:[]},episodes:{1:[{id:921,episode_num:1,title:'I Become Lord of the Bathroom and Then Everything Goes Wrong All At Once, Which Is Exactly What Happens Next',container_extension:'mp4',info:{rating:'8.1',duration:'2400',plot:'A long plot line for episode 1 that must wrap inside the row instead of being clipped at the edges of the frame. Percy is expelled from school, unwraps a world of gods and monsters, and has to decide whether to stay in the camp he barely understands or go home to a mother he may never see again.'}},{id:922,episode_num:2,title:'Long season episode 2',container_extension:'mp4',info:{rating:'8.2',duration:'2400',plot:'A long plot line for episode 2 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:923,episode_num:3,title:'Long season episode 3',container_extension:'mp4',info:{rating:'8.3',duration:'2400',plot:'A long plot line for episode 3 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:924,episode_num:4,title:'Long season episode 4',container_extension:'mp4',info:{rating:'8.4',duration:'2400',plot:'A long plot line for episode 4 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:925,episode_num:5,title:'Long season episode 5',container_extension:'mp4',info:{rating:'8.5',duration:'2400',plot:'A long plot line for episode 5 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:926,episode_num:6,title:'Long season episode 6',container_extension:'mp4',info:{rating:'8.6',duration:'2400',plot:'A long plot line for episode 6 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:927,episode_num:7,title:'Long season episode 7',container_extension:'mp4',info:{rating:'8.7',duration:'2400',plot:'A long plot line for episode 7 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:928,episode_num:8,title:'Long season episode 8',container_extension:'mp4',info:{rating:'8.8',duration:'2400',plot:'A long plot line for episode 8 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:929,episode_num:9,title:'Long season episode 9',container_extension:'mp4',info:{rating:'8.9',duration:'2400',plot:'A long plot line for episode 9 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:930,episode_num:10,title:'Long season episode 10',container_extension:'mp4',info:{rating:'8.10',duration:'2400',plot:'A long plot line for episode 10 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:931,episode_num:11,title:'Long season episode 11',container_extension:'mp4',info:{rating:'8.11',duration:'2400',plot:'A long plot line for episode 11 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:932,episode_num:12,title:'Long season episode 12',container_extension:'mp4',info:{rating:'8.12',duration:'2400',plot:'A long plot line for episode 12 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:933,episode_num:13,title:'Long season episode 13',container_extension:'mp4',info:{rating:'8.13',duration:'2400',plot:'A long plot line for episode 13 that must wrap inside the row instead of being clipped at the edges of the frame.'}},{id:934,episode_num:14,title:'Long season episode 14',container_extension:'mp4',info:{rating:'8.14',duration:'2400',plot:'A long plot line for episode 14 that must wrap inside the row instead of being clipped at the edges of the frame.'}}]}});
    /* 0.9.88 repro shapes: some panels put the series id in `id` and the real
       episode stream id in `episode_id`; some send a direct_source; some send a
       clean season 4 with ten episodes. */
    if(sid==='401'){const ep={4:Array.from({length:10},(_,i)=>({id:401,episode_id:40100+i+1,episode_num:i+1,title:'S4 episode '+(i+1),container_extension:'mp4',info:{duration:'2400'}}))};return J(r,{info:{plot:'Panel puts the series id in id and the episode stream id in episode_id.',rating:'8.0'},episodes:ep});}
    if(sid==='402'){const ep={4:Array.from({length:10},(_,i)=>({id:40200+i+1,episode_num:i+1,title:'Direct source '+(i+1),container_extension:'mp4',direct_source:H+'/series/u/pw/'+(40200+i+1)+'.mp4',info:{duration:'2400'}}))};return J(r,{info:{plot:'Panel sends direct_source for every episode.',rating:'8.0'},episodes:ep});}
    if(sid==='403'){const ep={1:[{id:40301,episode_num:1,title:'S1 episode 1',container_extension:'mp4',info:{}}],4:Array.from({length:10},(_,i)=>({id:40340+i+1,episode_num:i+1,title:'Clean season 4 episode '+(i+1),container_extension:'mp4',info:{duration:'2400'}}))};return J(r,{info:{plot:'A clean season 4 with ten episodes.',rating:'8.0'},episodes:ep});}
    if(sid==='301'||sid==='302') return J(r,{info:{plot:'Generic episode names from the provider.',genre:'Drama',releaseDate:'2023-01-01',rating:'8.1',backdrop_path:[]},episodes:{1:[{id:911,episode_num:1,title:'Episode 1',container_extension:'mp4',info:{}},{id:912,episode_num:2,title:'Episode 2',container_extension:'mp4',info:{}}],2:[{id:913,episode_num:1,title:'Episode 1',container_extension:'mp4'}]}});
    return J(r,{info:{plot:'Synthetic series plot from the mock server.',genre:'Comedy',releaseDate:'2023-01-01',rating:'8.1',cast:'Bob Odenkirk, Rhea Seehorn, Jonathan Banks, Giancarlo Esposito',youtube_trailer:'HqB7N5Wp0kE',backdrop_path:[]},episodes:{1:[{id:901,episode_num:1,title:'S1 E01 Pilot',container_extension:'mp4',info:{movie_image:'http://127.0.0.1:8100/test/s19-home.png',rating:'8.4',duration:'00:45:12',plot:'The crew meets for the first time and a small job turns into something much bigger than anyone planned for.'}},{id:902,episode_num:2,title:'Two',container_extension:'mp4',info:{rating:'7.9',duration:'3000'}}],2:[{id:903,episode_num:1,title:'Return',container_extension:'mp4'}]}});}
 }
 const m=/^\/(live|movie|series)\/[^/]+\/[^/]+\/\d+\.(\w+)$/.exec(u.pathname);
 if(m){const sid=+(m[0].match(/(\d+)\.\w+$/)||[])[1];r.writeHead(302,{location:H+'/media/'+(m[1]==='live'?'live.m3u8':(sid>=900?'movie600.mp4':'movie.mp4'))});return r.end();}
 r.writeHead(404);r.end();
}).listen(PORT,'127.0.0.1',()=>console.log('mock on',PORT));
