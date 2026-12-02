const TIP_UI_SCRIPT = `(()=>{let games=[];const add=()=>{const cards=document.querySelectorAll('.gamecard');if(!games.length||!cards.length)return;games.filter(g=>g.published).forEach((g,i)=>{const card=cards[i];if(!card||card.querySelector('.tipbox'))return;const box=document.createElement('div');box.className='tipbox';box.innerHTML='<div class="tiplabel">SUPPORT THIS GAME</div><div class="tipchoices"><button type="button" data-tip-amount="1">$1</button><button type="button" data-tip-amount="3">$3</button><button type="button" data-tip-amount="5">$5</button></div><div class="tipcustom"><input type="number" min="1" max="500" step="0.01" inputmode="decimal" placeholder="Custom $" aria-label="Custom tip amount"><button type="button" class="tipgo">TIP THIS GAME</button></div>';const go=box.querySelector('.tipgo');go.addEventListener('click',async()=>{const amount=Number(box.querySelector('input').value);if(!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100){alert('Enter a tip from $1.00 to $500.00.');return}go.disabled=true;go.textContent='CONNECTING…';try{const r=await fetch('/api/tips/create',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId:g.id,amount})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to start PayPal checkout.');location.href=d.approve}catch(e){alert(e.message);go.disabled=false;go.textContent='TIP THIS GAME'}});box.querySelectorAll('[data-tip-amount]').forEach(b=>b.addEventListener('click',()=>{box.querySelectorAll('[data-tip-amount]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');box.querySelector('input').value=b.dataset.tipAmount}));const body=card.querySelector('.cardbody');if(body)body.append(box)});};const css='.tipbox{margin-top:12px;padding-top:12px;border-top:1px solid #254147}.tiplabel{font-size:10px;letter-spacing:1.5px;color:#aebdc1;margin-bottom:8px}.tipchoices{display:flex;gap:7px}.tipchoices button,.tipgo{border:1px solid #37636a;background:#10252a;color:#dffcff;border-radius:8px;padding:8px 12px;font-weight:800}.tipchoices button.selected{background:#00edf5;color:#001518;border-color:#00edf5}.tipcustom{display:flex;gap:7px;margin-top:8px}.tipcustom input{min-width:0;width:85px;flex:1;border:1px solid #315057;background:#071114;color:white;border-radius:8px;padding:8px}.tipgo{background:#00edf5;color:#001518;border-color:#00edf5;flex:1}.tipgo:disabled{opacity:.5}';const style=document.createElement('style');style.textContent=css;document.head.append(style);const mo=new MutationObserver(add);const start=()=>{const list=document.getElementById('gameList');if(list)mo.observe(list,{childList:true,subtree:true});fetch('/api/games',{cache:'no-store'}).then(r=>r.json()).then(data=>{games=data;add()}).catch(()=>{})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();const params=new URLSearchParams(location.search),orderId=params.get('token');if(orderId){fetch('/api/tips/capture',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId})}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Payment could not be confirmed.');history.replaceState({},'',location.pathname);alert('Thank you! Your (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const bad=(message,status=400)=>json({error:message},status);
const validId=id=>/^[a-z0-9_-]{1,80}$/.test(id||"");
const owner=(request,env)=>{
  const email=request.headers.get("cf-access-authenticated-user-email")||"";
  return !!env.OWNER_EMAIL && email.toLowerCase()===String(env.OWNER_EMAIL).toLowerCase();
};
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
  if(uploaded.length){
    await env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(input.id).run();
    for(const file of uploaded){
      const path=String(file.path).replace(/\\/g,"/").replace(/^\.\//,"");
      const contentType=String(file.content_type||"text/plain; charset=utf-8").slice(0,100);
      await env.DB.prepare("INSERT INTO game_files(game_id,file_path,content,content_type) VALUES(?,?,?,?)")
        .bind(input.id,path,file.content,contentType).run();
    }
  }
  const category=String(input.category??old?.category??"").slice(0,60);
  await env.DB.prepare(`INSERT INTO games(id,name,category,description,emoji,theme,type,game,url,published,featured,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,description=excluded.description,
    emoji=excluded.emoji,theme=excluded.theme,type=excluded.type,game=excluded.game,url=excluded.url,
    published=excluded.published,featured=excluded.featured,updated_at=CURRENT_TIMESTAMP`)
    .bind(input.id,String(input.name).trim().slice(0,80),category,
      String(input.description??old?.description??"").slice(0,500),
      String(input.emoji??old?.emoji??"🎮").slice(0,12),
      String(input.theme??old?.theme??"cyan").slice(0,30),type,gameCode,launchUrl,
      input.published===false?0:1,input.featured?1:0).run();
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
    if(path.startsWith("/api/play/"))return await playFile(request,env,path);
    if(path==="/api/games"&&request.method==="GET")return json(await listGames(env,false));
    if(path==="/api/tips/create"&&request.method==="POST"){
      if(!env.PAYPAL_CLIENT_ID||!env.PAYPAL_CLIENT_SECRET)return bad("PayPal is not configured.",503);
      const body=await request.json();
      const gameId=String(body.gameId||"");
      const amount=Number(body.amount);
      if(!validId(gameId)||!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100)
        return bad("Choose a tip from $1.00 to $500.00.");
      const game=await env.DB.prepare("SELECT id,name FROM games WHERE id=? AND published=1").bind(gameId).first();
      if(!game)return bad("Game not found.",404);
      const auth=btoa(env.PAYPAL_CLIENT_ID+":"+env.PAYPAL_CLIENT_SECRET);
      const tokenResponse=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const tokenData=await tokenResponse.json();
      if(!tokenResponse.ok||!tokenData.access_token)return bad("PayPal authentication failed.",502);
      const orderResponse=await fetch("https://api-m.paypal.com/v2/checkout/orders",{method:"POST",headers:{authorization:"Bearer "+tokenData.access_token,"content-type":"application/json","prefer":"return=representation"},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{custom_id:game.id,description:"JIXXEO ARCADE tip — "+game.name,amount:{currency_code:"USD",value:amount.toFixed(2)}}],application_context:{brand_name:"JIXXEO ARCADE",user_action:"PAY_NOW",shipping_preference:"NO_SHIPPING"}})});
      const order=await orderResponse.json();
      if(!orderResponse.ok||!order.id)return bad("PayPal could not create the payment.",502);
      await env.DB.prepare("INSERT INTO game_tips(paypal_order_id,game_id,game_name,amount_cents,currency,status) VALUES(?,?,?,?,?,'CREATED')")
        .bind(order.id,game.id,game.name,Math.round(amount*100),"USD").run();
      const approve=(order.links||[]).find(link=>link.rel==="approve")?.href;
      if(!approve)return bad("PayPal approval link was not returned.",502);
      return json({id:order.id,approve});
    }
    if(path==="/api/tips/capture"&&request.method==="POST"){
      if(!env.PAYPAL_CLIENT_ID||!env.PAYPAL_CLIENT_SECRET)return bad("PayPal is not configured.",503);
      const body=await request.json(),orderId=String(body.orderId||"");
      if(!/^[A-Z0-9-]{8,80}$/i.test(orderId))return bad("Invalid PayPal order.");
      const pending=await env.DB.prepare("SELECT * FROM game_tips WHERE paypal_order_id=?").bind(orderId).first();
      if(!pending)return bad("Payment order not found.",404);
      if(pending.status==="COMPLETED")return json({ok:true,gameName:pending.game_name,amount:(pending.amount_cents/100).toFixed(2)});
      const auth=btoa(env.PAYPAL_CLIENT_ID+":"+env.PAYPAL_CLIENT_SECRET);
      const tokenResponse=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const tokenData=await tokenResponse.json();
      if(!tokenResponse.ok||!tokenData.access_token)return bad("PayPal authentication failed.",502);
      const captureResponse=await fetch("https://api-m.paypal.com/v2/checkout/orders/"+encodeURIComponent(orderId)+"/capture",{method:"POST",headers:{authorization:"Bearer "+tokenData.access_token,"content-type":"application/json","prefer":"return=representation"}});
      const capture=await captureResponse.json();
      if(!captureResponse.ok)return bad("PayPal could not complete the payment.",502);
      const unit=(capture.purchase_units||[])[0],payment=(unit?.payments?.captures||[])[0];
      if(capture.status!=="COMPLETED"||payment?.status!=="COMPLETED"||payment.amount?.currency_code!=="USD"||Math.round(Number(payment.amount?.value)*100)!==pending.amount_cents)
        return bad("PayPal did not confirm the expected completed payment.",409);
      await env.DB.prepare("UPDATE game_tips SET paypal_capture_id=?,status='COMPLETED',captured_at=CURRENT_TIMESTAMP WHERE paypal_order_id=?")
        .bind(payment.id,orderId).run();
      return json({ok:true,gameName:pending.game_name,amount:(pending.amount_cents/100).toFixed(2)});
    }

    if(path==="/admin.html"&&!owner(request,env))return new Response("Owner access required. Sign in through your configured Cloudflare Access application.",{status:403});
    if(!path.startsWith("/api/admin/")){
      const assetResponse=await env.ASSETS.fetch(request);
      if(assetResponse.status!==404||!(path==="/"||path==="/index.html"))return assetResponse;
      const homepageUrl=new URL("/index.html/public/homepage-temp.html",url);
      const page=await env.ASSETS.fetch(new Request(homepageUrl,request));
      if(!page.ok||!(page.headers.get("content-type")||"").includes("text/html"))return page;
      const html=await page.text();
      const headers=new Headers(page.headers);headers.delete("content-length");headers.delete("etag");
      return new Response(html.replace("</body>","<script>"+TIP_UI_SCRIPT+"</script></body>"),{status:page.status,headers});
    }
    if(!owner(request,env))return bad("Owner access required.",403);

    if(path==="/api/admin/games"&&request.method==="GET")return json(await listGames(env,true));
    if(path==="/api/admin/games"&&request.method==="POST"){
      const body=await request.json();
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
      const body=await request.json(),name=String(body.name||"").trim();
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
      const backup=await request.json();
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
  }catch(error){return bad("Server error: "+String(error.message||error).slice(0,180),500);}
}};
+d.amount+' tip for '+d.gameName+' was received.')}).catch(e=>alert(e.message))}else if(params.has('cancelled'))history.replaceState({},'',location.pathname);\n})();\n</script>"+"</body>"),{status:page.status,headers});
    }
    if(!owner(request,env))return bad("Owner access required.",403);

    if(path==="/api/admin/games"&&request.method==="GET")return json(await listGames(env,true));
    if(path==="/api/admin/games"&&request.method==="POST"){
      const body=await request.json();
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
      const body=await request.json(),name=String(body.name||"").trim();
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
      const backup=await request.json();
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
  }catch(error){return bad("Server error: "+String(error.message||error).slice(0,180),500);}
}};
+d.amount+' tip for '+d.gameName+' was received.')}).catch(e=>alert(e.message))}else if(params.has('cancelled'))history.replaceState({},'',location.pathname)})();`;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const bad=(message,status=400)=>json({error:message},status);
const validId=id=>/^[a-z0-9_-]{1,80}$/.test(id||"");
const owner=(request,env)=>{
  const email=request.headers.get("cf-access-authenticated-user-email")||"";
  return !!env.OWNER_EMAIL && email.toLowerCase()===String(env.OWNER_EMAIL).toLowerCase();
};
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
  if(uploaded.length){
    await env.DB.prepare("DELETE FROM game_files WHERE game_id=?").bind(input.id).run();
    for(const file of uploaded){
      const path=String(file.path).replace(/\\/g,"/").replace(/^\.\//,"");
      const contentType=String(file.content_type||"text/plain; charset=utf-8").slice(0,100);
      await env.DB.prepare("INSERT INTO game_files(game_id,file_path,content,content_type) VALUES(?,?,?,?)")
        .bind(input.id,path,file.content,contentType).run();
    }
  }
  const category=String(input.category??old?.category??"").slice(0,60);
  await env.DB.prepare(`INSERT INTO games(id,name,category,description,emoji,theme,type,game,url,published,featured,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,description=excluded.description,
    emoji=excluded.emoji,theme=excluded.theme,type=excluded.type,game=excluded.game,url=excluded.url,
    published=excluded.published,featured=excluded.featured,updated_at=CURRENT_TIMESTAMP`)
    .bind(input.id,String(input.name).trim().slice(0,80),category,
      String(input.description??old?.description??"").slice(0,500),
      String(input.emoji??old?.emoji??"🎮").slice(0,12),
      String(input.theme??old?.theme??"cyan").slice(0,30),type,gameCode,launchUrl,
      input.published===false?0:1,input.featured?1:0).run();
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
    if(path.startsWith("/api/play/"))return await playFile(request,env,path);
    if(path==="/api/games"&&request.method==="GET")return json(await listGames(env,false));
    if(path==="/api/tips/create"&&request.method==="POST"){
      if(!env.PAYPAL_CLIENT_ID||!env.PAYPAL_CLIENT_SECRET)return bad("PayPal is not configured.",503);
      const body=await request.json();
      const gameId=String(body.gameId||"");
      const amount=Number(body.amount);
      if(!validId(gameId)||!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100)
        return bad("Choose a tip from $1.00 to $500.00.");
      const game=await env.DB.prepare("SELECT id,name FROM games WHERE id=? AND published=1").bind(gameId).first();
      if(!game)return bad("Game not found.",404);
      const auth=btoa(env.PAYPAL_CLIENT_ID+":"+env.PAYPAL_CLIENT_SECRET);
      const tokenResponse=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const tokenData=await tokenResponse.json();
      if(!tokenResponse.ok||!tokenData.access_token)return bad("PayPal authentication failed.",502);
      const orderResponse=await fetch("https://api-m.paypal.com/v2/checkout/orders",{method:"POST",headers:{authorization:"Bearer "+tokenData.access_token,"content-type":"application/json","prefer":"return=representation"},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{custom_id:game.id,description:"JIXXEO ARCADE tip — "+game.name,amount:{currency_code:"USD",value:amount.toFixed(2)}}],application_context:{brand_name:"JIXXEO ARCADE",user_action:"PAY_NOW",shipping_preference:"NO_SHIPPING"}})});
      const order=await orderResponse.json();
      if(!orderResponse.ok||!order.id)return bad("PayPal could not create the payment.",502);
      await env.DB.prepare("INSERT INTO game_tips(paypal_order_id,game_id,game_name,amount_cents,currency,status) VALUES(?,?,?,?,?,'CREATED')")
        .bind(order.id,game.id,game.name,Math.round(amount*100),"USD").run();
      const approve=(order.links||[]).find(link=>link.rel==="approve")?.href;
      if(!approve)return bad("PayPal approval link was not returned.",502);
      return json({id:order.id,approve});
    }
    if(path==="/api/tips/capture"&&request.method==="POST"){
      if(!env.PAYPAL_CLIENT_ID||!env.PAYPAL_CLIENT_SECRET)return bad("PayPal is not configured.",503);
      const body=await request.json(),orderId=String(body.orderId||"");
      if(!/^[A-Z0-9-]{8,80}$/i.test(orderId))return bad("Invalid PayPal order.");
      const pending=await env.DB.prepare("SELECT * FROM game_tips WHERE paypal_order_id=?").bind(orderId).first();
      if(!pending)return bad("Payment order not found.",404);
      if(pending.status==="COMPLETED")return json({ok:true,gameName:pending.game_name,amount:(pending.amount_cents/100).toFixed(2)});
      const auth=btoa(env.PAYPAL_CLIENT_ID+":"+env.PAYPAL_CLIENT_SECRET);
      const tokenResponse=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const tokenData=await tokenResponse.json();
      if(!tokenResponse.ok||!tokenData.access_token)return bad("PayPal authentication failed.",502);
      const captureResponse=await fetch("https://api-m.paypal.com/v2/checkout/orders/"+encodeURIComponent(orderId)+"/capture",{method:"POST",headers:{authorization:"Bearer "+tokenData.access_token,"content-type":"application/json","prefer":"return=representation"}});
      const capture=await captureResponse.json();
      if(!captureResponse.ok)return bad("PayPal could not complete the payment.",502);
      const unit=(capture.purchase_units||[])[0],payment=(unit?.payments?.captures||[])[0];
      if(capture.status!=="COMPLETED"||payment?.status!=="COMPLETED"||payment.amount?.currency_code!=="USD"||Math.round(Number(payment.amount?.value)*100)!==pending.amount_cents)
        return bad("PayPal did not confirm the expected completed payment.",409);
      await env.DB.prepare("UPDATE game_tips SET paypal_capture_id=?,status='COMPLETED',captured_at=CURRENT_TIMESTAMP WHERE paypal_order_id=?")
        .bind(payment.id,orderId).run();
      return json({ok:true,gameName:pending.game_name,amount:(pending.amount_cents/100).toFixed(2)});
    }

    if(path==="/admin.html"&&!owner(request,env))return new Response("Owner access required. Sign in through your configured Cloudflare Access application.",{status:403});
    if(!path.startsWith("/api/admin/")){
      const assetResponse=await env.ASSETS.fetch(request);
      if(assetResponse.status!==404||!(path==="/"||path==="/index.html"))return assetResponse;
      const homepageUrl=new URL("/index.html/public/homepage-temp.html",url);
      const page=await env.ASSETS.fetch(new Request(homepageUrl,request));
      if(!page.ok||!(page.headers.get("content-type")||"").includes("text/html"))return page;
      const html=await page.text();
      const headers=new Headers(page.headers);headers.delete("content-length");headers.delete("etag");
      return new Response(html.replace("</body>","<script>\n(()=>{let games=[];const add=()=>{const cards=document.querySelectorAll('.gamecard');if(!games.length||!cards.length)return;games.filter(g=>g.published).forEach((g,i)=>{const card=cards[i];if(!card||card.querySelector('.tipbox'))return;const box=document.createElement('div');box.className='tipbox';box.innerHTML='<div class=\"tiplabel\">SUPPORT THIS GAME</div><div class=\"tipchoices\"><button type=\"button\" data-tip-amount=\"1\">$1</button><button type=\"button\" data-tip-amount=\"3\">$3</button><button type=\"button\" data-tip-amount=\"5\">$5</button></div><div class=\"tipcustom\"><input type=\"number\" min=\"1\" max=\"500\" step=\"0.01\" inputmode=\"decimal\" placeholder=\"Custom $\" aria-label=\"Custom tip amount\"><button type=\"button\" class=\"tipgo\">TIP THIS GAME</button></div>';box.dataset.gameId=g.id;box.dataset.gameName=g.name;const go=box.querySelector('.tipgo');go.addEventListener('click',async()=>{const amount=Number(box.querySelector('input').value);if(!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100){alert('Enter a tip from $1.00 to $500.00.');return}go.disabled=true;go.textContent='CONNECTING…';try{const r=await fetch('/api/tips/create',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId:g.id,amount})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to start PayPal checkout.');location.href=d.approve}catch(e){alert(e.message);go.disabled=false;go.textContent='TIP THIS GAME'}});box.querySelectorAll('[data-tip-amount]').forEach(b=>b.addEventListener('click',()=>{box.querySelectorAll('[data-tip-amount]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');box.querySelector('input').value=b.dataset.tipAmount}));const body=card.querySelector('.cardbody');if(body)body.append(box)});};const css='.tipbox{margin-top:12px;padding-top:12px;border-top:1px solid #254147}.tiplabel{font-size:10px;letter-spacing:1.5px;color:#aebdc1;margin-bottom:8px}.tipchoices{display:flex;gap:7px}.tipchoices button,.tipgo{border:1px solid #37636a;background:#10252a;color:#dffcff;border-radius:8px;padding:8px 12px;font-weight:800}.tipchoices button.selected{background:#00edf5;color:#001518;border-color:#00edf5}.tipcustom{display:flex;gap:7px;margin-top:8px}.tipcustom input{min-width:0;width:85px;flex:1;border:1px solid #315057;background:#071114;color:white;border-radius:8px;padding:8px}.tipgo{background:#00edf5;color:#001518;border-color:#00edf5;flex:1}.tipgo:disabled{opacity:.5}';const style=document.createElement('style');style.textContent=css;document.head.append(style);const mo=new MutationObserver(add);const start=()=>{const list=document.getElementById('gameList');if(list)mo.observe(list,{childList:true,subtree:true});fetch('/api/games',{cache:'no-store'}).then(r=>r.json()).then(data=>{games=data;add()}).catch(()=>{})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();const params=new URLSearchParams(location.search),orderId=params.get('token');if(orderId){fetch('/api/tips/capture',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId})}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Payment could not be confirmed.');history.replaceState({},'',location.pathname);alert('Thank you! Your 
    }
    if(!owner(request,env))return bad("Owner access required.",403);

    if(path==="/api/admin/games"&&request.method==="GET")return json(await listGames(env,true));
    if(path==="/api/admin/games"&&request.method==="POST"){
      const body=await request.json();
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
      const body=await request.json(),name=String(body.name||"").trim();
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
      const backup=await request.json();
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
  }catch(error){return bad("Server error: "+String(error.message||error).slice(0,180),500);}
}};
+d.amount+' tip for '+d.gameName+' was received.')}).catch(e=>alert(e.message))}else if(params.has('cancelled'))history.replaceState({},'',location.pathname);\n})();\n</script>"+"</body>"),{status:page.status,headers});
    }
    if(!owner(request,env))return bad("Owner access required.",403);

    if(path==="/api/admin/games"&&request.method==="GET")return json(await listGames(env,true));
    if(path==="/api/admin/games"&&request.method==="POST"){
      const body=await request.json();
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
      const body=await request.json(),name=String(body.name||"").trim();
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
      const backup=await request.json();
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
  }catch(error){return bad("Server error: "+String(error.message||error).slice(0,180),500);}
}};
