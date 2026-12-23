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
  /* modo Mestre: quem está conectado como Mestre (e não como jogador) entra direto, mesmo com o chalé trancado */
  const gmMode=()=>!mesa()?.joined?.()&&!!mesa()?.isGm?.();
  const inMesa=()=>!!mesa()?.joined?.()||gmMode();
  const gmCred=()=>({p_code:mesa().state.gmCode,p_gm:mesa().state.gm});
  const me=()=>gmMode()?`gm:${mesa().state.gmCode}`:(mesa()?.state?.player||"");
  const myName=()=>gmMode()?"Mestre":(mesa()?.state?.name||T().name||"Treinador");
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
  /* melhorias da fazenda: horta, pomar de Apricorn e forja */
  const FA=()=>window.hhFarmArt;
  const APRS=[{k:"red",n:"Vermelho",c:"#e0393e",ball:"level-ball"},{k:"yellow",n:"Amarelo",c:"#f2c83a",ball:"moon-ball"},{k:"blue",n:"Azul",c:"#3f7fe0",ball:"lure-ball"},
    {k:"green",n:"Verde",c:"#4fbf5a",ball:"friend-ball"},{k:"pink",n:"Rosa",c:"#f08ac0",ball:"love-ball"},{k:"white",n:"Branco",c:"#eef0f4",ball:"fast-ball"},{k:"black",n:"Preto",c:"#3a3a46",ball:"heavy-ball"}];
  const BUILDS={
    farm:{n:"Horta",icon:"sprout",levels:[{label:"Horta simples",cost:0},
      {label:"Horta irrigada",cost:2500,desc:"+3 canteiros e regadores: tudo cresce 10% mais rápido."},
      {label:"Pomar de berries",cost:5000,desc:"Planta 3 árvores de berry que dão fruta de novo e de novo."},
      {label:"Estufa",cost:9000,desc:"+3 árvores no pomar e tudo na horta cresce 25% mais rápido."}]},
    apricorn:{n:"Pomar de Apricorn",icon:"apricorn",levels:[{label:"Terreno vazio",cost:0},
      {label:"Pomar de Apricorn",cost:4000,desc:"3 árvores de Apricorn. Dão frutos a cada 4 horas."},
      {label:"Pomar crescido",cost:7000,desc:"5 árvores e +1 Apricorn em cada colheita."},
      {label:"Bosque de Apricorn",cost:11000,desc:"7 árvores: dá para ter todas as cores."}]},
    forge:{n:"Forja",icon:"forge",need:["apricorn",1],levels:[{label:"Sem forja",cost:0},
      {label:"Forja",cost:6000,desc:"Transforma Apricorns em Pokébolas especiais (Level, Moon, Lure, Friend, Love, Fast e Heavy Ball). 1 bancada."},
      {label:"Forja reforçada",cost:12000,desc:"2 bancadas e receitas de Great Ball e Ultra Ball."}]}};
  const PLOT_EXTRA=[0,3,3,3],ORCHARD_N=[0,0,3,6],APR_N=[0,3,5,7],FORGE_N=[0,1,2],GROW=[1,.9,.9,.75];
  const TREE_COST=300,TREE_FIRST=6,TREE_EVERY=4;
  const RECIPES=[...APRS.map(a=>({id:a.ball,need:{[a.k]:2},out:[a.ball,1],h:3,lvl:1})),
    {id:"poke-ball",any:1,out:["poke-ball",3],h:1,lvl:1},
    {id:"great-ball",need:{red:1,blue:1},out:["great-ball",2],h:2,lvl:2},
    {id:"ultra-ball",need:{yellow:1,black:1,white:1},out:["ultra-ball",2],h:4,lvl:2}];
  const aprSlug=k=>`${k}-apricorn`;

  /* ---------------- hora de Brasília e céu ---------------- */
  let fakeH=null;try{const q=new URLSearchParams(location.search).get("chaleHora");if(q!==null&&q!=="")fakeH=Number(q);}catch(e){}
  function BRT(){
    const p=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
    const g=t=>p.find(x=>x.type===t)?.value||"0";let h=Number(g("hour"))%24,m=Number(g("minute")),s=Number(g("second"));
    let hf=h+m/60+s/3600;if(fakeH!==null&&!isNaN(fakeH)){hf=((fakeH%24)+24)%24;h=Math.floor(hf);m=Math.floor((hf-h)*60);}
    return {h,m,hf,day:`${g("year")}-${g("month")}-${g("day")}`};
  }
  /* [hora, céu em cima, céu embaixo, luz da paisagem, estrelas] */
  const SKY=[[0,"#070b24","#1a1f4e",.5,1],[4.6,"#0b1030","#262a5a",.52,1],[5.5,"#2b2f6b","#c0607a",.64,.6],[6.3,"#4f74c0","#ffb37a",.84,.12],
    [7.6,"#4aa0e8","#bfe6ff",1,0],[16.2,"#4aa0e8","#c6e8ff",1,0],[17.4,"#5d86c8","#ffd08a",.93,0],[18.3,"#4a3f8c","#ff7a4a",.8,.08],
    [19.1,"#1f1d55","#7a3f7a",.63,.5],[20.2,"#0a0e2c","#1d2252",.5,1],[24,"#070b24","#1a1f4e",.5,1]];
  const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixC=(a,b,t)=>"#"+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t).toString(16).padStart(2,"0")).join("");
  function skyAt(hf){
    let i=0;while(i<SKY.length-2&&hf>=SKY[i+1][0])i++;const A=SKY[i],B=SKY[i+1],t=Math.max(0,Math.min(1,(hf-A[0])/(B[0]-A[0])));
    return {top:mixC(A[1],B[1],t),bot:mixC(A[2],B[2],t),dim:A[3]+(B[3]-A[3])*t,stars:A[4]+(B[4]-A[4])*t};
  }
  const PHASES=[[0,"Madrugada","night"],[5,"Amanhecer","dawn"],[7,"Manhã","day"],[12,"Tarde","day"],[17,"Pôr do sol","dusk"],[19,"Noite","night"]];
  const phaseOf=hf=>{let r=PHASES[0];for(const p of PHASES)if(hf>=p[0])r=p;return r;};
  const dayTint=()=>phaseOf(BRT().hf)[2];

  /* ---------------- os treinadores da mesa ---------------- */
  const ROOMS=[
    {n:"Adson",hair:"#3a2a1e",skin:"#f1c27d",shirt:"#e0393e",pants:"#2b3a67",color:"#e0393e"},
    {n:"Juniper",hair:"#2f6b3f",skin:"#ffd9b8",shirt:"#7ac74c",pants:"#5a3a22",color:"#4fa65a"},
    {n:"Virgil",hair:"#dcdce8",skin:"#e8b48a",shirt:"#4a5bd0",pants:"#24263a",color:"#4a5bd0"},
    {n:"Owen",hair:"#c2702e",skin:"#ffd2a8",shirt:"#f0a020",pants:"#3a4a5a",color:"#e08a12"},
    {n:"Faye",hair:"#f2a7cf",skin:"#ffe0c8",shirt:"#a070e0",pants:"#4a2a5a",color:"#a070e0"},
    {n:"Kiichi",hair:"#18182a",skin:"#f3cfa0",shirt:"#22a6b8",pants:"#2a2a3a",color:"#1f97a8"}];
  const WALLS=[["listras","Listras"],["flores","Florido"],["estrelas","Estrelado"],["madeira","Madeira"],["xadrez","Xadrez"],["ondas","Ondas"]];
  const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim();
  const roomOf=name=>{const f=fold(name);return ROOMS.find(r=>{const n=fold(r.n);return f===n||f.split(/\s+/).includes(n)||f.startsWith(n);})||null;};
  const TSP=()=>window.hhTrainerSprites;
  const avatarOf=(id=me())=>C.state?.avatars?.[id]?.id||null;
  const myRoom=()=>roomOf(myName())||ROOMS.find(r=>fold(r.n)===avatarOf())||null;
  const myKey=()=>gmMode()?"Mestre":(myRoom()?.n||myName());
  const CHIBI=["..kkkk..",".kHHHHk.","kHHHHHHk","kHSSSSHk","kSkSSkSk",".kSSSSk.","..kCCk..",".kCCCCk.","kSCCCCSk",".kPPPPk.",".kPkkPk.",".kk..kk."];
  function chibi(r,cls=""){
    const sp=r?.sprite||TSP()?.byName?.(r?.n)?.id;if(sp&&TSP())return `<img class="ch7-chibi spr ${cls}" src="${TSP().url(sp)}" alt="">`;
    const pal={k:"#181a24",H:r.hair,S:r.skin,C:r.shirt,P:r.pants};let out="";
    CHIBI.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(!pal[c]){x++;continue;}let w=1;while(row[x+w]===c)w++;out+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${pal[c]}"/>`;x+=w;}});
    return `<svg class="ch7-chibi ${cls}" viewBox="0 0 8 12" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
  }
  const guestLook=name=>{let h=0;for(const ch of fold(name))h=(h*31+ch.charCodeAt(0))>>>0;const c=Object.values(TYPE_COLOR)[h%18];return {n:name,hair:["#3a2a1e","#c2702e","#18182a","#e8d27a"][h%4],skin:"#f1c27d",shirt:c,pants:"#2b3a67",color:c};};
  const MAIL=[["oran-berry",3],["sitrus-berry",1],["poke-ball",3],["great-ball",2],["potion",2],["super-potion",1],["heart-scale",1],["star-piece",1],["leppa-berry",2],["lum-berry",1],["rare-candy",1],["pp-up",1]];
  const ICONS_OK=["🍓","🍇","🍑","🍋","🍊","🍎","🍐","🍒","🥕","🌽","🍅","🥔","🍆","🌶️","🍄","🌻","🌷","🌹","🌸","🍀","🌿","🎃","🍉","🥥","🍯","🌾","🫐","🥝","💎","✨","🔮","⭐"];

  /* ---------------- dados compartilhados ---------------- */
  let C={unlocked:false,state:null,rev:0,loaded:false,err:""};
  const blank=()=>({level:0,residents:[],plots:[],daycare:{a:"",b:""},log:[],customCrops:[],rooms:{},visits:{},mural:[],mail:{},build:{farm:0,apricorn:0,forge:0},trees:[],orchard:[],forge:[]});
  const fit=(a,n)=>{a=Array.isArray(a)?a.slice(0,n):[];while(a.length<n)a.push(null);return a;};
  function norm(s){s=s&&typeof s==="object"?s:blank();
    s.customCrops=Array.isArray(s.customCrops)?s.customCrops.slice(0,24):[];s.rooms=s.rooms&&typeof s.rooms==="object"?s.rooms:{};
    s.visits=s.visits&&typeof s.visits==="object"?s.visits:{};s.avatars=s.avatars&&typeof s.avatars==="object"?s.avatars:{};s.mural=Array.isArray(s.mural)?s.mural.slice(0,30):[];s.mail=s.mail&&typeof s.mail==="object"?s.mail:{};s.level=Math.max(0,Math.min(2,Number(s.level||0)));s.residents=Array.isArray(s.residents)?s.residents:[];
    const b=s.build=s.build&&typeof s.build==="object"?s.build:{};for(const k of Object.keys(BUILDS))b[k]=Math.max(0,Math.min(BUILDS[k].levels.length-1,Number(b[k]||0)));
    const n=LEVELS[s.level].plots+PLOT_EXTRA[b.farm];s.plots=fit(s.plots,n);s.trees=fit(s.trees,APR_N[b.apricorn]);s.orchard=fit(s.orchard,ORCHARD_N[b.farm]);s.forge=fit(s.forge,FORGE_N[b.forge]);s.daycare=s.daycare||{a:"",b:""};s.log=Array.isArray(s.log)?s.log.slice(0,40):[];return s;}
  async function load(){
    if(!inMesa())return;
    try{const r=gmMode()?await mesa().rpc("hh_gm_chalet",gmCred()):await mesa().prpc("hh_chalet_get",{});C.locked=!r.unlocked;C.unlocked=!!r.unlocked||gmMode();C.state=norm(r.state);C.rev=Number(r.rev||0);C.loaded=true;C.err="";}
    catch(e){C.err=e.message||"Sem conexão.";C.loaded=true;}
  }
  /* muda o estado da mesa: pega a versão mais nova, aplica e salva (tenta de novo se alguém mexeu junto) */
  async function mutate(fn){
    for(let t=0;t<4;t++){
      const s=JSON.parse(JSON.stringify(C.state||blank()));
      const out=fn(s);if(out===false)return false;
      const r=gmMode()?await mesa().rpc("hh_gm_chalet_save",{...gmCred(),p_rev:C.rev,p_state:s}):await mesa().prpc("hh_chalet_save",{p_rev:C.rev,p_state:s});
      if(r.ok){C.state=norm(s);C.rev=r.rev;try{window.hhChaletGame?.notify?.();}catch(e){}return out??true;}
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
  /* frutas oficiais ou plantas criadas pela mesa ("c:<id>") */
  function cropOf(slug,s=C.state){
    if(String(slug).startsWith("c:")){const c=(s?.customCrops||[]).find(x=>`c:${x.id}`===slug);return c?{...c,slug,custom:true,y:[c.y0,c.y1]}:null;}
    const c=CROPS.find(x=>x.slug===slug);return c?{...c,name:itemName(slug)}:null;
  }
  const cropName=(slug,s)=>cropOf(slug,s)?.name||itemName(String(slug).replace(/^c:/,""));
  const cropIcon=(c,cls="")=>c?.custom?`<span class="ch7-emo ${cls}" style="--cc:${esc(c.color||"#7ac74c")}">${esc(c.icon||"🌱")}</span>`:`<img class="${cls}" src="${itemSprite(c?.slug||"")}" alt="">`;
  async function plant(i,slug){
    const crop=cropOf(slug);if(!crop)return;
    const t=T();if(Number(t.money||0)<crop.cost){toast(`Precisa de ₽ ${crop.cost} para as sementes.`);return;}
    const ok=await mutate(s=>{if(s.plots[i])return false;const fast=helperOn(s);const dur=crop.h*H*(fast?.75:1)*GROW[s.build.farm];
      s.plots[i]={slug,by:me(),byName:myName(),start:Date.now(),end:Date.now()+dur,fast};say(s,`${myName()} plantou ${crop.name}${fast?" (com ajuda dos Pokémon: 25% mais rápido)":""}.`);});
    if(ok){t.money=Number(t.money||0)-crop.cost;try{saveState();}catch(e){}sfx("select");ui.justPlanted=i;burst(ui.rect,["🌱","✨","💧"],8);}
  }
  async function harvest(i){
    let got=null;
    await mutate(s=>{const pl=s.plots[i];if(!pl||Date.now()<pl.end)return false;const crop=cropOf(pl.slug,s);const n=R(crop?.y?.[0]||1,crop?.y?.[1]||1)+(pl.fast?1:0);
      got={slug:pl.slug,n,crop};s.plots[i]=null;say(s,`${myName()} colheu ${crop?.name||itemName(pl.slug)} ×${n}.`);});
    if(!got)return;
    const c=got.crop;
    if(c?.custom){window.hhTrainerInventory?.add({name:c.name,icon:c.icon||"🌱",category:"other",desc:c.desc||`Colhido na horta do Chalé (receita de ${c.byName||"alguém da mesa"}).`,price:Math.round(Number(c.cost||0)/2)},got.n);try{saveState();renderAll();}catch(e){}}
    else give(got.slug,got.n);
    toast(`🧺 ${c?.name||itemName(got.slug)} ×${got.n} foi para a sua Bolsa.`);sfx("coin");
    burst(ui.rect,c?.custom?[esc(c.icon||"🌱"),"✨","⭐"]:[`<img src="${itemSprite(got.slug)}" alt="">`,"✨","⭐"],14);
  }
  /* regar um canteiro: adianta um quinto do que falta, uma vez a cada 4 horas */
  async function waterPlot(i){await mutate(s=>{const p=s.plots[i];if(!p||Date.now()>=p.end||Date.now()-Number(p.wt||0)<4*H)return false;p.wt=Date.now();p.end-=Math.round((p.end-Date.now())*.2);});}
  /* plantas personalizadas da mesa */
  async function createCrop(d){
    const name=String(d.name||"").trim().slice(0,28);if(!name){toast("Dê um nome para a planta.");return;}
    const num=(v,def)=>v===undefined||v===""?def:Number(v);
    const h=Math.max(1,Math.min(48,Math.round(num(d.h,3)||3))),y0=Math.max(1,Math.min(9,Math.round(num(d.y0,1)||1))),y1=Math.max(y0,Math.min(9,Math.round(num(d.y1,3)||y0)));
    const cost=Math.max(0,Math.min(9999,Math.round(num(d.cost,30)||0)));
    const crop={id:Math.random().toString(36).slice(2,9),name,icon:String(d.icon||"🌱").slice(0,4),color:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:"#7ac74c",h,y0,y1,cost,desc:String(d.desc||"").trim().slice(0,140),by:me(),byName:myName(),at:Date.now()};
    const ok=await mutate(s=>{if(s.customCrops.length>=24){toast("A mesa já tem 24 plantas criadas. Apague uma antes.");return false;}
      if(s.customCrops.some(c=>fold(c.name)===fold(name))){toast("Já existe uma planta com esse nome.");return false;}s.customCrops.push(crop);say(s,`${myName()} inventou uma planta nova: ${crop.icon} ${name}!`);});
    if(ok===true){ui.draft={};ui.cform=false;sfx("level");burst(ui.rect,[esc(crop.icon),"✨","🌱"],12);}
  }
  async function deleteCrop(id){
    await mutate(s=>{const c=s.customCrops.find(x=>x.id===id);if(!c)return false;if(c.by!==me()&&!mesa()?.isGm?.()){toast("Só quem criou pode apagar.");return false;}
      if(s.plots.some(p=>p&&p.slug===`c:${id}`)){toast("Essa planta ainda está num canteiro. Colha antes de apagar.");return false;}
      s.customCrops=s.customCrops.filter(x=>x!==c);say(s,`${myName()} tirou ${c.name} do livro de sementes.`);});
  }
  /* quartos, visitas, mural e correio */
  async function visit(){
    const k=myKey(),last=Number(C.state?.visits?.[k]||0);if(Date.now()-last<10*6e4)return;
    try{await mutate(s=>{s.visits[k]=Date.now();for(const [n,t] of Object.entries(s.visits))if(Date.now()-t>14*864e5)delete s.visits[n];});}catch(e){}
  }
  async function setRoom(field,val){
    const r=myRoom();if(!r)return;
    await mutate(s=>{const o=s.rooms[r.n]=s.rooms[r.n]||{};if(field==="motto")o.motto=String(val||"").slice(0,90);else if(field==="wall"&&WALLS.some(w=>w[0]===val))o.wall=val;else return false;o.owner=me();});
  }
  async function likeRoom(n){
    const day=BRT().day;let ok=false;
    await mutate(s=>{const o=s.rooms[n]=s.rooms[n]||{};o.by=o.by||{};if(o.by[myKey()]===day){toast("Você já deixou um ♥ aqui hoje.");return false;}o.by[myKey()]=day;o.hearts=Number(o.hearts||0)+1;ok=true;
      if(n!==myKey())say(s,`${myName()} visitou o quarto de ${n} e deixou um ♥.`);});
    if(ok){sfx("select");burst(ui.rect,["♥","💖","✨"],10);}
  }
  async function postMural(text){
    text=String(text||"").trim().slice(0,160);if(!text)return;const r=myRoom();
    await mutate(s=>{s.mural.unshift({id:Math.random().toString(36).slice(2,9),by:me(),name:myName(),color:r?.color||guestLook(myName()).color,text,at:Date.now()});s.mural=s.mural.slice(0,30);});
    ui.note="";sfx("select");
  }
  async function delMural(id){await mutate(s=>{const m=s.mural.find(x=>x.id===id);if(!m||(m.by!==me()&&!mesa()?.isGm?.()))return false;s.mural=s.mural.filter(x=>x!==m);});}
  async function openMail(){
    const day=BRT().day,k=myKey();let gift=null,money=0;
    await mutate(s=>{if(s.mail[k]===day){toast("Você já abriu o correio hoje. Volte amanhã (horário de Brasília)!");return false;}s.mail[k]=day;gift=pick(MAIL);money=pick([0,0,100,150,200,300]);
      say(s,`${myName()} abriu a caixa de correio do chalé.`);});
    if(!gift)return;
    give(gift[0],gift[1]);if(money){const t=T();t.money=Number(t.money||0)+money;try{saveState();renderAll();}catch(e){}}
    ui.mailGift={slug:gift[0],n:gift[1],money,at:Date.now()};sfx("level");
    burst(ui.rect,[`<img src="${itemSprite(gift[0])}" alt="">`,"🎉","✨","💌"],16);
  }
  /* partículas que saem do botão */
  function burst(rect,icons,n=10){
    if(!rect||matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const box=document.createElement("div");box.className="ch7-fx";box.style.left=`${rect.left+rect.width/2}px`;box.style.top=`${rect.top+rect.height/2}px`;
    for(let i=0;i<n;i++){const s=document.createElement("i");const a=Math.random()*Math.PI*2,d=40+Math.random()*70;
      s.style.setProperty("--dx",`${Math.round(Math.cos(a)*d)}px`);s.style.setProperty("--dy",`${Math.round(Math.sin(a)*d*.7-60)}px`);s.style.setProperty("--r",`${Math.round(Math.random()*120-60)}deg`);
      s.style.animationDelay=`${(Math.random()*.15).toFixed(2)}s`;s.innerHTML=icons[i%icons.length];box.appendChild(s);}
    document.body.appendChild(box);setTimeout(()=>box.remove(),1600);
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
      s.level++;s.plots=fit(s.plots,LEVELS[s.level].plots+PLOT_EXTRA[s.build.farm]);say(s,`${myName()} pagou a reforma: agora é ${LEVELS[s.level].label}!`);});
    if(ok===true&&cost){t.money=Number(t.money||0)-cost;try{saveState();}catch(e){}sfx("level");}
  }
  /* ---------- melhorias ---------- */
  const pay=n=>{const t=T();if(Number(t.money||0)<n){toast(`Precisa de ₽ ${n.toLocaleString("pt-BR")}.`);return false;}return true;};
  const charge=n=>{if(!n)return;const t=T();t.money=Number(t.money||0)-n;try{saveState();renderAll();}catch(e){}};
  async function build(key){
    const B=BUILDS[key];if(!B)return;const cur=C.state?.build?.[key]||0;const L=B.levels[cur+1];if(!L)return;
    if(B.need&&(C.state?.build?.[B.need[0]]||0)<B.need[1]){toast(`Primeiro construa: ${BUILDS[B.need[0]].levels[B.need[1]].label}.`);return;}
    if(!pay(L.cost))return;if(!confirm(`Construir “${L.label}” por ₽ ${L.cost.toLocaleString("pt-BR")} (sai do seu dinheiro)?`))return;
    const ok=await mutate(s=>{if(s.build[key]!==cur)return false;s.build[key]=cur+1;norm(s);say(s,`${myName()} construiu: ${L.label}!`);});
    if(ok===true){charge(L.cost);sfx("level");burst(ui.rect,["🔨","✨","🎉","⭐"],18);ui.celebrate={key,at:Date.now()};}
  }
  /* inventário: quanto o jogador tem e como gastar */
  const ownQ=api=>{try{return window.hhItemsUI?.ownedQty?.(api)||0;}catch(e){return 0;}};
  function spendItem(api,n){
    try{if(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(api)){setBagQuantity(api,Math.max(0,bagQuantity(api)-n),{render:false,save:false});return true;}
      const I=window.hhItemsUI.inv(),nm=itemName(api).toLowerCase();let left=n;
      for(const it of I.items.filter(i=>i.sprite===api||String(i.name).toLowerCase()===nm)){const take=Math.min(left,Number(it.qty||0));it.qty=Number(it.qty||0)-take;left-=take;if(it.qty<=0&&!it.rest&&!it.backpack)I.items=I.items.filter(x=>x!==it);if(!left)break;}
      return left===0;}catch(e){console.error(e);return false;}
  }
  /* pomar de Apricorn */
  async function plantTree(i,k){
    const a=APRS.find(x=>x.k===k);if(!a||!pay(TREE_COST))return;
    const ok=await mutate(s=>{if(i>=s.trees.length||s.trees[i])return false;s.trees[i]={c:k,by:me(),byName:myName(),start:Date.now(),next:Date.now()+TREE_FIRST*H};say(s,`${myName()} plantou uma muda de Apricorn ${a.n}.`);});
    if(ok===true){charge(TREE_COST);sfx("select");burst(ui.rect,["🌱","✨"],8);}
  }
  async function harvestTree(i){
    let got=null;
    await mutate(s=>{const t=s.trees[i];if(!t||Date.now()<t.next)return false;const n=R(1,2)+(s.build.apricorn>=2?1:0);got={k:t.c,n};t.next=Date.now()+TREE_EVERY*H;t.harvests=(t.harvests||0)+1;
      say(s,`${myName()} colheu ${n} Apricorn ${APRS.find(x=>x.k===t.c)?.n||""}.`);});
    if(got){give(aprSlug(got.k),got.n);toast(`🌰 Apricorn ${APRS.find(x=>x.k===got.k).n} ×${got.n} foi para o Inventário.`);sfx("coin");burst(ui.rect,[`<img src="${itemSprite(aprSlug(got.k))}" alt="">`,"✨"],12);}
  }
  async function cutTree(i){await mutate(s=>{if(!s.trees[i])return false;say(s,`${myName()} tirou uma árvore de Apricorn.`);s.trees[i]=null;});}
  /* pomar de berries */
  async function plantOrchard(i,slug){
    const c=CROPS.find(x=>x.slug===slug);if(!c)return;const cost=c.cost*5;if(!pay(cost))return;
    const ok=await mutate(s=>{if(i>=s.orchard.length||s.orchard[i])return false;s.orchard[i]={slug,by:me(),byName:myName(),start:Date.now(),next:Date.now()+c.h*2*H*GROW[s.build.farm]};say(s,`${myName()} plantou uma árvore de ${itemName(slug)} no pomar.`);});
    if(ok===true){charge(cost);sfx("select");burst(ui.rect,["🌳","✨"],8);}
  }
  async function harvestOrchard(i){
    let got=null;
    await mutate(s=>{const t=s.orchard[i];if(!t||Date.now()<t.next)return false;const c=CROPS.find(x=>x.slug===t.slug)||CROPS[0];const n=c.y[1]+1;got={slug:t.slug,n};
      t.next=Date.now()+Math.max(2,c.h*1.5)*H*GROW[s.build.farm];say(s,`${myName()} colheu ${n} ${itemName(t.slug)} no pomar.`);});
    if(got){give(got.slug,got.n);toast(`🧺 ${itemName(got.slug)} ×${got.n} foi para a sua Bolsa.`);sfx("coin");burst(ui.rect,[`<img src="${FA()?.berry(got.slug)||itemSprite(got.slug)}" alt="">`,"✨"],12);}
  }
  async function cutOrchard(i){await mutate(s=>{if(!s.orchard[i])return false;say(s,`${myName()} tirou uma árvore do pomar.`);s.orchard[i]=null;});}
  /* forja */
  function recipeNeed(r){
    if(r.any){const have=APRS.map(a=>[a.k,ownQ(aprSlug(a.k))]).sort((x,y)=>y[1]-x[1])[0];return have&&have[1]>=r.any?{[have[0]]:r.any}:null;}
    return Object.entries(r.need).every(([k,n])=>ownQ(aprSlug(k))>=n)?r.need:null;
  }
  async function forgeStart(i,id){
    const r=RECIPES.find(x=>x.id===id);if(!r)return;const need=recipeNeed(r);if(!need){toast("Faltam Apricorns no seu Inventário para essa receita.");return;}
    const ok=await mutate(s=>{if(i>=s.forge.length||s.forge[i]||s.build.forge<r.lvl)return false;s.forge[i]={rec:id,out:r.out,by:me(),byName:myName(),start:Date.now(),end:Date.now()+r.h*H};say(s,`${myName()} começou a forjar ${itemName(r.out[0])} ×${r.out[1]}.`);});
    if(ok===true){Object.entries(need).forEach(([k,n])=>spendItem(aprSlug(k),n));try{saveState();renderAll();}catch(e){}sfx("select");burst(ui.rect,["🔥","🔨","✨"],10);}
  }
  async function forgeClaim(i){
    let got=null;
    await mutate(s=>{const f=s.forge[i];if(!f||f.by!==me()||Date.now()<f.end)return false;got=f.out;s.forge[i]=null;say(s,`${myName()} pegou ${itemName(f.out[0])} ×${f.out[1]} na forja.`);});
    if(got){give(got[0],got[1]);toast(`⚒ ${itemName(got[0])} ×${got[1]} foi para a Bolsa!`);sfx("level");burst(ui.rect,[`<img src="${itemSprite(got[0])}" alt="">`,"✨","⭐"],14);}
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
  const ui={tab:"inicio",busy:false,picker:null,draft:{},cform:false,note:"",deco:null,undo:[],cat:"wall",view:null,rect:null,justPlanted:-1,mailGift:null};
  function open(){
    if(!root){root=document.createElement("div");root.className="ch7";root.hidden=true;document.body.appendChild(root);
      root.addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(e.target===root)return close();if(b&&!b.disabled){ui.rect=b.getBoundingClientRect();act(b.dataset.ch,b.dataset.v,b.dataset.w);}});
      root.addEventListener("change",e=>{const s=e.target.closest("[data-chsel]");if(s&&s.value){ui.rect=s.getBoundingClientRect();act(s.dataset.chsel,s.value,s.dataset.w);}});
      /* rascunhos (não somem quando a tela atualiza sozinha) */
      root.addEventListener("input",e=>{const f=e.target.closest("[data-draft]");if(f){ui.draft[f.dataset.draft]=f.value;if(f.dataset.draft==="icon"||f.dataset.draft==="color"||f.dataset.draft==="name")paintDraft();return;}
        const n=e.target.closest("[data-note]");if(n){ui.note=n.value;return;}const m=e.target.closest("[data-motto]");if(m){ui.motto=m.value;}});
      root.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.closest("[data-note]")){e.preventDefault();ui.rect=e.target.getBoundingClientRect();act("note");}});
      /* atalhos: 1–0 trocam de lugar, ↑/↓ andam no menu, Esc fecha */
      addEventListener("keydown",e=>{if(!root||root.hidden||document.body.classList.contains("cg7-open"))return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
        if(e.key==="Escape"){e.preventDefault();close();return;}
        const list=[...root.querySelectorAll(".ch7-place")];if(!list.length)return;let k=-1;
        if(/^[0-9]$/.test(e.key))k=(Number(e.key)+9)%10;else if(e.key==="ArrowDown"||e.key==="ArrowUp"){const cur=list.findIndex(b=>b.classList.contains("on"));k=(cur+(e.key==="ArrowDown"?1:-1)+list.length)%list.length;}
        if(k>=0&&list[k]){e.preventDefault();act("tab",list[k].dataset.v);sfx("select");}});}
    root.hidden=false;document.body.classList.add("ch7-open");render();sfx("page");
    (async()=>{await load();render();if(C.unlocked){claimLiving().then(render).catch(()=>{});visit().then(render).catch(()=>{});}})();
    clearInterval(timer);timer=setInterval(async()=>{if(root.hidden){clearInterval(timer);return;}if(document.hidden)return;await load();render();},10000);
    clearInterval(open.tick);open.tick=setInterval(()=>{if(!root.hidden){paintTimers();paintSky();}},1000);
  }
  function close(){if(root)root.hidden=true;document.body.classList.remove("ch7-open");clearInterval(timer);clearInterval(open.tick);try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  async function act(a,v,w){
    if(a==="close")return close();
    if(a==="tab"){ui.tab=v;ui.picker=null;ui.top=true;render();return;}
    if(a==="picker"){ui.picker=ui.picker===v?null:v;render();return;}
    if(a==="mesa"){close();mesa()?.open();return;}
    if(a==="play"){if(window.hhSitio?.on)close();else play();return;}
    if(a==="pick"){ui.pick=true;render();return;}
    if(a==="pickclose"){ui.pick=false;render();return;}
    if(a==="cform"){ui.cform=!ui.cform;render();return;}
    if(a==="cicon"){ui.draft.icon=v;render();return;}
    if(a==="view"){ui.view=ui.view===v?null:v;ui.deco=null;ui.top=true;render();return;}
    if(a==="decorate"){const r=myRoom();if(!r)return;ui.view=r.n;ui.deco=window.hhChaletRooms.clean(C.state?.rooms?.[r.n]?.deco);ui.undo=[];ui.motto=C.state?.rooms?.[r.n]?.motto||"";render();return;}
    if(a==="dcat"){ui.cat=v;render();return;}
    if(a==="dset"&&ui.deco){ui.undo.push(JSON.stringify(ui.deco));ui.undo=ui.undo.slice(-30);
      if(v==="dollA"||v==="dollB"){const p=(state.pokemon||[]).find(x=>x.id===w);const id=Number(p?.apiData?.pokemonId||0);ui.deco[v]=id?{id,name:p.name}:null;}
      else if(v==="color")ui.deco.color=w;else ui.deco[v]=w;render();return;}
    if(a==="dundo"&&ui.undo.length){ui.deco=JSON.parse(ui.undo.pop());render();return;}
    if(a==="drandom"&&ui.deco){ui.undo.push(JSON.stringify(ui.deco));for(const [k,,list] of window.hhChaletRooms.OPTS)ui.deco[k]=pick(list)[0];sfx("select");render();return;}
    if(a==="dcancel"){ui.deco=null;render();return;}
    if(a==="png"){const n=v,r=ROOMS.find(x=>x.n===n);const deco=n===ui.view&&ui.deco?ui.deco:C.state?.rooms?.[n]?.deco;const k=skyAt(BRT().hf);
      window.hhChaletRooms.exportPng(deco,r,{...k,glow:Math.max(0,Math.min(1,(.86-k.dim)/.26))},`quarto-${fold(n)}.png`).catch(e=>toast("Não consegui gerar a imagem."));return;}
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
      else if(a==="ccreate")await createCrop(ui.draft);
      else if(a==="cdel"){if(confirm("Apagar essa planta do livro de sementes da mesa?"))await deleteCrop(v);}
      else if(a==="dsave"){const r=myRoom();if(r&&ui.deco){const deco=ui.deco,motto=String(ui.motto||"").slice(0,90);
        const ok=await mutate(s=>{const o=s.rooms[r.n]=s.rooms[r.n]||{};o.deco=deco;o.motto=motto;o.owner=me();o.at=Date.now();say(s,`${myName()} redecorou o quarto!`);});
        if(ok===true){ui.deco=null;sfx("level");burst(ui.rect,["✨","🛏","⭐","💖"],14);}}}
      else if(a==="like")await likeRoom(v);
      else if(a==="avatar")await chooseAvatar(v);
      else if(a==="build")await build(v);
      else if(a==="tplant"){await plantTree(Number(w),v);ui.picker=null;}
      else if(a==="tharvest")await harvestTree(Number(v));
      else if(a==="tcut"){if(confirm("Tirar essa árvore de Apricorn? Ela some e o espaço fica livre."))await cutTree(Number(v));}
      else if(a==="oplant"){await plantOrchard(Number(w),v);ui.picker=null;}
      else if(a==="oharvest")await harvestOrchard(Number(v));
      else if(a==="ocut"){if(confirm("Tirar essa árvore do pomar?"))await cutOrchard(Number(v));}
      else if(a==="forge")await forgeStart(Number(w),v);
      else if(a==="fclaim")await forgeClaim(Number(v));
      else if(a==="note")await postMural(ui.note);
      else if(a==="ndel")await delMural(v);
      else if(a==="mail")await openMail();
    }catch(e){toast(e.message||String(e));}
    ui.busy=false;render();
  }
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
  function plantImg(pl,cls="ch7-pimg"){
    if(!pl||!FA())return "";const p=Math.min(1,(Date.now()-pl.start)/(pl.end-pl.start)),st=FA().stageOf(p),c=cropOf(pl.slug);
    if(c?.custom)return st<3?`<img class="${cls}" src="${FA().plant("c:"+c.id,st,c.color)}" alt="">`:`<span class="${cls} emo"><img src="${FA().plant("c:"+c.id,2,c.color)}" alt=""><i>${esc(c.icon||"🌱")}</i></span>`;
    return `<img class="${cls}" src="${FA().plant(pl.slug,st)}" alt="">`;
  }
  function plotSprite(pl){
    if(!pl)return "";if(FA())return plantImg(pl,"ch7-pimg"+(Date.now()>=pl.end?" ripe":""));
    const pct=Math.min(1,(Date.now()-pl.start)/(pl.end-pl.start));
    if(pct>=1){const c=cropOf(pl.slug);return `${sprite("s3")}${c?.custom?`<span class="ch7-fruit em">${esc(c.icon||"🌱")}</span>`:`<img class="ch7-fruit" src="${itemSprite(pl.slug)}" alt="">`}`;}
    return sprite(pct>.5?"s2":"s1");
  }
  /* janelas da casa (pixels da arte 320×128) */
  /* cena nova (assets/chalet/panel-scene.png, 400×160): a casa fica em (40,22) */
  const SW=400,SH=160,HX=40,HY=22;
  const WINS=[[74,44,12,15],[24,84,8,12],[50,84,8,12],[102,84,8,12],[128,84,8,12],[26,118,8,8],[48,118,8,8],[104,118,8,8],[126,118,8,8],[77,120,6,4],[64,116,5,6],[95,116,5,6]].map(([x,y,w,h])=>[x+HX,y+HY,w,h]);
  const pct=(v,t)=>`${(v/t*100).toFixed(3)}%`;
  function scene(s){
    const lv=LEVELS[s.level];
    const walkers=s.residents.slice(0,10).map((r,i)=>`<span class="ch7-walker${busy(r)?" away":""}" style="--i:${i};left:${4+(i*37)%40}%" title="${esc(r.name)} · ${esc(r.ownerName)}${busy(r)?(r.job.kind==="train"?" · treinando":" · coletando"):""}">${r.img?`<img src="${esc(r.img)}" alt="">`:`<i style="--t:${TYPE_COLOR[r.types?.[0]]||"#999"}">${esc(r.name[0]||"?")}</i>`}</span>`).join("");
    const nCells=s.plots.length>10?12:10;
    const cells=Array.from({length:nCells},(_,i)=>{const pl=s.plots[i];return i<s.plots.length?`<i class="ch7-cell${pl?" on":""}${pl&&Date.now()>=pl.end?" ready":""}${ui.justPlanted===i?" just":""}">${plotSprite(pl)}</i>`:`<i class="ch7-cell off"></i>`;}).join("");
    const here=Object.entries(s.visits||{}).filter(([,t])=>Date.now()-t<45*6e4).slice(0,8)
      .map(([n,t],i)=>{const r=ROOMS.find(x=>x.n===n)||guestLook(n);return `<span class="ch7-guest${i%2?" up":""}" style="--i:${i};left:${3+i*12}%" title="${esc(n)} passou por aqui"><b style="--c:${r.color}">${esc(n)}</b>${chibi(r)}</span>`;}).join("");
    const stars=Array.from({length:46},(_,i)=>`<i style="left:${(i*53)%100}%;top:${(i*29)%58}%;--d:${(i%7)*.45}s;--s:${1+(i%3)}px"></i>`).join("");
    const clouds=[[8,"a",70],[18,"b",95],[4,"c",120],[26,"a",140],[12,"b",85]].map(([top,k,dur],i)=>`<i class="ch7-cloud c${k}" style="top:${top}%;--dur:${dur}s" data-dur="${dur}" data-i="${i}"></i>`).join("");
    const wins=WINS.map(([x,y,w,h])=>`<i style="left:${pct(x,SW)};top:${pct(y,SH)};width:${pct(w,SW)};height:${pct(h,SH)}"></i>`).join("");
    const flies=Array.from({length:12},(_,i)=>`<i style="left:${4+(i*41)%92}%;top:${62+(i*17)%34}%;--d:${(i%6)*.7}s;--dx:${(i%2?1:-1)*(10+i%4*6)}px"></i>`).join("");
    return `<div class="ch7-scene">
      <div class="ch7-sky"><div class="ch7-stars">${stars}<b class="ch7-shoot"></b></div><i class="ch7-sun"></i><i class="ch7-moon"></i>${clouds}<span class="ch7-birds"><i></i><i></i><i></i></span></div>
      <div class="ch7-sides"></div>
      <div class="ch7-frame">
        <div class="ch7-stage">
          ${sceneDeco(s)}
          <div class="ch7-field${s.build.farm>=1?" irrig":""}${nCells>10?" wide":""}">${cells}</div>
          <div class="ch7-lawn">${walkers}</div>
          <div class="ch7-crowd">${here}</div>
        </div>
        <div class="ch7-glow"><span class="ch7-wins">${wins}</span><span class="ch7-smoke"><i></i><i></i><i></i></span><span class="ch7-flies">${flies}</span></div>
        <b class="ch7-sign">${esc(lv.label)}</b>
        ${hotspots(s)}
      </div>
      <button type="button" class="ch7-play" data-ch="play">${PX("house",22)}<span><b>Entrar no chalé</b><small>andar, plantar e decorar</small></span></button>
      <span class="ch7-clock"><i class="ch7-clock-ic"></i><b class="ch7-clock-t">--:--</b><small class="ch7-clock-p"></small></span>
    </div>`;
  }
  /* enfeites da cena que aparecem conforme as melhorias (coordenadas da arte 320×128) */
  const at=(x,y,w,h)=>`left:${pct(x,SW)};top:${pct(y,SH)};width:${pct(w,SW)};height:${pct(h,SH)}`;
  function sceneDeco(s){
    if(!FA())return "";let o="";const A=FA();
    s.trees.forEach((t,i)=>{const x=228+i*19,y=70;const st=!t?-1:Date.now()>=t.next?2:(Date.now()-t.start)<(t.next-t.start)/2&&!t.harvests?0:1;
      o+=st<0?`<i class="ch7-dc mound" style="${at(x+8,y+28,10,4)}"></i>`:`<img class="ch7-dc tree${st===2?" ripe":""}" style="${at(x,y,26,32)};--d:${i*.4}s" src="${A.tree("apricorn",APRS.find(a=>a.k===t.c)?.c||"#e0393e",st)}" alt="">`;});
    s.orchard.forEach((t,i)=>{const x=236+i*24,y=88;const st=!t?-1:Date.now()>=t.next?2:1;
      o+=st<0?`<i class="ch7-dc mound" style="${at(x+6,y+22,8,3)}"></i>`:`<img class="ch7-dc tree small${st===2?" ripe":""}" style="${at(x,y,19,24)};--d:${i*.5}s" src="${A.tree("fruit","",st,t.slug)}" alt="">`;});
    if(s.build.forge>=1){const busy=s.forge.some(f=>f&&Date.now()<f.end);o+=`<img class="ch7-dc forge" style="${at(2,98,36,34)}" src="${A.forge(true)}" alt=""><span class="ch7-dc fsmoke${busy?" on":""}" style="${at(28,90,6,8)}"><i></i><i></i><i></i></span>${busy?`<span class="ch7-dc spark" style="${at(22,118,10,8)}"><i></i><i></i><i></i></span>`:""}`;}
    if(s.build.farm>=3)o+=`<img class="ch7-dc gh" style="${at(362,74,34,26)}" src="${A.greenhouse()}" alt="">`;
    return `<div class="ch7-decos">${o}</div>`;
  }
  function hotspots(s){
    const hs=[["casa",40,22,160,136,"Casa"],["horta",222,108,176,50,"Horta"]];
    if(s.build.apricorn)hs.push(["apricorn",226,66,140,32,"Pomar de Apricorn"]);
    if(s.build.forge)hs.push(["forja",0,96,40,38,"Forja"]);
    if(s.orchard.length)hs.push(["horta",230,88,150,20,"Pomar de berries"]);
    return hs.map(([t,x,y,w,h,l])=>`<button type="button" class="ch7-hot" style="${at(x,y,w,h)}" data-ch="tab" data-v="${t}" title="${l}"><span>${l}</span></button>`).join("");
  }
  /* aplica o horário de Brasília no céu (roda a cada segundo, sem refazer o HTML) */
  function paintSky(){
    if(!root||root.hidden)return;
    const sc=root.querySelector(".ch7-scene"),win=root.querySelector(".ch7-win");if(!win)return;
    const t=BRT(),k=skyAt(t.hf),ph=phaseOf(t.hf),glow=Math.max(0,Math.min(1,(.86-k.dim)/.26));
    const st=win.style;st.setProperty("--sky1",k.top);st.setProperty("--sky2",k.bot);st.setProperty("--dim",k.dim.toFixed(3));st.setProperty("--stars",k.stars.toFixed(3));st.setProperty("--glow",glow.toFixed(3));
    win.dataset.tod=ph[2];
    if(!sc)return;
    const arc=(p)=>({x:4+p*92,y:58-Math.sin(Math.PI*p)*48});
    const sunP=(t.hf-5.4)/13.4,moonP=(((t.hf-18)+24)%24)/12.6;
    const sun=sc.querySelector(".ch7-sun"),moon=sc.querySelector(".ch7-moon");
    if(sun){const a=arc(Math.max(-.05,Math.min(1.05,sunP)));sun.style.left=`${a.x}%`;sun.style.top=`${a.y}%`;sun.style.opacity=sunP>-.02&&sunP<1.02?1:0;sun.classList.toggle("low",sunP<.12||sunP>.88);}
    if(moon){const a=arc(Math.max(-.05,Math.min(1.05,moonP)));moon.style.left=`${a.x}%`;moon.style.top=`${a.y}%`;moon.style.opacity=moonP>-.02&&moonP<1.02?1:0;}
    sc.querySelectorAll(".ch7-cloud").forEach(c=>{if(c.dataset.set)return;c.dataset.set="1";const dur=Number(c.dataset.dur);c.style.animationDelay=`-${((Date.now()/1000+Number(c.dataset.i)*37)%dur).toFixed(1)}s`;});
    const ct=sc.querySelector(".ch7-clock-t");if(ct)ct.textContent=`${String(t.h).padStart(2,"0")}:${String(t.m).padStart(2,"0")}`;
    const cp=sc.querySelector(".ch7-clock-p");if(cp)cp.textContent=`${ph[1]} · Brasília`;
  }
  /* locais do chalé: ícone, nome e o que mostrar embaixo do nome */
  const ICO=(k,s=24)=>{const A=FA();if(k==="apricorn"&&A)return `<img class="ch7-pico" src="${A.tree("apricorn","#e0393e",2)}" alt="">`;if(k==="forja"&&A)return `<img class="ch7-pico" src="${A.forge(true)}" alt="">`;
    if(k==="horta"&&A)return `<img class="ch7-pico" src="${A.plant("oran-berry",3)}" alt="">`;return PX({inicio:"compass",casa:"bed",quartos:"door",treino:"dumbbell",coleta:"basket",creche:"egg",diario:"chat",construir:"hammer"}[k]||"house",s);};
  function readyCount(s){
    const now=Date.now();return {
      horta:s.plots.filter(p=>p&&now>=p.end).length+s.orchard.filter(t=>t&&now>=t.next).length,
      apricorn:s.trees.filter(t=>t&&now>=t.next).length,
      forja:s.forge.filter(f=>f&&f.by===me()&&now>=f.end).length,
      treino:s.residents.filter(r=>mine(r)&&r.job?.kind==="train"&&now>=r.job.end).length,
      coleta:s.residents.filter(r=>mine(r)&&r.job?.kind==="forage"&&now>=r.job.end).length,
      creche:s.daycare.ok&&now>=s.daycare.start+EGG_H*H?1:0,
      quartos:s.mail[myKey()]!==BRT().day?1:0};
  }
  const PLACE_COL={inicio:"#4f8de8",casa:"#e0393e",quartos:"#a070e0",horta:"#4cae5a",apricorn:"#e08a12",forja:"#8a8f9c",treino:"#e0543a",coleta:"#c9a03a",creche:"#f28ab8",construir:"#b8773f",diario:"#3a98a0"};
  /* quanto de cada lugar está em uso (barrinha no menu) */
  function progOf(s,k){const n=(a,b)=>b?Math.max(0,Math.min(1,a/b)):null,now=Date.now(),mineR=s.residents.filter(mine);
    if(k==="casa")return n(s.residents.length,LEVELS[s.level].beds);
    if(k==="horta")return n(s.plots.filter(Boolean).length,s.plots.length);
    if(k==="apricorn")return s.build.apricorn?n(s.trees.filter(Boolean).length,s.trees.length):null;
    if(k==="forja")return s.build.forge?n(s.forge.filter(f=>f&&now<f.end).length,s.forge.length):null;
    if(k==="treino")return n(mineR.filter(r=>r.job?.kind==="train").length,mineR.length);
    if(k==="coleta")return n(mineR.filter(r=>r.job?.kind==="forage").length,mineR.length);
    if(k==="creche")return s.daycare.ok?Math.min(1,(now-s.daycare.start)/(EGG_H*H)):(s.daycare.a||s.daycare.b)?.15:0;
    if(k==="quartos")return n(Object.values(s.rooms||{}).filter(r=>r&&r.deco).length,ROOMS.length);
    if(k==="construir"){const max=(LEVELS.length-1)+Object.values(BUILDS).reduce((a,b)=>a+b.levels.length-1,0);return n(Object.values(s.build).reduce((a,v)=>a+v,0)+s.level,max);}
    return null;}
  function places(s){
    const b=s.build,rc=readyCount(s),freeP=s.plots.filter(p=>!p).length;
    return [
      ["inicio","Visão geral",`${Object.values(rc).reduce((a,n)=>a+n,0)||"nada"} pronto${Object.values(rc).reduce((a,n)=>a+n,0)===1?"":"s"}`],
      ["casa","Casa",`${s.residents.length}/${LEVELS[s.level].beds} moradores`],
      ["quartos","Quartos",rc.quartos?"carta no correio!":"6 treinadores"],
      ["horta","Horta",rc.horta?`${rc.horta} para colher`:freeP?`${freeP} canteiro${freeP===1?"":"s"} livre${freeP===1?"":"s"}`:"tudo plantado"],
      ["apricorn","Apricorn",!b.apricorn?"construir":rc.apricorn?`${rc.apricorn} árvore${rc.apricorn===1?"":"s"} com fruto`:`${s.trees.filter(Boolean).length}/${s.trees.length} árvores`,!b.apricorn],
      ["forja","Forja",!b.forge?"construir":rc.forja?"Pokébola pronta!":`${s.forge.filter(Boolean).length}/${s.forge.length} bancadas`,!b.forge],
      ["treino","Treino",rc.treino?"voltou do treino":`${s.residents.filter(r=>r.job?.kind==="train").length} treinando`],
      ["coleta","Coleta",rc.coleta?"voltou da coleta":`${s.residents.filter(r=>r.job?.kind==="forage").length} fora`],
      ["creche","Creche",rc.creche?"tem ovo!":s.daycare.ok?"casal combinando":"vazia"],
      ["construir","Melhorias",`${Object.values(b).reduce((a,n)=>a+n,0)+s.level} construídas`],
      ["diario","Diário",`${s.log.length} registros`]].map(([k,l,sub,lock])=>({k,l,sub,lock,ready:rc[k]||0,col:PLACE_COL[k],prog:progOf(s,k)}));
  }
  function resCard(r,extra=""){
    return `<article class="ch7-res${mine(r)?" mine":""}${busy(r)?" away":""}" style="--t:${TYPE_COLOR[r.types?.[0]]||"#999"}">
      <span class="ch7-face">${r.img?`<img src="${esc(r.img)}" alt="">`:`<i>${esc(r.name[0]||"?")}</i>`}</span>
      <div><b>${esc(r.name)}</b><small>Lv. ${r.level} · de ${esc(r.ownerName)}${mine(r)?" (você)":""}</small>${busy(r)?`<em class="ch7-job" data-end="${r.job.end}">${r.job.kind==="train"?"🏋 treinando":"🧺 coletando"} · <span class="ch7-t" data-end="${r.job.end}">${fmt(r.job.end-Date.now())}</span></em>`:""}</div>${extra}</article>`;
  }
  /* livro de sementes: plantas criadas pela mesa */
  function seedBook(s){
    const d=ui.draft,ic=d.icon||"🌱",col=d.color||"#7ac74c";
    const list=s.customCrops.map(c=>`<article class="ch7-cc" style="--cc:${esc(c.color)}"><span class="ch7-emo big">${esc(c.icon)}</span><div><b>${esc(c.name)}</b><small>${c.h}h · rende ${c.y0}${c.y1!==c.y0?`–${c.y1}`:""} · semente ₽${c.cost}</small>${c.desc?`<em>${esc(c.desc)}</em>`:""}<small class="by">criada por ${esc(c.byName)}</small></div>
      ${c.by===me()||mesa()?.isGm?.()?`<button type="button" class="ch7-mini" data-ch="cdel" data-v="${esc(c.id)}" title="Apagar">✕</button>`:""}</article>`).join("");
    return `<section class="ch7-book"><header><h4 class="ch7-h">📖 Livro de sementes da mesa</h4><button type="button" class="ch7-btn${ui.cform?"":" gold"}" data-ch="cform">${ui.cform?"Fechar":"＋ Criar planta"}</button></header>
      <p class="ch7-note">Invente plantas para a horta: frutas da sua região, ervas de poção, flores raras… Todo mundo da mesa pode plantar, e a colheita vai para a Bolsa (aba Itens) como item.</p>
      ${ui.cform?`<div class="ch7-cform">
        <div class="ch7-cprev" style="--cc:${esc(col)}"><span class="ch7-cprev-soil"></span><span class="ch7-emo huge">${esc(ic)}</span><b>${esc(d.name||"Nova planta")}</b></div>
        <div class="ch7-cfields">
          <label class="w2">Nome<input data-draft="name" maxlength="28" value="${esc(d.name||"")}" placeholder="Ex.: Morango Gigante"></label>
          <label>Ícone<input data-draft="icon" maxlength="4" value="${esc(d.icon||"")}" placeholder="🌱"></label>
          <label>Cor<input type="color" data-draft="color" value="${esc(col)}"></label>
          <div class="ch7-icons w2">${ICONS_OK.map(e=>`<button type="button" class="${ic===e?"on":""}" data-ch="cicon" data-v="${e}">${e}</button>`).join("")}</div>
          <label>Horas para crescer<input type="number" min="1" max="48" data-draft="h" value="${esc(d.h||"3")}"></label>
          <label>Preço da semente (₽)<input type="number" min="0" max="9999" data-draft="cost" value="${esc(d.cost||"30")}"></label>
          <label>Rende de<input type="number" min="1" max="9" data-draft="y0" value="${esc(d.y0||"1")}"></label>
          <label>até<input type="number" min="1" max="9" data-draft="y1" value="${esc(d.y1||"3")}"></label>
          <label class="w2">Descrição (vai para o item)<input data-draft="desc" maxlength="140" value="${esc(d.desc||"")}" placeholder="Ex.: Doce e suculento. Pokémon de Fogo adoram."></label>
          <button type="button" class="ch7-btn gold w2" data-ch="ccreate">🌱 Guardar no livro</button>
        </div></div>`:""}
      ${list?`<div class="ch7-cclist">${list}</div>`:""}</section>`;
  }
  function paintDraft(){
    const p=root?.querySelector(".ch7-cprev");if(!p)return;const d=ui.draft;
    p.style.setProperty("--cc",d.color||"#7ac74c");p.querySelector(".ch7-emo").textContent=d.icon||"🌱";p.querySelector("b").textContent=d.name||"Nova planta";
  }
  /* quartos dos treinadores */
  function roomsTab(s){
    const R=window.hhChaletRooms;if(!R)return `<p class="ch7-note">Carregando os quartos…</p>`;
    const mine_=myRoom(),day=BRT().day,mailDone=s.mail[myKey()]===day,g=ui.mailGift&&Date.now()-ui.mailGift.at<60000?ui.mailGift:null;
    const lastSeen=n=>{const t=Number(s.visits[n]||0);if(!t)return "ainda não passou por aqui";const m=Math.round((Date.now()-t)/6e4);return m<45?"está no chalé agora":m<60*24?`passou há ${m<60?`${m} min`:`${Math.round(m/60)}h`}`:`passou há ${Math.round(m/1440)} dia(s)`;};
    const resOf=n=>s.residents.filter(r=>roomOf(r.ownerName)?.n===n);
    if(ui.view){
      const r=ROOMS.find(x=>x.n===ui.view);if(!r){ui.view=null;return roomsTab(s);}
      const o=s.rooms[r.n]||{},editing=!!ui.deco&&mine_?.n===r.n,deco=editing?ui.deco:o.deco;
      const cat=R.OPTS.find(x=>x[0]===ui.cat)||R.OPTS[0];
      const myMons=(state.pokemon||[]).filter(p=>Number(p.apiData?.pokemonId||0)>0);
      const editor=editing?`<div class="ch7-deco">
          <nav class="ch7-dcats">${R.OPTS.map(([k,l])=>`<button type="button" class="${ui.cat===k?"on":""}" data-ch="dcat" data-v="${k}">${l}</button>`).join("")}<button type="button" class="${ui.cat==="dolls"?"on":""}" data-ch="dcat" data-v="dolls">Pelúcias</button><button type="button" class="${ui.cat==="cor"?"on":""}" data-ch="dcat" data-v="cor">Cor</button></nav>
          <div class="ch7-dopts">${ui.cat==="dolls"?["dollA","dollB"].map(slot=>`<div class="ch7-dslot2"><b>${slot==="dollA"?"Pelúcia na cama":"Pelúcia no tapete"}</b><div class="ch7-dolls"><button type="button" class="${!deco[slot]?"on":""}" data-ch="dset" data-v="${slot}" data-w="">Nenhuma</button>${myMons.slice(0,40).map(p=>`<button type="button" class="${deco[slot]?.id===Number(p.apiData.pokemonId)?"on":""}" data-ch="dset" data-v="${slot}" data-w="${esc(p.id)}" title="${esc(p.name)}"><img src="${R.dollSrc(p.apiData.pokemonId)}" alt="" loading="lazy"></button>`).join("")}</div></div>`).join("")+(myMons.length?"":`<p class="ch7-note">Pokémon oficiais da sua ficha aparecem aqui.</p>`)
            :ui.cat==="cor"?`<div class="ch7-colors">${["",...ROOMS.map(x=>x.color),"#ff8fb1","#3fbf9f","#8a5a34","#2b2f45"].map(c=>`<button type="button" class="${(deco.color||"")===c?"on":""}" style="--c:${c||r.color}" data-ch="dset" data-v="color" data-w="${c}">${c?"":"Padrão"}</button>`).join("")}</div>`
            :cat[2].map(([v,l])=>`<button type="button" class="ch7-dopt${deco[cat[0]]===v?" on":""}" data-ch="dset" data-v="${cat[0]}" data-w="${v}"><span class="ch7-dthumb">${R.svg({...deco,[cat[0]]:v},r,{trainer:false})}</span><small>${l}</small></button>`).join("")}</div>
          <label class="ch7-motto">Frase na porta<input data-motto maxlength="90" value="${esc(ui.motto??"")}" placeholder="Ex.: Bate antes de entrar!"></label>
          <div class="ch7-dbar"><button type="button" class="ch7-mini" data-ch="dundo" ${ui.undo.length?"":"disabled"}>↶ Desfazer</button><button type="button" class="ch7-mini" data-ch="drandom">🎲 Surpresa</button><button type="button" class="ch7-mini" data-ch="dcancel">Cancelar</button><button type="button" class="ch7-btn gold" data-ch="dsave">💾 Salvar quarto</button></div>
        </div>`:"";
      return `<div class="ch7-roomview${editing?" editing":""}" style="--rc:${esc(deco?.color||r.color)}">
        <header><button type="button" class="ch7-mini" data-ch="view" data-v="${esc(r.n)}">← Todos os quartos</button><h3>Quarto de ${esc(r.n)}</h3><span class="ch7-hearts">♥ ${Number(o.hearts||0)}</span></header>
        <div class="ch7-roombig"><div class="ch7-roomart">${R.svg(deco,r)}</div>${editor}</div>
        ${!editing&&o.motto?`<p class="ch7-doorsign">“${esc(o.motto)}”</p>`:""}
        <div class="ch7-rbar">
          ${mine_?.n===r.n?(editing?"":`<button type="button" class="ch7-btn gold" data-ch="decorate">🛠 Decorar</button>`):`<button type="button" class="ch7-btn" data-ch="like" data-v="${esc(r.n)}" ${o.by?.[myKey()]===day?"disabled":""}>${PX("heart",18)} Deixar um ♥</button>`}
          <button type="button" class="ch7-btn ghost" data-ch="png" data-v="${esc(r.n)}">⬇ Baixar PNG</button>
          <small>${esc(r.n)} ${esc(lastSeen(r.n))}${resOf(r.n).length?` · ${resOf(r.n).length} Pokémon morando no chalé`:""}</small>
        </div></div>`;
    }
    return `<div class="ch7-mailrow"><button type="button" class="ch7-btn gold big ch7-playbig" data-ch="play">🎮 Entrar no chalé${mine_?` e decorar o quarto`:""}</button>
        <button type="button" class="ch7-mailbox${mailDone?" done":" new"}" data-ch="mail" ${mailDone?"disabled":""}>${PX("mail",40)}<span><b>${mailDone?"Correio aberto hoje":"Tem carta no correio!"}</b><small>${mailDone?"Volte amanhã: o carteiro passa todo dia (Brasília)":`Um presente por dia para cada treinador${mine_?`, ${esc(mine_.n)}`:""}`}</small></span></button>
        ${g?`<div class="ch7-gift"><img src="${itemSprite(g.slug)}" alt=""><span><b>${esc(itemName(g.slug))} ×${g.n}</b>${g.money?`<small>e ₽ ${g.money}</small>`:""}<small>foi para a sua Bolsa</small></span></div>`:""}
      </div>
      <p class="ch7-note">Cada treinador tem o seu quarto no chalé. Decore o seu (estilo Base Secreta), visite os outros e deixe um ♥ por dia.${mine_?"":` <b>Seu nome na mesa (${esc(myName())}) não bate com nenhum quarto</b>: dá para visitar, mas só os seis da mesa decoram.`}</p>
      <div class="ch7-rooms">${ROOMS.map(r=>{const o=s.rooms[r.n]||{},on=Date.now()-Number(s.visits[r.n]||0)<45*6e4;
        return `<article class="ch7-room${mine_?.n===r.n?" mine":""}${on?" online":""}" style="--rc:${esc(o.deco?.color||r.color)}">
          <button type="button" class="ch7-roomthumb" data-ch="view" data-v="${esc(r.n)}" title="Entrar no quarto de ${esc(r.n)}">${R.svg(o.deco,r)}</button>
          <div class="ch7-roomname"><span class="ch7-avatar">${chibi(r)}</span><div><b>${esc(r.n)}${mine_?.n===r.n?" <em>(você)</em>":""}</b><small>${on?"● no chalé agora":esc(lastSeen(r.n))}</small></div><span class="ch7-hearts">♥ ${Number(o.hearts||0)}</span></div>
          ${o.motto?`<p class="ch7-motto-s">“${esc(o.motto)}”</p>`:""}
        </article>`;}).join("")}</div>
      <section class="ch7-mural"><h4 class="ch7-h">📌 Mural do chalé</h4>
        <div class="ch7-noteform"><input data-note maxlength="160" value="${esc(ui.note||"")}" placeholder="Deixe um recado para a mesa…"><button type="button" class="ch7-btn gold" data-ch="note">Pregar</button></div>
        <div class="ch7-notes">${s.mural.map((m,i)=>`<article class="ch7-pin" style="--c:${esc(m.color)};--r:${[-2,1.5,-1,2,0,-1.5][i%6]}deg"><p>${esc(m.text)}</p><small>— ${esc(m.name)} · ${new Date(m.at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</small>${m.by===me()||mesa()?.isGm?.()?`<button type="button" data-ch="ndel" data-v="${esc(m.id)}" title="Tirar do mural">✕</button>`:""}</article>`).join("")||`<p class="ch7-note">Nenhum recado ainda. Seja o primeiro!</p>`}</div>
      </section>`;
  }
  /* ---------- visão geral ---------- */
  const bar=(a,b)=>`<i class="ch7-bar"><em style="width:${Math.max(0,Math.min(100,Math.round(100*(Date.now()-a)/Math.max(1,b-a))))}%"></em></i>`;
  const money=()=>Number(T().money||0);
  function overview(s){
    const rc=readyCount(s),now=Date.now(),b=s.build;
    const todo=[];
    if(rc.horta)todo.push(["horta",`🧺 ${rc.horta} colheita${rc.horta===1?"":"s"} na horta`]);
    if(rc.apricorn)todo.push(["apricorn",`🌰 ${rc.apricorn} árvore${rc.apricorn===1?"":"s"} de Apricorn com fruto`]);
    if(rc.forja)todo.push(["forja",`⚒ Sua Pokébola ficou pronta na forja`]);
    if(rc.treino)todo.push(["treino",`🏋 ${rc.treino} Pokémon voltou do treino`]);
    if(rc.coleta)todo.push(["coleta",`🧺 ${rc.coleta} Pokémon voltou da coleta`]);
    if(rc.creche)todo.push(["creche",`🥚 Tem um ovo na creche`]);
    if(rc.quartos)todo.push(["quartos",`✉ Carta nova no correio`]);
    const freeP=s.plots.filter(p=>!p).length;if(freeP)todo.push(["horta",`🌱 ${freeP} canteiro${freeP===1?"":"s"} vazio${freeP===1?"":"s"} para plantar`]);
    const card=(k,title,art,lines,cta,lock)=>`<button type="button" class="ch7-ov${lock?" lock":""}" data-ch="tab" data-v="${k}"><span class="ch7-ov-art">${art}</span><span class="ch7-ov-t"><b>${title}</b>${lines.map(l=>`<small>${l}</small>`).join("")}</span><em>${cta}</em></button>`;
    const A=FA();
    const nextPlot=s.plots.filter(p=>p&&now<p.end).sort((x,y)=>x.end-y.end)[0];
    return `<div class="ch7-hero">
        <div><small>${esc(LEVELS[s.level].label)} · ${esc(BUILDS.farm.levels[b.farm].label)}</small><h3>${todo.length?"Tem coisa esperando por você!":"Tudo em ordem no chalé"}</h3>
          ${todo.length?`<ul class="ch7-todo">${todo.slice(0,6).map(([k,t])=>`<li><button type="button" data-ch="tab" data-v="${k}">${esc(t)}<i>→</i></button></li>`).join("")}</ul>`:`<p>Nada pronto agora. ${nextPlot?`A próxima colheita sai em <b class="ch7-t" data-end="${nextPlot.end}">${fmt(nextPlot.end-now)}</b>.`:"Que tal plantar alguma coisa?"}</p>`}</div>
        <button type="button" class="ch7-btn gold big" data-ch="play">🎮 Entrar no chalé</button>
      </div>
      <div class="ch7-ovgrid">
        ${card("casa","Casa",PX("bed",40),[`${s.residents.length}/${LEVELS[s.level].beds} moradores`,"+1 Felicidade a cada 2h"],"Abrir")}
        ${card("horta","Horta",A?`<img src="${A.plant("pecha-berry",3)}" alt="">`:PX("sprout",40),[`${s.plots.filter(Boolean).length}/${s.plots.length} canteiros plantados`,s.orchard.length?`${s.orchard.filter(Boolean).length}/${s.orchard.length} árvores no pomar`:"Pomar: melhoria da horta"],rc.horta?`${rc.horta} pronto`:"Plantar")}
        ${card("apricorn","Pomar de Apricorn",A?`<img src="${A.tree("apricorn","#f2c83a",b.apricorn?2:0)}" alt="">`:"",b.apricorn?[`${s.trees.filter(Boolean).length}/${s.trees.length} árvores`,"Frutos a cada 4h"]:["Ainda não construído",`₽ ${BUILDS.apricorn.levels[1].cost.toLocaleString("pt-BR")}`],b.apricorn?(rc.apricorn?`${rc.apricorn} com fruto`:"Abrir"):"Construir",!b.apricorn)}
        ${card("forja","Forja",A?`<img src="${A.forge(true)}" alt="">`:"",b.forge?[`${s.forge.filter(Boolean).length}/${s.forge.length} bancadas ocupadas`,"Apricorn → Pokébola"]:["Ainda não construída",b.apricorn?`₽ ${BUILDS.forge.levels[1].cost.toLocaleString("pt-BR")}`:"Precisa do Pomar de Apricorn"],b.forge?(rc.forja?"Pegar":"Abrir"):"Construir",!b.forge)}
        ${card("quartos","Quartos",TSP()?`<img class="spr" src="${TSP().url(avatarOf()||"faye")}" alt="">`:PX("door",40),["Decore o seu e visite os outros","Correio e mural"],rc.quartos?"Carta!":"Visitar")}
        ${card("creche","Creche",PX("egg",40),[s.daycare.ok?"Casal combinando":"Escolha dois moradores",`Ovo a cada ${EGG_H}h`],rc.creche?"Pegar ovo":"Abrir")}
      </div>
      <h4 class="ch7-h">Últimas notícias</h4>
      <ol class="ch7-log mini">${s.log.slice(0,5).map(l=>`<li><time>${new Date(l.at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</time><span>${esc(l.text)}</span></li>`).join("")||`<li class="ch7-note">Nada aconteceu ainda.</li>`}</ol>`;
  }
  /* tela de "ainda não construído" */
  function buildGate(key,art,pitch){
    const B=BUILDS[key],L=B.levels[1],need=B.need&&(C.state.build[B.need[0]]||0)<B.need[1];
    return `<div class="ch7-gate"><div class="ch7-gate-art">${art}<i class="ch7-gate-sign">EM BREVE</i></div><div><small>MELHORIA</small><h3>${esc(L.label)}</h3><p>${pitch}</p><p class="ch7-note">${esc(L.desc)}</p>
      ${need?`<p class="ch7-why">Primeiro construa: <b>${esc(BUILDS[B.need[0]].levels[B.need[1]].label)}</b>.</p>`:""}
      <button type="button" class="ch7-btn gold big" data-ch="build" data-v="${key}" ${need?"disabled":""}>🔨 Construir · ₽ ${L.cost.toLocaleString("pt-BR")}</button><small class="ch7-note">Você tem ₽ ${money().toLocaleString("pt-BR")}. A obra fica para a mesa toda.</small></div></div>`;
  }
  const aprStock=()=>`<div class="ch7-stock">${APRS.map(a=>`<span title="Apricorn ${a.n}"><img src="${itemSprite(aprSlug(a.k))}" alt=""><b>${ownQ(aprSlug(a.k))}</b></span>`).join("")}</div>`;
  function apricornTab(s){
    const A=FA();if(!s.build.apricorn)return buildGate("apricorn",A?`<img src="${A.tree("apricorn","#e0393e",2)}" alt=""><img src="${A.tree("apricorn","#3f7fe0",2)}" alt=""><img src="${A.tree("apricorn","#f2c83a",2)}" alt="">`:"","Árvores de Apricorn dão frutinhas duras que a Forja transforma em Pokébolas especiais, como no tempo do Kurt.");
    const now=Date.now(),lvl=s.build.apricorn;
    return `<div class="ch7-head"><p>Cada árvore dá <b>${lvl>=2?"2 a 3":"1 a 2"} Apricorns a cada ${TREE_EVERY}h</b> (a primeira vez demora ${TREE_FIRST}h). Qualquer um da mesa pode colher. Muda: ₽ ${TREE_COST}.</p>
        ${BUILDS.apricorn.levels[lvl+1]?`<button type="button" class="ch7-btn gold" data-ch="build" data-v="apricorn">🔨 ${esc(BUILDS.apricorn.levels[lvl+1].label)} · ₽ ${BUILDS.apricorn.levels[lvl+1].cost.toLocaleString("pt-BR")}</button>`:`<span class="ch7-max">🏆 Bosque completo</span>`}</div>
      <div class="ch7-trees">${s.trees.map((t,i)=>{
        if(!t)return `<div class="ch7-tree empty"><span class="ch7-tree-art"><i class="ch7-mound"></i></span><b>Espaço livre</b>
          ${ui.picker===`t${i}`?`<div class="ch7-colors2">${APRS.map(a=>`<button type="button" data-ch="tplant" data-v="${a.k}" data-w="${i}" title="Apricorn ${a.n}" style="--c:${a.c}"><img src="${itemSprite(aprSlug(a.k))}" alt=""><small>${a.n}</small></button>`).join("")}</div>`:`<button type="button" class="ch7-btn" data-ch="picker" data-v="t${i}">🌱 Plantar muda · ₽ ${TREE_COST}</button>`}</div>`;
        const a=APRS.find(x=>x.k===t.c)||APRS[0],ready=now>=t.next,st=ready?2:(!t.harvests&&now-t.start<(t.next-t.start)/2)?0:1;
        return `<div class="ch7-tree${ready?" ready":""}" style="--c:${a.c}"><span class="ch7-tree-art">${A?`<img src="${A.tree("apricorn",a.c,st)}" alt="">`:""}</span><b>Apricorn ${esc(a.n)}</b>
          ${ready?`<button type="button" class="ch7-btn gold" data-ch="tharvest" data-v="${i}">🧺 Colher</button>`:`${bar(t.harvests?t.next-TREE_EVERY*H:t.start,t.next)}<small>${t.harvests?"Frutos":"Primeiros frutos"} em <span class="ch7-t" data-end="${t.next}">${fmt(t.next-now)}</span></small>`}
          <small class="by">plantada por ${esc(t.byName)}${t.harvests?` · ${t.harvests} colheita${t.harvests===1?"":"s"}`:""}</small><button type="button" class="ch7-x" data-ch="tcut" data-v="${i}" title="Tirar a árvore">✕</button></div>`;}).join("")}</div>
      <h4 class="ch7-h">Seus Apricorns</h4>${aprStock()}
      <p class="ch7-note">Leve-os para a <button type="button" class="ch7-link" data-ch="tab" data-v="forja">Forja</button> para virar Pokébola.</p>`;
  }
  function forgeTab(s){
    const A=FA();if(!s.build.forge)return buildGate("forge",A?`<img src="${A.forge(true)}" alt="">`:"","A Forja do chalé transforma Apricorns em Pokébolas especiais: Level, Moon, Lure, Friend, Love, Fast e Heavy Ball. Reforçada, faz Great e Ultra Ball.");
    const now=Date.now(),lvl=s.build.forge;
    const recipeCard=(r,i)=>{const need=r.any?{"qualquer":r.any}:r.need,locked=lvl<r.lvl,can=!locked&&!!recipeNeed(r);
      return `<button type="button" class="ch7-rec${can?"":" off"}" data-ch="forge" data-v="${r.id}" data-w="${i}" ${can?"":"disabled"}>
        <img class="ch7-rec-out" src="${itemSprite(r.out[0])}" alt=""><span><b>${esc(itemName(r.out[0]))}${r.out[1]>1?` ×${r.out[1]}`:""}</b>
        <span class="ch7-need">${Object.entries(need).map(([k,n])=>k==="qualquer"?`<em>${n}× qualquer Apricorn</em>`:`<em class="${ownQ(aprSlug(k))>=n?"ok":""}"><img src="${itemSprite(aprSlug(k))}" alt="">${ownQ(aprSlug(k))}/${n}</em>`).join("")}</span>
        <small>${locked?"🔒 Forja reforçada":`⏱ ${r.h}h`}</small></span></button>`;};
    return `<div class="ch7-head"><p>Escolha uma bancada e uma receita. Os Apricorns saem do <b>seu</b> Inventário, e a Pokébola fica pronta em algumas horas, só para quem forjou.</p>
        ${BUILDS.forge.levels[lvl+1]?`<button type="button" class="ch7-btn gold" data-ch="build" data-v="forge" ${(s.build.apricorn||0)<2&&lvl+1>=2?"":""}>🔨 ${esc(BUILDS.forge.levels[lvl+1].label)} · ₽ ${BUILDS.forge.levels[lvl+1].cost.toLocaleString("pt-BR")}</button>`:`<span class="ch7-max">🏆 Forja no máximo</span>`}</div>
      <div class="ch7-benches">${s.forge.map((f,i)=>{
        if(!f)return `<section class="ch7-bench"><header>${A?`<img src="${A.forge(false)}" alt="">`:""}<b>Bancada ${i+1}</b><small>livre</small></header><div class="ch7-recs">${RECIPES.map(r=>recipeCard(r,i)).join("")}</div></section>`;
        const ready=now>=f.end,mineF=f.by===me();
        return `<section class="ch7-bench busy${ready?" ready":""}"><header>${A?`<img src="${A.forge(true)}" alt="">`:""}<b>Bancada ${i+1}</b><small>${esc(f.byName)} está forjando</small></header>
          <div class="ch7-forging"><img class="ch7-hammering" src="${itemSprite(f.out[0])}" alt=""><b>${esc(itemName(f.out[0]))} ×${f.out[1]}</b>${ready?(mineF?`<button type="button" class="ch7-btn gold big" data-ch="fclaim" data-v="${i}">⚒ Pegar</button>`:`<small>Pronto! Esperando ${esc(f.byName)} buscar.</small>`):`${bar(f.start,f.end)}<small>fica pronto em <span class="ch7-t" data-end="${f.end}">${fmt(f.end-now)}</span></small>`}</div></section>`;}).join("")}</div>
      <h4 class="ch7-h">Seus Apricorns</h4>${aprStock()}`;
  }
  function orchardSection(s){
    const A=FA();if(!s.orchard.length)return s.build.farm<2?`<div class="ch7-teaser" data-ch="tab" data-v="construir">${A?`<img src="${A.tree("fruit","",2,"sitrus-berry")}" alt="">`:""}<div><b>Pomar de berries</b><small>Melhore a horta para ter árvores que dão fruta sem replantar.</small></div><button type="button" class="ch7-btn" data-ch="tab" data-v="construir">Ver melhorias</button></div>`:"";
    const now=Date.now();
    return `<h4 class="ch7-h">🌳 Pomar de berries</h4><p class="ch7-note">Árvore custa 5× a semente, demora o dobro na primeira vez e depois dá fruta de novo sozinha, rendendo mais.</p>
      <div class="ch7-trees">${s.orchard.map((t,i)=>{
        if(!t)return `<div class="ch7-tree empty"><span class="ch7-tree-art"><i class="ch7-mound"></i></span><b>Espaço livre</b>${ui.picker===`o${i}`?`<div class="ch7-colors2">${CROPS.map(c=>`<button type="button" data-ch="oplant" data-v="${c.slug}" data-w="${i}" title="${esc(itemName(c.slug))} · ₽ ${c.cost*5}"><img src="${A?A.berry(c.slug):itemSprite(c.slug)}" alt=""><small>₽${c.cost*5}</small></button>`).join("")}</div>`:`<button type="button" class="ch7-btn" data-ch="picker" data-v="o${i}">🌳 Plantar árvore</button>`}</div>`;
        const ready=now>=t.next;
        return `<div class="ch7-tree${ready?" ready":""}"><span class="ch7-tree-art">${A?`<img src="${A.tree("fruit","",ready?2:1,t.slug)}" alt="">`:""}</span><b>${esc(itemName(t.slug))}</b>
          ${ready?`<button type="button" class="ch7-btn gold" data-ch="oharvest" data-v="${i}">🧺 Colher</button>`:`<small>Frutas em <span class="ch7-t" data-end="${t.next}">${fmt(t.next-now)}</span></small>`}<small class="by">de ${esc(t.byName)}</small><button type="button" class="ch7-x" data-ch="ocut" data-v="${i}" title="Tirar a árvore">✕</button></div>`;}).join("")}</div>`;
  }
  function buildTab(s){
    const A=FA();
    const row=(key,name,lvl,levels,art,extra="")=>{const nx=levels[lvl+1];
      return `<article class="ch7-up"><span class="ch7-up-art">${art}</span><div class="ch7-up-t"><small>${esc(name)}</small><b>${esc(levels[lvl].label)}</b>
        <span class="ch7-pips">${levels.map((_,i)=>`<i class="${i<=lvl?"on":""}"></i>`).join("")}</span>
        ${nx?`<p>Próximo: <b>${esc(nx.label)}</b>${nx.desc?` · ${esc(nx.desc)}`:""}</p>${extra}`:`<p class="ok">Nível máximo!</p>`}</div>
        ${nx?`<button type="button" class="ch7-btn gold" data-ch="${key==="house"?"upgrade":"build"}" data-v="${key}" ${key==="forge"&&!s.build.apricorn?"disabled":""}>🔨 ₽ ${nx.cost.toLocaleString("pt-BR")}</button>`:""}</article>`;};
    return `<div class="ch7-head"><p>As obras são pagas com o dinheiro de quem constrói e ficam para a mesa toda. Você tem <b>₽ ${money().toLocaleString("pt-BR")}</b>.</p></div>
      <div class="ch7-ups">
        ${row("house","Casa",s.level,LEVELS.map(l=>({label:l.label,cost:l.cost,desc:`${l.beds} camas e ${l.plots} canteiros`})),PX("house",44))}
        ${row("farm","Horta",s.build.farm,BUILDS.farm.levels,A?`<img src="${A.plant("sitrus-berry",3)}" alt="">`:"")}
        ${row("apricorn","Pomar de Apricorn",s.build.apricorn,BUILDS.apricorn.levels,A?`<img src="${A.tree("apricorn","#f08ac0",2)}" alt="">`:"")}
        ${row("forge","Forja",s.build.forge,BUILDS.forge.levels,A?`<img src="${A.forge(true)}" alt="">`:"",!s.build.apricorn?`<p class="ch7-why">Precisa do Pomar de Apricorn.</p>`:"")}
      </div>`;
  }
  function body(s){
    if(ui.tab==="inicio")return overview(s);
    if(ui.tab==="apricorn")return apricornTab(s);
    if(ui.tab==="forja")return forgeTab(s);
    if(ui.tab==="construir")return buildTab(s);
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
            ${ui.picker===`p${i}`?`<div class="ch7-seeds">${CROPS.map(c=>`<button type="button" data-ch="plant" data-v="${c.slug}" data-w="${i}" title="${esc(itemName(c.slug))}: ${c.h}h · rende ${c.y[0]}${c.y[1]!==c.y[0]?`–${c.y[1]}`:""}"><img class="px" src="${FA()?FA().berry(c.slug):itemSprite(c.slug)}" alt=""><b>${esc(itemName(c.slug).replace(/ Berry$/,""))}</b><small>${c.h}h · ₽${c.cost}</small></button>`).join("")}
              ${s.customCrops.map(c=>`<button type="button" class="cc" style="--cc:${esc(c.color)}" data-ch="plant" data-v="c:${esc(c.id)}" data-w="${i}" title="${esc(c.name)}: ${c.h}h · rende ${c.y0}${c.y1!==c.y0?`–${c.y1}`:""}${c.desc?` · ${esc(c.desc)}`:""}"><span class="ch7-emo">${esc(c.icon)}</span><b>${esc(c.name)}</b><small>${c.h}h · ₽${c.cost}</small></button>`).join("")}</div>`:""}</div>`;
          const ready=Date.now()>=pl.end,pct=Math.min(100,Math.round(100*(Date.now()-pl.start)/(pl.end-pl.start))),cr=cropOf(pl.slug,s);
          return `<div class="ch7-plot${ready?" ready":""}${ui.justPlanted===i?" just":""}"><span class="ch7-crop g${ready?3:pct>50?2:1}">${FA()?plantImg(pl,"ch7-pbig"):ready?cropIcon(cr||{slug:pl.slug}):sprite(pct>50?"s2":"s1")}</span><b>${esc(cr?.name||itemName(pl.slug))}</b>
            <i class="ch7-bar"><em style="width:${pct}%"></em></i><small>${ready?"Pronto para colher!":`<span class="ch7-t" data-end="${pl.end}">${fmt(pl.end-Date.now())}</span> · plantado por ${esc(pl.byName)}`}</small>
            ${ready?`<button type="button" class="ch7-btn" data-ch="harvest" data-v="${i}">🧺 Colher</button>`:""}</div>`;}).join("")}</div>
        ${orchardSection(s)}
        ${seedBook(s)}`;
    }
    if(ui.tab==="quartos")return roomsTab(s);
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
  /* topo: treinador animado, nome e nível do chalé, atalhos com o que está pronto e os botões */
  function header(joined,badges){
    const s=C.unlocked?C.state:null,lv=s?LEVELS[s.level]:null,S=TSP(),av=s&&(s.avatars?.[me()]||gmMode())&&S?(avatarOf()||"virgil"):null;
    const who=gmMode()?`Mestre · ${esc(mesa().state.gmName||"Mesa")}${C.locked?" · trancado para os jogadores":""}`:joined?esc(mesa().state.mesaName||"Mesa"):"do grupo";
    let chips="";
    if(s){const rc=readyCount(s),tot=Object.values(rc).reduce((a,n)=>a+n,0),free=s.plots.filter(p=>!p).length;
      chips=[["casa","bed",`${s.residents.length}/${lv.beds}`,"Moradores"],["horta","sprout",rc.horta?`${rc.horta} pronto${rc.horta===1?"":"s"}`:`${free} livre${free===1?"":"s"}`,"Horta",rc.horta],
        ["inicio","trophy",tot?`${tot} pra pegar`:"tudo em dia","Prontos",tot],["quartos","mail",rc.quartos?"carta!":"correio","Correio",rc.quartos]]
        .map(([t,ic,txt,ttl,hot])=>`<button type="button" class="ch7-chip${hot?" hot":""}${ui.tab===t?" on":""}" data-ch="tab" data-v="${t}" title="${ttl}">${PX(ic,16)}<span>${txt}</span></button>`).join("");}
    const hero=av?`<button type="button" class="ch7-av" data-ch="pick" title="Trocar visual" style="--w:url(${stripOf(av,"w",["down"]).u})"><i></i><small>trocar</small></button>`:`<span class="ch7-av logo">${PX("house",34)}</span>`;
    return `<header class="ch7-top v2">${hero}
      <div class="ch7-ttl"><small>${who}</small><b>Chalé${lv?` <em class="ch7-lv"><i>Nv ${s.level+1}</i>${esc(lv.label)}</em>`:""}</b>${chips?`<span class="ch7-chips">${chips}</span>`:`<span class="ch7-chips"><span class="ch7-chip">${PX("medal",16)}<span>${badges}/5 insígnias</span></span></span>`}</div>
      <div class="ch7-acts">${s?`<span class="ch7-money" title="Seu dinheiro"><i>₽</i>${money().toLocaleString("pt-BR")}</span>`:""}
        ${s?`<button type="button" class="ch7-btn gold ch7-enter" data-ch="play" title="Andar pela fazenda">${PX("house",18)}<span>Entrar</span></button>`:""}
        <button type="button" class="ch7-ico" data-ch="reload" title="Atualizar">⟳</button><button type="button" class="ch7-ico close" data-ch="close" title="Fechar (Esc)">✕</button></div></header>`;
  }
  function render(){
    if(!root||root.hidden)return;
    const joined=inMesa();
    let inner;
    if(!joined)inner=locked("O Chalé é do grupo inteiro: entre na <b>Mesa</b> do Mestre para ver.",true);
    else if(!C.loaded)inner=`<div class="ch7-lock"><p>Abrindo o chalé…</p></div>`;
    else if(C.err&&!C.state)inner=locked(esc(C.err));
    else if(!C.unlocked)inner=locked("Liberado pelo Mestre depois dos <b>5 ginásios</b>. Ali o grupo vai ter casa, horta, treino e creche para os Pokémon.");
    else if(C.state&&TSP()&&(ui.pick||(!C.state.avatars[me()]&&!gmMode())))inner=picker(C.state);
    else{const s=C.state;inner=`${scene(s)}
      <div class="ch7-main"><nav class="ch7-places" aria-label="Locais do chalé">${places(s).map((p,i)=>`<button type="button" class="ch7-place${ui.tab===p.k?" on":""}${p.lock?" lock":""}${p.ready?" ready":""}" style="--pc:${p.col||"#e39a12"};--i:${i}" data-ch="tab" data-v="${p.k}" title="${esc(p.l)}${i<10?` · atalho ${(i+1)%10}`:""}"><span class="ch7-pi">${ICO(p.k)}</span><span class="ch7-pt"><b>${p.l}</b><small>${esc(p.sub)}</small>${p.prog!=null?`<i class="ch7-pbar"><em style="width:${Math.round(p.prog*100)}%"></em></i>`:""}</span>${p.ready?`<i class="ch7-badge">${p.ready}</i>`:p.lock?`<i class="ch7-badge lock">${PX("hammer",14)}</i>`:i<10?`<kbd class="ch7-key">${(i+1)%10}</kbd>`:""}</button>`).join("")}<p class="ch7-navhint">Teclas <kbd>1</kbd>–<kbd>0</kbd> trocam de lugar</p></nav>
      <section class="ch7-body${ui.busy?" busy":""}" data-tab="${ui.tab}">${body(s)}</section></div>`;}
    const badges=(T().badges||[]).filter(b=>b&&b.earned).length;
    const html=`<div class="ch7-win" role="dialog" aria-label="Chalé">
      ${header(joined,badges)}${inner}</div>`;
    if(root._html===html)return;root._html=html;
    const sc=root.querySelector(".ch7-body")?.scrollTop||0;const fx=document.activeElement;const fk=fx&&root.contains(fx)?(fx.dataset.draft||fx.dataset.note!==undefined&&"note"||fx.dataset.motto!==undefined&&"motto"):null;
    root.innerHTML=html;const b=root.querySelector(".ch7-body");if(b)b.scrollTop=ui.top?0:sc;ui.top=false;try{const on=root.querySelector(".ch7-place.on");const nav=root.querySelector(".ch7-places");if(on&&nav&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=on.offsetLeft-nav.clientWidth/2+on.offsetWidth/2;}catch(e){}paintSky();ui.justPlanted=-1;
    if(fk){const el=root.querySelector(fk==="note"?"[data-note]":fk==="motto"?"[data-motto]":`[data-draft="${fk}"]`);if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length);}catch(e){}}}
  }
  /* escolha do visual na primeira vez que abre o chalé */
  function strip(id,dirs){const S=TSP(),c=document.createElement("canvas");const fr=[];for(const d of dirs)for(const f of (dirs.length>1?[0]:[0,1,0,2]))fr.push([d,f]);c.width=S.W*fr.length;c.height=S.H;const g=c.getContext("2d");fr.forEach(([d,f],i)=>g.drawImage(S.canvas(id,d,f),i*S.W,0));return {u:c.toDataURL(),n:fr.length};}
  addEventListener("hh:trainer-sprites",()=>{strips.clear();if(root&&!root.hidden){root._html="";render();}});
  const strips=new Map();const stripOf=(id,k,dirs)=>{const key=id+k;if(!strips.has(key))strips.set(key,strip(id,dirs));return strips.get(key);};
  function picker(s){
    const S=TSP(),mineName=S.byName(myName())?.id,cur=avatarOf();
    const taken=id=>gmMode()?null:Object.entries(s.avatars).find(([pid,a])=>a.id===id&&pid!==me());
    return `<div class="ch7-pick">
      <div class="ch7-pick-h"><small>${gmMode()?"MODO MESTRE":"BEM-VINDO AO CHALÉ"}</small><h3>${gmMode()?"Testar como quem?":"Quem é você por aqui?"}</h3><p>${gmMode()?"Como Mestre você pode usar qualquer visual para testar, mesmo os já escolhidos. Ele aparece para os jogadores com o nome “Mestre”.":"Escolha o seu treinador. É ele que anda pela fazenda, aparece para os outros e decora o seu quarto."}</p></div>
      <div class="ch7-pick-grid">${S.list.map((c,i)=>{const t=taken(c.id),w=stripOf(c.id,"w",["down"]),r=stripOf(c.id,"r",["down","left","up","right"]);
        return `<button type="button" class="ch7-pc${cur===c.id?" on":""}${mineName===c.id?" me":""}" style="--c:${c.color};--i:${i};--w:url(${w.u});--wn:${w.n};--r:url(${r.u});--rn:${r.n}" data-ch="avatar" data-v="${c.id}" ${t?"disabled":""}>
          ${mineName===c.id?`<em class="ch7-pc-tag">É você?</em>`:""}
          <span class="ch7-pc-stage"><i class="ch7-pc-spr"></i><i class="ch7-pc-shadow"></i></span>
          <b>${esc(c.n)}</b>${t?`<small>Já escolhido por ${esc(t[1].name||"outra pessoa")}</small>`:""}</button>`;}).join("")}</div>
      ${cur?`<button type="button" class="ch7-btn ghost" data-ch="pickclose">Voltar ao chalé</button>`:""}
    </div>`;
  }
  async function chooseAvatar(id){
    const S=TSP();const c=S.list.find(x=>x.id===id);if(!c)return;
    const ok=await mutate(s=>{const t=gmMode()?null:Object.entries(s.avatars).find(([pid,a])=>a.id===id&&pid!==me());if(t){toast(`${c.n} já foi escolhido por ${t[1].name||"outra pessoa"}.`);return false;}
      const first=!s.avatars[me()];s.avatars[me()]={id,name:myName(),at:Date.now()};if(first)say(s,`${myName()} chegou ao chalé como ${c.n}!`);});
    if(ok===true){ui.pick=false;ui.top=true;sfx("level");burst(ui.rect,["✨","⭐","🎉"],16);try{window.hhChaletGame?.notify?.();}catch(e){}}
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
  async function summary(){if(inMesa()&&!C.loaded)await load();return {joined:!!mesa()?.joined?.(),unlocked:C.unlocked,residents:C.state?.residents?.length||0,
    ready:C.state?Object.values(readyCount(C.state)).reduce((a,n)=>a+n,0):0};}
  /* o jogo (scripts/chalet-game-v7.js) usa estas peças */
  const api={give,spendItem,pImg,waterPlot,openOver:t=>{ui.tab=t;open();},avatarOf,APRS,RECIPES,BUILDS,harvestTree,harvestOrchard,plantTree,plantOrchard,forgeStart,forgeClaim,recipeNeed,ownQ,aprSlug,TREE_COST,openTab:t=>{ui.tab=t;window.hhChaletGame?.close();open();},get state(){return C.state;},load,plant,harvest,openMail,likeRoom,postMural,mutate,cropOf,cropName,CROPS,LEVELS,ROOMS,myRoom,myKey,myName,me,BRT,skyAt,guestLook,itemSprite,itemName,ui,say,burst,TYPE_COLOR};
  function play(){if(!C.unlocked||!C.state){toast("O chalé ainda está trancado.");return;}(window.hhSitio||window.hhChaletGame)?.open();}
  window.hhChalet={open,close,summary,get data(){return C;},load,api,play};
})();
