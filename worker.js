const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const bad=(message,status=400)=>json({error:message},status);
const HOMEPAGE_HTML="<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#061014\"><title>JIXXEO ARCADE — Free Online Games</title><meta name=\"description\" content=\"Play free quick games at JIXXEO ARCADE.\"><style>\n:root{--cyan:#00edf5;--lime:#9cff00;--pink:#ff3f91;--bg:#05090c;--panel:#0b1519;--muted:#9aabb0}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(ellipse at 50% 0,#103238 0,#071216 42%,#05090c 85%);color:#f5fcff;font-family:Arial,Helvetica,sans-serif;min-height:100vh}button{font:inherit;cursor:pointer}a{color:inherit;text-decoration:none}.wrap{width:min(1050px,calc(100% - 30px));margin:auto}header{position:sticky;top:0;z-index:10;background:#05090cee;backdrop-filter:blur(12px);border-bottom:1px solid #1b383d}.nav{height:68px;display:flex;align-items:center;justify-content:space-between}.brand{font-weight:1000;font-size:21px;letter-spacing:-1px;display:flex;align-items:center;gap:10px}.logo{width:37px;height:37px;border-radius:11px;background:var(--cyan);color:#001518;display:grid;place-items:center;font-size:26px}.brand i{font-style:normal;color:var(--cyan)}.navtag{font-size:10px;letter-spacing:2px;color:var(--cyan)}.hero{padding:48px 0 30px}.eyebrow{color:var(--cyan);font-size:11px;letter-spacing:4px;margin:0 0 13px}.hero h1{font-size:clamp(43px,9vw,86px);line-height:.91;letter-spacing:-5px;margin:0;font-weight:1000}.hero h1 span{color:var(--cyan)}.hero p{max-width:570px;color:#aebdc1;line-height:1.6;font-size:16px}.hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.btn{border:1px solid #315057;background:#101d21;color:#effcff;border-radius:999px;padding:12px 19px;font-weight:800;letter-spacing:1px}.btn.primary{background:var(--cyan);color:#001518;border-color:var(--cyan)}.sectionhead{display:flex;justify-content:space-between;align-items:end;margin:28px 0 15px;gap:12px}.sectionhead h2{font-size:24px;margin:0;letter-spacing:-.7px}.sectionhead p{font-size:11px;color:var(--muted);letter-spacing:1px;margin:0}.games{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding-bottom:35px}.gamecard{background:linear-gradient(145deg,#101e22,#091114);border:1px solid #254147;border-radius:17px;overflow:hidden;min-width:0}.art{height:145px;display:grid;place-items:center;position:relative;overflow:hidden;background:radial-gradient(circle,#16474d,#071316 70%)}.art:before,.art:after{content:\"\";position:absolute;border:1px solid #00edf544;border-radius:50%;width:180px;height:180px}.art:after{width:250px;height:250px}.art .emoji{font-size:58px;z-index:1;filter:drop-shadow(0 0 18px #00edf5)}.art.pink{background:radial-gradient(circle,#4b1838,#100914 72%)}.art.green{background:radial-gradient(circle,#2d4612,#0a1308 72%)}.art.purple{background:radial-gradient(circle,#302050,#0b0915 72%)}.art.pink:before,.art.pink:after{border-color:#ff3f9155}.art.green:before,.art.green:after{border-color:#9cff0055}.art.purple:before,.art.purple:after{border-color:#ae85ff55}.cardbody{padding:16px}.cardtop{display:flex;justify-content:space-between;gap:8px;align-items:center}.tag{font-size:9px;letter-spacing:2px;color:var(--cyan);border:1px solid #00edf555;padding:5px 8px;border-radius:20px}.gamecard h3{font-size:21px;margin:11px 0 6px}.gamecard p{color:#a7b7bb;font-size:13px;line-height:1.5;min-height:39px;margin:0 0 15px}.tipbox{margin-top:12px;padding-top:12px;border-top:1px solid #254147}.tiplabel{font-size:10px;letter-spacing:1.5px;color:#aebdc1;margin-bottom:8px}.tipchoices{display:flex;gap:7px}.tipchoices button,.tipgo{border:1px solid #37636a;background:#10252a;color:#dffcff;border-radius:8px;padding:8px 12px;font-weight:800}.tipchoices button.selected{background:#00edf5;color:#001518;border-color:#00edf5}.tipcustom{display:flex;gap:7px;margin-top:8px}.tipcustom input{min-width:0;width:85px;flex:1;border:1px solid #315057;background:#071114;color:white;border-radius:8px;padding:8px}.tipgo{background:#00edf5;color:#001518;border-color:#00edf5;flex:1}.tipgo:disabled{opacity:.5}.play{width:100%;border:0;background:var(--lime);color:#091300;font-weight:900;letter-spacing:1.4px;border-radius:10px;padding:13px}.gamecard:nth-child(2) .play{background:var(--pink);color:white}.gamecard:nth-child(4) .play{background:#b18aff;color:#130b20}footer{border-top:1px solid #1d383d;padding:22px 0 30px;color:#82969a;font-size:10px;letter-spacing:1.5px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.modal{position:fixed;inset:0;background:#000d;z-index:30;display:none;align-items:center;justify-content:center;padding:14px}.modal.open{display:flex}.gamebox{width:min(600px,100%);max-height:92vh;overflow:auto;background:#081216;border:1px solid #28616a;border-radius:18px;padding:17px}.gamehead{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #234047;padding-bottom:12px;margin-bottom:14px}.gamehead h2{font-size:20px;margin:0}.close{border:1px solid #67404b;background:#241018;color:#ff7190;border-radius:50%;width:38px;height:38px;font-size:22px}.playarea{min-height:300px;border:1px solid #25454b;border-radius:13px;background:radial-gradient(circle,#12343a,#061014 75%);padding:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;overflow:hidden}.playarea h3{font-size:25px;margin:5px 0}.playarea p{color:#b1c1c4;line-height:1.5;font-size:14px;max-width:400px}.gamebtn{background:var(--lime);color:#071000;border:0;border-radius:30px;padding:13px 23px;font-weight:900;margin:7px}.bigscore{font-size:42px;color:var(--cyan);font-weight:1000}.taptarget{width:70px;height:70px;border:2px solid #caffff;border-radius:50%;background:radial-gradient(circle at 35% 30%,white,#00eaf2 40%,#006a75);box-shadow:0 0 22px #00efff;color:#003238;font-size:28px;font-weight:900;position:absolute}.taptarget.bomb{background:radial-gradient(circle,#fff,#ff4568 45%,#850b2c);color:white}.reactionpad{width:100%;min-height:220px;border:0;border-radius:12px;background:#a51f36;color:white;font-size:24px;font-weight:900}.reactionpad.wait{background:#b17a00}.reactionpad.go{background:#268b26}.memorygrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(360px,100%);margin:12px auto}.mem{aspect-ratio:1;border:1px solid #367078;border-radius:10px;background:#10252a;color:#00edf5;font-size:27px;font-weight:900}.mem.revealed{background:#164047;color:white}.numberpad{display:grid;grid-template-columns:repeat(3,65px);gap:8px;margin:15px auto}.numberpad button{height:55px;border:1px solid #32616a;background:#10252a;color:white;border-radius:10px;font-size:20px;font-weight:900}@media(max-width:600px){.games{grid-template-columns:1fr}.hero{padding-top:35px}.hero h1{letter-spacing:-3px}.art{height:125px}.sectionhead{align-items:start;flex-direction:column}.playarea{min-height:320px}}\n</style></head><body>\n<header><div class=\"wrap nav\"><a class=\"brand\" href=\"#\"><span class=\"logo\">ϟ</span>JIXXEO<i>.</i>ARCADE</a><span class=\"navtag\">FREE GAMES / 001</span></div></header>\n<main class=\"wrap\"><section class=\"hero\"><p class=\"eyebrow\">// WELCOME TO THE ARCADE</p><h1>PLAY MORE.<br><span>SCROLL LESS.</span></h1><p>Quick games, big energy. Play free right here on your phone or computer. No downloads and no account needed.</p><div class=\"hero-actions\"><a class=\"btn primary\" href=\"#games\">▶ EXPLORE GAMES</a><span class=\"btn\">100% FREE TO PLAY</span></div></section>\n<div class=\"sectionhead\" id=\"games\"><h2>🔥 THE GAME ZONE</h2><p>CHOOSE YOUR CHALLENGE</p></div><section class=\"games\" id=\"gameList\" aria-live=\"polite\"></section><footer><span>ϟ POWERED BY JIXXEO</span><span>MADE FOR THE PLAYERS · FREE FOREVER</span></footer></main>\n<div class=\"modal\" id=\"modal\" role=\"dialog\" aria-modal=\"true\"><div class=\"gamebox\"><div class=\"gamehead\"><h2 id=\"gameTitle\">GAME</h2><button class=\"close\" id=\"close\" aria-label=\"Close\">×</button></div><div class=\"playarea\" id=\"playarea\"></div></div></div>\n<script>\n(()=>{const modal=document.getElementById('modal'),area=document.getElementById('playarea'),title=document.getElementById('gameTitle');let cleanup=()=>{};\nfunction open(name){cleanup();modal.classList.add('open');if(name==='tap')tap();if(name==='reaction')reaction();if(name==='memory')memory();if(name==='number')number()}\nfunction close(){cleanup();modal.classList.remove('open');area.innerHTML=''}\ndocument.addEventListener('click',e=>{const b=e.target.closest('[data-game],[data-url]');if(!b)return;if(b.dataset.url){window.open(b.dataset.url,'_blank','noopener');return}open(b.dataset.game)});\nfunction esc(v){return String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]))}\nconst builtins=[\n{id:'neon-tap-rush',name:'NEON TAP RUSH',category:'REFLEX / 30 SEC',description:'Tap cyan targets. Avoid red bombs. Beat the clock.',emoji:'⚡',theme:'cyan',type:'builtin',game:'tap',published:1},\n{id:'reaction-test',name:'REACTION TEST',category:'REACTION / SPEED',description:'Wait for green, then tap as fast as you can.',emoji:'🎯',theme:'pink',type:'builtin',game:'reaction',published:1},\n{id:'memory-flip',name:'MEMORY FLIP',category:'MEMORY / MATCH',description:'Find all matching pairs with as few moves as possible.',emoji:'🧠',theme:'green',type:'builtin',game:'memory',published:1},\n{id:'number-rush',name:'NUMBER RUSH',category:'NUMBER / QUICK',description:'Tap numbers 1 through 15 in order.',emoji:'🔢',theme:'purple',type:'builtin',game:'number',published:1}\n];\nasync function loadGames(){const list=document.getElementById('gameList');let games=builtins;try{const r=await fetch('/api/games',{cache:'no-store'});if(!r.ok)throw Error('API not ready');const data=await r.json();if(Array.isArray(data)&&data.length)games=data;}catch(e){/* Keep the four built-in games playable if the API is not configured yet. */}list.innerHTML=games.filter(g=>g.published).map(g=>`<article class=\"gamecard\"><div class=\"art ${esc(({pink:'pink',green:'green',purple:'purple'})[g.theme]||'')}\"><span class=\"emoji\">${esc(g.emoji||'🎮')}</span></div><div class=\"cardbody\"><div class=\"cardtop\"><span class=\"tag\">${esc(g.category||'JIXXEO GAME')}</span><span>🟢 FREE</span></div><h3>${esc(g.name)}</h3><p>${esc(g.description||'Play free at JIXXEO ARCADE.')}</p><button class=\"play\" ${g.type==='builtin'?`data-game=\"${esc(g.game)}\"`:`data-url=\"${esc(g.url)}\"`}>PLAY NOW →</button><div class=\"tipbox\"><div class=\"tiplabel\">SUPPORT THIS GAME</div><div class=\"tipchoices\"><button type=\"button\" data-tip-amount=\"1\">$1</button><button type=\"button\" data-tip-amount=\"3\">$3</button><button type=\"button\" data-tip-amount=\"5\">$5</button></div><div class=\"tipcustom\"><input type=\"number\" min=\"1\" max=\"500\" step=\"0.01\" inputmode=\"decimal\" placeholder=\"Custom $\" aria-label=\"Custom tip amount\"><button type=\"button\" class=\"tipgo\" data-tip-game=\"${esc(g.id)}\" data-tip-name=\"${esc(g.name)}\">TIP THIS GAME</button></div></div></div></article>`).join('')||'<p>No games are published right now.</p>'}\n\ndocument.addEventListener('click',async e=>{\n const quick=e.target.closest('[data-tip-amount]');\n if(quick){const box=quick.closest('.tipbox');box.querySelectorAll('[data-tip-amount]').forEach(b=>b.classList.remove('selected'));quick.classList.add('selected');box.querySelector('input').value=quick.dataset.tipAmount;return}\n const go=e.target.closest('[data-tip-game]');if(!go)return;\n const box=go.closest('.tipbox'),amount=Number(box.querySelector('input').value);\n if(!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100){alert('Enter a tip from $1.00 to $500.00.');return}\n go.disabled=true;go.textContent='CONNECTING TO PAYPAL…';\n try{const r=await fetch('/api/tips/create',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId:go.dataset.tipGame,amount})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to start PayPal checkout.');window.location.href=d.approve}\n catch(err){alert(err.message);go.disabled=false;go.textContent='TIP THIS GAME'}\n});\n(async()=>{const params=new URLSearchParams(location.search),orderId=params.get('token');if(orderId){try{const r=await fetch('/api/tips/capture',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({orderId})});const d=await r.json();if(!r.ok)throw Error(d.error||'Payment could not be confirmed.');history.replaceState({},'',location.pathname);alert('Thank you! Your '+d.amount+' tip for '+d.gameName+' was received.')}catch(e){alert(e.message)}}else if(params.has('cancelled')){history.replaceState({},'',location.pathname)}})();\nmodal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});\nfunction button(label,fn){let b=document.createElement('button');b.className='gamebtn';b.textContent=label;b.onclick=fn;return b}\nfunction tap(){title.textContent='NEON TAP RUSH';let score=0,time=30,live=false,timer,target=null;area.innerHTML='<h3>READY?</h3><p>Tap cyan targets for +10. Avoid red bombs or lose 5 points. You have 30 seconds.</p>';const scoreEl=document.createElement('div');scoreEl.className='bigscore';scoreEl.textContent='000';area.append(scoreEl);const start=button('START GAME →',begin);area.append(start);function clear(){if(target){target.remove();target=null}}function spawn(){clear();if(!live)return;let bomb=Math.random()<.23,t=document.createElement('button');t.className='taptarget'+(bomb?' bomb':'');t.textContent=bomb?'×':'✦';t.style.left=(Math.random()*Math.max(1,area.clientWidth-82)+5)+'px';t.style.top=(Math.random()*Math.max(1,area.clientHeight-82)+5)+'px';t.onclick=()=>{if(!live)return;score=bomb?Math.max(0,score-5):score+10;scoreEl.textContent=String(score).padStart(3,'0');spawn()};area.append(t);target=t;setTimeout(()=>{if(target===t)clear()},1050)}function begin(){score=0;time=30;live=true;scoreEl.textContent='000';start.remove();const clock=document.createElement('p');clock.textContent='30 seconds left';area.append(clock);spawn();timer=setInterval(()=>{time--;clock.textContent=time+' seconds left';if(time<=0){live=false;clearInterval(timer);clear();clock.textContent='TIME UP! Final score: '+score;area.append(button('PLAY AGAIN ↻',()=>{cleanup();tap()}))}},1000)}cleanup=()=>{live=false;clearInterval(timer);clear()}}\nfunction reaction(){title.textContent='REACTION TEST';area.innerHTML='<h3>TEST YOUR REFLEXES</h3><p>Press start. Wait for the panel to turn green, then tap it quickly. Do not tap early!</p>';let pad=document.createElement('button');pad.className='reactionpad';pad.textContent='PRESS START';area.append(pad);let state='idle',timeout,started;pad.onclick=()=>{if(state==='idle'||state==='done'){state='wait';pad.className='reactionpad wait';pad.textContent='WAIT FOR GREEN...';timeout=setTimeout(()=>{state='go';started=performance.now();pad.className='reactionpad go';pad.textContent='TAP NOW!'},1000+Math.random()*3000)}else if(state==='wait'){clearTimeout(timeout);state='done';pad.className='reactionpad';pad.textContent='TOO EARLY! TAP TO TRY AGAIN'}else if(state==='go'){let ms=Math.round(performance.now()-started);state='done';pad.className='reactionpad';pad.textContent=ms+' ms — TAP TO TRY AGAIN'}};cleanup=()=>clearTimeout(timeout)}\nfunction memory(){title.textContent='MEMORY FLIP';let icons=['🍒','⭐','🚀','🎮','🍀','💎','🔥','🎯'],deck=[...icons,...icons].sort(()=>Math.random()-.5),first=null,lock=false,moves=0,matched=0;area.innerHTML='<h3>FIND THE PAIRS</h3><p>Match all 8 pairs. Tap two cards at a time.</p>';let info=document.createElement('p');info.textContent='Moves: 0';area.append(info);let grid=document.createElement('div');grid.className='memorygrid';area.append(grid);deck.forEach(icon=>{let b=document.createElement('button');b.className='mem';b.textContent='?';b.onclick=()=>{if(lock||b.classList.contains('revealed'))return;b.classList.add('revealed');b.textContent=icon;if(!first){first={b,icon};return}moves++;info.textContent='Moves: '+moves;if(first.icon===icon){matched++;first=null;if(matched===8)info.textContent='YOU WON IN '+moves+' MOVES!'}else{lock=true;let old=first;first=null;setTimeout(()=>{old.b.classList.remove('revealed');old.b.textContent='?';b.classList.remove('revealed');b.textContent='?';lock=false},700)}};grid.append(b)});area.append(button('SHUFFLE ↻',()=>{cleanup();memory()}));cleanup=()=>{}}\nfunction number(){title.textContent='NUMBER RUSH';let nums=[...Array(15)].map((_,i)=>i+1).sort(()=>Math.random()-.5),next=1,seconds=0,started=false,interval;area.innerHTML='<h3>NUMBER RUSH</h3><p>Tap the numbers in order from 1 to 15 as fast as you can.</p>';let status=document.createElement('div');status.className='bigscore';status.textContent='1 → 15';area.append(status);let grid=document.createElement('div');grid.className='numberpad';area.append(grid);nums.forEach(n=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(b.disabled||next>15)return;if(!started){started=true;interval=setInterval(()=>{seconds++;status.textContent=next+' / 15 · '+seconds+'s'},1000)}if(n===next){b.disabled=true;b.style.opacity='.25';next++;if(next===16){clearInterval(interval);status.textContent='DONE IN '+seconds+' SECONDS!';area.append(button('PLAY AGAIN ↻',()=>{cleanup();number()}))}else status.textContent=next+' / 15 · '+seconds+'s'}};grid.append(b)});cleanup=()=>clearInterval(interval)}\nloadGames();document.getElementById('close').onclick=close;\n})();\n</script></body></html>";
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
      const body=await request.json(),gameId=String(body.gameId||""),amount=Number(body.amount);
      if(!validId(gameId)||!Number.isFinite(amount)||amount<1||amount>500||Math.round(amount*100)!==amount*100)return bad("Choose a tip from $1.00 to $500.00.");
      const game=await env.DB.prepare("SELECT id,name FROM games WHERE id=? AND published=1").bind(gameId).first();
      if(!game)return bad("Game not found.",404);
      const auth=btoa(env.PAYPAL_CLIENT_ID+":"+env.PAYPAL_CLIENT_SECRET);
      const tr=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const td=await tr.json();if(!tr.ok||!td.access_token)return bad("PayPal authentication failed.",502);
      const origin=new URL(request.url).origin;
      const pr=await fetch("https://api-m.paypal.com/v2/checkout/orders",{method:"POST",headers:{authorization:"Bearer "+td.access_token,"content-type":"application/json","prefer":"return=representation"},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{custom_id:game.id,description:"JIXXEO ARCADE tip - "+game.name,amount:{currency_code:"USD",value:amount.toFixed(2)}}],application_context:{brand_name:"JIXXEO ARCADE",user_action:"PAY_NOW",shipping_preference:"NO_SHIPPING",return_url:origin+"/",cancel_url:origin+"/?cancelled=1"}})});
      const order=await pr.json();if(!pr.ok||!order.id)return bad("PayPal could not create the payment.",502);
      await env.DB.prepare("INSERT INTO game_tips(paypal_order_id,game_id,game_name,amount_cents,currency,status) VALUES(?,?,?,?,?,'CREATED')").bind(order.id,game.id,game.name,Math.round(amount*100),"USD").run();
      const approve=(order.links||[]).find(x=>x.rel==="approve"||x.rel==="payer-action")?.href;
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
      const tr=await fetch("https://api-m.paypal.com/v1/oauth2/token",{method:"POST",headers:{authorization:"Basic "+auth,"content-type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
      const td=await tr.json();if(!tr.ok||!td.access_token)return bad("PayPal authentication failed.",502);
      const cr=await fetch("https://api-m.paypal.com/v2/checkout/orders/"+encodeURIComponent(orderId)+"/capture",{method:"POST",headers:{authorization:"Bearer "+td.access_token,"content-type":"application/json","prefer":"return=representation"}});
      const capture=await cr.json();if(!cr.ok)return bad("PayPal could not complete the payment.",502);
      const payment=(capture.purchase_units||[])[0]?.payments?.captures?.[0];
      if(capture.status!=="COMPLETED"||payment?.status!=="COMPLETED"||payment.amount?.currency_code!=="USD"||Math.round(Number(payment.amount?.value)*100)!==pending.amount_cents)return bad("PayPal did not confirm the expected completed payment.",409);
      await env.DB.prepare("UPDATE game_tips SET paypal_capture_id=?,status='COMPLETED',captured_at=CURRENT_TIMESTAMP WHERE paypal_order_id=?").bind(payment.id,orderId).run();
      return json({ok:true,gameName:pending.game_name,amount:(pending.amount_cents/100).toFixed(2)});
    }

    if(path==="/admin.html"&&!owner(request,env))return new Response("Owner access required. Sign in through your configured Cloudflare Access application.",{status:403});
    if(!path.startsWith("/api/admin/")){
      const assetResponse=await env.ASSETS.fetch(request);
      if(assetResponse.status!==404||!(path==="/"||path==="/index.html"))return assetResponse;
      return new Response(HOMEPAGE_HTML,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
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
