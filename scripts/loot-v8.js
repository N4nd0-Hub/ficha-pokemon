/* ============================================================
   V8 — Achados do mundo: o que dá para encontrar no chão, em baús, pescando,
   boiando na água, no fundo do mar, com chefes e com Pokémon vencidos.
   Quatro raridades; a sorte (grupo junto, baú, chefe) puxa para as melhores.
   Também roda no Node (tests/loot.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const T=["c","u","r","e"],LABEL={c:"Comum",u:"Incomum",r:"Raro",e:"Épico"};
  /* peso por raridade em cada lugar */
  const ODDS={ground:[62,27,9.5,1.5],water:[50,33,14,3],chest:[18,42,31,9],fish:[72,21,6,1],sea:[34,38,22,6],clam:[0,30,48,22],boss:[0,26,50,24],wild:[58,30,10.5,1.5]};
  /* pesca, igual na Aventura e no Chalé: quanto de Vida custa jogar a linha e a chance de cada coisa.
     mon = Pokémon, item = achado (o resto é nada ou uma bota); chale = achado no sítio (o resto é galho) */
  const FISH={vida:4,mon:.45,item:.3,bota:.03,chale:.55,pier:.4,farol:.3,farolN:.6};
  const s=x=>x.split(" ");
  const POOL={
    ground:{c:s("poke-ball potion oran-berry antidote paralyze-heal awakening burn-heal ice-heal pecha-berry cheri-berry chesto-berry rawst-berry aspear-berry persim-berry tiny-mushroom repel poke-doll honey fresh-water stick"),
      u:s("great-ball super-potion sitrus-berry leppa-berry ether full-heal heal-ball net-ball nest-ball escape-rope x-attack x-defense x-speed x-sp-atk x-sp-def x-accuracy guard-spec dire-hit big-mushroom stardust red-shard blue-shard yellow-shard green-shard soda-pop lemonade exp-candy-xs health-wing muscle-wing resist-wing genius-wing clever-wing swift-wing"),
      r:s("ultra-ball hyper-potion revive lum-berry quick-ball timer-ball dusk-ball repeat-ball elixir nugget star-piece moomoo-milk exp-candy-s everstone quick-claw focus-band bright-powder silk-scarf muscle-band wise-glasses wide-lens white-herb mental-herb protein iron calcium zinc carbos hp-up liechi-berry ganlon-berry salac-berry petaya-berry apicot-berry"),
      e:s("max-revive max-potion full-restore rare-candy luxury-ball big-nugget comet-shard leftovers focus-sash expert-belt scope-lens shell-bell kings-rock choice-scarf life-orb pp-up exp-candy-m soothe-bell bottle-cap")},
    sea:{c:s("shoal-salt shoal-shell heart-scale pearl fresh-water oran-berry potion net-ball tropical-shell beach-glass"),u:s("dive-ball pearl stardust water-gem prism-scale super-potion blue-shard wave-incense lure-ball"),r:s("big-pearl star-piece mystic-water water-stone shell-bell sea-incense deep-sea-tooth deep-sea-scale damp-rock splash-plate relic-copper"),e:s("pearl-string relic-silver relic-gold relic-vase comet-shard rare-candy leftovers bottle-cap big-nugget")},
    fish:{c:s("shoal-salt shoal-shell tropical-shell beach-glass stick fresh-water oran-berry potion"),u:s("heart-scale pearl net-ball dive-ball lure-ball super-potion water-gem"),r:s("big-pearl mystic-water prism-scale water-stone sea-incense wave-incense deep-sea-tooth deep-sea-scale damp-rock"),e:s("pearl-string relic-silver rare-candy shell-bell big-nugget comet-shard")}
  };
  POOL.water={c:[...POOL.sea.c,"poke-ball","antidote"],u:POOL.sea.u,r:POOL.sea.r,e:POOL.sea.e};
  POOL.chest={c:POOL.ground.u,u:POOL.ground.u,r:POOL.ground.r,e:POOL.ground.e};POOL.boss={c:POOL.ground.r,u:POOL.ground.r,r:POOL.ground.r,e:POOL.ground.e};
  POOL.clam={c:["pearl"],u:["pearl","heart-scale","prism-scale"],r:["big-pearl","shell-bell","mystic-water","deep-sea-tooth","deep-sea-scale"],e:["pearl-string","relic-gold","comet-shard","bottle-cap"]};
  /* o que é típico de cada região: [comum, incomum, raro, épico] */
  const REGION={
    sylphora:{c:s("tiny-mushroom silver-powder rindo-berry tanga-berry"),u:s("miracle-seed big-root leaf-stone grass-gem bug-gem mixed-mushrooms"),r:s("big-mushroom shiny-stone meadow-plate insect-plate absorb-bulb grassy-seed rose-incense"),e:s("balm-mushroom grip-claw big-root")},
    nerona:{c:s("shoal-salt shoal-shell passho-berry wacan-berry"),u:s("mystic-water heart-scale pearl water-gem"),r:s("water-stone big-pearl sea-incense splash-plate prism-scale damp-rock"),e:s("pearl-string shell-bell")},
    altamuralha:{c:s("soft-sand charti-berry shuca-berry chople-berry"),u:s("hard-stone smooth-rock rock-gem ground-gem fighting-gem sharp-beak"),r:s("moon-stone sun-stone everstone oval-stone stone-plate earth-plate fist-plate rocky-helmet old-amber helix-fossil dome-fossil"),e:s("protector metal-coat rare-bone")},
    frostrine:{c:s("snowball aspear-berry yache-berry ice-heal"),u:s("never-melt-ice icy-rock ice-gem ghost-gem spell-tag"),r:s("ice-stone dusk-stone icicle-plate spooky-plate odd-incense razor-claw"),e:s("reaper-cloth dawn-stone")},
    aelora:{c:s("haban-berry coba-berry pretty-wing"),u:s("dragon-fang sharp-beak dragon-gem flying-gem"),r:s("dragon-scale draco-plate sky-plate star-piece dawn-stone shiny-stone"),e:s("comet-shard razor-fang")},
    typhon:{c:s("burn-heal rawst-berry occa-berry"),u:s("charcoal heat-rock fire-gem black-belt"),r:s("fire-stone flame-plate flame-orb hard-stone lava-cookie"),e:s("magmarizer")},
    lethe:{c:s("soft-sand shuca-berry"),u:s("smooth-rock ground-gem psychic-gem twisted-spoon"),r:s("sun-stone rare-bone relic-copper earth-plate mind-plate root-fossil claw-fossil safety-goggles"),e:s("relic-silver relic-gold relic-band")},
    neoastra:{c:s("cell-battery wacan-berry paralyze-heal"),u:s("magnet electric-gem steel-gem metal-powder"),r:s("thunder-stone zap-plate iron-plate up-grade air-balloon electric-seed light-clay"),e:s("electirizer dubious-disc metal-coat light-ball")},
    hydralis:{c:s("antidote pecha-berry kebia-berry"),u:s("poison-barb black-sludge poison-gem"),r:s("toxic-orb toxic-plate"),e:s("big-nugget")},
    erebos:{c:s("colbur-berry dusk-ball"),u:s("black-glasses dark-gem"),r:s("dusk-stone dread-plate razor-claw"),e:s("comet-shard")},
    asphodel:{c:s("kasib-berry dusk-ball"),u:s("spell-tag ghost-gem"),r:s("spooky-plate dusk-stone"),e:s("reaper-cloth relic-silver")},
    oneiros:{c:s("payapa-berry star-piece"),u:s("twisted-spoon psychic-gem"),r:s("mind-plate dawn-stone odd-incense"),e:s("comet-shard")},
    drakonthea:{c:s("haban-berry yache-berry"),u:s("dragon-fang dragon-gem"),r:s("draco-plate dragon-scale"),e:s("comet-shard")},
    charis:{c:s("roseli-berry honey"),u:s("fairy-feather fairy-gem"),r:s("pixie-plate shiny-stone"),e:s("big-nugget")},
    chalybe:{c:s("babiri-berry iron-ball"),u:s("metal-powder steel-gem"),r:s("iron-plate metal-coat rocky-helmet"),e:s("big-nugget")},
    agon:{c:s("chople-berry muscle-band"),u:s("black-belt fighting-gem"),r:s("fist-plate focus-sash"),e:s("assault-vest")},
    pinaculo:{c:s("chilan-berry pretty-wing"),u:s("silk-scarf normal-gem"),r:s("star-piece nugget"),e:s("big-nugget relic-gold")},
    khrysalis:{c:s("tanga-berry honey"),u:s("silver-powder bug-gem"),r:s("insect-plate sun-stone"),e:s("big-nugget comet-shard")}
  };
  /* o que um selvagem costuma carregar, por tipo */
  const TYPE={Normal:["silk-scarf","normal-gem","chilan-berry"],Fire:["charcoal","fire-gem","rawst-berry"],Water:["mystic-water","water-gem","pearl"],Electric:["magnet","electric-gem","cell-battery"],Grass:["miracle-seed","grass-gem","absorb-bulb"],Ice:["never-melt-ice","ice-gem","snowball"],Fighting:["black-belt","fighting-gem","chople-berry"],Poison:["poison-barb","poison-gem","black-sludge"],Ground:["soft-sand","ground-gem","shuca-berry"],Flying:["sharp-beak","flying-gem","pretty-wing"],Psychic:["twisted-spoon","psychic-gem","payapa-berry"],Bug:["silver-powder","bug-gem","honey"],Rock:["hard-stone","rock-gem","everstone"],Ghost:["spell-tag","ghost-gem","kasib-berry"],Dragon:["dragon-fang","dragon-gem","dragon-scale"],Dark:["black-glasses","dark-gem","colbur-berry"],Steel:["metal-coat","steel-gem","babiri-berry"],Fairy:["fairy-gem","roseli-berry","honey"]};
  const pick=(a,r)=>a[Math.floor(r()*a.length)];
  /* sorteia: {source, region, types, luck, avoid:[slugs recentes], ok:slug=>existe} → {slug,n,tier} */
  function roll({source="ground",region="",types=[],luck=0,avoid=[],ok=()=>true,rnd=Math.random}={}){
    const o=(ODDS[source]||ODDS.ground).slice();o[0]*=Math.max(.2,1-luck*.5);o[2]*=1+luck*.8;o[3]*=1+luck;
    for(let tries=0;tries<12;tries++){
      let r=rnd()*o.reduce((a,b)=>a+b,0),t=0;while(t<3&&(r-=o[t])>0)t++;const k=T[t];let list=(POOL[source]||POOL.ground)[k];
      const q=rnd();if(source==="wild"){list=t===0?(types.length&&q<.6?["oran-berry",TYPE[types[0]]?.[2]||"honey"]:POOL.ground.c):types.length&&q<.75?(TYPE[pick(types,rnd)]||POOL.ground.u).slice(0,2):POOL.ground[k];}
      else if(REGION[region]?.[k]&&q<(source==="ground"||source==="chest"||source==="boss"?.45:.12))list=REGION[region][k];
      const slug=pick(list,rnd);if(!slug||!ok(slug)||(tries<8&&avoid.includes(slug)))continue;
      return {slug,tier:k,n:source==="fish"?1:t===0?1+Math.floor(rnd()*3):t===1&&/ball|potion|berry|wing|gem|shard/.test(slug)&&rnd()<.4?2:1};
    }
    return {slug:"potion",tier:"c",n:1};
  }
  const all=()=>{const o=new Set();const add=x=>{for(const v of Object.values(x))for(const z of v)o.add(z);};Object.values(POOL).forEach(add);Object.values(REGION).forEach(add);add(TYPE);return [...o];};
  root.hhLoot={FISH,roll,all,LABEL,POOL,REGION,TYPE,ODDS};
  if(typeof module!=="undefined")module.exports=root.hhLoot;
})(typeof window!=="undefined"?window:globalThis);
