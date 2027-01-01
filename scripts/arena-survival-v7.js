/* ============================================================
   V7 — Arena: Desafio Sem Fim (gerador de oponentes e IA)
   Cada onda traz Pokémon aleatórios da PokéAPI. Os atributos seguem a
   regra da ficha (Base Stats + 6 pontos por nível) e os pontos são
   distribuídos por um "estilo" sorteado: Tanque aguenta mais, Atacante
   e Especialista batem mais, Veloz age primeiro… A cada onda o nível,
   os pontos extras e o Base Stat máximo permitido sobem; a cada 5 ondas
   vem uma Elite e a cada 10 um Chefe com dois Pokémon.
   Golpes vêm da PokéAPI e ganham uma descrição em português montada a
   partir dos dados oficiais (estágios, status, Flinch, dreno, recuo…),
   que o leitor de regras da arena entende.

   Desafios das cidades: cada cidade tem uma área com um tipo só.
   Altamuralha (Pedra) → Abismo Rochoso, do Lv 15 ao 30: cada andar é
   mais fundo, mais forte e com mais Elites; no andar 16 está o Guardião
   (com Terastalização Pedra). Depois dele o abismo continua sem fundo.
   ============================================================ */
(function(root){
  "use strict";
  const API="https://pokeapi.co/api/v2/";
  const MAX_ID=1025;
  const cache=new Map();
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const cap=s=>String(s||"").split("-").map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
  /* sem limite de tempo, uma resposta que nunca chega deixava o andar carregando para sempre */
  const WAIT=8000;
  async function pull(url){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),WAIT);
    try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error("PokéAPI "+r.status);return await r.json();}finally{clearTimeout(t);}
  }
  async function get(path){
    const url=path.startsWith("http")?path:API+path;
    if(cache.has(url))return cache.get(url);
    const p=pull(url).catch(()=>pull(url));
    cache.set(url,p);
    try{return await p;}catch(e){cache.delete(url);throw e;}
  }

  const STAT_KEY={hp:"hp",attack:"atk",defense:"def","special-attack":"spa","special-defense":"spd",speed:"spe"};
  const STAT_PT={atk:"Attack",def:"Defense",spa:"Sp. Atk",spd:"Sp. Def",spe:"Speed",accuracy:"Precisão",evasion:"Evasão"};
  const BUILDS={
    tank:{label:"Tanque",w:{hp:4,atk:1,def:3,spa:1,spd:3,spe:.5}},
    attacker:{label:"Atacante",w:{hp:1.5,atk:4,def:1,spa:.3,spd:1,spe:2.5}},
    special:{label:"Especialista",w:{hp:1.5,atk:.3,def:1,spa:4,spd:1,spe:2.5}},
    speedy:{label:"Veloz",w:{hp:1,atk:2.5,def:.6,spa:2.5,spd:.6,spe:4}},
    bruiser:{label:"Brutamontes",w:{hp:3,atk:3.5,def:2,spa:.5,spd:1.5,spe:.5}},
    balanced:{label:"Equilibrado",w:{hp:2,atk:2,def:2,spa:2,spd:2,spe:2}}
  };

  /* Dificuldade da onda */
  function waveInfo(n,refLevel){
    const ref=Math.max(1,Math.min(100,refLevel||10));
    const boss=n%10===0,elite=!boss&&n%5===0;
    const level=Math.max(2,Math.min(100,Math.round(ref*.7+n*1.6+(elite?3:0)+(boss?5:0))));
    const bstCap=boss?999:Math.min(720,300+n*22+(elite?60:0));
    const bonus=Math.round((n-1)*3*(boss?1.5:elite?1.25:1));
    return {n,level,bstCap,bonus,boss,elite,count:boss?2:1};
  }

  /* ---------- Desafios das cidades ---------- */
  const REGIONS={
    altamuralha:{id:"altamuralha",city:"Altamuralha",area:"Abismo Rochoso",type:"Rock",typePt:"Pedra",minLv:15,maxLv:30,floors:16,scene:"cave",
      icon:"abyss",boss:"Guardião do Abismo",trainer:"Montanhista",
      zones:[[1,"Fenda da Muralha"],[5,"Galerias de Quartzo"],[9,"Veios de Âmbar"],[13,"Câmaras Profundas"],[16,"Coração do Abismo"],[17,"Abismo sem Fundo"]]}
  };
  function zoneOf(region,n){let z=region.zones[0][1];for(const [f,name] of region.zones)if(n>=f)z=name;return z;}
  /* Andar n: Lv sobe 1 por andar (15 → 30); Elite a cada 4; Guardião no 16;
     depois do 16, Lv 30 e um Guardião a cada 5 andares. */
  function regionInfo(regionId,n){
    const R0=REGIONS[regionId]||REGIONS.altamuralha;
    const past=n>R0.floors;
    const boss=n===R0.floors||(past&&(n-R0.floors)%5===0);
    const elite=!boss&&(n%4===0||(past&&n%2===0));
    const level=Math.min(R0.maxLv,R0.minLv+n-1);
    const bstCap=boss?999:Math.min(600,330+n*15+(elite?40:0)+(past?(n-R0.floors)*10:0));
    const bonus=Math.round((n-1)*2.5*(boss?1.6:elite?1.3:1))+(past?(n-R0.floors)*4:0);
    const count=boss?2:(elite&&n>=8)||(past&&n%3===0)?2:1;
    return {n,level,bstCap,bonus,boss,elite,count,region:R0.id,depth:n*40,zone:zoneOf(R0,n),ppg:boss?3:elite?2:1,
      label:boss?R0.boss:elite?R0.trainer:"Selvagem"};
  }
  const typePools=new Map();
  async function typePool(type){
    const k=type.toLowerCase();
    if(typePools.has(k))return typePools.get(k);
    const t=await get("type/"+k);
    const list=(t.pokemon||[]).map(x=>{const id=Number(String(x.pokemon.url).match(/\/(\d+)\/?$/)?.[1]||0);return {id,name:x.pokemon.name};})
      .filter(x=>x.id&&x.id<=MAX_ID&&!/-(mega|gmax|totem|primal|eternamax|starter)/.test(x.name));
    // formas alternativas que aparecem soltas (Vulpix Alola, Zorua Hisui…)
    for(const f of root.hhFormas?.LISTA||[])if(f.solto&&f.tipos.some(q=>q.toLowerCase()===k))list.push({id:f.id,name:f.api,dex:f.dex});
    typePools.set(k,list);return list;
  }

  /* Distribui os pontos pelo estilo, até +3 por nível no mesmo atributo (regra 18) */
  function distribute(base,level,bonus,build){
    const stats={...base};
    const total=Math.max(0,(level-1)*6)+bonus;
    const w=BUILDS[build].w;
    const keys=Object.keys(w);
    const capPer=Math.max(3,Math.ceil((level-1)*3+bonus*.6));
    const added={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
    const totW=keys.reduce((a,k)=>a+w[k],0);
    for(let i=0;i<total;i++){
      let r=Math.random()*totW,k=keys[0];
      for(const kk of keys){r-=w[kk];if(r<=0){k=kk;break;}}
      if(added[k]>=capPer){k=keys.find(x=>added[x]<capPer)||k;}
      added[k]++;stats[k]++;
    }
    return {stats,added};
  }

  /* Descrição em português a partir dos dados oficiais do golpe */
  function describe(mv){
    const meta=mv.meta||{};const parts=[];
    const who=/user/.test(mv.target?.name||"")&&!/opponent|selected-pokemon|all-other/.test(mv.target?.name||"")?"do usuário":"do alvo";
    if(mv.priority)parts.push(`Prioridade ${mv.priority>0?"+":""}${mv.priority}.`);
    const sc=(mv.stat_changes||[]);
    if(sc.length){
      const chance=meta.stat_chance&&meta.stat_chance<100?`${meta.stat_chance}% de chance de `:"";
      const groups={};
      sc.forEach(c=>{const k=c.change>0?"up":"down";(groups[k+"|"+Math.abs(c.change)]=groups[k+"|"+Math.abs(c.change)]||[]).push(STAT_PT[STAT_KEY[c.stat.name]||c.stat.name]||c.stat.name);});
      for(const [g,stats] of Object.entries(groups)){
        const [dir,n]=g.split("|");
        const list=stats.length>1?stats.slice(0,-1).join(", ")+" e "+stats[stats.length-1]:stats[0];
        const selfTarget=mv.damage_class?.name!=="status"&&dir==="down"&&/^(close-combat|superpower|overheat|draco-meteor|leaf-storm|psycho-boost|fleur-cannon|hammer-arm|v-create|make-it-rain|armor-cannon|headlong-rush|ice-hammer|spin-out|clanging-scales|dragon-ascent)$/.test(mv.name);
        const tgt=selfTarget?"do usuário":who;
        parts.push(`${chance?chance+(dir==="up"?"aumentar":"reduzir"):(dir==="up"?"Aumenta":"Reduz")} ${stats.length>1?"":"a "}${list} ${tgt} em ${n} estágio${n>1?"s":""}.`);
      }
    }
    const ail=meta.ailment?.name;
    const AIL={paralysis:"Paralisar o alvo (Paralysis)",sleep:"fazer o alvo dormir (Sleep)",freeze:"Congelar o alvo (Freeze)",burn:"Queimar o alvo (Burn)",poison:"causar Poison",confusion:"deixar o alvo Confuso"};
    if(ail&&AIL[ail]){
      const c=meta.ailment_chance||0;
      if(mv.name==="toxic")parts.push("Deixa o alvo com Toxic.");
      else parts.push(c&&c<100?`${c}% de chance de ${AIL[ail]}.`:`${AIL[ail].charAt(0).toUpperCase()+AIL[ail].slice(1)}.`);
    }
    if(meta.flinch_chance)parts.push(`${meta.flinch_chance}% de chance de fazer o alvo hesitar (Flinch).`);
    if(meta.drain>0)parts.push(`O usuário recupera ${meta.drain}% do dano causado.`);
    if(meta.drain<0)parts.push(`O usuário sofre ${-meta.drain}% do dano causado de recuo.`);
    if(meta.healing>0&&mv.damage_class?.name==="status")parts.push(`Recupera ${meta.healing}% do HP.`);
    if(meta.crit_rate>0)parts.push(`Taxa de crítico aumentada (+${meta.crit_rate} estágio).`);
    if(meta.min_hits&&meta.max_hits){parts.push(meta.min_hits===meta.max_hits?`Acerta ${meta.min_hits} vezes.`:`Acerta de ${meta.min_hits} a ${meta.max_hits} vezes.`);}
    if(!parts.length){const en=(mv.effect_entries||[]).find(e=>e.language?.name==="en");if(en)parts.push(String(en.short_effect||"").replace(/\$effect_chance/g,String(mv.effect_chance||"")));}
    return parts.join(" ");
  }

  async function buildMoves(p,level){
    const learn=p.moves.map(m=>{
      const lv=m.version_group_details.filter(v=>v.move_learn_method.name==="level-up").map(v=>v.level_learned_at);
      return {url:m.move.url,name:m.move.name,lv:lv.length?Math.min(...lv):999};
    });
    let pool=learn.filter(m=>m.lv<=level);
    if(pool.length<4)pool=learn.slice().sort((a,b)=>a.lv-b.lv).slice(0,Math.max(8,pool.length));
    pool=pool.sort(()=>Math.random()-.5).slice(0,14);
    const details=(await Promise.all(pool.map(m=>get(m.url).catch(()=>null)))).filter(Boolean);
    const types=p.types.map(t=>t.type.name);
    const dmg=details.filter(d=>d.damage_class?.name!=="status"&&d.power>0)
      .sort((a,b)=>(b.power*(types.includes(b.type.name)?1.5:1))-(a.power*(types.includes(a.type.name)?1.5:1)));
    const status=details.filter(d=>d.damage_class?.name==="status"&&((d.stat_changes||[]).length||d.meta?.ailment?.name!=="none"||d.meta?.healing>0));
    const chosen=[];
    // até 3 de dano de tipos diferentes, com prioridade para o STAB
    for(const d of dmg){if(chosen.length>=3)break;if(!chosen.some(c=>c.type.name===d.type.name))chosen.push(d);}
    if(status.length&&chosen.length<4)chosen.push(pick(status));
    for(const d of dmg){if(chosen.length>=4)break;if(!chosen.includes(d))chosen.push(d);}
    const out=chosen.slice(0,4).map(moveOf);
    if(!out.some(m=>m.power>0))out.unshift({name:"Tackle",type:"Normal",category:"Physical",power:40,accuracy:100,desc:""});
    return out.slice(0,4);
  }
  const moveOf=d=>({name:cap(d.name),type:cap(d.type.name),category:cap(d.damage_class?.name||"status"),
      power:Number(d.power||0),accuracy:d.accuracy==null?null:Math.min(100,d.accuracy),alwaysHits:d.accuracy==null&&d.damage_class?.name!=="status",desc:describe(d).slice(0,400)});

  async function randomSpecies(info,avoid,pool){
    let best=null;
    for(let t=0;t<(pool?12:8);t++){
      const FS=pool?[]:(root.hhFormas?.LISTA||[]).filter(f=>f.solto),n=pool?0:R(1,MAX_ID+FS.length),id=pool?pick(pool).id:n>MAX_ID?FS[n-MAX_ID-1].id:n;if(avoid.has(id))continue;
      let p;try{p=await get("pokemon/"+id);}catch(e){continue;}
      const bst=p.stats.reduce((a,s)=>a+s.base_stat,0);
      if(bst<=info.bstCap&&(!info.boss||bst>=480)){return p;}
      if(!best||Math.abs(bst-info.bstCap)<Math.abs(best.bst-info.bstCap))best={p,bst};
    }
    if(best)return best.p;
    throw new Error("Não consegui falar com a PokéAPI.");
  }

  const TYPE_ITEM={Normal:"silk-scarf",Fire:"charcoal",Water:"mystic-water",Electric:"magnet",Grass:"miracle-seed",Ice:"never-melt-ice",Fighting:"black-belt",Poison:"poison-barb",
    Ground:"soft-sand",Flying:"sharp-beak",Psychic:"twisted-spoon",Bug:"silver-powder",Rock:"hard-stone",Ghost:"spell-tag",Dragon:"dragon-fang",Dark:"black-glasses",Steel:"metal-coat",Fairy:"fairy-feather"};
  function foeItem(types,build){
    const cat=typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG:null;if(!cat)return null;
    const opts=[TYPE_ITEM[types[0]],"leftovers","sitrus-berry","focus-sash",build==="tank"?"rocky-helmet":build==="attacker"?"choice-band":build==="special"?"choice-specs":"life-orb","expert-belt"].filter(Boolean);
    const it=cat.get(pick(opts))||cat.get("leftovers");
    return it?{name:it.name,apiName:it.apiName,description:it.description,automation:it.automation||null}:null;
  }
  async function makeFoe(info,avoid,pool){
    // fakemons do Pokédex GM (fakemon-solto-v8.js); chefes e Guardiões continuam oficiais
    const K=root.hhFakemonSolto,fk=!info.boss&&K&&await K.encontro({local:"semfim",types:info.region?[REGIONS[info.region].type]:null,level:info.level,bstCap:info.bstCap,bonus:info.bonus});
    if(fk&&!avoid.has(fk.gmId)){avoid.add(fk.gmId);if(info.elite)fk.item=foeItem(fk.types,Object.keys(BUILDS).find(k=>BUILDS[k].label===fk.build));return fk;}
    const p=await randomSpecies(info,avoid,pool);avoid.add(p.id);
    const base={};p.stats.forEach(s=>{base[STAT_KEY[s.stat.name]]=s.base_stat;});
    const build=pick(Object.keys(BUILDS));
    const {stats}=distribute(base,info.level,info.bonus,build);
    const abilities=p.abilities.filter(a=>!a.is_hidden).map(a=>a.ability.name);
    const ability=cap(pick(abilities.length?abilities:p.abilities.map(a=>a.ability.name)));
    const sp=p.sprites||{};
    const img=sp.other?.["official-artwork"]?.front_default||sp.other?.home?.front_default||sp.front_default||"";
    const moves=await buildMoves(p,info.level);
    const name=nomeDe(p);
    const foe={name,level:info.level,types:p.types.map(t=>cap(t.type.name)),stats,maxHp:stats.hp,ability,abilityText:"",img,moves,build:BUILDS[build].label,dex:p.id,bst:Object.values(base).reduce((a,b)=>a+b,0)};
    // Elites e Chefes/Guardiões seguram um item (lido pelo leitor de itens)
    if(info.elite||info.boss)foe.item=foeItem(foe.types,build);
    // Guardiões das cidades Terastalizam no tipo da área
    if(info.region&&info.boss)foe.gimmick={teraType:(REGIONS[info.region]||{}).type||""};
    return foe;
  }
  async function makeRegionWave(regionId,n,opt={}){
    const info=regionInfo(regionId,n);
    if(opt.min&&info.count<opt.min)info.count=opt.min;
    const pool=await typePool(REGIONS[info.region].type);
    const avoid=new Set(),team=[];
    for(let i=0;i<info.count;i++){
      const f=await makeFoe(info,avoid,pool);
      if(info.boss&&i>0)delete f.gimmick;
      team.push(f);
    }
    return {...info,team};
  }

  async function makeWave(n,refLevel,opt={}){
    const info=waveInfo(n,refLevel);
    if(opt.min&&info.count<opt.min)info.count=opt.min;
    const avoid=new Set();
    const team=[];
    for(let i=0;i<info.count;i++)team.push(await makeFoe(info,avoid));
    return {...info,team};
  }


  /* ---------- Modo Exploração: Pokémon selvagem de um bioma ----------
     Sorteia uma espécie dos tipos da área (sem lendários, até o Base Stat
     máximo da região) e pesa pela raridade: os comuns aparecem bem mais.
     Raridade pelo total de Base Stats: até 330 Comum, até 420 Incomum,
     até 480 Raro, acima disso Muito Raro. */
  const NO_WILD=new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721,772,773,785,786,787,788,789,790,791,792,800,801,802,807,808,809,888,889,890,891,892,893,894,895,896,897,898,905,1001,1002,1003,1004,1007,1008,1014,1015,1016,1017,1024,1025]);
  function rarityOf(bst){return bst<=330?"common":bst<=420?"uncommon":bst<=480?"rare":"veryrare";}
  /* Linhas especiais: iniciais, pseudo-lendários, fósseis e alguns muito
     procurados. Contam como Muito Raro na captura, mas aparecem bem menos. */
  const R_=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const SPECIAL={
    inicial:[...R_(1,9),...R_(152,160),...R_(252,260),...R_(387,395),...R_(495,503),...R_(650,658),...R_(722,730),...R_(810,818),...R_(906,914)],
    pseudo:[...R_(147,149),...R_(246,248),...R_(371,376),...R_(443,445),...R_(633,635),...R_(704,706),...R_(782,784),...R_(885,887),...R_(996,998)],
    fossil:[...R_(138,142),...R_(345,348),...R_(408,411),...R_(564,567),...R_(696,699),...R_(880,883)],
    especial:[131,132,133,143,446,447,448,359,570,571,175,176,468,113,242,440,636,637,134,135,136,196,197,470,471,700]
  };
  const SPECIAL_OF=new Map();Object.entries(SPECIAL).forEach(([k,l])=>l.forEach(id=>SPECIAL_OF.set(id,k)));
  // na natureza só aparece a primeira forma dessas linhas (sem Charizard, Empoleon, Dragonite…)
  const SPECIAL_BASE=new Set([1,4,7,152,155,158,252,255,258,387,390,393,495,498,501,650,653,656,722,725,728,810,813,816,906,909,912,
    147,246,371,374,443,633,704,782,885,996,138,140,142,345,347,408,410,564,566,696,698,880,881,882,883,
    131,132,133,446,447,359,570,175,440,636]);
  // chance de aceitar quando sorteado (os especiais quase nunca passam)
  const RAR_W={common:1,uncommon:.55,rare:.2,veryrare:.07,special:.006};
  async function makeWild({types,level,bstCap=530,bonus=0,prefer=""}){
    const fk=await root.hhFakemonSolto?.encontro({local:"explorar",types:types||["Normal"],level,bstCap,bonus});if(fk)return fk;
    const lists=await Promise.all((types||["Normal"]).map(t=>typePool(t).catch(()=>[])));
    let pool=[];const seen=new Set();
    lists.forEach((l,i)=>l.forEach(x=>{const nx=x.dex||x.id;if(seen.has(x.id)||NO_WILD.has(nx)||(SPECIAL_OF.has(nx)&&!SPECIAL_BASE.has(nx))||/-(gmax|mega|totem|cap|cosplay|rock-star|belle|pop-star|phd|libre)/.test(x.name))return;seen.add(x.id);pool.push({...x,w:prefer&&types[i]===prefer?2:1});}));
    if(!pool.length)throw new Error("Sem Pokémon para esta área.");
    const pickW=()=>{const tot=pool.reduce((a,x)=>a+x.w,0);let r=Math.random()*tot;for(const x of pool){r-=x.w;if(r<=0)return x;}return pool[0];};
    let chosen=null,fallback=null;
    for(let t=0;t<14&&!chosen;t++){
      const c=pickW();let p;try{p=await get("pokemon/"+c.id);}catch(e){continue;}
      const bst=p.stats.reduce((a,s)=>a+s.base_stat,0);
      const sp=SPECIAL_OF.get(c.dex||c.id)||SPECIAL_OF.get(p.id);
      if(bst>bstCap){if(!sp&&(!fallback||bst<fallback.bst))fallback={p,bst};continue;}
      const rar=sp?"special":rarityOf(bst);
      if(Math.random()<=RAR_W[rar]||(t>=11&&!sp))chosen={p,bst,rar,sp};
      else if(!sp&&(!fallback||fallback.bst>bstCap))fallback={p,bst};
    }
    if(!chosen&&fallback)chosen={...fallback,rar:rarityOf(fallback.bst)};
    // especiais contam como Muito Raro na captura
    if(chosen&&chosen.rar==="special"){chosen.special=chosen.sp;chosen.rar="veryrare";}
    if(!chosen)throw new Error("Não consegui falar com a PokéAPI.");
    return foeFrom(chosen.p,level,bonus,chosen);
  }
  /* um Pokémon específico (chefes de área da Exploração) */
  async function makeSpecies(name,level,bonus=0,moves=null,opt=null){
    const p=await get("pokemon/"+String(name).toLowerCase());
    const bst=p.stats.reduce((a,s)=>a+s.base_stat,0);
    const f=await foeFrom(p,level,bonus,{bst,rar:"veryrare",build:opt?.build});
    if(moves?.length){const d=(await Promise.all(moves.map(m=>get("move/"+m).catch(()=>null)))).filter(Boolean).map(moveOf);if(d.some(m=>m.power>0))f.moves=d.slice(0,4);}
    if(opt?.ability){f.ability=opt.ability;f.abilityText=opt.abilityText||"";}if(opt?.item)f.item=opt.item;if(opt?.tera)f.gimmick={teraType:opt.tera};
    return f;
  }
  /* Fakemon de Líder (fakemon-lideres-v8.js): Base Stats próprios, Nature com +Nível no atributo dela (com "fiel", no nível da ficha original usa os atributos dela), golpes oficiais e próprios */
  async function makeCustom(D,level,bonus=0,moves=null,opt=null){
    const build=BUILDS[opt?.build||D.build]?opt?.build||D.build:"bruiser",fiel=opt?.fiel&&level===D.nv&&D.ficha,stats=fiel?{...D.ficha}:distribute(D.base,level,bonus,build).stats;if(D.plus&&!fiel)stats[D.plus]+=level;
    const L=await Promise.all((moves||D.um).map(m=>typeof m==="string"?get("move/"+m).then(moveOf):{...m}));
    return {name:D.name,apiName:"",level,types:[...D.types],stats,maxHp:stats.hp,ability:D.ability,abilityText:D.abilityText||opt?.abilityText||"",img:D.img,sprite:D.img,moves:L,build:BUILDS[build].label,nature:D.nature,dex:0,
      bst:Object.values(D.base).reduce((a,b)=>a+b,0),rarity:"veryrare",special:"",shiny:!!D.shiny,...(D.kg?{kg:D.kg}:{}),...(opt?.item?{item:opt.item}:{}),
      ...(D.mega?{gimmick:{megaForms:[{name:D.mega.name,types:[...D.mega.types],stats:Object.fromEntries(Object.keys(stats).map(k=>[k,k==="hp"?stats.hp:Math.max(1,stats[k]+D.mega.base[k]-D.base[k])])),maxHp:stats.hp,ability:D.mega.ability,abilityText:D.mega.abilityText,img:D.mega.img}]}}:{})};
  }
  const nomeDe=p=>cap(root.hhFormas?.por.has(p.name)?p.name:p.species?.name||p.name);
  async function foeFrom(p,level,bonus,chosen){
    const base={};p.stats.forEach(s=>{base[STAT_KEY[s.stat.name]]=s.base_stat;});
    const build=BUILDS[chosen.build]?chosen.build:pick(Object.keys(BUILDS));
    const {stats}=distribute(base,level,bonus,build);
    const abilities=p.abilities.filter(a=>!a.is_hidden).map(a=>a.ability.name);
    const ability=cap(pick(abilities.length?abilities:p.abilities.map(a=>a.ability.name)));
    const shiny=Math.random()<1/256;
    const sp=p.sprites||{};
    const img=(shiny?(sp.other?.["official-artwork"]?.front_shiny||sp.other?.home?.front_shiny):null)||sp.other?.["official-artwork"]?.front_default||sp.other?.home?.front_default||sp.front_default||"";
    const sprite=(shiny?sp.front_shiny:sp.front_default)||img;
    const moves=await buildMoves(p,level);
    return {name:nomeDe(p),apiName:p.name,level,types:p.types.map(t=>cap(t.type.name)),stats,maxHp:stats.hp,ability,abilityText:"",img,sprite,moves,
      build:BUILDS[build].label,dex:p.id,bst:chosen.bst,rarity:chosen.rar,special:chosen.special||"",shiny};
  }

  /* ---------- IA do oponente ----------
     Estima o dano de cada golpe (Power, STAB, efetividade, Attack/Sp.Atk
     efetivos contra a defesa) e escolhe com um pouco de sorte. Usa golpes
     de status de vez em quando, mais cedo na luta e se ainda não usou. */
  /* Em dupla: dá nota a cada golpe em cada alvo, soma os golpes em área e pesa o que ajuda o parceiro */
  function emDupla(b,engine,side,rules,N){
    const vivo=x=>b.sides[x]&&!b.sides[x].empty&&!b.sides[x].team[b.sides[x].active]?.fainted;
    const F=engine.foesOf(b,side).filter(vivo),al=engine.allyOf(b,side),par=al&&vivo(al)?al:null;if(!F.length)return null;
    const me=engine.activeMon(b,side),ms=engine.activeState(b,side),V=engine.view(b,side),K=m=>String(m?.name||"").toLowerCase().replace(/-/g," ");if(V.lock!=null)return null;
    const R=F.map(alvo=>({alvo,...choose(b,engine,side,{...rules,alvo})}));if(R.some(r=>!r.notas))return null;
    const L=[],ult=K({name:ms.lastMove}),novo=ms.enteredTurn===b.turn,vida=ms.hp/Math.max(1,ms.maxHp),campo=V.field||{};
    // quanto o próprio golpe em área machuca o parceiro
    const noPar=m=>{if(!par)return 0;const P=engine.activeMon(b,par),t=rules.normalizeType(m.type),T=(P.types||[]).map(rules.normalizeType),D=P.abil||{};if(T.length&&rules.typeMultiplier(t,T)===0||D.immune?.types?.[t]||D.absorb?.[t]!=null||/^levitate$/i.test(D.name||"")&&t==="Ground")return 0;return (T.length?rules.typeMultiplier(t,T):1)*(m.power||60)*1.1;};
    me.moves.forEach((m,i)=>{
      const st=String(m.category||"").toLowerCase()==="status",k=K(m),M=m.fx?.mech||{},sp=engine.spreadKind?.(m.name,m,b.domain);let base=null;
      if(m.fx?.protect)base=ult===k?0:vida<.4?120:novo?25:45;
      else if(M.follow||M.help){const pv=par?engine.activeState(b,par).hp/Math.max(1,engine.activeState(b,par).maxHp):0;base=!par?0:M.follow?(vida>.35?120+(pv<.6?40:0):20):95;}
      else if(M.guard)base=par?35:10;
      else if(M.tailwind)base=campo.tailwind>0||b.trickRoom?1:190;
      else if(M.screen)base=campo[M.screen]>0?1:130;
      if(base!=null){L.push({i,sc:base,target:""});return;}
      if(k==="fake out"&&!novo)return;
      if(!st&&sp){let q=R.reduce((a,r)=>a+r.notas[i].sc,0)*(F.length>1?.75:1);if(sp==="all")q-=noPar(m);L.push({i,sc:Math.max(.5,q),target:F[0]});return;}
      for(const r of R){const fs=engine.activeState(b,r.alvo),fv=fs.hp/Math.max(1,fs.maxHp);let q=r.notas[i].sc;if(!st)q*=1+(1-fv)*.45;if(k==="fake out")q+=170;L.push({i,sc:q,target:r.alvo});}
    });
    if(!L.length)return null;
    const mx=Math.max(1,...L.map(x=>x.sc)),E=N>=4?9:4.5;L.forEach(x=>{x.w=Math.max(.0001,x.sc/mx)**E;});
    let t=Math.random()*L.reduce((a,x)=>a+x.w,0);const c=L.find(x=>(t-=x.w)<=0)||L[0];
    return R[0].extra({kind:"move",idx:c.i,target:c.target});
  }
  function choose(b,engine,side,rules){
    const s=b.sides[side],N=Number(rules.nivel)||2;
    /* quem do banco combina melhor com o rival: bate forte e aguenta os tipos dele */
    const combina=(i,F)=>{const m=b.teams[String(side).slice(0,2)][i],T=l=>(l||[]).map(rules.normalizeType),ft=T(F.types),mt=T(m.types);if(!ft.length||!mt.length)return 1;
      const of=Math.max(.25,...(m.moves||[]).filter(q=>q.power>0).map(q=>rules.typeMultiplier(rules.normalizeType(q.type),ft)*(mt.includes(rules.normalizeType(q.type))?1.5:1))),df=Math.max(.25,...ft.map(t=>rules.typeMultiplier(t,mt)));
      return of/df*(.4+.6*s.team[i].hp/Math.max(1,s.team[i].maxHp));};
    const banco=F=>s.team.map((t,i)=>i).filter(i=>!s.team[i].fainted&&i!==s.active).map(i=>({i,v:combina(i,F)})).sort((x,y)=>y.v-x.v)[0]||null;
    if(b.phase==="switch"){
      if(N>=3&&!b.dbl){const q=banco(engine.activeMon(b,side==="p1"?"p2":"p1"));if(q)return {kind:"switch",idx:q.i};}
      const idx=s.team.findIndex((t,i)=>!t.fainted&&i!==s.active);
      return idx>=0?{kind:"switch",idx}:null;
    }
    // em dupla, quem pensa melhor compara os dois alvos e olha o parceiro
    if(b.dbl&&N>=3&&!rules.alvo){const d=emDupla(b,engine,side,rules,N);if(d)return d;}
    const me=engine.activeMon(b,side),foe=rules.alvo||(String(side).slice(0,2)==="p1"?"p2":"p1"),F=engine.activeMon(b,foe);
    const ms=engine.activeState(b,side);
    const g=engine.gimmickOptions?engine.gimmickOptions(b,side):null;
    const extra=a=>{
      if(a.kind!=="move")return a;
      if(g?.tera&&(N<3||rules.normalizeType(me.moves[a.idx]?.type)===rules.normalizeType(g.tera)))a.gimmick="tera";
      else if(g?.mega?.length)a.gimmick="mega";
      // de vez em quando esquiva junto do golpe (sem passar do cansaço)
      if(!a.gimmick&&(ms.evadeStreak||0)<2&&Math.random()<.12)a.react=true;
      return a;
    };
    // Choice Band, Specs e Scarf prendem no primeiro golpe: outro golpe seria recusado
    const own=engine.view?engine.view(b,side).lock:null;
    const vw=engine.view?engine.view(b,side):null;if(vw?.forcedIdx!=null&&me.moves[vw.forcedIdx])return {kind:"move",idx:vw.forcedIdx};
    if(own!=null&&me.moves[own])return extra({kind:"move",idx:own});
    const fs=engine.activeState(b,foe),vida=ms.hp/Math.max(1,ms.maxHp),fvida=fs.hp/Math.max(1,fs.maxHp);
    if(N>=4&&!b.dbl&&!engine.view?.(b,side).trapped&&ms.enteredTurn<b.turn-1&&vida>.35){
      // matchup ruim: guarda o Pokémon e põe quem responde melhor
      const eu=combina(s.active,F),q=banco(F);if(q&&eu<.8&&q.v>eu*2.4&&Math.random()<.6)return {kind:"switch",idx:q.i};}
    const scored=me.moves.map((m,i)=>{
      const cat=String(m.category||"").toLowerCase(),pv=(()=>{try{return engine.previa?.(b,side,foe,m);}catch(e){return null;}})();
      if(pv?.falha)return {i,sc:.05};
      if(pv&&pv.vale!=null)return {i,sc:Math.max(.05,N>=3?pv.vale:Math.min(40,pv.vale*.3))};
      if(cat==="status"&&N>=3){
        const fx=m.fx||{},H=b.sides[foe]?.hazards||{},hz=fx.hazard||fx.mech?.hazard;
        if(hz){const tem=hz==="rocks"?H.rocks:hz==="web"?H.web:hz==="spikes"?H.spikes>0:H.tspikes>0;return {i,sc:tem||b.sides[foe].team.filter(t=>!t.fainted).length<3?1:150};}
        if((fx.mech?.trickRoom||fx.trickRoom))return {i,sc:b.trickRoom?1:170};
        const k_=String(m.name||"").toLowerCase().replace(/-/g," ");
        if(fx.mech?.leechSeed)return {i,sc:fs.seeded||(F.types||[]).includes("Grass")?1:115};
        if(fx.mech?.growth||fx.mech?.curse&&!(me.types||[]).includes("Ghost"))return {i,sc:vida>.6&&engine.stageTotal(ms,"atk")<2?150:1};
        if(engine.view?.(b,side).curas?.[i]===0)return {i,sc:.01};
        if(fx.heal||/^(rest|strength sap|pain split)$/.test(k_))return {i,sc:vida<.45?260:vida<.6?60:1};
        if(fx.stages?.some(x=>x.who==="self"&&x.n>0))return {i,sc:vida>.6&&fvida>.3&&engine.stageTotal(ms,fx.stages.find(x=>x.who==="self"&&x.n>0).stat)<2?165:1};
        if(fx.status?.length)return {i,sc:fs.status||fvida<.35?1:120};
        if(fx.weather)return {i,sc:b.weather?.kind===fx.weather.kind?1:90};
        if(fx.protect)return {i,sc:6};
        return {i,sc:12};
      }
      if(cat==="status"){
        const fx=m.fx||{};
        let sc=18;
        if(fx.stages?.some(x=>x.who==="self"&&x.n>0)&&(engine.stageTotal(ms,fx.stages[0].stat)>=2))sc=2;
        if(fx.status?.length&&engine.activeState(b,foe).status)sc=1;
        if(fx.heal&&ms.hp>ms.maxHp*.6)sc=1;
        if(fx.heal&&ms.hp<ms.maxHp*.4)sc=40;
        if(fx.protect)sc=4;
        if(engine.view?.(b,side).curas?.[i]===0)sc=0;
        if(fx.weather&&b.weather?.kind===fx.weather.kind)sc=1;
        return {i,sc};
      }
      const cm=root.hhArenaRules?.convertMove?.(m,me.abil,rules.normalizeType(m.type))||m,mtype=rules.normalizeType(cm.type);
      const cru=(F.types||[]).length?(T=>T.length?rules.typeMultiplier(mtype,T):1)((R=>R?R(b.domain?.kind,mtype,F.types.map(rules.normalizeType),String(b.domain?.side||"").slice(0,2)===String(side).slice(0,2)):F.types.map(rules.normalizeType))(root.hhArenaRules?.domainTypes)):1;
      const t2=root.hhArenaRules?.tipo2?.(m,me.ability)||"",m2=t2&&(F.types||[]).length?rules.typeMultiplier(t2,F.types.map(rules.normalizeType)):1;
      // Tinted Lens e Aggressive Cuteness: quem escolhe o golpe sabe que a resistência não conta
      const tot=cru*m2,mult=!(tot>0&&tot<1)?cru:root.hhArenaRules?.semResist?.(me.abil,{...m,type:mtype})?1/m2:me.abil?.tinted?Math.min(1,tot*2)/m2:cru;
      if(F.abil?.wonder&&mult*m2<=1&&!me.abil?.breakImmune&&!/^struggle$/i.test(m.name||""))return {i,sc:.5};
      const stab=(me.types||[]).map(rules.normalizeType).includes(mtype)?1.5:1;
      const s2=t2&&(me.types||[]).map(rules.normalizeType).includes(t2)?1.2:1;
      const off=engine.effStat(b,side,cat==="physical"?"atk":"spa"),def=engine.effStat(b,foe,cat==="physical"?"def":"spd");
      const acc=m.accuracy==null?1:Math.min(.9,m.accuracy/100);
      const sc=(N>=3&&fvida<.25&&(m.priority>0||m.fx?.priority>0)?2:1)*(pv?.power||m.power||60)*(m.fx?.mech?.knockOff&&!fs.itemGone&&root.hhArenaRules?.tiravel(F.item)?2:1)*(1+(cm.convPct||0)/100)*stab*s2*mult*m2*(off+40)/(def+40)*acc;
      return {i,sc};
    });
    if(rules.alvo)return {notas:scored,extra};
    const K=[2,1,2,5,12][N]||2,mx=Math.max(1,...scored.map(x=>x.sc));scored.forEach(x=>{x.sc=N===2?x.sc:x.sc/mx*10;});
    const total=scored.reduce((a,x)=>a+Math.max(N===2?.5:.05,x.sc)**K,0);
    let r=Math.random()*total;
    for(const x of scored){r-=Math.max(N===2?.5:.05,x.sc)**K;if(r<=0)return extra({kind:"move",idx:x.i});}
    return extra({kind:"move",idx:0});
  }

  root.hhArenaSurvival={makeWave,waveInfo,distribute,describe,choose,BUILDS,REGIONS,regionInfo,makeRegionWave,typePool,makeWild,makeSpecies,makeCustom,rarityOf};
})(window);
