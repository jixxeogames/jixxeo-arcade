const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const bad=(message,status=400)=>json({error:message},status);
const validId=id=>/^[a-z0-9_-]{1,80}$/.test(id||"");
const cookieValue=(request,name)=>{
  const raw=request.headers.get("Cookie")||"";
  for(const part of raw.split(";")){
    const at=part.trim().indexOf("=");
    if(at>0&&part.trim().slice(0,at)===name)return part.trim().slice(at+1);
  }
  return "";
};
const bytesToHex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
const hexToBytes=hex=>{
  if(!/^[a-f0-9]+$/i.test(hex)||hex.length%2)return new Uint8Array();
  return new Uint8Array(hex.match(/.{2}/g).map(x=>parseInt(x,16)));
};
async function hmac(secret,message){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(message)));
}
async function sessionValid(request,env){
  if(!env.SESSION_SECRET)return false;
  const token=cookieValue(request,"jixxeo_owner");
  const [payload,signature,...extra]=token.split(".");
  if(!payload||!signature||extra.length)return false;
  try{
    const expected=await hmac(env.SESSION_SECRET,payload);
    if(expected.length!==signature.length)return false;
    const a=hexToBytes(expected),b=hexToBytes(signature);
    let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];
    if(diff!==0)return false;
    const data=JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-payload.length%4)%4)));
    return data.exp>Date.now();
  }catch{return false;}
}
const owner=(request,env)=>env.STAGING_PUBLIC_MODE==="true"||sessionValid(request,env);
const cookie=(value,maxAge)=>`jixxeo_owner=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
function sameOrigin(request){
  const origin=request.headers.get("Origin");
  if(!origin)return false;
  try{return new URL(origin).origin===new URL(request.url).origin;}catch{return false;}
}
async function readJson(request,maxBytes=2_000_000){
  const length=Number(request.headers.get("content-length")||0);
  if(length>maxBytes)throw new Error("Request too large.");
  const text=await request.text();
  if(new TextEncoder().encode(text).length>maxBytes)throw new Error("Request too large.");
  return JSON.parse(text||"{}");
}
async function authRoute(request,env,path){
  if(path==="/api/auth/status"&&request.method==="GET")return json({authenticated:env.STAGING_PUBLIC_MODE==="true"||await sessionValid(request,env),staging:env.STAGING_PUBLIC_MODE==="true"});
  if(path==="/api/auth/login"&&request.method==="POST"){
    if(!sameOrigin(request))return bad("Request origin rejected.",403);
    if(!env.OWNER_PASSWORD||!env.SESSION_SECRET)return bad("Owner login is not configured yet.",503);
    const body=await readJson(request,4096).catch(()=>({}));
    const supplied=String(body.password||"");
    const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",new TextEncoder().encode(supplied)),crypto.subtle.digest("SHA-256",new TextEncoder().encode(env.OWNER_PASSWORD))]);
    const aa=new Uint8Array(a),bb=new Uint8Array(b);let diff=aa.length^bb.length;
    for(let i=0;i<Math.max(aa.length,bb.length);i++)diff|=(aa[i]||0)^(bb[i]||0);
    if(diff!==0)return bad("Incorrect password.",401);
    const payload=btoa(JSON.stringify({exp:Date.now()+12*60*60*1000})).replace(/=/g,"").replaceAll("+","-").replaceAll("/","_");
    const token=payload+"."+await hmac(env.SESSION_SECRET,payload);
    return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie(token,43200)}});
  }
  if(path==="/api/auth/logout"&&request.method==="POST"){
    if(!sameOrigin(request))return bad("Request origin rejected.",403);
    return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie("",0)}});
  }
  return null;
}
async function listGames(env,all=false){
  const result=await env.DB.prepare("SELECT id,name,category,description,emoji,theme,type,game,url,published,COALESCE(featured,0) AS featured,updated_at FROM games ORDER BY featured DESC,name").all();
  return (result.results||[]).filter(game=>all||game.published);
}
async function getFiles(env,id){
  const result=await env.DB.prepare("SELECT file_path,content,content_type FROM game_files WHERE game_id=? ORDER BY file_path").bind(id).all();
  return result.results||[];
}
async function snapshot(env,id,label){
  const game=await env.DB.prepare("SELECT * FROM games WHERE id=?").bind(id).first();
  if(!game)return;
  const files=await getFiles(env,id);
  await env.DB.prepare("INSERT INTO game_versions(game_id,version_label,snapshot_json,files_json) VALUES(?,?,?,?)")
    .bind(id,label||"Before update",JSON.stringify(game),JSON.stringify(files)).run();
}
async function saveGame(env,input){
  if(!input||!validId(input.id)||!String(input.name||"").trim())return bad("Every game needs a valid ID and name.");
  const old=await env.DB.prepare("SELECT * FROM games WHERE id=?").bind(input.id).first();
  if(old)await snapshot(env,input.id,"Before update");
  const uploaded=Array.isArray(input.files)?input.files:[];
  if(uploaded.length>100)return bad("A game can contain at most 100 files.");
  let primary="";
  for(const file of uploaded){
    const path=String(file.path||"").replace(/\\/g,"/").replace(/^\.\//,"");
    if(!path||path.startsWith("/")||path.split("/").some(part=>part==="..")||path.length>180)return bad("Unsafe file path in upload.");
    if(typeof file.content!=="string"||file.content.length>500000)return bad("Each text file must be under 500 KB.");
    if(!primary&&(path.toLowerCase()==="index.html"||path.toLowerCase().endsWith("/index.html")))primary=path;
  }
  if(uploaded.length&&!primary)return bad("Uploaded files must include index.html.");
  const type=uploaded.length?"external":(input.type||old?.type||"builtin");
  const gameCode=String(input.game??old?.game??"");
  let launchUrl=String(input.url??old?.url??"");
  if(uploaded.length)launchUrl=`/api/play/${input.id}/${primary}`;
  if(type==="external"&&!uploaded.length&&!/^https:\/\//i.test(launchUrl)&&!launchUrl.startsWith("/api/play/"))
    return bad("External games need HTTPS or uploaded game files.");
  const category=String(input.category??old?.category??"").slice(0,60);
  const statements=[];
  if(uploaded.length){
    statements.push(env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(input.id));
    for(const file of uploaded){
      const path=String(file.path).replace(/\\/g,"/").replace(/^\.\//,"");
      const contentType=String(file.content_type||"text/plain; charset=utf-8").slice(0,100);
      statements.push(env.DB.prepare("INSERT INTO game_files(game_id,file_path,content,content_type) VALUES(?,?,?,?)")
        .bind(input.id,path,file.content,contentType));
    }
  }
  statements.push(env.DB.prepare(`INSERT INTO games(id,name,category,description,emoji,theme,type,game,url,published,featured,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,description=excluded.description,
    emoji=excluded.emoji,theme=excluded.theme,type=excluded.type,game=excluded.game,url=excluded.url,
    published=excluded.published,featured=excluded.featured,updated_at=CURRENT_TIMESTAMP`)
    .bind(input.id,String(input.name).trim().slice(0,80),category,
      String(input.description??old?.description??"").slice(0,500),
      String(input.emoji??old?.emoji??"🎮").slice(0,12),
      String(input.theme??old?.theme??"cyan").slice(0,30),type,gameCode,launchUrl,
      input.published===false?0:1,input.featured?1:0));
  await env.DB.batch(statements);
  return json({ok:true,id:input.id});
}
async function makeBackup(env,label){
  const games=await listGames(env,true),files={};
  for(const game of games)files[game.id]=await getFiles(env,game.id);
  const categories=await env.DB.prepare("SELECT * FROM categories ORDER BY sort_order,name").all();
  const payload={games,categories:categories.results||[],files};
  await env.DB.prepare("INSERT INTO admin_backups(label,backup_json) VALUES(?,?)")
    .bind(label||"Manual backup",JSON.stringify(payload)).run();
  return payload;
}
async function playFile(request,env,path){
  const match=path.match(/^\/api\/play\/([a-z0-9_-]+)\/(.+)$/);
  if(!match)return bad("Not found",404);
  const game=await env.DB.prepare("SELECT published FROM games WHERE id=?").bind(match[1]).first();
  if(!game||!game.published)return bad("Game unavailable",404);
  const filePath=decodeURIComponent(match[2]);
  if(filePath.split("/").some(part=>part===".."))return bad("Bad path");
  const file=await env.DB.prepare("SELECT content,content_type FROM game_files WHERE game_id=? AND file_path=?")
    .bind(match[1],filePath).first();
  if(!file)return bad("File not found",404);
  return new Response(file.content,{headers:{
    "content-type":file.content_type,"x-content-type-options":"nosniff","cache-control":"no-store",
    "content-security-policy":"default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https:; frame-ancestors 'self'"
  }});
}
export default {async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  try{
    if(path.startsWith("/api/auth/")){
      const auth=await authRoute(request,env,path);
      if(auth)return auth;
    }
    if(path.startsWith("/api/play/"))return await playFile(request,env,path);
    if(path==="/api/games"&&request.method==="GET")return json(await listGames(env,false));
    // The admin HTML must be publicly served so its sign-in screen can load.
    // All owner data and write operations remain protected below.
    if(!path.startsWith("/api/admin/"))return env.ASSETS.fetch(request);
    if(["POST","PUT","PATCH","DELETE"].includes(request.method)&&!sameOrigin(request))return bad("Request origin rejected.",403);
    if(!await owner(request,env))return bad("Owner access required.",403);

    if(path==="/api/admin/games"&&request.method==="GET")return json(await listGames(env,true));
    if(path==="/api/admin/games"&&request.method==="POST"){
      const body=await readJson(request,5_000_000);
      if(!Array.isArray(body.games)||body.games.length>100)return bad("Send a games array.");
      for(const game of body.games){const result=await saveGame(env,game);if(result.status>=400)return result;}
      return json({ok:true,count:body.games.length});
    }
    const gameDelete=path.match(/^\/api\/admin\/games\/([a-z0-9_-]+)$/);
    if(gameDelete&&request.method==="DELETE"){
      await env.DB.prepare("UPDATE games SET published=0,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(gameDelete[1]).run();
      return json({ok:true,hidden:true});
    }
    if(path==="/api/admin/categories"&&request.method==="GET"){
      const result=await env.DB.prepare("SELECT * FROM categories ORDER BY sort_order,name").all();return json(result.results||[]);
    }
    if(path==="/api/admin/categories"&&request.method==="POST"){
      const body=await readJson(request,16384),name=String(body.name||"").trim();
      if(!name||name.length>60)return bad("Category name is required (60 characters maximum).");
      const id=validId(body.id)?body.id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,80);
      await env.DB.prepare("INSERT INTO categories(id,name,sort_order) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,sort_order=excluded.sort_order")
        .bind(id,name,Number(body.sort_order)||0).run();return json({ok:true,id});
    }
    const categoryDelete=path.match(/^\/api\/admin\/categories\/([a-z0-9_-]+)$/);
    if(categoryDelete&&request.method==="DELETE"){
      const category=await env.DB.prepare("SELECT name FROM categories WHERE id=?").bind(categoryDelete[1]).first();
      if(category)await env.DB.prepare("UPDATE games SET category='Uncategorized' WHERE category=?").bind(category.name).run();
      await env.DB.prepare("DELETE FROM categories WHERE id=?").bind(categoryDelete[1]).run();return json({ok:true});
    }
    const versions=path.match(/^\/api\/admin\/games\/([a-z0-9_-]+)\/versions$/);
    if(versions&&request.method==="GET"){
      const result=await env.DB.prepare("SELECT id,game_id,version_label,created_at FROM game_versions WHERE game_id=? ORDER BY id DESC LIMIT 50").bind(versions[1]).all();
      return json(result.results||[]);
    }
    const restore=path.match(/^\/api\/admin\/versions\/([0-9]+)\/restore$/);
    if(restore&&request.method==="POST"){
      const version=await env.DB.prepare("SELECT * FROM game_versions WHERE id=?").bind(Number(restore[1])).first();
      if(!version)return bad("Version not found.",404);
      await snapshot(env,version.game_id,"Before restore");
      const old=JSON.parse(version.snapshot_json),files=JSON.parse(version.files_json||"[]");
      await env.DB.prepare(`UPDATE games SET name=?,category=?,description=?,emoji=?,theme=?,type=?,game=?,url=?,published=?,featured=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
        .bind(old.name,old.category,old.description,old.emoji,old.theme,old.type,old.game,old.url,old.published,old.featured||0,version.game_id).run();
      await env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(version.game_id).run();
      for(const file of files)await env.DB.prepare("INSERT INTO game_files(game_id,file_path,content,content_type) VALUES(?,?,?,?)")
        .bind(version.game_id,file.file_path,file.content,file.content_type).run();
      return json({ok:true});
    }
    if(path==="/api/admin/backup"&&request.method==="POST"){await makeBackup(env,"Manual backup");return json({ok:true});}
    if(path==="/api/admin/backups"&&request.method==="GET"){
      const result=await env.DB.prepare("SELECT id,label,created_at FROM admin_backups ORDER BY id DESC LIMIT 30").all();return json(result.results||[]);
    }
    if(path==="/api/admin/backup/export"&&request.method==="GET")return json(await makeBackup(env,"Export snapshot"));
    if(path==="/api/admin/backup/restore"&&request.method==="POST"){
      const backup=await readJson(request,10_000_000);
      if(!Array.isArray(backup.games)||!backup.files||!Array.isArray(backup.categories))return bad("Invalid backup file.");
      await makeBackup(env,"Before import restore");
      const existing=await listGames(env,true);
      for(const game of existing){
        if(!backup.games.some(item=>item.id===game.id)){
          await env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(game.id).run();
          await env.DB.prepare("DELETE FROM games WHERE id=?").bind(game.id).run();
        }
      }
      for(const category of backup.categories){
        await env.DB.prepare("INSERT INTO categories(id,name,sort_order) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,sort_order=excluded.sort_order")
          .bind(category.id,category.name,category.sort_order||0).run();
      }
      for(const game of backup.games){
        await env.DB.prepare(`INSERT INTO games(id,name,category,description,emoji,theme,type,game,url,published,featured,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
          ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,description=excluded.description,
          emoji=excluded.emoji,theme=excluded.theme,type=excluded.type,game=excluded.game,url=excluded.url,
          published=excluded.published,featured=excluded.featured,updated_at=CURRENT_TIMESTAMP`)
          .bind(game.id,game.name,game.category||"",game.description||"",game.emoji||"🎮",game.theme||"cyan",game.type||"builtin",game.game||"",game.url||"",game.published?1:0,game.featured?1:0).run();
        await env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(game.id).run();
        for(const file of (backup.files[game.id]||[]))await env.DB.prepare("INSERT INTO game_files(game_id,file_path,content,content_type) VALUES(?,?,?,?)")
          .bind(game.id,file.file_path,file.content,file.content_type).run();
      }
      for(const category of await env.DB.prepare("SELECT id FROM categories").all().then(x=>x.results||[])){
        if(!backup.categories.some(item=>item.id===category.id))await env.DB.prepare("DELETE FROM categories WHERE id=?").bind(category.id).run();
      }
      return json({ok:true});
    }
    return bad("Not found.",404);
  }catch(error){console.error("JIXXEO ARCADE request failed:",error);const detail=String(error?.message||"Unknown server error").slice(0,300);return bad(path.startsWith("/api/admin/")?("Save failed: "+detail):"The server could not complete that request.",500);}
}};
