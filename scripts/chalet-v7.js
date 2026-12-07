/* ============================================================
   V7 — 🏡 Chalé do grupo
   Um lugar da mesa inteira, liberado pelo Mestre (depois dos 5
   ginásios). Todo mundo da mesa mexe junto, ao vivo:
   • Casa: cada jogador deixa Pokémon do PC morando lá. Morar no chalé
     dá Felicidade com o tempo (+1 a cada 2 horas).
   • Horta: canteiros de frutas; leva horas reais para crescer; quem
     colhe leva as frutas para a Bolsa. Pokémon de Planta, Água ou
     Terra morando no chalé fazem crescer 25% mais rápido.
   • Treino: o Pokémon treina sozinho por algumas horas e volta com PPg.
   • Coleta: o Pokémon sai sozinho e volta com itens do tipo dele.
   • Creche: dois moradores que combinam deixam um ovo; quem pega leva
     o ovo, que choca andando na Exploração.
   • Melhorias: mais camas e canteiros.
   Os dados ficam no Supabase (hh_chalet), um por mesa, com controle de
   versão para duas pessoas não apagarem a mudança da outra.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const PX=(n,s)=>window.hhArenaPix?window.hhArenaPix.svg(n,s):"";
  const H=36e5,R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||(state.trainer={});}};
  const mesa=()=>window.hhMesa;
  const me=()=>mesa()?.state?.player||"";
  const myName=()=>mesa()?.state?.name||T().name||"Treinador";
  const itemSprite=s=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${s}.png`;
  const itemName=s=>(typeof POKEAPI_ITEM_BY_SLUG!=="undefined"&&POKEAPI_ITEM_BY_SLUG.get(s)?.name)||s.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");
  const fmt=ms=>{if(ms<=0)return "pronto";const m=Math.ceil(ms/6e4);return m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m} min`;};
  const TYPE_COLOR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const nT=t=>{try{return normalizeTypeName(t)||t;}catch(e){return t;}};
  const pImg=p=>{try{return displayPokemonImage(p)||p.imageUrl||"";}catch(e){return p?.imageUrl||"";}};

  /* ---------------- regras ---------------- */
  const LEVELS=[{beds:4,plots:4,cost:0,label:"Chalé simples"},{beds:6,plots:6,cost:3000,label:"Chalé reformado"},{beds:8,plots:9,cost:8000,label:"Casa de campo"}];
  const CROPS=[
    {slug:"oran-berry",h:2,y:[2,3],cost:20},{slug:"pecha-berry",h:2,y:[2,3],cost:20},{slug:"cheri-berry",h:2,y:[2,3],cost:20},
    {slug:"chesto-berry",h:2,y:[2,3],cost:20},{slug:"rawst-berry",h:2,y:[2,3],cost:20},{slug:"aspear-berry",h:2,y:[2,3],cost:20},
    {slug:"leppa-berry",h:4,y:[1,2],cost:40},{slug:"sitrus-berry",h:6,y:[1,2],cost:60},{slug:"lum-berry",h:10,y:[1,1],cost:120}];
  const HELP_TYPES=["Grass","Water","Ground"];
  const FORAGE={Water:["pearl","heart-scale","mystic-water","big-pearl"],Rock:["hard-stone","everstone","star-piece","smooth-rock"],Ground:["soft-sand","hard-stone","everstone"],
    Grass:["tiny-mushroom","big-root","miracle-seed","leaf-stone"],Bug:["silver-powder","tiny-mushroom","shed-shell"],Fire:["charcoal","fire-stone","heat-rock"],
    Electric:["magnet","thunder-stone","cell-battery"],Ice:["never-melt-ice","ice-stone","icy-rock"],Flying:["sharp-beak","pretty-feather"],
    Psychic:["twisted-spoon","moon-stone","star-piece"],Fairy:["moon-stone","pretty-feather","star-piece"],Ghost:["spell-tag","dusk-stone"],Dark:["black-glasses","dusk-stone"],
    Poison:["poison-barb","black-sludge"],Steel:["metal-coat","iron-ball"],Dragon:["dragon-scale","dragon-fang"],Fighting:["black-belt","potion"],Normal:["potion","poke-ball","super-potion","oran-berry"]};
  const FORAGE_OPTS=[[2,1],[4,2],[8,4]],TRAIN_OPTS=[[3,1,1],[8,2,3]];
  const EGG_H=3;

  /* ---------------- dados compartilhados ---------------- */
  let C={unlocked:false,state:null,rev:0,loaded:false,err:""};
  const blank=()=>({level:0,residents:[],plots:[],daycare:{a:"",b:""},log:[]});
  function norm(s){s=s&&typeof s==="object"?s:blank();s.level=Math.max(0,Math.min(2,Number(s.level||0)));s.residents=Array.isArray(s.residents)?s.residents:[];
    const n=LEVELS[s.level].plots;s.plots=Array.isArray(s.plots)?s.plots.slice(0,n):[];while(s.plots.length<n)s.plots.push(null);s.daycare=s.daycare||{a:"",b:""};s.log=Array.isArray(s.log)?s.log.slice(0,40):[];return s;}
  async function load(){
    if(!mesa()?.joined?.())return;
    try{const r=await mesa().prpc("hh_chalet_get",{});C.unlocked=!!r.unlocked;C.state=norm(r.state);C.rev=Number(r.rev||0);C.loaded=true;C.err="";}
    catch(e){C.err=e.message||"Sem conexão.";C.loaded=true;}
  }
  /* muda o estado da mesa: pega a versão mais nova, aplica e salva (tenta de novo se alguém mexeu junto) */
  async function mutate(fn){
    for(let t=0;t<4;t++){
      const s=JSON.parse(JSON.stringify(C.state||blank()));
      const out=fn(s);if(out===false)return false;
      const r=await mesa().prpc("hh_chalet_save",{p_rev:C.rev,p_state:s});
      if(r.ok){C.state=norm(s);C.rev=r.rev;return out??true;}
      C.state=norm(r.state);C.rev=Number(r.rev||0);
    }
    throw new Error("Muita gente mexendo ao mesmo tempo. Tente de novo.");
  }
  const say=(s,text)=>{s.log.unshift({at:Date.now(),text:String(text).slice(0,160)});s.log=s.log.slice(0,40);};
  const res=(s,k)=>s.residents.find(r=>r.key===k);
  const busy=r=>!!r?.job;
  const mine=r=>r.owner===me();
  const helperOn=s=>s.residents.some(r=>!busy(r)&&(r.types||[]).some(t=>HELP_TYPES.includes(t)));

  /* ---------------- ações ---------------- */
  /* arte pequena (as artes de Fakemon ficam na ficha como imagem embutida) */
  async function smallArt(src){
    if(!src)return "";if(/^https?:/.test(src))return src;
    try{const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=ko;im.src=src;});
      const k=Math.min(1,80/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);const out=c.toDataURL("image/webp",.8);return out.length<20000?out:"";}catch(e){return "";}
  }
  function snap(p,img){
    return {key:`${me()}:${p.id}`,owner:me(),ownerName:myName(),mon:p.id,name:String(p.name||"Pokémon").slice(0,30),img:img||"",
      types:[nT(p.type1),nT(p.type2)].filter(Boolean),level:Number(p.level||1),sp:String(p.apiData?.speciesName||p.apiData?.pokemonName||p.name||"").toLowerCase().replace(/\s+/g,"-"),
      official:!!(p.apiData?.pokemonId||/pok[eé]api/i.test(p.apiData?.source||"")),at:Date.now(),happyAt:Date.now(),job:null};
  }
  const localMon=r=>(state.pokemon||[]).find(p=>p.id===r.mon);
  async function moveIn(id){
    const p=(state.pokemon||[]).find(x=>x.id===id);if(!p)return;
    const img=await smallArt(pImg(p));
    await mutate(s=>{const beds=LEVELS[s.level].beds;if(s.residents.length>=beds){toast("Sem camas livres. Faça uma melhoria no chalé.");return false;}
      if(s.residents.some(r=>r.key===`${me()}:${p.id}`))return false;s.residents.push(snap(p,img));say(s,`${myName()} trouxe ${p.name} para morar no chalé.`);});
    sfx("select");
  }
  async function moveOut(k){
    await mutate(s=>{const r=res(s,k);if(!r||!mine(r))return false;if(busy(r)){toast(`${r.name} está ${r.job.kind==="train"?"treinando":"coletando"}: espere voltar.`);return false;}
      s.residents=s.residents.filter(x=>x!==r);if(s.daycare.a===k)s.daycare.a="";if(s.daycare.b===k)s.daycare.b="";s.daycare.start=0;say(s,`${r.name} voltou para o PC de ${r.ownerName}.`);});
  }
  /* felicidade de quem mora lá (aplicada na ficha do dono quando ele abre o chalé) */
  async function claimLiving(){
    const own=(C.state?.residents||[]).filter(r=>mine(r)&&Date.now()-Number(r.happyAt||0)>=2*H);if(!own.length)return;
    let gained=[];
    await mutate(s=>{gained=[];for(const r of s.residents.filter(mine)){const n=Math.floor((Date.now()-Number(r.happyAt||0))/(2*H));if(n<1)continue;r.happyAt=Number(r.happyAt||0)+n*2*H;gained.push([r,n]);}if(!gained.length)return false;});
    let msg=[];for(const [r,n] of gained){const p=localMon(r);if(!p)continue;const g=window.hhLife?window.hhLife.addHappy(p,Math.min(n,24)):(p.happiness=Math.min(255,Number(p.happiness||0)+n),n);if(g)msg.push(`${p.name} +${g}`);}
    if(msg.length){try{saveState();}catch(e){}toast(`🏡 A vida no chalé deixou o time feliz: ${msg.join(", ")} ♥`);}
  }
  async function plant(i,slug){
    const crop=CROPS.find(c=>c.slug===slug);if(!crop)return;
    const t=T();if(Number(t.money||0)<crop.cost){toast(`Precisa de ₽ ${crop.cost} para as sementes.`);return;}
    const ok=await mutate(s=>{if(s.plots[i])return false;const fast=helperOn(s);const dur=crop.h*H*(fast?.75:1);
      s.plots[i]={slug,by:me(),byName:myName(),start:Date.now(),end:Date.now()+dur,fast};say(s,`${myName()} plantou ${itemName(slug)}${fast?" (com ajuda dos Pokémon: 25% mais rápido)":""}.`);});
    if(ok){t.money=Number(t.money||0)-crop.cost;try{saveState();}catch(e){}sfx("select");}
  }
  async function harvest(i){
    let got=null;
    await mutate(s=>{const pl=s.plots[i];if(!pl||Date.now()<pl.end)return false;const crop=CROPS.find(c=>c.slug===pl.slug);const n=R(crop?.y?.[0]||1,crop?.y?.[1]||1)+(pl.fast?1:0);
      got={slug:pl.slug,n};s.plots[i]=null;say(s,`${myName()} colheu ${itemName(pl.slug)} ×${n}.`);});
    if(got){give(got.slug,got.n);toast(`🧺 ${itemName(got.slug)} ×${got.n} foi para a sua Bolsa.`);sfx("coin");}
  }
  function give(slug,n){
    try{if(window.hhItemsUI?.addOfficial){window.hhItemsUI.addOfficial(slug,n);}
      else if(typeof setBagQuantity==="function"&&typeof bagQuantity==="function")setBagQuantity(slug,bagQuantity(slug)+n,{render:false,save:false});}catch(e){console.error(e);}
    try{saveState();renderAll();}catch(e){}
  }
  async function startJob(k,kind,h){
    await mutate(s=>{const r=res(s,k);if(!r||!mine(r)||busy(r))return false;if(s.daycare.a===k||s.daycare.b===k){toast(`${r.name} está na creche.`);return false;}
      r.job={kind,start:Date.now(),end:Date.now()+h*H,h};say(s,kind==="train"?`${r.name} (${r.ownerName}) começou a treinar sozinho por ${h}h.`:`${r.name} (${r.ownerName}) saiu para coletar por ${h}h.`);});
    sfx("select");
  }
  async function claimJob(k){
    let job=null,who=null;
    await mutate(s=>{const r=res(s,k);if(!r||!mine(r)||!r.job||Date.now()<r.job.end)return false;job=r.job;who={...r};r.job=null;
      say(s,job.kind==="train"?`${r.name} voltou do treino mais forte.`:`${r.name} voltou da coleta com a bolsa cheia.`);});
    if(!job)return;
    const p=localMon(who);
    if(job.kind==="train"){
      const o=TRAIN_OPTS.find(x=>x[0]===job.h)||TRAIN_OPTS[0];
      if(p){p.currentPpg=Number(p.currentPpg||0)+o[1];window.hhLife?.addHappy(p,o[2]);window.hhLife?.addEntry(p,{kind:"moment",title:"Treinou no chalé",text:`${job.h}h de treino sozinho: +${o[1]} PPg.`});try{saveState();renderAll();}catch(e){}}
      toast(`🏋 ${who.name} voltou do treino: +${o[1]} PPg${o[2]?` e +${o[2]} Felicidade`:""}.`);
    }else{
      const o=FORAGE_OPTS.find(x=>x[0]===job.h)||FORAGE_OPTS[0];
      const pool=[...new Set((who.types||["Normal"]).flatMap(t=>FORAGE[t]||FORAGE.Normal))];
      const got={};for(let i=0;i<o[1];i++){const sl=pick(pool);got[sl]=(got[sl]||0)+1;}
      Object.entries(got).forEach(([sl,n])=>give(sl,n));
      toast(`🧺 ${who.name} trouxe: ${Object.entries(got).map(([sl,n])=>`${itemName(sl)} ×${n}`).join(", ")}.`);
    }
    sfx("coin");
  }
  async function upgrade(){
    let cost=0;
    const t=T();
    const ok=await mutate(s=>{if(s.level>=LEVELS.length-1)return false;cost=LEVELS[s.level+1].cost;if(Number(t.money||0)<cost){toast(`A melhoria custa ₽ ${cost.toLocaleString("pt-BR")}.`);return false;}
      s.level++;const n=LEVELS[s.level].plots;while(s.plots.length<n)s.plots.push(null);say(s,`${myName()} pagou a reforma: agora é ${LEVELS[s.level].label}!`);});
    if(ok===true&&cost){t.money=Number(t.money||0)-cost;try{saveState();}catch(e){}sfx("level");}
  }
  /* creche */
  const spCache=new Map();
  async function species(name){
    if(spCache.has(name))return spCache.get(name);
    const pr=(async()=>{let r=await fetch(`https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(name)}`);
      if(!r.ok){const pk=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`).then(x=>x.ok?x.json():null);if(!pk)throw new Error("espécie desconhecida");r=await fetch(pk.species.url);}
      const sp=await r.json();let base=sp.name;try{base=(await fetch(sp.evolution_chain.url).then(x=>x.json())).chain.species.name;}catch(e){}
      return {name:sp.name,groups:(sp.egg_groups||[]).map(g=>g.name),hatch:Number(sp.hatch_counter||20),base};})();
    spCache.set(name,pr);pr.catch(()=>spCache.delete(name));return pr;
  }
  async function pairInfo(a,b){
    if(!a||!b)return {ok:false,why:"Escolha dois moradores."};
    if(!a.official||!b.official)return a.sp===b.sp?{ok:true,why:"Mesma espécie.",baby:JSON.stringify({gm:true,name:a.name}),need:40}:{ok:false,why:"Fakemon só deixam ovo com outro da mesma espécie."};
    try{const [A,B]=await Promise.all([species(a.sp),species(b.sp)]);const no=x=>x.groups.includes("no-eggs");
      if(no(A)||no(B))return {ok:false,why:"Um deles não pode ter filhotes."};
      const dA=A.name==="ditto",dB=B.name==="ditto";if(dA&&dB)return {ok:false,why:"Dois Ditto não deixam ovo."};
      if(dA||dB){const m=dA?B:A;return {ok:true,why:"Com o Ditto, qualquer um deixa ovo.",baby:m.base,need:Math.max(20,Math.min(120,m.hatch*2))};}
      const g=A.groups.filter(x=>B.groups.includes(x));return g.length?{ok:true,why:`Mesmo grupo de ovo: ${g.join(", ")}.`,baby:A.base,need:Math.max(20,Math.min(120,A.hatch*2))}:{ok:false,why:"Eles não combinam (grupos de ovo diferentes)."};}
    catch(e){return {ok:false,why:"Não consegui consultar a PokéAPI."};}
  }
  async function setDaycare(slot,k){
    const s0=C.state;const other=s0.daycare[slot==="a"?"b":"a"];
    const A=slot==="a"?res(s0,k):res(s0,other),B=slot==="a"?res(s0,other):res(s0,k);
    const info=k&&A&&B?await pairInfo(A,B):{ok:false,why:""};
    await mutate(s=>{const r=k?res(s,k):null;if(k&&(!r||busy(r)))return false;s.daycare[slot]=k||"";Object.assign(s.daycare,{ok:!!info.ok,why:info.why,baby:info.baby||"",need:info.need||40,start:info.ok?Date.now():0});
      if(r)say(s,`${r.name} foi para a creche.`);});
  }
  async function takeEgg(){
    let egg=null;
    await mutate(s=>{const d=s.daycare;if(!d.ok||!d.start||Date.now()<d.start+EGG_H*H)return false;
      let name=d.baby,gm=false;try{const j=JSON.parse(d.baby);if(j.gm){gm=true;name=j.name;}}catch(e){}
      egg={id:Math.random().toString(36).slice(2,11),species:name,gm,need:Number(d.need||40),steps:0,at:Date.now(),from:[res(s,d.a)?.name,res(s,d.b)?.name].filter(Boolean)};
      d.start=Date.now();say(s,`${myName()} pegou um ovo na creche!`);});
    if(egg){const t=T();t.eggs=Array.isArray(t.eggs)?t.eggs:[];t.eggs.push(egg);try{saveState();}catch(e){}toast("🥚 Ovo na mochila! Ele choca enquanto você anda na Exploração.");sfx("level");}
  }

  /* ---------------- tela ---------------- */
  let root=null,timer=0;
  const ui={tab:"casa",busy:false,picker:null};
  function open(){
    if(!root){root=document.createElement("div");root.className="ch7";root.hidden=true;document.body.appendChild(root);
      root.addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(e.target===root)return close();if(b&&!b.disabled)act(b.dataset.ch,b.dataset.v,b.dataset.w);});
      root.addEventListener("change",e=>{const s=e.target.closest("[data-chsel]");if(s&&s.value)act(s.dataset.chsel,s.value,s.dataset.w);});}
    root.hidden=false;document.body.classList.add("ch7-open");render();sfx("page");
    (async()=>{await load();render();if(C.unlocked)claimLiving().then(render).catch(()=>{});})();
    clearInterval(timer);timer=setInterval(async()=>{if(root.hidden){clearInterval(timer);return;}if(document.hidden)return;await load();render();},10000);
    clearInterval(open.tick);open.tick=setInterval(()=>{if(!root.hidden)paintTimers();},1000);
  }
  function close(){if(root)root.hidden=true;document.body.classList.remove("ch7-open");clearInterval(timer);clearInterval(open.tick);try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  async function act(a,v,w){
    if(a==="close")return close();
    if(a==="tab"){ui.tab=v;ui.picker=null;render();return;}
    if(a==="picker"){ui.picker=ui.picker===v?null:v;render();return;}
    if(a==="mesa"){close();mesa()?.open();return;}
    if(ui.busy)return;ui.busy=true;render();
    try{
      if(a==="in")await moveIn(v);
      else if(a==="out")await moveOut(v);
      else if(a==="plant"){await plant(Number(w),v);ui.picker=null;}
      else if(a==="harvest")await harvest(Number(v));
      else if(a==="job")await startJob(v,w.split(":")[0],Number(w.split(":")[1]));
      else if(a==="claim")await claimJob(v);
      else if(a==="upgrade"){if(confirm(`Reformar o chalé por ₽ ${LEVELS[(C.state?.level||0)+1].cost.toLocaleString("pt-BR")} (sai do seu dinheiro)?`))await upgrade();}
      else if(a==="day")await setDaycare(w,v==="-"?"":v);
      else if(a==="egg")await takeEgg();
      else if(a==="reload")await load();
    }catch(e){toast(e.message||String(e));}
    ui.busy=false;render();
  }
  const dayTint=()=>{const h=new Date().getHours();return h>=19||h<6?"night":h>=17?"dusk":"day";};
  /* plantinhas em pixel art (estilo fazendinha): broto → muda → arbusto com a fruta */
  const SPAL={k:"#2a3a1e",g:"#5fb84a",G:"#3f8a34",l:"#9be07a",d:"#6b4426",b:"#8a5a34"};
  const SPR={
    s1:["........","........","...l.l..","...gGg..","....G...","...bbb..","..bdddb.","........"],
    s2:["..l..l..",".lgg.gl.",".gGGgGg.","..gGGg..","...GG...","..gGGg..",".bbbbbb.","bddddddb"],
    s3:["..lgggl.",".lgGGGgl","lgGGgGGg","gGGgGGGg",".gGGGGg.","..gGGg..",".bbbbbb.","bddddddb"]};
  function sprite(n,cls=""){
    const rows=SPR[n];let r="";
    rows.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(!SPAL[c]){x++;continue;}let w=1;while(row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${SPAL[c]}"/>`;x+=w;}});
    return `<svg class="ch7-spr ${cls}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  function plotSprite(pl){
    if(!pl)return "";
    const pct=Math.min(1,(Date.now()-pl.start)/(pl.end-pl.start));
    if(pct>=1)return `${sprite("s3")}<img class="ch7-fruit" src="${itemSprite(pl.slug)}" alt="">`;
    return sprite(pct>.5?"s2":"s1");
  }
  function scene(s){
    const lv=LEVELS[s.level];
    const walkers=s.residents.slice(0,10).map((r,i)=>`<span class="ch7-walker${busy(r)?" away":""}" style="--i:${i};left:${4+(i*37)%40}%" title="${esc(r.name)} · ${esc(r.ownerName)}${busy(r)?(r.job.kind==="train"?" · treinando":" · coletando"):""}">${r.img?`<img src="${esc(r.img)}" alt="">`:`<i style="--t:${TYPE_COLOR[r.types?.[0]]||"#999"}">${esc(r.name[0]||"?")}</i>`}</span>`).join("");
    const cells=Array.from({length:10},(_,i)=>{const pl=s.plots[i];return i<s.plots.length?`<i class="ch7-cell${pl?" on":""}${pl&&Date.now()>=pl.end?" ready":""}">${plotSprite(pl)}</i>`:`<i class="ch7-cell off"></i>`;}).join("");
    return `<div class="ch7-scene tod-${dayTint()}"><div class="ch7-stage">
      <div class="ch7-field">${cells}</div>
      <div class="ch7-lawn">${walkers}</div>
      <b class="ch7-sign">${esc(lv.label)}</b>
    </div></div>`;
  }
  const TABS=[["casa","bed","Casa"],["horta","sprout","Horta"],["treino","dumbbell","Treino"],["coleta","basket","Coleta"],["creche","egg","Creche"],["diario","chat","Diário"]];
  function resCard(r,extra=""){
    return `<article class="ch7-res${mine(r)?" mine":""}${busy(r)?" away":""}" style="--t:${TYPE_COLOR[r.types?.[0]]||"#999"}">
      <span class="ch7-face">${r.img?`<img src="${esc(r.img)}" alt="">`:`<i>${esc(r.name[0]||"?")}</i>`}</span>
      <div><b>${esc(r.name)}</b><small>Lv. ${r.level} · de ${esc(r.ownerName)}${mine(r)?" (você)":""}</small>${busy(r)?`<em class="ch7-job" data-end="${r.job.end}">${r.job.kind==="train"?"🏋 treinando":"🧺 coletando"} · <span class="ch7-t" data-end="${r.job.end}">${fmt(r.job.end-Date.now())}</span></em>`:""}</div>${extra}</article>`;
  }
  function body(s){
    const lv=LEVELS[s.level],myRes=s.residents.filter(mine),free=r=>!busy(r)&&s.daycare.a!==r.key&&s.daycare.b!==r.key;
    if(ui.tab==="casa"){
      const pc=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")!=="team"&&!s.residents.some(r=>r.key===`${me()}:${p.id}`));
      return `<div class="ch7-head"><p>Moradores <b>${s.residents.length}/${lv.beds}</b> camas. Quem mora aqui ganha <b>+1 de Felicidade a cada 2 horas</b> (entra na sua ficha quando você abre o chalé).</p>
          ${s.level<LEVELS.length-1?`<button type="button" class="ch7-btn gold" data-ch="upgrade">${PX("house",18)} Reformar · ₽ ${LEVELS[s.level+1].cost.toLocaleString("pt-BR")}<small>${LEVELS[s.level+1].beds} camas · ${LEVELS[s.level+1].plots} canteiros</small></button>`:`<span class="ch7-max">🏆 Chalé no nível máximo</span>`}</div>
        <div class="ch7-grid">${s.residents.map(r=>resCard(r,mine(r)?`<button type="button" class="ch7-mini" data-ch="out" data-v="${esc(r.key)}" ${busy(r)?"disabled":""}>Levar de volta</button>`:"")).join("")}
          ${s.residents.length<lv.beds?`<article class="ch7-res add"><label class="ch7-addsel">${PX("bed",30)}<span>Trazer um Pokémon do seu PC</span><select data-chsel="in"><option value="">Escolher…</option>${pc.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · Lv. ${Number(p.level||1)}</option>`).join("")}</select></label></article>`:""}</div>
        ${!pc.length&&!myRes.length?`<p class="ch7-note">Só Pokémon que estão no PC (fora da Equipe) podem morar no chalé.</p>`:""}`;
    }
    if(ui.tab==="horta"){
      const fast=helperOn(s);
      return `<div class="ch7-head"><p>Plante e volte depois: as frutas crescem em <b>horas reais</b>, mesmo com o site fechado. Quem colhe leva para a Bolsa.${fast?` <b class="ok">🌱 Há um Pokémon de Planta/Água/Terra em casa: tudo cresce 25% mais rápido e rende +1.</b>`:` Um morador de Planta, Água ou Terra faz crescer mais rápido.`}</p></div>
        <div class="ch7-plots">${s.plots.map((pl,i)=>{
          if(!pl)return `<div class="ch7-plot empty"><button type="button" class="ch7-plotbtn" data-ch="picker" data-v="p${i}">${PX("sprout",34)}<span>Plantar</span></button>
            ${ui.picker===`p${i}`?`<div class="ch7-seeds">${CROPS.map(c=>`<button type="button" data-ch="plant" data-v="${c.slug}" data-w="${i}" title="${esc(itemName(c.slug))}: ${c.h}h · rende ${c.y[0]}${c.y[1]!==c.y[0]?`–${c.y[1]}`:""}"><img src="${itemSprite(c.slug)}" alt=""><b>${esc(itemName(c.slug).replace(/ Berry$/,""))}</b><small>${c.h}h · ₽${c.cost}</small></button>`).join("")}</div>`:""}</div>`;
          const ready=Date.now()>=pl.end,pct=Math.min(100,Math.round(100*(Date.now()-pl.start)/(pl.end-pl.start)));
          return `<div class="ch7-plot${ready?" ready":""}"><span class="ch7-crop g${ready?3:pct>50?2:1}">${ready?`<img src="${itemSprite(pl.slug)}" alt="">`:sprite(pct>50?"s2":"s1")}</span><b>${esc(itemName(pl.slug))}</b>
            <i class="ch7-bar"><em style="width:${pct}%"></em></i><small>${ready?"Pronto para colher!":`<span class="ch7-t" data-end="${pl.end}">${fmt(pl.end-Date.now())}</span> · plantado por ${esc(pl.byName)}`}</small>
            ${ready?`<button type="button" class="ch7-btn" data-ch="harvest" data-v="${i}">🧺 Colher</button>`:""}</div>`;}).join("")}</div>`;
    }
    if(ui.tab==="treino"||ui.tab==="coleta"){
      const kind=ui.tab==="treino"?"train":"forage",opts=kind==="train"?TRAIN_OPTS:FORAGE_OPTS;
      const list=s.residents.filter(r=>r.job?.kind===kind);
      return `<div class="ch7-head"><p>${kind==="train"?"O Pokémon treina sozinho e volta com <b>PPg</b>: 3h = +1 PPg · 8h = +2 PPg e +3 de Felicidade.":"O Pokémon sai sozinho e volta com itens do <b>tipo dele</b> (Água traz pérolas, Pedra traz pedras…): 2h = 1 item · 4h = 2 · 8h = 4."} Só o dono manda e recebe.</p></div>
        ${list.length?`<h4 class="ch7-h">${kind==="train"?"Treinando agora":"Fora coletando"}</h4><div class="ch7-grid">${list.map(r=>resCard(r,mine(r)&&Date.now()>=r.job.end?`<button type="button" class="ch7-btn" data-ch="claim" data-v="${esc(r.key)}">${kind==="train"?"🏋 Receber":"🧺 Abrir a bolsa"}</button>`:"")).join("")}</div>`:""}
        <h4 class="ch7-h">Seus moradores livres</h4>
        <div class="ch7-grid">${myRes.filter(free).map(r=>resCard(r,`<div class="ch7-opts">${opts.map(o=>`<button type="button" class="ch7-mini" data-ch="job" data-v="${esc(r.key)}" data-w="${kind}:${o[0]}">${o[0]}h</button>`).join("")}</div>`)).join("")||`<p class="ch7-note">Nenhum morador seu livre. Traga Pokémon do PC na aba <b>Casa</b>.</p>`}</div>`;
    }
    if(ui.tab==="creche"){
      const d=s.daycare,A=res(s,d.a),B=res(s,d.b);
      const opts=slot=>`<select data-chsel="day" data-w="${slot}"><option value="">${(slot==="a"?A:B)?"Trocar…":"Escolher morador…"}</option>${(slot==="a"?A:B)?`<option value="-">— tirar da creche —</option>`:""}${s.residents.filter(r=>!busy(r)&&r.key!==d.a&&r.key!==d.b).map(r=>`<option value="${esc(r.key)}">${esc(r.name)} (${esc(r.ownerName)})</option>`).join("")}</select>`;
      const ready=d.ok&&d.start&&Date.now()>=d.start+EGG_H*H;
      return `<div class="ch7-head"><p>Dois moradores que combinam (mesmo grupo de ovo, ou um Ditto) deixam um ovo a cada <b>${EGG_H} horas</b>. Pode ser Pokémon de jogadores diferentes! O ovo choca enquanto você anda na Exploração.</p></div>
        <div class="ch7-pair">${[["a",A],["b",B]].map(([k,r])=>`<div class="ch7-dslot">${r?resCard(r):`<span class="ch7-dempty">${PX("egg",34)}</span>`}${opts(k)}</div>`).join(`<i class="ch7-heart ${d.ok?"on":""}">♥</i>`)}</div>
        <p class="ch7-why ${d.ok?"ok":""}">${A&&B?esc(d.why||""):"Escolha dois moradores."}${d.ok&&!ready?` · próximo ovo em <span class="ch7-t" data-end="${d.start+EGG_H*H}">${fmt(d.start+EGG_H*H-Date.now())}</span>`:""}</p>
        ${ready?`<button type="button" class="ch7-btn gold big" data-ch="egg">🥚 Pegar o ovo</button>`:""}
        ${(T().eggs||[]).length?`<p class="ch7-note">Você carrega ${(T().eggs||[]).length} ovo(s). Eles chocam andando na Exploração.</p>`:""}`;
    }
    return `<ol class="ch7-log">${s.log.map(l=>`<li><time>${new Date(l.at).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</time><span>${esc(l.text)}</span></li>`).join("")||`<li class="ch7-note">Nada aconteceu ainda.</li>`}</ol>`;
  }
  function render(){
    if(!root||root.hidden)return;
    const joined=mesa()?.joined?.();
    let inner;
    if(!joined)inner=locked("O Chalé é do grupo inteiro: entre na <b>Mesa</b> do Mestre para ver.",true);
    else if(!C.loaded)inner=`<div class="ch7-lock"><p>Abrindo o chalé…</p></div>`;
    else if(C.err&&!C.state)inner=locked(esc(C.err));
    else if(!C.unlocked)inner=locked("Liberado pelo Mestre depois dos <b>5 ginásios</b>. Ali o grupo vai ter casa, horta, treino e creche para os Pokémon.");
    else{const s=C.state;inner=`${scene(s)}
      <nav class="ch7-tabs">${TABS.map(([k,i,l])=>`<button type="button" class="${ui.tab===k?"on":""}" data-ch="tab" data-v="${k}">${PX(i,20)}<span>${l}</span>${k==="horta"&&s.plots.some(p=>p&&Date.now()>=p.end)?`<i class="ch7-dot"></i>`:""}${(k==="treino"||k==="coleta")&&s.residents.some(r=>mine(r)&&r.job?.kind===(k==="treino"?"train":"forage")&&Date.now()>=r.job.end)?`<i class="ch7-dot"></i>`:""}${k==="creche"&&s.daycare.ok&&Date.now()>=s.daycare.start+EGG_H*H?`<i class="ch7-dot"></i>`:""}</button>`).join("")}</nav>
      <section class="ch7-body${ui.busy?" busy":""}">${body(s)}</section>`;}
    const badges=(T().badges||[]).filter(b=>b&&b.earned).length;
    const html=`<div class="ch7-win" role="dialog" aria-label="Chalé">
      <header class="ch7-top"><span class="ch7-logo">${PX("house",34)}</span><div><b>Chalé</b><small>${joined?esc(mesa().state.mesaName||"Mesa"):"do grupo"} · ${C.unlocked&&C.state?`${C.state.residents.length} morador${C.state.residents.length===1?"":"es"}`:`🏅 ${badges}/5 insígnias`}</small></div>
        <button type="button" class="ch7-btn ghost" data-ch="reload" title="Atualizar">⟳</button><button type="button" class="ch7-btn ghost" data-ch="close">✕ Fechar</button></header>${inner}</div>`;
    if(root._html===html)return;root._html=html;
    const sc=root.querySelector(".ch7-body")?.scrollTop||0;root.innerHTML=html;const b=root.querySelector(".ch7-body");if(b)b.scrollTop=sc;
  }
  function locked(text,mesaBtn){
    const badges=(T().badges||[]).filter(b=>b&&b.earned).length;
    return `<div class="ch7-lock"><div class="ch7-lockart"><span class="ch7-lockimg"></span><span class="ch7-lockbadge">${PX("lock",44)}</span></div>
      <h3>Chalé trancado</h3><p>${text}</p>
      <div class="ch7-badges">${Array.from({length:5},(_,i)=>`<i class="${i<badges?"on":""}">${PX("medal",26)}</i>`).join("")}</div>
      <ul class="ch7-preview"><li>${PX("bed",22)} Casa para os Pokémon</li><li>${PX("sprout",22)} Horta de frutas</li><li>${PX("dumbbell",22)} Treino sozinho</li><li>${PX("basket",22)} Coleta de itens</li><li>${PX("egg",22)} Creche e ovos</li></ul>
      ${mesaBtn?`<button type="button" class="ch7-btn gold" data-ch="mesa">Abrir a Mesa</button>`:""}</div>`;
  }
  function paintTimers(){
    if(!root)return;let done=false;
    root.querySelectorAll(".ch7-t[data-end]").forEach(el=>{const ms=Number(el.dataset.end)-Date.now();el.textContent=fmt(ms);if(ms<=0)done=true;});
    if(done){root._html="";render();}
  }
  /* para o card da Aventura */
  async function summary(){if(mesa()?.joined?.()&&!C.loaded)await load();return {joined:!!mesa()?.joined?.(),unlocked:C.unlocked,residents:C.state?.residents?.length||0,
    ready:C.state?(C.state.plots.filter(p=>p&&Date.now()>=p.end).length+C.state.residents.filter(r=>mine(r)&&r.job&&Date.now()>=r.job.end).length):0};}
  window.hhChalet={open,close,summary,get data(){return C;},load};
})();
