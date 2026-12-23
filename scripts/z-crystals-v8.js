/* ============================================================
   V8 — Cristais Z
   Os 18 cristais de tipo e os exclusivos de espécie. Cada Pokémon tem um
   encaixe Z só para o cristal (gimmicks.zMove.crystal): ele não ocupa o
   item segurado, então dá para ter Mega Stone, Tera e Z ao mesmo tempo.
   Um cristal antigo que esteja no item segurado continua valendo.
   Os ícones são os da área de gimmicks (assets/items/z).
   API: hhZ.info · crystalOf · fits · set · sync · ok · title · icon · ALL
   ============================================================ */
(function(){
  "use strict";
  const low=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"").toLowerCase().trim();
  // tipo → [cristal, nome do Z-Move]
  const TYPE={Normal:["Normalium Z","Breakneck Blitz"],Fire:["Firium Z","Inferno Overdrive"],Water:["Waterium Z","Hydro Vortex"],Electric:["Electrium Z","Gigavolt Havoc"],Grass:["Grassium Z","Bloom Doom"],Ice:["Icium Z","Subzero Slammer"],
    Fighting:["Fightinium Z","All-Out Pummeling"],Poison:["Poisonium Z","Acid Downpour"],Ground:["Groundium Z","Tectonic Rage"],Flying:["Flyinium Z","Supersonic Skystrike"],Psychic:["Psychium Z","Shattered Psyche"],Bug:["Buginium Z","Savage Spin-Out"],
    Rock:["Rockium Z","Continental Crush"],Ghost:["Ghostium Z","Never-Ending Nightmare"],Dragon:["Dragonium Z","Devastating Drake"],Dark:["Darkinium Z","Black Hole Eclipse"],Steel:["Steelium Z","Corkscrew Crash"],Fairy:["Fairium Z","Twinkle Tackle"]};
  // exclusivos: [cristal, tipo, espécies, golpe, Z-Move]
  const ONLY=[["Pikanium Z","Electric",["pikachu"],"Volt Tackle","Catastropika"],["Decidium Z","Ghost",["decidueye"],"Spirit Shackle","Sinister Arrow Raid"],["Incinium Z","Dark",["incineroar"],"Darkest Lariat","Malicious Moonsault"],
    ["Primarium Z","Water",["primarina"],"Sparkling Aria","Oceanic Operetta"],["Tapunium Z","Fairy",["tapu"],"Nature’s Madness","Guardian of Alola"],["Marshadium Z","Ghost",["marshadow"],"Spectral Thief","Soul-Stealing 7-Star Strike"],
    ["Aloraichium Z","Electric",["raichu"],"Thunderbolt","Stoked Sparksurfer"],["Snorlium Z","Normal",["snorlax"],"Giga Impact","Pulverizing Pancake"],["Eevium Z","Normal",["eevee"],"Last Resort","Extreme Evoboost"],
    ["Mewnium Z","Psychic",["mew"],"Psychic","Genesis Supernova"],["Pikashunium Z","Electric",["pikachu"],"Thunderbolt","10,000,000 Volt Thunderbolt"]];
  const slug=n=>low(n).replace(/\s+/g,"-")+"--held",icon=t=>`assets/items/z/${low(t)}.png?v=1`;
  const ALL=[...Object.entries(TYPE).map(([type,[name,z]])=>({name,type,z,api:slug(name),species:null,move:""})),...ONLY.map(([name,type,species,move,z])=>({name,type,species,move,z,api:slug(name)}))];
  const BY=new Map();ALL.forEach(c=>{BY.set(low(c.name),c);BY.set(c.api,c);BY.set(c.api.replace("--held","--bag"),c);BY.set(c.api.replace("--held",""),c);});
  const info=x=>x?BY.get(low(typeof x==="string"?x:(x.apiName||x.slug||"")))||BY.get(low(typeof x==="string"?x:x.name))||null:null;
  const nt=t=>{try{return normalizeTypeName(t);}catch(e){return t;}};
  try{const orig=window.pokeApiItemSpriteUrl;if(typeof orig==="function")window.pokeApiItemSpriteUrl=function(x){const c=info(typeof x==="string"?x:x);return c?icon(c.type):orig.apply(this,arguments);};}catch(e){}

  function fits(p,c){
    if(!c?.species)return true;
    const words=[p?.apiData?.speciesName,p?.apiData?.pokemonName,p?.name].map(low).join(" ").split(/[^a-z0-9]+/);
    return c.species.some(s=>words.includes(s));
  }
  function crystalOf(p){const c=info(p?.gimmicks?.zMove?.crystal)||info(p?.heldItem);return c&&fits(p,c)?c:null;}
  /* deixa os campos antigos (prepared/type) de acordo com o cristal */
  function sync(p){
    const z=p?.gimmicks?.zMove;if(!z)return null;
    // quem já usava Z-Stone antes dos cristais virarem item ganha o cristal do tipo que tinha
    if(!z.v8){if(z.prepared&&!z.crystal&&!info(p.heldItem)&&TYPE[nt(z.type)])z.crystal=TYPE[nt(z.type)][0];z.v8=1;}
    const c=crystalOf(p);z.prepared=!!c;z.type=c?c.type:"";if(c?.move)z.only=c.move;else delete z.only;return c;
  }
  function set(p,c){const z=(p.gimmicks=p.gimmicks||{}).zMove=p.gimmicks.zMove||{prepared:false,type:"",used:false};z.v8=1;if(c)z.crystal=c.name;else delete z.crystal;sync(p);}
  /* este golpe vira Z com o cristal que o Pokémon tem? */
  function ok(p,m,c=crystalOf(p)){return !!(c&&m&&!/status/i.test(m.category||"")&&nt(m.type)===c.type&&(!c.move||low(m.name)===low(c.move)));}
  const title=(c,type)=>c?.z||TYPE[nt(type)]?.[1]||"Z-Move";
  window.hhZ={ALL,TYPE,info,crystalOf,fits,set,sync,ok,title,icon};
  const r0=window.renderGimmickUI;
  if(typeof r0==="function")window.renderGimmickUI=function(){try{ensureGimmicks();sync(current);}catch(e){}return r0.apply(this,arguments);};
})();
