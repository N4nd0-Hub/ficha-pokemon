/* ============================================================
   V8 — A casa por dentro: pisos, papéis de parede e móveis de cada cômodo, o que
   cada móvel faz e o modo Decorar. As paredes vêm de world-maps-casa.js, a arte
   da folha do mundo (h_*, hf_*, hw_*) e quem anda é o world-engine-v8.js, com os
   ganchos de sitio-v8.js. O que cada um arruma fica em state.rooms, na mesa.
   ============================================================ */
(function(){
  "use strict";
  const MP=window.hhCasaMap,AT=window.hhWorldAtlas,W=()=>window.hhWorld,A=()=>window.hhChalet?.api,ST=()=>window.hhSitio,TS=()=>window.hhTrainerSprites;
  if(!MP||!AT||!window.hhWorld)return;
  const T=24,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),pick=a=>a[Math.floor(Math.random()*a.length)];
  const toast=s=>{try{showToast(s);}catch(e){}},sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const HEX=/^#[0-9a-f]{6}$/i,hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
  const mixW=(h,k)=>toHex(hx(h).map(v=>v+(255-v)*k)),shade=(h,k)=>toHex(hx(h).map(v=>v*k));

  /* ---------- catálogo: chave, nome, cor de fábrica ("" = cor do quarto) e jeito ---------- */
  const CATS={Camas:"bed:Cama pokebed:Cama_Pokébola bigbed:Cama_de_casal futon:Futon bunk:Beliche petbed:Caminha",
    Mesas:"table:Mesa dining:Mesa_de_jantar desk:Escrivaninha roundtable:Mesa_redonda:#d8504a endtable:Mesinha:#e070b8 nightstand:Criado-mudo:#fff0c0 dresser:Cômoda:#c08a58 kotatsu:Kotatsu",
    Assentos:"chair:Cadeira armchair:Poltrona sofa:Sofá sofa3:Sofá_grande beanbag:Pufe cushion:Almofadão bench:Banco stool:Banquinho",
    Armários:"shelf:Estante bookcase:Livreiro wardrobe:Guarda-roupa:#b8804c chest:Baú trophy:Troféus:#54b0e0 showcase:Vitrine:#e070b8 crate:Caixote:#e0393e barrel:Barril",
    Diversão:"pc:Computador tv:TV videogame:Videogame:#5a6378 arcade:Fliperama:#4f6fe0 radio:Rádio:#e0393e guitar:Violão:#c8783a piano:Piano aquarium:Aquário:#f08a3a weights:Halteres:#8ccf4a punchbag:Saco_de_pancada:#e0393e dummy:Boneco_de_treino esteira:Esteira:#4f8de8 telao:Telão telescope:Telescópio:#4f8de8 easel:Cavalete",
    Enfeites:"plant:Planta:#d8803c flower:Flores:#f08ac0 bonsai:Bonsai:#4f8de8 cactus:Cacto:#f08ac0 bigplant:Planta_grande:#f4f6fb terrarium:Terrário:#f08ac0 minifonte:Fonte vase:Vaso:#4f8de8 globe:Globo mirror:Espelho:#c08a58 pokestatue:Estátua:#e0393e books:Livros clock:Relógio basket:Cesto",
    Ciência:"capsula:Cama-cápsula:#ffc428 tesla:Bobina_de_Tesla traje:Traje_espacial:#f08a3a foguete:Foguete:#e0393e planetario:Planetário hologlobo:Planeta_holográfico servidor:Servidor bateria:Bateria quimica:Bancada_de_química:#4c94f0 microscopio:Microscópio:#4c94f0",
    Luzes:"lamp:Abajur:#ffe8b0 floorlamp:Luminária:#ffe8b0 lantern:Lanterna:#ffd890 lavalamp:Lâmpada_de_lava:#e070b8 fireplace:Lareira:#4f8de8",
    Tapetes:"rug:Tapete bigrug:Tapete_grande pokerug:Tapete_Pokébola roundrug:Tapete_redondo starrug:Tapete_estrela:#ffd23f leafrug:Tapete_folha striperug:Tapete_listrado tatami:Tatame:#e0393e luarug:Tapete_lua raiorug:Tapete_raio:#ffc428 mat:Capacho",
    Parede:"window:Janela painting:Quadro poster:Pôster:#4f8de8 pennant:Flâmula banner:Estandarte map:Mapa wshelf:Prateleira:#d8803c hangplant:Planta_suspensa:#d8803c wclock:Relógio_de_parede badgeframe:Insígnias:#3a4468 garland:Pisca-pisca escotilha:Escotilha cartaestelar:Carta_estelar quadrobranco:Quadro_branco raioneon:Raio_neon",
    Cozinha:"fridge:Geladeira:#dfe8f2 stove:Fogão:#e0393e counter:Balcão:#c08a58 counter2:Balcão_duplo:#c08a58 sink:Pia:#c08a58"};
  const SOFT=new Set("cushion books videogame plush".split(" ")),FURN={},CAT={};
  const furn=(k,n,col="")=>{const a=AT["h_"+k];if(!a)return;const d=a[8]||{};FURN[k]={k,n,col,w:a[6],h:a[7],flat:!!d.flat,wall:!!d.wall,solid:!d.flat&&!d.wall&&!SOFT.has(k),lamp:d.lamp,fire:d.fire,light:d.light};};
  for(const c in CATS)CAT[c]=CATS[c].split(" ").map(q=>{const [k,n,col]=q.split(":");furn(k,n.replace(/_/g," "),col);return k;}).filter(k=>FURN[k]);
  for(const q of ["workbench:Bancada","anvil:Bigorna","lectern:Livro de visitas","maptable:Mesa de mapas","fireplace3:Lareira grande"]){const [k,n]=q.split(":");furn(k,n);}
  furn("natal","Árvore de Natal");
  for(const q of ["doceira:Doceira","fossilmaq:Câmara de fósseis","clonador:Tubos de clonagem","editorgen:Editor","prisma:Câmara de Tipagem","lona:Máquina embalada"]){const [k,n]=q.split(":");furn(k,n);}
  FURN.plush={k:"plush",n:"Pelúcia",col:"",w:1,h:1,solid:false};
  const PAL=["#e0393e","#f08a3a","#ffd23f","#8ccf4a","#3fae5a","#3cc0b0","#4f8de8","#3d4fb8","#9a62e0","#e070b8","#f4f6fb","#d6b27a","#a9a9aa","#8a5a34","#5a6378","#2a2a35"];
  const WALLS=[["listras","Listras"],["lisa","Lisa"],["xadrez","Xadrez"],["flores","Flores"],["bolinhas","Bolinhas"],["ondas","Ondas"],["folhas","Folhas"],["pokebolas","Pokébolas"],["estrelas","Estrelas"],["ceu","Céu"],["madeira","Madeira"],["tijolo","Tijolo"],["pedra","Pedra"],["espaco","Espaço"],["painel","Painéis"]];
  const FLOORS=[["madeira","Madeira"],["parquet","Parquet"],["carpete","Carpete"],["ladrilho","Ladrilho"],["tatame","Tatame"],["xadrez","Xadrez"],["pedra","Pedra"],["terracota","Terracota"],["marmore","Mármore"],["grama","Grama"],["metal","Metal"]];
  const TINTW=new Set("listras lisa xadrez flores bolinhas ondas folhas pokebolas".split(" ")),TINTF=new Set(["carpete","ladrilho"]);
  const THEMES=[["Chalé",{color:"#c0503c",wall:"madeira",floor:"parquet"}],["Praia",{color:"#3cb0d8",wall:"ondas",wallColor:"#7cd0ec",floor:"madeira"}],["Floresta",{color:"#4c9c4c",wall:"folhas",wallColor:"#8cc86c",floor:"grama"}],["Noite",{color:"#5a62c8",wall:"estrelas",floor:"carpete",floorColor:"#3a4078"}],["Cerejeira",{color:"#e880ac",wall:"flores",wallColor:"#f4b0cc",floor:"tatame"}],["Castelo",{color:"#8a4ab8",wall:"pedra",floor:"marmore"}],["Arena",{color:"#d83a3a",wall:"pokebolas",wallColor:"#e86a60",floor:"xadrez"}],["Vila",{color:"#e0903c",wall:"tijolo",floor:"terracota"}],["Estação espacial",{color:"#ffc428",wall:"espaco",floor:"metal"}],["Céu",{color:"#58a8e8",wall:"ceu",floor:"carpete",floorColor:"#d8ecf8"}]];
  const MAX=60;

  /* ---------- arte: a cinza da folha vira a cor pedida ---------- */
  const im=new Image();let ready=false;im.onload=()=>{ready=true;key_="";refresh();try{document.dispatchEvent(new CustomEvent("hh:sitio-icons"));}catch(e){}};
  const load=()=>{if(!im.src)im.src="assets/world/atlas.png?v="+W().version;};
  const TN=["#ececed","#c8c8c9","#9c9c9d","#707071","#4c4c4d","#2a2a2b"].map(h=>hx(h).join()),NIGHT={"140,200,240":"#1a2150","192,228,250":"#2c3a78","255,255,255":"#5a68a8","242,240,234":"#46548c","216,212,204":"#38467c"};
  const cut=new Map();
  function spr(n,color,night){
    const id=n+"|"+(color||"")+(night?"|n":"");let r=cut.get(id);if(r)return r;const a=AT[n];if(!a||!ready)return null;
    const c=document.createElement("canvas");c.width=a[2];c.height=a[3];const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);
    const col=HEX.test(color||"")?color:null,ramp=col&&[mixW(col,.45),col,shade(col,.8),shade(col,.6),shade(col,.42),shade(col,.26)].map(hx);let tint=false;
    if(ramp||night||!color){const d=g.getImageData(0,0,c.width,c.height),q=d.data;for(let i=0;i<q.length;i+=4){if(!q[i+3])continue;const k=q[i]+","+q[i+1]+","+q[i+2],j=TN.indexOf(k);if(j>=0){tint=true;if(ramp)[q[i],q[i+1],q[i+2]]=ramp[j];}else if(night&&NIGHT[k])[q[i],q[i+1],q[i+2]]=hx(NIGHT[k]);}g.putImageData(d,0,0);}
    r={c,ax:a[4],ay:a[5],tint};cut.set(id,r);if(cut.size>700)cut.delete(cut.keys().next().value);return r;
  }
  const tintable=k=>k!=="plush"&&!!spr("h_"+k,"")?.tint;
  const dolls=new Map();
  function doll(id){let q=dolls.get(id);if(!q){q={c:null};dolls.set(id,q);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{q.c=W().crop(i,32);key_="";};i.src=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;}return q.c;}

  /* ---------- cômodos ---------- */
  const NPCR={npc1:["Quarto de Hóspedes","#4f8de8"],npc2:["Quarto dos Moradores","#9a62e0"]};
  const ZDEF={
    cozinha:{deco:{color:"#e0803c",wall:"xadrez",wallColor:"#f0c060",floor:"ladrilho",floorColor:"#e8a868"},fix:[{t:"fridge",x:0,y:0},{t:"counter",x:1,y:0},{t:"sink",x:2,y:0},{t:"counter2",x:3,y:0},{t:"stove",x:5,y:0},{t:"counter",x:6,y:0},{t:"dining",x:4,y:4}],
      lay:[{t:"wshelf",x:3,y:-1},{t:"window",x:8,y:-1},{t:"wclock",x:11,y:-1},{t:"chair",x:3,y:4},{t:"chair",x:7,y:4},{t:"stool",x:4,y:6},{t:"stool",x:6,y:6},{t:"basket",x:8,y:0},{t:"barrel",x:9,y:0},{t:"plant",x:0,y:7},{t:"crate",x:0,y:3},{t:"mat",x:4,y:1},{t:"shelf",x:10,y:0}]},
    sala:{deco:{color:"#b8483c",wall:"madeira",floor:"parquet"},fix:[],
      lay:[{t:"fireplace3",x:3,y:0},{t:"bigrug",x:3,y:2},{t:"sofa3",x:3,y:5},{t:"armchair",x:1,y:3},{t:"armchair",x:7,y:3},{t:"endtable",x:1,y:5},{t:"window",x:0,y:-1},{t:"painting",x:7,y:-1},{t:"window",x:10,y:-1},{t:"clock",x:7,y:0},{t:"tv",x:10,y:0},{t:"bigplant",x:12,y:0},{t:"striperug",x:10,y:2,c:"#4f8de8"},{t:"beanbag",x:10,y:3},{t:"beanbag",x:12,y:3,c:"#ffd23f"},{t:"floorlamp",x:0,y:0},{t:"wclock",x:13,y:-1},{t:"plant",x:19,y:0},{t:"badgeframe",x:19,y:-1},
        {t:"pokerug",x:9,y:11},{t:"maptable",x:3,y:11},{t:"chair",x:2,y:11},{t:"kotatsu",x:3,y:15},{t:"cushion",x:2,y:15},{t:"cushion",x:5,y:16},{t:"piano",x:16,y:10},{t:"stool",x:16,y:12},{t:"aquarium",x:16,y:15},{t:"guitar",x:19,y:10},{t:"floorlamp",x:8,y:20},{t:"floorlamp",x:12,y:20},{t:"rug",x:9,y:20},{t:"bigrug",x:2,y:14,c:"#3d6fb8"},{t:"roundrug",x:16,y:11,c:"#ffd23f"},{t:"table",x:16,y:18},{t:"chair",x:15,y:18},{t:"chair",x:18,y:18},{t:"shelf",x:18,y:21},{t:"plant",x:0,y:21},{t:"plant",x:20,y:21},{t:"bench",x:14,y:20},{t:"bench",x:5,y:20},{t:"minifonte",x:1,y:19}].filter(o=>FURN[o.t])},
    oficina:{deco:{color:"#c8783a",wall:"tijolo",floor:"pedra"},fix:[{t:"workbench",x:2,y:0},{t:"anvil",x:5,y:1},{t:"maptable",x:8,y:0}],
      lay:[{t:"wshelf",x:2,y:-1},{t:"map",x:8,y:-1},{t:"pennant",x:5,y:-1},{t:"barrel",x:0,y:0},{t:"crate",x:11,y:0,c:"#ffd23f"},{t:"crate",x:12,y:0},{t:"chest",x:12,y:7},{t:"weights",x:4,y:6},{t:"dummy",x:8,y:5},{t:"punchbag",x:10,y:5},{t:"striperug",x:7,y:5},{t:"lantern",x:7,y:0},{t:"crate",x:1,y:7,c:"#4cbf6a"},{t:"barrel",x:2,y:7}]},
    ninho:{deco:{color:"#4fa65a",wall:"folhas",wallColor:"#a4d888",floor:"grama"},fix:[{t:"petbed",x:5,y:4,c:"#f08ac0",act:"creche"}],
      lay:[{t:"leafrug",x:5,y:6},{t:"petbed",x:0,y:1,c:"#4f8de8"},{t:"petbed",x:0,y:4,c:"#ffd23f"},{t:"petbed",x:0,y:7,c:"#e0393e"},{t:"minifonte",x:9,y:1},{t:"bigplant",x:4,y:0},{t:"plant",x:11,y:0},{t:"window",x:1,y:-1},{t:"window",x:7,y:-1},{t:"hangplant",x:5,y:-1},{t:"hangplant",x:10,y:-1},{t:"flower",x:7,y:0},{t:"terrarium",x:12,y:9},{t:"basket",x:10,y:8},{t:"cushion",x:3,y:8,c:"#3cc0b0"},{t:"beanbag",x:8,y:9}]},
    ...Object.fromEntries((MP.TOCAS||[]).map((_,i)=>["toca"+(i?i-1:""),{deco:{color:"#3c9e80",wall:"folhas",wallColor:"#b4e4c8",floor:"madeira"},fix:[],
      lay:[{t:"petbed",x:1,y:2,c:"#e0393e"},{t:"petbed",x:4,y:2,c:"#ffd23f"},{t:"petbed",x:1,y:4,c:"#4f8de8"},{t:"petbed",x:4,y:4,c:"#3fae5a"},{t:"petbed",x:1,y:6,c:"#e070b8"},{t:"petbed",x:4,y:6,c:"#f08a3a"},{t:"petbed",x:11,y:2,c:"#9a62e0"},{t:"petbed",x:14,y:2,c:"#3cc0b0"},{t:"petbed",x:11,y:4,c:"#8ccf4a"},{t:"petbed",x:14,y:4,c:"#e0393e"},{t:"petbed",x:11,y:6,c:"#4f8de8"},{t:"petbed",x:14,y:6,c:"#ffd23f"},{t:"leafrug",x:7,y:3},{t:"leafrug",x:7,y:6,c:"#3c9e80"},{t:"minifonte",x:7,y:0},{t:"bigplant",x:0,y:0},{t:"crate",x:3,y:0,c:"#e0393e"},{t:"basket",x:4,y:0},{t:"barrel",x:5,y:0},{t:"aquarium",x:10,y:0},{t:"terrarium",x:12,y:0},{t:"bigplant",x:15,y:0},{t:"window",x:1,y:-1},{t:"window",x:4,y:-1},{t:"window",x:11,y:-1},{t:"window",x:14,y:-1},{t:"badgeframe",x:8,y:-1},{t:"hangplant",x:6,y:-1},{t:"hangplant",x:10,y:-1},{t:"floorlamp",x:0,y:8},{t:"floorlamp",x:16,y:8},{t:"beanbag",x:2,y:8,c:"#ffd23f"},{t:"beanbag",x:14,y:8,c:"#4f8de8"},{t:"flower",x:5,y:9},{t:"flower",x:11,y:9}]}])),
    academia:{deco:{color:"#e0393e",wall:"tijolo",floor:"madeira"},fix:[{t:"telao",x:1,y:0,act:"academia",v:"tv",hint:"Assistir a um TM"},{t:"lectern",x:9,y:0,act:"academia",hint:"Ver os treinos"},{t:"tatami",x:7,y:4,c:"#e0393e"},{t:"tatami",x:13,y:4,c:"#4f8de8"}],
      lay:[{t:"striperug",x:1,y:2,c:"#4f8de8"},{t:"cushion",x:1,y:4,c:"#ffd23f"},{t:"cushion",x:2,y:4,c:"#4f8de8"},{t:"cushion",x:3,y:4,c:"#e0393e"},{t:"window",x:6,y:-1},{t:"badgeframe",x:9,y:-1},{t:"window",x:12,y:-1},{t:"pennant",x:15,y:-1},{t:"wclock",x:5,y:-1},{t:"floorlamp",x:0,y:0},{t:"trophy",x:7,y:0},{t:"plant",x:11,y:0},{t:"esteira",x:13,y:0,c:"#4f8de8"},{t:"esteira",x:14,y:0,c:"#e0393e"},{t:"weights",x:16,y:0},{t:"punchbag",x:18,y:2,c:"#e0393e"},{t:"punchbag",x:18,y:4,c:"#4f8de8"},{t:"dummy",x:18,y:6},{t:"weights",x:0,y:7},{t:"minifonte",x:0,y:9},{t:"bench",x:4,y:10},{t:"bench",x:13,y:10},{t:"basket",x:16,y:10},{t:"bigplant",x:18,y:10}]},
    vsala:{deco:{color:"#5274b4",wall:"lisa",wallColor:"#f2dfbf",floor:"parquet"},fix:[],
      lay:[{t:"fridge",x:0,y:0},{t:"counter",x:1,y:0},{t:"sink",x:2,y:0},{t:"stove",x:3,y:0},{t:"counter2",x:4,y:0},{t:"fireplace",x:8,y:0},{t:"plant",x:7,y:0},{t:"plant",x:10,y:0},{t:"window",x:1,y:-1},{t:"wshelf",x:4,y:-1},{t:"wclock",x:6,y:-1},{t:"painting",x:8,y:-1},{t:"dining",x:4,y:3},{t:"chair",x:3,y:3},{t:"chair",x:3,y:4},{t:"chair",x:7,y:3},{t:"chair",x:7,y:4},
        {t:"bigrug",x:3,y:9},{t:"sofa3",x:4,y:8},{t:"kotatsu",x:4,y:10},{t:"armchair",x:2,y:9},{t:"armchair",x:8,y:9},{t:"bookcase",x:0,y:8},{t:"floorlamp",x:0,y:10},{t:"tv",x:0,y:12},{t:"piano",x:9,y:12},{t:"floorlamp",x:10,y:8},{t:"bonsai",x:10,y:10},{t:"mat",x:4,y:16,c:"#5274b4"},{t:"plant",x:2,y:17},{t:"plant",x:8,y:17}]},
    vlyra:{deco:{color:"#3f6ff0",wall:"estrelas",floor:"carpete",floorColor:"#4a5cb0"},fix:[],
      lay:[{t:"bed",x:0,y:0},{t:"nightstand",x:2,y:0,c:"#4f8de8"},{t:"desk",x:3,y:0},{t:"chair",x:3,y:1},{t:"radio",x:5,y:0},{t:"guitar",x:6,y:0,c:"#3f6ff0"},{t:"wardrobe",x:7,y:0,c:"#3a4468"},{t:"poster",x:2,y:-1},{t:"window",x:3,y:-1},{t:"pennant",x:6,y:-1},{t:"starrug",x:3,y:3},{t:"punchbag",x:0,y:3},{t:"beanbag",x:2,y:5,c:"#3f6ff0"},{t:"lavalamp",x:0,y:6},{t:"trophy",x:8,y:6}]},
    vkleon:{deco:{color:"#7ccc3c",wall:"folhas",wallColor:"#b8e890",floor:"madeira"},fix:[],
      lay:[{t:"bed",x:7,y:0},{t:"nightstand",x:6,y:0,c:"#f4f6fb"},{t:"wardrobe",x:0,y:0,c:"#7ccc3c"},{t:"bonsai",x:2,y:0},{t:"dresser",x:3,y:0},{t:"cactus",x:5,y:0},{t:"hangplant",x:1,y:-1},{t:"window",x:3,y:-1},{t:"hangplant",x:6,y:-1},{t:"leafrug",x:3,y:3},{t:"easel",x:8,y:3},{t:"terrarium",x:8,y:5},{t:"flower",x:8,y:6},{t:"table",x:4,y:6},{t:"stool",x:3,y:6},{t:"plant",x:0,y:6}]},
    vadrien:{deco:{color:"#5a90c8",wall:"ondas",wallColor:"#b4d4ec",floor:"parquet"},fix:[],
      lay:[{t:"bed",x:0,y:0},{t:"nightstand",x:2,y:0,c:"#5a90c8"},{t:"wardrobe",x:3,y:0,c:"#5a90c8"},{t:"desk",x:5,y:0},{t:"chair",x:5,y:1},{t:"globe",x:7,y:0},{t:"telescope",x:8,y:0},{t:"window",x:2,y:-1},{t:"map",x:5,y:-1},{t:"rug",x:3,y:3},{t:"armchair",x:1,y:4},{t:"endtable",x:0,y:4,c:"#5a90c8"},{t:"floorlamp",x:0,y:6},{t:"minifonte",x:4,y:6},{t:"plant",x:8,y:6}]},
    vharuto:{deco:{color:"#ffc428",wall:"espaco",floor:"metal"},fix:[],
      lay:[{t:"wardrobe",x:0,y:0,c:"#4c62a8"},{t:"servidor",x:2,y:0},{t:"quimica",x:3,y:0,c:"#ffc428"},{t:"tesla",x:5,y:0},{t:"bateria",x:6,y:0},{t:"capsula",x:7,y:0},{t:"raioneon",x:6,y:-1},{t:"quadrobranco",x:3,y:-1},{t:"luarug",x:3,y:3},{t:"traje",x:8,y:3},{t:"foguete",x:8,y:5},{t:"hologlobo",x:7,y:6},{t:"planetario",x:4,y:6},{t:"beanbag",x:6,y:4},{t:"telescope",x:0,y:6,c:"#ffc428"},{t:"microscopio",x:2,y:6}]},
    lab:{deco:{color:"#4c94f0",wall:"painel",floor:"ladrilho",floorColor:"#a8dcf0"},fix:[{t:"doceira",x:1,y:0,act:"lab",v:"candy",lv:1,hint:"Fazer Rare Candy"},{t:"fossilmaq",x:5,y:0,act:"lab",v:"fossil",lv:2,hint:"Ver os fósseis"},{t:"clonador",x:11,y:0,act:"lab",v:"clone",lv:3,hint:"Clonar um Pokémon"},{t:"editorgen",x:15,y:0,act:"lab",v:"edit",lv:3,hint:"Alterar um Pokémon"},{t:"prisma",x:8,y:4,act:"lab",v:"type",lv:4,hint:"Mudar um tipo"}],
      lay:[{t:"servidor",x:0,y:0},{t:"plant",x:4,y:0,c:"#4c94f0"},{t:"microscopio",x:8,y:0},{t:"quadrobranco",x:8,y:-1},{t:"bateria",x:9,y:0},{t:"tesla",x:10,y:0},{t:"plant",x:14,y:0,c:"#4c94f0"},{t:"servidor",x:18,y:0},{t:"raiorug",x:2,y:2,c:"#4c94f0"},{t:"luarug",x:8,y:5},{t:"quimica",x:1,y:5,c:"#4c94f0"},{t:"stool",x:1,y:6,c:"#4c94f0"},{t:"quimica",x:4,y:5,c:"#4c94f0"},{t:"stool",x:5,y:6,c:"#4c94f0"},{t:"desk",x:14,y:5,c:"#4c94f0"},{t:"chair",x:14,y:6,c:"#4c94f0"},{t:"hologlobo",x:17,y:5},{t:"traje",x:18,y:3,c:"#4c94f0"},{t:"foguete",x:18,y:7,c:"#4c94f0"},{t:"bigplant",x:0,y:10,c:"#f4f6fb"},{t:"bench",x:4,y:10,c:"#4c94f0"},{t:"bench",x:13,y:10,c:"#4c94f0"},{t:"bigplant",x:17,y:10,c:"#f4f6fb"}]},
    biblioteca:{deco:{color:"#3d6fb8",wall:"listras",wallColor:"#7ca4d8",floor:"madeira"},fix:[{t:"lectern",x:6,y:4},{t:"pc",x:10,y:0}],
      lay:[{t:"shelf",x:0,y:0},{t:"shelf",x:2,y:0},{t:"bookcase",x:4,y:0},{t:"fireplace",x:6,y:0},{t:"window",x:10,y:-1},{t:"globe",x:9,y:0},{t:"rug",x:5,y:5},{t:"armchair",x:3,y:6},{t:"armchair",x:9,y:6},{t:"floorlamp",x:10,y:6},{t:"telescope",x:12,y:0},{t:"desk",x:9,y:3},{t:"books",x:11,y:4},{t:"showcase",x:3,y:9},{t:"easel",x:11,y:9},{t:"bonsai",x:0,y:9},{t:"trophy",x:2,y:9}]}};
  const roomK=i=>i<6?A()?.ROOMS[i]?.n:"npc"+(i-5),zoneOf=k=>{if(MP.ZONES[k.slice(2)]&&k.startsWith("z-"))return MP.ZONES[k.slice(2)];const i=[0,1,2,3,4,5,6,7].find(q=>roomK(q)===k);return i==null?null:MP.ROOMS[i];};
  const zonesOf=id=>id==="sitio-cima"?[0,1,2,3,4,5,6,7].map(roomK).filter(Boolean):Object.keys(MP.ZONES).filter(k=>MP.ZONES[k].map===id).map(k=>"z-"+k);
  const data=k=>A()?.state?.rooms?.[k]||{},isZ=k=>k.startsWith("z-"),labLv=()=>A()?.lab?.lv?.()||0,fixOf=k=>!isZ(k)?[]:k==="z-lab"?labFix():ZDEF[k.slice(2)].fix;
  /* máquinas do Laboratório: a do próximo nível já fica lá, embalada; a do Prestígio só aparece quando chega */
  function labFix(){const n=labLv();if(labFix.n!==n){labFix.n=n;labFix.L=ZDEF.lab.fix.filter(o=>o.lv<=Math.max(3,n)).map(o=>o.lv<=n?o:{...o,t:"lona",hint:"Ver o que é"});}return labFix.L;}
  const title=k=>isZ(k)?MP.ZONES[k.slice(2)].n:NPCR[k]?(E?.k===k?E.title:data(k).title)||NPCR[k][0]:`Quarto de ${k}`;
  const decoOf=k=>{if(E?.k===k)return E.deco;const d=data(k).deco||{};return isZ(k)?{...ZDEF[k.slice(2)].deco,...d}:d;};
  const okc=c=>HEX.test(c||"")?c:"",colorOf=k=>okc(decoOf(k).color)||A()?.ROOMS.find(r=>r.n===k)?.color||NPCR[k]?.[1]||"#e0393e";
  function defLayout(k){
    if(isZ(k))return ZDEF[k.slice(2)].lay.map(o=>({...o}));
    if(k==="npc1")return [{t:"bed",x:0,y:0},{t:"nightstand",x:2,y:0},{t:"window",x:3,y:-1},{t:"roundrug",x:4,y:3},{t:"wardrobe",x:7,y:0},{t:"plant",x:9,y:7},{t:"painting",x:5,y:-1},{t:"desk",x:0,y:4},{t:"stool",x:1,y:5},{t:"lamp",x:9,y:0}];
    if(k==="npc2")return [{t:"bunk",x:0,y:0},{t:"bunk",x:8,y:0},{t:"striperug",x:4,y:3},{t:"window",x:4,y:-1},{t:"cushion",x:3,y:5},{t:"cushion",x:7,y:4},{t:"garland",x:6,y:-1},{t:"basket",x:9,y:7},{t:"chest",x:4,y:0},{t:"petbed",x:0,y:5}];
    const d=data(k).deco||{},L=[{t:d.bed==="pokebola"?"pokebed":"bed",x:0,y:0},{t:"nightstand",x:2,y:0},{t:d.rug==="pokebola"?"pokerug":"rug",x:3,y:3},{t:"window",x:3,y:-1},{t:"wardrobe",x:8,y:0},{t:"chair",x:5,y:1}];
    if(d.desk==="tv")L.push({t:"tv",x:5,y:0});else if(d.desk==="estante")L.push({t:"shelf",x:5,y:0});else if(d.desk==="bau")L.push({t:"chest",x:5,y:0});else L.push({t:"desk",x:5,y:0});if(d.desk&&d.desk!=="pc")L.splice(5,1);
    L.push({t:d.plant==="girassol"?"flower":"plant",x:9,y:7},{t:"bookcase",x:0,y:6});if(d.lamp!=="nenhuma")L.push({t:"lamp",x:0,y:3});if(d.dollA)L.push({t:"plush",x:2,y:2,mon:d.dollA.id});if(d.dollB)L.push({t:"plush",x:7,y:4,mon:d.dollB.id});
    if(d.poster!=="nenhum")L.push({t:d.poster==="montanha"?"painting":d.poster==="insignia"?"badgeframe":"poster",x:6,y:-1});return L;
  }
  function layoutOf(k){if(E?.k===k)return E.layout;const r=data(k);if(!Array.isArray(r.layout))return defLayout(k);const zz=zoneOf(k),L=r.layout.slice(0,max(k)).filter(o=>o&&FURN[o.t]).map(o=>{const F=FURN[o.t],q={t:o.t,x:Math.max(0,Math.min(zz.w-F.w,o.x|0)),y:F.wall?-1:Math.max(0,Math.min(zz.h-F.h,o.y|0))};if(HEX.test(o.c||""))q.c=o.c;if(o.fx)q.fx=1;if(Number(o.mon)>0)q.mon=Number(o.mon);return q;});
    // peças macias empilhadas no mesmo quadrado: fica só a de cima
    for(let i=L.length-1;i>=0;i--){if(SOFT.has(L[i].t)&&L.some((o,j)=>j>i&&SOFT.has(o.t)&&o.x===L[i].x&&o.y===L[i].y))L.splice(i,1);}
    // quartos arrumados na casa antiga tinham a janela na parede: ela continua lá
    if(!r.v){const z=zoneOf(k);for(const x of [7,8,5,3,1])if(valid(k,L,"window",x,-1)){L.push({t:"window",x,y:-1});break;}}return L;}

  /* ---------- cabe aqui? ---------- */
  const hit=(a,F,b,G)=>a.x<b.x+G.w&&a.x+F.w>b.x&&a.y<b.y+G.h&&a.y+F.h>b.y;
  function solids(k,L){const z=zoneOf(k),s=new Uint8Array(z.w*z.h);for(const [x,y,w,h] of z.block||[])for(let j=0;j<h;j++)for(let i=0;i<w;i++)s[(y+j)*z.w+x+i]=1;
    for(const o of [...fixOf(k),...L]){const F=FURN[o.t];if(!F?.solid)continue;for(let j=0;j<F.h;j++)for(let i=0;i<F.w;i++){const x=o.x+i,y=o.y+j;if(x>=0&&y>=0&&x<z.w&&y<z.h)s[y*z.w+x]=1;}}return s;}
  function pathOk(k,L){const z=zoneOf(k),s=solids(k,L);if(z.ins.some(([x,y])=>s[y*z.w+x]))return false;const seen=new Uint8Array(s.length),q=[z.ins[0]];seen[z.ins[0][1]*z.w+z.ins[0][0]]=1;
    while(q.length){const [x,y]=q.pop();for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){const u=x+a,v=y+b,i=v*z.w+u;if(u<0||v<0||u>=z.w||v>=z.h||seen[i]||s[i])continue;seen[i]=1;q.push([u,v]);}}return z.ins.every(([x,y])=>seen[y*z.w+x]);}
  let why="";
  function valid(k,L,t,x,y,skip){
    const z=zoneOf(k),F=FURN[t],me={x,y};why="Não cabe aí.";if(!F)return false;
    if(F.wall){why="Pendure na parede, em um lugar livre.";if(y!==-1||x<0||x+F.w>z.w)return false;for(const [bx,,bw] of z.block||[])if(x<bx+bw&&x+F.w>bx)return false;return ![...fixOf(k),...L].some(o=>o!==skip&&FURN[o.t]?.wall&&x<o.x+FURN[o.t].w&&x+F.w>o.x);}
    if(x<0||y<0||x+F.w>z.w||y+F.h>z.h)return false;for(const [bx,by,bw,bh] of z.block||[])if(hit(me,F,{x:bx,y:by},{w:bw,h:bh}))return false;
    for(const o of [...fixOf(k),...L]){const G=FURN[o.t];if(o===skip||!G||G.wall)continue;if(!!F.flat!==!!G.flat)continue;if(!F.solid&&!F.flat&&!G.solid){/* uma almofada ou pelúcia por quadrado: tocar nela escolhe, não empilha */if(x===o.x&&y===o.y){why="Já tem uma coisa aí.";return false;}continue;}if(hit(me,F,o,G))return false;}
    if(F.solid&&!pathOk(k,[...L.filter(o=>o!==skip),{t,x,y}])){why="Assim ninguém passa pela porta.";return false;}return true;
  }

  /* ---------- montar o mapa: chão, paredes e móveis ---------- */
  let base=null,baseMap=null,key_="",C=null,E=null,clock=0;
  const night=()=>ST()?.dayTk?.()==="night";
  function refresh(){const m=W().cur;if(!m?.casa||!A()?.state)return;load();if(baseMap!==m){baseMap=m;base=m.base0=m.base0||m.solid.slice();key_="";}
    const s=A().state,k=JSON.stringify([m.id,s.rooms,E&&[E.k,E.layout,E.deco,E.drag?1:0],night(),ready,s.cook,s.meal?.day,m.id==="sitio-lab"?labLv():0,!E&&!!ST()?.natal?.(),Object.entries(s.avatars).map(a=>a[1].id)]);if(k===key_)return;key_=k;C=compose(m,base);W().lights(C.L);W().redraw();}
  function fillTex(g,n,col,x,y,w,h,ox,oy,nt){const s=spr(n,col,nt);if(!s)return;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let j=oy+Math.floor((y-oy)/48)*48;j<y+h;j+=48)for(let i=ox+Math.floor((x-ox)/48)*48;i<x+w;i+=48)g.drawImage(s.c,i,j);g.restore();}
  const floorTex=d=>[AT["hf_"+(d.floor||"madeira")]?"hf_"+(d.floor||"madeira"):"hf_madeira",TINTF.has(d.floor)?d.floorColor||d.color:"x"],wallTex=(d,c)=>{const w=AT["hw_"+(d.wall||"listras")]?d.wall||"listras":"listras";return ["hw_"+w,TINTW.has(w)?(d.wallColor||(w==="lisa"?"#e8d7a8":c)):"x"];};
  function pieceAt(k,z,o){const F=FURN[o.t];return {o,F,k,z,x:z.x+o.x,y:F.wall?z.y-1:z.y+o.y+F.h-1,c:o.c||F.col||colorOf(k)};}
  function blit(g,p,X0=0,Y0=0,nt=false){
    const {o,F}=p;if(o.t==="plush"){const d=o.mon&&doll(o.mon);if(d)g.drawImage(d,Math.round(p.x*T+12-d.width/2-X0),Math.round((p.y+1)*T-2-d.height-Y0));return;}
    const s=spr("h_"+o.t,p.c,nt&&o.t==="window");if(!s)return;const X=p.x*T-s.ax,Y=F.wall?(p.y+1)*T-14-s.ay:(p.y+1)*T-s.ay+(F.flat?0:-1);
    if(o.fx){const W2=F.w*T;g.save();g.translate(Math.round(p.x*T*2+W2-X0),0);g.scale(-1,1);g.drawImage(s.c,Math.round(X),Math.round(Y-Y0));g.restore();}else g.drawImage(s.c,Math.round(X-X0),Math.round(Y-Y0));}
  /* corredores e escada: iguais para todas as mesas */
  const HFIX={"sitio-casa":[],"sitio-cima":[["bigplant",24,9],["floorlamp",28,7],["bench",27,12],["floorlamp",24,21],["plant",2,15],["plant",50,15],["plant",2,32],["plant",50,32],["showcase",27,23],["floorlamp",24,30],["floorlamp",28,30]]};
  const HRUG={"sitio-casa":[],"sitio-cima":[[3,16,47,1],[3,33,47,1],[26,7,1,27]]};
  const HWALL={"sitio-cima":[["window",12,14],["painting",20,14],["painting",31,14],["window",39,14],["painting",12,31],["window",20,31],["window",31,31],["painting",39,31]]};
  function compose(m,base){
    const w=m.w,OCC=new Map(),WL=new Map(),P=[],L=[],nt=night(),cv=document.createElement("canvas");cv.width=w*T;cv.height=m.h*T;const g=cv.getContext("2d");g.imageSmoothingEnabled=false;m.solid.set(base);
    const low=(x,y)=>x>=0&&y>=0&&x<w&&y<m.h&&m.lvl[y*w+x]===0,face=(x,y)=>low(x,y)&&window.hhWorldGround.faceAt(m,x,y);
    // fundo dos corredores
    for(let y=0;y<m.h;y++)for(let x=0;x<w;x++){if(face(x,y))fillTex(g,"hw_lisa","#e8c890",x*T,y*T,T,T,0,(y-(face(x,y-1)?1:0))*T);else if(low(x,y))fillTex(g,"hf_madeira","x",x*T,y*T,T,T,0,0);}
    for(const [x,y,a,b] of HRUG[m.id]||[]){g.fillStyle="#6c2434";g.fillRect(x*T,y*T+1,a*T,b*T-2);g.fillStyle="#b83c44";g.fillRect(x*T+2,y*T+3,a*T-4,b*T-6);g.fillStyle="#e8c060";if(a>b){g.fillRect(x*T+4,y*T+5,a*T-8,1);g.fillRect(x*T+4,y*T+T-6,a*T-8,1);}else{g.fillRect(x*T+5,y*T+4,1,b*T-8);g.fillRect(x*T+T-6,y*T+4,1,b*T-8);}}
    const Z=zonesOf(m.id);
    for(const k of Z){const z=zoneOf(k),d=decoOf(k),c=colorOf(k),[fn,fc]=floorTex({...d,color:c}),[wn,wc]=wallTex(d,c);fillTex(g,fn,fc,z.x*T,z.y*T,z.w*T,z.h*T,z.x*T,z.y*T);fillTex(g,wn,wc,z.x*T,(z.y-2)*T,z.w*T,2*T,z.x*T,(z.y-2)*T);}
    // sombra das paredes no chão e a moldura de madeira em cima delas
    for(let y=0;y<m.h;y++)for(let x=0;x<w;x++){if(low(x,y)){if(!face(x,y)&&face(x,y-1)){g.fillStyle="rgba(24,12,28,.26)";g.fillRect(x*T,y*T,T,4);g.fillStyle="rgba(24,12,28,.12)";g.fillRect(x*T,y*T+4,T,4);}if(!low(x-1,y)){g.fillStyle="rgba(24,12,28,.20)";g.fillRect(x*T,y*T,4,T);}continue;}
      let near=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(low(x+i,y+j))near=1;if(!near)continue;g.fillStyle="#2c1c1e";g.fillRect(x*T,y*T,T,T);
      const bar=(a,b,p,q,h)=>{g.fillStyle="#1c1014";g.fillRect(a,b,p,q);g.fillStyle="#8c5c3c";g.fillRect(a+(p>q?0:1),b+(p>q?1:0),p-(p>q?0:2),q-(p>q?2:0));g.fillStyle="#c08a58";if(p>q)g.fillRect(a,b+(h?q-3:1),p,1);else g.fillRect(a+(h?p-3:1),b,1,q);};
      if(low(x,y+1))bar(x*T,y*T+T-7,T,7,0);if(low(x,y-1))bar(x*T,y*T,T,7,0);if(low(x+1,y))bar(x*T+T-7,y*T,7,T,0);if(low(x-1,y))bar(x*T,y*T,7,T,0);
      for(const [i,j] of [[1,1],[-1,1],[1,-1],[-1,-1]])if(low(x+i,y+j)&&!low(x+i,y)&&!low(x,y+j)){g.fillStyle="#1c1014";g.fillRect(x*T+(i>0?T-7:0),y*T+(j>0?T-7:0),7,7);g.fillStyle="#8c5c3c";g.fillRect(x*T+(i>0?T-6:0),y*T+(j>0?T-6:0),6,6);}}
    const put=p=>{const {o,F}=p;const E_=p;if(F.solid)for(let j=0;j<F.h;j++)for(let i=0;i<F.w;i++){const q=(p.y-j)*w+p.x+i;m.solid[q]=1;OCC.set(q,E_);}else if(!F.flat&&!F.wall)OCC.set(p.y*w+p.x,E_);
      if(F.wall)for(let i=0;i<F.w;i++)WL.set((p.y)*w+p.x+i,E_);
      const bx=p.x*T,by=(p.y+1)*T,mx=v=>o.fx?F.w*T-v:v;if(o.t==="natal")for(const [dy,r] of [[-28,96],[-90,84],[-150,60]])L.push([bx+36,by+dy,r,"w"]);if(F.lamp)L.push([bx+mx(F.lamp[0]),by+F.lamp[1],64,"w"]);if(F.fire)L.push([bx+mx(F.fire[0]),by+F.fire[1],o.t==="stove"?40:92,"f"]);if(F.light&&F.light!=="d")L.push([bx+F.w*12,by-(F.wall?26:30),F.wall?44:52,F.light]);};
    const all=[];for(const k of Z){const z=zoneOf(k);for(const o of [...fixOf(k),...layoutOf(k)])if(FURN[o.t]&&!(E?.drag?.o===o))all.push(pieceAt(k,z,o));}
    for(const [t,x,y] of HFIX[m.id]||[])all.push({o:{t},F:FURN[t],k:"",x,y,c:FURN[t].col||"#c0503c"});for(const [t,x,y] of HWALL[m.id]||[])all.push({o:{t},F:FURN[t],k:"",x,y,c:"#c0503c"});
    // Natal: a árvore fica em cima do tapete de Pokébola da sala, onde quer que a mesa tenha posto ele (some enquanto alguém decora)
    if(m.id==="sitio-casa"&&!E&&FURN.natal&&ST()?.natal?.()){const r=all.find(q=>q.k==="z-sala"&&q.o.t==="pokerug"),z=zoneOf("z-sala");all.push({o:{t:"natal"},F:FURN.natal,k:"z-sala",z,x:r?r.x:z.x+9,y:r?r.y:z.y+12,c:"#38904c"});}
    for(const p of all.filter(q=>q.F.flat).sort((a,b)=>b.F.w*b.F.h-a.F.w*a.F.h)){blit(g,p);}
    for(const p of all.filter(q=>q.F.wall))blit(g,p,0,0,nt);
    for(const p of all){put(p);if(!p.F.flat&&!p.F.wall)P.push(p);}
    // plaquinha com o rosto do dono ao lado de cada porta
    if(m.id==="sitio-cima")MP.ROOMS.forEach((r,i)=>{const k=roomK(i),x=(r.x+3)*T,y=(r.y+9)*T+4,c=colorOf(k);g.fillStyle="#1c1014";g.fillRect(x+1,y,22,24);g.fillStyle="#b07a48";g.fillRect(x+2,y+1,20,22);g.fillStyle="#e0b078";g.fillRect(x+2,y+1,20,1);g.fillStyle=c;g.fillRect(x+4,y+3,16,18);g.fillStyle=mixW(c,.4);g.fillRect(x+4,y+3,16,2);
      const id=NPCR[k]?"":TS()?.byName?.(k)?.id;if(id){try{const q=TS().canvas(id,"down",0),W2=q.width,s=W2/32;g.save();g.beginPath();g.rect(x+4,y+4,16,17);g.clip();g.drawImage(q,0,0,W2,q.height,x-4,y+1,32,q.height/s);g.restore();}catch(e){}}else{g.fillStyle="#fff6e0";g.fillRect(x+9,y+8,6,6);g.fillRect(x+7,y+15,10,5);}});
    return {cv,OCC,WL,P,L,m};
  }

  /* ---------- desenho ao vivo ---------- */
  const DRAW={
    flat(q,m){clock=q.t;if(!C||C.m!==m)return;q.g.drawImage(C.cv,-q.cam.x,-q.cam.y);if(m.id==="sitio-casa"||m.id==="sitio-cima"){const st=AT[m.id==="sitio-casa"?"h_escada":"h_descida"];q.spr(st,(m.id==="sitio-casa"?31:25)*T-st[4],6*T-st[5]);}
      if(!E||m.id!==zoneOf(E.k).map)return;const z=zoneOf(E.k),g=q.g;
      // grade e lugar da peça
      g.globalAlpha=.16;for(let i=0;i<=z.w;i++)q.px((z.x+i)*T,z.y*T,1,z.h*T,"#ffffff");for(let i=0;i<=z.h;i++)q.px(z.x*T,(z.y+i)*T,z.w*T,1,"#ffffff");g.globalAlpha=1;
      const gh=ghost();if(gh){g.globalAlpha=.42;q.px((z.x+gh.x)*T,(gh.F.wall?z.y-2:z.y+gh.y)*T,gh.F.w*T,(gh.F.wall?2:gh.F.h)*T,gh.ok?"#a8ff8c":"#ff5a4c");g.globalAlpha=1;}
      if(E.cur&&!E.drag){const F=FURN[E.cur.t],x=(z.x+E.cur.x)*T,y=(F.wall?z.y-2:z.y+E.cur.y)*T,w=F.w*T,h=(F.wall?2:F.h)*T,o=q.L?0:Math.round(Math.sin(q.t*5)+1);for(const [a,b,c,d] of [[-o,-o,9,3],[-o,-o,3,9],[w-9+o,-o,9,3],[w-3+o,-o,3,9],[-o,h-3+o,9,3],[-o,h-9+o,3,9],[w-9+o,h-3+o,9,3],[w-3+o,h-9+o,3,9]])q.px(x+a,y+b,c,d,"#ffffff");}},
    ents(L,q,m){if(!C||C.m!==m)return;const g=q.g,t=q.t,cx=q.cam.x,cy=q.cam.y;
      for(const p of C.P){if(p.x<q.x0-4||p.x>q.x1+2||p.y<q.y0-2||p.y>q.y1+(p.o.t==="natal"?9:4))continue;L.push({z:(p.y+1)*T-(p.F.solid?.5:6),fn(){const s=!E&&p.F.h<3&&(AT["h_"+p.o.t]?.[3]||0)>56&&q.P.y<p.y-p.F.h+1&&q.P.y>p.y-3&&q.P.x>=p.x&&q.P.x<p.x+p.F.w||!E&&p.o.t==="natal"&&q.P.y<p.y-1&&q.P.y>p.y-9&&Math.abs(q.P.x-p.x-1)<3;if(s)g.globalAlpha=.55;blit(g,p,cx,cy);g.globalAlpha=1;if(!q.L)alive(q,p,t);}});}
      const gh=ghost();if(gh){const z=zoneOf(E.k),p=pieceAt(E.k,z,{...gh.o,x:gh.x,y:gh.y});L.push({z:1e7,fn(){g.globalAlpha=gh.ok?.9:.55;blit(g,p,cx,cy-3);g.globalAlpha=1;}});}
      if(m.id==="sitio-cima"&&!E)MP.ROOMS.forEach((r,i)=>{const x=r.x+3,y=r.y+11;if(Math.abs(q.P.x-x-1)<4&&q.P.y>=y&&q.P.y<y+3)L.push({z:1e7,fn(){q.tag(x*T+8,(y-2)*T-2,title(roomK(i)));}});});
      if(m.id==="sitio-vila"&&!E)for(const n of ["vlyra","vkleon","vadrien","vharuto"]){const z=MP.ZONES[n],x=z.x<12?z.x+z.w:z.x-1,y=z.y+4;if(q.P.x>11&&q.P.x<23&&Math.abs(q.P.x-x)<6&&Math.abs(q.P.y-y)<4)L.push({z:1e7,fn(){q.tag(x*T,(y-1)*T-2,z.n);}});}}};
  /* fogo, vapor, bolhas e telas ligadas */
  function alive(q,p,t){science(q,p,t);const o=p.o,F=p.F,mx=v=>p.x*T+(o.fx?F.w*T-v:v),by=(p.y+1)*T;
    if(F.fire&&o.t!=="stove"){const X=mx(F.fire[0]);for(let i=0;i<6;i++){const k=(t*(1.1+i*.13)+i*.31)%1;q.px(X-9+i*3+Math.sin(t*5+i)*1.5,by-6-k*15,k<.5?3:2,k<.5?3:2,["#fff6b8","#ffc23c","#f0702c"][Math.min(2,k*3|0)]);}}
    else if(o.t==="stove"&&cooking(p)){const X=mx(12);q.g.globalAlpha=.6;for(let i=0;i<4;i++){const k=(t*.5+i*.25)%1;q.px(X-4+i*3+Math.sin(t*2+i)*2,by-42-k*20,3,3,"#ffffff");}q.g.globalAlpha=1;}
    else if(o.t==="natal"){const d=AT.h_natal[8],X=p.x*T;(d.bulbs||[]).forEach(([a,b],i)=>{const on=Math.sin(t*2.4+i*2.1)>-.2,c=["#fff6b8","#ff8a7a","#8cd0ff","#a8f08c"][i%4];if(!on){q.px(X+a-1,by+b-1,3,3,"#1c5a38");return;}q.g.globalAlpha=.35;q.px(X+a-3,by+b-1,7,3,c);q.px(X+a-1,by+b-3,3,7,c);q.g.globalAlpha=1;q.px(X+a-1,by+b-1,3,3,c);q.px(X+a,by+b,1,1,"#ffffff");});
      const k=(Math.sin(t*2)+1)/2,[a,b]=d.star;q.g.globalAlpha=.35+.5*k;const n=5+Math.round(k*4);q.px(X+a-n,by+b,n*2+1,1,"#fffbe0");q.px(X+a,by+b-n,1,n*2+1,"#fffbe0");q.g.globalAlpha=1;}
    else if(o.t==="aquarium")for(let i=0;i<3;i++){const k=(t*.35+i*.33)%1;q.px(mx(14+i*10),by-22-k*20,2,2,"#ffffff");}
    else if(o.t==="tv"||o.t==="arcade"){const k=Math.floor(t*3+p.x)%4;q.g.globalAlpha=.25;q.px(mx(o.t==="tv"?14:10)-(o.fx?18:0),by-(o.t==="tv"?44:44)+k*5,o.t==="tv"?28:12,2,"#ffffff");q.g.globalAlpha=1;}
    else if(o.t==="minifonte")for(let i=0;i<6;i++){const k=(t*1.1+i/6)%1;q.px(p.x*T+24+(i%2?1:-1)*k*13,by-34+k*k*20-Math.sin(k*3.1)*4,2,2,"#d8f4fb");}
    else if(o.t==="lavalamp"){const k=(Math.sin(t*.9+p.x)+1)/2;q.px(mx(14)-(o.fx?4:0),by-14-k*16,4,4,mixW(p.c,.5));}
    else if((o.t==="piano"||o.t==="guitar"||o.t==="radio")&&tune.at===o&&clock-tune.t<3.4)for(let i=0;i<3;i++){const k=(t*.6+i*.33)%1;q.px(mx(8+i*8)+Math.sin(t*3+i)*4,by-34-k*24,2,5,"#ffffff");q.px(mx(8+i*8)+Math.sin(t*3+i)*4-2,by-30-k*24,3,2,"#ffffff");}}
  const zap={at:null,t:-9};
  /* máquinas e móveis de ciência: faíscas, órbitas, bolhas e luzes */
  function science(q,p,t){const o=p.o,X=p.x*T,by=(p.y+1)*T,w=p.F.w*T,mx=v=>X+(o.fx?w-v:v),g=q.g;
    if(o.t==="tesla"){const hot=zap.at===o&&clock-zap.t<3,n=hot?4:Math.sin(t*1.7+p.x*2)>.45?1:0;for(let i=0;i<n;i++){const s=Math.floor(t*14)+i*7,a=(h01(s,1)*2-1)*2.4;let x=mx(12),y=by-53;for(let j=0;j<6;j++){const nx=x+Math.sin(a)*(hot?5:3.4)+(h01(s,j+3)-.5)*5,ny=y-Math.cos(a)*3+(h01(s,j+9)-.5)*4;for(let k=0;k<4;k++)q.px(Math.round(x+(nx-x)*k/4),Math.round(y+(ny-y)*k/4),k%2?1:2,1,j<2?"#ffffff":"#ffe45c");x=nx;y=ny;}}}
    else if(o.t==="planetario")for(const [r,ry,s,c,z] of [[15,7,1.5,"#6cc4f4",3],[23,12,.8,"#f08a5c",4],[23,12,.8,"#b48cff",2]]){const a=t*s+z*2;q.px(X+24+Math.cos(a)*r-1,by-37+Math.sin(a)*ry-1,z,z,c);}
    else if(o.t==="hologlobo"){g.globalAlpha=.5;q.px(X+4,by-42+((t*9)%18),17,1,"#ffffff");g.globalAlpha=1;}
    else if(o.t==="servidor"||o.t==="lona"){if(o.t==="servidor")for(let i=0;i<6;i++)if(h01(Math.floor(t*4)+i*5,p.x+i)>.6)q.px(X+13+(i%3)*3,by-58+i*9,2,2,"#ffffff");}
    else if(o.t==="clonador")for(const c of [13,59])for(let i=0;i<4;i++){const k=(t*.3+i*.27+c)%1;q.px(X+c-7+((i*5+c)%13),by-26-k*36,i%2?2:1,i%2?2:1,"#e4ffd8");}
    else if(o.t==="fossilmaq")for(let i=0;i<4;i++){const k=(t*.25+i*.25)%1;q.px(X+11+(i*11)%28,by-24-k*30,2,2,"#fff0b8");}
    else if(o.t==="doceira"){const k=(t*.35)%1;g.globalAlpha=.6;q.px(X+36+k*30,by-26,3,1,"#ffffff");g.globalAlpha=1;}
    else if(o.t==="editorgen"){g.globalAlpha=.28;q.px(X+9,by-62+(t*12)%33,56,2,"#6cf0ff");g.globalAlpha=1;}
    else if(o.t==="capsula"){const k=(Math.sin(t*2)+1)/2;g.globalAlpha=.3+.5*k;q.px(X+22,by-71,4,4,"#fffbd0");g.globalAlpha=1;}
    else if(o.t==="bateria"){const k=Math.floor(t*2)%5;for(let i=0;i<4;i++)if(i>=k){g.globalAlpha=.55;q.px(X+6,by-11-i*5,12,3,"#141c34");g.globalAlpha=1;}}
    else if(o.t==="prisma"){const i=Math.floor(t*5)%18,a=-Math.PI/2+i*Math.PI/9;g.globalAlpha=.8;q.px(X+35+Math.cos(a)*29,by-51+Math.sin(a)*27,3,3,"#ffffff");const k=(Math.sin(t*2)+1)/2;g.globalAlpha=.25+.4*k;q.px(X+36-6-k*4,by-58,13+k*8,1,"#ffffff");q.px(X+36,by-64-k*4,1,13+k*8,"#ffffff");g.globalAlpha=1;}
  }
  const h01=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n);};
  const cooking=p=>p.k==="z-cozinha"&&[...(A()?.state?.cook||[]),...(A()?.state?.cook2||[])].some(c=>c&&Date.now()<c.end);

  /* ---------- usar os móveis ---------- */
  function tune(o){tune.at=o;tune.t=clock;try{if(localStorage.getItem("hh_classic_sound")==="off")return;const ac=tune.ac=tune.ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const S=[262,294,330,392,440,523,587,659],pn=o.t==="piano";let n=3+Math.floor(Math.random()*3),at=ac.currentTime+.03;
    for(let i=0;i<12;i++){n=Math.max(0,Math.min(7,n+pick([-2,-1,1,1,2])));const d=pick([.16,.16,.32]),q=ac.createOscillator(),g=ac.createGain();q.type=pn?"triangle":o.t==="radio"?"square":"sawtooth";q.frequency.value=S[n]*(pn?1:.5);g.gain.setValueAtTime(o.t==="piano"?.09:.03,at);g.gain.exponentialRampToValueAtTime(.0008,at+d*2.2);q.connect(g).connect(ac.destination);q.start(at);q.stop(at+d*2.3);at+=d;}}catch(e){}}
  const tab=k=>()=>A().openOver(k),say=(...L)=>()=>W().say("",[pick(L)]);
  const wxN={rain:"chuva",wind:"vento",fog:"neblina",clear:"céu limpo",neve:"neve caindo"};
  const TIPS=["“Terra molhada, fruta contente.” Planta seca cresce menos da metade.","“Um espantalho vale por dez olhos.” Fruta madura esquecida no pé atrai bicho.","“O fim do dia é do posto.” Quem trabalha num posto entrega tudo à meia-noite.","“Leite, ovo e mel.” O resto da página está manchado de massa.","Um romance sobre um Ditto apaixonado por outro Ditto.","Um atlas de Helikon. Alguém rabiscou os cantos."];
  const SIT=new Set("chair armchair sofa sofa3 bench stool beanbag cushion".split(" ")),BED=new Set("capsula bed pokebed bigbed futon bunk".split(" "));
  const USE={fridge:["Abrir",tab("cozinha")],stove:["Cozinhar",tab("cozinha")],pc:["Usar",tab("inicio")],desk:["Usar",tab("mural")],workbench:["Usar",tab("obras")],anvil:["Forjar",tab("forja")],maptable:["Planejar",tab("trabalho")],dummy:["Treinar",tab("trabalho")],lectern:["Ler",tab("quartos")],basket:["Olhar",tab("horta")],crate:["Olhar",tab("apricorn")],
    mirror:["Olhar",look],wardrobe:["Abrir",closet],bookcase:["Ler",()=>W().say("",[pick(TIPS)])],shelf:["Ler",()=>W().say("",[pick(TIPS)])],books:["Ler",()=>W().say("",[pick(TIPS)])],
    telescope:["Olhar",()=>{const w=ST().wxAt,n=Date.now(),a=[3,6,12].map(h=>`${wxN[w(n+h*36e5)]||"céu limpo"} em ${h}h`);W().say("",[`Dá para ver longe daqui. Vem aí: ${a.join(", ")}.`]);}],
    clock:["Olhar",()=>{const b=A().BRT();W().say("",[`São ${b.h}h${String(b.m).padStart(2,"0")}.`]);}],piano:["Tocar",p=>tune(p.o)],guitar:["Tocar",p=>tune(p.o)],radio:["Ligar",p=>tune(p.o)],
    tv:["Assistir",say("Passa uma batalha de Ginásio. O desafiante está suando.","Jornal da Mesa: “Chalé do grupo é o assunto da região.”","Um programa de culinária. Hoje: malasada.","Desenho animado. Um Pikachu de capa salva a cidade.")],arcade:["Jogar",()=>{const s=Math.floor(Math.random()*90)*100+300;let best=0;try{best=Number(localStorage.getItem("hh-casa-flip")||0);if(s>best)localStorage.setItem("hh-casa-flip",s);}catch(e){}sfx(s>best?"level":"coin");W().say("",[`Você fez ${s.toLocaleString("pt-BR")} pontos.${s>best?" Novo recorde!":` Seu recorde é ${best.toLocaleString("pt-BR")}.`}`]);}],videogame:["Jogar",say("Só mais uma partida…","Fase salva. Ufa.")],
    aquarium:["Olhar",say("Os peixinhos nadam em círculos.","Um deles está te encarando.")],minifonte:["Olhar",say("O barulho da água acalma.")],globe:["Girar",say("O globo gira, gira… e para no meio do mar.","Parou bem em cima de Helikon.")],pokestatue:["Olhar",say("Uma Pokébola de pedra. Pesa mais que você.")],trophy:["Olhar",badges],showcase:["Olhar",badges],
    natal:["Olhar",()=>W().say("Árvore de Natal",[pick(["As luzinhas piscam devagar. Feliz Natal!","Um dos presentes balançou sozinho. Tem um Pokémon aí dentro?","A estrela lá no alto ilumina a sala inteira.","Cheirinho de pinheiro. O pacote azul diz: “Não abrir antes da hora!”"])],()=>W().emote("❤️"))],
    esteira:["Correr",()=>{W().emote("😄");}],telao:["Assistir",()=>{if(A().state.build.academia){A().ui.ac={k:"tv"};A().openOver("academia");}else W().say("",["A Academia usa um destes para passar os TMs."]);}],
    tesla:["Ligar",p=>{zap.at=p.o;zap.t=clock;sfx("throw");W().emote("⚡");}],traje:["Olhar",say("Cabe direitinho. Só falta a nave.","O visor reflete o seu rosto, e umas estrelas que não estão ali.")],foguete:["Olhar",say("Contagem regressiva: três, dois, um… é só uma miniatura.","Na asa está escrito: “Próxima parada, Elysius vista de cima.”")],planetario:["Girar",say("Os planetas de latão dão mais uma volta.")],hologlobo:["Girar",say("Elysius inteiro cabe na palma da mão.")],servidor:["Olhar",say("As luzinhas piscam sem parar. Melhor não puxar nenhum fio.")],bateria:["Olhar",say("100%. Zumbe baixinho.")],quimica:["Misturar",say("Azul com amarelo: verde. Ciência!","Puf! Saiu uma fumacinha cor-de-rosa.","O frasco borbulha. Deve ser bom sinal.")],microscopio:["Olhar",say("Um grão de pólen. Parece um planeta.","Tem alguma coisa se mexendo ali…")],
    weights:["Treinar",()=>W().emote("😄")],punchbag:["Socar",()=>W().swing("mao",()=>{sfx("throw");for(let i=0;i<6;i++){const q=W().pos;W().at(q.x*T+12,q.y*T-4,{vx:(Math.random()-.5)*80,vy:-30-Math.random()*30,g:160,l:0,life:.4,c:"#fff6b8",s:2});}})],easel:["Pintar",say("Você deu uma pincelada no céu. Ficou melhor assim.")],chest:["Abrir",say("Cobertas, um baralho sem o coringa e uma meia só.")],
    fireplace:["Esquentar",()=>W().emote("😄")],fireplace3:["Esquentar",()=>W().emote("😄")],plush:["Abraçar",()=>W().emote("❤️")],sink:["Lavar as mãos",()=>W().emote("💧")],dining:["Mesa",meal],kotatsu:["Esquentar",()=>W().emote("😄")],terrarium:["Olhar",say("Um jardim inteiro dentro de um pote.")]};
  /* armário: no quarto de alguém, as roupas daquela pessoa; nos outros lugares, as suas */
  function closet(p){const me=ST()._.look(),own=isZ(p.k)?MP.ZONES[p.k.slice(2)].own:NPCR[p.k]?"":TS()?.byName?.(p.k)?.id;if(!window.hhRoupa?.open(own||me,{me,swap:look,done:()=>W().focus()}))look();}
  function look(){A().ui.pick=true;A().openOver("inicio");}
  function badges(){let n=0;try{n=(ensureTrainerData().badges||[]).filter(b=>b?.earned).length;}catch(e){}W().say("",[n?`Suas ${n} insígnias merecem uma vitrine dessas.`:"Ainda tem espaço para a primeira insígnia."]);}
  function meal(p){if(p.k!=="z-cozinha"){W().say("",["Mesa posta."]);return;}const s=A().state,q=s.meal,day=A().BRT().day;if(!q||q.day!==day){W().say("Mesa da cozinha",["Vazia. Um Banquete feito no fogão junta todo mundo aqui."],v=>{if(v==="y")A().openOver("cozinha");},[["y","Ver receitas"],["n","Agora não"]]);return;}
    if(q.ate?.[A().myKey()]){W().say("Mesa da cozinha",[`Que banquete! ${q.by} caprichou.`]);return;}A().eatMeal().then(ok=>{if(ok)W().say("",[`Você e seu time comeram o banquete de ${q.by}. Felicidade +5 para todo o time!`],()=>W().emote("😄"));});}
  function target(m,x,y){if(!C||C.m!==m)return null;const k=y*m.w+x,p=C.OCC.get(k);if(p)return p;return C.WL.get(k)||null;}
  function use(m,x,y,a){
    if(E)return true;if(a?.t==="quarto"){door(a.i);return true;}
    const p=target(m,x,y);if(!p)return false;const t=p.o.act?"creche":p.o.t,d=W().pos.face;
    if(p.o.act){if(p.o.act==="academia")A().ui.ac={k:p.o.v||""};if(p.o.act==="lab"){if(p.o.lv>labLv()){W().say("",[`Ainda está embalada. Chega com o Laboratório no nível ${p.o.lv}.`],v=>{if(v==="y")A().openOver("obras");},[["y","Ver obras"],["n","Agora não"]]);return true;}A().ui.lb={k:p.o.v};}A().openOver(p.o.act);return true;}
    if(SIT.has(t)){const F=p.F,dir=t==="stool"||t==="cushion"||t==="beanbag"?({up:"down",down:"up",left:"right",right:"left"}[d]):"down";W().rest(x,F.solid?p.y:y,dir,"sit",6);return true;}
    if(BED.has(t)){W().rest(Math.min(Math.max(x,p.x),p.x+p.F.w-1),p.y,"down","lie",30);return true;}
    const u=USE[t];if(u){u[1](p);return true;}
    if(p.F.wall){if(t==="window"){const w=ST().skyNow();W().say("",[`Lá fora: ${wxN[w]||"céu limpo"}.`]);}else if(t==="badgeframe")badges();else if(t==="wclock")USE.clock[1]();else if(t==="map")A().openOver("trabalho");else W().say("",[p.F.n+"."]);return true;}
    return false;
  }
  function hint(m,x,y,a){if(E)return "";if(a?.t==="quarto")return "Ler a placa";const p=target(m,x,y);if(!p)return "";if(p.o.act)return p.o.hint||"Creche";const t=p.o.t;return SIT.has(t)?"Sentar":BED.has(t)?"Deitar":USE[t]?.[0]||(p.F.wall?"Olhar":"");}
  function door(i){const k=roomK(i),o=data(k),my=A().myRoom()?.n,h=Number(o.hearts||0),liked=o.by?.[A().myKey()]===A().BRT().day,L=[o.motto?`“${o.motto}”`:NPCR[k]?"Quarto para visitas.":"A plaquinha não diz mais nada."];if(!NPCR[k])L[0]+=` ♥ ${h}`;
    W().say(title(k),L,v=>{if(v==="y")A().likeRoom(k);else if(v==="d"){go(k).then(()=>edit(k));}},!NPCR[k]&&k!==my&&!liked?[["y","Deixar um ♥"],["n","Tchau"]]:canEdit(k)?[["d","Decorar"],["n","Agora não"]]:undefined);}

  /* ---------- onde estou, entrar e sair ---------- */
  function here(p=W().pos){const m=W().cur;if(!m?.casa||!p)return "";return zonesOf(m.id).find(k=>{const z=zoneOf(k);return p.x>=z.x&&p.x<z.x+z.w&&p.y>=z.y-2&&p.y<z.y+z.h;})||"";}
  const isGm=()=>A()?.myKey?.()==="Mestre",canEdit=k=>!!k&&(isZ(k)&&!MP.ZONES[k.slice(2)]?.own||isGm()||(!NPCR[k]&&A()?.myRoom?.()?.n===k));
  function go(k="z-sala",opt={}){load();const z=zoneOf(k)||zoneOf("z-sala"),[x,y]=k==="z-sala"?[26,25]:[z.x+z.ins[0][0],z.y+z.ins[0][1]-(isZ(k)?0:1)];return W().enter(z.map,x,y,"up",{door:1,...opt});}

  /* ---------- modo Decorar ---------- */
  let box=null;const isM=()=>innerWidth<861;
  function edit(k=here()){
    if(E)return;if(!canEdit(k)){W().say("",[k?"Só quem mora aqui mexe na decoração.":"Entre em um cômodo para decorar."]);return;}
    const z=zoneOf(k),r=data(k);const lay=layoutOf(k),deco={...decoOf(k)};E={k,layout:lay,deco,title:r.title||"",motto:r.motto||"",undo:[],redo:[],sel:"",mon:0,cur:null,drag:null,hover:null,tab:"moveis",cat:"Camas",col:"",cam:null,first:JSON.stringify([lay,deco])};
    if(!pathOk(k,lay)){/* arrumação antiga que tampa a porta: tira só o que atrapalha */E.layout=lay.filter(o=>!FURN[o.t].solid||!z.ins.some(([x,y])=>x>=o.x&&x<o.x+FURN[o.t].w&&y>=o.y&&y<o.y+FURN[o.t].h));}
    if(!box){box=document.createElement("section");box.className="cas8";box.setAttribute("aria-label","Decorar");box.addEventListener("click",click);box.addEventListener("input",input);box.addEventListener("change",input);}
    (document.querySelector(".st8 .w8-wrap")||document.body).append(box);document.querySelector(".st8")?.classList.add("deco");W().stop();key_="";refresh();paint();W().emote("🛠️");
  }
  function leave(force){if(!E)return;if(!force&&JSON.stringify([E.layout,E.deco])!==E.first&&!confirm("Sair sem salvar a decoração?"))return;E=null;box?.remove();document.querySelector(".st8")?.classList.remove("deco");key_="";refresh();ST()?.$.hud();unstick();W().focus();}
  /* não deixa ninguém preso dentro de um móvel novo */
  function unstick(){const m=W().cur,p=W().pos;if(m?.casa&&p&&m.solid[p.y*m.w+p.x])go(here()||"z-sala",{now:1,quiet:1});}
  async function save(){
    const b=E,a=A();if(!b||b.busy)return;b.busy=1;paint();const npc=!!NPCR[b.k],z=isZ(b.k);
    const lay=b.layout.slice(0,max(b.k)).map(o=>{const q={t:o.t,x:o.x|0,y:o.y|0};if(o.mon)q.mon=Number(o.mon)||undefined;if(HEX.test(o.c||""))q.c=o.c;if(o.fx)q.fx=1;return q;}),dc={};
    for(const k of ["wall","floor"])if(b.deco[k])dc[k]=b.deco[k];for(const k of ["color","wallColor","floorColor"])if(HEX.test(b.deco[k]||""))dc[k]=b.deco[k];
    try{const ok=await a.mutate(s=>{const o=s.rooms[b.k]=s.rooms[b.k]||{};o.layout=lay;o.v=2;o.deco={...(o.deco||{}),...dc};for(const k of ["wallColor","floorColor"])if(!dc[k])delete o.deco[k];if(!z)o.motto=String(b.motto||"").slice(0,90);if(npc)o.title=String(b.title||"").slice(0,40);else if(!z&&!isGm())o.owner=a.me();o.at=Date.now();a.say(s,z?`${a.myName()} arrumou: ${title(b.k)}.`:npc?`${a.myName()} arrumou o ${title(b.k)}.`:`${a.myName()} redecorou o ${title(b.k)}.`);});
      if(ok===true){leave(true);sfx("level");W().emote("😄");try{W().tell("home",{});}catch(e){}return;}}catch(e){toast(e.message||String(e));}
    if(E){E.busy=0;paint();}
  }
  /* quadrados livres de um cômodo, dos que dá para chegar andando */
  function spots(k){const z=zoneOf(k),s=solids(k,layoutOf(k)),L=[],seen=new Set(),q=[z.ins[0]];while(q.length){const [x,y]=q.pop(),i=y*z.w+x;if(x<0||y<0||x>=z.w||y>=z.h||seen.has(i)||s[i])continue;seen.add(i);if(!z.ins.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<2))L.push([z.x+x,z.y+y]);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}return L;}
  const max=k=>k==="z-sala"?90:MAX;
  const mark=()=>{E.undo.push(JSON.stringify([E.layout,E.deco]));if(E.undo.length>60)E.undo.shift();E.redo=[];},step=(a,b)=>{if(!a.length)return;b.push(JSON.stringify([E.layout,E.deco]));[E.layout,E.deco]=JSON.parse(a.pop());E.cur=null;paint();refresh();};
  const news=()=>({t:E.sel,...(E.sel==="plush"?{mon:E.mon}:{}),...(E.col&&tintable(E.sel)?{c:E.col}:{})});
  /* onde a peça ficaria com o ponteiro nesta posição */
  function spot(F,X,Y,ox=0,oy=0){const z=zoneOf(E.k);return F.wall?{x:Math.max(0,Math.min(z.w-F.w,Math.round((X-ox)/T-z.x-F.w/2))),y:-1}:{x:Math.max(0,Math.min(z.w-F.w,Math.round((X-ox)/T-z.x-F.w/2))),y:Math.max(0,Math.min(z.h-F.h,Math.round((Y-oy)/T-z.y-F.h/2)))};}
  function ghost(){if(!E)return null;if(E.drag?.o){const {o,x,y}=E.drag;return {o,F:FURN[o.t],x,y,ok:E.drag.ok};}if(E.sel&&E.hover){const o=news(),F=FURN[E.sel],p=spot(F,...E.hover);return {o,F,...p,ok:valid(E.k,E.layout,E.sel,p.x,p.y)};}return null;}
  function under(X,Y){const z=zoneOf(E.k);let best=null,bz=-1;for(const o of E.layout){const F=FURN[o.t],p=pieceAt(E.k,z,o),s=o.t==="plush"?null:AT["h_"+o.t],h=s?s[3]:30,by=F.wall?(p.y+1)*T-14:(p.y+1)*T,x0=p.x*T,ok=X>=x0&&X<x0+F.w*T&&Y<by+(F.wall?6:0)&&Y>=by-Math.max(h-6,F.flat?0:T);if(!ok)continue;const zz=F.flat?1:F.wall?2:by+10;if(zz>bz){bz=zz;best=o;}}return best;}
  function point(n,X,Y,e,k){
    if(!E)return;
    if(n==="down"){if(e.button)return;try{e.target.setPointerCapture(e.pointerId);}catch(x){}const o=under(X,Y),z=zoneOf(E.k);E.pt={X,Y,x:e.clientX,y:e.clientY,o,k,cam:{...E.cam},mv:false};if(o&&(!E.sel||E.cur===o)){const F=FURN[o.t];E.pt.ox=X-(z.x+o.x+F.w/2)*T;E.pt.oy=F.wall?0:Y-(z.y+o.y+F.h/2)*T;}return;}
    if(n==="move"){if(e.pointerType==="mouse")E.hover=[X,Y];const p=E.pt;if(!p){if(E.sel)W().redraw();return;}if(!p.mv&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<6)return;p.mv=true;
      if(p.o&&p.ox!=null){if(!E.drag){E.sel="";E.cur=p.o;E.drag={o:p.o,x:p.o.x,y:p.o.y,ok:true};key_="";refresh();paint();}const F=FURN[p.o.t],q=spot(F,X,Y,p.ox,p.oy);if(q.x!==E.drag.x||q.y!==E.drag.y||!E.drag.t){Object.assign(E.drag,q,{t:1,ok:valid(E.k,E.layout,p.o.t,q.x,q.y,p.o)});}}
      else{E.pan={x:p.cam.x-(e.clientX-p.x)/p.k,y:p.cam.y-(e.clientY-p.y)/p.k};}W().redraw();return;}
    const p=E.pt;E.pt=null;if(!p)return;
    if(E.drag){const d=E.drag;E.drag=null;if(n==="up"&&d.ok&&(d.x!==d.o.x||d.y!==d.o.y)){mark();d.o.x=d.x;d.o.y=d.y;sfx("select");}else if(!d.ok)toast(why);key_="";refresh();paint();return;}
    if(n!=="up"||p.mv)return;
    if(E.sel){const F=FURN[E.sel],q=spot(F,X,Y);if(valid(E.k,E.layout,E.sel,q.x,q.y)){if(E.layout.length>=max(E.k)){toast(`Cabem ${max(E.k)} peças aqui.`);return;}mark();const o={...news(),...q};E.layout.push(o);sfx("select");refresh();paint();return;}if(p.o){E.sel="";E.cur=p.o;paint();W().redraw();return;}toast(why);return;}
    E.cur=p.o||null;if(p.o)E.tab="moveis";sfx("select");paint();W().redraw();
  }
  /* câmera do modo Decorar: o cômodo inteiro na parte livre da tela */
  function cam(m,vw,vh,Z){if(!E)return null;const z=zoneOf(E.k),d=Math.min(3,devicePixelRatio||1)/Z,side=isM()?0:(box?.offsetWidth||0)*d,bot=isM()?(box?.offsetHeight||0)*d:0,top=46*d,fw=vw-side,fh=vh-bot-top,rx=z.x*T,ry=(z.y-2)*T,rw=z.w*T,rh=(z.h+2)*T;
    const ax=rw<=fw?[rx+rw/2-fw/2,rx+rw/2-fw/2]:[rx-10,rx+rw-fw+10],ay=rh<=fh?[ry+rh/2-fh/2-top,ry+rh/2-fh/2-top]:[ry-10-top,ry+rh-fh+10-top],c=E.pan||(E.pan={x:W().pos.x*T-fw/2,y:W().pos.y*T-fh/2-top});c.x=Math.max(ax[0],Math.min(ax[1],c.x));c.y=Math.max(ay[0],Math.min(ay[1],c.y));return E.cam={x:c.x,y:c.y};}
  const icons=new Map();
  function icon(n,c,s=52){const k=n+"|"+c+"|"+s;if(icons.has(k))return icons.get(k);const q=spr(n,c);if(!q)return "";const o=document.createElement("canvas");o.width=o.height=s;const g=o.getContext("2d"),f=Math.min(1,s/Math.max(q.c.width,q.c.height));g.imageSmoothingEnabled=f<1;const w=Math.round(q.c.width*f),h=Math.round(q.c.height*f);g.drawImage(q.c,(s-w)>>1,(s-h)>>1,w,h);const u=o.toDataURL();icons.set(k,u);return u;}
  function tex(n,c){return icon(n,c,48);}
  const team=()=>{const o=new Map();try{for(const p of state.pokemon||[]){const id=Number(p.apiData?.pokemonId||0);if(id&&id<1300)o.set(id,p.name);}}catch(e){}return [...o].slice(0,60);};
  function paint(){
    if(!E||!box)return;const B=E,c=colorOf(B.k),b=(a,v,t,cls="",ex="")=>`<button type="button" class="${cls}" data-cs="${a}" data-v="${esc(v)}" ${ex}>${t}</button>`,sc=box.querySelector(".cas8-body")?.scrollTop||0,sx=box.querySelector(".cas8-items")?.scrollLeft||0,cx=box.querySelector(".cas8-cats")?.scrollLeft||0;
    const sw=(a,cur,none)=>`<div class="cas8-pal" role="group" aria-label="Cor">${none?b(a,"",none,`auto${cur?"":" on"}`):""}${PAL.map(q=>b(a,q,"",cur===q?"on":"",`style="background:${q}" aria-label="Cor ${q}"`)).join("")}<label title="Outra cor"><input type="color" data-ci="${a}" value="${HEX.test(cur||"")?cur:c}"></label></div>`;
    let h="";
    if(B.tab==="moveis"){
      if(B.cur){const F=FURN[B.cur.t];h+=`<div class="cas8-cur"><img src="${B.cur.t==="plush"?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${Number(B.cur.mon)||0}.png`:icon("h_"+B.cur.t,B.cur.c||F.col||c)}" alt=""><b>${esc(F.n)}</b><span>${F.flat&&F.w===F.h?"":b("flip","","⇋ Espelhar")}${b("dup","","⧉ Copiar")}${b("del","","✕ Tirar","red")}</span></div>${tintable(B.cur.t)?sw("pcolor",B.cur.c||"","Original"):""}`;}
      h+=`<div class="cas8-cats">${[...Object.keys(CAT),"Pelúcias"].map(k=>b("cat",k,k,B.cat===k?"on":"")).join("")}</div><div class="cas8-items">${B.cat==="Pelúcias"?team().map(([id,n])=>b("doll",id,`<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png" alt="" loading="lazy"><small>${esc(n)}</small>`,B.sel==="plush"&&B.mon===id?"on":"")).join("")||"<p>Seus Pokémon viram pelúcia aqui.</p>":CAT[B.cat].map(k=>b("pick",k,`<img src="${icon("h_"+k,B.col||FURN[k].col||c)}" alt=""><small>${FURN[k].n}</small>`,B.sel===k?"on":"")).join("")}</div>`;
      if(!B.cur&&B.sel&&tintable(B.sel))h+=sw("ncolor",B.col,"Original");
    }else if(B.tab==="estilo"){const d=B.deco,w=d.wall||"listras",f=d.floor||"madeira",T_=(L,p,cur,a,col)=>`<div class="cas8-tex">${L.map(([k,n])=>b(a,k,`<img src="${tex(p+k,(p==="hw_"?TINTW:TINTF).has(k)?col:"x")}" alt=""><small>${n}</small>`,cur===k?"on":"")).join("")}</div>`;
      h+=`<h5>Temas</h5><div class="cas8-cats wrap">${THEMES.map(([n,q],i)=>b("theme",i,`<i style="background:${q.wallColor||q.color}"></i>${n}`)).join("")}</div><h5>Cor do cômodo</h5>${sw("dcolor",c)}<h5>Parede</h5>${T_(WALLS,"hw_",w,"wall",d.wallColor||c)}${TINTW.has(w)?sw("wcolor",d.wallColor||"","Do cômodo"):""}<h5>Piso</h5>${T_(FLOORS,"hf_",f,"floor",d.floorColor||c)}${TINTF.has(f)?sw("fcolor",d.floorColor||"","Do cômodo"):""}`;}
    else h+=`${NPCR[B.k]?`<label>Nome do quarto<input data-ct="title" maxlength="40" value="${esc(B.title)}" placeholder="${esc(NPCR[B.k][0])}"></label>`:""}<label>Frase na porta<input data-ct="motto" maxlength="90" value="${esc(B.motto)}" placeholder="Bate antes de entrar!"></label>`;
    box.innerHTML=`<header><b>${esc(title(B.k))}</b><small>${B.layout.length}/${max(B.k)}</small><span>${b("undo","","↶","ic",`aria-label="Desfazer" title="Desfazer" ${B.undo.length?"":"disabled"}`)}${b("redo","","↷","ic",`aria-label="Refazer" title="Refazer" ${B.redo.length?"":"disabled"}`)}${b("clear","","Esvaziar")}${b("reset","","Padrão")}</span></header>
      <nav>${b("tab","moveis","Móveis",B.tab==="moveis"?"on":"")}${b("tab","estilo","Parede e piso",B.tab==="estilo"?"on":"")}${isZ(B.k)?"":b("tab","porta","Porta",B.tab==="porta"?"on":"")}</nav><div class="cas8-body">${h}</div>
      <footer>${b("cancel","","Sair")}${b("save","",B.busy?"Salvando…":"Salvar","gold",B.busy?"disabled":"")}</footer>`;
    const q=box.querySelector(".cas8-body");if(q)q.scrollTop=sc;const i=box.querySelector(".cas8-items");if(i)i.scrollLeft=sx;const j=box.querySelector(".cas8-cats");if(j)j.scrollLeft=cx;
  }
  const flip=()=>{if(!E.cur)return;mark();if(E.cur.fx)delete E.cur.fx;else E.cur.fx=1;},del=()=>{if(!E.cur)return;mark();E.layout=E.layout.filter(o=>o!==E.cur);E.cur=null;};
  function dup(){const o=E.cur;if(!o)return;const z=zoneOf(E.k),F=FURN[o.t];if(E.layout.length>=max(E.k))return;for(let r=1;r<12;r++)for(const [a,b] of [[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,r],[r,-r],[-r,-r]]){const x=o.x+a*(F.wall||r===1?F.w:1),y=F.wall?-1:o.y+b*(r===1?F.h:1);if(x>=0&&x+F.w<=z.w&&valid(E.k,E.layout,o.t,x,y)){mark();const n={...o,x,y};E.layout.push(n);E.cur=n;return;}}toast("Não sobrou espaço para outra.");}
  function click(e){const q=e.target.closest("[data-cs]");if(!q||q.disabled||!E)return;const a=q.dataset.cs,v=q.dataset.v,d=E.deco;
    if(a==="cancel")return leave();if(a==="save")return void save();if(a==="undo")return step(E.undo,E.redo);if(a==="redo")return step(E.redo,E.undo);
    if(a==="tab")E.tab=v;else if(a==="cat"){E.cat=v;E.sel="";}else if(a==="pick"){E.sel=E.sel===v?"":v;E.cur=null;}else if(a==="doll"){E.sel="plush";E.mon=Number(v);E.cur=null;}else if(a==="ncolor")E.col=v;
    else if(a==="flip")flip();else if(a==="del")del();else if(a==="dup")dup();else if(a==="pcolor"){mark();if(v)E.cur.c=v;else delete E.cur.c;}
    else if(a==="clear"){mark();E.layout=[];E.cur=null;}else if(a==="reset"){mark();E.layout=defLayout(E.k);E.cur=null;if(isZ(E.k))E.deco={...ZDEF[E.k.slice(2)].deco};}
    else{mark();if(a==="theme"){const t=THEMES[v][1];for(const k of ["wallColor","floorColor"])delete d[k];Object.assign(d,t);}else if(a==="wall"||a==="floor")d[a]=v;else{const k={dcolor:"color",wcolor:"wallColor",fcolor:"floorColor"}[a];if(v)d[k]=v;else delete d[k];}}
    sfx("select");paint();refresh();W().redraw();}
  function input(e){const q=e.target;if(!E)return;if(q.dataset.ct){E[q.dataset.ct]=q.value;return;}const a=q.dataset.ci;if(!a)return;const v=q.value;if(!input.m){input.m=1;if(a!=="ncolor")mark();}
    if(a==="ncolor")E.col=v;else if(a==="pcolor"){if(E.cur)E.cur.c=v;}else E.deco[{dcolor:"color",wcolor:"wallColor",fcolor:"floorColor"}[a]]=v;refresh();if(e.type==="change"){input.m=0;paint();}}
  window.addEventListener("keydown",e=>{if(!E||document.body.classList.contains("ch7-open"))return;const inp=/^(INPUT|TEXTAREA)$/.test(e.target?.tagName||"")&&e.target.type!=="color";if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(E.sel||E.cur){E.sel="";E.cur=null;paint();W().redraw();}else leave();return;}if(inp)return;
    if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();e.stopPropagation();/y/i.test(e.key)||e.shiftKey?step(E.redo,E.undo):step(E.undo,E.redo);return;}
    const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!E.cur||!(mv||/^(Delete|Backspace|f|F|c|C)$/.test(e.key))||e.ctrlKey||e.metaKey)return;e.preventDefault();e.stopPropagation();
    if(mv){const o=E.cur,F=FURN[o.t],x=o.x+mv[0],y=F.wall?-1:o.y+mv[1];if(valid(E.k,E.layout,o.t,x,y,o)){mark();o.x=x;o.y=y;}}else if(/^f$/i.test(e.key))flip();else if(/^c$/i.test(e.key))dup();else del();paint();refresh();W().redraw();},true);

  /* ---------- foto do quarto para o menu ---------- */
  const shots=new Map();
  function roomShot(k,z=1){if(!A()?.state)return "";load();if(!ready)return "";const zn=zoneOf(k);if(!zn)return "";const key=JSON.stringify([data(k),night(),[...dolls.values()].filter(q=>q.c).length]),old=shots.get(k+z);if(old?.key===key)return old.u;
    const m=window.hhWorldDefs[zn.map]._m||(window.hhWorldDefs[zn.map]._m=window.hhWorldDefs[zn.map]()),sv=E;E=null;let u="";try{const w=zn.w*T+12,h=(zn.h+2)*T+12,X=zn.x*T-6,Y=(zn.y-2)*T-6,L=[...fixOf(k),...layoutOf(k)].map(o=>pieceAt(k,zn,o)),c=document.createElement("canvas"),g=c.getContext("2d");c.width=w*z;c.height=h*z;g.imageSmoothingEnabled=false;g.scale(z,z);
      const d=decoOf(k),cl=colorOf(k),[fn,fc]=floorTex({...d,color:cl}),[wn,wc]=wallTex(d,cl);g.fillStyle="#5c3a28";g.fillRect(0,0,w,h);g.fillStyle="#8c5c3c";g.fillRect(1,1,w-2,h-2);g.translate(-X,-Y);fillTex(g,fn,fc,zn.x*T,zn.y*T,zn.w*T,zn.h*T,zn.x*T,zn.y*T);fillTex(g,wn,wc,zn.x*T,(zn.y-2)*T,zn.w*T,2*T,zn.x*T,(zn.y-2)*T);g.fillStyle="rgba(24,12,28,.24)";g.fillRect(zn.x*T,zn.y*T,zn.w*T,5);
      for(const p of L.sort((a,b)=>(b.F.flat?1:0)-(a.F.flat?1:0)||(b.F.wall?1:0)-(a.F.wall?1:0)||a.y-b.y))blit(g,p,0,0,night());u=c.toDataURL();}catch(e){u="";}finally{E=sv;}
    shots.set(k+z,{key,u});return u;}

  window.hhCasa={go,edit,leave,refresh,draw:DRAW,use,hint,here,title,canEdit,spots,roomShot,point,cam,tap:()=>!!E,get editing(){return !!E;},
    pick(m,x,y){for(const j of [0,1,2]){const p=C?.OCC.get((y+j)*m.w+x);if(p&&(j===0||(AT["h_"+p.o.t]?.[3]||0)>24+j*20))return [x,y+j];}const w=C?.WL.get(y*m.w+x)||C?.WL.get((y+1)*m.w+x);if(w)return [x,w.y];return m.acts.has((y+1)*m.w+x)?[x,y+1]:null;},
    _:{FURN,CAT,ZDEF,valid,pathOk,layoutOf,defLayout,zoneOf,zonesOf,fixOf,THEMES,get E(){return E;},get C(){return C;}}};
  window.hhChaletGame={roomShot,notify(){refresh();},open(){},close(){},get open_(){return false;}};
})();
