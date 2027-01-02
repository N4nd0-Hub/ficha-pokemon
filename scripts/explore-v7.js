/* ============================================================
   V7 — 🧭 Modo Exploração e Viagem (Elysius)
   O treinador explora as áreas da região onde está para encontrar
   Pokémon selvagens e itens. Cada passo gasta a Vida do treinador
   (atributo Vida da ficha), que volta sozinha: cheia em 1 hora real.
   A região só muda com a senha que o Mestre entrega na história.

   Áreas: um mapa de 7×5 casas com névoa. Andar para uma casa vizinha
   gasta Vida conforme o terreno; a primeira visita sorteia o que há lá
   (Pokémon, item, nada ou perigo). Pokémon selvagens: batalha na Arena
   (Equipe da ficha, HP guardado durante a expedição), Poké Ball direto
   ou fugir. Captura pelas regras da ficha: arremesso d100 ≤ Corpo (+20
   se Sleep/Paralysis) e captura d100 ≤ NAC; desmaiado = Comum/Incomum
   automática, Raro NAC 50, Muito Raro NAC 20.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;

  /* ---------- utilidades ---------- */
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const d100=()=>R(1,100);
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const toast=m=>{try{showToast(m);}catch(e){}};
  const save=()=>{try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}};
  const reduce=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,60):ms));
  const itemSprite=slug=>window.hhItemIcone?.(slug)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(slug)}.png`;
  const TYPE_COLOR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const TYPE_PT={Normal:"Normal",Fire:"Fogo",Water:"Água",Electric:"Elétrico",Grass:"Planta",Ice:"Gelo",Fighting:"Lutador",Poison:"Veneno",Ground:"Terra",Flying:"Voador",Psychic:"Psíquico",Bug:"Inseto",Rock:"Pedra",Ghost:"Fantasma",Dragon:"Dragão",Dark:"Sombrio",Steel:"Aço",Fairy:"Fada"};
  const chip=t=>`<span class="ex7-type" style="--t:${TYPE_COLOR[t]||"#999"}">${esc(TYPE_PT[t]||t)}</span>`;

  /* ---------- ícones em pixel art (mesma paleta da Arena) ---------- */
  const ICO={
    compass:["......kkkk......","....kkyyyykk....","...kyywwwwyyk...","..kywwwrwwwwyk..",".kywwwrrwwwwwyk.",".kywwwrrwwwwwyk.","kywwwwrrkwwwwwyk","kywwwwkkkkwwwwyk","kywwwwwkddwwwwyk",".kywwwwwddwwwyk.",".kywwwwwddwwwyk.","..kywwwwdwwwyk..","...kyywwwwyyk...","....kkyyyykk....","......kkkk......"],
    heart:[".kk...kk.","krrk.krrk","krwrkrrrk","krrrrrrRk",".krrrrRk.","..krrRk..","...kRk...","....k...."],
    grass:["............","....k....k..","...kGk..kGk.","k..kGk.kGGk.","kGkkGGkkGk..","kGGkGGkGGk.k",".kGGeGGGekkG",".keGGeGGeGGk","..keeeeeeek.."],
    tree:["....kkkk....","..kkGGGGkk..",".kGGwGGGGek.","kGGGGGGGGGek","kGGGGGGeGGek","kGeGGGGGGeek",".keGGeGGeek.","..kkeeeekk..","....knnk....","....knnk....","...kknnkk...","............"],
    rock:["............","....kkkk....","...kmmmwk...","..kmmmmmmk..",".kmmmMmmmmk.",".kmmMMmmmMk.","kmmmMmmmmMMk","kMMmmmmmMMMk",".kkMMMMMMkk.","...kkkkkk...."],
    wave:["............","...kkk......","..kbbbk.....",".kbwwbbk..kk","kbbkkbbbkkbk","kbk..kbbbbk.","........kk..","...kkk......","..kbbbk..kk.",".kbBBbbkkbk.","kBbkkbBBbk..","kk....kkk..."],
    cave:["....kkkkk...","..kkmmmmmkk.",".kmmmmmmmmmk","kmmmkkkkmmmk","kmmkKKKKkmMk","kmkKKKKKKkMk","kmkKKKKKKkMk","kMkKKKKKKkMk","kkkkkkkkkkkk"],
    snow:[".....k.....","..k..k..k..","...k.k.k...","....kck....","kkkkcwckkkk","....kck....","...k.k.k...","..k..k..k..",".....k....."],
    cloud:["............","....kkk.....","...kwwwk....",".kkwwwwwkk..","kwwwwwwwwwk.","kwwwwwwwwggk",".kggggggggk.","..kkkkkkkk.."],
    flower:["....kk......","...kppk..kk.","..kpwwpkkyyk","...kppk.kyyk","....kk...kk.","....kG...kG.","...kGGk.kGGk","...kGk...kGk"],
    path:["............","..kk........",".knnk.......",".knnk...kk..","..kk...knnk.","........knnk.","....kk...kk.","...knnk.....","...knnk.....","....kk......"],
    sand:["............","...y....Y...",".Y....y.....","......Y..y..","..y.Y.......","........Y...",".Y..y.....y.","....Y..y...."],
    chest:["............",".kkkkkkkkkk.","kYnnnnnnnnYk","kYnnnnnnnnYk","kkkkkyykkkkk","kYnnnyynnnYk","kYnnnkknnnYk","kYnnnnnnnnYk","kkkkkkkkkkkk"],
    star:[".....kk.....",".....kyk....","....kyyk....","kkkkkyykkkkk",".kyyyyyyyYk.","..kyyyyyYk..","..kyyYyyYk..",".kyYk.kYYk..",".kk.....kk.."],
    drop:[".....k.....","....kck....","...kcbck...","..kcwbbck..",".kcwbbbBck.",".kcbbbbBck.",".kcbbbBBck.","..kcBBBck..","...kkkkk..."],
    boot:["...kkkk.....","...krrk.....","...krrk.....","...krrk.....","...krrkkkk..","..krrrrrrrk.","..kRRRRRRRk.","..kkkkkkkkk."],
    /* treinador(a) em pixel art: frente, costas e lado (o lado esquerdo é espelhado); "b" = passo */
    key:["..kkk.......",".kyyyk......","kyk.kyk.....","kyk.kykkkkkk","kyyyyyyyyyyk",".kyyyk.kYkYk","..kkk...k.k."],
    meat:["......kk....",".....kwwk...","....kwkkk...","...koook....","..kooooRk...",".koooooRk...","koooooRRk...","kooooRRk....",".kRRRRk.....","..kkkk......"],
    tent:[".....k......","....kyk.....","...kyyYk....","..kyyyYYk...",".kyyyKKYYk..","kyyyyKKYYYk.","kyyyKKKKYYk.","kkkkkkkkkkkk"],
    lava:["....kk....","...kRRk...","..kRryRk..",".kRryyrRk.","kRryyyyrRk","kkkkkkkkkk"],
    tech:["kkkkk.kkk.","kbwbk.kbk.","kbbbkkkbk.","kbwbkwbbk.","kbbbkbbbk.","kkkkkkkkkk"],
    pin:["...kkkk...","..krrrrk..",".krrwwrrk.",".krwkkwrk.",".krrwwrrk.","..krrrrk..","...krrk...","....kk...."]
  };
  const PIX=()=>window.hhArenaPix;
  let icoReady=false;
  function ensureIcons(){
    const P=PIX();if(!P||icoReady)return !!P;
    Object.assign(P.PAL,{e:"#2f8a4a",i:"#d9f3ff",t:"#f6c79c",T:"#d9956a",h:"#4a2c1a",j:"#3c78d8",J:"#24489a",u:"#2f3550"});
    Object.entries(ICO).forEach(([k,v])=>{if(!P.ICONS["ex-"+k])P.ICONS["ex-"+k]=v;});
    icoReady=true;return true;
  }
  // V9: ícones novos 16×16 (scripts/pixel-icons-v8.js); os bonequinhos do treinador continuam os daqui
  const EX8={compass:"compass",heart:"heart",star:"star",tent:"it_tent",door:"door"};
  const px=(name,size=20,cls="")=>{
    const I8=window.hhIcons,n8=EX8[name]||("ex_"+name);
    if(I8&&I8.has(n8))return I8.svg(n8,size,"px-ico ex7-px "+cls);
    return ensureIcons()?PIX().svg("ex-"+name,size).replace('class="px-ico','class="px-ico ex7-px '+cls):"";
  };

  /* ---------- Elysius ---------- */
  /* pos = ponto no mapa, em pixels da arte (o tamanho de cada mapa está em MAPS) */
  const REGIONS={
    sylphora:{id:"sylphora",name:"Sylphora",biome:"Floresta",icon:"tree",lv:[8,18],bst:450,color:"#3f9e57",pos:[104,194],
      hash:"a51919ee15315c49f8330456d262f682e0dad875ef5eb991e8737a4bf59e939f",
      desc:"A grande floresta do oeste de Helikon. Copas fechadas, riachos escondidos e muitos Pokémon Planta e Inseto.",
      areas:[
        {id:"bosque",name:"Bosque das Fadas",types:["Grass","Bug","Fairy"],scene:"forest",tiles:{grass:5,tree:4,flower:3,path:2}},
        {id:"clareira",name:"Clareira dos Cogumelos",types:["Grass","Poison","Bug"],scene:"forest",tiles:{grass:5,tree:3,flower:2,path:2}},
        {id:"copa",name:"Copa Antiga",types:["Flying","Bug","Normal"],scene:"forest",tiles:{tree:6,grass:3,path:2}},
        {id:"riacho",name:"Riacho Sombreado",types:["Water","Grass","Ghost"],scene:"night",dusk:true,tiles:{water:4,tree:4,grass:3,path:1}}
      ]},
    nerona:{id:"nerona",name:"Nerona",biome:"Mares",icon:"wave",lv:[10,22],bst:470,color:"#3d7fd6",pos:[162,262],
      gym:{type:"Water",label:"Ginásio de Água",city:"Grande Concha"},
      hash:"7a7f741016923f894b1e85e3520e9419e0560978ee799d4c5b414886724996ae",
      desc:"Os mares e a costa sul de Helikon, por onde passa a Rota do Dragão. Praias, recifes e grutas de maré.",
      areas:[
        {id:"praia",name:"Praia de Coral",types:["Water","Rock","Bug"],scene:"water",tiles:{sand:5,water:4,rock:2,path:1}},
        {id:"recifes",name:"Recifes Profundos",types:["Water","Poison"],scene:"ocean",dive:true,tiles:{water:8,rock:2,sand:2}},
        {id:"falesias",name:"Falésias do Vento",types:["Flying","Water","Normal"],scene:"sky",tiles:{rock:4,grass:3,cloud:2,water:2,path:1}},
        {id:"grutas",name:"Grutas da Maré",types:["Water","Dark","Ghost"],scene:"cave",dusk:true,tiles:{cave:5,water:4,rock:3}}
      ]},
    altamuralha:{id:"altamuralha",name:"Altamuralha",biome:"Montanhas e Vales",icon:"rock",lv:[15,30],bst:530,color:"#a2763c",pos:[331,268],
      hash:"27d0f366944cfc59a9a50fe618e2629a12bae1ecc9df372f572f1099e79451ba",
      desc:"A primeira montanha de Dragons Peak e a sua Grande Cidade, lar do Rochedo Eterno. Aqui a Rota do Dragão deixa Helikon e começa a subir.",
      areas:[
        {id:"trilhas",name:"Trilhas da Muralha",types:["Rock","Ground","Fighting"],scene:"mountain",tiles:{rock:5,path:3,grass:2,cave:1}},
        {id:"vale",name:"Vale dos Ventos",types:["Flying","Normal","Grass"],scene:"sky",tiles:{grass:5,flower:2,cloud:2,path:2,rock:1}},
        {id:"quartzo",name:"Cavernas de Quartzo",types:["Rock","Steel","Ghost"],scene:"cave",dusk:true,tiles:{cave:6,rock:4,water:1}},
        {id:"rio",name:"Rio das Pedras",types:["Water","Ground","Rock"],scene:"mountain",tiles:{water:4,rock:3,grass:3,path:2}},
        {id:"encostas",name:"Encostas Floridas",types:["Grass","Fairy","Bug"],scene:"forest",tiles:{flower:4,grass:4,tree:2,rock:2}}
      ]},
    frostrine:{id:"frostrine",name:"Frostrine",biome:"Montanhas Nevadas e Florestas Gélidas",icon:"snow",lv:[28,42],bst:560,color:"#7fb8d8",pos:[352,176],secret:true,
      hash:"0ab3be77c78f4e6a394aa28818826e1a4df49e91b47b76b0e98b0ef93de8bbf0",
      desc:"As montanhas geladas de Dragons Peak, acima de Altamuralha. A neve cobre florestas inteiras, o frio corta e cada passo pesa.",
      areas:[
        {id:"floresta",name:"Floresta Gélida",types:["Ice","Grass","Dark"],scene:"forest",tiles:{snow:4,tree:5,grass:1,path:2}},
        {id:"encostas",name:"Encostas Nevadas",types:["Ice","Rock","Steel"],scene:"mountain",tiles:{snow:6,rock:4,cave:1}},
        {id:"lago",name:"Lago Congelado",types:["Ice","Water"],scene:"ocean",dive:true,tiles:{water:5,snow:5,rock:1}}
      ]},
    aelora:{id:"aelora",name:"Aelora",biome:"Pico de Dragons Peak",icon:"star",lv:[40,55],bst:600,color:"#c88bd8",pos:[428,74],secret:true,
      hash:"bfcf344d4e62610c17a7d6749f56504ade33940c970db3bc6f91bed26e15e2aa",
      desc:"O topo da montanha mais alta de Dragons Peak, onde a Rota do Dragão termina. Escarpas, ninhos nas nuvens e ruínas antigas.",
      areas:[
        {id:"escarpas",name:"Escarpas do Dragão",types:["Dragon","Rock","Flying"],scene:"mountain",tiles:{rock:6,cloud:2,path:2,cave:1}},
        {id:"ninho",name:"Ninho das Nuvens",types:["Dragon","Flying","Fairy"],scene:"sky",tiles:{cloud:6,rock:3,flower:2}},
        {id:"cume",name:"Cume de Aelora",types:["Dragon","Steel","Psychic"],scene:"temple",tiles:{rock:4,snow:3,path:3,cloud:1}}
      ]}
  };
  /* Terras de Typhon: a área depois de Dragons Peak (mapa próprio, escondida até a senha) */
  Object.assign(REGIONS,{
    typhon:{id:"typhon",name:"Monte Typhon",biome:"Vulcão",icon:"lava",lv:[48,62],bst:620,color:"#e0602a",pos:[240,150],secret:true,map:"typhon",
      gym:{type:"Fire",label:"Ginásio de Fogo",city:"Cidade de Typhon"},
      hash:"d52118eb346339abd75907dd2c10db33508d78ac0104b4ef4c139bb70caa6e26",
      desc:"Um vulcão gigantesco no centro das Terras de Typhon, maior que Dragons Peak e que a montanha de Altamuralha. Rios de magma descem pelas encostas, e na base sudeste fica a cidade com o Ginásio de Fogo.",
      areas:[
        {id:"encostas",name:"Encostas de Cinza",types:["Fire","Ground","Rock"],scene:"volcanic",tiles:{rock:4,lava:3,sand:2,path:2}},
        {id:"magma",name:"Rios de Magma",types:["Fire","Dragon","Steel"],scene:"volcanic",tiles:{lava:6,rock:3,cave:1}},
        {id:"obsidiana",name:"Câmaras de Obsidiana",types:["Fire","Rock","Dark"],scene:"cave",dusk:true,tiles:{cave:5,lava:3,rock:3}},
        {id:"cratera",name:"Cratera de Typhon",types:["Fire","Dragon","Flying"],scene:"volcanic",tiles:{lava:5,rock:3,cloud:2}}
      ]},
    lethe:{id:"lethe",name:"Deserto de Lethe",biome:"Deserto de ventos fortes",icon:"sand",lv:[45,58],bst:600,color:"#d8a446",pos:[88,224],secret:true,map:"typhon",
      gym:{type:"Ground",label:"Ginásio de Terra",city:"Oásis de Lethe"},
      hash:"882e77cd7a8e7d841979907384deb2f6744bacc52a33f2ac7e533496d7e47121",
      desc:"Um deserto enorme que cerca o Monte Typhon por todos os lados. Ventos fortes apagam trilhas e lembranças; no oásis do oeste fica o Ginásio de Terra.",
      areas:[
        {id:"dunas",name:"Dunas Cantantes",types:["Ground","Bug","Normal"],scene:"desert",tiles:{sand:7,rock:2,path:1}},
        {id:"oasis",name:"Oásis Esquecido",types:["Water","Grass","Ground"],scene:"desert",tiles:{sand:4,water:3,grass:2,path:2}},
        {id:"tempestades",name:"Vale das Tempestades",types:["Ground","Flying","Rock"],scene:"desert",tiles:{sand:5,rock:3,cloud:2}},
        {id:"ruinas",name:"Ruínas Soterradas",types:["Ground","Ghost","Psychic"],scene:"temple",dusk:true,tiles:{cave:4,sand:3,rock:3}}
      ]},
    neoastra:{id:"neoastra",name:"Neo Astra",biome:"Metrópole futurista",icon:"tech",lv:[50,64],bst:620,color:"#4fb8f0",pos:[402,128],secret:true,map:"typhon",
      gym:{type:"Electric",label:"Ginásio Elétrico",city:"Neo Astra"},
      hash:"b2c8875770c9501b6fb94b83ca4d1e52ef36c2dcdcdf0f1e3762f5945251ce5d",
      desc:"No extremo norte, junto ao mar, uma grande cidade futurista protegida por um campo de força. Torres de vidro, usinas de plasma e o Ginásio Elétrico.",
      areas:[
        {id:"avenidas",name:"Avenidas de Neon",types:["Electric","Steel","Normal"],scene:"city",tiles:{tech:6,path:2,grass:1}},
        {id:"usina",name:"Usina de Plasma",types:["Electric","Fire","Steel"],scene:"city",tiles:{tech:5,cave:2,water:1}},
        {id:"laboratorios",name:"Laboratórios do Domo",types:["Electric","Psychic","Poison"],scene:"city",dusk:true,tiles:{tech:5,water:2,flower:1}},
        {id:"porto",name:"Porto do Campo de Força",types:["Electric","Water","Flying"],scene:"water",tiles:{water:4,tech:3,sand:2}}
      ]}
  });
  /* Kyklos: a última região. Sem senha ainda (hash vazio): só o Mestre viaja para lá */
  const KYK=["hydralis", "erebos", "asphodel", "oneiros", "drakonthea", "charis", "chalybe", "agon", "pinaculo", "khrysalis"];
  Object.assign(REGIONS,{
    hydralis:{id:"hydralis",name:"Hydralis",biome:"Brejo de ácido",icon:"lava",lv:[50,55],bst:640,color:"#8fbf3a",pos:[240, 360],secret:true,map:"kyklos",hash:"",
      gym:{type:"Poison",label:"Ginásio Venenoso",city:"Hydralis"},desc:"O porto de Kyklos. Uma ilha em meia-lua, coberta de brejo verde, com o templo de cúpula que filtra o ácido de tudo.",
      areas:[
        {id:"cais",name:"Cais da Hidra",types:["Poison", "Water", "Normal"],scene:"water",tiles:{"water": 5, "sand": 3, "path": 2}},
        {id:"pantano",name:"Pântano Ácido",types:["Poison", "Bug", "Water"],scene:"forest",tiles:{"water": 4, "grass": 4, "tree": 3, "path": 1}}
      ]},
    erebos:{id:"erebos",name:"Erebos",biome:"Mata sem sol",icon:"tree",lv:[55,60],bst:645,color:"#8a3a5c",pos:[56, 250],secret:true,map:"kyklos",hash:"",
      gym:{type:"Dark",label:"Ginásio Sombrio",city:"Erebos"},desc:"Folhas vermelhas, pedra preta e uma catedral que ninguém lembra de ter construído.",
      areas:[
        {id:"mata",name:"Mata Rubra",types:["Dark", "Grass", "Ghost"],scene:"forest",tiles:{"tree": 5, "grass": 3, "water": 2, "path": 1}},
        {id:"veias",name:"Veias da Noite",types:["Dark", "Fire", "Poison"],scene:"night",dusk:true,tiles:{"rock": 3, "water": 4, "tree": 2, "path": 1}}
      ]},
    asphodel:{id:"asphodel",name:"Asphodel",biome:"Campos dos mortos",icon:"snow",lv:[60,65],bst:650,color:"#7ad0bc",pos:[150, 120],secret:true,map:"kyklos",hash:"",
      gym:{type:"Ghost",label:"Ginásio Fantasma",city:"Asphodel"},desc:"Campos brancos, mausoléus e uma cidade onde metade dos moradores já morreu. Eles são ótimos vizinhos.",
      areas:[
        {id:"campos",name:"Campos de Asphodel",types:["Ghost", "Grass", "Fairy"],scene:"night",dusk:true,tiles:{"flower": 5, "grass": 4, "water": 1, "path": 1}},
        {id:"mausoleus",name:"Mausoléus do Norte",types:["Ghost", "Psychic", "Rock"],scene:"temple",tiles:{"rock": 4, "path": 3, "grass": 3}}
      ]},
    oneiros:{id:"oneiros",name:"Oneiros",biome:"Terra dos sonhos",icon:"star",lv:[65,70],bst:655,color:"#e48cc4",pos:[432, 250],secret:true,map:"kyklos",hash:"",
      gym:{type:"Psychic",label:"Ginásio Psíquico",city:"Oneiros"},desc:"Cristais do tamanho de torres, areia rosa e ilhas que flutuam de sono.",
      areas:[
        {id:"dunas",name:"Dunas do Sonho",types:["Psychic", "Ground", "Fairy"],scene:"desert",tiles:{"sand": 6, "rock": 2, "path": 1}},
        {id:"cristais",name:"Floresta de Cristal",types:["Psychic", "Rock", "Steel"],scene:"cave",dusk:true,tiles:{"rock": 5, "flower": 2, "path": 2}}
      ]},
    drakonthea:{id:"drakonthea",name:"Drakonthea",biome:"Picos dos dragões",icon:"rock",lv:[70,75],bst:660,color:"#6c98dc",pos:[330, 300],secret:true,map:"kyklos",hash:"",
      gym:{type:"Dragon",label:"Ginásio Dracônico",city:"Drakonthea"},desc:"Montanhas nevadas em volta de um templo guardado por presas de verdade.",
      areas:[
        {id:"picos",name:"Picos Gêmeos",types:["Dragon", "Ice", "Flying"],scene:"mountain",tiles:{"snow": 4, "rock": 5, "path": 2}},
        {id:"ossada",name:"Vale da Ossada",types:["Dragon", "Ground", "Ghost"],scene:"mountain",tiles:{"rock": 5, "grass": 3, "path": 2}}
      ]},
    charis:{id:"charis",name:"Charis",biome:"Jardins das fadas",icon:"tree",lv:[75,80],bst:665,color:"#f08cb8",pos:[145, 270],secret:true,map:"kyklos",hash:"",
      gym:{type:"Fairy",label:"Ginásio das Fadas",city:"Charis"},desc:"Árvores com porta no tronco, um lago que escolhe quem reflete e um castelo de trinta torres.",
      areas:[
        {id:"lago",name:"Lago das Graças",types:["Fairy", "Water", "Grass"],scene:"water",tiles:{"water": 5, "flower": 4, "grass": 3}},
        {id:"gigantes",name:"Bosque dos Gigantes",types:["Fairy", "Grass", "Bug"],scene:"forest",tiles:{"tree": 6, "flower": 3, "path": 1}}
      ]},
    chalybe:{id:"chalybe",name:"Chalybe",biome:"Campina de aço",icon:"tech",lv:[80,85],bst:670,color:"#8ca4c4",pos:[165, 160],secret:true,map:"kyklos",hash:"",
      gym:{type:"Steel",label:"Ginásio de Aço",city:"Chalybe"},desc:"Uma campina vazia, com três ancoradouros. A Cidadela Errante pousa em um deles a cada dia.",
      areas:[
        {id:"vigia",name:"Colinas do Vigia",types:["Steel", "Flying", "Rock"],scene:"mountain",tiles:{"grass": 4, "rock": 4, "path": 2}},
        {id:"minas",name:"Minas de Estige",types:["Steel", "Rock", "Ground"],scene:"cave",dusk:true,tiles:{"cave": 6, "rock": 4, "water": 1}}
      ]},
    agon:{id:"agon",name:"Agon",biome:"Terra dos duelos",icon:"rock",lv:[85,90],bst:675,color:"#e08a4c",pos:[335, 160],secret:true,map:"kyklos",hash:"",
      gym:{type:"Fighting",label:"Ginásio de Luta",city:"Agon"},desc:"Cânions, estátuas e um coliseu que nunca fica vazio.",
      areas:[
        {id:"arenas",name:"Arenas dos Mil Duelos",types:["Fighting", "Rock", "Normal"],scene:"desert",tiles:{"sand": 5, "rock": 3, "path": 2}},
        {id:"canion",name:"Cânion do Eco",types:["Fighting", "Ground", "Flying"],scene:"mountain",tiles:{"rock": 5, "sand": 3, "water": 1}}
      ]},
    pinaculo:{id:"pinaculo",name:"Pináculo de Arceus",biome:"Montanha sagrada",icon:"star",lv:[90,95],bst:680,color:"#e8c860",pos:[240, 130],secret:true,map:"kyklos",hash:"",
      gym:{type:"Normal",label:"Ginásio Normal",city:"Pináculo de Arceus"},desc:"Uma montanha de mármore com uma escada só. No topo, um templo de telhas de ouro.",
      areas:[
        {id:"jardins",name:"Jardins do Pináculo",types:["Normal", "Fairy", "Grass"],scene:"temple",tiles:{"flower": 4, "grass": 4, "path": 3}},
        {id:"topo",name:"Topo do Pináculo",types:["Normal", "Dragon", "Psychic"],scene:"sky",tiles:{"cloud": 4, "path": 4, "flower": 2}}
      ]},
    khrysalis:{id:"khrysalis",name:"Khrysalis",biome:"Metrópole dos insetos",icon:"tech",lv:[95,100],bst:690,color:"#b8cc4c",pos:[240, 255],secret:true,map:"kyklos",hash:"",
      gym:{type:"Bug",label:"Ginásio Inseto",city:"Khrysalis"},desc:"A cidade no centro da espiral, entre cerejeiras e arranha-céus. O ginásio de Ryo Sento fica dentro de um casulo dourado.",
      areas:[
        {id:"cerejeiras",name:"Alameda das Cerejeiras",types:["Bug", "Grass", "Fairy"],scene:"forest",tiles:{"tree": 4, "flower": 4, "path": 3}},
        {id:"nectar",name:"Bairro do Néctar",types:["Bug", "Electric", "Poison"],scene:"city",tiles:{"tech": 5, "path": 3, "flower": 2}}
      ]}
  });
  const ORDER=["sylphora","nerona","altamuralha","frostrine","aelora","typhon","lethe","neoastra",...KYK];
  const MAPS={elysius:{name:"Elysius",w:480,h:300,title:"Planeta Elysius",img:"assets/explore/elysius-map.webp?v=20270101x1",alt:"Mapa em pixel art do planeta Elysius: o continente de Helikon a oeste e as montanhas de Dragons Peak a leste"},
    typhon:{name:"Terras de Typhon",title:"Terras de Typhon",w:480,h:300,img:"assets/explore/typhon-map.webp?v=20270101x1",alt:"Mapa em pixel art das Terras de Typhon"},
    kyklos:{name:"Kyklos",title:"Arquipélago de Kyklos",w:480,h:412,img:"assets/explore/kyklos-map.webp?v=0",alt:"Mapa em pixel art do arquipélago de Kyklos"}};
  const mapOf=id=>REGIONS[id]?.map||"elysius";
  const START="altamuralha";

  /* Terrenos: custo de Vida por passo e o que costuma ter */
  const TERRAIN={
    path:{label:"Trilha",cost:1,ev:{poke:25,item:20,none:50,hazard:5}},
    grass:{label:"Mato alto",cost:1,ev:{poke:55,item:12,none:28,hazard:5}},
    flower:{label:"Campo florido",cost:1,ev:{poke:45,item:20,none:32,hazard:3}},
    sand:{label:"Areia",cost:1,ev:{poke:30,item:30,none:35,hazard:5}},
    tree:{label:"Mata fechada",cost:2,ev:{poke:42,item:23,none:28,hazard:7}},
    rock:{label:"Pedras",cost:2,ev:{poke:30,item:35,none:25,hazard:10}},
    water:{label:"Água",cost:2,ev:{poke:50,item:15,none:30,hazard:5}},
    cave:{label:"Caverna",cost:2,ev:{poke:45,item:25,none:20,hazard:10}},
    cloud:{label:"Penhasco",cost:2,ev:{poke:40,item:20,none:28,hazard:12}},
    snow:{label:"Neve funda",cost:3,ev:{poke:35,item:20,none:30,hazard:15}},
    lava:{label:"Rocha vulcânica",cost:3,ev:{poke:38,item:24,none:23,hazard:15}},
    tech:{label:"Ruas de metal",cost:1,ev:{poke:35,item:30,none:30,hazard:5}}
  };
  const T_ICON={path:"path",grass:"grass",flower:"flower",sand:"sand",tree:"tree",rock:"rock",water:"wave",cave:"cave",cloud:"cloud",snow:"snow",lava:"lava",tech:"tech"};
  const T_PREFER={lava:["Fire","Dragon","Rock"],tech:["Electric","Steel"],water:["Water","Ice"],cave:["Rock","Ghost","Dark","Steel"],tree:["Bug","Grass"],cloud:["Flying","Dragon"],snow:["Ice"],flower:["Fairy","Bug","Grass"],rock:["Rock","Ground","Fighting"],sand:["Ground","Water"]};
  const HAZARD={
    path:["Uma ponte de cordas balançou e você quase caiu.","Você torceu o pé numa raiz."],
    grass:["Um enxame de Beedrill passou zunindo: você correu.","Espinhos escondidos no mato arranharam suas pernas."],
    flower:["O pólen te deu uma crise de espirros."],
    sand:["A maré subiu de repente e te arrastou."],
    tree:["Um galho podre caiu nas suas costas.","Você se perdeu e andou em círculos."],
    rock:["Pedras rolaram do alto: você se protegeu como pôde.","Você escorregou num paredão."],
    water:["A correnteza te puxou: você nadou de volta com esforço."],
    cave:["Você bateu a cabeça numa estalactite.","Um desabamento bloqueou o caminho e você teve de cavar."],
    cloud:["Uma rajada de vento te jogou contra as pedras."],
    snow:["Você afundou na neve até a cintura.","Uma nevasca curta te gelou até os ossos."],
    lava:["Uma rocha cedeu e o calor da lava queimou suas botas.","Uma chuva de cinzas quentes te obrigou a se abrigar."],
    tech:["Um drone de segurança te seguiu e disparou um alarme.","Uma porta automática travou e você teve que dar a volta."]
  };
  /* ---------- Clima e hora do dia ----------
     A hora é a do relógio de verdade; o clima de cada região muda a cada
     2 horas reais. Os dois mudam quais Pokémon aparecem, o custo de andar,
     os perigos e o clima da batalha na Arena. */
  const WEATHER={
    clear:{label:"Céu limpo",ico:"☀️",types:["Fire","Grass","Ground"],battle:"sun",item:6,tip:"Mais Pokémon de Fogo, Planta e Terra, e mais itens no chão."},
    rain:{label:"Chuva",ico:"🌧️",types:["Water","Electric","Bug"],battle:"rain",cost:{rock:1,cloud:1},tip:"Água, Elétrico e Inseto aparecem mais. Pedras e penhascos escorregam (+1 Vida)."},
    fog:{label:"Neblina",ico:"🌫️",types:["Ghost","Psychic","Fairy"],hazard:5,fog:true,tip:"Fantasma, Psíquico e Fada. Você só enxerga a casa onde pisa, e há mais perigos."},
    wind:{label:"Ventania",ico:"🌬️",types:["Flying","Dragon"],cost:{cloud:1,tree:1},tip:"Voadores e Dragões aparecem mais. Penhascos e mata fechada custam +1."},
    snow:{label:"Nevasca",ico:"❄️",types:["Ice"],battle:"snow",cost:{snow:1,path:1,grass:1},hazard:4,tip:"Pokémon de Gelo aparecem mais. Neve, trilha e mato custam +1."},
    sand:{label:"Ventos de areia",ico:"🏜️",types:["Ground","Rock","Steel"],battle:"sand",cost:{sand:1},hazard:3,tip:"Terra, Pedra e Aço aparecem mais. Areia custa +1."}
  };
  const REGION_WX={sylphora:{clear:4,rain:4,fog:2,wind:1},nerona:{clear:4,rain:4,wind:3,fog:1},altamuralha:{clear:4,wind:3,rain:2,fog:1,sand:1},frostrine:{snow:5,fog:2,clear:2,wind:1},aelora:{wind:4,clear:3,fog:2,snow:1},typhon:{clear:5,sand:2,fog:1},lethe:{sand:4,clear:4,wind:2},neoastra:{clear:6,rain:2,fog:1},
    hydralis:{fog:4,rain:4,clear:2},erebos:{fog:5,rain:3,clear:2},asphodel:{fog:5,clear:3,wind:1},oneiros:{clear:5,fog:3,wind:1},drakonthea:{snow:4,wind:4,clear:3},charis:{clear:6,rain:2,fog:1},chalybe:{wind:4,clear:4,rain:2},agon:{sand:3,clear:6},pinaculo:{clear:6,wind:3},khrysalis:{clear:5,rain:3,fog:1}};
  const TOD={day:{label:"Dia",ico:"🌤️"},dusk:{label:"Entardecer",ico:"🌇",types:["Normal","Fire"]},night:{label:"Noite",ico:"🌙",types:["Ghost","Dark","Psychic"],hazard:3}};
  function timeOfDay(){if(gm.on&&gm.tod)return gm.tod;const h=new Date().getHours();return h>=19||h<6?"night":h>=17?"dusk":"day";}
  function weatherNow(){
    const x=X();x.wx=x.wx||{};const id=x.region;let w=x.wx[id];
    if(!w||!WEATHER[w.kind]||Date.now()>w.until){
      // o mesmo clima para todo mundo: depende só da região e do bloco de 2 horas
      const blk=Math.floor(Date.now()/72e5);let hs=2166136261;for(const ch of `${id}|${blk}`)hs=Math.imul(hs^ch.charCodeAt(0),16777619);hs=Math.imul(hs^(hs>>>15),2246822519);hs^=hs>>>13;
      const tab=REGION_WX[id]||{clear:1},tot=Object.values(tab).reduce((a,b)=>a+b,0);let r=(hs>>>0)/4294967296*tot,kind="clear";
      for(const [k,n] of Object.entries(tab)){r-=n;if(r<=0){kind=k;break;}}
      w=x.wx[id]={kind,until:(blk+1)*72e5};save();
    }
    return w.kind;
  }
  const cond=()=>{const wk=weatherNow(),tk=timeOfDay();return {wk,tk,w:WEATHER[wk],t:TOD[tk]};};
  const FD=k=>!!window.hhFood?.has(k);
  const costOf=k=>{const c=(TERRAIN[k]?.cost||1)+(cond().w.cost?.[k]||0);return FD("folego")?c/2:c;};
  const condChip=(cls="")=>{const c=cond();return `<span class="ex7-cond ${cls} wx-${c.wk} tod-${c.tk}" title="${esc(c.w.tip)}${c.t.types?` · ${c.t.label}: ${c.t.types.map(t=>TYPE_PT[t]).join(", ")} aparecem mais`:""}">${c.t.ico} ${c.t.label} · ${c.w.ico} ${c.w.label}</span>`;};

  /* ---------- Chefes de área: um Pokémon forte e único em cada área.
     Aparece quando o grupo explora a área (80% das casas) e volta 3 dias depois de vencido. */
  const BOSSES={sylphora:{bosque:"florges",clareira:"amoonguss",copa:"yanmega",riacho:"trevenant",fundo:"ludicolo"},
    nerona:{praia:"carracosta",recifes:"toxapex",falesias:"gyarados",grutas:"jellicent",fundo:"milotic",naufragio:"dhelmise"},
    altamuralha:{trilhas:"conkeldurr",vale:"staraptor",quartzo:"aggron",rio:"swampert",encostas:"venusaur",fundo:"kingdra"},
    frostrine:{floresta:"weavile",encostas:"avalugg",lago:"lapras",fundo:"walrein"},
    aelora:{escarpas:"salamence",ninho:"dragonite",cume:"metagross"},
    typhon:{encostas:"magmortar",magma:"coalossal",obsidiana:"houndoom",cratera:"volcarona"},
    lethe:{dunas:"flygon",oasis:"hippowdon",tempestades:"garchomp",ruinas:"runerigus",fundo:"golurk"},
    neoastra:{avenidas:"magnezone",usina:"electivire",laboratorios:"porygon-z",porto:"lanturn",fundo:"eelektross"},
    hydralis:{cais:"drapion",pantano:"dragalge"},
    erebos:{mata:"zoroark",veias:"incineroar"},
    asphodel:{campos:"polteageist",mausoleus:"dusknoir"},
    oneiros:{dunas:"hatterene",cristais:"reuniclus"},
    drakonthea:{picos:"dragapult",ossada:"goodra"},
    charis:{lago:"primarina",gigantes:"grimmsnarl"},
    chalybe:{vigia:"corviknight",minas:"archaludon"},
    agon:{arenas:"annihilape",canion:"kommo-o"},
    pinaculo:{jardins:"blissey",topo:"slaking"},
    khrysalis:{cerejeiras:"frosmoth",nectar:"vikavolt"}};
  const BOSS_BACK=3*24*60*60*1000;
  const bossKey=(e)=>`${e.region}:${e.area}`;
  function bossRecord(e){const x=X();x.bosses=x.bosses||{};return x.bosses[bossKey(e)]||null;}
  function bossAsleep(e){const r=bossRecord(e);return r&&Date.now()-r.at<BOSS_BACK;}
  const explored=e=>{const all=e.tiles.filter(t=>!t.start).length,dn=e.tiles.filter(t=>!t.start&&t.done).length;return {all,dn,pct:dn/Math.max(1,all)};};
  function checkBoss(){
    const e=exp();if(!e||e.world||e.boss||bossAsleep(e)||!BOSSES[e.region]?.[e.area])return;
    if(explored(e).pct<.8)return;
    let best=-1,bd=-1;e.tiles.forEach((t,i)=>{if(t.start||i===e.pos)return;const d=dist(i,e.pos);if(d>bd){bd=d;best=i;}});
    if(best<0)return;
    e.boss={tile:best,species:BOSSES[e.region][e.area],done:false};e.tiles[best].seen=true;
    log(`O chão tremeu… O chefe de ${area().name} acordou!`,"poke");sfx("encounter");save();
    queueEv({kind:"boss-alert",species:e.boss.species});
  }
  function queueEv(ev){if(ui.ev){(ui.q=ui.q||[]).push(ev);}else{ui.ev=ev;}render();}

  /* Itens que dá para achar (Bolsa da ficha); alguns são da região */
  const LOOT=[["poke-ball",22,1,3],["great-ball",8,1,1],["potion",20,1,2],["super-potion",8,1,1],["antidote",7,1,1],["paralyze-heal",6,1,1],["awakening",5,1,1],["burn-heal",5,1,1],["ice-heal",4,1,1],["oran-berry",12,1,3],["sitrus-berry",5,1,1],["revive",3,1,1],["escape-rope",3,1,1],["ether",3,1,1]];
  const REGION_LOOT={
    sylphora:["miracle-seed","leaf-stone","silver-powder","big-root","tiny-mushroom"],
    nerona:["mystic-water","water-stone","pearl","shoal-salt","heart-scale"],
    altamuralha:["hard-stone","everstone","moon-stone","soft-sand","smooth-rock"],
    frostrine:["never-melt-ice","ice-stone","icy-rock","snowball"],
    aelora:["dragon-fang","dragon-scale","sharp-beak","star-piece"],
    typhon:["charcoal","fire-stone","heat-rock","hard-stone"],
    lethe:["soft-sand","smooth-rock","sun-stone","rare-bone"],
    neoastra:["magnet","thunder-stone","metal-coat","cell-battery"],
    hydralis:["black-sludge", "toxic-orb", "poison-barb"],
    erebos:["black-glasses", "dusk-stone", "razor-claw"],
    asphodel:["spell-tag", "reaper-cloth", "dusk-stone"],
    oneiros:["twisted-spoon", "odd-incense", "dawn-stone"],
    drakonthea:["dragon-fang", "dragon-scale", "icy-rock"],
    charis:["fairy-feather", "shiny-stone", "dawn-stone"],
    chalybe:["metal-coat", "iron-ball", "rocky-helmet"],
    agon:["black-belt", "muscle-band", "focus-sash"],
    pinaculo:["silk-scarf", "big-nugget", "star-piece"],
    khrysalis:["silver-powder", "sun-stone", "shiny-stone"]
  };

  /* ---------- estado (fica na ficha: state.trainer.explore) ---------- */
  const trainer=()=>typeof ensureTrainerData==="function"?ensureTrainerData():(state.trainer||(state.trainer={}));
  function X(){
    const t=trainer();
    if(!t.explore||typeof t.explore!=="object")t.explore={};
    const x=t.explore;
    if(!REGIONS[x.region])x.region=START;
    if(!Array.isArray(x.known))x.known=["sylphora","nerona","altamuralha"];
    if(!x.known.includes(x.region))x.known.push(x.region);
    if(x.hp==null){x.hp=maxHp();x.at=Date.now();}
    return x;
  }
  const lifeAttr=()=>{try{return typeof trainerAttributeValue==="function"?trainerAttributeValue("life"):Number(trainer().attributes?.life||50);}catch(e){return 50;}};
  const maxHp=()=>Math.max(10,Math.round((lifeAttr()||50)*(1-(window.hhFrost?.api?.corte?.(trainer().explore)||0))));
  const REGEN_MS=60*60*1000; // Vida toda em 1 hora real
  /* Modo Mestre (botão escondido no canto inferior direito, com senha):
     fica só neste navegador, não vai para o save da ficha. */
  const GM_HASH="c7ae5fbf96304197001a1ab280a85cdc9ea527612093035d3b7c4e5c371157f9";
  const gm=(()=>{try{return Object.assign({on:false,life:true,cool:true},JSON.parse(localStorage.getItem("hh_explore_gm")||"{}"));}catch(e){return {on:false,life:true,cool:true};}})();
  const gmSave=()=>{try{localStorage.setItem("hh_explore_gm",JSON.stringify(gm));}catch(e){}};
  const gmLife=()=>gm.on&&gm.life,gmCool=()=>gm.on&&gm.cool;
  function hpNow(){
    if(gmLife())return maxHp();
    const x=X(),mx=maxHp();
    const h=Number(x.hp||0)+(Date.now()-Number(x.at||Date.now()))/REGEN_MS*mx;
    return clamp(h,0,mx);
  }
  function setHp(v){const x=X();x.hp=gmLife()?maxHp():clamp(v,0,maxHp());x.at=Date.now();save();}
  function fullIn(){const mx=maxHp(),h=hpNow();return h>=mx?0:Math.ceil((mx-h)/mx*REGEN_MS);}
  const fmtTime=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60);return m>=60?`${Math.floor(m/60)}h${String(m%60).padStart(2,"0")}`:`${m}:${String(s%60).padStart(2,"0")}`;};
  const region=()=>REGIONS[X().region];
  const known=id=>X().known.includes(id);

  /* ---------- senha da região ---------- */
  const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  async function sha(s){
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
  }
  async function tryPassword(text){
    const h=await sha("helikon:"+norm(text));
    return Object.values(REGIONS).find(r=>r.hash&&r.hash===h)||null;
  }

  /* ---------- Acampamento: comer e dormir (cada um 1 vez por hora real) ---------- */
  const COOL=REGEN_MS;
  const invItems=()=>{const t=trainer();return Array.isArray(t.inventory?.items)?t.inventory.items:[];};
  const FOOD_RX=/comida|ra[çc][ãa]o|lanche|sandu[íi]che|refei[çc][ãa]o|marmita|p[ãa]o\b|fruta|carne|peixe|bolo|biscoito|chocolate|ma[çc][ãa]|onigiri|curry|sopa|ensopado|mantimento|provis/i;
  function foods(){
    return invItems().filter(i=>Number(i.qty||0)>0&&(i.key==="food"||FOOD_RX.test(i.name||""))&&!/^Prato do Chalé/.test(i.desc||"")&&!/pok[eé]\s*mon|pokefood|pok[eé]food/i.test(`${i.name} ${i.key||""}`)).map(i=>{
      const m=String(i.desc||"").match(/(\d+)\s*%\s*d[ae]\s*Vida/i);
      return {i,pct:m?clamp(Number(m[1]),5,100):i.key==="food"?30:25};
    });
  }
  const NO_GEAR={pct:10,hp:2};
  function restOptions(){
    const out=invItems().filter(i=>Number(i.qty||0)>0&&i.rest&&Number(i.rest.pct||0)>0).map(i=>({id:i.id,name:i.name,pct:Number(i.rest.pct||0),hp:i.rest.hp==null?0:Number(i.rest.hp||0),icon:"tent"}));
    out.push({id:"none",name:"Sem equipamento",pct:NO_GEAR.pct,hp:NO_GEAR.hp,icon:"heart"});
    const bo=window.hhEquip?.passivo("sono")||0;if(bo)for(const o of out)o.pct=Math.min(100,o.pct+bo);return out.sort((a,b)=>b.pct-a.pct);
  }
  const hasKit=()=>invItems().some(i=>Number(i.qty||0)>0&&/kit de acampamento/i.test(i.name||""));
  const coolLeft=k=>{if(gmCool())return 0;const at=Number(X()[k]||0);return at?Math.max(0,at+COOL-Date.now()):0;};
  function eat(id){
    if(coolLeft("eatAt")){toast(`Você já comeu nesta hora. Próxima refeição em ${fmtTime(coolLeft("eatAt"))}.`);return;}
    const f=foods().find(x=>x.i.id===id);if(!f)return;
    const before=hpNow(),gain=Math.ceil(maxHp()*f.pct/100);
    setHp(before+gain);X().eatAt=Date.now();
    f.i.qty=Math.max(0,Number(f.i.qty||0)-1);
    const got=Math.round(hpNow()-before);
    if(FR?.dentro())FR.comeu();log(`Você comeu ${f.i.name}: +${got} Vida.`,"good");sfx("heal");save();hhFichaDepois();
    ui.camp=null;toast(`🍖 ${f.i.name}: +${got} Vida.`);render();
  }
  function sleep(id,op){
    if(!op&&FR?.dentro()&&X().exp?.world){toast("Em Frostrine só dá para descansar na barraca, perto do fogo.");ui.camp=null;render();FR.menu();return;}
    if(coolLeft("restAt")){toast(`Você já descansou nesta hora. Próximo descanso em ${fmtTime(coolLeft("restAt"))}.`);return;}
    const o=op||restOptions().find(x=>x.id===id);if(!o)return;
    const before=hpNow();setHp(before+Math.ceil(maxHp()*o.pct/100));X().restAt=Date.now();
    const got=Math.round(hpNow()-before);
    const e=exp();let extra="";
    if(e&&o.hp){team().forEach(p=>{const h=e.teamHp[p.id];if(h&&!h.fainted){const mx=Math.max(1,Number(p.maxHp||p.stats?.hp||50));h.pct=Math.min(1,h.pct+o.hp/mx);}});extra=` · Pokémon +${o.hp} HP`;}
    // descansar também levanta quem desmaiou na exploração (com metade do que a barraca recupera)
    const back=[];
    if(e)team().forEach(p=>{const h=e.teamHp[p.id];if(h?.fainted){h.fainted=false;h.status="";h.pct=Math.max(.05,Math.min(1,o.pct/200));back.push(`${p.name} (${Math.round(h.pct*100)}%)`);}});
    if(back.length)extra+=` · Voltaram a ficar de pé: ${back.join(", ")}`;
    if(hasKit()){team().forEach(p=>{p.happiness=Math.min(255,Number(p.happiness||0)+5);});extra+=" · +5 Felicidade (Kit de Acampamento)";}
    log(`Você descansou (${o.name}): +${got} Vida${extra}.`,"good");sfx("heal");save();hhFichaDepois();
    ui.camp=null;toast(`⛺ Descanso: +${got} Vida${extra}.`);render();
  }
  function campModal(){
    const downN=teamState().filter(x=>x.fainted).length;
    const tab=ui.camp,eL=coolLeft("eatAt"),rL=coolLeft("restAt"),mx=maxHp(),h=hpNow();
    const fl=foods(),ro=restOptions(),kit=hasKit();
    const F8=window.hhFood,dl=F8?.list()||[],dishes=dl.length?`<p class="ex7-hint">Pratos do Chalé: sem espera, até 2 efeitos juntos.</p><div class="ex7-camplist">${dl.map(({q,n})=>`<button type="button" class="ex7-campopt" data-ex="dish" data-v="${q.id}"><span class="ex7-campico">${W8()?.art?`<img src="${W8().art("ic_"+q.id)}" alt="" width="34" height="34" style="image-rendering:pixelated">`:""}</span><span><b>${esc(q.n)} ×${n}</b><small>${esc(F8.text(q))}</small></span></button>`).join("")}</div>`:"";
    const body=tab==="eat"
      ?dishes+(eL?`<p class="ex7-cool">Você já comeu nesta hora. Próxima refeição em <b>${fmtTime(eL)}</b>.</p>`:"")+
       (fl.length?`<div class="ex7-camplist">${fl.map(f=>{const g=Math.min(Math.ceil(mx*f.pct/100),Math.ceil(mx-h));return `<button type="button" class="ex7-campopt" data-ex="eat" data-v="${esc(f.i.id)}" ${eL?"disabled":""}><span class="ex7-campico">${px("meat",28)}</span><span><b>${esc(f.i.name)}</b><small>+${f.pct}% da Vida (+${g}) · você tem ×${Number(f.i.qty)}</small></span></button>`;}).join("")}</div>`
        :`<p class="ex7-empty">Nenhuma comida no Inventário de Viagem. Compre <b>Comida Comum</b> na loja (Inventário → Loja).</p>`)
      :(rL?`<p class="ex7-cool">Você já descansou nesta hora. Próximo descanso em <b>${fmtTime(rL)}</b>.</p>`:"")+
       `<div class="ex7-camplist">${ro.map(o=>`<button type="button" class="ex7-campopt" data-ex="sleep" data-v="${esc(o.id)}" ${rL?"disabled":""}><span class="ex7-campico">${px(o.icon,28)}</span><span><b>${esc(o.name)}</b><small>+${o.pct}% da Vida${o.hp?` · Pokémon da expedição +${o.hp} HP`:""}${downN?` · <b>levanta ${downN} desmaiado${downN>1?"s":""} (${Math.max(5,Math.round(o.pct/2))}% do HP)</b>`:""}${o.id==="none"?"":" · não é gasta"}</small></span></button>`).join("")}</div>
       ${kit?`<p class="ex7-hint">🔥 Kit de Acampamento: o time ganha +5 de Felicidade ao descansar.</p>`:""}`;
    return `<div class="ex7-modal" role="dialog" aria-label="Acampamento"><div class="ex7-card ex7-camp">
      <div class="ex7-camptabs"><button type="button" class="${tab==="eat"?"on":""}" data-ex="camp" data-v="eat">${px("meat",18)} Comer</button><button type="button" class="${tab==="rest"?"on":""}" data-ex="camp" data-v="rest">${px("tent",18)} Descansar</button></div>
      <p class="ex7-hint">Cada um pode ser feito <b>1 vez por hora</b>. Vida agora: <b>${Math.floor(h)}/${mx}</b>.</p>
      ${body}
      <button type="button" class="ex7-btn ghost" data-ex="camp-close">Fechar</button></div></div>`;
  }
  function campBtns(){
    const e=coolLeft("eatAt"),r=coolLeft("restAt");
    return `<div class="ex7-campbtns"><button type="button" class="ex7-campbtn${e?" cd":""}" data-ex="camp" data-v="eat" title="${e?`Próxima refeição em ${fmtTime(e)}`:"Comer: recupera Vida (1 vez por hora)"}">${px("meat",18)}<span>${e?fmtTime(e):"Comer"}</span></button><button type="button" class="ex7-campbtn${r?" cd":""}" data-ex="camp" data-v="rest" title="${r?`Próximo descanso em ${fmtTime(r)}`:"Descansar com barraca ou manta (1 vez por hora)"}">${px("tent",18)}<span>${r?fmtTime(r):"Descansar"}</span></button></div>`;
  }

  /* ---------- Equipe ---------- */
  const team=()=>(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").slice(0,6);
  const pImg=p=>{try{return (typeof displayPokemonImage==="function"?displayPokemonImage(p):"")||p.imageUrl||"";}catch(e){return p.imageUrl||"";}};
  const teamAvg=()=>{const t=team();return t.length?Math.round(t.reduce((a,p)=>a+Number(p.level||1),0)/t.length):10;};
  function teamState(){
    const e=X().exp;return team().map(p=>{const h=e?.teamHp?.[p.id];return {p,pct:h?h.pct:1,fainted:h?!!h.fainted:false};});
  }

  /* ---------- expedição ---------- */
  const W=7,H=5;
  function newExpedition(areaId){
    const r=region(),a=r.areas.find(x=>x.id===areaId);if(!a)return;
    const bag=[];Object.entries(a.tiles).forEach(([k,n])=>{for(let i=0;i<n;i++)bag.push(k);});
    const tiles=[];
    for(let i=0;i<W*H;i++)tiles.push({k:pick(bag),seen:false,done:false});
    // terrenos parecidos juntos: cada casa copia um vizinho às vezes
    for(let pass=0;pass<2;pass++)for(let i=0;i<tiles.length;i++){if(Math.random()<.35){const n=neighbors(i);tiles[i].k=tiles[pick(n)].k;}}
    const start=(H-1)*W+Math.floor(W/2);
    tiles[start]={k:"path",seen:true,done:true,start:true};
    // um lugar especial escondido longe da entrada
    const far=tiles.map((t,i)=>i).filter(i=>dist(i,start)>=4);
    const sp=pick(far);tiles[sp].special=pick(["nest","chest","spring"]);
    neighbors(start).forEach(i=>tiles[i].seen=true);
    const c=cond();
    X().exp={region:r.id,area:a.id,tiles,pos:start,teamHp:{},log:[{t:`Você entrou em ${a.name}. ${c.t.label}, ${c.w.label.toLowerCase()}: ${c.w.tip}`,c:"info"}],found:[],caught:[],steps:0,at:Date.now()};
    save();
  }
  function neighbors(i){const x=i%W,y=Math.floor(i/W),o=[];if(x>0)o.push(i-1);if(x<W-1)o.push(i+1);if(y>0)o.push(i-W);if(y<H-1)o.push(i+W);return o;}
  function dist(a,b){return Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W));}
  const exp=()=>{const e=X().exp;return e&&e.region===X().region&&(e.world||region().areas.some(a=>a.id===e.area))?e:null;};
  /* lugares do mundo que não são uma área de exploração */
  const FUNDO=()=>({id:"fundo",name:W8().cur.name,types:W8().cur.types||["Water"],scene:"ocean",dive:true,tiles:{}});
  const PLACES={fundo:FUNDO,naufragio:FUNDO,cidade:r=>({id:"cidade",name:r.name,types:[],scene:"city",tiles:{}}),castelo:()=>({id:"castelo",name:"Castelo de Frostrine",types:["Ghost","Ice","Dark"],scene:"temple",dusk:true,tiles:{}}),rota:()=>({id:"rota",name:"Rota do Dragão",types:["Normal","Flying","Dragon"],scene:"sky",tiles:{}})};
  const area=()=>{const e=exp();return e?region().areas.find(a=>a.id===e.area)||PLACES[e.area]?.(region())||null:null;};
  function log(t,c="info"){const e=exp();if(!e)return;e.log.unshift({t,c});e.log=e.log.slice(0,30);}
  function endExpedition(msg){
    const e=X().exp;
    if(e?.world&&W8()&&FR?.dentro()&&!gm.on)return FR.cai(msg);
    if(e?.world&&W8()){const ac=ACA?.volta(X().region);if(ac)msg="Você apagou. Quando abriu os olhos, alguém tinha deixado você no seu acampamento.";e.teamHp={};e.boss=null;ui.ev=null;ui.q=[];log(msg||"Você voltou para a cidade.","info");save();render();const c=ac||W8().center[X().region];W8().enter(c[0],c[1],c[2],"up").then(()=>{if(msg)W8().say("",[msg]);});return e;}
    if(e?.group&&window.hhMesa?.joined())window.hhMesa.prpc("hh_exp_leave",{p_exp:e.group.id}).catch(()=>{});
    X().exp=null;save();
    ui.view="map";ui.ev=null;
    if(msg)toast(msg);
    render();
    return e;
  }

  /* ---------- andar ---------- */
  async function step(i){
    const e=exp();if(!e||ui.busy||ui.ev)return;
    if(i===e.pos)return;
    if(!neighbors(e.pos).includes(i)){toast("Ande uma casa por vez (para cima, baixo ou para os lados).");return;}
    const t=e.tiles[i],cost=costOf(t.k),C=cond();
    const h=hpNow();
    if(h<cost){toast(`Sem Vida para andar (${TERRAIN[t.k].label} custa ${cost}). Cheia em ${fmtTime(fullIn())}.`);sfx("error");return;}
    setHp(h-cost);
    const from=e.pos,d=i-from;ui.face=d===1?"right":d===-1?"left":d>1?"down":"up";
    const look=C.w.fog?[i]:[i,...neighbors(i)];
    const revealed=look.filter(n=>!e.tiles[n].seen);
    e.pos=i;e.steps++;t.seen=true;look.forEach(n=>e.tiles[n].seen=true);
    ui.walk={from,to:i,revealed};
    sfx("select");
    // amizade, creche e ovos andam junto
    try{for(const m of window.hhLife?.onStep(team(),cost,weatherNow())||[]){
      if(m.kind==="egg-ready")log("A creche mandou avisar: apareceu um ovo! Pegue na tela do mapa.","good");
      if(m.kind==="hatch")(ui.q=ui.q||[]).push({kind:"hatch",egg:m.egg});
    }}catch(err){console.error(err);}
    groupSync(true);
    if(t.start){log("Você voltou à entrada.");save();render();return;}
    if(e.boss&&e.boss.tile===i&&!e.boss.done){save();await bossEncounter(t);return;}
    const first=!t.done;t.done=true;
    if(t.special&&!t.specialDone){t.specialDone=true;save();await special(t);checkBoss();return;}
    const base=first?TERRAIN[t.k].ev:{poke:15,item:0,none:85,hazard:0};
    const evs={...base};if(first){evs.hazard=(evs.hazard||0)+(C.w.hazard||0)+(C.t.hazard||0);evs.item=(evs.item||0)+(C.w.item||0);}
    let r=R(1,100),kind="none";
    for(const [k,w] of Object.entries(evs)){r-=w;if(r<=0){kind=k;break;}}
    save();
    if(kind==="poke")await encounter(t);
    else if(kind==="item")foundItem(t);
    else if(kind==="hazard")hazard(t);
    else{log(first?`${TERRAIN[t.k].label}: nada por aqui.`:`${TERRAIN[t.k].label}: caminho conhecido.`,"none");render();}
    if(first)checkBoss();
  }
  function hazard(t){
    const n=R(2,5)+(t.k==="snow"?2:0);
    const h=hpNow()-n;setHp(h);
    const txt=pick(HAZARD[t.k]||HAZARD.path);
    log(`${txt} −${n} Vida.`,"bad");sfx("hit");
    if(h<=0){endExpedition("Você desmaiou de cansaço e foi levado de volta para a cidade.");return;}
    ui.ev={kind:"hazard",text:txt,n};render();
  }

  /* ---------- itens ---------- */
  const CATALOG=()=>typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG:null;
  const isBag=slug=>typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(slug);
  function itemName(slug){return (isBag(slug)?BAG_CONSUMABLE_BY_SLUG.get(slug)?.name:null)||CATALOG()?.get(slug)?.name||slug.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");}
  function giveItem(slug,n){
    if(isBag(slug)){setBagQuantity(slug,bagQuantity(slug)+n,{render:false,save:false});return true;}
    if(window.hhItemsUI?.addOfficial?.(slug,n))return true;   // o mesmo caminho do Chalé: tudo cai na mesma Mochila
    const it=CATALOG()?.get(slug);
    const t=trainer();t.inventory=t.inventory||{};const I=t.inventory;I.items=I.items||[];
    const name=it?.name||itemName(slug);
    const ex=I.items.find(x=>String(x.name).toLowerCase()===name.toLowerCase());
    if(ex)ex.qty=Number(ex.qty||0)+n;
    else I.items.push({id:"it"+Math.random().toString(36).slice(2,9),name,icon:/stone|everstone/.test(slug)?"📦":"💎",category:/stone|scale|pearl|piece|salt|heart/.test(slug)?"other":"held",qty:n,price:Number(it?.cost||0),desc:it?.description||"Encontrado na exploração.",apiName:slug});
    return true;
  }
  /* sorteio de achados (tabelas em loot-v8.js): não repete os últimos e melhora com o grupo por perto */
  const luck=()=>{const n=W8()?.cur?(W8().peers||[]).filter(o=>o.map===W8().cur.id).length:0;return Math.min(3,n)*.25+(weatherNow()==="clear"?.1:0)+(FD("sorte")?.5:0);};
  function rollLoot(source=false,types=[]){
    const src=source===true?"chest":source||"ground";
    if(src==="ground"&&Math.random()<.1)return {money:R(4,14)*50};
    const x=X();x.lastLoot=Array.isArray(x.lastLoot)?x.lastLoot:[];
    const l=window.hhLoot?hhLoot.roll({source:src,region:region().id,types,luck:luck(),avoid:x.lastLoot,ok:k=>isBag(k)||!!CATALOG()?.has(k)}):{slug:"potion",n:1,tier:"c"};
    x.lastLoot.push(l.slug);x.lastLoot=x.lastLoot.slice(-10);return l;
  }
  /* dá os achados e mostra o treinador erguendo o primeiro */
  function gain(source,n=1,{types=[],text="Você achou",quiet=false}={}){
    const L=[];for(let i=0;i<n;i++){const l=rollLoot(source,types);if(l.money){const tr=trainer();tr.money=Number(tr.money||0)+l.money;L.push({money:l.money,name:`₽ ${l.money.toLocaleString("pt-BR")}`});}else{giveItem(l.slug,l.n);L.push({...l,name:itemName(l.slug)});}}
    const e=exp(),nm=l=>l.money?l.name:`${l.name} ×${l.n}`;L.forEach(l=>e?.found.push(l.money?{name:l.name,n:1,money:true}:{slug:l.slug,name:l.name,n:l.n}));if(e)e.found=e.found.slice(-60);
    log(`${text} ${L.map(nm).join(", ")}.`,"good");save();hhFichaDepois();
    if(!quiet)showGot(L,text);return L;
  }
  function showGot(L,text="Você achou"){
    if(!L.length)return;const nm=l=>l.money?l.name:`${l.name} ×${l.n}`,best=[...L].sort((a,b)=>"cure".indexOf(b.tier||"c")-"cure".indexOf(a.tier||"c"))[0],im=new Image();if(best.slug)im.src=itemSprite(best.slug);
    const lines=[`${text} ${nm(best)}!${best.tier==="e"?" Que sorte! Achado épico!":best.tier==="r"?" Achado raro!":""}`];const rest=L.filter(l=>l!==best);if(rest.length)lines.push(`E também: ${rest.map(nm).join(", ")}.`);
    W8().got(best.slug?im:null,lines,null,[best,...rest].map(l=>({img:l.slug?itemSprite(l.slug):"",nome:l.money?l.name:l.name,n:l.money?0:l.n,tier:l.tier||"c",money:!!l.money})));
  }
  function foundItem(t,rich=false){
    if(exp()?.world){gain(rich?"chest":t?.k==="water"?"water":"ground",rich?2:1);return;}
    const l=rollLoot(rich);
    const e=exp();
    if(l.money){const tr=trainer();tr.money=Number(tr.money||0)+l.money;log(`Você achou ₽ ${l.money.toLocaleString("pt-BR")} perdidos no chão.`,"good");e.found.push({name:`${l.money.toLocaleString("pt-BR")}`,n:1,money:true});ui.ev={kind:"money",n:l.money};}
    else{giveItem(l.slug,l.n);const name=itemName(l.slug);log(`Você achou ${name} ×${l.n}.`,"good");e.found.push({slug:l.slug,name,n:l.n});ui.ev={kind:"item",slug:l.slug,name,n:l.n,bag:isBag(l.slug)};}
    sfx("coin");save();hhFichaDepois();render();
  }
  async function special(t){
    if(t.special==="chest"){log("Um baú antigo, meio enterrado!","good");if(exp()?.world){gain("chest",R(2,3),{text:"No baú tinha"});shareFind("abriu um baú");}else foundItem(t,true);return;}
    if(t.special==="clam"){gain("clam",1,{text:"Dentro da ostra tinha"});shareFind("abriu uma ostra");return;}
    if(t.special==="spring"){
      const e=exp();team().forEach(p=>{const h=e.teamHp[p.id];if(h&&!h.fainted)h.pct=Math.min(1,h.pct+.5);});
      setHp(hpNow()+Math.ceil(maxHp()*.25));
      log("Uma fonte de água cristalina: o time recuperou 50% do HP e você, 25% da Vida.","good");sfx("heal");
      ui.ev={kind:"spring"};render();return;
    }
    if(t.special==="nest"){log("Um ninho! Algo raro vive aqui…","good");await encounter(t,{nest:true});}
  }

  /* ---------- encontro ---------- */
  const FXK={grass:"grass",flower:"flower",snow:"snow",cave:"cave",water:"water",sand:"sand",tech:"tech",lava:"lava"};
  const cover=k=>window.hhEncFx&&exp()?.world?hhEncFx.cover(k):null,reveal=()=>window.hhEncFx?.reveal();
  async function encounter(t,{nest=false,fish=0}={}){
    const r=region(),a=area(),S=window.hhArenaSurvival;
    if(!S?.makeWild){log("A trilha está calma (a Arena ainda não carregou).","none");render();return;}
    const world=!!exp()?.world;ui.busy=true;
    // "!" em cima da cabeça, como nos jogos, antes do Pokémon aparecer
    ui.alert=true;if(!world)render();sfx("select");await wait(fish?250:world?480:650);ui.alert=false;
    let fx=null;if(world){sfx("encounter");fx=cover(FXK[t.k]||"grass");}else{ui.ev={kind:"loading"};render();}
    const C=cond();
    const sea=fish||(t.k==="water"&&!!W8()?.surfing);
    let types=sea?["Water",...a.types.filter(x=>/Ice|Dragon|Poison|Ghost/.test(x))]:a.types.length?[...a.types]:["Normal","Flying"];
    let prefer=sea?"Water":(T_PREFER[t.k]||[]).find(x=>a.types.includes(x))||"";if(prefer&&!types.includes(prefer))types=[prefer,...types.slice(0,1)];
    // clima e hora: puxam os tipos da área para o lado deles e às vezes trazem um tipo de fora
    const wxT=[...(C.w.types||[]),...(C.t.types||[])];
    const inArea=wxT.filter(x=>a.types.includes(x));
    if(!sea){if(inArea.length&&Math.random()<.5)prefer=pick(inArea);
    else if(wxT.length&&Math.random()<.3){const extra=pick(wxT);if(!types.includes(extra))types.push(extra);prefer=extra;}}
    const deep=/^(fundo|naufragio)$/.test(a.id)?2:0,level=clamp(teamAvg()+R(-3,2)+(nest?3:0)+deep+fish,r.lv[0],r.lv[1]+deep);
    const rare=nest||(fish>1&&Math.random()<.25)||(deep&&Math.random()<.2);let foe=null;
    for(let tries=0;tries<(rare?4:1)&&(!foe||(rare&&foe.rarity==="common"));tries++){
      try{foe=await S.makeWild({types,level,bstCap:r.bst+(rare?40:0),bonus:Math.round((level-r.lv[0])*1.5)+(nest?6:0),prefer});}catch(err){break;}
    }
    await fx;ui.busy=false;
    if(!foe){ui.ev=null;log("Algo se mexeu no mato, mas sumiu (sem conexão com a PokéAPI).","none");render();if(world){await reveal();W8().say("",["Algo se mexeu, mas sumiu. (Sem conexão com a PokéAPI.)"]);}return;}
    foe.terrain=t.k;if(fish)foe.fished=true;
    log(`${foe.shiny?"✨ ":""}${foe.special?"✦ ":""}Um ${foe.name} selvagem (Lv. ${foe.level}) ${fish?"mordeu a isca":"apareceu"}!`,"poke");
    if(!world)sfx("encounter");
    window.hhPorydex?.viu(foe);ui.ev={kind:"poke",foe,round:1,tile:t.k};render();if(world)await reveal();
  }
  async function bossEncounter(t){
    const e=exp(),r=region(),S=window.hhArenaSurvival;
    if(!S?.makeSpecies){log("O chefe rugiu de longe, mas a Arena ainda não carregou.","none");render();return;}
    const world=!!e.world;ui.busy=true;ui.alert=true;if(!world)render();sfx("encounter");await wait(world?300:800);ui.alert=false;
    let fx=null;if(world)fx=cover("boss");else{ui.ev={kind:"loading",boss:true};render();}
    const level=r.lv[1]+3;let foe=null;
    try{foe=await S.makeSpecies(e.boss.species,level,Math.round((level-r.lv[0])*2)+10);}catch(err){}
    await fx;ui.busy=false;
    if(!foe){ui.ev=null;log("O chefe sumiu na névoa (sem conexão com a PokéAPI).","none");render();if(world)await reveal();return;}
    // amigos por perto cansam o chefe: menos HP extra
    const help=world?Math.min(3,W8().near(14).length):0,mul=2-help*.25;
    foe.boss=true;foe.help=help;foe.mul=mul;foe.terrain=t.k;foe.maxHp=Math.round(foe.maxHp*mul);foe.stats={...foe.stats,hp:foe.maxHp};foe.rarity="veryrare";
    log(`👑 ${foe.name}, o chefe de ${area().name} (Lv. ${foe.level}), bloqueia o caminho!${help?` Com ${help===1?"um amigo":`${help} amigos`} por perto, ele perdeu parte da força.`:""}`,"poke");
    window.hhPorydex?.viu(foe);ui.ev={kind:"poke",foe,round:1,tile:t.k};render();if(world)await reveal();
  }
  function bossWon(foe,caught){
    const e=exp();if(!e?.boss||e.boss.done)return;
    e.boss.done=true;const x=X();if(e.world&&x.world)delete(x.world.woke||{})[bossKey(e)];x.bosses=x.bosses||{};x.bosses[bossKey(e)]={at:Date.now(),name:foe.name,caught:!!caught};
    const money=window.hhItensUso?.dinheiro(foe.level*120,team())??foe.level*120;const tr=trainer();tr.money=Number(tr.money||0)+money;
    const loot=[rollLoot("boss"),rollLoot("boss"),rollLoot("boss")].filter(l=>l.slug);if(e.world)W8().near(14).forEach(o=>W8().tell("boss",{m:W8().cur.id,b:foe.name,l:foe.level},o.id));loot.forEach(l=>giveItem(l.slug,l.n));
    team().forEach(p=>{const h=e.teamHp[p.id];if(!h?.fainted)window.hhLife?.addHappy(p,5);});
    team().forEach(p=>window.hhLife?.addEntry(p,{kind:"moment",title:`Venceu o chefe ${foe.name}`,text:`Em ${area().name}, ${region().name}.`}));
    log(`👑 Chefe vencido! ₽ ${money.toLocaleString("pt-BR")}${loot.length?` e ${loot.map(l=>`${itemName(l.slug)} ×${l.n}`).join(", ")}`:""}. O time ganhou +5 de Felicidade.`,"good");
    queueEv({kind:"boss-win",name:foe.name,money,loot:loot.map(l=>({slug:l.slug,name:itemName(l.slug),n:l.n}))});
    save();hhFichaDepois();
  }
  const RAR={common:{label:"Comum",mod:30,stars:1},uncommon:{label:"Incomum",mod:15,stars:2},rare:{label:"Raro",mod:0,stars:3},veryrare:{label:"Muito Raro",mod:-20,stars:4},legendary:{label:"Lendário",mod:-50,stars:5}};
  function flee(){
    const ev=ui.ev;if(!ev?.foe)return;
    const ajuda=window.hhItensUso?.foge();if(!ajuda)setHp(hpNow()-1);
    log(`Você fugiu de ${ev.foe.name}. ${ajuda?`${ajuda} ajudou: nenhuma Vida gasta.`:"−1 Vida."}`,"none");
    ui.ev=null;save();render();
    if(hpNow()<=0)endExpedition("Você desmaiou de cansaço e foi levado de volta para a cidade.");
  }
  async function battle(){
    const ev=ui.ev;if(!ev?.foe)return;
    if(!window.hhArena?.wild){toast("A Arena ainda está carregando.");return;}
    if(!teamState().some(x=>!x.fainted)){toast("Todo o time está desmaiado: lance uma Poké Ball ou fuja.");return;}
    const e=exp(),a=area(),foe=ev.foe;
    ui.busy=true;await cover(foe.boss?"boss":"versus");ui.busy=false;ui.fighting=true;document.body.classList.add("ex7-battle");
    root.hidden=true;document.body.classList.remove("ex7-open");
    const C=cond();
    const ok=await window.hhArena.wild({foe,primeiro:ui.lider||"",scene:sceneOf(foe),area:a.name,teamHp:e.teamHp,weather:C.w.battle||"",boost:window.hhFood?.boost(),
      onBall:(info,cb)=>{openCapture({foe,info,inBattle:true,cb});},
      onEnd:res=>afterBattle(foe,res)});
    if(!ok){ui.fighting=false;document.body.classList.remove("ex7-battle");root.hidden=false;document.body.classList.add("ex7-open");}else if(e.world)W8().beat?.();
    await reveal();
  }
  const sceneOf=foe=>{const a=area(),n=cond().tk==="night";if(foe?.terrain==="water"&&a.scene!=="cave"&&!a.dive)return n?"night":"water";return n&&!/cave|ocean|temple/.test(a.scene)?"night":a.scene;};
  /* o que o selvagem deixa cair quando perde ou é capturado em batalha */
  function dropOf(foe){if(foe.boss||!exp()?.world||Math.random()>(foe.rarity==="common"?.4:.6))return;const l=rollLoot("wild",foe.types||[]);if(!l.slug)return;giveItem(l.slug,l.n);log(`${foe.name} deixou cair ${itemName(l.slug)} ×${l.n}.`,"good");ui.drop={L:[{...l,name:itemName(l.slug)}],text:`${foe.name} deixou cair`};save();}
  function afterBattle(foe,res){
    ui.fighting=false;document.body.classList.remove("ex7-battle");const e=exp();if(!e)return;
    root.hidden=false;document.body.classList.add("ex7-open");
    Object.assign(e.teamHp,res.teamHp||{});
    const won=res.outcome==="caught"||res.outcome==="catch"||res.outcome==="leave";
    try{window.hhLife?.onBattle(team(),e.teamHp,won);}catch(err){}
    if(won)dropOf(foe);if(won&&res.outcome!=="caught")LCTX.fato({k:"vencer",tipos:foe.types||[],foe});
    if(foe.boss&&won)bossWon(foe,res.outcome==="caught");
    const g=(res.gains||[]).map(x=>`${x.m.name} +${x.n} PPg`).join(", ");
    if(res.outcome==="caught"){save();render();return;}
    if(res.outcome==="catch"){log(`${foe.name} desmaiou!${g?` (${g})`:""}`,"good");openCapture({foe,info:{...(res.foe||{}),pct:0,fainted:true},inBattle:false});save();return;}
    if(res.outcome==="leave"){log(`Você venceu ${foe.name} e deixou ele ir.${g?` (${g})`:""}`,"good");ui.ev=null;save();render();return;}
    if(res.outcome==="fled"){log(`Você fugiu da batalha contra ${foe.name}.`,"none");ui.ev=null;if(!window.hhItensUso?.foge())setHp(hpNow()-1);save();render();return;}
    // derrota: carregar o time de volta custa Vida
    const n=8;setHp(hpNow()-n);
    log(`Seu time foi derrotado por ${foe.name}. Você carregou todos de volta: −${n} Vida.`,"bad");
    ui.ev=null;save();
    if(hpNow()<=0||!teamState().some(x=>!x.fainted)){endExpedition("Sem Pokémon de pé, você voltou para a cidade. O time foi curado no Centro Pokémon.");return;}
    render();
  }

  /* ---------- captura (regras da ficha) ---------- */
  const STATUS_CAP={slp:{label:"Sleep",mod:30,throw:20},frz:{label:"Freeze",mod:30,throw:0},par:{label:"Paralysis",mod:15,throw:20},psn:{label:"Poison",mod:15,throw:0},tox:{label:"Poison",mod:15,throw:0},brn:{label:"Burn",mod:15,throw:0}};
  const lifeMod=pct=>pct<=25?40:pct<=50?20:pct<=75?10:0;
  function levelMod(diff){if(diff>=15)return -50;if(diff>=10)return -30;if(diff>=5)return -15;if(diff<=-10)return 20;if(diff<=-5)return 10;return 0;}
  const RULES=()=>typeof CAPTURE_BALL_RULES!=="undefined"?CAPTURE_BALL_RULES:{};
  const body=()=>{try{return typeof trainerAttributeValue==="function"?trainerAttributeValue("body"):Number(trainer().attributes?.body||0);}catch(e){return 40;}};
  function hasThrowSkill(){const n=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();return (trainer().skills||[]).some(s=>/arremesso/.test(n(s.name))&&/pok/.test(n(s.name)));}
  /* Poké Balls da Bolsa de combate e do Inventário de Viagem (inclusive bolas criadas à mão) */
  const ICON_RULE={"ball:poke":"poke-ball","ball:great":"great-ball","ball:ultra":"ultra-ball","ball:premier":"premier-ball","ball:master":"master-ball"};
  const slugOf=n=>norm(n).toLowerCase().replace(/pokebolacomum|pokebola/,"pokeball").replace(/ball$/,"-ball").replace(/^poke-ball$|^pokeball$/,"poke-ball");
  function balls(){
    const out=[];
    try{BAG_CONSUMABLE_BY_SLUG.forEach((it,slug)=>{if(it?.bagGroup==="balls"){const q=bagQuantity(slug);if(q>0)out.push({id:"bag:"+slug,rule:slug,img:slug,name:it.name,qty:q,src:"bag"});}});}catch(e){}
    for(const i of invItems()){
      const q=Math.floor(Number(i.qty||0));if(q<=0)continue;
      const isBall=i.category==="balls"||/^ball:/.test(String(i.icon||""))||/ball|pok[eé]bola/i.test(String(i.name||""));
      if(!isBall||/bolsa|case|estojo/i.test(String(i.name||"")))continue;
      const oficial=!!(RULES()[i.apiName]||RULES()[slugOf(i.name)]);
      const guess=i.apiName&&RULES()[i.apiName]?i.apiName:RULES()[slugOf(i.name)]?slugOf(i.name):ICON_RULE[i.icon]||"poke-ball";
      out.push({id:"inv:"+i.id,rule:guess,img:i.apiName||(RULES()[slugOf(i.name)]?slugOf(i.name):guess),name:i.name,qty:q,src:"inv",inv:i,oficial,desc:String(i.desc||"")});
    }
    return out.sort((a,b)=>(RULES()[a.rule]?.base||0)-(RULES()[b.rule]?.base||0));
  }
  const ballById=id=>balls().find(b=>b.id===id)||null;
  function spendBall(e){
    if(e.src==="bag")setBagQuantity(e.rule,bagQuantity(e.rule)-1,{render:false,save:false});
    else e.inv.qty=Math.max(0,Math.floor(Number(e.inv.qty||0))-1);
  }
  function ballBonus(e,C){
    if(!e)return {bonus:0,note:""};
    // bola criada à mão com o bônus escrito na descrição ("+20 NAC"). As oficiais usam sempre a regra delas
    const m=!e.oficial&&e.desc&&e.desc.match(/([+\-−]\s*\d+)\s*(?:de\s*|no\s*)?NAC/i);
    if(m)return {bonus:Number(m[1].replace(/[−\s]/g,c=>c==="−"?"-":"")),note:e.desc};
    const o=hhBolas.calc(e.rule,ballCtx(C));
    return {auto:o.auto,bonus:o.bonus,note:o.text,arremesso:o.arremesso,ativa:o.ativa};
  }
  /* a situação do encontro, para a regra de cada bola (bolas-v8.js) */
  function ballCtx(C){
    const f=C.foe,a=area(),d=C.dados||{};
    return {nome:f.apiName||f.name,types:f.types?.length?f.types:d.types||[],level:f.level,myLevel:C.myLevel,turn:C.turn||1,agua:!!a?.dive||f.terrain==="water",pesca:!!f.fished,
      escuro:!!a?.dusk||f.terrain==="cave"||!!exp()?.world&&W8()?.cur?.kind==="cave"||timeOfDay()==="night",safari:!C.inBattle&&!C.info.fainted,repetida:!!window.hhPorydex?.tem(f)||(state.pokemon||[]).some(p=>norm(p.name)===norm(f.name)),
      vel:d.vel,peso:d.peso,status:C.info.status,parado:C.info.fainted||/^(slp|frz)$/.test(C.info.status||""),meu:C.meu};
  }
  function throwData(C,ball){
    const st=STATUS_CAP[C.info.status]||null;
    const skill=hasThrowSkill();
    const b=body();
    const bola=ball?ballBonus(ball,C).arremesso||0:0,fr=ui.cap?.C===C&&ui.cap.fruta||null,calma=fr?.calma||0;
    const target=clamp(b+(st?.throw||0)+(skill?0:-15)+bola+calma,1,99);
    return {body:b,skill,st,bola,calma,fr,target,crit:Math.min(target,Math.floor(b/4))};
  }
  function nac(C,slug,crit){
    const e=ballById(slug),rar=RAR[C.foe.rarity]||RAR.common,bb=ballBonus(e,C);
    if(bb.auto)return {auto:true,value:100,parts:[[e.name,"auto"]]};
    if(C.info.fainted){
      if(C.foe.rarity==="common"||C.foe.rarity==="uncommon")return {auto:true,value:100,parts:[[`Desmaiado · ${rar.label}`,"auto"]]};
      const f=C.foe.rarity==="rare"?50:20,mb=hhBolas.metade(bb.bonus),bp=mb?[[`${e?.name||"Poké Ball"} (metade)`,mb]]:[];const v=clamp(f+mb+(crit?10:0),5,95);
      if(FD("captura"))return {auto:false,value:clamp(v+10,5,95),parts:[[`Desmaiado · ${rar.label}`,f],...bp,...(crit?[["Arremesso crítico",10]]:[]),["Moqueca",10]]};
      return {auto:false,value:v,parts:[[`Desmaiado · ${rar.label}`,f],...bp,...(crit?[["Arremesso crítico",10]]:[])]};
    }
    const pct=Math.round((C.info.pct??1)*100);
    const st=STATUS_CAP[C.info.status];
    const diff=C.foe.level-C.myLevel;
    const parts=[["Base",30],[`Vida ${pct}%`,lifeMod(pct)],[e?.name||"Poké Ball",bb.bonus],[`Nível (${diff>=0?"+":""}${diff})`,levelMod(diff)],[`Raridade · ${rar.label}`,rar.mod]];
    if(st)parts.push([st.label,st.mod]);if(ui.cap?.C===C&&ui.cap.fruta?.k==="razz")parts.push([ui.cap.fruta.n,ui.cap.fruta.v]);
    if(C.info.surpresa)parts.push(["De surpresa",C.info.surpresa]);if(crit)parts.push(["Arremesso crítico",10]);if(FD("captura"))parts.push(["Moqueca",10]);
    const raw=parts.reduce((s,[,v])=>s+v,0);
    return {auto:false,value:clamp(raw,5,95),raw,parts};
  }
  function openCapture({foe,info,inBattle,cb}){
    const lead=team().find(p=>!(exp()?.teamHp?.[p.id]?.fainted))||team()[0];
    const C={foe,inBattle,cb,info:{pct:1,fainted:false,status:"",turn:1,...(info||{})}};
    C.myLevel=Number(info?.myLevel||lead?.level||1);
    const meu=info?.myName?team().find(p=>p.name===info.myName)||{name:info.myName}:lead;C.meu=meu?.species||meu?.apiData?.name||meu?.name||"";hhBolas.dados(foe.apiName||foe.name,foe.gmId).then(d=>{C.dados=d;if(d&&ui.cap?.C===C&&ui.cap.phase==="aim")render();}).catch(()=>{});C.turn=Number(C.info.turn||1);
    const bl=balls();
    ui.cap?.scene?.destroy();
    ui.cap={C,ball:bl[0]?.id||"",phase:"aim"};ui.cap.scene=capScene(ui.cap);
    ui.ev={kind:"capture"};
    if(root.hidden){root.hidden=false;document.body.classList.add("ex7-open");}
    render();
  }
  /* A cena e o minigame são os mesmos da aba Batalha (capture-scene-v8.js). */
  function capScene(K){
    const C=K.C,foe=C.foe;
    return window.hhCatch.create({
      can:()=>ballById(K.ball)?true:"Você está sem Poké Ball",
      onThrow(roll){
        const be=ballById(K.ball);if(!be)return null;
        const td=throwData(C,be),hit=roll<=td.target,crit=hit&&roll<=td.crit;
        const plan={roll,hit,crit,target:td.target,ballName:be.name,rule:be.rule,cap:null};
        if(hit){const n=nac(C,K.ball,crit),cr=n.auto?null:d100();plan.cap={auto:n.auto,roll:cr,nac:n.value,ok:n.auto||cr<=n.value};}
        spendBall(be);K.ballName=be.name;K.phase="busy";K.threw=true;save();render();
        return plan;
      },
      async onEnd(p){
        const c=p.cap,name=foe.name;
        if(c?.ok){
          K.phase="caught";sfx("caught");LCTX.fato({k:"capturar",tipos:foe.types||[],foe});
          log(`◓ ${name} foi capturado com ${p.ballName}!${c.auto?"":` (${c.roll} ≤ ${c.nac})`}`,"good");
          await register(foe,p.rule,C.info,p.ballName);
          const e=exp();if(e)e.caught.push({name,level:foe.level,img:foe.sprite||foe.img});
          if(foe.boss&&!C.inBattle)bossWon(foe,true);if(K.fruta?.k==="pinap")gain("wild",K.fruta.v,{types:foe.types||[],text:"A Pinap Berry rendeu",quiet:true});
          save();
          if(C.inBattle)C.cb?.("caught");
          render();return;
        }
        log(p.hit?`${name} escapou da ${p.ballName} (${c.roll} > ${c.nac}).`:`${p.ballName}: arremesso ${p.roll} > ${p.target}, errou ${name}.`,"bad");
        save();
        if(!C.inBattle&&!C.info.fainted&&Math.random()<(K.fruta?.k==="nanab"?K.fruta.v:.25)){K.fled=true;K.phase="fail";log(`${name} fugiu!`,"bad");K.scene.flee();}
        else if(C.inBattle||!balls().length)K.phase="fail";
        else{K.phase="aim";C.turn=(C.turn||1)+1;if(!ballById(K.ball))K.ball=balls()[0].id;}
        try{renderAll();}catch(e){}
        render();
      }
    });
  }
  function captureBack(){
    const K=ui.cap;if(!K||K.scene?.busy)return;const C=K.C;
    K.scene?.destroy();ui.cap=null;
    if(K.phase==="caught"){ui.ev=null;render();return;}
    if(C.inBattle){ui.ev=null;render();root.hidden=true;document.body.classList.remove("ex7-open");C.cb?.(K.threw?{ball:K.ballName||"Poké Ball"}:{});return;}
    if(K.fled||C.info.fainted){ui.ev=null;if(C.info.fainted&&!K.fled)log(`Você deixou ${C.foe.name} ir.`,"none");render();return;}
    ui.ev={kind:"poke",foe:C.foe,round:(C.turn||1)+(K.threw&&K.phase==="aim"?0:1),tile:C.foe.terrain};render();
  }
  /* Pokémon capturado: natureza sorteada e os 6 pontos de cada nível (a partir do
     Lv. 6) distribuídos ao acaso, seguindo as regras da ficha: até +3 no mesmo
     atributo por nível, até +20 por atributo em cada bloco de 10 níveis, e a
     natureza dá +1 / −1 no ganho do atributo dela. */
  function randomizeGrowth(p,level){
    if(typeof POKEMON_NATURES==="undefined"||typeof advanceOneLevelWithPreset!=="function"){p.level=level;return "";}
    const nat=pick(POKEMON_NATURES);
    p.natureName=nat.name;p.naturePlus=nat.plus;p.natureMinus=nat.minus;
    try{ensureProgression(p);}catch(e){}
    const keys=["hp","atk","def","spa","spd","spe"];
    p.level=Math.max(1,Number(p.level||1));
    p.progression.lastAppliedLevel=p.level;
    while(p.level<level){
      const lv=p.level+1;
      let alloc=null;
      if(lv>5){
        const key=blockKeyForLevel(lv),spent=p.progression.blockSpent?.[key]||{};
        alloc={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
        for(let n=0;n<6;n++){
          const ok=keys.filter(k=>alloc[k]<3&&Number(spent[k]||0)+alloc[k]<20);
          if(!ok.length)break;
          alloc[pick(ok)]++;
        }
      }
      advanceOneLevelWithPreset(lv,alloc);
    }
    p.currentHp=Number(p.maxHp||p.stats?.hp||1);
    return nat.name;
  }
  async function register(foe,ballSlug,info,ballName,nota){
    if(typeof createBlankPokemon!=="function")return null;
    const back=typeof current!=="undefined"?current?.id:null;
    const app=document.getElementById("app");const wasOpen=app?.classList.contains("drawer-open");
    try{
      createBlankPokemon();
      const p=current;
      let real=false;
      if(foe.gmId&&window.HH_GM_CATALOG_BRIDGE?.find(foe.gmId)&&typeof searchPokemonFromApi==="function"){await searchPokemonFromApi(foe.gmId);real=true;}
      else if(foe.apiName&&typeof searchPokemonFromApi==="function"){
        real=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(foe.apiName)}`).then(r=>r.ok).catch(()=>false);
        if(real)await searchPokemonFromApi(foe.apiName,{official:true});
      }
      if(!real){p.name=foe.name;if(foe.gmId&&foe.img&&!p.imageUrl)p.imageUrl=foe.img;}
      p.storageGroup="box";
      const nat=randomizeGrowth(p,foe.level);
      if(foe.shiny)p.shiny=true;
      p.notes=[p.notes,nota||`Capturado com ${ballName||itemName(ballSlug)} em ${area()?.name||"exploração"}, ${region().name} (nível ${foe.level}).`].filter(Boolean).join("\n");
      {const h=hhBolas.feliz(ballSlug);if(h)p.happiness=Math.max(Number(p.happiness||0),h);}
      if(typeof syncLevelDependentData==="function")try{syncLevelDependentData(p);}catch(e){}
      window.hhPorydex?.pegou(p);
      const prev=(state.pokemon||[]).find(x=>x.id===back);
      if(prev){state.currentId=prev.id;current=prev;}
      if(!wasOpen)app?.classList.remove("drawer-open");
      renderAll();saveState();
      toast(`📦 ${foe.name} (${nat||"—"}) foi para o PC`);
      if(nat)log(`${foe.name} tem a natureza ${nat}; os pontos de atributo dos níveis foram sorteados.`,"good");
      return p;
    }catch(e){console.error(e);toast("Não consegui registrar sozinho: crie o Pokémon pelo PC.");}
  }

  /* ---------- Explorar em grupo (precisa estar na mesma Mesa) ---------- */
  const mesaOn=()=>!!window.hhMesa?.joined?.();
  const PT=()=>window.hhParty;
  const myName=()=>PT()?.name?.()||window.hhMesa?.state?.name||trainer().name||"Treinador";
  const netOn=()=>!!PT()?.session?.();
  const myId=()=>window.hhMesa?.state?.player||"";
  async function groupOpen(){
    const e=exp();if(!e||!mesaOn())return;
    try{
      const r=await window.hhMesa.prpc("hh_exp_open",{p_region:e.region,p_area:e.area,p_area_name:area().name,
        p_tiles:e.tiles.map(t=>({k:t.k,...(t.special?{special:t.special}:{}),...(t.start?{start:true}:{})})),
        p_seen:e.tiles.map((t,i)=>t.seen?i:-1).filter(i=>i>=0),p_done:e.tiles.map((t,i)=>t.done?i:-1).filter(i=>i>=0),
        p_member:{name:myName(),pos:e.pos,face:ui.face||"down",look:myLook()}});
      e.group={id:r.id,host:true};e.allies=[];save();
      log("Você chamou o grupo: os outros jogadores da mesa veem esta expedição no mapa.","good");sfx("level");render();
      toast("👥 Expedição aberta para o grupo!");
    }catch(err){toast(err.message||"Não consegui abrir a expedição.");}
  }
  async function groupJoin(id){
    if(!mesaOn())return;
    const g=(ui.groups||[]).find(x=>x.id===id);
    if(g&&g.region!==X().region){toast(`Essa expedição está em ${REGIONS[g.region]?.name||g.region}. Viaje para lá primeiro.`);return;}
    if(!team().length){toast("Ponha Pokémon na Equipe antes de explorar.");return;}
    try{
      const r=await window.hhMesa.prpc("hh_exp_join",{p_exp:id,p_member:{name:myName(),pos:-1,face:"down",look:myLook()}});
      const seen=new Set(r.seen||[]),done=new Set(r.done||[]);
      const tiles=(r.tiles||[]).map((t,i)=>({k:t.k,...(t.special?{special:t.special}:{}),...(t.start?{start:true}:{}),seen:seen.has(i)||!!t.start,done:done.has(i)||!!t.start}));
      const start=tiles.findIndex(t=>t.start);
      neighbors(start).forEach(i=>tiles[i].seen=true);
      const a=REGIONS[r.region]?.areas.find(x=>x.id===r.area);
      X().exp={region:r.region,area:r.area,tiles,pos:start,teamHp:{},log:[{t:`Você se juntou ao grupo em ${a?.name||"uma área"}.`,c:"good"}],found:[],caught:[],steps:0,at:Date.now(),group:{id:r.id,host:false},allies:[]};
      save();ui.view="area";ui.ev=null;sfx("page");render();groupSync(true);
    }catch(err){toast(err.message||"Não consegui entrar na expedição.");}
  }
  let syncBusy=false,lastSyncAt=0;
  async function groupSync(force){
    const e=exp();if(!e?.group||!mesaOn()||syncBusy)return;
    if(!force&&Date.now()-lastSyncAt<2400)return;
    syncBusy=true;lastSyncAt=Date.now();
    try{
      const r=await window.hhMesa.prpc("hh_exp_sync",{p_exp:e.group.id,p_member:{name:myName(),pos:e.pos,face:ui.face||"down",look:myLook()},
        p_seen:e.tiles.map((t,i)=>t.seen?i:-1).filter(i=>i>=0),p_done:e.tiles.map((t,i)=>t.done?i:-1).filter(i=>i>=0)});
      const e2=exp();if(!e2||e2!==e){syncBusy=false;return;}
      let changed=false;
      (r.seen||[]).forEach(i=>{const t=e.tiles[i];if(t&&!t.seen){t.seen=true;changed=true;}});
      (r.done||[]).forEach(i=>{const t=e.tiles[i];if(t&&!t.done){t.done=true;t.seen=true;changed=true;}});
      const now=Date.now()/1000,me=myId();
      const allies=Object.entries(r.members||{}).filter(([id,m])=>id!==me&&now-Number(m.at||0)<90).map(([id,m])=>({id,name:String(m.name||"").slice(0,20),pos:Number(m.pos),face:m.face||"down",look:okLook(m.look)}));
      const sig=JSON.stringify(allies);if(sig!==JSON.stringify(e.allies||[])){
        const before=new Set((e.allies||[]).map(a=>a.id));allies.filter(a=>!before.has(a.id)).forEach(a=>log(`👥 ${a.name} entrou na expedição.`,"good"));
        e.allies=allies;changed=true;}
      if(changed){save();if(!ui.cap&&!root.hidden&&ui.view==="area")render();checkBoss();}
    }catch(err){if(/terminou/i.test(err.message||"")){e.group=null;e.allies=[];log("A expedição do grupo terminou.","none");save();render();}}
    syncBusy=false;
  }
  async function groupList(){
    if(!mesaOn()||ui.glBusy)return;
    if(ui.glAt&&Date.now()-ui.glAt<8000)return;
    ui.glBusy=true;
    try{const l=await window.hhMesa.prpc("hh_exp_list",{});const me=myId();
      const list=(l||[]).filter(g=>!(g.members&&g.members[me]&&exp()?.group?.id===g.id));
      const sig=JSON.stringify(list.map(g=>[g.id,Object.keys(g.members||{}).length]));
      ui.groups=list;ui.glAt=Date.now();if(sig!==ui.glSig){ui.glSig=sig;if(ui.view==="map"&&!root.hidden)render();}
    }catch(err){ui.glAt=Date.now();}
    ui.glBusy=false;
  }
  function groupsHtml(){
    if(worldOn())return `<section class="ex7-group"><h3>👥 Explorar em grupo</h3><p class="ex7-hint">No mapa, o botão <b>Grupo</b> mostra quem está com você, cria uma sessão, convida os amigos e entra com código.</p></section>`;
    if(!mesaOn())return `<section class="ex7-group"><h3>👥 Explorar em grupo</h3><p class="ex7-hint">Entre na <b>Mesa</b> (botão no topo da ficha) para explorar junto com os outros jogadores.</p></section>`;
    const l=ui.groups||[];
    return `<section class="ex7-group"><h3>👥 Expedições do grupo</h3>${l.length?`<ul>${l.map(g=>`<li><span><b>${esc(g.areaName||g.area)}</b><small>${esc(REGIONS[g.region]?.name||g.region)} · ${Object.values(g.members||{}).map(m=>esc(m.name)).join(", ")}</small></span><button type="button" class="ex7-btn primary" data-ex="gjoin" data-v="${esc(g.id)}">Entrar</button></li>`).join("")}</ul>`
      :`<p class="ex7-hint">Ninguém da mesa está explorando agora. Entre numa área e toque em <b>👥 Chamar o grupo</b>.</p>`}</section>`;
  }

  /* ---------- tela ---------- */
  const ui={view:"map",ev:null,busy:false,cap:null,pwd:false,camp:null,gm:false};
  const root=document.createElement("section");
  root.id="hhExplore";root.className="ex7";root.hidden=true;root.setAttribute("aria-label","Exploração");
  document.body.appendChild(root);
  let tick=0;
  function open(){
    window.hhSitio?.close?.();
    X();root.hidden=false;document.body.classList.add("ex7-open");sfx("page");
    root.classList.remove("settled");clearTimeout(root._st);root._st=setTimeout(()=>root.classList.add("settled"),400);
    ui.view=worldOn()?"world":exp()?"area":"map";if(ui.view==="world")startWorld();
    ui.intro=!X().intro&&!!TS()&&!ui.cap&&ui.view!=="area";ui.pick="";render();
    setTimeout(()=>PT()?.hello(),600);
    clearInterval(tick);tick=setInterval(()=>{if(root.hidden){clearInterval(tick);return;}paintHp();if(ui.view==="area"&&!ui.busy)groupSync();},1000);
  }
  function close(){
    if(ui.cap&&ui.cap.C.inBattle){captureBack();return;}
    if(ui.busy)return;
    if(ui.view==="world"&&W8()){keepPos(true);W8().stop();W8().bye();setTimeout(()=>PT()?.hello(),50);}
    root.hidden=true;document.body.classList.remove("ex7-open");clearInterval(tick);
    refreshHub();
  }
  function hpBar(){
    const mx=maxHp(),h=hpNow(),pc=Math.round(100*h/mx),ms=fullIn();
    return `<div class="ex7-life" title="Vida do treinador: cada passo gasta Vida; enche toda em 1 hora.">${px("heart",20)}
      <div class="ex7-lifebar"><i style="width:${pc}%" class="${pc<=25?"low":pc<=50?"mid":""}"></i><b>${Math.floor(h)}/${mx}</b></div>
      <small>${ms?`cheia em ${fmtTime(ms)}`:"Vida cheia"}</small></div>`;
  }
  function paintHp(){const el=root.querySelector(".ex7-life");if(el)el.outerHTML=hpBar();const c=root.querySelector(".ex7-campbtns");if(c)c.outerHTML=campBtns();}
  function head(){
    const r=region();
    return `<header class="ex7-head ex9-head">
      <div class="ex9-brand"><span class="ex7-logo">${px("compass",34)}</span>
        <div class="ex7-title"><b>Exploração</b><small>${mapOf(r.id)==="typhon"?"Terras de Typhon":mapOf(r.id)==="kyklos"?"Kyklos":["sylphora","nerona"].includes(r.id)?"Helikon":"Dragons Peak"} <i>›</i> <b>${esc(r.name)}</b></small></div></div>
      <div class="ex9-status">${condChip()}${hpBar()}</div>
      <div class="ex9-acts"><button type="button" class="ex7-lookbtn" data-ex="looks" title="Trocar o boneco que anda no mapa" aria-label="Trocar boneco"><img src="${TS().url(myLook())}" alt=""></button>${campBtns()}
        <button type="button" class="ex7-back" data-ex="close" aria-label="Voltar para a Aventura">${px("door",16)} Aventura</button></div>
    </header>`;
  }
  /* ---------- Guia da exploração (V9): tópicos curtos em vez de um bloco de texto ---------- */
  const GUIDE=[
    {k:"vida",ico:"heart",t:"Vida",s:"Cada passo gasta Vida do treinador.",f:[["Custo","Trilha 1 · Mata, Pedras, Água e Caverna 2 · Neve 3"],["Máximo","o atributo Vida da ficha"],["Recarga","enche toda em 1 hora, mesmo com o site fechado"]]},
    {k:"casas",ico:"house",t:"Casas",s:"A primeira visita a cada casa pode render algo.",f:[["Pode ter","um Pokémon, um item, nada ou um perigo (perde Vida)"],["Mato alto e água","mais Pokémon"],["Pedras e cavernas","mais itens"],["Segredo","cada área esconde um ninho, um baú ou uma fonte"]]},
    {k:"selvagem",ico:"swords",t:"Selvagem",s:"Ao encontrar um Pokémon você escolhe o que fazer.",f:[["Batalhar","na Arena com a sua Equipe; o HP fica guardado na expedição"],["Capturar","lance uma Poké Ball direto"],["Fugir","custa 1 Vida"],["Vitória","1 PPg (com Exp. Share)"]]},
    {k:"captura",ico:"pokeball",t:"Captura",s:"Dois testes: o arremesso e a captura.",f:[["Minigame","segure para mirar e solte onde ele vai estar; a distância até o centro vira o d100"],["Arremesso","d100 ≤ Corpo · +20 se Sleep/Paralysis · −15 sem a perícia Arremesso de Pokébola"],["Captura","d100 ≤ NAC (30 + Vida + Poké Ball + nível + raridade + status)"],["Desmaiado","Comum/Incomum é automática · Raro NAC 50 · Muito Raro NAC 20"]]},
    {k:"acampar",ico:"it_tent",t:"Acampar",s:"Uma vez por hora: comer e descansar.",f:[["Comer","Comida Comum recupera 30% da Vida (a comida é gasta)"],["Descansar","Barraca Avançada 100% · Simples 50% · Manta 25% · sem nada 10%"],["Pokémon","barracas curam um pouco a equipe e levantam quem desmaiou"],["Equipamento","barracas e mantas não se gastam"]]},
    {k:"clima",ico:"sun",t:"Clima e hora",s:"Seguem o relógio de verdade.",f:[["Clima","muda a cada 2 horas em cada região"],["Efeitos","quais Pokémon aparecem, custo de terrenos, perigos e clima da batalha"],["Noite","a Dusk Ball funciona em qualquer lugar"]]},
    {k:"chefe",ico:"crown",t:"Chefe",s:"Um Pokémon forte guarda cada área.",f:[["Acorda","com 80% das casas exploradas, num canto do mapa"],["Força","único, com o dobro de HP"],["Prêmio","dinheiro, itens raros e Felicidade"],["Volta","3 dias depois"]]},
    {k:"derrota",ico:"heartbreak",t:"Derrota",s:"Perder custa caro, mas tem volta.",f:[["Time caído","carregar o time de volta custa 8 Vida"],["Vida 0","você desmaia e volta para a cidade"],["Centro Pokémon","sair da área cura o time"]]}
  ];
  /* o mesmo guia para as regiões em que se anda pelo mapa */
  const GUIDE_W=[
    {k:"andar",ico:"compass",t:"Andar",s:"Setas ou WASD. No celular, os botões da tela.",f:[["Correr","um toque no Shift liga e outro desliga; segurar também corre"],["Patins e bicicleta","teclas N e B, ou o botão Andar. No celular, o botão B da tela"],["Fly, Extreme Speed e Teleport","com um Pokémon que sabe o golpe na Equipe, tecla F ou o botão Viajar"],["Virar no lugar","um toque rápido na direção, ou a tecla R"],["Falar e pegar","Z, Espaço ou o botão A"],["Tocar no mapa","o boneco vai até lá sozinho"],["Mapinha","tecla M"]]},
    {k:"vida",ico:"heart",t:"Vida",s:"Só o mato gasta Vida. Caminho e cidade são de graça.",f:[["Mato","1 de Vida a cada 4 passos (neve gasta mais)"],["Recarga","enche toda em 1 hora, mesmo com o site fechado"],["Vida 0","você acorda no Centro Pokémon"]]},
    {k:"selvagem",ico:"swords",t:"Selvagem",s:"Os Pokémon aparecem no mato alto, no cascalho das cavernas e na névoa.",f:[["Batalhar","na Arena com a sua Equipe"],["Capturar","lance uma Poké Ball direto"],["Fugir","custa 1 Vida"]]},
    GUIDE.find(g=>g.k==="captura"),
    {k:"achados",ico:"it_potion",t:"Achados",s:"Trouxinhas, baús, ninhos e fontes estão espalhados.",f:[["Trouxinha","volta em 6 horas"],["Baú","volta em 20 horas"],["Ninho","um Pokémon mais raro, a cada 6 horas"],["Selvagens","às vezes deixam cair um item ao perder"],["Fonte","cura metade do time, a cada 1 hora"]]},
    {k:"agua",ico:"ex_wave",t:"Água",s:"Olhe para a água e aperte Z (ou A).",f:[["Pescar","custa 4 de Vida, aqui e no Chalé; puxe quando a boia afundar. Pescando mais, a vara melhora"],["Surf","com um Pokémon que sabe Surf no time, você anda sobre a água"],["Dive","nas manchas escuras, quem sabe Dive leva você a lugares secretos"],["Barris boiando","itens que só dá para pegar surfando"]]},
    {k:"grupo",ico:"star",t:"Grupo",s:"Botão Grupo: ande junto com os amigos.",f:[["Sessão","quem está na mesma Mesa já aparece; ou crie uma com código e mande o convite"],["Convidar","chama quem está online na Mesa, mesmo fora da Aventura"],["Falar com um amigo","siga, dê itens, divida Vida ou toque aqui"],["Juntos","achados melhores, baús divididos e névoa revelada para todos"],["Chefe","cada amigo por perto tira parte do HP dele"]]},
    {k:"chefe",ico:"crown",t:"Chefe",s:"Um Pokémon forte guarda cada área.",f:[["Acorda","com 70% da área explorada"],["Força","dobro de HP"],["Volta","3 dias depois de vencido"]]},
    {k:"cidade",ico:"house",t:"Cidade",s:"Entre nas portas e fale com as pessoas.",f:[["Centro e Refúgio","curam o time"],["Loja","compra e vende"],["Estalagem","cura o time e metade da Vida, 1 vez por hora"]]},
    GUIDE.find(g=>g.k==="clima")
  ];
  const I8=(n,sz=20)=>window.hhIcons&&window.hhIcons.has(n)?window.hhIcons.svg(n,sz,"ex9-ic"):"";
  function guideHtml(){
    const GL=worldOn()?GUIDE_W:GUIDE,cur=GL.find(g=>g.k===ui.guide)||null;
    return `<section class="ex9-guide" aria-label="Como funciona">
      <header class="ex9-ghead"><b>${I8("compass",18)} Como funciona</b><small>Toque num tópico</small></header>
      <div class="ex9-gtabs" role="tablist" style="--n:${GL.length}">${GL.map(g=>`<button type="button" role="tab" aria-selected="${g===cur}" class="ex9-gtab${g===cur?" on":""}" data-ex="guide" data-v="${g.k}">${I8(g.ico,22)}<span>${esc(g.t)}</span></button>`).join("")}</div>
      ${cur?`<article class="ex9-gcard" role="tabpanel"><span class="ex9-gbig">${I8(cur.ico,40)}</span><div><b>${esc(cur.t)}</b><p>${esc(cur.s)}</p>
        <dl>${cur.f.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div></article>`:""}
    </section>`;
  }
  /* cartão da região tocada no mapa */
  function pinCard(mp){
    const id=ui.pin,g=REGIONS[id];if(!g||mapOf(id)!==mp)return "";
    const m=MAPS[mp],x=g.pos[0]/m.w,k=known(id),here=id===X().region;
    return `<aside class="ex11-card ${x>.55?"l":"r"} ${g.pos[1]/m.h>.5?"up":"dn"}" style="--c:${g.color};--x:${(x*100).toFixed(1)}%;--y:${(g.pos[1]/m.h*100).toFixed(1)}%" aria-label="${k?esc(g.name):"Região desconhecida"}">
      <header><span>${k?px(g.icon,26):"<b>?</b>"}</span><div><b>${k?esc(g.name):"???"}</b>${k?`<small>${esc(g.biome)}</small>`:""}</div><button type="button" data-ex="pin" data-v="" aria-label="Fechar">✕</button></header>
      ${k?`<p><b>Lv. ${g.lv[0]}–${g.lv[1]}</b>${g.gym?`<i style="--g:${typeof TYPE_COLORS!=="undefined"&&TYPE_COLORS[g.gym.type]||g.color}">${esc(g.gym.label)}</i>`:""}</p>
      <ul>${g.areas.map(a=>`<li><span>${esc(a.name)}</span><em>${a.types.map(chip).join("")}</em></li>`).join("")}</ul>`:"<p>Ainda não descoberta</p>"}
      ${here?"<strong>Você está aqui</strong>":gm.on?`<button type="button" class="go" data-ex="gmgo" data-v="${id}">Viajar como Mestre</button>`:k&&worldOn()&&(VIAG?.pode("fly")||VIAG?.pode("tp"))?`<button type="button" class="go" data-ex="fv-pin" data-v="${id}">${VIAG.pode("fly")?"Voar para cá":"Teleport para cá"}</button>`:""}</aside>`;
  }
  function mapView(){
    const x=X(),r=region();
    const typhonOpen=gm.on||["typhon","lethe","neoastra"].some(known),kykOpen=gm.on||KYK.some(known);
    let mp=ui.mapSel||mapOf(x.region);if(mp==="typhon"&&!typhonOpen||mp==="kyklos"&&!kykOpen)mp="elysius";
    const pins=ORDER.filter(id=>mapOf(id)===mp).map(id=>{const g=REGIONS[id];const k=known(id),here=id===x.region;
      return `<div class="ex7-pin${g.pos[1]/MAPS[mp].h>.86?" low":""}${here?" here":""}${k?"":" unknown"}${gm.on?" gm":""}" data-ex="pin" data-v="${id}" role="button" tabindex="0" style="left:${(g.pos[0]/MAPS[mp].w*100).toFixed(2)}%;top:${(g.pos[1]/MAPS[mp].h*100).toFixed(2)}%;--c:${g.color}" title="${k?esc(g.name+" · "+g.biome):"Região desconhecida"}">
        <span class="ex7-pin-name"><span class="ex7-pin-ico">${k?px(g.icon,14):"<b>?</b>"}</span>${k?esc(g.name):"???"}</span>${here?`<span class="ex7-here">${px("pin",16)} você está aqui</span>`:""}</div>`;}).join("");
    return `<div class="ex7-body ex9${ui.mapBig?" big":""}">
      <aside class="ex9-left ex8-region" style="--c:${r.color}">
        <header class="ex8-banner">
          <span class="ex8-bico">${px(r.icon,40)}</span>
          <div class="ex8-btxt"><small>Região atual</small><b>${esc(r.name)}</b><span>${esc(r.biome)} · <em>Lv. ${r.lv[0]}–${r.lv[1]}</em></span></div>
        </header>
        <p class="ex8-desc">${esc(r.desc)}</p>${window.hhTempo?`<p class="ex8-tempo">⏱ Seu tempo de Aventura: <b data-tempo="av">${hhTempo.fmt("av")}</b> · hoje <b data-tempo="hav">${hhTempo.fmt("hav")}</b></p>`:""}${r.gym?`<p class="ex10-gym" style="--g:${typeof TYPE_COLORS!=="undefined"&&TYPE_COLORS[r.gym.type]||r.color}"><span>🏟</span><b>${esc(r.gym.label)}</b><small>${esc(r.gym.city)}</small></p>`:""}
        ${(()=>{const c=cond(),x2=X(),bossN=r.areas.filter(a=>BOSSES[r.id]?.[a.id]).length,won=r.areas.filter(a=>{const b=(x2.bosses||{})[`${r.id}:${a.id}`];return b&&Date.now()-b.at<BOSS_BACK;}).length;
          return `<div class="ex8-stats"><span><b>${r.areas.length}</b><small>áreas</small></span><span><b>${won}/${bossN}</b><small>chefes vencidos</small></span><span class="ex8-wx wx-${c.wk} tod-${c.tk}" title="${esc(c.w.tip)}"><b>${c.t.ico}${c.w.ico}</b><small>${c.t.label} · ${c.w.label}</small></span></div>`;})()}
        <h3 class="ex9-h">${I8("compass",16)} Áreas</h3>
        <div class="ex8-areas" role="tablist" aria-label="Áreas da região">${r.areas.map(a=>{const on=(ui.areaSel&&r.areas.some(z=>z.id===ui.areaSel)?ui.areaSel:r.areas[0].id)===a.id;const tot=Object.values(a.tiles).reduce((m,n)=>m+n,0);
          const rec=(X().bosses||{})[`${r.id}:${a.id}`],beat=rec&&Date.now()-rec.at<BOSS_BACK;
          return `<button type="button" role="tab" aria-selected="${on}" class="ex8-area${on?" on":""}" data-ex="asel" data-v="${esc(a.id)}">
            <span class="ex8-aico t-${Object.keys(a.tiles)[0]}">${px(T_ICON[Object.keys(a.tiles)[0]],26)}</span>
            <span class="ex8-atxt"><b>${esc(a.name)}</b><span class="ex8-types">${a.types.map(chip).join("")}</span></span>
            <span class="ex8-boss${beat?" beat":""}" title="${beat?"Chefe vencido":"Chefe da área"}">${beat?"🏆":"👑"}</span>
            <i class="ex8-strip">${Object.entries(a.tiles).map(([k,n])=>`<i class="t-${k}" style="flex:${n}" title="${esc(TERRAIN[k].label)}"></i>`).join("")}</i></button>`;}).join("")}</div>
      </aside>
      <section class="ex9-center" aria-label="Mapa de ${MAPS[mp].name}">
        <div class="ex9-mapframe">
          <div class="ex9-plaque"><span>${I8("compass",18)}</span><b>${MAPS[mp].title||`Mapa de ${MAPS[mp].name}`}</b>${typhonOpen?`<span class="ex10-maptabs" role="tablist">${Object.entries(MAPS).filter(([k])=>k!=="kyklos"||kykOpen).map(([k,m])=>`<button type="button" role="tab" aria-selected="${k===mp}" class="${k===mp?"on":""}" data-ex="mapsel" data-v="${k}">${esc(m.name)}</button>`).join("")}</span>`:""}<button type="button" class="ex9-travel" data-ex="pwd" title="Viajar com a senha do Mestre">${px("key",16)} Viajar</button><button type="button" class="ex9-zoom" data-ex="mapzoom" title="${ui.mapBig?"Diminuir o mapa":"Ampliar o mapa"}">${ui.mapBig?"⤡":"⤢"}</button></div>
          <div class="ex7-mapimg ex10-map-${mp}"><img src="${MAPS[mp].img}" alt="${MAPS[mp].alt}" draggable="false">
            ${mp==="elysius"?`
            <span class="ex7-maplabel big land" style="left:42.5%;top:40%">Helikon</span>
            <span class="ex7-maplabel big peak" style="left:86%;top:71%">Dragons<br>Peak</span>
            <span class="ex7-maplabel" style="left:38%;top:71.5%">Rota do Dragão</span>
            <span class="ex7-maplabel" style="left:12.5%;top:90%">Cidade de Helikon</span>
            <span class="ex7-maplabel" style="left:48.8%;top:97%">Grande Concha</span>
            ${["frostrine","aelora"].map(k=>known(k)?"":`<img class="ex9-fogimg f-${k}" src="assets/explore/fog-${k}.webp?v=20270101x1" alt="" draggable="false">`).join("")}
            ${typhonOpen?`<button type="button" class="ex10-goto" style="left:93%;top:90%" data-ex="mapsel" data-v="typhon" title="Ver as Terras de Typhon">Terras de Typhon ➜</button>`:""}`
            :mp==="kyklos"?"":`${known("typhon")?`<span class="ex7-maplabel" style="left:75%;top:95%">Cidade de Typhon</span>`:""}
            <span class="ex7-maplabel big land" style="left:47%;top:97%">Terras de Typhon</span>
            <button type="button" class="ex10-goto back" style="left:2%;top:94%" data-ex="mapsel" data-v="elysius" title="Voltar para Elysius">⬅ Dragons Peak</button>
            ${["typhon","lethe","neoastra"].map(k=>known(k)?"":`<img class="ex9-fogimg f-${k}" src="assets/explore/fog-${k}.webp?v=20270101x1" alt="" draggable="false">`).join("")}`}
            ${mp==="kyklos"?"":`<span data-maplife="${mp}"></span>`}
            ${pins}${pinCard(mp)}
          </div>
          <p class="ex9-note">${px("key",14)} As regiões novas só abrem com a senha que o Mestre entrega na história.</p>
          <p class="ex9-note aviso"><b>Aviso:</b> ${AVISO}</p>
        </div>
        ${guideHtml()}
      </section>
      <aside class="ex9-right" style="--c:${r.color}">
        ${(()=>{const a=r.areas.find(z=>z.id===ui.areaSel)||r.areas[0],c=cond(),tot=Object.values(a.tiles).reduce((m,n)=>m+n,0);
          const boost=[...(c.w.types||[]),...(c.t.types||[])].filter(t=>a.types.includes(t));const boss=BOSSES[r.id]?.[a.id];const rec=(X().bosses||{})[`${r.id}:${a.id}`],beat=rec&&Date.now()-rec.at<BOSS_BACK;
          return `<article class="ex8-detail ex9-detail">
            <div class="ex8-dhead"><b>${esc(a.name)}</b>${a.dusk?`<em class="ex8-tag dusk">🌙 escuro · Dusk Ball</em>`:""}${a.dive?`<em class="ex8-tag dive">🌊 mergulho · Dive Ball</em>`:""}</div>
            <ul class="ex8-terrain">${Object.entries(a.tiles).sort((x,y)=>y[1]-x[1]).map(([k,n])=>`<li><span class="ex8-tico t-${k}">${px(T_ICON[k],18)}</span><b>${esc(TERRAIN[k].label)}</b><i><em style="width:${Math.round(100*n/tot)}%"></em></i><small>${costOf(k)} Vida</small></li>`).join("")}</ul>
            <p class="ex8-line">${boost.length?`${c.w.ico} Agora aparecem mais: <b>${boost.map(t=>TYPE_PT[t]).join(", ")}</b>.`:`${c.w.ico} ${esc(c.w.label)}: ${esc(c.w.tip)}`}</p>
            ${boss?`<p class="ex8-line">${beat?`🏆 Chefe vencido (${esc(rec.name)}). Volta em ${Math.ceil((rec.at+BOSS_BACK-Date.now())/36e5)}h.`:`👑 Chefe: <b>${esc(boss.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" "))}</b>, ${worldOn()?"acorda depois que você explora boa parte da área":"acorda com 80% da área explorada"}.`}</p>`:""}
            ${worldOn()?`<button type="button" class="ex8-go" data-ex="wgo">${px("compass",22)} ${X().world?"Voltar a andar":`Andar por ${esc(r.name)}`}</button>`:`<button type="button" class="ex8-go" data-ex="go" data-v="${esc(a.id)}">${px("compass",22)} Explorar ${esc(a.name)}</button>`}<button type="button" class="ex7-lookbtn wide" data-ex="looks"><img src="${TS().url(myLook())}" alt="">Trocar boneco</button>
          </article>`;})()}
        ${groupsHtml()}
      </aside>
      ${ui.pwd?pwdModal():""}
    </div>`;
  }
  function gmModal(){
    if(!gm.on)return `<div class="ex7-modal" role="dialog" aria-label="Modo Mestre"><div class="ex7-card ex7-pwd">
      <span class="ex7-big">${px("key",44)}</span><b>Modo Mestre</b>
      <form data-ex-form="gm"><input id="ex7Gm" type="password" autocomplete="off" placeholder="Senha do Mestre" maxlength="60"><button type="submit" class="ex7-btn primary">Entrar</button></form>
      <small id="ex7GmMsg" class="ex7-pwdmsg"></small><button type="button" class="ex7-btn ghost" data-ex="gm-close">Cancelar</button></div></div>`;
    const e=exp();
    const tg=(k,label,sub)=>`<label class="ex7-gmopt"><input type="checkbox" data-gm="${k}" ${gm[k]?"checked":""}><span><b>${label}</b><small>${sub}</small></span></label>`;
    return `<div class="ex7-modal" role="dialog" aria-label="Modo Mestre"><div class="ex7-card ex7-gm">
      <b>♛ Modo Mestre</b><p class="ex7-hint">Vale só neste navegador e não vai para o save da ficha.</p>
      ${tg("life","Vida infinita","andar, perigos e derrotas não gastam Vida")}
      ${tg("cool","Resets infinitos","comer e descansar sem esperar 1 hora")}
      <div class="ex7-gmacts">
        <button type="button" class="ex7-btn" data-ex="gm-full">❤ Encher a Vida</button>
        <button type="button" class="ex7-btn" data-ex="gm-reset">⟲ Zerar tempos</button>
        ${e?.world?`<button type="button" class="ex7-btn primary" data-ex="wmiss">📜 Criar missões</button><button type="button" class="ex7-btn" data-ex="gm-heal">✚ Curar o time</button><button type="button" class="ex7-btn" data-ex="wwake">👑 Acordar o chefe daqui</button><button type="button" class="ex7-btn" data-ex="gm-rob">⚖ Chamar a Balance</button><button type="button" class="ex7-btn" data-ex="gm-raid">★ Acender a raid daqui</button><button type="button" class="ex7-btn" data-ex="gm-life">↻ Zerar treinadores e Pokéstops</button>${PER?.painel()||""}`:""}
        ${e&&!e.world?`<button type="button" class="ex7-btn" data-ex="gm-reveal">👁 Revelar a área</button><button type="button" class="ex7-btn" data-ex="gm-heal">✚ Curar o time</button><button type="button" class="ex7-btn" data-ex="gm-new">↻ Nova área</button>`:""}
        <button type="button" class="ex7-btn" data-ex="gm-unlock">🗺 Revelar todas as regiões</button>
        <button type="button" class="ex7-btn" data-ex="gm-wx">${cond().w.ico} Trocar o clima</button>
        <button type="button" class="ex7-btn" data-ex="gm-tod">${cond().t.ico} Hora: ${gm.tod?TOD[gm.tod].label:"relógio"}</button>
        ${e&&!e.world&&BOSSES[e.region]?.[e.area]?`<button type="button" class="ex7-btn" data-ex="gm-boss">👑 Chamar o chefe</button>`:""}
      </div>
      ${e?.world&&FR?.dentro()?`<div class="ex7-gmacts"><button type="button" class="ex7-btn" data-ex="gm-fr" data-v="horda">❄ Chamar uma horda</button><button type="button" class="ex7-btn" data-ex="gm-fr" data-v="guardas">❄ Partir os 4 lacres</button><button type="button" class="ex7-btn" data-ex="gm-fr" data-v="lenha">❄ +10 de lenha e pano</button><button type="button" class="ex7-btn" data-ex="gm-fr" data-v="zera">❄ Zerar Frostrine</button></div>`:""}
      ${worldOn()&&ui.view==="world"?`<details class="w8-tp"><summary>Ir direto para um lugar</summary><div>${ORDER.filter(r=>W8().has(r)).map(r=>`<b>${esc(REGIONS[r].name)}</b>${W8().maps().filter(id=>W8().map(id).region===r&&!/-(casa|centro|loja)/.test(id)).map(id=>`<button type="button" class="ex7-btn" data-ex="wtp" data-v="${id}">${esc(W8().map(id).name)}</button>`).join("")}`).join("")}</div></details>`:""}
      <p class="ex7-hint">No mapa, clique numa região para viajar sem senha.</p>
      <div class="ex7-acts"><button type="button" class="ex7-btn ghost" data-ex="gm-off">Sair do Modo Mestre</button><button type="button" class="ex7-btn primary" data-ex="gm-close">Fechar</button></div></div></div>`;
  }
  function pwdModal(){
    return `<div class="ex7-modal" role="dialog" aria-label="Mudar de região"><div class="ex7-card ex7-pwd">
      <span class="ex7-big">${px("key",44)}</span>
      <b>Viajar para outra região</b>
      <p>Digite a senha que o Mestre entregou. Ela leva o grupo para a região certa.</p>
      <form data-ex-form="pwd"><input id="ex7Pwd" type="text" autocomplete="off" spellcheck="false" placeholder="Senha da região" maxlength="60"><button type="submit" class="ex7-btn primary">Viajar</button></form>
      <small id="ex7PwdMsg" class="ex7-pwdmsg"></small>
      <button type="button" class="ex7-btn ghost" data-ex="pwd-close">Cancelar</button></div></div>`;
  }
  /* treinador(a) no mapa: olha para onde andou; ao andar, desliza da casa anterior */
  const TS=()=>window.hhTrainerSprites;
  /* Lyra, Kleon, Adrien e Haruto só aparecem para quem é Mestre */
  const looks=()=>{const M=gm.on||!!window.hhMesa?.isGm?.()&&!window.hhMesa?.joined?.();return TS().all.filter(c=>!c.outfit&&(!c.gm||M));};
  const okLook=id=>TS()?.all.some(c=>c.id===id)?id:"";
  /* visual do boneco: o escolhido aqui, o do Chalé, o do nome do treinador ou o Explorador */
  function myLook(){let ch="";try{ch=window.hhChalet?.api?.avatarOf?.()||"";}catch(e){}const id=okLook(X().look)||okLook(ch)||okLook(TS()?.byName(trainer().name)?.id)||"ranger";return window.hhRoupa?.dress(id)||id;}
  const baseLook=()=>myLook().split(":")[0];
  document.addEventListener("hh:roupa",()=>{if(root.hidden)return;render();try{groupSync(true);}catch(e){}});
  function sprite(id,face,cls=""){
    const S=TS(),d=["left","right","up"].includes(face)?face:"down";
    return `<span class="ex7-trainer ${cls}"><i class="sp" style="background-image:url(${S.strip(id,d)})"></i>${d==="up"?"":`<i class="bk" style="background-image:url(${S.url(id,d,3)})"></i>`}</span>`;
  }
  function trainerHtml(){
    return `<span class="ex7-me${ui.walk?" walking":""}"><i class="ex7-shadow"></i>${sprite(myLook(),ui.face)}${ui.alert?`<b class="ex7-alert">!</b>`:""}</span>`;
  }
  /* primeira vez na Aventura: apresenta o mundo e pede o boneco (fica salvo em X().intro) */
  function introModal(){
    const cur=ui.pick||baseLook(),c=TS().all.find(q=>q.id===cur)||TS().all[0];
    return `<div class="w8-intro" role="dialog" aria-modal="true" aria-labelledby="w8IntroT"><div class="w8-introcard">
      <header><h2 id="w8IntroT">Bem-vindo à nova Aventura!</h2>
        <p>Agora dá para andar pelas cidades e áreas da campanha. Passe pelo mato alto para achar Pokémon, pesque, procure itens e encontre no mapa os amigos da sua Mesa.</p></header>
      <div class="w8-intropick"><div class="w8-introme" style="--k:${c.color}"><canvas width="${TS().W}" height="${TS().H}" data-introcv aria-hidden="true"></canvas><b>${esc(c.n)}</b></div>
        <div><h3>Escolha seu personagem</h3><div class="w8-intrgrid" role="group" aria-label="Personagens">${looks().map(q=>`<button type="button" style="--k:${q.color}" data-ex="intro-pick" data-v="${q.id}" aria-pressed="${q.id===cur}"><img src="${TS().url(q.id)}" alt=""><span>${esc(q.n)}</span></button>`).join("")}</div>
          <small>Dá para trocar depois no mapa-múndi (botão Mundo).</small></div></div>
      <p class="w8-intronote"><b>Aviso:</b> ${AVISO}</p>
      <button type="button" class="w8-introgo" data-ex="intro-go">Começar a explorar</button></div></div>`;
  }
  const AVISO="estes mapas são só uma representação para o minigame. Eles não mostram os lugares com 100% de precisão em relação à narrativa da campanha.";
  /* o escolhido desfila: anda para cada lado, corre e acena */
  let introT=0;
  function introShow(){
    clearInterval(introT);if(!ui.intro)return;TS().loadPoses?.();
    const Q=TS().POSE,W=[...Array(8)].map((_,i)=>Q.walk+i),still=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||document.documentElement.classList.contains("hh-lite");
    const L=[...["down","left","up","right"].flatMap(d=>[...W,...W].map(f=>[d,f])),...Array.from({length:16},(_,i)=>["left",Q.run+i%8]),...Array.from({length:16},(_,i)=>["down",Q.wave+i%4])];let i=0;
    const f=()=>{const c=root.querySelector("[data-introcv]");if(!c||root.hidden){clearInterval(introT);return;}const [d,fr]=still?["down",0]:L[i++%L.length],g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);g.drawImage(TS().canvas(ui.pick||myLook(),d,fr),0,0);};
    f();introT=setInterval(f,still?600:80);
  }
  /* escolha do boneco */
  function looksModal(){
    const cur=baseLook();
    return `<div class="ex7-modal" role="dialog" aria-label="Escolher boneco"><div class="ex7-card ex7-looks">
      <b>Quem vai explorar?</b>
      ${window.hhRoupa?.list(myLook()).length?`<button type="button" class="ex7-roupa" data-ex="roupa">Abrir o guarda-roupa</button>`:""}<div class="ex7-lookgrid">${looks().map(c=>`<button type="button" class="ex7-look${c.id===cur?" on":""}" style="--k:${c.color}" data-ex="look" data-v="${c.id}" aria-pressed="${c.id===cur}">
        <span class="ex7-lookst"><i class="ex7-shadow"></i>${sprite(c.id,"down","front")}${sprite(c.id,"left","side")}</span><b>${esc(c.n)}</b></button>`).join("")}</div>
      <button type="button" class="ex7-btn ghost" data-ex="looks-close">Fechar</button></div></div>`;
  }
  window.addEventListener("hh:trainer-sprites",()=>{if(!root.hidden&&!ui.cap)render();});
  function afterRender(){
    if(ui.view==="world")return;
    // espera o último render do mesmo clique (log, evento…) para animar o DOM que fica na tela
    if(!ui.walk||ui.walkQ)return;ui.walkQ=true;
    requestAnimationFrame(()=>{ui.walkQ=false;animateWalk();});
  }
  function animateWalk(){
    const w=ui.walk;if(!w)return;ui.walk=null;
    const board=root.querySelector(".ex7-grid");if(!board)return;
    const tiles=board.querySelectorAll(".ex7-tile"),A=tiles[w.from],B=tiles[w.to],me=B?.querySelector(".ex7-me");
    // casas que a névoa acabou de revelar
    (w.revealed||[]).forEach((i,k)=>{const el=tiles[i];if(el){el.classList.add("reveal");el.style.setProperty("--d",(k*70)+"ms");setTimeout(()=>el.classList.remove("reveal"),900+k*70);}});
    if(!A||!B||!me||reduce())return;
    const a=A.getBoundingClientRect(),b=B.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;
    me.classList.add("walking");
    me.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx*.5}px,${dy*.5-8}px)`,offset:.5},{transform:"translate(0,0)"}],{duration:360,easing:"cubic-bezier(.3,.7,.4,1)"}).onfinish=()=>me.classList.remove("walking");
    const dust=document.createElement("i");dust.className="ex7-dust";A.appendChild(dust);setTimeout(()=>dust.remove(),600);
    B.animate([{filter:"brightness(1.25)"},{filter:"none"}],{duration:500});
  }
  function areaView(){
    const e=exp(),a=area(),r=region();
    const tiles=e.tiles.map((t,i)=>{
      const here=i===e.pos,near=neighbors(e.pos).includes(i);
      const cls=["ex7-tile","t-"+t.k,t.seen?"seen":"fog",t.done?"done":"",here?"here":"",near?"near":""].filter(Boolean).join(" ");
      const label=t.seen?`${TERRAIN[t.k].label}${near?` · custa ${costOf(t.k)} Vida`:""}`:"Névoa";
      const boss=e.boss&&e.boss.tile===i;
      const mark=boss?`<b class="ex7-crown${e.boss.done?" done":""}" title="${e.boss.done?"Chefe vencido":"Chefe da área"}">${e.boss.done?"🏆":"👑"}</b>`:t.start?px("path",22):t.special&&t.specialDone?px(t.special==="nest"?"star":t.special==="chest"?"chest":"drop",22):"";
      const allies=(e.allies||[]).filter(a=>a.pos===i);
      return `<button type="button" class="${cls}" data-ex="step" data-v="${i}" ${near?"":"tabindex=\"-1\""} title="${esc(label)}" aria-label="${esc(label)}">
        ${t.seen?`<span class="ex7-tico">${px(T_ICON[t.k],26)}</span>`:"<span class=\"ex7-fogq\">?</span>"}${mark?`<span class="ex7-mark">${mark}</span>`:""}
        ${here?trainerHtml():""}${allies.map((a,k)=>`<span class="ex7-ally face-${esc(a.face)}" style="--k:${k}" title="${esc(a.name)}">${sprite(okLook(a.look)||okLook(TS()?.byName(a.name)?.id)||"scout",a.face)}<em>${esc(a.name)}</em></span>`).join("")}${near&&t.seen?`<span class="ex7-cost">${costOf(t.k)}</span>`:""}</button>`;}).join("");
    const ex=explored(e),C=cond(),br=bossRecord(e);
    const ts=teamState();
    return `<div class="ex7-body ex7-areabody" style="--c:${r.color}">
      <section class="ex7-board">
        <div class="ex7-areahead"><span class="ex7-rico sm">${px(r.icon,24)}</span><div><b>${esc(a.name)}</b><small>${esc(r.name)} · ${a.types.map(t=>TYPE_PT[t]||t).join(" / ")} · ${e.steps} passo(s)</small></div>
          ${mesaOn()&&!e.group?`<button type="button" class="ex7-btn" data-ex="gopen" title="Os outros jogadores da mesa podem entrar nesta mesma área">👥 Chamar o grupo</button>`:""}
          <button type="button" class="ex7-btn" data-ex="leave">⟲ Voltar à cidade</button></div>
        <div class="ex7-progress"><span class="ex7-pbar" title="Casas exploradas"><i style="width:${Math.round(ex.pct*100)}%"></i></span><small>${ex.dn}/${ex.all} casas${BOSSES[e.region]?.[e.area]?(e.boss?(e.boss.done?" · 🏆 chefe vencido":" · 👑 o chefe acordou!"):br&&bossAsleep(e)?" · 🏆 chefe vencido (volta em "+Math.ceil((br.at+BOSS_BACK-Date.now())/36e5)+"h)":` · chefe acorda em ${Math.ceil(ex.all*.8)-ex.dn>0?Math.ceil(ex.all*.8)-ex.dn+" casas":"breve"}`):""}${e.group?` · 👥 ${(e.allies||[]).length?(e.allies||[]).map(x=>esc(x.name)).join(", "):"esperando o grupo"}`:""}</small>${condChip("sm")}</div>
        <div class="ex7-gridwrap wx-${C.wk} tod-${C.tk}"><div class="ex7-grid" style="--w:${W}">${tiles}</div><i class="ex7-wxfx" aria-hidden="true"></i></div>
        <p class="ex7-hint">Clique numa casa vizinha para andar. O número é quanta Vida ela custa.</p>
      </section>
      <aside class="ex7-side">
        <div class="ex7-panel"><h4>Equipe</h4>${ts.length?`<ul class="ex7-team">${ts.map(x=>`<li class="${x.fainted?"out":""}"><img src="${esc(pImg(x.p))}" alt="" width="34" height="34" loading="lazy"><span><b>${esc(x.p.name)}</b><small>Lv. ${Number(x.p.level||1)}</small><i class="ex7-hp"><i style="width:${Math.round(x.pct*100)}%" class="${x.pct<=.25?"low":x.pct<=.5?"mid":""}"></i></i></span></li>`).join("")}</ul>`:`<p class="ex7-empty">Ponha Pokémon na Equipe para batalhar.</p>`}</div>
        <div class="ex7-panel"><h4>Bolsa da expedição</h4>${e.found.length||e.caught.length?`<ul class="ex7-found">${e.caught.map(c=>`<li class="poke">${c.img?`<img src="${esc(c.img)}" alt="" width="26" height="26">`:""}<b>${esc(c.name)}</b><small>capturado</small></li>`).join("")}${e.found.map(f=>`<li>${f.slug?`<img src="${esc(itemSprite(f.slug))}" alt="" width="24" height="24" loading="lazy">`:"<i>₽</i>"}<b>${esc(f.name)}</b><small>${f.money?"":"×"+f.n}</small></li>`).join("")}</ul>`:`<p class="ex7-empty">Nada ainda. Explore!</p>`}</div>
        ${window.hhLife?.eggs().length?`<div class="ex7-panel"><h4>Ovos</h4><ul class="lf7-eggs">${window.hhLife.eggs().map(g=>`<li><span class="lf7-egg" style="--p:${Math.round(100*Math.min(1,g.steps/g.need))}%"></span><span><b>Ovo${g.from?.length?` de ${esc(g.from[0])}`:""}</b><small>${Math.floor(g.steps)}/${g.need} passos</small></span></li>`).join("")}</ul></div>`:""}
        <div class="ex7-panel ex7-logp"><h4>Diário</h4><ol class="ex7-log">${e.log.map(l=>`<li class="${esc(l.c)}">${esc(l.t)}</li>`).join("")}</ol></div>
      </aside>
      ${ui.ev?evModal():""}
    </div>`;
  }
  function foeCard(foe){
    const rar=RAR[foe.rarity]||RAR.common;
    return `<div class="ex7-foe">
      <div class="ex7-foeimg t-${esc(foe.terrain||"grass")}"><img src="${esc(foe.img||foe.sprite)}" alt="${esc(foe.name)}">${foe.shiny?`<span class="ex7-shiny">✨ Shiny</span>`:""}</div>
      <div class="ex7-foeinfo"><b>${esc(foe.name)}</b><small>Lv. ${foe.level} · ${foe.types.map(chip).join("")}</small>
        ${foe.boss?`<span class="ex7-bossb">👑 Chefe da área · HP ×2</span>`:`<span class="ex7-rar r-${esc(foe.rarity)}">${"★".repeat(rar.stars)}${"☆".repeat(4-Math.min(4,rar.stars))} ${esc(rar.label)}</span>`}${foe.special?`<span class="ex7-special">✦ ${esc({inicial:"Inicial",pseudo:"Pseudo-lendário",fossil:"Fóssil",especial:"Especial"}[foe.special]||"Especial")}</span>`:""}</div></div>`;
  }
  function evModal(){
    const ev=ui.ev;
    let inner="";
    if(ev.kind==="loading")inner=ev.boss?`<span class="ex7-big ex7-shake">👑</span><b>O chão treme…</b><p>O chefe da área está vindo.</p>`:`<span class="ex7-big ex7-bounce">${px("grass",56)}</span><b>Algo se mexe…</b><p>Um Pokémon está chegando.</p>`;
    else if(ev.kind==="boss-alert")inner=`<span class="ex7-big ex7-shake">👑</span><b>O chefe acordou!</b><p>Um Pokémon forte e único apareceu num canto da área (a casa com a coroa). Ele tem o dobro de HP. Prepare o time!</p><button type="button" class="ex7-btn primary" data-ex="ok">Entendi</button>`;
    else if(ev.kind==="boss-win")inner=`<span class="ex7-big ex7-pop">🏆</span><b>Chefe vencido!</b><p>${esc(ev.name)} foi derrotado. ₽ ${ev.money.toLocaleString("pt-BR")}${ev.loot.length?` e ${ev.loot.map(l=>`${esc(l.name)} ×${l.n}`).join(", ")}`:""}. O time ganhou +5 de Felicidade.</p><button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`;
    else if(ev.kind==="hatch"){
      if(!ev.started){ev.started=true;window.hhLife?.hatch(ev.egg).then(p=>{ev.mon=p||null;ev.doneH=true;sfx(p?"caught":"error");render();});}
      inner=ev.doneH?(ev.mon?`<span class="ex7-big ex7-pop"><img src="${esc(pImg(ev.mon))}" alt="" width="80" height="80"></span><b>O ovo chocou! Nasceu ${esc(ev.mon.name)}!</b><p>${ev.mon.shiny?"✨ É shiny! ":""}Ele foi para o PC no Lv. 1, já com um pouco de carinho por você.</p>`:`<b>O ovo ainda não quis chocar.</b><p>Sem conexão com a PokéAPI: tente andar mais um pouco.</p>`)+`<button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`
        :`<span class="ex7-big ex7-egg-crack">🥚</span><b>Ué? O ovo está se mexendo!</b><p>Está chocando…</p>`;
    }
    else if(ev.kind==="poke"&&ui.view==="world"){
      const hasBall=balls().length>0,alive=teamState().some(x=>!x.fainted),f=ev.foe,sc=sceneOf(f),rar=RAR[f.rarity]||RAR.common;
      const ts=teamState(),lid=ts.find(x=>!x.fainted&&String(x.p.id)===String(ui.lider))||ts.find(x=>!x.fainted),b0=balls()[0];let cn=null;if(b0)try{const q=nac({foe:f,info:{pct:1,fainted:false,status:"",turn:ev.round||1},myLevel:Number(lid?.p.level||1),turn:ev.round||1},b0.id,false);cn=q.value;}catch(e){}
      return window.hhEncontro.html({foe:f,cena:sc,look:myLook(),lider:String(lid?.p.id??""),vivo:alive,capturado:(state.pokemon||[]).some(p=>norm(p.name)===norm(f.name)),raro:rar.label,raroN:rar.stars,
        especial:f.special?({inicial:"Inicial",pseudo:"Pseudo-lendário",fossil:"Fóssil",especial:"Especial"}[f.special]||"Especial"):"",
        fuga:window.hhItensUso?.fuga()||"",bola:hasBall?{n:balls().reduce((a,b)=>a+b.qty,0),nac:cn}:null,time:ts.map(x=>({id:String(x.p.id),nome:x.p.name,img:pImg(x.p),lv:Number(x.p.level||1),pct:x.pct,fora:x.fainted})),
        frase:f.boss?`${f.name} bloqueia o caminho!${f.help?" O grupo cansou o chefe.":""}`:f.fished?`Um ${f.name} mordeu a isca!`:`Um ${f.name} selvagem apareceu!`});
    }
    else if(ev.kind==="poke"){
      const hasBall=balls().length>0,alive=teamState().some(x=>!x.fainted);
      inner=`<p class="ex7-evtitle">${ev.foe.boss?"👑 O chefe da área apareceu!":"Um Pokémon selvagem apareceu!"}</p>${foeCard(ev.foe)}
        <div class="ex7-acts">
          <button type="button" class="ex7-btn primary" data-ex="battle" ${alive?"":"disabled"}>⚔ Batalhar</button>
          <button type="button" class="ex7-btn" data-ex="ball" ${hasBall?"":"disabled"} title="${hasBall?"Lançar sem batalhar (o Pokémon está com a Vida cheia)":"Sem Poké Balls na Bolsa nem no Inventário"}">◓ Poké Ball</button>
          <button type="button" class="ex7-btn ghost" data-ex="flee">🏃 Fugir <small>${esc(window.hhItensUso?.fuga()||"−1 Vida")}</small></button></div>
        ${alive?"":`<small class="ex7-warn">Todo o time está desmaiado.</small>`}${hasBall?"":`<small class="ex7-warn">Sem Poké Balls na Bolsa nem no Inventário de Viagem.</small>`}`;
    }
    else if(ev.kind==="item")inner=`<span class="ex7-big ex7-pop"><img src="${esc(itemSprite(ev.slug))}" alt="" width="64" height="64"></span><b>Você achou ${esc(ev.name)} ×${ev.n}!</b><p>${ev.bag?"Foi para a Bolsa.":"Foi para o Inventário de Viagem."}</p><button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`;
    else if(ev.kind==="money")inner=`<span class="ex7-big ex7-pop">${px("chest",56)}</span><b>₽ ${ev.n.toLocaleString("pt-BR")}!</b><p>Dinheiro perdido no caminho.</p><button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`;
    else if(ev.kind==="hazard")inner=`<span class="ex7-big ex7-shake">${px("heart",48)}</span><b>Perigo!</b><p>${esc(ev.text)}</p><p class="ex7-dmg">−${ev.n} Vida</p><button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`;
    else if(ev.kind==="spring")inner=`<span class="ex7-big ex7-pop">${px("drop",56)}</span><b>Fonte cristalina</b><p>O time recuperou 50% do HP e você, 25% da Vida.</p><button type="button" class="ex7-btn primary" data-ex="ok">Continuar</button>`;
    else if(ev.kind==="capture")return captureModal();
    return `<div class="ex7-modal" role="dialog"><div class="ex7-card">${inner}</div></div>`;
  }
  const foe_=C=>C.foe.name;
  function captureModal(){
    const K=ui.cap,C=K.C,bl=balls(),be=ballById(K.ball),td=throwData(C,be),ph=K.phase,fainted=C.info.fainted,rar=RAR[C.foe.rarity]||RAR.common;
    const n=be?nac(C,K.ball,false):null,ST={slp:"sleep",frz:"freeze",par:"paralysis",psn:"poison",tox:"poison",brn:"burn"};
    K.scene.set({scene:area()?.scene||"standard",img:C.foe.img||C.foe.sprite,name:C.foe.name,level:C.foe.level,rarity:C.foe.rarity,rarityLabel:C.foe.boss?"Chefe da área":rar.label,
      hp:fainted?0:Math.max(1,Math.round((C.info.pct??1)*100)),status:ST[C.info.status]||"none",statusLabel:STATUS_CAP[C.info.status]?.label||"",...(be?{ball:be.img}:{}),hasBall:!!be,
      target:td.target,crit:td.crit,...(n?{nac:n.auto?"Certa":n.value+"%"}:{}),dice:!!ui.capDice});
    let body="";
    if(ph==="aim"||ph==="busy"){
      const dis=ph==="busy"?"disabled":"";
      body=`<div class="cp8-dock">${hhCatch.seta(-1)}<div class="cp8-balls">${bl.length?bl.map(b=>{const bb=ballBonus(b,C);return `<button type="button" class="cp8-ball${b.id===K.ball?" on":""}${bb.auto||bb.bonus>30?" vale":""}" data-ex="pickball" data-v="${esc(b.id)}" ${dis} title="${esc((b.src==="inv"?"Inventário de Viagem · ":"Bolsa · ")+(bb.note||""))}"><img src="${esc(itemSprite(b.img))}" alt="" width="44" height="44"><em>${b.qty}</em><b>${esc(b.name)}</b><small>${bb.auto||(fainted&&/^(un)?common$/.test(C.foe.rarity))?"Certa":(v=>`${v>=0?"+":""}${v}`)(fainted?hhBolas.metade(bb.bonus):bb.bonus)}</small></button>`;}).join(""):`<p>Sem Poké Balls na Bolsa nem no Inventário de Viagem.</p>`}</div>${hhCatch.seta(1)}
          <div class="cp8-mode"><button type="button" class="${ui.capDice?"":"on"}" data-ex="capmode" data-v="" ${dis}>Minigame</button><button type="button" class="${ui.capDice?"on":""}" data-ex="capmode" data-v="1" ${dis}>Dado</button></div></div>
        ${(L=>L.length?`<div class="cp8-frutas"><span>${K.fruta?`${esc(foe_(C))} comeu ${esc(K.fruta.n)}`:"Dar uma fruta"}</span>${K.fruta?"":L.map(f=>`<button type="button" data-ex="fruta" data-v="${f.s}" ${dis} title="${esc(CATALOG()?.get(f.s)?.description||"")}"><img src="${esc(itemSprite(f.s))}" alt="" width="28" height="28">${esc(f.n)} <em>×${f.q}</em></button>`).join("")}</div>`:"")(K.fruta?[1]:window.hhItensUso?.frutas()||[])}
        <div class="cp8-ballrule"><span>Arremesso: Corpo ${td.body}${td.st?.throw?` +${td.st.throw} ${td.st.label}`:""}${td.skill?"":" −15 sem a perícia"}${td.calma?` +${td.calma} ${esc(td.fr.n)}`:""}${td.bola?` ${td.bola>0?"+":"−"}${Math.abs(td.bola)} ${esc(be.name)}`:""} · crítico até ${td.crit} (+10 no NAC)</span>${be?`<span><b>${esc(be.name)}</b> ${esc(ballBonus(be,C).note)}</span>`:""}${fainted&&n&&!n.auto?`<em>Desmaiado: o NAC é fixo e a bola vale metade.</em>`:n&&n.raw>95?`<em>Soma ${n.raw}, o NAC vai até 95.</em>`:n&&n.raw<5?`<em>Soma ${n.raw}, o NAC mínimo é 5.</em>`:""}</div>
        ${n?`<ul class="cp8-parts">${n.parts.map(([k,v])=>`<li class="${v>0?"pos":v<0?"neg":""}"><span>${esc(k)}</span><b>${typeof v==="number"?(v>=0?"+":"−")+Math.abs(v):"certa"}</b></li>`).join("")}</ul>`:""}
        <div class="ex7-acts">${ui.capDice?`<button type="button" class="ex7-btn primary" data-ex="dice" ${be?dis:"disabled"}>Rolar arremesso</button>`:""}<button type="button" class="ex7-btn ghost" data-ex="capback" ${dis}>${C.inBattle?"← Voltar à batalha":fainted?"Deixar ir":"← Voltar"}</button></div>
        ${C.inBattle?`<small class="ex7-hint">A Poké Ball gasta a ação do turno.</small>`:""}`;
    }else if(ph==="caught")body=`<p>${esc(C.foe.name)} foi enviado para o PC da ficha.</p><div class="ex7-acts"><button type="button" class="ex7-btn primary" data-ex="capback">Continuar</button></div>`;
    else body=`<p>${K.fled?`<b>${esc(C.foe.name)} fugiu!</b>`:C.inBattle?"A batalha continua: o selvagem age neste turno.":"Acabaram as Poké Balls."}</p><div class="ex7-acts"><button type="button" class="ex7-btn primary" data-ex="capback">${C.inBattle?"← Voltar à batalha":K.fled||fainted?"Continuar":"← Voltar"}</button></div>`;
    return `<div class="ex7-modal" role="dialog" aria-label="Captura"><div class="ex7-card ex7-cap"><div data-capslot></div><div class="cp8">${body}</div></div></div>`;
  }
  /* ---------- Mundo: andar pelo mapa (world-engine-v8.js) ---------- */
  const W8=()=>window.hhWorld,worldOn=()=>!!W8()?.has(X().region);
  function wst(){const x=X();x.world=x.world||{};const w=x.world;for(const k of ["items","seen","woke","rest"])w[k]=w[k]||{};return w;}
  function wexp(m){
    const x=X();let e=x.exp;if(!e||!e.world||e.region!==m.region){e=x.exp={world:true,region:m.region,area:"cidade",tiles:[],pos:0,teamHp:e?.region===m.region?e.teamHp||{}:{},log:[],found:[],caught:[],steps:0,at:Date.now()};}
    e.area=m.area||"cidade";return e;
  }
  function goRegion(id){const x=X();x.region=id;if(!x.known.includes(id))x.known.push(id);const hp=x.exp?.teamHp||{};x.exp=null;x.world={...wst()};const m=W8().map(W8().home[id]);if(m)wexp(m).teamHp=hp;save();}
  function startWorld(){
    const w=X().world,home=W8().home[X().region];W8().setup(HOOKS);const cur=W8().pos;
    if(cur&&W8().cur.region===X().region&&w?.map===cur.map)return;
    const m=w?.map&&W8().maps().includes(w.map)&&W8().map(w.map);
    if(m&&m.region===X().region)W8().enter(w.map,w.x,w.y,w.face,{now:1});else W8().enter(home,null,null,"up",{now:1});
  }
  let posN=0;
  function keepPos(force){const p=W8()?.pos;if(!p||W8().cur.region!==X().region)return;Object.assign(wst(),p);if(force||++posN%12===0)save();}
  const ITEM_BACK=6*36e5,SPOT_BACK={stop:12e5,spring:36e5,nest:6*36e5,chest:20*36e5,clam:20*36e5};
  const bosses={};
  function loadBoss(m){
    const k=`${m.region}:${m.area}`,sp=BOSSES[m.region]?.[m.area];if(!sp||bosses[k])return;bosses[k]={species:sp,img:null,pad:0};
    fetch(`https://pokeapi.co/api/v2/pokemon/${sp}`).then(q=>q.json()).then(d=>{const im=new Image();im.onload=()=>{bosses[k].img=im;bosses[k].pad=10;W8().redraw();};im.src=d.sprites?.front_default||"";}).catch(()=>{});
  }
  const pct=m=>{const s=wst().seen[m.id]||{};return m.sec?.length?m.sec.filter(k=>s[k]).length/m.sec.length:0;};
  const spotLeft=(t,m,x,y)=>{const at=wst().rest[`${t}:${m.id}:${x},${y}`]||0;return Math.max(0,at+SPOT_BACK[t]-Date.now());};
  const spotUse=(t,m,x,y)=>{wst().rest[`${t}:${m.id}:${x},${y}`]=Date.now();save();};
  let since=0,lifeN=0,eggN=0;
  const NAMES={enfermeira:"Enfermeira",vendedor:"Vendedor",ferreiro:"Ferreiro",guarda:"Guarda",anciao:"Ancião",cavaleira:"Cavaleira",minerador:"Minerador",coveiro:"Coveiro",viuva:"Viúva",crianca:"???"};
  const dexOf=p=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}};
  /* quem no time (de pé) sabe o move; o Mestre pode usar qualquer um para testar */
  function knows(move){const alive=teamState().filter(x=>!x.fainted).map(x=>x.p),p=alive.find(p=>(p.moves||[]).some(q=>String(q?.name||"").toLowerCase().replace(/[^a-z]/g,"")===move.replace(/[^a-z]/g,"")))||(gm.on?alive[0]:null);if(!p)return null;const alt=/mega|gmax|alola|galar|hisui|paldea/i.test(p.name||"");return {id:alt?0:dexOf(p),shiny:!!p.shiny,name:p.name,url:pImg(p),vira:!!window.hhBicho?.virado(p.name,p.speciesName,p.apiData?.speciesName)};}
  const RODS=[[0,"Vara Velha",.8,0],[8,"Vara Boa",1,1],[25,"Super Vara",1.2,3]],rod=()=>[...RODS].reverse().find(q=>Number(X().fish||0)>=q[0]);
  /* jogar a linha cansa, na Aventura e no Chalé: false = Vida insuficiente */
  const fishVida=()=>window.hhLoot.FISH.vida;
  function tireFish(){const n=fishVida(),h=hpNow();if(h<n){const ms=Math.ceil((n-h)/maxHp()*REGEN_MS);W8().say("",[`Você está cansado demais para pescar: custa ${n} de Vida. Dá para tentar em ${fmtTime(ms)}.`]);return false;}setHp(h-n);return true;}
  async function dive(d){W8().stop();ui.busy=true;await window.hhEncFx?.cover("water");await W8().enter(d.to,d.x,d.y,"down",{now:1});ui.busy=false;await reveal();}
  /* o baú de um é festa de todos: amigos por perto ganham um achado também */
  function shareFind(what){W8().near(14).forEach(o=>W8().tell("find",{m:W8().cur.id,w:what},o.id));}
  const placeName=o=>{const m=W8().maps().includes(o.map)&&W8().map(o.map);return !m?"":known(m.region)?m.name:"um lugar que você ainda não conhece";};
  const mayGo=o=>{const m=W8().maps().includes(o.map)&&W8().map(o.map);if(!m)return "Não dá para chegar lá.";if(FR?.preso()&&m.region!=="frostrine")return FR.fala();{const k=FR?.veta(o.map);if(k)return k;}if(!known(m.region)&&!gm.on)return PT()?.isGm()?"Ligue o Modo Mestre (♛) para ir a uma região que você não abriu aqui.":"Você ainda não descobriu essa região.";if(m.fundo&&!knows("dive"))return "É debaixo d'água: você precisa de um Pokémon com Dive.";return true;};
  async function goTo(id){const o=(W8().peers||[]).find(q=>q.id===id);if(!o){toast("Seu amigo saiu do mapa.");return;}const k=mayGo(o);if(k!==true){toast(k);return;}ui.wgroup=false;W8().stop();render();ui.busy=true;await window.hhEncFx?.cover("tech");const m=W8().map(o.map);if(m.region!==X().region)goRegion(m.region);const at=[[-1,0,"right"],[1,0,"left"],[0,1,"up"],[0,-1,"down"]].map(([a,b2,d])=>[o.x+a,o.y+b2,d]).find(([x,y])=>{const k=y*m.w+x;return x>=0&&y>=0&&x<m.w&&y<m.h&&m.reachS[k]&&!!m.wet[k]===!!m.wet[o.y*m.w+o.x]&&!m.warps.has(k)&&m.lvl[k]===m.lvl[o.y*m.w+o.x];})||[o.x,o.y,o.dir];await W8().enter(o.map,...at,{now:1});ui.busy=false;await reveal();}
  const pend={},seenG=new Set();let findAt=0;
  /* tudo que dá para dar de presente: Bolsa e Inventário de Viagem */
  function giftable(){const out=[];try{BAG_CONSUMABLE_BY_SLUG.forEach((it,slug)=>{const q=bagQuantity(slug);if(q>0)out.push({slug,name:it.name,q});});}catch(e){}for(const i of invItems())if(i.apiName&&Number(i.qty||0)>0&&CATALOG()?.has(i.apiName)&&!out.some(o=>o.slug===i.apiName))out.push({slug:i.apiName,name:i.name,q:Math.floor(i.qty)});return out;}
  function takeOne(slug){if(isBag(slug)&&bagQuantity(slug)>0){setBagQuantity(slug,bagQuantity(slug)-1,{render:false,save:false});return true;}const it=invItems().find(i=>i.apiName===slug&&Number(i.qty)>0);if(!it)return false;it.qty=Number(it.qty)-1;return true;}
  function sendGift(slug){const to=ui.wgift;if(!to||!giftable().some(g=>g.slug===slug))return;const g=Math.random().toString(36).slice(2,10);pend[g]={slug,name:to.name};ui.wgift=null;if(!W8().tell("gift",{g,i:slug},to.id)){delete pend[g];toast("Sem conexão com a mesa.");}else setTimeout(()=>{if(pend[g]){delete pend[g];toast(`${to.name} não recebeu. O item continua com você.`);}},9000);render();}
  function giftModal(){const L=giftable();return `<div class="ex7-modal" role="dialog" aria-label="Dar item"><div class="ex7-card w8-gift"><b>Dar para ${esc(ui.wgift.name)}</b>${L.length?`<div class="w8-gifts">${L.map(g=>`<button type="button" data-ex="wgive" data-v="${esc(g.slug)}"><img src="${esc(itemSprite(g.slug))}" alt="" width="34" height="34" loading="lazy"><span>${esc(g.name)}</span><small>×${g.q}</small></button>`).join("")}</div>`:"<p>Você não tem itens para dar.</p>"}<button type="button" class="ex7-btn ghost" data-ex="wgift-close">Cancelar</button></div></div>`;}
  function groupPanel(){
    const T=PT();if(!T)return "";const s=T.session(),priv=T.isPrivate(),peers=W8().peers||[],inIds=new Set(peers.map(o=>o.id));
    const off=T.list().filter(o=>!inIds.has(o.id)),opn=T.open(),homes=T.mesas().map(c=>`@${c}`).filter(c=>c!==s),mesaNm=c=>{const q=window.hhMesa?.state||{};return c.slice(1)===String(q.gmCode)&&q.gmName?q.gmName:c.slice(1)===String(q.mesa)&&q.mesaName?q.mesaName:"da Mesa";};
    const head=!s?`<p>Crie uma sessão e mande o convite, ou entre com o código de um amigo.</p>`
      :priv?`<div class="w8-sess"><small>Código da sessão</small><b>${esc(s)}</b><nav><button type="button" data-ex="scopy" data-v="link">Copiar convite</button><button type="button" data-ex="scopy" data-v="code">Copiar código</button></nav></div>`
      :`<div class="w8-sess"><small>Sessão da Mesa</small><b class="nm">${esc(mesaNm(s))}</b></div>`;
    const pal=o=>`<div class="w8-pal"><img src="${TS().url(okLook(o.look)||"ranger")}" alt=""><span><b>${esc(o.name)}</b><small>${o.st==="b"?"Em batalha · ":""}${esc(placeName(o))}</small>${o.v!=null?`<i class="ex7-hp"><i style="width:${o.v}%" class="${o.v<=25?"low":o.v<=50?"mid":""}"></i></i>`:""}</span><nav><button type="button" data-ex="wgoto" data-v="${esc(o.id)}">Ir até lá</button><button type="button" data-ex="wfollow" data-v="${esc(o.id)}">${W8().following===o.id?"Parar":"Seguir"}</button><button type="button" data-ex="wgift" data-v="${esc(o.id)}">Dar item</button></nav></div>`;
    return `<aside class="w8-team w8-group"><b>Grupo</b>${head}
      ${s?peers.length?peers.map(pal).join("")+(T.hidden?"":`<button type="button" class="w8-callall" data-ex="wcall">Chamar todos para cá</button>`)+`<p>Juntos no mesmo mapa: achados melhores, névoa dividida e chefes mais fracos.</p>`:`<p>Ninguém mais nesta sessão agora.</p>`:""}
      ${off.length?`<h4>Online na Mesa</h4>${off.map(o=>`<div class="w8-on"><span><b>${o.gm?"♛ ":""}${esc(o.name)}</b><small>${o.on?o.s===s?"Entrando…":"Em outra sessão":"Fora da Aventura"}</small></span><button type="button" data-ex="sinvite" data-v="${esc(o.id)}" ${ui.inv?.[o.id]>Date.now()?"disabled":""}>${ui.inv?.[o.id]>Date.now()?"Convidado":"Convidar"}</button></div>`).join("")}`:""}
      ${opn.length?`<h4>Sessões abertas</h4>${opn.map(o=>`<div class="w8-on"><span><b>${esc(o.names.join(", "))}</b><small>${esc(o.s)}</small></span><button type="button" data-ex="sjoin" data-v="${esc(o.s)}">Entrar</button></div>`).join("")}`:""}
      ${homes.map(c=>`<button type="button" class="w8-callall plain" data-ex="sjoin" data-v="${esc(c)}">${priv?"Voltar para a":"Entrar na"} sessão ${mesaNm(c)==="da Mesa"?"da Mesa":`da mesa ${esc(mesaNm(c))}`}</button>`).join("")}
      ${priv&&!homes.length?`<button type="button" class="w8-callall plain" data-ex="sjoin" data-v="">Sair da sessão</button>`:""}
      ${priv?"":`<button type="button" class="w8-callall${s?" plain":""}" data-ex="screate">Criar sessão com código</button>`}
      <form class="w8-code" data-ex-form="sess"><input id="w8Code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" aria-label="Código da sessão"><button type="submit">Entrar</button></form>
      ${gm.on||T.isGm()?`<label class="w8-hide"><input type="checkbox" data-party="hide" ${T.hidden?"checked":""}> ♛ Ficar invisível para os jogadores</label>`:""}</aside>`;
  }
  /* entra numa sessão (convite, código, link ou lista) e, se veio de alguém, vai até a pessoa */
  function enterSession(s,from=""){
    if(ui.fighting||ui.ev){toast("Termine a batalha antes de trocar de sessão.");return false;}
    if(!PT().join(s)){toast("Esse código não é válido. São 5 letras ou números.");return false;}
    ui.joinTo=from||"";ui.joinAt=Date.now();W8().connect();render();clearTimeout(ui.joinT);
    ui.joinT=setTimeout(()=>{if(PT().session()&&!(W8().peers||[]).length&&PT().isPrivate())toast("Ninguém nesta sessão ainda. Quando alguém entrar, aparece aqui.");},6000);return true;
  }
  function joinedPeer(){const id=ui.joinTo;if(!id||ui.intro||ui.busy||ui.fighting||ui.ev||Date.now()-ui.joinAt>60000)return;if(!(W8().peers||[]).some(o=>o.id===id))return;ui.joinTo="";goTo(id);}
  function accept(q){
    if(window.hhArena?.battle||ui.fighting){toast("Termine a batalha antes de entrar na sessão.");return;}
    if(root.hidden)open();if(ui.view!=="world"&&worldOn()){ui.view="world";startWorld();}
    if(enterSession(q.s,q.id)&&!q.id)toast("Você entrou na sessão "+q.s+".");
  }
  async function copy(v,ok){try{await navigator.clipboard.writeText(v);toast(ok);}catch(e){prompt("Copie:",v);}}
  const paintGroup=()=>{const q=root.querySelector(".w8-group");if(!q)return;const i=q.querySelector("#w8Code"),v=i?.value||"",f=document.activeElement===i,y=q.scrollTop;q.outerHTML=groupPanel();const n=root.querySelector(".w8-group"),k=n?.querySelector("#w8Code");if(n)n.scrollTop=y;if(k){k.value=v;if(f)k.focus({preventScroll:true});}};
  if(PT()){
    PT().on(()=>{if(!root.hidden&&ui.view==="world")paintGroup();});
    PT().setWorld(()=>({on:HOOKS.open(),map:W8()?.cur?.id||"",look:TS()?myLook():""}));
    PT().onInvite(q=>{if(root.hidden||ui.view!=="world"||ui.intro)return false;sfx("level");W8().call(`<b>${esc(q.name)}</b> chamou você para a sessão ${q.s[0]==="@"?"da Mesa":esc(q.s)}`,"Entrar",()=>accept(q),30000);return true;});
  }
  const PEER={
    find(p,o){if(p.m!==W8().cur?.id||Date.now()-findAt<15000)return;findAt=Date.now();const l=gain("ground",1,{quiet:true,text:`${o.name} dividiu com você:`})[0];W8().call(`<b>${esc(o.name)}</b> ${p.w==="abriu uma ostra"?"abriu uma ostra":"abriu um baú"} e dividiu com você: ${esc(l.money?l.name:`${l.name} ×${l.n}`)}`);},
    boss(p,o){if(p.m!==W8().cur?.id||Date.now()-(PEER.at||0)<60000)return;PEER.at=Date.now();const n=clamp(Number(p.l)||1,1,80)*50,tr=trainer();tr.money=Number(tr.money||0)+n;const l=gain("chest",1,{quiet:true,text:"Ajudando contra o chefe, você ganhou"})[0];W8().call(`Vocês venceram o chefe <b>${esc(String(p.b||"").slice(0,24))}</b>! Sua parte: ₽ ${n.toLocaleString("pt-BR")} e ${esc(l.money?l.name:`${l.name} ×${l.n}`)}`);W8().emote("😄");},
    gift(p,o){const k=String(p.i||"");if(!(isBag(k)||CATALOG()?.has(k)))return;W8().tell("gack",{g:p.g},o.id);if(seenG.has(p.g))return;seenG.add(p.g);giveItem(k,1);log(`${o.name} deu ${itemName(k)} para você.`,"good");save();try{renderAll();}catch(e){}if(HOOKS.blocked()||!W8().cur)W8().call(`<b>${esc(o.name)}</b> deu <b>${esc(itemName(k))}</b> para você`);else showGot([{slug:k,n:1,name:itemName(k)}],`${o.name} deu para você:`);},
    gack(p){const g=pend[p.g];if(!g)return;delete pend[p.g];takeOne(g.slug);save();hhFichaDepois();toast(`${g.name} recebeu ${itemName(g.slug)}.`);W8().emote("😄");},
    hp(p,o){if(Date.now()-(PEER.hpAt||0)<3000)return;PEER.hpAt=Date.now();setHp(hpNow()+10);paintHp();sfx("heal");W8().call(`<b>${esc(o.name)}</b> dividiu 10 de Vida com você`);},
    hi5(p,o){W8().emote("😄");if(Date.now()-Number(X().hi5||0)>36e5){X().hi5=Date.now();team().forEach(q=>window.hhLife?.addHappy(q,1));W8().call(`<b>${esc(o.name)}</b> tocou aqui! Seu time ficou mais feliz`);save();}else W8().call(`<b>${esc(o.name)}</b> tocou aqui!`,"",null,4000);},
    call(p,o){W8().call(`<b>${esc(o.name)}</b> está chamando você em ${esc(placeName(o)||"outro lugar")}`,"Ir até lá",()=>goTo(o.id));sfx("level");},
    say(p,o){W8().call(`<b>${esc(o.name)}</b>: ${esc(String(p.s||"").slice(0,70))}`,"",null,7000);}
  };
  /* treinadores, Pokéstops, raids e a Equipe Balance (explore-life-v8.js) */
  const LCTX={maxHp,ui,X,wst,save,render,renderAll:()=>renderAll(),trainer,team,teamState,teamAvg,region,regions:REGIONS,area,exp,cond,known,mayGo,goTo,goRegion,gm,hpNow,setHp,paintHp,giveItem,takeOne,giftable,rollLoot,itemName,showGot,openCapture,log,toast,sfx,cover,reveal,endExpedition,spotLeft,spotUse,fmtTime,esc,chip,TS,okLook,myLook,myName,body,root,temBola:()=>balls().length>0,scene:()=>sceneOf({}),blocked:()=>HOOKS.blocked(),
    /* encontro com um Pokémon já escolhido, e encontro raro (rastro) */
    async encontra(foe,tile="grass"){ui.busy=true;sfx("encounter");await cover(FXK[tile]||"grass");ui.busy=false;foe.terrain=tile;window.hhPorydex?.viu(foe);ui.ev={kind:"poke",foe,round:1,tile};render();await reveal();},raro:(k="grass")=>encounter({k},{nest:true}),bal:()=>BAL,exped:()=>EXPD,
    fato:e=>{try{MIS?.ev(e);CID?.ev(e);FR?.ev(e);EXPD?.ev(e);}catch(err){console.error(err);}}};
  const LIFE=window.hhExploreLife?.(LCTX)||null,COL=LIFE&&window.hhColiseu?.({...LCTX,fight:LIFE.fight})||null;PEER.duel=(p,o)=>COL?.peer(p,o);
  /* Ginásios (ginasio-v8.js) */
  const GIN=LIFE&&window.hhGinasio?.({...LCTX,fight:LIFE.fight})||null;
  /* concursos do Teatro de Helikon (concurso-v8.js) */
  /* missões do Mestre (missoes-v8.js) */
  const MIS=window.hhMissoes?.({...LCTX,life:LIFE,per:()=>PER,tipoNome:TYPE_PT,itemSprite,tem:s=>isBag(s)?bagQuantity(s):invItems().filter(i=>i.apiName===s).reduce((a,i)=>a+Number(i.qty||0),0),
    *itens(){const v=new Set();for(const M of [typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"?BAG_CONSUMABLE_BY_SLUG:null,CATALOG()])if(M)for(const [s,i] of M)if(!v.has(s)&&i?.name){v.add(s);yield [s,i.name];}}})||null;PEER.ms=(p,o)=>MIS?.peer(p,o);
  const CC=window.hhConcurso?.(LCTX)||null;PEER.cc=(p,o)=>CC?.peer(p,o);
  /* Pory: PC, cura e venda no meio da exploração (pory-v8.js) */
  const PORY=window.hhPory?.({ui,X,save,render,renderAll:()=>renderAll(),trainer,exp,invItems,itemSprite,catalog:CATALOG,pImg,dexOf,esc,sfx,blocked:()=>HOOKS.blocked()})||null;
  /* Fly e Extreme Speed (viagem-v8.js) */
  const CID=window.hhCidades?.({...LCTX,tipoNome:TYPE_PT,tem:s=>isBag(s)?bagQuantity(s):invItems().filter(i=>i.apiName===s).reduce((a,i)=>a+Number(i.qty||0),0)})||null;
  const FR=window.hhFrost?.({...LCTX,life:LIFE})||null;PEER.fr=(p,o)=>FR?.peer(p,o);if(window.hhValeria&&GIN)Object.assign(window.hhValeria,{premia:()=>GIN.premia("nevasca"),batalha:()=>GIN.abre("nevasca","imp")});
  const EVO=window.hhEvoAventura?.(LCTX)||null;
  const VIAG=window.hhViagem?.({...LCTX,known:r=>known(r)&&(!FR?.preso()||r==="frostrine"),knows,maps:MAPS,mapOf,order:ORDER,px,keepPos})||null;PEER.viaj=(p,o)=>VIAG?.peer(p,o);
  PEER.raid=(p,o)=>LIFE?.peer(p,o);PEER.rob=(p,o)=>LIFE?.robbed(p,o);PEER.help=(p,o)=>LIFE?.help(p,o);
  /* perícias da ficha no mundo (pericias-v8.js), missões de campo (exped-v8.js) e testes no caminho (trilha-v8.js) */
  const PER=window.hhPericias?.(LCTX)||null,EXPD=PER&&LIFE&&window.hhExped?.({...LCTX,life:LIFE,per:PER})||null,TRI=PER&&LIFE&&window.hhTrilha?.({...LCTX,life:LIFE,per:PER})||null;PEER.pt=(p,o)=>PER?.peer(p,o);const BAL=EXPD&&window.hhBalanca?.({...LCTX,life:LIFE,per:PER})||null;PEER.bal=(p,o)=>BAL?.peer(p,o);
  /* acampamento no mapa (acampa-v8.js) */
  const ACA=PER&&window.hhAcampa?.({...LCTX,per:PER,dexOf,dorme:o=>sleep("",o),descansoEm:()=>coolLeft("restAt")})||null;PEER.ac=(p,o)=>ACA?.peer(p,o);
  const HOOKS={
    ghost:()=>!!PT()?.hidden,gm:()=>gm.on||(!!PT()?.isGm()&&!mesaOn()),
    open:()=>ui.view==="world"&&(!root.hidden||!!ui.fighting),fighting:()=>!!ui.fighting,life:()=>Math.round(100*hpNow()/maxHp()),
    surfer:()=>knows("surf"),used:(m,t,x,y)=>LIFE?.used(m,t)??spotLeft(t,m,x,y)>0,mayGo,
    vistaCaiu(){toast("O mapa estava pesado aqui e voltou para a vista 2D.");render();},
    people:m=>EXPD?.campo(m)?[]:[...(LIFE?.people(m)||[]),...(MIS?.people(m)||[]),...(CID?.people(m)||[]),...(EXPD?.people(m)||[])],talk:n=>!!EXPD?.talk(n)||!!MIS?.talk(n)||!!CID?.talk(n)||!!GIN?.talk(n)||!!CC?.talk(n)||!!COL?.talk(n)||!!LIFE?.talk(n),veloz:()=>!!window.hhEquip?.tem("runningshoes"),flat:(q,m)=>EXPD?.flat(q,m),pick:(m,x,y)=>BAL?.pega(m,x,y)||EXPD?.pega(m,x,y)||ACA?.pega(m,x,y)||TRI?.pega(m,x,y)||null,agachou:()=>EXPD?.hud(),tick:(dt,m)=>{EXPD?.tick(dt,m);if(EXPD?.campo(m)){EVO?.tick(dt);return;}LIFE?.tick(dt,m);MIS?.tick(dt,m);CID?.tick(dt,m);FR?.tick(dt,m);EVO?.tick(dt);},barra:(m,w)=>!!FR?.barra(m,w),use:(m,x,y,a)=>!!BAL?.use(m,x,y)||!!EXPD?.use(m,x,y,a)||!EXPD?.campo(m)&&!!MIS?.use(m,x,y)||!!CID?.use(m,x,y,a)||!!FR?.use(m,x,y,a)||!!ACA?.use(m,x,y,a)||!!TRI?.use(m,x,y,a),hint:(m,x,y,a)=>BAL?.hint(m,x,y)||EXPD?.hint(m,x,y,a)||!EXPD?.campo(m)&&MIS?.hint(m,x,y)||ACA?.hint(m,x,y)||TRI?.hint(m,x,y,a)||CID?.hint(m,x,y,a)||FR?.hint(m,x,y,a)||LIFE?.hint(a)||COL?.hint(a)||CC?.hint(a)||PORY?.hint(a)||"",ents:(E,q,m)=>{BAL?.ents(E,q,m);EXPD?.ents(E,q,m);if(EXPD?.campo(m)){PORY?.ents(E,q,m);return;}TRI?.ents(E,q,m);ACA?.ents(E,q,m);LIFE?.ents(E,q,m);GIN?.ents(E,q,m);MIS?.ents(E,q,m);CID?.ents(E,q,m);FR?.ents(E,q,m);PORY?.ents(E,q,m);},
    lost(o){toast(o?`Você perdeu ${o.name} de vista.`:"");},
    /* perto da água: pescar, surfar e mergulhar */
    water(m,{surf,dive:dv,fish}){
      const O=[],L=[],di=dv&&knows("dive"),su=!surf&&knows("surf");
      if(dv){if(di)O.push(["dive",`Mergulhar com ${di.name}`]);else L.push("A água aqui é funda e escura. Um Pokémon com Dive conseguiria descer.");}
      if(fish)O.push(["fish",`Pescar (${fishVida()} de Vida)`]);if(su)O.push(["surf",`Surfar com ${su.name}`]);
      const go=v=>{if(v==="dive")dive(dv);else if(v==="surf")setTimeout(()=>W8().surf(su),40);else if(v==="fish"){if(!tireFish())return;paintHp();setTimeout(()=>W8().fish(rod()[2]),40);}};
      if(O.length===1&&O[0][0]==="fish"&&!L.length){go("fish");return;}
      if(!O.length){W8().say("",L);return;}
      W8().say("",[...L,dv&&di?"A água aqui é funda. O que fazer?":"O que fazer?"],go,[...O,["no","Nada"]]);
    },
    async fished(m){
      const FS=window.hhLoot.FISH,x=X(),was=rod()[1];x.fish=Number(x.fish||0)+1;const now=rod()[1];if(was!==now)setTimeout(()=>W8().call(`Você pescou ${x.fish} vezes e agora usa a <b>${now}</b>!`),1200);
      const q=Math.random();if(q<FS.mon){await encounter({k:"water"},{fish:1+rod()[3]});return;}
      if(q<FS.mon+FS.item){gain("fish",1,{text:"Você pescou"});return;}
      if(q<1-FS.bota){W8().say("",[pick(["Só algas. Nada desta vez.","Um galho molhado. De volta para a água.","O anzol voltou limpo. Comeram a isca!"])]);return;}
      const n=R(1,4)*25,tr=trainer();tr.money=Number(tr.money||0)+n;save();W8().say("",["Uma bota velha…",`Dentro dela tinha ₽ ${n}!`]);
    },
    friend(o){W8().say(o.name,["O que fazer?"],v=>{
      if(v==="hi5"){W8().emote("😄");W8().tell("hi5",{},o.id);}
      if(v==="duel")COL?.friend(o);
      if(v==="follow")W8().follow1(o.id);
      if(v==="gift"){ui.wgift={id:o.id,name:o.name};render();}
      if(v==="hp"){if(hpNow()<15){toast("Você está cansado demais para dividir Vida.");return;}setHp(hpNow()-10);paintHp();W8().tell("hp",{},o.id);W8().emote("❤️");}
    },[["hi5","Toca aqui!"],["duel","Ver cartão e batalhar"],["follow","Seguir"],["gift","Dar item"],["hp","Dividir 10 de Vida"],["no","Nada"]]);},
    peer(k,p,o){if(k==="trade"){window.hhTrade?.sync();return;}if(ui.view!=="world")return;if(Object.hasOwn(PEER,k)&&typeof PEER[k]==="function")PEER[k](p,o);},
    blocked:()=>root.hidden||!!ui.wgift||!!window.hhEncFx?.on||ui.view!=="world"||!!ui.ev||!!ui.camp||!!ui.cap||ui.busy||ui.pwd||ui.gm||ui.looks||ui.intro||!!ui.raid||!!ui.col||!!ui.gin||!!CC?.on||!!MIS?.on||!!CID?.on||!!PER?.on||!!ui.pory||!!ui.viag||document.body.classList.contains("it7-open"),
    cond,look:()=>myLook(),name:myName,npcName:n=>EXPD?.name(n)||CID?.name(n)||MIS?.name(n)||GIN?.name(n)||COL?.name(n)||CC?.name(n)||LIFE?.name(n)||NAMES[n.id]||"",known,
    follow(){const p=teamState().find(x=>!x.fainted)?.p;if(!p)return null;const id=dexOf(p);const S="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",own=pImg(p),alt=/mega|gmax|alola|galar|hisui|paldea/i.test(p.name||"");
      const u=[];if(id&&!alt){if(id<=807)u.push(`${S}versions/generation-vii/icons/${id}.png`);if(id<=905)u.push(`${S}versions/generation-viii/icons/${id}.png`);u.push(`${S}${p.shiny?"shiny/":""}${id}.png`);}if(own)u.push(own);return u.length?{key:`${p.id}|${id}|${own.slice(-40)}`,urls:u,id:alt?0:id,shiny:!!p.shiny,vira:!!window.hhBicho?.virado(p.name,p.speciesName,p.apiData?.speciesName)}:null;},
    regiao:id=>REGIONS[id],presos:()=>!!FR?.fechada(),
    onMap(m){if(m.region!==X().region)goRegion(m.region);const e=wexp(m);if(m.area)e.log=[{t:`Você entrou em ${m.name}.`,c:"info"}];e.boss=null;keepPos(true);loadBoss(m);W8().follow();paintWorld();EXPD?.onMap(m);if(EXPD?.campo(m)){const a=region().areas.find(q=>!/cidade|fundo|naufragio/.test(q.id)&&!q.dive);if(a)exp().area=a.id;return;}ACA?.onMap(m);LIFE?.onMap(m);PORY?.onMap();MIS?.le();CID?.onMap(m);FR?.onMap(m);},
    /* mapa que mudou de tamanho: a névoa recomeça */
    seen:m=>{const w=wst();if(m.lume){const t=m.w+"x"+m.h;w.tam=w.tam||{};if(w.tam[m.id]!==t){w.tam[m.id]=t;w.seen[m.id]={};}}return w.seen[m.id]=w.seen[m.id]||{};},
    onSeen(m,p){paintWorld();const k=`${m.region}:${m.area}`,w=wst();if(p>=.7&&m.boss&&BOSSES[m.region]?.[m.area]&&!w.woke[k]&&!bossAsleep({region:m.region,area:m.area})){w.woke[k]=1;save();sfx("encounter");W8().say("",[`O chão tremeu… O chefe de ${m.name} acordou!`]);}},
    boss(m){const k=`${m.region}:${m.area}`;if(!m.boss||!wst().woke[k]||bossAsleep({region:m.region,area:m.area}))return null;return bosses[k]||{};},
    async fightBoss(m){const e=exp(),b=BOSSES[m.region][m.area];W8().stop();e.boss={species:b,done:false};await bossEncounter({k:"rock"});},
    itemThere(m,i){return Date.now()-(wst().items[`${m.id}:${i}`]||0)>ITEM_BACK;},
    takeItem(m,i){wst().items[`${m.id}:${i}`]=Date.now();const p=m.items[i];foundItem({k:p[2]||m.fundo?"water":"path"},Math.random()<.12);},
    /* a cada passo: só o mato gasta Vida e tem encontro */
    onStep(m,x,y,tall,ice,surf){
      const e=exp();if(!e)return;e.steps++;keepPos();window.hhItensUso?.passo();
      if(window.hhLife?.passoVale(m,x,y)&&++eggN>=6){eggN=0;try{for(const q of window.hhLife?.onStep(team(),1,weatherNow())||[]){if(q.kind==="egg-ready")toast("A creche mandou avisar: apareceu um ovo!");if(q.kind==="hatch"){(ui.q=ui.q||[]).push({kind:"hatch",egg:q.egg});render();return "stop";}}}catch(err){console.error(err);}}
      EVO?.passo();if(EXPD?.campo(m))return;if(CID?.onStep(m,x,y)==="stop"||FR?.onStep(m,x,y,tall,surf)==="stop"||LIFE?.onStep(m,surf)==="stop")return "stop";
      if(!tall)return;since++;
      if(++lifeN>=(surf?8:4)*(window.hhEquip?.passivo("cantil")?2:1)){lifeN=0;setHp(hpNow()-(surf?1:costOf(tall)));paintHp();if(hpNow()<1){endExpedition("Você desmaiou de cansaço. Quando acordou, já estava no Centro Pokémon.");return "stop";}}
      const C=cond(),h=(C.w.hazard||0)+(C.t.hazard||0);
      const IU=window.hhItensUso;if(IU?.mel()||since>3&&Math.random()<(IU?IU.chance(surf?.05:.11,IU.efeitos(),team()[0]):surf?.05:.11)){since=0;W8().stop();encounter({k:tall});W8().alert(.9);return "stop";}
      if(!surf&&since>2&&Math.random()<.006+h*.0008){W8().stop();hazard({k:tall});return "stop";}
    },
    canStep(m,to){if(BAL&&!BAL.passa(m,to)||EXPD&&!EXPD.passa(m,to)||ACA&&!ACA.passa(m,to)||TRI&&!TRI.passa(m,to))return false;if(EXPD?.campo(m))return true;if(!m.tall[to.y*m.w+to.x])return true;if(hpNow()>=1)return true;if(!HOOKS.tired||Date.now()-HOOKS.tired>4000){HOOKS.tired=Date.now();toast(`Você está exausto. Descanse antes de entrar no mato (cheia em ${fmtTime(fullIn())}).`);}return false;},
    async act(t,m,x,y){
      if(t==="pory"){PORY?.station();return;}
      if(t==="stop"){LIFE?.stop(m,m.acts.get(y*m.w+x).x,m.acts.get(y*m.w+x).y);return;}
      if(t==="mural"){COL?.mural();return;}
      if(CC?.act(t))return;
      if(t==="raid"){LIFE?.openRaid(m);return;}
            if(t==="dive"){W8().say("",["Quer mergulhar até os Recifes Profundos?"],v=>{if(v==="yes")W8().enter("ner-recifes",36,4,"down");},[["yes","Mergulhar"],["no","Agora não"]]);return;}
      if(t==="spring"){const l=spotLeft(t,m,m.id,0);if(l){W8().say("",[`A água está parada. Ela volta a brilhar em ${fmtTime(l)}.`]);return;}spotUse(t,m,m.id,0);await special({special:"spring"});return;}
      if(t==="chest"){if(spotLeft(t,m,x,y)){W8().say("",["O baú está vazio."]);return;}spotUse(t,m,x,y);await special({special:"chest"});return;}
      if(t==="clam"){const a=m.acts.get(y*m.w+x);x=a.x;if(spotLeft(t,m,x,y)){W8().say("",["A ostra está fechada. Ela faz uma pérola por dia."]);return;}spotUse(t,m,x,y);await special({special:"clam"});return;}
      if(t==="nest"){const l=spotLeft(t,m,x,y);if(l){W8().say("",["O ninho está vazio. Quem mora aqui saiu."]);return;}spotUse(t,m,x,y);await special({special:"nest",k:"grass"});}
    },
    npcAct(a){
      const e=exp();
      if(a==="heal"){const inn=/estalagem/.test(W8().cur.id);if(e)e.teamHp={};sfx("heal");
        if(inn){if(coolLeft("restAt")){W8().say("",[`Seu time descansou. Você já dormiu nesta hora: volte em ${fmtTime(coolLeft("restAt"))}.`]);}else{setHp(hpNow()+Math.ceil(maxHp()*.5));X().restAt=Date.now();W8().say("",["Você dormiu bem. Seu time está curado, e você recuperou metade da Vida."]);}}
        else W8().say("",["Prontinho! Seus Pokémon estão novinhos em folha.","Volte sempre que precisar!"]);
        save();render();}
      if(a==="shop"){W8().stop();window.hhItemsUI?.open("shop");}
    },
    locked(id){const r2=REGIONS[id];W8().say("",id==="frostrine"?["O Passo Gelado está fechado.","Só passa quem tem a senha da história."]:id==="aelora"?["O vento lá em cima não deixa ninguém subir.","Só passa quem tem a senha da história."]:["O caminho continua, mas ainda não dá para passar.","Só passa quem tem a senha da história."],()=>{ui.pwd=true;render();});},
    leave(to){if(EXPD?.leave(to))return;W8().say("",to==="helikon"?["A Rota do Dragão desce até Helikon.","As cidades de lá ainda não dá para percorrer a pé."]:["O caminho sobe até Aelora.","Lá em cima ainda não dá para percorrer a pé."],v=>{if(v==="map"){ui.view="map";render();}},[["map","Abrir o mapa"],["no","Ficar aqui"]]);},
    pet(){const p=teamState().find(x=>!x.fainted)?.p;if(p)toast(`${p.name} ${pick(["ficou feliz com o carinho.","encostou em você.","está atento a tudo em volta.","quer continuar andando."])}`);},
    onRun(){const b=root.querySelector("[data-ex=wrun]");if(b)b.outerHTML=andaBtn();sfx("select");toast(W8().modoNome());},
    viajar(){if(EXPD?.campo()){toast("No meio da missão não dá. Use Sair.");return;}if(VIAG&&!HOOKS.blocked())VIAG.open();},semRoda:()=>toast("Aqui dentro é a pé. As rodas voltam lá fora."),
    onMini(){},aviso:t=>toast(t),
    /* marcador do jogador e pontos que aparecem no mapa da área */
    marcador:()=>wst().marca||null,marca(v){const w=wst();if(v)w.marca=v;else delete w.marca;save();},
    noMapa:m=>[...(BAL?.noMapa(m)||[]),...(EXPD?.campo(m)&&m.bal?[]:EXPD?.noMapa(m)||[]),...(ACA?.noMapa(m)||[]),...(MIS?.noMapa?.(m)||[])],onPeers(L,o,nw){paintWorld();paintGroup();if(o)setTimeout(joinedPeer,300);if(o&&HOOKS.open())W8().call(nw?`<b>${esc(o.name)}</b> está em ${esc(placeName(o))}`:`<b>${esc(o.name)}</b> foi para ${esc(placeName(o))}`,"",null,3800);}
  };
  document.addEventListener("click",()=>{if(ui.view==="world"&&!root.hidden)setTimeout(()=>{if(!HOOKS.blocked()&&!document.activeElement?.matches?.("input,textarea,select,[data-o]"))W8()?.focus();},30);});
  function worldInfo(){
    const m=W8()?.cur;if(!m)return "";const p=m.area&&m.sec&&region().areas.some(a=>a.id===m.area)?Math.round(pct(m)*100):-1,k=`${m.region}:${m.area}`,bs=BOSSES[m.region]?.[m.area]&&m.boss,done=bs&&bossAsleep({region:m.region,area:m.area});
    const n=(W8().peers||[]).filter(o=>o.map===m.id).length;
    return `<b>${esc(m.name)}</b>${p>=0?`<span class="w8-pct" title="Área explorada"><i style="width:${p}%"></i></span><small>${p}%${bs?done?" · 🏆":wst().woke[k]?" · 👑 acordou":" · 👑":""}</small>`:""}${n?`<small>👥 ${n}</small>`:""}`;
  }
  function paintWorld(){const el=root.querySelector(".w8-info");if(el)el.innerHTML=worldInfo();}
  const foodChip=()=>{const F=window.hhFood,A=F?.active()||[];return A.length?`<span class="w8-sky w8-food" title="${esc(A.map(a=>`${F.FX[a.k].n}: ${F.FX[a.k].d}`).join(". "))}">${A.map(a=>`${F.FX[a.k].ic}<small>${fmtTime(a.end-Date.now())}</small>`).join("")}</span>`:"";};
  /* botão de como andar: mostra o modo atual */
  const andaBtn=()=>{const k=W8()?.modo()||"walk",im=/bike|skate/.test(k)&&window.hhTrainerSprites?.wheels?.(myLook(),"left",k==="bike"?0:8);return `<button type="button" class="opt" data-ex="wrun" aria-pressed="${k!=="walk"}" title="Como andar: correr (Shift), patins (N), bicicleta (B)"><i>${im?`<img class="w8-roda" src="${im.toDataURL()}" alt="">`:I8("it_shoes",32)}</i><span>${({walk:"Andar",run:"Correr",skate:"Patins",bike:"Bike"})[k]}</span></button>`;};
  function worldView(){
    const c=cond(),ts=teamState();
    return `<div class="w8-wrap"><span data-worldslot></span>
      <div class="w8-top"><div class="w8-info">${worldInfo()}</div><span class="w8-sky" title="${esc(c.w.tip)}">${I8(({day:"sun",dusk:"auto",night:"moon"})[c.tk]||"sun",24)}${c.wk==="clear"?"":I8(({rain:"rain",fog:"ex_cloud",wind:"leaf",snow:"flake",sand:"ex_sand"})[c.wk],24)||c.w.ico}</span><button type="button" class="w8-sky mu8-mini" data-musica="painel" title="Som" aria-label="Som">${I8("note",24)}</button>${foodChip()}${window.hhTempo?`<button type="button" class="w8-sky w8-tempo" data-ex="tempo" title="Seu tempo na Aventura" aria-label="Seu tempo na Aventura">${I8("clock",24)}<small data-tempo="av">${hhTempo.fmt("av")}</small></button>`:""}${hpBar()}
        <nav class="w8-bar" aria-label="Exploração"><button type="button" data-ex="wmap" title="Mapa-múndi"><i>${I8("compass",32)}</i><span>Mundo</span></button><button type="button" data-ex="wmini" title="Mapa da área (M)"><i>${I8("map",32)}</i><span>Mapa</span></button><button type="button" data-ex="wteam" aria-pressed="${!!ui.wteam}" title="Equipe"><i>${I8("pokeball",32)}</i><span>Equipe</span></button>${PORY?`<button type="button" class="py-call" data-ex="wpory" title="Chamar o Pory: PC, cura, depósito do Chalé, trocas e venda"><i></i><span>Pory</span>${window.hhTrade?.count()?`<em class="py-dot">${hhTrade.count()}</em>`:""}</button>`:""}<button type="button" class="pd8-bt" data-ex="wdex" title="Porydex: vistos, capturados e prêmios"><i></i><span>Porydex</span>${window.hhPorydex?.pendentes()?`<em class="py-dot">${hhPorydex.pendentes()}</em>`:""}</button>${MIS?`<button type="button" class="ms8-bt" data-ex="wmiss" title="Quadro de missões"><i></i><span>Missões</span>${MIS.novas()?`<em class="py-dot">${MIS.novas()}</em>`:""}</button>`:""}<button type="button" data-ex="wgroup" aria-pressed="${!!ui.wgroup}" title="Grupo"><i>${I8("people",32)}</i><span>Grupo</span></button><button type="button" data-ex="wbag" title="Mochila"><i>${I8("bag",32)}</i><span>Mochila</span></button><button type="button" data-ex="camp" data-v="eat" title="Comer"><i>${I8("ex_meat",32)}</i><span>Comer</span></button><button type="button" data-ex="camp" data-v="rest" title="Descansar"><i>${I8("it_tent",32)}</i><span>Dormir</span></button>${netOn()?`<button type="button" data-ex="wemote" title="Falar e gesticular"><i>${I8("chat",32)}</i><span>Falar</span></button>`:""}${andaBtn()}${VIAG?`<button type="button" class="opt" data-ex="wfly" title="Viagem rápida: Fly, Extreme Speed e Teleport (F)"><i><img class="fv8-ic" src="assets/webp/world/viagem.webp?v=20261224aw1" alt=""></i><span>Viajar</span></button>`:""}<button type="button" class="opt" data-ex="looks" title="Trocar boneco"><i><img src="${TS().url(myLook())}" alt=""></i><span>Boneco</span></button>${W8()?.vista?.()!==null?`<button type="button" class="opt" data-ex="wvista" aria-pressed="${W8()?.vista?.()==="3d"}" title="Trocar a vista do mapa: com profundidade ou de cima"><i>${I8("vista",32)}</i><span>${W8()?.vista?.()==="3d"?"3D":"2D"}</span></button>`:""}${document.documentElement.requestFullscreen?`<button type="button" class="opt" data-ex="wfull" aria-pressed="${!!document.fullscreenElement}" title="Tela cheia"><i>${I8("full",32)}</i><span>Tela</span></button>`:""}<button type="button" data-ex="close" title="Sair"><i>${I8("door",32)}</i><span>Sair</span></button></nav></div>
      ${ui.wteam?`<aside class="w8-team">${ts.length?`<ul class="ex7-team">${ts.map(x=>`<li class="${x.fainted?"out":""}"><img src="${esc(pImg(x.p))}" alt="" width="34" height="34"><span><b>${esc(x.p.name)}</b><small>Lv. ${Number(x.p.level||1)}</small><i class="ex7-hp"><i style="width:${Math.round(x.pct*100)}%" class="${x.pct<=.25?"low":x.pct<=.5?"mid":""}"></i></i>${EVO?.botao(x.p)||""}</span></li>`).join("")}</ul>`:`<p class="ex7-empty">Ponha Pokémon na Equipe para batalhar.</p>`}</aside>`:""}
      ${ui.wgroup?groupPanel():""}${ui.wgift?giftModal():""}${ui.ev&&ui.ev.kind!=="alert"?evModal():""}${ui.pwd?pwdModal():""}${ui.viag&&VIAG?VIAG.modal():""}</div>`;
  }
  function render(){
    if(root.hidden&&!ui.cap)return;
    if(ui.view==="area"&&(!exp()||exp().world))ui.view="map";if(ui.view==="world"&&!worldOn())ui.view="map";
    if(!ui.ev&&ui.q?.length&&(ui.view==="area"||ui.view==="world"))ui.ev=ui.q.shift();
    if(ui.view==="map")groupList();
    /* as animações de entrada só tocam quando a janela/caixa é nova, não a cada atualização */
    const mk=`${ui.view}|${ui.ev?.kind||""}|${ui.ev?.foe?.name||ui.ev?.slug||ui.ev?.text||""}|${ui.camp?"camp":""}${ui.looks?"looks":""}${ui.intro?"intro":""}|${ui.gm}|${ui.pwd}`;
    root.classList.toggle("still",mk===ui.lastKey);ui.lastKey=mk;
    // guarda a rolagem para o clique não jogar a tela de volta para o topo
    const keepScroll=[...root.querySelectorAll(".ex7-body,.ex9-left,.ex9-right,.ex9-center")].map(el=>[el.className.split(" ").find(c=>/^ex9-|^ex7-body$/.test(c)),el.scrollTop]);
    const sameView=ui.lastView===ui.view;ui.lastView=ui.view;
    const ballsX=root.querySelector(".cp8-balls")?.scrollLeft||0;
    root.innerHTML=`<div class="ex7-win${gm.on?" gm-on":""}${ui.view==="world"?" w8-win":""}">${ui.view==="world"?"":head()}${ui.view==="world"?worldView():ui.view==="area"?areaView():mapView()}${ui.camp?campModal():""}${ui.looks?looksModal():""}${ui.gm?gmModal():""}${ui.raid&&ui.view==="world"?LIFE.modal():""}${ui.col&&ui.view==="world"?COL.modal():""}${ui.gin&&ui.view==="world"?GIN.modal():""}${ui.intro?introModal():""}
      <button type="button" class="ex7-gmbtn" data-ex="gm" aria-label="Modo Mestre" title="Modo Mestre">♛</button></div>`;
    if(sameView)keepScroll.forEach(([c,t])=>{const el=c&&root.querySelector("."+c);if(el&&t)el.scrollTop=t;});
    const slot=ui.cap&&root.querySelector("[data-capslot]");if(slot){slot.replaceWith(ui.cap.scene.el);const bx=root.querySelector(".cp8-balls");if(bx){bx.scrollLeft=ballsX;hhCatch.bolasVe(bx);}}
    const ws=root.querySelector("[data-worldslot]");if(ws&&W8()&&!window.hhSitio?.on)W8().mount(ws);
    const life=root.querySelector("[data-maplife]");if(life&&window.hhMapLife)window.hhMapLife.mount(life,life.dataset.maplife,known);
    afterRender();
    window.hhEncontro?.monta(root.querySelector(".en8"));
    if(ui.view==="world"){const go=root.querySelector(".w8-encacts button:not([disabled])");if(go)go.focus({preventScroll:true});else if(ui.drop&&!ui.ev&&!ui.cap&&!root.hidden){const d=ui.drop;ui.drop=null;setTimeout(()=>showGot(d.L,d.text),350);}}
    if(ui.intro){introShow();const fc=root.querySelector(".w8-intrgrid [aria-pressed=true]");if(!root.querySelector(".w8-intro").contains(document.activeElement))fc?.focus({preventScroll:true});}
    if(ui.pwd)setTimeout(()=>root.querySelector("#ex7Pwd")?.focus(),30);
  }

  /* ---------- eventos ---------- */
  root.addEventListener("click",async e=>{
    const b=e.target.closest("[data-ex]");if(!b||b.disabled)return;
    const a=b.dataset.ex,v=b.dataset.v;
    if(a==="intro-pick"){ui.pick=v;sfx("select");const c=TS().all.find(q=>q.id===v),me=root.querySelector(".w8-introme");root.querySelectorAll(".w8-intrgrid button").forEach(q=>q.setAttribute("aria-pressed",q===b));me.style.setProperty("--k",c.color);me.querySelector("b").textContent=c.n;introShow();return;}
    if(a==="intro-go"){const x=X();x.look=ui.pick||baseLook();x.intro=1;ui.intro=false;clearInterval(introT);save();sfx("level");render();setTimeout(joinedPeer,900);W8()?.redraw?.();W8()?.focus?.();if(ui.view==="world")W8().emote("👋");return;}
    if(a==="looks"||a==="looks-close"){ui.looks=a==="looks";sfx("select");render();return;}
    if(a==="roupa"){window.hhRoupa?.open(baseLook());return;}
    if(a==="look"){X().look=v;ui.looks=false;save();sfx("level");render();try{groupSync(true);}catch(e2){}return;}
    if(a==="mapsel")ui.pin="";
    if(a==="mapzoom"){ui.mapBig=!ui.mapBig;sfx("select");render();return;}
    if(a==="mapsel"){ui.mapSel=v;sfx("page");render();return;}
    if(a==="guide"){ui.guide=ui.guide===v?"":v;sfx("select");render();return;}
    if(a==="wgo"){if(!team().length){toast("Ponha Pokémon na Equipe antes de sair.");return;}ui.view="world";sfx("page");startWorld();render();W8().focus();return;}
    if(a==="wmiss"){ui.gm=false;render();MIS?.abre();return;}
    if(a==="wpory"){PORY?.call();return;}
    if(a==="dish"){if(window.hhFood?.eat(v)){ui.camp=null;render();}return;}
    if(a.startsWith("raid-")&&LIFE?.click(a))return;
    if(a.startsWith("gin-")){GIN?.click(a,b.dataset.v);return;}
    if(a.startsWith("col-")){COL?.click(a,b.dataset.v);return;}
    if(a==="gm-fr"&&gm.on&&FR){ui.gm=false;render();if(v==="horda")FR.horda();else if(v==="guardas")FR.guardas();else if(v==="zera")FR.zera();else{const f=FR._.est();f.lenha=Math.min(99,f.lenha+10);f.pano=Math.min(99,f.pano+10);save();}return;}
    if(/^gm-(rob|raid|life)$/.test(a)&&gm.on){ui.gm=false;render();LIFE?.[{"gm-rob":"gmRob","gm-raid":"gmRaid","gm-life":"gmReset"}[a]]();return;}
    if(a==="wmap"){W8().stop();keepPos(true);ui.view="map";ui.mapSel=null;sfx("page");render();return;}
    if(a==="wmini"){W8().toggleMini();return;}
    if(a==="tempo"){const F=window.hhTempo.fmt;W8().call(`<b>Aventura:</b> ${F("av")} (hoje ${F("hav")})<br><b>Chalé:</b> ${F("ch")} (hoje ${F("hch")})`,"",null,6000);W8().focus();return;}
    if(a==="wrun"){W8().andar();return;}
    if(a==="wfly"){VIAG?.open();return;}
    if(a.startsWith("fv-")){VIAG?.click(a,v);return;}
    if(a==="wgroup"){ui.wgroup=!ui.wgroup;ui.wteam=false;sfx("select");render();return;}
    if(a==="screate"){if(ui.fighting)return;PT().create();ui.joinTo="";W8().connect();sfx("level");render();return;}
    if(a==="sjoin"){enterSession(v);return;}
    if(a==="scopy"){copy(v==="link"?PT().link():PT().session(),v==="link"?"Convite copiado. É só mandar para os amigos.":"Código copiado.");return;}
    if(a==="sinvite"){if(PT().invite(v)){(ui.inv=ui.inv||{})[v]=Date.now()+15000;sfx("select");paintGroup();setTimeout(paintGroup,15200);}return;}
    if(a==="wgoto"){goTo(v);return;}
    if(a==="wfollow"){W8().follow1(W8().following===v?"":v);ui.wgroup=false;render();W8().focus();return;}
    if(a==="wgift"){const o=(W8().peers||[]).find(q=>q.id===v);if(o){ui.wgift={id:o.id,name:o.name};render();}return;}
    if(a==="wgift-close"){ui.wgift=null;render();return;}
    if(a==="wgive"){sendGift(v);return;}
    if(a==="wcall"){W8().tell("call");toast("Chamado enviado para o grupo.");ui.wgroup=false;render();return;}
    if(a==="wvista"){const v=W8().vista()==="3d"?"2d":"3d",f=W8().vista(v);if(v==="3d"&&f!=="3d")toast("Aqui só dá a vista 2D: o modo leve está ligado ou este aparelho não aguenta.");b.setAttribute("aria-pressed",f==="3d");b.lastElementChild.textContent=f==="3d"?"3D":"2D";W8().focus();return;}
    if(a==="wfull"){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen();}catch(err){toast("Este navegador não deixou abrir em tela cheia.");}return;}
    if(a==="evoluir"){EVO?.click(v);return;}
    if(a==="wteam"){ui.wgroup=false;ui.wteam=!ui.wteam;sfx("select");render();return;}
    if(a==="wbag"){W8().stop();window.hhItemsUI?.open("bag");return;}
    if(a==="wemote"){W8().emotes();return;}
    if(a==="wtp"&&gm.on){ui.gm=false;render();const m2=W8().map(v);if(m2.region!==X().region)goRegion(m2.region);W8().enter(v);return;}
    if(a==="wwake"&&gm.on){const m2=W8().cur;if(m2?.boss){const x=X();x.bosses&&delete x.bosses[`${m2.region}:${m2.area}`];wst().woke[`${m2.region}:${m2.area}`]=1;loadBoss(m2);save();}ui.gm=false;render();return;}
    if(a==="close")close();
    else if(a==="gm"){ui.gm=true;render();setTimeout(()=>root.querySelector("#ex7Gm")?.focus(),30);}
    else if(a==="gm-close"){ui.gm=false;render();}
    else if(a==="gm-off"){gm.on=false;gmSave();ui.gm=false;X().at=Date.now();save();render();toast("Modo Mestre desligado.");}
    else if(a==="gm-full"){const x=X();x.hp=maxHp();x.at=Date.now();save();render();}
    else if(a==="gm-reset"){const x=X();x.eatAt=0;x.restAt=0;save();render();toast("Tempos de comer e descansar zerados.");}
    else if(a==="gm-reveal"){const e2=exp();if(e2){e2.tiles.forEach(t=>t.seen=true);save();ui.gm=false;render();}}
    else if(a==="gm-heal"){const e2=exp();if(e2){e2.teamHp={};save();ui.gm=false;render();toast("Time curado.");}}
    else if(a==="gm-new"){const e2=exp();if(e2){newExpedition(e2.area);ui.gm=false;ui.ev=null;render();}}
    else if(a==="gm-unlock"){const x=X();ORDER.forEach(id=>{if(!x.known.includes(id))x.known.push(id);});save();render();}
    else if(a==="pin"){ui.pin=ui.pin===v?"":v;sfx("select");render();}
    else if(a==="gmgo"&&gm.on){ui.pin="";const x=X();x.region=v;if(!x.known.includes(v))x.known.push(v);x.exp=null;x.world=null;save();ui.view=worldOn()?"world":"map";if(ui.view==="world")startWorld();render();toast(`♛ Viagem do Mestre: ${REGIONS[v].name}.`);}
    else if(a==="pwd"){ui.pwd=true;render();}
    else if(a==="asel"){ui.areaSel=v;sfx("select");render();}
    else if(a==="gopen")groupOpen();
    else if(a==="gjoin")groupJoin(v);
    else if(a==="life"){await window.hhLife?.handle(v);render();}
    else if(a==="gm-wx"){const x=X();x.wx=x.wx||{};const ks=Object.keys(WEATHER);const cur=weatherNow();x.wx[x.region]={kind:ks[(ks.indexOf(cur)+1)%ks.length],until:Date.now()+2*60*60*1000};save();render();}
    else if(a==="gm-tod"){const o=["","day","dusk","night"];gm.tod=o[(o.indexOf(gm.tod||"")+1)%o.length];gmSave();render();}
    else if(a==="gm-boss"){const e2=exp();if(e2){e2.tiles.forEach(t=>{t.seen=true;if(!t.start)t.done=true;});const x=X();if(x.bosses)delete x.bosses[bossKey(e2)];e2.boss=null;ui.gm=false;checkBoss();render();}}
    else if(a==="camp"){if(ui.ev&&ui.ev.kind!=="item"&&ui.ev.kind!=="money"&&ui.ev.kind!=="hazard"&&ui.ev.kind!=="spring"){toast("Resolva o encontro antes de acampar.");return;}ui.ev=null;if(v!=="eat"&&FR?.dentro()&&exp()?.world){FR.menu();return;}if(v!=="eat"&&ui.view==="world"&&ACA&&!HOOKS.blocked()&&ACA.menu())return;ui.camp=v;render();}
    else if(a==="camp-close"){ui.camp=null;render();}
    else if(a==="eat")eat(v);
    else if(a==="sleep")sleep(v);
    else if(a==="pwd-close"){ui.pwd=false;render();}
    else if(a==="go"){
      if(!team().length){toast("Ponha Pokémon na Equipe antes de explorar.");return;}
      if(hpNow()<1){toast(`Você está sem Vida. Cheia em ${fmtTime(fullIn())}.`);return;}
      newExpedition(v);ui.view="area";ui.ev=null;sfx("page");render();
    }
    else if(a==="leave"){if(confirm("Voltar para a cidade encerra a expedição (o time é curado). Voltar?"))endExpedition("Você voltou para a cidade. O time foi curado no Centro Pokémon.");}
    else if(a==="step")step(Number(v));
    else if(a==="ok"){ui.ev=null;render();}
    else if(a==="flee")flee();
    else if(a==="fruta"){const K=ui.cap,f=window.hhItensUso?.frutas().find(q=>q.s===v);if(!K||K.fruta||K.phase!=="aim"||!f||!hhItensUso.gasta(f.s,1,"na captura"))return;K.fruta=f;log(`${K.C.foe.name} comeu ${f.n}.`,"good");save();sfx("heal");render();}
    else if(a==="lider"){ui.lider=b.dataset.v;sfx("select");render();root.querySelector(`.en8-t[data-v="${CSS.escape(ui.lider)}"]`)?.focus({preventScroll:true});}
    else if(a==="battle")battle();
    else if(a==="ball"){const ev=ui.ev;openCapture({foe:ev.foe,info:{pct:1,fainted:false,status:"",turn:ev.round||1},inBattle:false});}
    else if(a==="wdex")window.hhPorydex?.open("reg");
    else if(a==="pickball"){if(ui.cap){ui.cap.ball=v;render();}}
    else if(a==="capmode"){ui.capDice=v==="1";render();}
    else if(a==="dice")ui.cap?.scene.throwDice();
    else if(a==="capback")captureBack();
  });
  root.addEventListener("change",async e=>{const lp=e.target.closest("[data-life-pick]");if(lp){if(lp.value){await window.hhLife?.handle(`in:${lp.dataset.lifePick}:${lp.value}`);render();}return;}
    const h=e.target.closest("[data-party=hide]");if(h){PT().hide(h.checked);h.checked?W8().vanish():W8().show();toast(h.checked?"Você está invisível. Os jogadores não veem você.":"Os jogadores voltaram a ver você.");return;}
    const c=e.target.closest("[data-gm]");if(!c)return;gm[c.dataset.gm]=c.checked;gmSave();if(c.dataset.gm==="life"&&!c.checked){X().at=Date.now();}render();});
  root.addEventListener("submit",async e=>{
    const f=e.target.closest("[data-ex-form]");if(!f)return;e.preventDefault();
    if(f.dataset.exForm==="sess"){const v=f.querySelector("input").value.trim();if(v)enterSession(v);return;}
    if(f.dataset.exForm==="gm"){
      const val=root.querySelector("#ex7Gm")?.value||"",m=root.querySelector("#ex7GmMsg");
      let h="";try{h=await sha("hh-gm:"+val);}catch(err){}
      if(h!==GM_HASH){if(m){m.textContent="Senha errada.";m.classList.add("bad");}sfx("error");return;}
      gm.on=true;gmSave();sfx("level");render();toast("♛ Modo Mestre ligado.");return;
    }
    const inp=root.querySelector("#ex7Pwd"),msg=root.querySelector("#ex7PwdMsg");
    const txt=inp?.value||"";if(!txt.trim())return;
    let r=null;try{r=await tryPassword(txt);}catch(err){if(msg)msg.textContent="Este navegador não conseguiu conferir a senha.";return;}
    if(!r){if(msg){msg.textContent="Senha errada. Confira com o Mestre.";msg.classList.add("bad");}sfx("error");inp?.select();return;}
    const x=X();
    if(r.id===x.region){if(msg){msg.textContent=`Vocês já estão em ${r.name}.`;msg.classList.remove("bad");}return;}
    const first=!x.known.includes(r.id);
    x.region=r.id;if(first)x.known.push(r.id);ui.mapSel=null;x.exp=null;x.world=null;save();
    ui.pwd=false;ui.view=worldOn()?"world":"map";if(ui.view==="world")startWorld();sfx("level");render();
    toast(first?`🗺 Nova região descoberta: ${r.name}!`:`🧭 O grupo viajou para ${r.name}.`);
  });
  document.addEventListener("keydown",e=>{
    if(root.hidden)return;
    if(e.key==="Escape"){if(ui.intro)return;if(ui.wgift){ui.wgift=null;render();}else if(ui.gin){if(!ui.gin.st)GIN.click("gin-sai");}else if(ui.looks){ui.looks=false;render();}else if(ui.gm){ui.gm=false;render();}else if(ui.camp){ui.camp=null;render();}else if(ui.pwd){ui.pwd=false;render();}else if(ui.wteam||ui.wgroup){ui.wteam=ui.wgroup=false;render();}else if(!ui.ev&&ui.view!=="world")close();return;}
    // setas andam no mapa da área
    const e2=exp();
    if(ui.view==="area"&&e2&&!ui.ev&&!ui.busy){const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];if(d){const to=e2.pos+d;if(to>=0&&to<W*H&&neighbors(e2.pos).includes(to)){e.preventDefault();step(to);}}}
  });

  document.addEventListener("fullscreenchange",()=>{const b=root.querySelector("[data-ex=wfull]");if(b)b.setAttribute("aria-pressed",!!document.fullscreenElement);});
  /* Entrada: o cartão de Exploração dentro da Aventura (botão ⚔ Aventura no topo) */
  function refreshHub(){try{if(!document.getElementById("hhArena")?.hidden)document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}}
  /* Modo Mestre compartilhado com a Mochila (Baú do Mestre) */
  window.hhGm={isOn:()=>!!gm.on,async unlock(pwd){let h="";try{h=await sha("hh-gm:"+pwd);}catch(e){}if(h!==GM_HASH)return false;gm.on=true;gmSave();try{render();}catch(e){}return true;},lock(){gm.on=false;gmSave();}};
  /* Escape Rope */
  function corda(){if(root.hidden||!exp()?.world||!W8()?.cur||window.hhSitio?.on)return "Use na Aventura, andando pelo mapa.";if(ui.ev||ui.cap||ui.busy||ui.fighting)return "Resolva o encontro antes.";if(FR?.preso())return "A corda desaparece na névoa e volta cortada.";const c=W8().center[X().region];if(!c)return "Esta região não tem cidade para voltar.";W8().stop();W8().enter(c[0],c[1],c[2],"up");log("A Escape Rope trouxe você de volta para a cidade.","info");save();return true;}
  window.hhExplore={corda,premio:(s,n)=>giveItem(s,n),look:()=>myLook(),async presente(foe,nota){const L=new Set(state.pokemon.map(p=>p.id)),was=state.currentId,p=await register(foe,"premier-ball",null,"",nota);if(p)return p;state.pokemon=state.pokemon.filter(q=>L.has(q.id));state.currentId=was;const c=state.pokemon.find(q=>q.id===was);if(c)current=c;try{saveState();renderAll();}catch(e){}return null;},tireFish,fishVida,restore({vida=0,team:tm=false}={}){if(vida)setHp(hpNow()+Math.ceil(maxHp()*vida));if(tm&&X().exp)X().exp.teamHp={};paintHp();save();},fato:e=>LCTX.fato(e),frost:v=>FR?.ordem(v)||"",open,close,accept,REGIONS,hpNow,maxHp,get state(){return X();}};
})();
