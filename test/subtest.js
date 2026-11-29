global.window=global;
require('../js/subs.js');
const env={key:"",text:async()=>"{}",bin:async()=>new ArrayBuffer(0)};
(async()=>{
  const cases=[
    {name:"The Matrix ar",q:{title:"The Matrix",year:"1999",lang:"ar",season:0,episode:0,imdb:"",tmdb:""}},
    {name:"One Last Shot 2026 ar",q:{title:"One Last Shot (2026)",year:"2026",lang:"ar",season:0,episode:0,imdb:"",tmdb:""}},
    {name:"Matrix by tmdb id ar",q:{title:"Matrix",year:"",lang:"ar",season:0,episode:0,imdb:"",tmdb:"603"}},
    {name:"Breaking Bad s1e1 ar",q:{title:"Breaking Bad",year:"2008",lang:"ar",season:1,episode:1,imdb:"",tmdb:""}}
  ];
  for(const c of cases){
    try{
      const r=await Subs.search(c.q,env);
      console.log("\n==",c.name,"items:",r.items.length,"alt:",r.alt.length);
      console.log(" log:",r.log.map(l=>l.src+": "+l.note).join(" || "));
      if(r.items[0])console.log(" first:",r.items[0].label.slice(0,60));
      if(r.alt[0])console.log(" alt first:",r.alt[0].label.slice(0,60));
    }catch(e){console.log("==",c.name,"ERR",e.message);}
  }
})();
