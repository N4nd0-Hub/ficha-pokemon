/* Taxa de cada Poké Ball. Uma regra só para a aba Batalha e a Aventura.
   calc(slug,ctx) → {bonus,auto,ativa,max,alterna,arremesso,text,label}
   ctx: nome, types, level, myLevel, turn, agua, pesca, escuro, safari, repetida, vel, peso, status, parado, meu */
(function(root){
  "use strict";
  const LUA=/^(nidoran|nidorin|nidoqueen|nidoking|cleffa|clefairy|clefable|igglybuff|jigglypuff|wigglytuff|skitty|delcatty|munna|musharna)/;
  const ULTRA=/^(nihilego|buzzwole|pheromosa|xurkitree|celesteela|kartana|guzzlord|poipole|naganadel|stakataka|blacephalon)/;
  const slug=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/♀/g,"-f").replace(/♂/g,"-m").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const tem=(c,...L)=>(c.types||[]).some(t=>L.includes(t));
  const escuro=c=>!!c.escuro,agua=c=>!!(c.agua||c.pesca),voa=c=>tem(c,"Flying");
  // quando: vale ou não vale (na aba Batalha dá para marcar à mão). conta: valor em degraus.
  const R={
    "poke-ball":{label:"Poké Ball",base:0,text:"+0 NAC."},
    "great-ball":{label:"Great Ball",base:15,text:"+15 NAC."},
    "ultra-ball":{label:"Ultra Ball",base:30,text:"+30 NAC."},
    "master-ball":{label:"Master Ball",auto:true,text:"Captura certa se o arremesso acertar."},
    "premier-ball":{label:"Premier Ball",base:0,text:"+0 NAC."},
    "cherish-ball":{label:"Cherish Ball",base:0,text:"+0 NAC."},
    "luxury-ball":{label:"Luxury Ball",base:10,text:"+10 NAC, e ele chega com mais Felicidade."},
    "heal-ball":{label:"Heal Ball",base:0,text:"+0 NAC, e ele chega curado."},
    "friend-ball":{label:"Friend Ball",base:0,text:"+0 NAC, e ele chega com 200 de Felicidade."},
    "park-ball":{label:"Park Ball",base:15,text:"+15 NAC."},
    "net-ball":{label:"Net Ball",max:20,quando:c=>tem(c,"Water","Bug"),text:"+20 NAC contra Water ou Bug."},
    "dive-ball":{label:"Dive Ball",max:20,quando:agua,text:"+20 NAC na água, no mergulho ou na pesca."},
    "dusk-ball":{label:"Dusk Ball",max:30,quando:escuro,text:"+30 NAC à noite ou em cavernas."},
    "quick-ball":{label:"Quick Ball",turno:true,conta:c=>(c.turn||1)<=1?30:0,text:"+30 NAC só na 1ª rodada."},
    "timer-ball":{label:"Timer Ball",turno:true,conta:c=>Math.min(30,(c.turn||1)*5),text:"+5 NAC por rodada, até +30."},
    "nest-ball":{label:"Nest Ball",conta:c=>c.level<c.myLevel?20:0,text:"+20 NAC se ele tem nível menor que o seu."},
    "repeat-ball":{label:"Repeat Ball",max:25,quando:c=>!!c.repetida,text:"+25 NAC se você já capturou essa espécie."},
    "safari-ball":{label:"Safari Ball",max:20,quando:c=>!!c.safari,text:"+20 NAC em área Safari ou sem batalhar com ele antes."},
    "sport-ball":{label:"Sport Ball",max:20,quando:c=>tem(c,"Bug"),text:"+20 NAC contra Bug."},
    "fast-ball":{label:"Fast Ball",max:30,quando:c=>Number(c.vel||0)>=100,text:"+30 NAC se a Speed base dele é 100 ou mais."},
    "level-ball":{label:"Level Ball",conta:c=>{const r=Number(c.myLevel||1)/Math.max(1,Number(c.level||1));return r>=4?30:r>=2?20:r>1?10:0;},text:"+10 NAC se o seu nível é maior, +20 com o dobro, +30 com 4 vezes."},
    "lure-ball":{label:"Lure Ball",max:30,quando:c=>!!c.pesca,text:"+30 NAC em Pokémon pescado."},
    "heavy-ball":{label:"Heavy Ball",conta:c=>{const p=Number(c.peso||0);return !p?0:p>=300?30:p>=200?20:p>=100?0:-10;},text:"+20 NAC com 200 kg, +30 com 300 kg, −10 abaixo de 100 kg."},
    "love-ball":{label:"Love Ball",max:40,quando:c=>!!c.meu&&slug(c.meu)===slug(c.nome),text:"+40 NAC se ele é da mesma espécie do seu Pokémon."},
    "moon-ball":{label:"Moon Ball",max:30,quando:c=>LUA.test(slug(c.nome)),text:"+30 NAC em famílias que evoluem com Moon Stone."},
    "dream-ball":{label:"Dream Ball",max:30,quando:c=>c.status==="slp",text:"+30 NAC se ele está em Sleep."},
    "beast-ball":{label:"Beast Ball",max:40,min:-20,quando:c=>ULTRA.test(slug(c.nome)),text:"+40 NAC contra Ultra Beasts, −20 nos outros."},
    "lapoke-ball":{label:"Poké Ball",base:0,text:"+0 NAC."},
    "lagreat-ball":{label:"Great Ball",base:15,text:"+15 NAC."},
    "laultra-ball":{label:"Ultra Ball",base:30,text:"+30 NAC."},
    "laheavy-ball":{label:"Heavy Ball",max:20,quando:c=>!!c.parado,text:"+20 NAC se ele está parado (Sleep ou Freeze)."},
    "laleaden-ball":{label:"Leaden Ball",base:35,arremesso:-10,text:"+35 NAC, −10 no arremesso."},
    "lagigaton-ball":{label:"Gigaton Ball",base:40,arremesso:-20,text:"+40 NAC, −20 no arremesso."},
    "lafeather-ball":{label:"Feather Ball",base:0,arremesso:15,text:"+0 NAC, +15 no arremesso."},
    "lawing-ball":{label:"Wing Ball",max:15,quando:voa,arremesso:15,text:"+15 NAC contra Flying, +15 no arremesso."},
    "lajet-ball":{label:"Jet Ball",max:30,quando:voa,arremesso:15,text:"+30 NAC contra Flying, +15 no arremesso."},
    "laorigin-ball":{label:"Origin Ball",auto:true,text:"Captura certa se o arremesso acertar."}
  };
  function calc(s,ctx,forca){
    const r=R[s],c=ctx||{};
    if(!r)return {bonus:0,auto:false,ativa:false,alterna:false,arremesso:0,text:"+0 NAC."};
    const o={auto:!!r.auto,alterna:!!r.quando,max:Number(r.max||0),turno:!!r.turno,arremesso:Number(r.arremesso||0),text:r.text,label:r.label,ativa:false};
    if(r.auto)return {...o,bonus:0,ativa:true};
    if(r.quando){o.ativa=forca==null?!!r.quando(c):!!forca;return {...o,bonus:o.ativa?r.max:Number(r.min||0)};}
    const b=r.conta?r.conta(c):Number(r.base||0);return {...o,bonus:b,ativa:b>0};
  }
  const feliz=s=>s==="friend-ball"?200:s==="luxury-ball"?120:0;
  const api={R,calc,slug,feliz};
  if(typeof module==="object"&&module.exports)module.exports=api;
  root.hhBolas=api;if(!root.document)return;

  /* ---------- no navegador ---------- */
  try{Object.assign(CAPTURE_BALL_RULES,R);}catch(e){}
  for(const M of [typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG:null,typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"?BAG_CONSUMABLE_BY_SLUG:null])if(M)for(const s in R){const i=M.get(s);if(i)i.description=`Na captura: ${R[s].text}`;}
  /* dados da espécie: Pokédex GM primeiro, depois a PokéAPI */
  const memo=new Map();
  api.dados=(nome,gmId)=>{
    const k=slug(nome),id=gmId||k;if(!id)return Promise.resolve(null);
    if(!memo.has(id))memo.set(id,(async()=>{
      let gm=null;try{gm=gmId&&root.HH_GM_CATALOG_BRIDGE?.find(gmId)||root.HH_GM_CATALOG_BRIDGE?.getCatalog().find(x=>!x.megaOnly&&slug(x.name)===k);}catch(e){}
      if(gm)return {nome:gm.name,types:[...(gm.types||[gm.type1,gm.type2])].filter(Boolean),vel:Number(gm.baseStats?.spe??gm.baseStats?.speed??0),peso:parseFloat(String(gm.weight??"").replace(",","."))||0};
      try{const r=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(k)}`);if(!r.ok)throw 0;const p=await r.json();
        return {nome:p.name,types:p.types.map(t=>t.type.name[0].toUpperCase()+t.type.name.slice(1)),vel:p.stats.find(s=>s.stat.name==="speed")?.base_stat||0,peso:p.weight/10};
      }catch(e){memo.delete(id);return root.hhPesos?.[k]?{nome:k,peso:root.hhPesos[k]}:null;}
    })());
    return memo.get(id);
  };
  api.noite=()=>{const h=new Date().getHours();return h>=19||h<6;};
})(typeof window!=="undefined"?window:globalThis);
