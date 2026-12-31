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
  const WK=window.hhChaletWork;
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||(state.trainer={});}};
  const mesa=()=>window.hhMesa;
  /* modo Mestre: quem está conectado como Mestre (e não como jogador) entra direto */
  const gmMode=()=>!mesa()?.joined?.()&&!!mesa()?.isGm?.();
  const inMesa=()=>!!mesa()?.joined?.()||gmMode();
  const gmCred=()=>({p_code:mesa().state.gmCode,p_gm:mesa().state.gm});
  const me=()=>gmMode()?`gm:${mesa().state.gmCode}`:(mesa()?.state?.player||"");
  const myName=()=>gmMode()?"Mestre":(mesa()?.state?.name||T().name||"Treinador");
  const itemSprite=s=>window.hhItemIcone?.(s)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${s}.png`;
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
    Electric:["magnet","thunder-stone","cell-battery"],Ice:["never-melt-ice","ice-stone","icy-rock"],Flying:["sharp-beak","pretty-wing"],
    Psychic:["twisted-spoon","moon-stone","star-piece"],Fairy:["moon-stone","pretty-wing","star-piece"],Ghost:["spell-tag","dusk-stone"],Dark:["black-glasses","dusk-stone"],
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
      {label:"Forja reforçada",cost:12000,desc:"2 bancadas e receitas de Great Ball e Ultra Ball."}]},
    toca:{n:"Casa dos Pokémon",icon:"home",levels:[{label:"Terreno vazio",cost:0},
      {label:"Casa dos Pokémon",cost:18000,desc:"Uma casa só deles, ao lado do celeiro: mais 4 camas para moradores."},
      {label:"Casa grande",cost:30000,desc:"Mais 4 camas, e cada posto de trabalho recebe mais 1 Pokémon."}]},
    academia:{n:"Academia",icon:"home",levels:[{label:"Terreno vazio",cost:0},
      {label:"Academia",cost:25000,desc:"Golpes e abilities novas, aula por aula. Tem um telão para aprender TMs mais rápido."},
      {label:"Academia grande",cost:45000,desc:"Aulas de 3 horas em vez de 4, e mais um lugar para cada treinador."}]},
    lab:{n:"Laboratório",icon:"home",levels:[{label:"Terreno vazio",cost:0},
      {label:"Laboratório",cost:30000,desc:"Faz Rare Candy."},
      {label:"Laboratório de Fósseis",cost:45000,desc:"Faz fósseis e traz eles de volta à vida."},
      {label:"Laboratório de Clonagem",cost:80000,desc:"Clona Pokémon e muda Nature, Ability, pontos e cor."}]}};
  const PLOT_EXTRA=[0,3,3,3],ORCHARD_N=[0,0,3,6],APR_N=[0,3,5,7],FORGE_N=[0,1,2],GROW=[1,.9,.9,.75];
  const TREE_COST=300,TREE_FIRST=6,TREE_EVERY=4;
  const RECIPES=[...APRS.map(a=>({id:a.ball,need:{[a.k]:2},out:[a.ball,1],h:3,lvl:1})),
    {id:"poke-ball",any:1,out:["poke-ball",3],h:1,lvl:1},
    {id:"great-ball",need:{red:1,blue:1},out:["great-ball",2],h:2,lvl:2},
    {id:"ultra-ball",need:{yellow:1,black:1,white:1},out:["ultra-ball",2],h:4,lvl:2}];
  const aprSlug=k=>`${k}-apricorn`;

  /* ---------------- hora de Brasília e céu ---------------- */
  let fakeH=null;try{const q=new URLSearchParams(location.search).get("chaleHora");if(q!==null&&q!=="")fakeH=Number(q);}catch(e){}
  // o mapa pergunta a hora a cada quadro: montar o formatador toda vez custava caro
  const relogio=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
  let brtK=0,brtV=null;
  function BRT(){
    const k=Math.floor(Date.now()/500);if(brtV&&k===brtK)return {...brtV};
    brtK=k;return {...(brtV=lerBRT())};
  }
  function lerBRT(){
    const p=relogio.formatToParts(new Date());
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
  /* Prestígio: nível de cada melhoria, e as listas que crescem com elas (os extras ficam à parte) */
  const pr=(s,k)=>Number(s?.prest?.[k]||0),bedsOf=s=>LEVELS[s.level].beds+(pr(s,"hospedes")?4:0)+(WK.TOCA_BEDS[s.build?.toca||0]||0)+3*WK.lotN(s,"toca"),slotsOf=(s,k)=>(WK.POSTS[k]?.slots||1)+(WK.POSTS[k]&&pr(s,"guilda")?1:0)+(WK.POSTS[k]&&(s.build?.toca||0)>1?1:0);
  /* bancadas: as da Forja e uma por Forja de lote */
  const benches=s=>[...s.forge,...(s.forge2||[])],setBench=(s,i,v)=>{if(i<s.forge.length)s.forge[i]=v;else s.forge2[i-s.forge.length]=v;};
  const cooks=s=>[...s.cook,...(pr(s,"cozinha")?s.cook2||[]:[])],setCook=(s,i,v)=>{if(i<2)s.cook[i]=v;else s.cook2[i-2]=v;};
  const treesOf=s=>[...s.trees,...(pr(s,"matriz")?s.mtrees||[]:[])],setTree=(s,i,v)=>{if(i<s.trees.length)s.trees[i]=v;else s.mtrees[i-s.trees.length]=v;},treeH=s=>pr(s,"matriz")?TREE_EVERY/2:TREE_EVERY;
  const hera=s=>WK.HERA[pr(s,"heraldica")]||1;
  const blank=()=>({level:0,residents:[],plots:[],daycare:{a:"",b:""},log:[],customCrops:[],rooms:{},visits:{},mural:[],mail:{},build:{farm:0,apricorn:0,forge:0},trees:[],orchard:[],forge:[]});
  const fit=(a,n)=>{a=Array.isArray(a)?a.slice(0,n):[];while(a.length<n)a.push(null);return a;};
  function norm(s){s=s&&typeof s==="object"?s:blank();
    s.customCrops=Array.isArray(s.customCrops)?s.customCrops.slice(0,24):[];s.rooms=s.rooms&&typeof s.rooms==="object"?s.rooms:{};
    s.visits=s.visits&&typeof s.visits==="object"?s.visits:{};s.avatars=s.avatars&&typeof s.avatars==="object"?s.avatars:{};s.mural=Array.isArray(s.mural)?s.mural.slice(0,30):[];s.mail=s.mail&&typeof s.mail==="object"?s.mail:{};s.level=Math.max(0,Math.min(2,Number(s.level||0)));s.residents=Array.isArray(s.residents)?s.residents:[];
    const b=s.build=s.build&&typeof s.build==="object"?s.build:{};for(const k of Object.keys(BUILDS))b[k]=Math.max(0,Math.min(BUILDS[k].levels.length-1,Number(b[k]||0)));
    const n=LEVELS[s.level].plots+PLOT_EXTRA[b.farm];s.plots=fit(s.plots,n);s.trees=fit(s.trees,APR_N[b.apricorn]);s.orchard=fit(s.orchard,ORCHARD_N[b.farm]);s.forge=fit(s.forge,FORGE_N[b.forge]);s.cook=fit(s.cook,2);s.prest=s.prest&&typeof s.prest==="object"?s.prest:{};s.fund=s.fund&&typeof s.fund==="object"?s.fund:{};if(pr(s,"cozinha"))s.cook2=fit(s.cook2,2);if(pr(s,"matriz"))s.mtrees=fit(s.mtrees,7);if(pr(s,"moinho"))s.mill=fit(s.mill,2);s.lots=s.lots&&typeof s.lots==="object"?s.lots:{};{const n=WK.lotN(s,"forja");if(n||s.forge2)s.forge2=fit(s.forge2,n);}s.daycare=s.daycare||{a:"",b:""};if(pr(s,"crninho"))s.daycare2=s.daycare2||{a:"",b:""};s.log=Array.isArray(s.log)?s.log.slice(0,40):[];return s;}
  async function load(){
    if(!inMesa())return;
    try{const r=gmMode()?await mesa().rpc("hh_gm_chalet",gmCred()):await mesa().prpc("hh_chalet_get",{});C.unlocked=true;C.state=norm(r.state);C.rev=Number(r.rev||0);C.loaded=true;C.err="";}
    catch(e){C.err=/fetch|network|load failed/i.test(e.message||"")?"Sem conexão com a nuvem. Confira a internet.":e.message||"Sem conexão.";C.loaded=true;}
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
      types:[nT(p.type1),nT(p.type2)].filter(Boolean),level:Number(p.level||1),sp:String((window.hhFormas?.por.has(p.apiData?.pokemonName)&&p.apiData.pokemonName)||p.apiData?.speciesName||p.apiData?.pokemonName||p.name||"").toLowerCase().replace(/\s+/g,"-"),
      official:!!(p.apiData?.pokemonId||/pok[eé]api/i.test(p.apiData?.source||"")),at:Date.now(),happyAt:Date.now(),job:null,ab:WK.abilOf(p),hp:Number(p.happiness||0)};
  }
  const localMon=r=>(state.pokemon||[]).find(p=>p.id===r.mon);
  async function moveIn(id){
    const p=(state.pokemon||[]).find(x=>x.id===id);if(!p)return;
    const img=await smallArt(pImg(p));
    await mutate(s=>{const beds=bedsOf(s);if(s.residents.length>=beds){toast("Sem camas livres. Faça uma melhoria no chalé.");return false;}
      if(s.residents.some(r=>r.key===`${me()}:${p.id}`))return false;s.residents.push(snap(p,img));say(s,`${myName()} trouxe ${p.name} para morar no chalé.`);});
    sfx("select");
  }
  async function moveOut(k){
    await mutate(s=>{const r=res(s,k);if(!r||!mine(r))return false;if(busy(r)){toast(`${r.name} está ${r.job.kind==="train"?"treinando":"coletando"}: espere voltar.`);return false;}
      s.residents=s.residents.filter(x=>x!==r);for(const d of pens(s))if(d.a===k||d.b===k){if(d.a===k)d.a="";if(d.b===k)d.b="";d.ok=false;d.start=0;}say(s,`${r.name} voltou para o PC de ${r.ownerName}.`);});
  }
  /* felicidade de quem mora lá (aplicada na ficha do dono quando ele abre o chalé) */
  async function claimLiving(){
    const own=(C.state?.residents||[]).filter(r=>mine(r)&&Date.now()-Number(r.happyAt||0)>=2*H);if(!own.length)return;
    let gained=[];
    await mutate(s=>{gained=[];for(const r of s.residents.filter(mine)){const n=Math.floor((Date.now()-Number(r.happyAt||0))/(2*H));if(n<1)continue;r.happyAt=Number(r.happyAt||0)+n*2*H;gained.push([r,n]);}if(!gained.length)return false;});
    let msg=[];for(const [r,n] of gained){const p=localMon(r);if(!p)continue;const g=window.hhLife?window.hhLife.addHappy(p,Math.min(n,24)):(p.happiness=Math.min(255,Number(p.happiness||0)+n),n);if(g)msg.push(`${p.name} +${g}`);}
    if(msg.length){try{saveState();}catch(e){}toast(`🏡 A vida no chalé deixou o time feliz: ${msg.join(", ")} ♥`);}
  }
  /* abilities, nível e Felicidade da ficha valem no trabalho do chalé: atualiza quando mudarem */
  async function syncMine(){
    const df=r=>{const p=localMon(r);if(!p)return null;const o={ab:WK.abilOf(p),hp:Number(p.happiness||0),level:Number(p.level||1),name:String(p.name||r.name).slice(0,30)};return Object.keys(o).some(k=>JSON.stringify(o[k])!==JSON.stringify(r[k]))?o:null;};
    if((C.state?.residents||[]).some(r=>mine(r)&&df(r)))await mutate(s=>{let n=0;for(const r of s.residents)if(mine(r)){const o=df(r);if(o){Object.assign(r,o);n++;}}if(!n)return false;});
  }
  const dayNo=()=>Math.floor(Date.parse(BRT().day)/864e5);
  /* entregas dos postos: o comum vai para a Despensa e o celeiro (de qualquer morador), o resto para a Bolsa do dono */
  async function settle(){
    const need=r=>WK.due(r,Date.now())||(mine(r)&&r.sac&&Object.keys(r.sac).length);if(settle.on||!(C.state?.residents||[]).some(need))return [];settle.on=1;let got=[];
    try{const ok=await mutate(s=>{got=WK.settle(s,mine,Date.now());if(!got.length)return false;for(const g of got)if(g.n>=5)say(s,`${g.name} fez ${g.n} entregas: ${WK.POSTS[g.k].n}.`);});if(ok!==true)return [];
      const sum={};for(const g of got){for(const k in g.store)sum[k]=(sum[k]||0)+g.store[k];for(const k in g.items)give(k,g.items[k]);}if(ST()&&Object.keys(sum).length)for(let i=0;i<3;i++){if(await ST().stock(sum,1))break;await new Promise(q=>setTimeout(q,1600));}
      got=got.filter(g=>g.n&&Object.keys(g.store).length||Object.keys(g.items).length);if(!got.length)return got;
      const old=ui.pay&&Date.now()-ui.pay.at<12e4?ui.pay.L:[],all=JSON.parse(JSON.stringify(got));for(const o of old){const g=all.find(q=>q.key===o.key);if(!g)continue;for(const z of ["store","items"])for(const k in o[z])g[z][k]=(g[z][k]||0)+o[z][k];}
      ui.pay={L:[...all,...old.filter(o=>!got.some(g=>g.key===o.key))],at:Date.now()};if(root&&!root.hidden)sfx("coin");return got;
    }finally{settle.on=0;}
  }
  /* o que o Pokémon de Plantar semeia: "" = a fruta que mais sobra */
  async function setSeed(k){await mutate(s=>{if((s.sem||"")===k)return false;s.sem=k;});sfx("select");}
  const seedKeys=s=>[...WK.FR.map(WK.fk),...Object.values(WK.GRAINS).filter(g=>g.lv<=pr(s,"moinho")).map(g=>g.k)];
  async function setWork(key,k){
    const r0=res(C.state,key);if(!r0||!mine(r0))return;if(k==="regar"||r0.trab?.k==="regar")await ST()?.rebase?.();
    const ok=await mutate(s=>{const r=res(s,key);if(!r||!mine(r))return false;if(!k){if(!r.trab)return false;say(s,`${r.name} está de folga.`);r.trab=null;return;}
      if(busy(r)){toast(`${r.name} está fora agora.`);return false;}if(inPen(s,key)){toast(`${r.name} está na creche.`);return false;}if(!WK.canDo(r,k)){toast(`${r.name} não tem o tipo certo para isso.`);return false;}
      if(s.residents.filter(q=>q.trab?.k===k&&q!==r).length>=slotsOf(s,k)){toast("Este posto já está completo.");return false;}
      r.trab=WK.POSTS[k]?WK.startWork(k,Date.now()):{k,d:dayNo()};say(s,`${r.name} começou a trabalhar: ${(WK.POSTS[k]||WK.SERV[k]).n}.`);});
    if(ok===true){sfx("select");ST()?.sync();ST()?.autoWork();if(WK.POSTS[k])await settle();}
  }
  /* cozinha */
  const helper=s=>s.residents.some(r=>r.trab?.k==="cozinha");
  async function cookStart(i,id){
    const q=recOf(id),S=ST();if(!q||!S||cooks(C.state)[i]||(q.mill||0)>pr(C.state,"moinho"))return;const c=WK.cost(q.c,S.store);if(!c){toast("Falta ingrediente na Despensa.");return;}
    if(!await S.stock(c)){toast("Alguém usou esses ingredientes primeiro.");return;}const back={};for(const k in c)back[k]=-c[k];let ok=false;
    try{ok=await mutate(s=>{if(cooks(s)[i])return false;setCook(s,i,{rec:id,by:me(),byName:myName(),start:Date.now(),end:Date.now()+q.h*H*fire(s)});say(s,`${myName()} foi para o fogão: ${recName(q)}.`);});}catch(e){await S.stock(back);throw e;}
    if(ok!==true){await S.stock(back);return false;}sfx("select");return true;
  }
  /* cozinhar à mão: as estrelas encurtam a espera; com três, sai na hora e rende uma porção a mais */
  const HAND={1:.6,2:.3,3:0};
  function cookHand(i){
    const c=cooks(C.state)[i],q=c&&recOf(c.rec),K=window.hhCozinha;if(!q||!K||c.by!==me()||c.q||Date.now()>=c.end)return;const st=c.start,h=C.state.residents.find(r=>r.trab?.k==="cozinha"),t=(state.pokemon||[]).find(p=>(p.storageGroup||"team")==="team");
    K.open(q.id,{nome:recName(q),mon:Number(h?.pokemonId||h?.id||t?.pokemonId||0),frase:n=>n===3?`Pronto na hora${q.meal?", e o time come com mais gosto":q.happy&&!q.mill?" e no capricho":", com uma porção a mais"}!`:n===2?"Falta bem pouco no fogo.":"Vai ficar pronto mais cedo.",
      done:n=>mutate(s=>{const o=cooks(s)[i];if(!o||o.start!==st||o.by!==me()||o.q)return false;const now=Date.now();o.q=n;o.end=Math.min(o.end,now+Math.round((o.end-now)*HAND[n]));}).catch(()=>toast("Não deu para salvar as estrelas. O prato segue no tempo normal.")),close:()=>{ui.top=true;render();}});
  }
  const recOf=id=>WK.RECIPES.find(x=>x.id===id)||WK.DISHES.find(x=>x.id===id),fire=s=>(helper(s)?.7:1)*(pr(s,"cozinha")?.75:1);
  const recName=q=>q.n||itemName(q.out[0]);
  async function cookClaim(i){
    let got=null,extra=0;await mutate(s=>{const c=cooks(s)[i];if(!c||Date.now()<c.end)return false;const q=recOf(c.rec);if(!q){setCook(s,i,null);return;}if(!q.meal&&c.by!==me())return false;got=q;extra=Number(c.q)===3?1:0;setCook(s,i,null);if(q.meal){s.meal={day:BRT().day,by:c.byName,ate:{},...(extra?{q:1}:{})};say(s,`${c.byName} serviu um banquete na cozinha!`);}});
    if(!got)return;sfx("level");if(got.meal){toast("Banquete na mesa! Cada um pode comer uma vez hoje.");return;}if(got.mill){window.hhFood?.store(got,1+extra);toast(`${got.n}${extra?" ×2":""} foi para a sua Mochila. Coma na exploração ou aqui na cozinha.`);return;}if(got.happy){const n=got.happy+extra*2;feed(n);toast(`${recName(got)}: Felicidade +${n} para o seu time.`);return;}const n=got.out[1]+extra;give(got.out[0],n);toast(`${recName(got)} ×${n} foi para a Bolsa.`);
  }
  function feed(n){for(const p of (state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team"))try{window.hhLife?.addHappy(p,n);}catch(e){}try{saveState();hhFichaDepois();}catch(e){}}
  async function eatMeal(){let ok=false;await mutate(s=>{const m=s.meal;if(!m||m.day!==BRT().day||m.ate?.[myKey()])return false;m.ate={...(m.ate||{}),[myKey()]:1};ok=5+(m.q?2:0);});if(ok){feed(ok);sfx("heal");}return ok;}
  /* tirar da Despensa para a Bolsa, e guardar frutas da Bolsa nela */
  const pantryItem=k=>k==="leite"?"moomoo-milk":k==="mel"?"honey":k[0]==="f"&&WK.FR.includes(k.slice(1))?k.slice(1)+"-berry":"";
  async function pantryTake(k,n){const it=pantryItem(k),q=Math.min(n,Number(ST()?.store?.[k]||0));if(!it||q<1)return;if(await ST().stock({[k]:-q})){give(it,q);sfx("coin");}else toast("Alguém pegou primeiro.");}
  async function pantryPut(k,n){const it=pantryItem(k),q=Math.min(n,ownQ(it));if(!it||q<1)return;if(!spendItem(it,q))return;try{saveState();hhFichaDepois();}catch(e){}if(await ST().stock({[k]:q}))sfx("select");else{give(it,q);toast("Não deu para guardar agora.");}}
  /* frutas oficiais ou plantas criadas pela mesa ("c:<id>") */
  function cropOf(slug,s=C.state){
    if(String(slug).startsWith("c:")){const c=(s?.customCrops||[]).find(x=>`c:${x.id}`===slug);return c?{...c,slug,custom:true,y:[c.y0,c.y1]}:null;}
    const gr=WK.GRAINS[slug];if(gr)return {...gr,slug,store:gr.k};
    const c=CROPS.find(x=>x.slug===slug);return c?{...c,name:itemName(slug)}:null;
  }
  const cropName=(slug,s)=>cropOf(slug,s)?.name||itemName(String(slug).replace(/^c:/,""));
  const cropIcon=(c,cls="")=>c?.custom?`<span class="ch7-emo ${cls}" style="--cc:${esc(c.color||"#7ac74c")}">${esc(c.icon||"🌱")}</span>`:`<img class="${cls}" src="${itemSprite(c?.slug||"")}" alt="">`;
  async function plant(i,slug){
    const crop=cropOf(slug);if(!crop)return;
    const t=T();if(Number(t.money||0)<crop.cost){toast(`Precisa de ₽ ${crop.cost} para as sementes.`);return;}
    const ok=await mutate(s=>{if(s.plots[i])return false;const fast=helperOn(s);const dur=crop.h*H*(fast?.75:1)*GROW[s.build.farm]*hera(s)*(WK.perks(s.residents).guard?.85:1);
      s.plots[i]={slug,by:me(),byName:myName(),start:Date.now(),end:Date.now()+dur,fast};say(s,`${myName()} plantou ${crop.name}${fast?" (com ajuda dos Pokémon: 25% mais rápido)":""}.`);});
    if(ok){t.money=Number(t.money||0)-crop.cost;try{saveState();}catch(e){}sfx("select");ui.justPlanted=i;burst(ui.rect,["🌱","✨","💧"],8);}
  }
  async function harvest(i){
    let got=null;
    await mutate(s=>{const pl=s.plots[i];if(!pl||Date.now()<pl.end)return false;const crop=cropOf(pl.slug,s);const pk=WK.perks(s.residents),n=(R(crop?.y?.[0]||1,crop?.y?.[1]||1)+(pl.fast?1:0)+(pk.guard&&Math.random()<.25?1:0))*(pk.banana&&!crop?.custom?2:1);
      got={slug:pl.slug,n,crop};s.plots[i]=null;say(s,`${myName()} colheu ${crop?.name||itemName(pl.slug)} ×${n}.`);});
    if(!got)return;
    const c=got.crop;
    if(c?.custom){window.hhTrainerInventory?.add({name:c.name,icon:c.icon||"🌱",category:"other",desc:c.desc||`Colhido na horta do Chalé (receita de ${c.byName||"alguém da mesa"}).`,price:Math.round(Number(c.cost||0)/2)},got.n);try{saveState();hhFichaDepois();}catch(e){}}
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
    const day=BRT().day,k=myKey();let gift=null,gift2=null,money=0;
    await mutate(s=>{if(s.mail[k]===day){toast("Você já abriu o correio hoje. Volte amanhã (horário de Brasília)!");return false;}s.mail[k]=day;gift=pick(MAIL);if(pr(s,"correio"))gift2=pick(MAIL);money=pick([0,0,100,150,200,300]);
      say(s,`${myName()} abriu a caixa de correio do chalé.`);});
    if(!gift)return;
    give(gift[0],gift[1]);if(gift2)give(gift2[0],gift2[1]);if(money){const t=T();t.money=Number(t.money||0)+money;try{saveState();hhFichaDepois();}catch(e){}}
    ui.mailGift={slug:gift[0],n:gift[1],money,more:gift2?`${itemName(gift2[0])} ×${gift2[1]}`:"",at:Date.now()};sfx("level");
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
    try{saveState();hhFichaDepois();}catch(e){}
  }
  async function startJob(k,kind,h){
    await mutate(s=>{const r=res(s,k);if(!r||!mine(r)||busy(r))return false;if(r.trab){toast(`${r.name} está trabalhando.`);return false;}if(inPen(s,k)){toast(`${r.name} está na creche.`);return false;}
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
      if(p){p.currentPpg=Number(p.currentPpg||0)+o[1];window.hhLife?.addHappy(p,o[2]);window.hhLife?.addEntry(p,{kind:"moment",title:"Treinou no chalé",text:`${job.h}h de treino sozinho: +${o[1]} PPg.`});try{saveState();hhFichaDepois();}catch(e){}}
      toast(`🏋 ${who.name} voltou do treino: +${o[1]} PPg${o[2]?` e +${o[2]} Felicidade`:""}.`);
    }else{
      const o=FORAGE_OPTS.find(x=>x[0]===job.h)||FORAGE_OPTS[0];
      const pool=[...new Set((who.types||["Normal"]).flatMap(t=>FORAGE[t]||FORAGE.Normal))];
      const got={};for(let i=0;i<o[1];i++){const sl=pick(pool);got[sl]=(got[sl]||0)+1;}
      if(WK.has(who,"Pickup")&&Math.random()<.2){const sl=pick(["rare-candy","star-piece","nugget","pp-up","big-pearl","ultra-ball"]);got[sl]=(got[sl]||0)+1;toast(`${who.name} farejou algo raro: ${itemName(sl)}!`);}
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
  const charge=n=>{if(!n)return;const t=T();t.money=Number(t.money||0)-n;try{saveState();hhFichaDepois();}catch(e){}};
  async function build(key){
    const B=BUILDS[key];if(!B)return;const cur=C.state?.build?.[key]||0;const L=B.levels[cur+1];if(!L)return;
    if(B.need&&(C.state?.build?.[B.need[0]]||0)<B.need[1]){toast(`Primeiro construa: ${BUILDS[B.need[0]].levels[B.need[1]].label}.`);return;}
    if(!pay(L.cost))return;if(!confirm(`Construir “${L.label}” por ₽ ${L.cost.toLocaleString("pt-BR")} (sai do seu dinheiro)?`))return;
    const ok=await mutate(s=>{if(s.build[key]!==cur)return false;s.build[key]=cur+1;norm(s);say(s,`${myName()} construiu: ${L.label}!`);});
    if(ok===true){charge(L.cost);sfx("level");burst(ui.rect,["🔨","✨","🎉","⭐"],18);ui.celebrate={key,at:Date.now()};ST()?.sync?.();ST()?.reflag?.();}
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
    const ok=await mutate(s=>{if(i>=treesOf(s).length||treesOf(s)[i])return false;setTree(s,i,{c:k,by:me(),byName:myName(),start:Date.now(),next:Date.now()+TREE_FIRST*H*hera(s)});say(s,`${myName()} plantou uma muda de Apricorn ${a.n}.`);});
    if(ok===true){charge(TREE_COST);sfx("select");burst(ui.rect,["🌱","✨"],8);}
  }
  async function harvestTree(i){
    let got=null;
    await mutate(s=>{const t=treesOf(s)[i];if(!t||Date.now()<t.next)return false;const n=R(1,2)+(s.build.apricorn>=2?1:0);got={k:t.c,n};t.next=Date.now()+treeH(s)*H;t.harvests=(t.harvests||0)+1;
      say(s,`${myName()} colheu ${n} Apricorn ${APRS.find(x=>x.k===t.c)?.n||""}.`);});
    if(got){give(aprSlug(got.k),got.n);toast(`🌰 Apricorn ${APRS.find(x=>x.k===got.k).n} ×${got.n} foi para o Inventário.`);sfx("coin");burst(ui.rect,[`<img src="${itemSprite(aprSlug(got.k))}" alt="">`,"✨"],12);}
  }
  async function cutTree(i){await mutate(s=>{if(!treesOf(s)[i])return false;say(s,`${myName()} tirou uma árvore de Apricorn.`);setTree(s,i,null);});}
  /* Matrix: colhe todas as árvores prontas direto para o Cesto */
  async function harvestMatrix(){
    let got={},n=0;await mutate(s=>{got={};n=0;if(!pr(s,"matriz"))return false;for(const t of treesOf(s)){if(!t||Date.now()<t.next)continue;const q=R(1,2)+(s.build.apricorn>=2?1:0);got["ap"+t.c]=(got["ap"+t.c]||0)+q;n+=q;t.next=Date.now()+treeH(s)*H;t.harvests=(t.harvests||0)+1;}if(!n)return false;say(s,`${myName()} colheu ${n} Apricorns na Matrix.`);});
    if(!n)return 0;if(!await ST().stock({...got})){for(const k in got)give(aprSlug(k.slice(2)),got[k]);}sfx("level");toast(`${n} Apricorns colhidos: foram para o Cesto.`);return n;}
  /* Cesto de Apricorns: o que está nele é de todos, e a Forja usa também */
  const aprStore=k=>Number(ST()?.store?.["ap"+k]||0),aprQ=k=>ownQ(aprSlug(k))+aprStore(k);
  async function aprPut(){const i={};for(const a of APRS){const n=Math.min(500,ownQ(aprSlug(a.k)));if(n&&spendItem(aprSlug(a.k),n))i["ap"+a.k]=n;}if(!Object.keys(i).length){toast("Você não tem Apricorns na Mochila.");return;}const c={...i};if(await ST().stock(i))sfx("select");else{for(const k in c)give(aprSlug(k.slice(2)),c[k]);toast("Não deu para guardar agora.");}try{saveState();hhFichaDepois();}catch(e){}}
  async function aprTake(k){const n=aprStore(k);if(!n)return;if(await ST().stock({["ap"+k]:-n})){give(aprSlug(k),n);sfx("coin");}else toast("Alguém pegou primeiro.");}
  /* ---------- Prestígio: vaquinha da mesa ---------- */
  const prReady=(s,cr)=>Object.keys(WK.PREST).filter(k=>{if(!!WK.PREST[k].cr!==!!cr)return false;const L=prNext(s,k);return L&&fundOf(s,k)>=L.c&&Object.keys(L.m).every(q=>Number(ST()?.store?.[q]||0)>=L.m[q]);}).length;
  const prNext=(s,k)=>WK.PREST[k]?.lv[pr(s,k)]||null,fundOf=(s,k)=>Number(s?.fund?.[k]?.n||0);
  async function prFund(k,amt){
    const L=prNext(C.state,k);if(!L)return;const P=WK.PREST[k];if(P.need&&(C.state.build[P.need[0]]||0)<P.need[1]){toast(`Primeiro construa: ${BUILDS[P.need[0]].levels[P.need[1]].label}.`);return;}
    let paid=0;const lv=pr(C.state,k);await mutate(s=>{paid=0;if(pr(s,k)!==lv)return false;const f=s.fund[k]=s.fund[k]||{n:0,by:{}};paid=Math.min(Math.floor(amt),L.c-f.n,Math.floor(money()));if(paid<1)return false;f.n+=paid;f.by[myName()]=(f.by[myName()]||0)+paid;say(s,`${myName()} pôs ${rs(paid)} na vaquinha: ${P.n}.`);});
    if(paid>0){charge(paid);sfx("coin");burst(ui.rect,["🪙","✨"],10);}else toast("Você não tem dinheiro para isso.");
  }
  async function prBuild(k){
    const L=prNext(C.state,k),S=ST();if(!L||!S||fundOf(C.state,k)<L.c)return;const lv=pr(C.state,k),i={};for(const q in L.m){if(Number(S.store[q]||0)<L.m[q]){toast("Faltam materiais no celeiro.");return;}i[q]=-L.m[q];}
    if(!await S.stock({...i})){toast("O celeiro mudou. Confira os materiais.");return;}const back={};for(const q in i)back[q]=-i[q];let ok=false;
    try{ok=await mutate(s=>{if(pr(s,k)!==lv||fundOf(s,k)<L.c)return false;s.prest[k]=lv+1;delete s.fund[k];norm(s);say(s,`A mesa concluiu uma melhoria${WK.PREST[k].cr?" da Creche":" de Prestígio"}: ${WK.PREST[k].n}${WK.PREST[k].lv.length>1?` ${lv+1}`:""}!`);});}catch(e){await S.stock(back);throw e;}
    if(ok!==true){await S.stock(back);return;}sfx("level");burst(ui.rect,["⭐","✨","🎉","🏆"],22);toast(`${WK.PREST[k].n}: concluído!`);S.sync?.();S.reflag?.();try{window.hhWorld?.tell?.("home",{});}catch(e){}
  }
  /* ---------- lotes: cada terreno recebe uma construção, e dá para repetir ---------- */
  async function lotBuild(i,o){
    const L=WK.LOTES[o],S=ST();if(!L||!S||!(i>=0&&i<WK.LOTE_N)||C.state.lots?.[i])return false;if(L.need&&!C.state.build[L.need]){toast("Primeiro construa a Forja principal.");return false;}if(!pay(L.c))return false;
    const c={},back={};for(const q in L.m){if(Number(S.store[q]||0)<L.m[q]){toast("Faltam materiais no celeiro.");return false;}c[q]=-L.m[q];back[q]=L.m[q];}
    if(!confirm(`Construir ${L.n} no lote ${i+1} por ${rs(L.c)} (sai do seu dinheiro)?`))return false;
    if(!await S.stock({...c})){toast("O celeiro mudou. Confira os materiais.");return false;}let ok=false;
    try{ok=await mutate(s=>{if(s.lots?.[i])return false;s.lots={...(s.lots||{}),[i]:{o,by:myName().slice(0,18)}};norm(s);say(s,`${myName()} construiu no lote ${i+1}: ${L.n}!`);});}catch(e){await S.stock(back);throw e;}
    if(ok!==true){await S.stock(back);toast("Alguém construiu nesse lote primeiro.");return false;}
    charge(L.c);sfx("level");burst(ui.rect,["🔨","✨","🎉"],14);toast(`${L.n} pronta no lote ${i+1}!`);S.sync?.();S.reflag?.();try{window.hhWorld?.tell?.("home",{});}catch(e){}return true;
  }
  async function lotClear(i){
    const o=C.state.lots?.[i]?.o,L=WK.LOTES[o],S=ST();if(!L||!S)return false;
    const no=s=>o==="toca"&&s.residents.length>bedsOf(s)-3?"Tem morador demais para tirar estas camas.":o==="forja"&&(s.forge2||[]).filter(Boolean).length>WK.lotN(s,"forja")-1?"A bancada desta Forja está ocupada.":"";
    const why=no(C.state)||(o==="estufa"&&S.lotCrops?.(i)?"Ainda tem planta dentro desta Estufa.":"");if(why){toast(why);return false;}
    if(!confirm(`Desmontar ${L.n} do lote ${i+1}? Metade dos materiais volta para o celeiro. O dinheiro não volta.`))return false;
    const ok=await mutate(s=>{if(s.lots?.[i]?.o!==o||no(s))return false;s.lots={...s.lots};delete s.lots[i];if(o==="forja")s.forge2=(s.forge2||[]).filter(Boolean);norm(s);say(s,`${myName()} liberou o lote ${i+1}.`);});
    if(ok!==true)return false;const back={};for(const q in L.m)back[q]=Math.floor(L.m[q]/2);await S.stock(back);S.sync?.();S.reflag?.();try{window.hhWorld?.tell?.("home",{});}catch(e){}return true;
  }
  /* ---------- Moinho ---------- */
  async function millStart(i,id,n){
    const q=WK.MILL.find(x=>x.id===id),S=ST();n=Math.max(1,Math.min(5,n|0));if(!q||!S||C.state.mill?.[i]||pr(C.state,"moinho")<q.lv)return;const c={},back={};for(const k in q.c){if(Number(S.store[k]||0)<q.c[k]*n){toast("Falta ingrediente na Despensa.");return;}c[k]=-q.c[k]*n;back[k]=q.c[k]*n;}
    if(!await S.stock(c)){toast("Alguém usou primeiro.");return;}let ok=false;try{ok=await mutate(s=>{if(!s.mill||s.mill[i])return false;s.mill[i]={rec:id,n,byName:myName(),start:Date.now(),end:Date.now()+q.h*n*H*(pr(s,"moinho")>=3?.5:1)};say(s,`${myName()} pôs o Moinho para fazer ${WK.PN[q.out[0]]}.`);});}catch(e){await S.stock(back);throw e;}if(ok!==true)await S.stock(back);else sfx("select");
  }
  async function millClaim(i){let g=null;await mutate(s=>{const f=s.mill?.[i];if(!f||Date.now()<f.end)return false;const q=WK.MILL.find(x=>x.id===f.rec);s.mill[i]=null;if(q)g=[q.out[0],q.out[1]*f.n];});if(g){for(let t=0;t<3;t++){if(await ST().stock({[g[0]]:g[1]}))break;await new Promise(r=>setTimeout(r,1200));}sfx("coin");toast(`${WK.PN[g[0]]} ×${g[1]} foi para a Despensa.`);}}
  /* pomar de berries */
  async function plantOrchard(i,slug){
    const c=CROPS.find(x=>x.slug===slug);if(!c)return;const cost=c.cost*5;if(!pay(cost))return;
    const ok=await mutate(s=>{if(i>=s.orchard.length||s.orchard[i])return false;s.orchard[i]={slug,by:me(),byName:myName(),start:Date.now(),next:Date.now()+c.h*2*H*GROW[s.build.farm]*hera(s)};say(s,`${myName()} plantou uma árvore de ${itemName(slug)} no pomar.`);});
    if(ok===true){charge(cost);sfx("select");burst(ui.rect,["🌳","✨"],8);}
  }
  async function harvestOrchard(i){
    let got=null;
    await mutate(s=>{const t=s.orchard[i];if(!t||Date.now()<t.next)return false;const c=CROPS.find(x=>x.slug===t.slug)||CROPS[0];const pk=WK.perks(s.residents),n=(c.y[1]+1+(pk.guard&&Math.random()<.25?1:0))*(pk.banana?2:1);got={slug:t.slug,n};
      t.next=Date.now()+Math.max(2,c.h*1.5)*H*GROW[s.build.farm]*hera(s);say(s,`${myName()} colheu ${n} ${itemName(t.slug)} no pomar.`);});
    if(got){give(got.slug,got.n);toast(`🧺 ${itemName(got.slug)} ×${got.n} foi para a sua Bolsa.`);sfx("coin");burst(ui.rect,[`<img src="${FA()?.berry(got.slug)||itemSprite(got.slug)}" alt="">`,"✨"],12);}
  }
  async function cutOrchard(i){await mutate(s=>{if(!s.orchard[i])return false;say(s,`${myName()} tirou uma árvore do pomar.`);s.orchard[i]=null;});}
  /* forja */
  function recipeNeed(r){
    if(r.any){const have=APRS.map(a=>[a.k,aprQ(a.k)]).sort((x,y)=>y[1]-x[1])[0];return have&&have[1]>=r.any?{[have[0]]:r.any}:null;}
    return Object.entries(r.need).every(([k,n])=>aprQ(k)>=n)?r.need:null;
  }
  async function forgeStart(i,id){
    const r=RECIPES.find(x=>x.id===id);if(!r)return;const need=recipeNeed(r);if(!need){toast("Faltam Apricorns para essa receita.");return;}
    // primeiro os seus; o que faltar sai do Cesto
    const own={},box={},back={};for(const k in need){own[k]=Math.min(need[k],ownQ(aprSlug(k)));if(need[k]>own[k]){box["ap"+k]=own[k]-need[k];back["ap"+k]=need[k]-own[k];}}if(Object.keys(box).length&&!await ST().stock(box)){toast("Alguém usou os Apricorns do Cesto primeiro.");return;}
    const ok=await mutate(s=>{const L=benches(s);if(i>=L.length||L[i]||s.build.forge<r.lvl)return false;setBench(s,i,{rec:id,out:r.out,by:me(),byName:myName(),start:Date.now(),end:Date.now()+r.h*H});say(s,`${myName()} começou a forjar ${itemName(r.out[0])} ×${r.out[1]}.`);});
    if(ok!==true&&Object.keys(back).length)await ST().stock(back);
    if(ok===true){Object.entries(own).forEach(([k,n])=>n&&spendItem(aprSlug(k),n));try{saveState();hhFichaDepois();}catch(e){}sfx("select");burst(ui.rect,["🔥","🔨","✨"],10);}
  }
  async function forgeClaim(i){
    let got=null;
    await mutate(s=>{const f=benches(s)[i];if(!f||f.by!==me()||Date.now()<f.end)return false;got=f.out;setBench(s,i,null);say(s,`${myName()} pegou ${itemName(f.out[0])} ×${f.out[1]} na forja.`);});
    if(got){give(got[0],got[1]);toast(`⚒ ${itemName(got[0])} ×${got[1]} foi para a Bolsa!`);sfx("level");burst(ui.rect,[`<img src="${itemSprite(got[0])}" alt="">`,"✨","⭐"],14);}
  }
  /* creche */
  /* casais: o primeiro ninho e, com a melhoria, o segundo. Vagas a e b no primeiro, c e d no segundo */
  const pens=s=>[s.daycare,...(pr(s,"crninho")&&s.daycare2?[s.daycare2]:[])],inPen=(s,k)=>pens(s).some(d=>d.a===k||d.b===k),eggH=s=>pr(s,"crcasa")?2:EGG_H,eggAt=(s,d)=>d.start+eggH(s)*H,eggOk=(s,d)=>!!(d?.ok&&d.start&&Date.now()>=eggAt(s,d));
  const spCache=new Map();
  async function species(name){
    if(spCache.has(name))return spCache.get(name);
    const pr=(async()=>{let r=await fetch(`https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(name)}`);
      if(!r.ok){const pk=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`).then(x=>x.ok?x.json():null);if(!pk)throw new Error("espécie desconhecida");r=await fetch(pk.species.url);}
      const sp=await r.json();let base=sp.name;try{base=(await fetch(sp.evolution_chain.url).then(x=>x.json())).chain.species.name;}catch(e){}
      return {name:sp.name,groups:(sp.egg_groups||[]).map(g=>g.name),hatch:Number(sp.hatch_counter||20),base:window.hhFormas?.filhote(name,base)||base};})();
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
    const pen=/[cd]/.test(slot)?1:0;slot=pen?slot==="c"?"a":"b":slot;const s0=C.state,D0=pens(s0)[pen];if(!D0)return;const other=D0[slot==="a"?"b":"a"];
    const A=slot==="a"?res(s0,k):res(s0,other),B=slot==="a"?res(s0,other):res(s0,k);
    const info=k&&A&&B?await pairInfo(A,B):{ok:false,why:""};
    await mutate(s=>{const r=k?res(s,k):null;const D=pens(s)[pen];if(!D||(k&&(!r||busy(r)||inPen(s,k)))||(D[slot==="a"?"b":"a"]||"")!==(other||""))return false;D[slot]=k||"";Object.assign(D,{ok:!!info.ok,why:info.why,baby:info.baby||"",need:info.need||40,start:info.ok?Date.now():0});
      if(r)say(s,`${r.name} foi para a creche.`);});
  }
  async function takeEgg(n=0,quiet){
    let egg=null;
    await mutate(s=>{const d=pens(s)[n];if(!eggOk(s,d))return false;
      let name=d.baby,gm=false;try{const j=JSON.parse(d.baby);if(j.gm){gm=true;name=j.name;}}catch(e){}
      egg={id:Math.random().toString(36).slice(2,11),species:name,gm,need:Math.ceil(Number(d.need||40)*(pr(s,"crchoca")?.5:1)),...(pr(s,"crsorte")?{lucky:1}:{}),steps:0,at:Date.now(),from:[res(s,d.a)?.name,res(s,d.b)?.name].filter(Boolean)};
      d.start=Date.now();say(s,`${myName()} pegou um ovo na creche!`);});
    if(egg){const t=T();t.eggs=Array.isArray(t.eggs)?t.eggs:[];t.eggs.push(egg);try{saveState();}catch(e){}if(!quiet)toast("🥚 Ovo na mochila! Ele choca enquanto você anda na Exploração.");sfx("level");}return egg;
  }

  /* ---------------- tela ---------------- */
  let root=null,timer=0;
  const ui={tab:"inicio",busy:false,picker:null,draft:{},cform:false,note:"",deco:null,undo:[],cat:"wall",view:null,rect:null,justPlanted:-1,mailGift:null};
  /* o Chalé abre direto no jogo, onde o treinador parou. O menu é um painel por cima, sem trocar de cena.
     Se o sítio não carregar (sem rede), sobra o menu sozinho (ui.stuck) para nada ficar trancado. */
  const inGame=()=>!!ST()?.on,canEnter=()=>C.unlocked&&!!C.state&&!!ST()&&inMesa()&&!(TSP()&&(ui.pick||(!C.state.avatars[me()]&&!gmMode())));
  async function enter(){
    if(ui.entering)return;ui.entering=true;const t=ui.after;ui.after="";
    try{root.hidden=true;document.body.classList.remove("ch7-open");await ST().open();}catch(e){console.error(e);try{ST().close();}catch(q){}}
    ui.entering=false;if(!inGame()){ui.stuck=true;open();return;}
    chores().catch(e=>console.error(e));if(t)api.openOver(t);
  }
  /* o que antes rodava ao abrir o menu: moradores, visita e entregas */
  async function chores(){await load();await syncMine();await claimLiving();await visit().catch(()=>{});await ST()?.arrive?.();await ST()?.autoWork();ST()?.reflag?.();if(!root.hidden)render();}
  function open(){
    if(!root){root=document.createElement("div");root.className="cm8";root.hidden=true;root.innerHTML=`<canvas class="cm8-cv" aria-hidden="true"></canvas><div class="cm8-ui"></div>`;document.body.appendChild(root);
      root.addEventListener("click",e=>{const b=e.target.closest("[data-ch]");if(b&&!b.disabled){ui.rect=b.getBoundingClientRect();act(b.dataset.ch,b.dataset.v,b.dataset.w);}});
      /* rascunhos (não somem quando a tela atualiza sozinha) */
      root.addEventListener("input",e=>{const f=e.target.closest("[data-draft]");if(f){ui.draft[f.dataset.draft]=f.value;if(/icon|color|name/.test(f.dataset.draft))paintDraft();return;}
        if(e.target.matches("[data-filter]"))filter(e.target);else if(e.target.matches("[data-note]"))ui.note=e.target.value;else if(e.target.matches("[data-motto]"))ui.motto=e.target.value;});
      root.addEventListener("submit",e=>{e.preventDefault();ui.rect=e.target.getBoundingClientRect();act(e.target.dataset.cmf);});
      /* atalhos: 1 a 0 trocam de lugar, Esc fecha */
      addEventListener("keydown",e=>{if(!root||root.hidden||document.body.classList.contains("cg7-open"))return;const t=e.target;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(ui.picker){ui.picker=null;render();}else close();return;}
        if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))||e.ctrlKey||e.metaKey||e.altKey)return;
        if(/^[0-9]$/.test(e.key)&&root.querySelector(".cm8-dock")){e.preventDefault();act("tab",PLACES[(Number(e.key)+9)%10][0]);sfx("select");}},true);
      document.addEventListener("hh:sitio-icons",()=>{if(!root.hidden)render();});addEventListener("resize",()=>{if(!root.hidden)aim(ui.tab);});}
    const over=inGame();if(!over&&!ui.stuck&&canEnter()){enter();return;}
    ui.goForge=ui.tab==="forja"?1:0;ui.top=true;root.hidden=false;root.classList.toggle("over",over);document.body.classList.add("ch7-open");if(!over)window.hhSitioScene?.mount(root.querySelector(".cm8-cv"));root._html="";render();if(over)ST().$.hud();sfx("page");
    const sync=async()=>{await load();if(C.unlocked&&ST()&&inMesa()){ST().sync();await ST().pull();}if(!inGame())window.hhSitioScene?.refresh();render();};
    (async()=>{await sync();if(!root.hidden&&!inGame()&&!ui.stuck&&canEnter()){enter();return;}if(C.unlocked&&!over){(async()=>{await syncMine();await claimLiving();await settle();await AC.sync();await LB.sync();await ST()?.autoWork();})().then(render).catch(e=>console.error(e));visit().then(render).catch(()=>{});}})();
    clearInterval(timer);timer=setInterval(()=>{if(root.hidden){clearInterval(timer);return;}if(!document.hidden)sync();},10000);
    clearInterval(open.tick);open.tick=setInterval(()=>{if(!root.hidden){paintTimers();paintClock();}},1000);
  }
  function close(){if(!root||root.hidden)return;root.hidden=true;ui.picker=null;ui.pick=false;ui.stuck=false;ui.motto=undefined;document.body.classList.remove("ch7-open");clearInterval(timer);clearInterval(open.tick);if(ST()?.on){ST().$.hud();window.hhWorld?.focus?.();}try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  async function act(a,v,w){
    if(a==="close")return close();
    if(a==="denovo"){ui.stuck=false;C.loaded=false;C.err="";root._html="";open();return;}
    if(a==="tab"){ui.tab=v;ui.picker=null;ui.top=true;render();return;}
    if(a==="picker"){ui.picker=ui.picker===v?null:v;render();return;}
    if(a==="mesa"){close();mesa()?.open({aba:v||"join",volta:()=>{C.loaded=false;open();}});return;}
    if(a==="play"){if(window.hhSitio?.on)close();else play();return;}
    if(a==="pick"){ui.pick=true;render();return;}
    if(a==="pickclose"){ui.pick=false;render();return;}
    if(a==="cform"){ui.cform=!ui.cform;render();return;}
    if(a==="cicon"){ui.draft.icon=v;render();return;}
    if(a==="room"){close();ST()?.open(v,w==="build");return;}
    if(a==="png"){const u=window.hhChaletGame?.roomShot?.(v,4);if(!u){toast("A foto ainda está carregando. Tente de novo.");return;}const l=document.createElement("a");l.href=u;l.download=`quarto-${fold(v)}.png`;l.click();return;}
    if(ui.busy)return;ui.busy=true;render();
    try{
      if(a==="in"){await moveIn(v);ui.picker=null;}
      else if(a==="out")await moveOut(v);
      else if(a==="plant"){await plant(Number(w),v);ui.picker=null;}
      else if(a==="harvest")await harvest(Number(v));
      else if(a==="job")await startJob(v,w.split(":")[0],Number(w.split(":")[1]));
      else if(a==="claim")await claimJob(v);
      else if(/^ac[a-z]+$/.test(a)&&a!=="ac")await AC.act(a,v,root);
      else if(/^lb[a-z]+$/.test(a))await LB.act(a,v,w);
      else if(a==="roupa"){const id=TSP()?.byName?.(v)?.id;if(id)window.hhRoupa?.open(id,{me:avatarOf()||id,done:()=>{root._html="";render();}});}
      else if(a==="allclk")ui.allClk=!ui.allClk;
      else if(a==="work"){await setWork(v,w);ui.picker=null;}
      else if(a==="workoff"){await settle();await setWork(v,"");}
      else if(a==="wseed"){await setSeed(v);ST()?.autoWork();}
      else if(a==="cook"){await cookStart(Number(w),v);ui.picker=null;}
      else if(a==="cookh"){if(await cookStart(Number(w),v)){ui.picker=null;cookHand(Number(w));}}
      else if(a==="cookgo")cookHand(Number(v));
      else if(a==="cookget")await cookClaim(Number(v));
      else if(a==="eat"){const n=await eatMeal();if(n)toast(`Que banquete! Felicidade +${n} para todo o seu time.`);}
      else if(a==="ptake")await pantryTake(v,Number(w));
      else if(a==="pput")await pantryPut(v,Number(w));
      else if(a==="upgrade"){if(confirm(`Reformar o chalé por ₽ ${LEVELS[(C.state?.level||0)+1].cost.toLocaleString("pt-BR")} (sai do seu dinheiro)?`))await upgrade();}
      else if(a==="dayin"){await setDaycare(w,v);ui.picker=null;}
      else if(a==="dayout")await setDaycare(v,"");
      else if(a==="waterp")await waterPlot(Number(v));
      else if(a==="order")await ST()?.deliver();
      else if(a==="obra"){const o=farm()?.obras.find(q=>q.k===v);if(o&&confirm(`Construir ${o.n} com o material do celeiro?`))await ST().buildObra(v);}
      else if(a==="egg")await takeEgg(Number(v)||0);
      else if(a==="reload")await load();
      else if(a==="ccreate")await createCrop(ui.draft);
      else if(a==="cdel"){if(confirm("Apagar essa planta do livro de sementes da mesa?"))await deleteCrop(v);}
      else if(a==="motto"){await setRoom("motto",ui.motto??C.state?.rooms?.[myRoom()?.n]?.motto??"");toast("Frase salva na porta.");}
      else if(a==="like")await likeRoom(v);
      else if(a==="avatar")await chooseAvatar(v);
      else if(a==="build")await build(v);
      else if(a==="tplant"){await plantTree(Number(w),v);ui.picker=null;}
      else if(a==="tharvest")await harvestTree(Number(v));
      else if(a==="tcut"){if(confirm("Tirar essa árvore de Apricorn? Ela some e o espaço fica livre."))await cutTree(Number(v));}
      else if(a==="oplant"){await plantOrchard(Number(w),v);ui.picker=null;}
      else if(a==="oharvest")await harvestOrchard(Number(v));
      else if(a==="ocut"){if(confirm("Tirar essa árvore do pomar?"))await cutOrchard(Number(v));}
      else if(a==="forge"){await forgeStart(Number(w),v);ui.picker=null;}
      else if(a==="miss")ST()?.missGet?.(Number(v));
      else if(a==="matrix")await harvestMatrix();
      else if(a==="aprp")await aprPut();
      else if(a==="aprt")await aprTake(v);
      else if(a==="prfund"){const L=prNext(C.state,v),n=Math.min(Number(w),L?L.c-fundOf(C.state,v):0,money());if(n>0&&(n<=1000||confirm(`Pôr ${rs(n)} na vaquinha de ${WK.PREST[v].n}? O dinheiro não volta.`)))await prFund(v,n);}
      else if(a==="prbuild")await prBuild(v);
      else if(a==="lote"){await lotBuild(Number(w),v);ui.picker=null;}
      else if(a==="loteoff")await lotClear(Number(v));
      else if(a==="mill"){const [i,n]=w.split(":").map(Number);await millStart(i,v,n);ui.picker=null;}
      else if(a==="millget")await millClaim(Number(v));
      else if(a==="dish")window.hhFood?.eat(v);
      else if(a==="fclaim")await forgeClaim(Number(v));
      else if(a==="note")await postMural(ui.note);
      else if(a==="ndel")await delMural(v);
      else if(a==="mail")await openMail();
    }catch(e){toast(e.message||String(e));}
    ui.busy=false;if(inGame()){ST().reflag();ST().$.hud();}else window.hhSitioScene?.refresh();render();
  }
  /* ---------------- o menu: painéis por cima do sítio ao vivo ---------------- */
  const ST=()=>window.hhSitio,ic=(n,s=28,c="")=>{const u=ST()?.icon(n);return `<img class="px ${c}" ${u?`src="${u}"`:""} alt="" width="${s}" height="${s}">`;};
  const item=(slug,s=34)=>`<img class="px" src="${esc(itemSprite(slug))}" alt="" width="${s}" height="${s}" loading="lazy">`;
  const rs=n=>`₽ ${Number(n||0).toLocaleString("pt-BR")}`,pl=(n,a,b)=>`${n} ${n===1?a:b}`,money=()=>Number(T().money||0);
  const timer_=(end,z="pronto")=>`<span class="ch7-t" data-end="${end}">${end>Date.now()?fmt(end-Date.now()):z}</span>`;
  const bar=(a,b)=>`<i class="cm8-bar"><em style="width:${Math.max(2,Math.min(100,Math.round(100*(Date.now()-a)/Math.max(1,b-a))))}%"></em></i>`;
  const when=t=>new Date(t).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
  const btn=(txt,a,v="",{w,cls="",off,ttl}={})=>`<button type="button" class="cm8-btn ${cls}" data-ch="${a}" data-v="${esc(v)}"${w!=null?` data-w="${esc(w)}"`:""}${ttl?` title="${esc(ttl)}"`:""} ${off?"disabled":""}>${txt}</button>`;
  /* nomes antigos de abas continuam funcionando */
  const ALIAS={treino:"trabalho",coleta:"trabalho",diario:"mural",construir:"obras",forja:"apricorn"};
  const PLACES=[["inicio","Início","placa"],["campo","Campo","ic_enxada"],["horta","Horta","pl_pecha4"],["apricorn","Apricorn","tree4"],["casa","Moradores","chale0"],["quartos","Quartos","cama"],["trabalho","Trabalho","vagonete"],["academia","Academia","ic_haltere"],["lab","Lab","h_microscopio"],["cozinha","Cozinha","h_stove"],["creche","Creche","ninho"],["obras","Obras","ic_martelo"],["prestigio","Prestígio","estouro"],["mural","Mural","mural"]];
  const TITLE={campo:"O campo",horta:"Horta da casa",apricorn:"Apricorn e Forja",casa:"Moradores",quartos:"Quartos",trabalho:"Trabalho dos moradores",academia:"Academia",lab:"Laboratório",cozinha:"Cozinha",creche:"Creche",obras:"Obras e reformas",prestigio:"Prestígio",mural:"Mural"};
  const farm=()=>{try{return ST()?.info?.()||null;}catch(e){console.error(e);return null;}};
  function readyCount(s){
    const now=Date.now(),f=farm();return {
      campo:f?.ripe||0,horta:s.plots.filter(p=>p&&now>=p.end).length+s.orchard.filter(t=>t&&now>=t.next).length,
      apricorn:treesOf(s).filter(t=>t&&now>=t.next).length+benches(s).filter(f=>f&&f.by===me()&&now>=f.end).length,
      trabalho:s.residents.filter(r=>mine(r)&&r.job&&now>=r.job.end).length,creche:pens(s).filter(d=>eggOk(s,d)).length+prReady(s,1),
      inicio:s.mail[myKey()]!==BRT().day?1:0,cozinha:cooks(s).filter(c=>c&&now>=c.end&&(c.by===me()||c.rec==="banquete")).length+(s.meal?.day===BRT().day&&!s.meal.ate?.[myKey()]?1:0),obras:f?f.obras.filter(o=>!o.done&&o.can).length:0,prestigio:prReady(s,0)+(s.mill||[]).filter(f=>f&&now>=f.end).length};
  }
  const face=r=>`<span class="cm8-face" style="--t:${TYPE_COLOR[r.types?.[0]]||"#999"}">${r.img?`<img src="${esc(r.img)}" alt="" loading="lazy">`:`<i>${esc(r.name[0]||"?")}</i>`}</span>`;
  const row=(art,title,sub,act="",cls="")=>`<article class="cm8-row ${cls}">${art}<div><b>${title}</b>${sub?`<small>${sub}</small>`:""}</div>${act?`<span class="cm8-acts">${act}</span>`:""}</article>`;
  const sec=(t,h,x="")=>`<section class="cm8-sec">${t?`<h4>${t}${x}</h4>`:""}${h}</section>`;
  function resRow(r,act){return row(face(r),esc(r.name),`Nv. ${Number(r.level||1)} · de ${esc(r.ownerName)}${r.trab?` · ${(WK.POSTS[r.trab.k]||WK.SERV[r.trab.k])?.n||""}`:""}${busy(r)?` · ${r.job.kind==="train"?"treinando":"coletando"}, ${timer_(r.job.end,"já voltou")}`:""}`,act,mine(r)?"mine":"");}
  const pickGrid=(list,act,w,empty)=>list.length?`<div class="cm8-pick"><input type="search" data-filter placeholder="Procurar" aria-label="Procurar Pokémon"><div>${list.map(p=>`<button type="button" data-ch="${act}" data-v="${esc(p.id)}" ${w!=null?`data-w="${esc(w)}"`:""} data-n="${esc(fold(p.name))}">${p.img?`<img src="${esc(p.img)}" alt="" loading="lazy">`:""}<b>${esc(p.name)}</b><small>${esc(p.sub)}</small></button>`).join("")}</div></div>`:`<p>${empty}</p>`;

  /* ---- início ---- */
  function orderCard(f){const o=f?.order;if(!o)return "";const have=o.slug?ownQ(o.slug):(f.store.find(q=>q.k===o.mat)?.q||0),art=(o.slug?item(o.slug,36):ic("ic_"+o.mat,36));
    return sec("Pedido de hoje",o.done?`<p>Entregue por ${esc(o.by||"alguém")}. Amanhã tem outro.</p>`:`<div class="cm8-order">${art}<div><b>${o.n} × ${esc(o.slug?itemName(o.slug):o.mn[o.mat])}</b><small>${o.slug?"Você tem":"O celeiro tem"} ${have}</small></div><i>→</i>${item(o.pr[0],36)}<div><b>${esc(itemName(o.pr[0]))} ×${o.pr[1]}</b></div>${btn("Entregar","order","",{cls:"gold",off:have<o.n})}</div>`);}
  function mailCard(s){const done=s.mail[myKey()]===BRT().day,g=ui.mailGift&&Date.now()-ui.mailGift.at<6e4?ui.mailGift:null;
    if(g)return row(item(g.slug,40),`${esc(itemName(g.slug))} ×${g.n}`,`${g.more?`${esc(g.more)} também. `:""}${g.money?`e ${rs(g.money)}. `:""}Já está na sua Bolsa.`,"","good");
    return done?"":row(ic("correio",40),"Tem carta no correio","Um presente por dia para cada treinador",btn("Abrir","mail","",{cls:"gold"}),"hot");}
  function overview(s){
    const rc=readyCount(s),f=farm(),t=BRT(),L=[],add=(k,i,b,sm)=>L.push(`<button type="button" class="cm8-todo" data-ch="tab" data-v="${k}">${ic(i,34)}<span><b>${b}</b>${sm?`<small>${sm}</small>`:""}</span><i>›</i></button>`);
    if(rc.campo)add("campo","pl_oran4",`${pl(rc.campo,"planta pronta","plantas prontas")} no campo`);
    if(rc.horta)add("horta","pl_pecha4",`${pl(rc.horta,"colheita","colheitas")} na horta`);
    if(f?.dry)add("campo","ic_regador",`${pl(f.dry,"planta seca","plantas secas")}`,"Precisa regar");
    if(rc.apricorn)add("apricorn","tree4","Apricorn ou Pokébola para pegar");
    if(rc.trabalho)add("trabalho","vagonete",`${pl(rc.trabalho,"morador voltou","moradores voltaram")}`);
    if(rc.cozinha)add("cozinha","h_stove","Tem comida pronta na cozinha");
    if(pens(s).some(d=>eggOk(s,d)))add("creche","ic_ovo","Tem um ovo na creche");
    if(rc.obras)add("obras","ic_martelo",`${pl(rc.obras,"obra","obras")} com material pronto`);
    const free=s.plots.filter(p=>!p).length;if(free&&L.length<5)add("horta","canteiro0",`${pl(free,"canteiro vazio","canteiros vazios")}`);
    const hi=t.hf<5?"Boa madrugada":t.hf<12?"Bom dia":t.hf<18?"Boa tarde":"Boa noite";
    return `<div class="cm8-hi"><h3>${hi}, ${esc(gmMode()?"Mestre":myName().split(" ")[0])}!</h3>${window.hhTempo?`<p>⏱ Você já passou ${window.hhTempo.fmt("ch")} aqui no Chalé${window.hhTempo.get().hch>=60?` (${window.hhTempo.fmt("hch")} hoje)`:""}.</p>`:""}</div>
      ${payCard()}${mailCard(s)}${L.length?sec("Para fazer",`<div class="cm8-list">${L.slice(0,6).join("")}</div>`):`<p>Tudo em ordem no sítio.</p>`}
      ${orderCard(f)}${missCard()}${clockCard(s)}
      ${sec("Últimas notícias",`<ol class="cm8-log">${s.log.slice(0,4).map(l=>`<li>${esc(l.text)}<time>${when(l.at)}</time></li>`).join("")||"<li>Nada aconteceu ainda.</li>"}</ol>`)}`;
  }
  /* tudo o que está em andamento, do que chega antes para o que chega depois. h = desenho já em HTML */
  function clocks(s=C.state){
    if(!s)return [];const L=[],now=Date.now(),add=(h,t,sub,at,tab,from)=>{if(at>0)L.push({h,t,sub,at,tab,from:from||0,ok:at<=now});},per=(M,k,h,t,sub,at,tab)=>{const q=M[k];if(!q)M[k]={h,t,sub,at,tab,n:1};else{q.n++;q.at=Math.min(q.at,at);}},G={};
    for(const r of s.residents){const q=WK.next(r);if(q&&q.s)add(face(r),`${r.name}: ${nextName(q)}`,WK.POSTS[r.trab.k].n,q.at,"trabalho",q.from);if(r.job)add(face(r),`${r.name} volta ${r.job.kind==="train"?"do treino":"da coleta"}`,`de ${r.ownerName}`,r.job.end,"trabalho",r.job.start);}
    cooks(s).forEach(c=>{const q=c&&recOf(c.rec);if(q)add(q.ic?ic(q.ic,36):q.mill?ic("ic_"+q.id,36):item(q.out[0],36),recName(q),`Fogão, por ${c.byName||"alguém"}`,c.end,"cozinha",c.start);});
    (s.mill||[]).forEach(f=>{const q=f&&WK.MILL.find(x=>x.id===f.rec);if(q)add(ic("ic_"+q.out[0],36),`${WK.PN[q.out[0]]} ×${q.out[1]*f.n}`,`Moinho, por ${f.byName||"alguém"}`,f.end,"prestigio",f.start);});
    benches(s).forEach(f=>{if(f)add(item(f.out[0],36),`${itemName(f.out[0])} ×${f.out[1]}`,`Forja, por ${f.byName||"alguém"}`,f.end,"apricorn",f.start);});
    pens(s).forEach(d=>{if(d.ok&&d.start)add(ic("ic_ovo",36),"Ovo da Creche",[d.a,d.b].map(k=>res(s,k)?.name).filter(Boolean).join(" e "),eggAt(s,d),"creche",d.start);});
    treesOf(s).forEach(t=>{const a=t&&APRS.find(x=>x.k===t.c);if(a)per(G,"t"+t.c,item(aprSlug(a.k),36),`Apricorn ${a.n}`,"Árvore de Apricorn",t.next,"apricorn");});
    s.orchard.forEach(t=>{if(t)per(G,"o"+t.slug,item(t.slug,36),itemName(t.slug),"Pomar",t.next,"horta");});
    s.plots.forEach(p=>{if(p)per(G,"p"+p.slug,ic(`pl_${plName(p.slug)}4`,36),cropName(p.slug,s),"Horta da casa",p.end,"horta");});
    for(const q of farm()?.grow||[])add(ic(`pl_${plName(q.c)}4`,36),`${cropName(q.c,s)}${q.n>1?` ×${q.n}`:""}`,`Campo${q.more?`, e mais ${q.more} depois`:""}`,q.at,"campo");
    for(const q of Object.values(G))add(q.h,`${q.t}${q.n>1?` ×${q.n}`:""}`,q.sub,q.at,q.tab);
    for(const q of AC.clocks(s))add(q.h,q.t,q.sub,q.at,"academia",q.from);
    for(const q of LB.clocks(s))add(q.h,q.t,q.sub,q.at,"lab",q.from);
    const mid=(dayNo()+1)*864e5+3*H;if(s.mail[myKey()]===BRT().day)add(ic("correio",36),"Carta do correio","Uma por dia",mid,"inicio");
    return L.sort((a,b)=>a.at-b.at);
  }
  const clockRow=q=>`<button type="button" class="cm8-todo clk${q.ok?" ok":""}" data-ch="tab" data-v="${q.tab}">${q.h}<span><b>${esc(q.t)}</b><small>${esc(q.sub)}</small>${q.from&&!q.ok?bar(q.from,q.at):""}</span>${timer_(q.at)}</button>`;
  function clockCard(s){const L=clocks(s).filter(q=>!q.ok);if(!L.length)return "";return sec("Próximas entregas",`<div class="cm8-list">${(ui.allClk?L:L.slice(0,6)).map(clockRow).join("")}</div>${L.length>6?btn(ui.allClk?"Mostrar menos":`Ver todas (${L.length})`,"allclk","",{cls:"mini"}):""}`);}
  function missCard(){const L=ST()?.missions?.();if(!L)return "";return sec("Missões de hoje",`<div class="cm8-list">${L.map((q,i)=>row(ic(q.ic,38),esc(q.t),`${Math.min(q.n,q.have)}/${q.n} · ${rs(q.money)}`,q.done?"<em>✓</em>":btn("Receber","miss",i,{cls:"gold",off:q.have<q.n}),q.done?"good":"")).join("")}</div>`);}
  /* ---- campo ---- */
  function fieldTab(s){
    const f=farm();if(!f)return "<p>O sítio ainda está carregando.</p>";
    const tile=(i,n,l,c="")=>`<div class="cm8-tile ${c}">${ic(i,38)}<b>${n}</b><small>${l}</small></div>`;
    return `<div class="cm8-tiles">${tile("pl_oran2",`${f.n}/${f.cap}`,"plantadas")}${tile("pl_cheri4",f.ripe,"para colher",f.ripe?"good":"")}${tile("ic_regador",f.dry,"secas",f.dry?"warn":"")}${tile("mato0",`${Math.round(f.clean*100)}%`,"do terreno limpo")}</div>
      ${sec("Celeiro",`<div class="cm8-tiles">${f.store.map(q=>tile("ic_"+q.k,q.q,q.n)).join("")}</div>`)}
      <p>Plantar, regar, cortar e construir é no sítio, andando.</p>${btn(`${ic("ic_enxada",24)} Ir para o campo`,"play","",{cls:"gold big"})}`;
  }
  /* ---- horta ---- */
  const seedBtn=(c,i,a,cost,h)=>`<button type="button" data-ch="${a}" data-v="${esc(c.slug)}" data-w="${i}" ${money()<cost?"disabled":""}>${c.icon?`<i class="emo">${esc(c.icon)}</i>`:item(c.slug,32)}<b>${esc(c.name.replace(/ Berry$/,""))}</b><small>${rs(cost)}${h?` · ${h}h`:""}</small></button>`;
  const seeds=(i,a,k=1,custom=1)=>`<div class="cm8-seeds">${CROPS.map(c=>seedBtn({slug:c.slug,name:itemName(c.slug)},i,a,c.cost*k,k===1?c.h:0)).join("")}${custom?C.state.customCrops.map(c=>seedBtn({slug:"c:"+c.id,name:c.name,icon:c.icon||"🌱"},i,a,c.cost,c.h)).join(""):""}</div>`;
  const plName=slug=>{const n=String(slug).replace("-berry","");return window.hhWorldAtlas?.["pl_"+n+"0"]?n:"outra";};
  function gardenTab(s){
    const now=Date.now(),beds=s.plots.map((p,i)=>{
      if(!p)return ui.picker===`p${i}`?`<div class="cm8-bed open"><header><b>O que plantar?</b>${btn("✕","picker",`p${i}`,{cls:"mini",ttl:"Fechar"})}</header>${seeds(i,"plant")}</div>`:`<button type="button" class="cm8-bed empty" data-ch="picker" data-v="p${i}">${ic("canteiro0",56)}<b>Plantar</b></button>`;
      const r=now>=p.end,q=(now-p.start)/Math.max(1,p.end-p.start),st=r?4:q>=.62?3:q>=.3?2:q>=.08?1:0,wet=now-Number(p.wt||0)<4*H;
      return `<div class="cm8-bed${r?" ready":""}">${ic(`pl_${plName(p.slug)}${st}`,56)}<b>${esc(cropName(p.slug,s))}</b>${r?btn("Colher","harvest",i,{cls:"gold"}):`${bar(p.start,p.end)}<small>${timer_(p.end)}</small>${btn(wet?"Regada":"Regar","waterp",i,{cls:"mini",off:wet})}`}</div>`;}).join("");
    const orch=s.orchard.length?sec("Pomar",`<div class="cm8-beds">${s.orchard.map((t,i)=>{if(!t)return ui.picker===`o${i}`?`<div class="cm8-bed open"><header><b>Qual árvore?</b>${btn("✕","picker",`o${i}`,{cls:"mini",ttl:"Fechar"})}</header>${seeds(i,"oplant",5,0)}</div>`:`<button type="button" class="cm8-bed empty" data-ch="picker" data-v="o${i}">${ic("muda0",56)}<b>Plantar árvore</b></button>`;
      const r=now>=t.next;return `<div class="cm8-bed${r?" ready":""}">${r?item(t.slug,48):ic("tree0",56)}<b>${esc(itemName(t.slug))}</b>${r?btn("Colher","oharvest",i,{cls:"gold"}):`<small>${timer_(t.next)}</small>`}${btn("Tirar","ocut",i,{cls:"mini"})}</div>`;}).join("")}</div>`)
      :s.build.farm<2?row(ic("tree4",44),"Pomar de berries","Vem com a Horta no nível 3",btn("Ver obras","tab","obras")):"";
    return `${helperOn(s)?`<p class="good">Um morador está ajudando: tudo na horta cresce 25% mais rápido.</p>`:""}<div class="cm8-beds">${beds}</div>${orch}${seedBook(s)}`;
  }
  function seedBook(s){
    const d=ui.draft,i=d.icon||"🌱",col=d.color||"#7ac74c",gm_=mesa()?.isGm?.();
    return sec("Plantas inventadas pela mesa",`${ui.cform?`<div class="cm8-form"><div class="cm8-prev" style="--cc:${esc(col)}"><i class="emo">${esc(i)}</i><b>${esc(d.name||"Nova planta")}</b></div>
        <label class="w2">Nome<input data-draft="name" maxlength="28" value="${esc(d.name||"")}" placeholder="Morango Gigante"></label>
        <label>Ícone<input data-draft="icon" maxlength="4" value="${esc(d.icon||"")}" placeholder="🌱"></label><label>Cor<input type="color" data-draft="color" value="${esc(col)}"></label>
        <div class="cm8-emos w2">${ICONS_OK.map(e=>`<button type="button" class="${i===e?"on":""}" data-ch="cicon" data-v="${e}">${e}</button>`).join("")}</div>
        <label>Horas para crescer<input type="number" min="1" max="48" data-draft="h" value="${esc(d.h||"3")}"></label><label>Preço da semente<input type="number" min="0" max="9999" data-draft="cost" value="${esc(d.cost||"30")}"></label>
        <label>Rende de<input type="number" min="1" max="9" data-draft="y0" value="${esc(d.y0||"1")}"></label><label>até<input type="number" min="1" max="9" data-draft="y1" value="${esc(d.y1||"3")}"></label>
        <label class="w2">Descrição do item<input data-draft="desc" maxlength="140" value="${esc(d.desc||"")}"></label>${btn("Guardar planta","ccreate","",{cls:"gold w2"})}</div>`:""}
      <div class="cm8-list">${s.customCrops.map(c=>row(`<i class="emo big" style="--cc:${esc(c.color)}">${esc(c.icon)}</i>`,esc(c.name),`${c.h}h · rende ${c.y0}${c.y1!==c.y0?` a ${c.y1}`:""} · ${rs(c.cost)} · de ${esc(c.byName)}${c.desc?`<br>${esc(c.desc)}`:""}`,c.by===me()||gm_?btn("Apagar","cdel",c.id,{cls:"mini"}):"")).join("")}</div>`,btn(ui.cform?"Fechar":"Criar planta","cform","",{cls:"mini"}));
  }
  function paintDraft(){const p=root?.querySelector(".cm8-prev");if(!p)return;const d=ui.draft;p.style.setProperty("--cc",d.color||"#7ac74c");p.querySelector(".emo").textContent=d.icon||"🌱";p.querySelector("b").textContent=d.name||"Nova planta";}
  /* ---- apricorn e forja ---- */
  function gate(key,icon,txt){const B=BUILDS[key],L=B.levels[1],need=B.need&&(C.state.build[B.need[0]]||0)<B.need[1];
    return `<div class="cm8-gate">${ic(icon,96)}<div><h3>${esc(L.label)}</h3><p>${txt}</p>${need?`<p class="warn">Primeiro construa: ${esc(BUILDS[B.need[0]].levels[B.need[1]].label)}.</p>`:""}${btn(`Construir · ${rs(L.cost)}`,"build",key,{cls:"gold big",off:need||money()<L.cost})}</div></div>`;}
  function apricornTab(s){
    const now=Date.now();
    const trees=!s.build.apricorn?gate("apricorn","tree4","Dá frutos que a Forja transforma em Pokébolas especiais."):`${pr(s,"matriz")?`<p class="good">Todas moram na Matrix, no Bosque Encantado.</p>${btn("Colher tudo","matrix","",{cls:"gold big",off:!treesOf(s).some(t=>t&&now>=t.next)})}`:""}<div class="cm8-beds">${treesOf(s).map((t,i)=>{
      if(!t)return ui.picker===`t${i}`?`<div class="cm8-bed open"><header><b>Qual cor? · ${rs(TREE_COST)}</b>${btn("✕","picker",`t${i}`,{cls:"mini",ttl:"Fechar"})}</header><div class="cm8-seeds">${APRS.map(a=>`<button type="button" data-ch="tplant" data-v="${a.k}" data-w="${i}">${item(aprSlug(a.k),32)}<b>${a.n}</b></button>`).join("")}</div></div>`:`<button type="button" class="cm8-bed empty" data-ch="picker" data-v="t${i}">${ic("muda0",56)}<b>Plantar muda</b></button>`;
      const a=APRS.find(x=>x.k===t.c)||APRS[0],r=now>=t.next;return `<div class="cm8-bed${r?" ready":""}">${r?item(aprSlug(a.k),48):ic(t.harvests?"tree0":"muda1",56)}<b>Apricorn ${esc(a.n)}</b>${r?btn("Colher","tharvest",i,{cls:"gold"}):`${bar(t.harvests?t.next-treeH(s)*H:t.start,t.next)}<small>${timer_(t.next)}</small>`}${btn("Tirar","tcut",i,{cls:"mini"})}</div>`;}).join("")}</div>`;
    const stock=`<div class="cm8-pantry">${APRS.map(a=>`<div class="${aprQ(a.k)?"":"zero"}">${item(aprSlug(a.k),34)}<b>${aprStore(a.k)}</b><small>com você: ${ownQ(aprSlug(a.k))}</small><span>${btn("Pegar","aprt",a.k,{cls:"mini",off:!aprStore(a.k)})}</span></div>`).join("")}</div>${btn("Guardar todos os meus","aprp","",{cls:"gold",off:!APRS.some(a=>ownQ(aprSlug(a.k)))})}`;
    const rec=(r,i)=>{const need=r.any?{q:r.any}:r.need,lock=s.build.forge<r.lvl,can=!lock&&!!recipeNeed(r);
      return `<button type="button" class="cm8-rec" data-ch="forge" data-v="${r.id}" data-w="${i}" ${can?"":"disabled"}>${item(r.out[0],38)}<span><b>${esc(itemName(r.out[0]))}${r.out[1]>1?` ×${r.out[1]}`:""}</b><small>${lock?"Precisa da Forja reforçada":`${r.h}h`}</small></span><em>${Object.entries(need).map(([k,n])=>k==="q"?`${n} de qualquer cor`:`${item(aprSlug(k),24)}${aprQ(k)}/${n}`).join(" ")}</em></button>`;};
    const forge=!s.build.forge?gate("forge","forja","Apricorn vira Level, Moon, Lure, Friend, Love, Fast e Heavy Ball."):benches(s).map((f,i)=>f?row(item(f.out[0],44),`${esc(itemName(f.out[0]))} ×${f.out[1]}`,now>=f.end?(f.by===me()?"Pronta!":`Pronta. Esperando ${esc(f.byName)}.`):`${esc(f.byName)} está forjando · ${timer_(f.end)}`,now>=f.end&&f.by===me()?btn("Pegar","fclaim",i,{cls:"gold"}):"",now>=f.end?"good":""):ui.picker===`f${i}`?`<div class="cm8-recs">${RECIPES.map(r=>rec(r,i)).join("")}</div>`:row(ic("bigorna",44),`Bancada ${i+1}`,"Livre",btn("Forjar","picker",`f${i}`,{cls:"gold"}))).join("");
    return `${sec("Árvores",trees)}${s.build.apricorn?sec("Cesto de Apricorns",stock):""}<div id="cm8Forja">${sec("Forja",`<div class="cm8-list">${forge}</div>`)}</div>`;
  }
  /* ---- moradores, tarefas, creche ---- */
  function homeTab(s){
    const lv={beds:bedsOf(s)},pc=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")!=="team"&&!s.residents.some(r=>r.key===`${me()}:${p.id}`)),full=s.residents.length>=lv.beds;
    return `<p><b>${s.residents.length} de ${lv.beds}</b> camas ocupadas. Morar aqui dá +1 de Felicidade a cada 2 horas.</p>
      <div class="cm8-list">${s.residents.map(r=>resRow(r,mine(r)?btn("Levar de volta","out",r.key,{cls:"mini",off:busy(r)}):"")).join("")}</div>
      ${full?row(ic("cama",44),"Casa cheia",s.level<LEVELS.length-1?"Uma reforma traz mais camas":"",s.level<LEVELS.length-1?btn("Ver obras","tab","obras"):""):ui.picker==="in"?sec("Quem vai morar no chalé?",pickGrid(pc.map(p=>({id:p.id,name:p.name,img:pImg(p),sub:`Nv. ${Number(p.level||1)}`})),"in",null,"Só Pokémon que estão no PC, fora da Equipe, podem morar aqui."),btn("Fechar","picker","in",{cls:"mini"})):btn("Trazer um Pokémon do PC","picker","in",{cls:"gold big"})}`;
  }
  /* ---- postos e serviços ---- */
  const stName=k=>WK.PN[k]||({madeira:"Madeira",pedra:"Pedra",fibra:"Fibra",pinha:"Pinha"})[k]||(k[0]==="f"?itemName(k.slice(1)+"-berry"):k),stArt=(k,z=30)=>k[0]==="f"&&WK.FR.includes(k.slice(1))?item(k.slice(1)+"-berry",z):ic("ic_"+k,z);
  function payCard(){const q=ui.pay;if(!q||Date.now()-q.at>12e4)return "";return sec("Acabou de chegar",`<div class="cm8-list">${q.L.map(g=>`<article class="cm8-row good">${ic(WK.POSTS[g.k]?.ic||"balde",40)}<div><b>${esc(g.name)}${WK.POSTS[g.k]?` · ${WK.POSTS[g.k].n}`:""}</b><small>${Object.keys(g.store).length?"Na Despensa e no celeiro":""}${Object.keys(g.store).length&&Object.keys(g.items).length?" e ":""}${Object.keys(g.items).length?"na sua Bolsa":""}</small><span class="cm8-pay">${Object.entries(g.store).map(([k,n])=>`<i title="${esc(stName(k))}">${stArt(k,26)}${n}</i>`).join("")}${Object.entries(g.items).map(([k,n])=>`<i class="up" title="${esc(itemName(k))}">${item(k,26)}${n}</i>`).join("")}</span></div></article>`).join("")}</div>`);}
  const FARM_AB={"Harvest Overseer":"produz mais e pode achar itens incomuns e raros (Felicidade 70+)","Banana Lands":"dobra todas as frutas do chalé (Felicidade acima de 80)","Harvest Guardian":"ninguém rouba as frutas e tudo cresce 15% mais rápido","Pickup":"20% de chance de um achado raro na coleta","Honey Gather":"+1 Mel por dia no Apiário"};
  const abTags=r=>(r.ab||[]).map(a=>{const off=(a==="Harvest Overseer"&&WK.happy(r)<70)||(a==="Banana Lands"&&WK.happy(r)<=80);return `<em class="${off?"off":""}" title="${esc(FARM_AB[a]||"")}">${esc(a)}${off?` · ♥ ${WK.happy(r)}`:""}</em>`;}).join("");
  /* o que vem agora, quanto falta e a barra */
  const nextArt=(q,z=28)=>q.o==="items"?item(q.s,z):q.s?stArt(q.s,z):"",nextName=q=>q.o==="items"?`${itemName(q.s)}, para a Bolsa`:`${stName(q.s).replace(/ Berry$/,"")}${q.n>1?` ×${q.n}`:""}`;
  function nextLine(r){const q=WK.next(r);if(!q||!q.s)return "";return `<div class="cm8-next">${nextArt(q)}<span><b>${esc(nextName(q))}</b>${bar(q.from,q.at)}</span>${timer_(q.at,"chegando")}</div>`;}
  function seedPick(s){const st=ST()?.store||{},L=[["","A que mais sobra"],...seedKeys(s).map(k=>[k,stName(k).replace(/ Berry$/,"")])],cur=s.sem||"";
    return `<div class="cm8-sem"><b>Semear</b><div>${L.map(([k,n])=>`<button type="button" data-ch="wseed" data-v="${k}" aria-pressed="${cur===k}" title="${esc(n)}">${k?`${stArt(k,26)}<small>${Number(st[k]||0)}</small>`:"<small>Automático</small>"}</button>`).join("")}</div>${cur&&!Number(st[cur]||0)?`<small class="warn">Sem ${esc(stName(cur).replace(/ Berry$/,""))} na Despensa: por enquanto repete o que já estava plantado.</small>`:""}</div>`;}
  function worksite(s,free){
    const slot=(k,P)=>{const L=s.residents.filter(r=>r.trab?.k===k),n=slotsOf(s,k),open=ui.picker===`w${k}`,can=free.filter(r=>WK.canDo(r,k)),nat=r=>WK.native(r,k);
      return `<article class="cm8-post${L.length?" on":""}"><header>${ic(P.ic,44)}<div><b>${P.n}</b><small>${esc(P.d||`Dá ${P.give}`)}</small></div>${L.length<n?btn(open?"Fechar":"Escolher","picker",`w${k}`,{cls:open?"mini":"gold mini"}):""}</header>
        ${L.map(r=>`<div class="who">${face(r)}<span><b>${esc(r.name)}</b><small>${WK.POSTS[k]?`${r.trab.p?.length||WK.base(r)} entregas por dia${nat(r)?" · da espécie":""}`:`de ${esc(r.ownerName)}`}</small>${abTags(r)?`<span class="abs">${abTags(r)}</span>`:""}</span>${mine(r)?btn("Folga","workoff",r.key,{cls:"mini"}):""}${nextLine(r)}</div>`).join("")}${k==="plantar"&&L.length?seedPick(s):""}
        ${open?can.length?`<div class="pickers">${can.sort((a,b)=>(nat(b)?1:0)-(nat(a)?1:0)).map(r=>`<button type="button" data-ch="work" data-v="${esc(r.key)}" data-w="${k}">${face(r)}<span><b>${esc(r.name)}</b><small>${nat(r)?"Produto da espécie":`Nv. ${Number(r.level||1)}`}</small></span></button>`).join("")}</div>`:`<p>${P.types?`Precisa de um morador livre do tipo ${P.types.join(", ")}.`:"Nenhum morador livre."}</p>`:""}</article>`;};
    const help=s.residents.filter(r=>["Banana Lands","Harvest Guardian"].some(a=>WK.has(r,a)));
    return `${help.length?sec("Ajudam só de morar aqui",`<div class="cm8-list">${help.map(r=>`<article class="cm8-row">${face(r)}<div><b>${esc(r.name)}</b>${(r.ab||[]).filter(a=>/Banana|Guardian/.test(a)).map(a=>`<small><b>${esc(a)}</b>: ${esc(FARM_AB[a])}${a==="Banana Lands"&&WK.happy(r)<=80?` (agora ♥ ${WK.happy(r)})`:""}</small>`).join("")}</div></article>`).join("")}</div>`):""}
      ${sec("Postos",`<div class="cm8-posts">${Object.entries(WK.POSTS).map(([k,P])=>slot(k,P)).join("")}</div><p>Cada um entrega ao longo do dia, no ritmo do nível dele. Com o chalé fechado, junta até 7 dias.</p>`)}
      ${sec("Serviços do sítio",`<div class="cm8-posts">${Object.entries(WK.SERV).map(([k,P])=>slot(k,P)).join("")}</div>`)}`;
  }
  /* ---- cozinha ---- */
  /* pratos que você carrega, e as receitas do Moinho */
  function dishBag(){const F=window.hhFood;if(!F)return "";const L=F.list(),A=F.active();if(!L.length&&!A.length)return "";return sec("Seus pratos",`${A.length?`<p class="good">Agora: ${A.map(a=>`${esc(F.FX[a.k].n)} (${fmt(a.end-Date.now())})`).join(", ")}</p>`:""}<div class="cm8-list">${L.map(({q,n})=>row(ic("ic_"+q.id,44),`${esc(q.n)} ×${n}`,esc(F.text(q)),btn("Comer","dish",q.id,{cls:"gold"}))).join("")}</div>`);}
  function dishRecs(s,i,st,need){const lv=pr(s,"moinho"),F=window.hhFood;if(!F)return "";return WK.DISHES.map(q=>`<div class="cm8-duo"><button type="button" class="cm8-rec" data-ch="cookh" data-v="${q.id}" data-w="${i}" ${lv>=q.mill&&WK.cost(q.c,st)?"":"disabled"}>${ic("ic_"+q.id,44)}<span><b>${esc(q.n)}${est_(q)}</b><small>${lv<q.mill?`Precisa do Moinho no nível ${q.mill}`:`${esc(F.text(q))} · ${fmt(q.h*H*fire(s))}`}</small></span><em class="mats">${need(q.c)}</em></button>${fogo_(q,i,lv>=q.mill&&WK.cost(q.c,st))}</div>`).join("");}
  const est_=q=>{const n=window.hhCozinha?.best(q.id,0)||0;return n?`<i class="est" title="Seu melhor: ${n} de 3 estrelas">${"★".repeat(n)}${"☆".repeat(3-n)}</i>`:"";},fogo_=(q,i,ok)=>btn("Deixar no fogo","cook",q.id,{w:i,off:!ok});
  function kitchenTab(s){
    const now=Date.now(),st=ST()?.store||{},day=BRT().day,m=s.meal?.day===day?s.meal:null,nice=q=>q.ic?ic(q.ic,44):q.mill?ic("ic_"+q.id,44):item(q.out[0],44);
    const need=c=>Object.entries(c).map(([k,n])=>{const h=k==="f"?WK.fruits(st).reduce((a,q)=>a+q[1],0):Number(st[k]||0);return `<i class="${h>=n?"ok":""}" title="${esc(WK.PN[k])}">${ic("ic_"+(k==="f"?"fruta":k),24)}${Math.min(h,n)}/${n}</i>`;}).join("");
    const keys=[...WK.PANTRY,...WK.PANTRY2.filter(k=>st[k]||pr(s,"moinho")),...WK.FR.map(WK.fk)];
    return `${m?row(ic("h_dining",48),`Banquete de ${esc(m.by)}`,m.ate?.[myKey()]?"Você já comeu hoje.":`Felicidade +${m.q?7:5} para todo o seu time`,m.ate?.[myKey()]?"":btn("Comer","eat","",{cls:"gold"}),"good"):""}
      ${dishBag()}${sec("Fogão",`<p>Toque na receita para cozinhar à mão. Quanto mais estrelas, mais cedo fica pronto. Com três, sai na hora e rende mais.</p>`+cooks(s).map((c,i)=>{const q=c&&recOf(c.rec);if(c&&q){const ok=now>=c.end,my=q.meal||c.by===me();return row(nice(q),`${esc(recName(q))}${q.out&&q.out[1]>1?` ×${q.out[1]}`:""}`,ok?(my?"Pronto!":`Pronto. Esperando ${esc(c.byName)}.`):`${esc(c.byName)} está cozinhando · ${timer_(c.end)}`,ok&&my?btn(q.meal?"Servir":q.happy&&!q.mill?"Comer":"Pegar","cookget",i,{cls:"gold"}):!ok&&c.by===me()&&!c.q&&window.hhCozinha?btn("Fazer à mão","cookgo",i,{cls:"gold"}):"",ok?"good":"");}
        return ui.picker===`c${i}`?`<div class="cm8-recs">${WK.RECIPES.map(q=>`<div class="cm8-duo"><button type="button" class="cm8-rec" data-ch="cookh" data-v="${q.id}" data-w="${i}" ${WK.cost(q.c,st)?"":"disabled"}>${nice(q)}<span><b>${esc(recName(q))}${q.out&&q.out[1]>1?` ×${q.out[1]}`:""}${est_(q)}</b><small>${q.meal?"Felicidade +5 para o time de cada um":q.happy?`Felicidade +${q.happy} para o seu time`:""}${q.meal||q.happy?" · ":""}${fmt(q.h*H*fire(s))}</small></span><em class="mats">${need(q.c)}</em></button>${fogo_(q,i,WK.cost(q.c,st))}</div>`).join("")}${dishRecs(s,i,st,need)}</div>`:row(ic("h_stove",44),`Boca ${i+1}`,"Livre",btn("Cozinhar","picker",`c${i}`,{cls:"gold"}));}).join("")+(helper(s)?`<p class="good">${esc(s.residents.find(r=>r.trab?.k==="cozinha").name)} cuida do fogo: 30% mais rápido.</p>`:""))}
      ${sec("Despensa",`<div class="cm8-pantry">${keys.map(k=>{const n=Number(st[k]||0),it=pantryItem(k),o=it?ownQ(it):0;return `<div class="${n?"":"zero"}">${stArt(k,34)}<b>${n}</b><small>${esc(stName(k).replace(/ Berry$/,""))}</small>${it?`<span>${btn("Pegar","ptake",k,{w:1,cls:"mini",off:!n})}${btn(`Guardar${o?` (${o})`:""}`,"pput",k,{w:o||1,cls:"mini",off:!o})}</span>`:""}</div>`;}).join("")}</div>`)}`;
  }
  function jobsTab(s){
    const now=Date.now(),out=s.residents.filter(r=>r.job),free=s.residents.filter(r=>mine(r)&&!busy(r)&&!r.trab&&!inPen(s,r.key));
    const o=(r,k,L)=>L.map(q=>btn(`${q[0]}h`,"job",r.key,{w:`${k}:${q[0]}`,cls:"mini",ttl:k==="train"?`+${q[1]} PPg${q[2]?` e +${q[2]} Felicidade`:""}`:pl(q[1],"item","itens")})).join("");
    return `${payCard()}${worksite(s,free)}${out.length?sec("Fora agora",`<div class="cm8-list">${out.map(r=>resRow(r,mine(r)&&now>=r.job.end?btn("Receber","claim",r.key,{cls:"gold"}):"")).join("")}</div>`):""}
      ${sec("Treinar e coletar",free.length?`<div class="cm8-list">${free.map(r=>`<article class="cm8-row jobs">${face(r)}<div><b>${esc(r.name)}</b><small>Nv. ${Number(r.level||1)}</small></div><span class="cm8-job"><i>Treinar</i>${o(r,"train",TRAIN_OPTS)}</span><span class="cm8-job"><i>Coletar</i>${o(r,"forage",FORAGE_OPTS)}</span></article>`).join("")}</div>`:row(ic("chale0",44),"Ninguém livre","Traga um Pokémon do PC para morar aqui",btn("Moradores","tab","casa")))}
      <p>Treinar: 3h dá +1 PPg, 8h dá +2 PPg e +3 de Felicidade. Coletar: 1 item em 2h, 2 em 4h, 4 em 8h, do tipo do Pokémon.</p>`;
  }
  function eggTab(s){
    const eggs=(T().eggs||[]).length,P=pens(s),pk=/^d[abcd]$/.test(ui.picker||"")?ui.picker[1]:"";
    const pen=(d,n)=>{const A=res(s,d.a),B=res(s,d.b),ready=eggOk(s,d),k=n?["c","d"]:["a","b"];
      const slot=(q,r)=>`<div class="cm8-slot">${r?`${face(r)}<b>${esc(r.name)}</b><small>de ${esc(r.ownerName)}</small>`:`${ic("ninhocr",56)}<b>Vago</b>`}<span>${btn(r?"Trocar":"Escolher","picker",`d${q}`,{cls:r?"mini":"gold"})}${r?btn("Tirar","dayout",q,{cls:"mini"}):""}</span></div>`;
      return `<div class="cm8-pair">${slot(k[0],A)}<i class="${d.ok?"on":""}">♥</i>${slot(k[1],B)}</div>
      ${pk&&k.includes(pk)?sec("Quem vai para a creche?",pickGrid(s.residents.filter(r=>!busy(r)&&!inPen(s,r.key)).map(r=>({id:r.key,name:r.name,img:r.img,sub:`de ${r.ownerName}`})),"dayin",pk,"Nenhum morador livre."),btn("Fechar","picker",ui.picker,{cls:"mini"})):""}
      <p class="${A&&B?d.ok?"good":"warn":""}">${A&&B?esc(d.why||""):`Dois moradores que combinam deixam um ovo a cada ${eggH(s)} horas.`}${d.ok&&!ready?` Próximo ovo em ${timer_(eggAt(s,d))}.`:""}</p>
      ${ready?btn("Pegar o ovo","egg",n,{cls:"gold big"}):""}`;};
    const K=Object.keys(WK.PREST).filter(k=>WK.PREST[k].cr);
    return `${P.length>1?P.map((d,n)=>sec(`Ninho ${n+1}`,pen(d,n))).join(""):pen(P[0],0)}${eggs?`<p>Você carrega ${pl(eggs,"ovo","ovos")}. Eles chocam andando na Aventura.</p>`:""}
      ${sec("Melhorias da Creche",`<p>Cada um põe quanto quiser. Os materiais saem do celeiro.</p><div class="cm8-list">${[...K.filter(k=>prNext(s,k)),...K.filter(k=>!prNext(s,k))].map(k=>prCard(s,k)).join("")}</div>`)}`;
  }
  /* ---- quartos: a foto é o quarto de verdade, como está na casa ---- */
  function roomsTab(s){
    const G=window.hhChaletGame,my=myRoom(),day=BRT().day,seen=n=>{const t=Number(s.visits[n]||0);if(!t)return "Ainda não veio";const m=Math.round((Date.now()-t)/6e4);return m<45?"No chalé agora":m<60?`Veio há ${m} min`:m<1440?`Veio há ${Math.round(m/60)}h`:`Veio há ${pl(Math.round(m/1440),"dia","dias")}`;};
    return `${my?"":`<p>Seu nome na mesa (${esc(myName())}) não tem um quarto. Dá para visitar os outros.</p>`}<div class="cm8-rooms">${[...ROOMS].sort((a,b)=>(b.n===my?.n)-(a.n===my?.n)).map(r=>{const o=s.rooms[r.n]||{},u=G?.roomShot?.(r.n)||"",mineR=my?.n===r.n,on=Date.now()-Number(s.visits[r.n]||0)<45*6e4,liked=o.by?.[myKey()]===day;
      return `<article class="cm8-room${mineR?" mine":""}" style="--rc:${esc(o.deco?.color||r.color)}"><button type="button" class="shot" data-ch="room" data-v="${esc(r.n)}" aria-label="Entrar no quarto de ${esc(r.n)}">${u?`<img class="px" src="${u}" alt="">`:""}</button><div>${chibi(r)}<span><b>${esc(r.n)}</b><small class="${on?"good":""}">${seen(r.n)}</small></span>${mineR?`<span class="cm8-heart">♥ ${Number(o.hearts||0)}</span>`:`<button type="button" class="cm8-heart" data-ch="like" data-v="${esc(r.n)}" ${liked?"disabled":""} aria-label="Deixar um coração para ${esc(r.n)}">♥ ${Number(o.hearts||0)}</button>`}</div>${o.motto?`<p>“${esc(o.motto)}”</p>`:""}${mineR?`<footer>${btn("Decorar","room",r.n,{w:"build",cls:"gold"})}${btn("Armário","roupa",r.n,{cls:"mini"})}${btn("Baixar foto","png",r.n,{cls:"mini"})}</footer><form class="cm8-inline" data-cmf="motto"><input data-motto maxlength="90" value="${esc(ui.motto??o.motto??"")}" placeholder="Frase na porta" aria-label="Frase na porta"><button type="submit" class="cm8-btn mini">Salvar</button></form>`:""}</article>`;}).join("")}</div>`;
  }
  /* ---- obras ---- */
  function buildTab(s){
    const f=farm(),up=(key,icon,name,lvl,L,need)=>{const nx=L[lvl+1],no=need&&!s.build.apricorn;return `<article class="cm8-up">${ic(icon,52)}<div><b>${esc(name)}<span class="pips">${L.map((_,i)=>`<i class="${i<=lvl?"on":""}"></i>`).join("")}</span></b><small>${nx?`${esc(nx.label)}${nx.desc?`: ${esc(nx.desc)}`:""}`:"Completo"}</small>${no?`<small class="warn">Precisa do Pomar de Apricorn.</small>`:""}</div>${nx?btn(rs(nx.cost),key==="house"?"upgrade":"build",key,{cls:"gold",off:no||money()<nx.cost}):`<em>✓</em>`}</article>`;};
    return `${f?sec("Com material do celeiro",`<div class="cm8-list">${f.obras.map(o=>`<article class="cm8-up${o.done?" done":""}">${ic({ponte:"ctabua15",trilha:"rock1",poco:"poco",pier:"barco0",celeiro:"celeiro1"}[o.k]||"obra",52)}<div><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${o.done?"":`<span class="mats">${o.c.map(q=>`<i class="${q.have>=q.n?"ok":""}">${ic("ic_"+q.k,22)}${Math.min(q.have,q.n)}/${q.n}</i>`).join("")}</span>`}</div>${o.done?`<em>✓</em>`:btn("Construir","obra",o.k,{cls:"gold",off:!o.can})}</article>`).join("")}</div>`):""}
      ${sec("Com o seu dinheiro",`<div class="cm8-list">${up("house",`chale${Math.min(2,s.level+1)}`,"Casa",s.level,LEVELS.map(l=>({label:l.label,cost:l.cost,desc:`${l.beds} camas e ${l.plots} canteiros`})))}${up("farm","pl_sitrus4","Horta",s.build.farm,BUILDS.farm.levels)}${up("apricorn","tree4","Pomar de Apricorn",s.build.apricorn,BUILDS.apricorn.levels)}${up("forge","forja","Forja",s.build.forge,BUILDS.forge.levels,1)}${up("toca",`toca${Math.min(2,s.build.toca+1)}`,"Casa dos Pokémon",s.build.toca,BUILDS.toca.levels)}${up("academia",`academia${Math.min(2,s.build.academia+1)}`,"Academia",s.build.academia,BUILDS.academia.levels)}${up("lab",`lab${Math.min(3,s.build.lab+1)}`,"Laboratório",s.build.lab,BUILDS.lab.levels)}</div>`,`<span>${rs(money())}</span>`)}
      ${lotSec(s)}`;
  }
  /* os 6 terrenos da Rua dos Lotes */
  function lotSec(s){const st=ST()?.store||{};return sec("Rua dos Lotes",`<div class="cm8-list">${Array.from({length:WK.LOTE_N},(_,i)=>{const o=s.lots?.[i]?.o,L=WK.LOTES[o];
    if(L)return row(ic(L.ic,48),`Lote ${i+1}: ${esc(L.n)}`,esc(L.d),btn("Desmontar","loteoff",i,{cls:"mini"}),"good");if(ui.picker!==`l${i}`)return row(ic("lote",48),`Lote ${i+1}`,"Terreno livre",btn("Construir","picker",`l${i}`,{cls:"gold"}));
    return `<div class="cm8-recs"><header class="cm8-lot"><b>Lote ${i+1}</b>${btn("✕","picker",`l${i}`,{cls:"mini",ttl:"Fechar"})}</header>${Object.entries(WK.LOTES).map(([k,q])=>{const no=q.need&&!s.build[q.need];return `<button type="button" class="cm8-rec" data-ch="lote" data-v="${k}" data-w="${i}" ${!no&&money()>=q.c&&Object.entries(q.m).every(([a,n])=>Number(st[a]||0)>=n)?"":"disabled"}>${ic(q.ic,44)}<span><b>${esc(q.n)} · ${rs(q.c)}</b><small>${no?"Precisa da Forja principal":esc(q.d)}</small></span><em class="mats">${Object.entries(q.m).map(([a,n])=>`<i class="${Number(st[a]||0)>=n?"ok":""}">${ic("ic_"+a,24)}${n}</i>`).join("")}</em></button>`;}).join("")}</div>`;}).join("")}</div>`);}
  /* ---- prestígio e moinho ---- */
  function millCard(s){if(!pr(s,"moinho"))return "";const now=Date.now(),st=ST()?.store||{};return sec("Moinho",`<div class="cm8-list">${s.mill.map((f,i)=>{const q=f&&WK.MILL.find(x=>x.id===f.rec);if(q)return row(ic("ic_"+q.out[0],44),`${WK.PN[q.out[0]]} ×${q.out[1]*f.n}`,now>=f.end?"Pronto!":`${esc(f.byName)} · ${timer_(f.end)}`,now>=f.end?btn("Pegar","millget",i,{cls:"gold"}):"",now>=f.end?"good":"");
    return ui.picker===`m${i}`?`<div class="cm8-recs">${WK.MILL.map(q=>{const mx=Math.min(5,...Object.entries(q.c).map(([k,n])=>Math.floor(Number(st[k]||0)/n))),lock=pr(s,"moinho")<q.lv;return `<article class="cm8-row">${ic("ic_"+q.out[0],40)}<div><b>${WK.PN[q.out[0]]} ×${q.out[1]}</b><small>${lock?`Precisa do Moinho no nível ${q.lv}`:`${Object.entries(q.c).map(([k,n])=>`${n} ${WK.PN[k]} (tem ${Number(st[k]||0)})`).join(", ")}`}</small></div><span class="cm8-acts">${btn("1","mill",q.id,{w:`${i}:1`,cls:"mini",off:lock||mx<1})}${mx>1?btn(`${mx}`,"mill",q.id,{w:`${i}:${mx}`,cls:"mini",off:lock}):""}</span></article>`;}).join("")}</div>`:row(ic("moinho",44),`Mó ${i+1}`,"Livre",btn("Moer","picker",`m${i}`,{cls:"gold"}));}).join("")}</div>`);}
  function prCard(s,k){const P=WK.PREST[k];
    const st=ST()?.store||{},nm=q=>({madeira:"Madeira",pedra:"Pedra",fibra:"Fibra",pinha:"Pinha"})[q]||WK.PN[q];
    const lv=pr(s,k),L=prNext(s,k),f=fundOf(s,k),no=P.need&&(s.build[P.need[0]]||0)<P.need[1],full=L&&f>=L.c,mats=L&&Object.entries(L.m).every(([q,n])=>Number(st[q]||0)>=n),by=Object.entries(s.fund?.[k]?.by||{});
      return `<article class="cm8-prest${L?"":" done"}">${ic(P.ic,60)}<div><b>${esc(P.n)}${P.lv.length>1?`<span class="pips">${P.lv.map((_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span>`:""}</b><small>${esc(L?L.d:P.lv[P.lv.length-1].d)}</small>${L?`<span class="mats">${Object.entries(L.m).map(([q,n])=>`<i class="${Number(st[q]||0)>=n?"ok":""}" title="${nm(q)}">${ic("ic_"+q,22)}${Math.min(n,Number(st[q]||0))}/${n}</i>`).join("")}</span>`:""}${no?`<small class="warn">Precisa do ${esc(BUILDS[P.need[0]].levels[P.need[1]].label)}.</small>`:""}</div>${L?`<footer><span class="cm8-fund"><em style="width:${Math.min(100,100*f/L.c)}%"></em><b>${rs(f)} de ${rs(L.c)}</b></span>${full?btn("Concluir","prbuild",k,{cls:"gold",off:!mats}):(L.c>=1e7?[1e5,1e6]:[1000,10000]).map(n=>btn(n>=1e6?`+${n/1e6} mi`:`+${n/1000} mil`,"prfund",k,{w:n,cls:"mini",off:no||money()<1})).join("")+btn("Tudo","prfund",k,{w:1e9,cls:"mini",off:no||money()<1})}${by.length?`<small>${by.map(([n,v])=>`${esc(n)} ${rs(v)}`).join(" · ")}</small>`:""}</footer>`:`<em class="ok">✓</em>`}</article>`;
  }
  function prestTab(s){const card=([k])=>prCard(s,k);
    const E=Object.entries(WK.PREST).filter(([,P])=>!P.cr),open=E.filter(([k])=>prNext(s,k)),done=E.filter(([k])=>!prNext(s,k));
    return `${millCard(s)}<p>Cada um põe quanto quiser na vaquinha. Os materiais saem do celeiro.</p><div class="cm8-list">${open.map(card).join("")}</div>${done.length?sec("Prontas",`<div class="cm8-list">${done.map(card).join("")}</div>`):""}`;
  }
  /* ---- mural ---- */
  function muralTab(s){
    return `${orderCard(farm())}${sec("Recados",`<form class="cm8-inline" data-cmf="note"><input data-note maxlength="160" value="${esc(ui.note||"")}" placeholder="Escreva um recado" aria-label="Recado"><button type="submit" class="cm8-btn gold">Pregar</button></form>
      <div class="cm8-notes">${s.mural.map((m,i)=>`<article style="--c:${esc(m.color)};--r:${[-1.2,.9,-.6,1.2][i%4]}deg"><p>${esc(m.text)}</p><small>${esc(m.name)} · ${when(m.at)}</small>${m.by===me()||mesa()?.isGm?.()?`<button type="button" data-ch="ndel" data-v="${esc(m.id)}" aria-label="Tirar recado">✕</button>`:""}</article>`).join("")||"<p>Nenhum recado ainda.</p>"}</div>`)}
      ${sec("Diário",`<ol class="cm8-log">${s.log.map(l=>`<li>${esc(l.text)}<time>${when(l.at)}</time></li>`).join("")||"<li>Nada aconteceu ainda.</li>"}</ol>`)}`;
  }
  const AC=window.hhAcademia({C,ui,WK,esc,ic,item,btn,row,sec,bar,timer_,fmt,face,pl,rs,toast,sfx,say,mutate,me,myName,localMon,charge,money,pImg,smallArt,gate,pickGrid,fold,itemSprite,render:()=>render(),moved:()=>{ST()?.sync?.();}});
  const LB=window.hhLaboratorio({C,ui,WK,esc,ic,item,btn,row,sec,bar,timer_,fmt,face,pl,rs,toast,sfx,say,mutate,me,myName,localMon,charge,money,pImg,smallArt,gate,pickGrid,fold,itemSprite,give,spendItem,ownQ,itemName,pr,ST,AC,prCard:(s,k)=>prCard(s,k),moved:()=>{ST()?.sync?.();}});
  const VIEW={inicio:overview,campo:fieldTab,horta:gardenTab,apricorn:apricornTab,cozinha:kitchenTab,casa:homeTab,quartos:roomsTab,trabalho:jobsTab,academia:s=>AC.tab(s),lab:s=>LB.tab(s),creche:eggTab,obras:buildTab,prestigio:prestTab,mural:muralTab};
  /* ---- moldura ---- */
  function topBar(s){
    const f=s&&farm(),t=BRT(),S=TSP(),av=s&&S?(avatarOf()||(gmMode()?"lyra":"")):"",who=gmMode()?`Mestre · ${esc(mesa().state.gmName||"Mesa")}`:inMesa()?esc(mesa().state.mesaName||"Mesa"):"do grupo";
    const wx=f?({rain:"🌧️",wind:"🍃",fog:"🌫️",neve:"❄️"})[f.wx]:"";
    return `<header class="cm8-top">${av?`<button type="button" class="cm8-av" data-ch="pick" title="Trocar visual" aria-label="Trocar visual" style="background-image:url(${stripOf(window.hhRoupa?.dress(av)||av,"w",["down"]).u})"></button>`:""}
      <div class="cm8-name"><b>Chalé</b><small>${who}${s?` · ${esc(LEVELS[s.level].label)}`:""}</small></div>
      <div class="cm8-pill sky"><i>${wx||({night:"🌙",dusk:"🌅",dawn:"🌅"})[phaseOf(t.hf)[2]]||"☀️"}</i><b class="cm8-clock">${String(t.h).padStart(2,"0")}:${String(t.m).padStart(2,"0")}</b></div>
      ${f?`<div class="cm8-pill mats">${f.store.map(q=>`<span title="${q.n}">${ic("ic_"+q.k,22)}<b>${q.q}</b></span>`).join("")}</div>`:""}
      ${s?`<div class="cm8-pill"><i class="rs">₽</i><b>${money().toLocaleString("pt-BR")}</b></div>`:""}
      <button type="button" class="cm8-close" data-ch="close" aria-label="Fechar">✕</button></header>`;
  }
  /* dentro do jogo o painel tem a própria barra: o topo da tela continua sendo o do sítio */
  function head(s,k,over=true){const S=TSP(),av=S&&over?(avatarOf()||(gmMode()?"lyra":"")):"";return `<header class="cm8-hd"><i class="lugar">${ic((PLACES.find(q=>q[0]===k)||PLACES[0])[2],38)}</i><h2>${TITLE[k]||`Chalé <small>${esc(LEVELS[s.level].label)}</small>`}</h2>${av?`<button type="button" class="cm8-av" data-ch="pick" title="Trocar visual" aria-label="Trocar visual" style="background-image:url(${stripOf(window.hhRoupa?.dress(av)||av,"w",["down"]).u})"></button>`:""}${over?`<button type="button" class="cm8-close" data-ch="close" aria-label="Fechar">✕</button>`:""}</header>`;}
  function render(){
    if(!root||root.hidden)return;const over=inGame();root.classList.toggle("over",over);root.classList.toggle("boot",!over&&!C.loaded&&inMesa());const s=C.unlocked?C.state:null;let inner,k="";ui.tab=ALIAS[ui.tab]||ui.tab;if(!VIEW[ui.tab])ui.tab="inicio";
    if(!inMesa())inner=locked("Este aparelho ainda não está na <b>Mesa</b> do Mestre. Entre uma vez e ele fica salvo.",true);
    else if(!C.loaded)inner=`<div class="cm8-center"><p class="cm8-card">Abrindo o chalé…</p></div>`;
    else if(C.err&&!C.state)inner=locked(esc(C.err));
    else if(TSP()&&(ui.pick||(!s.avatars[me()]&&!gmMode())))inner=picker(s);
    else{const rc=readyCount(s);k=ui.tab;let html="";try{html=VIEW[k](s);}catch(e){console.error(e);html="<p>Esta parte não abriu. Feche e abra o chalé de novo.</p>";}
      inner=`${over?"":`<button type="button" class="cm8-play" data-ch="play">${ic("chale0",52)}<span><b>${ST()?.on?"Voltar ao sítio":"Entrar no sítio"}</b><small>andar, plantar e construir</small></span></button>`}
        <section class="cm8-panel${ui.busy?" busy":""}" data-tab="${k}" aria-label="${esc(TITLE[k]||"Início")}">${head(s,k,over)}<div class="cm8-body">${html}</div></section>
        <nav class="cm8-dock" aria-label="Lugares do chalé">${PLACES.map(([p,n,i])=>`<button type="button" data-ch="tab" data-v="${p}" ${p===k?`aria-current="page"`:""}>${ic(i,36)}<span>${n}</span>${rc[p]?`<em>${rc[p]}</em>`:""}</button>`).join("")}</nav>`;}
    const html=(over?"":topBar(s))+inner;if(root._html===html)return;root._html=html;
    const el=root.querySelector(".cm8-ui"),bd=el.querySelector(".cm8-body"),sc=bd?.scrollTop||0,dk=el.querySelector(".cm8-dock")?.scrollLeft,fx=document.activeElement,fk=fx&&el.contains(fx)?(fx.dataset.draft?`[data-draft="${fx.dataset.draft}"]`:fx.dataset.note!==undefined?"[data-note]":fx.dataset.motto!==undefined?"[data-motto]":fx.dataset.filter!==undefined?"[data-filter]":fx.dataset.ch?`[data-ch="${fx.dataset.ch}"][data-v="${CSS.escape(fx.dataset.v||"")}"]`:""):"",fv=fx?.value;
    el.innerHTML=html;const b=el.querySelector(".cm8-body"),d=el.querySelector(".cm8-dock");if(b)b.scrollTop=ui.top?0:sc;
    if(d){if(dk!=null)d.scrollLeft=dk;if(ui.top||dk==null){const on=d.querySelector("[aria-current]");if(on)d.scrollLeft=on.offsetLeft-d.clientWidth/2+on.offsetWidth/2;}}
    el.dataset.still=ui.top?"":"1";ui.top=false;ui.justPlanted=-1;
    if(fk){const q=el.querySelector(fk);if(q){q.focus({preventScroll:true});if(q.matches("input")){if(fk==="[data-filter]"){q.value=fv;filter(q);}try{q.setSelectionRange(q.value.length,q.value.length);}catch(e){}}}}
    el.querySelectorAll(".ac8-pick [data-filter]").forEach(q=>{if(q.value)filter(q);});if(ui.lbTop){ui.lbTop=0;el.querySelector(".lb8-panel")?.scrollIntoView({block:"start"});}if(ui.acTop){ui.acTop=0;el.querySelector(".ac8-draft,.cm8-body .warn")?.scrollIntoView({block:"nearest"});}
    if(ui.goForge){ui.goForge=0;el.querySelector("#cm8Forja")?.scrollIntoView({block:"start"});}
    aim(k||"inicio");
  }
  function filter(q){const v=fold(q.value),b0=q.closest(".cm8-pick")||q.parentElement;if(ui.ac&&b0.classList.contains("ac8-pick"))ui.ac.q=q.value;b0.querySelectorAll("[data-n]").forEach(b=>{b.hidden=!!v&&!b.dataset.n.includes(v);});}
  /* a câmera do sítio mira o lugar escolhido, fora do painel */
  function aim(k){const S=window.hhSitioScene;if(!S||inGame())return;const p=root.querySelector(".cm8-panel"),w=innerWidth,m=w<861;S.pad(!p?{l:0,r:0,t:0,b:0}:m?{l:0,r:0,t:60,b:Math.max(0,innerHeight-p.getBoundingClientRect().top)}:{l:0,r:w-p.getBoundingClientRect().left,t:70,b:110});S.focus(k);}
  function paintClock(){const e=root?.querySelector(".cm8-clock");if(e){const t=BRT();e.textContent=`${String(t.h).padStart(2,"0")}:${String(t.m).padStart(2,"0")}`;}}
  /* escolha do visual na primeira vez que abre o chalé */
  function strip(id,dirs){const S=TSP(),c=document.createElement("canvas");const fr=[];for(const d of dirs)for(const f of (dirs.length>1?[0]:[0,1,0,2]))fr.push([d,f]);c.width=S.W*fr.length;c.height=S.H;const g=c.getContext("2d");fr.forEach(([d,f],i)=>g.drawImage(S.canvas(id,d,f),i*S.W,0));return {u:c.toDataURL(),n:fr.length};}
  addEventListener("hh:trainer-sprites",()=>{strips.clear();if(root&&!root.hidden){root._html="";render();}});
  const strips=new Map();const stripOf=(id,k,dirs)=>{const key=id+k;if(!strips.has(key))strips.set(key,strip(id,dirs));return strips.get(key);};
  function picker(s){
    const S=TSP(),mineName=S.byName(myName())?.id,cur=avatarOf();
    /* dois jogadores podem usar o mesmo personagem: aqui só mostra quem mais está com ele */
    const also=id=>Object.entries(s.avatars).filter(([pid,a])=>a.id===id&&pid!==me()).map(([,a])=>a.name||"outra pessoa");
    return `<div class="cm8-center"><div class="cm8-card pick"><h2>${gmMode()?"Testar como quem?":"Quem é você no sítio?"}</h2>${gmMode()?"<p>O visual aparece para os jogadores com o nome Mestre.</p>":""}
      <div class="cm8-look">${[...(gmMode()?S.gms:[]),...S.list].map(c=>{const t=also(c.id),w=stripOf(c.id,"w",["down"]);
        return `<button type="button" style="--c:${c.color}" data-ch="avatar" data-v="${c.id}" ${cur===c.id?`aria-pressed="true"`:""}><i style="background-image:url(${w.u})"></i><b>${esc(c.n)}</b><small>${t.length?`Com ${esc(t.join(", "))}`:mineName===c.id?"É você?":""}</small></button>`;}).join("")}</div>
      ${cur?btn("Voltar","pickclose"):""}</div></div>`;
  }
  async function chooseAvatar(id){
    const S=TSP();const c=[...(gmMode()?S.gms:[]),...S.list].find(x=>x.id===id);if(!c)return;
    const ok=await mutate(s=>{const first=!s.avatars[me()];s.avatars[me()]={id,name:myName(),at:Date.now()};if(first)say(s,`${myName()} chegou ao chalé como ${c.n}!`);});
    if(ok===true){ui.pick=false;ui.top=true;sfx("level");if(!inGame()&&!ui.stuck){setTimeout(enter,700);}burst(ui.rect,["✨","⭐","🎉"],16);try{window.hhChaletGame?.notify?.();}catch(e){}}
  }
  function locked(text,mesaBtn){
    return `<div class="cm8-center"><div class="cm8-card lock">${ic("chale0",96)}<h2>${mesaBtn?"Chalé":"O Chalé não abriu"}</h2><p>${text}</p>${mesaBtn?`<div class="cm8-mesa">${btn("Já jogo em outro aparelho","mesa","recover",{cls:"gold big"})}${btn("Tenho o código da mesa","mesa","join",{cls:"big"})}</div>`:btn("Tentar de novo","denovo","",{cls:"gold big"})}</div></div>`;
  }
  function paintTimers(){
    if(!root)return;let done=false;
    root.querySelectorAll(".ch7-t[data-end]").forEach(el=>{const ms=Number(el.dataset.end)-Date.now();if(ms>0)el.textContent=fmt(ms);else if(!el.dataset.z){el.dataset.z=1;done=true;}});
    if(done){root._html="";render();}
  }
  /* para o card da Aventura */
  async function summary(){if(inMesa()&&!C.loaded)await load();return {joined:!!mesa()?.joined?.(),unlocked:C.unlocked,residents:C.state?.residents?.length||0,
    ready:C.state?Object.values(readyCount(C.state)).reduce((a,n)=>a+n,0):0};}
  /* o jogo (scripts/chalet-game-v7.js) usa estas peças */
  const api={treeH:()=>C.state?treeH(C.state):4,pens:()=>C.state?pens(C.state):[],eggOk:n=>eggOk(C.state,pens(C.state)[n]),eggAt:n=>eggAt(C.state,pens(C.state)[n]),takeEgg,lotBuild,lotClear,lots:()=>C.state?.lots||{},lotN:o=>WK.lotN(C.state,o),pr:k=>pr(C.state,k),trees:()=>C.state?treesOf(C.state):[],harvestMatrix,aprPut,aprTake,aprStore,feed,eatMeal,settle,clocks,acad:AC,lab:LB,nextOf:r=>{const q=WK.next(r);return q&&q.s?{...q,name:nextName(q)}:null;},syncMine,setWork,cookStart,cookClaim,pantryTake,pantryPut,give,spendItem,pImg,waterPlot,openOver:t=>{ui.tab=t;if(!inGame()&&!ui.stuck)ui.after=t;open();},avatarOf,APRS,RECIPES,BUILDS,harvestTree,harvestOrchard,plantTree,plantOrchard,forgeStart,forgeClaim,recipeNeed,ownQ,aprSlug,TREE_COST,openTab:t=>{window.hhChaletGame?.close();api.openOver(t);},get state(){return C.state;},load,plant,harvest,openMail,likeRoom,postMural,mutate,cropOf,cropName,CROPS,LEVELS,ROOMS,myRoom,myKey,myName,me,BRT,skyAt,guestLook,itemSprite,itemName,ui,say,burst,TYPE_COLOR};
  function play(){if(!C.unlocked||!C.state){toast(inMesa()?"O chalé ainda está abrindo.":"Entre na Mesa para abrir o chalé.");return;}window.hhSitio?.open();}
  window.hhChalet={open,close,summary,get data(){return C;},load,api,play};
})();
