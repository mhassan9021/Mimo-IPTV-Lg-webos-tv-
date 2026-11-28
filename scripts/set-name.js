// Usage: node scripts/set-name.js "App Name" [app.id]
// Renames the app in every place it appears: js/config.js, appinfo.json, index.html <title>, README.md, package.json.
const fs=require('fs');
const name=process.argv[2],id=process.argv[3];
if(!name){console.log('Usage: node scripts/set-name.js "App Name" [app.id]');process.exit(1);}
const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cfg=JSON.parse(fs.readFileSync('appinfo.json','utf8'));
const old=cfg.title;
cfg.title=name;if(id)cfg.id=id;
fs.writeFileSync('appinfo.json',JSON.stringify(cfg,null,2)+'\n');
let c=fs.readFileSync('js/config.js','utf8').replace(/name:\s*"[^"]*"/,'name: "'+name+'"');fs.writeFileSync('js/config.js',c);
let h=fs.readFileSync('index.html','utf8').replace(/<title>[^<]*<\/title>/,'<title>'+name+'</title>');fs.writeFileSync('index.html',h);
let r=fs.readFileSync('README.md','utf8').split(old).join(name);fs.writeFileSync('README.md',r);
const pk=JSON.parse(fs.readFileSync('package.json','utf8'));pk.name=slug+'-webos';pk.description=pk.description.split(old).join(name);fs.writeFileSync('package.json',JSON.stringify(pk,null,2)+'\n');
console.log('Renamed "'+old+'" -> "'+name+'"'+(id?' (id '+id+')':'')+'. Rebuild the package: npm run package');
