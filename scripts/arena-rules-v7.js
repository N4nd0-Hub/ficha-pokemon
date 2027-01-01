/* ============================================================
   V7 — Arena Online: leitura dos textos de golpes e abilities
   Transforma a descrição escrita na ficha (português ou inglês) em
   efeitos que o motor da arena aplica de verdade:
   estágios (+1 Attack, −1 Speed…), status (Poison, Burn, Paralysis,
   Sleep, Freeze, Confusion, Toxic, Deep Burn), Flinch, cura, dreno,
   recuo, clima, golpes de vários acertos, crítico aumentado, Protect,
   condições de Power em dobro e gatilhos de abilities (ao entrar,
   ao acertar, ao derrotar, com HP baixo, ao ser atingido, imunidades,
   bônus em clima). Abilities muito específicas (Royal Field, Command
   Pheromone…) têm regras próprias no fim do arquivo.
   Sem dependência de tela: roda no navegador e nos testes (node).
   ============================================================ */
(function(root){
  "use strict";

  const STATS=[
    ["spa",/sp\.?\s*atk|sp\.?\s*attack|special attack|ataque especial|(?:especial|special) (?:ataque|attack)|sp\.?\s*atq/i],
    ["spd",/sp\.?\s*def(?:ense)?|special defense|defesa especial|(?:especial|special) (?:defesa|defense)/i],
    ["atk",/\battack\b|\bataque\b|\batk\b/i],
    ["def",/\bdefense\b|\bdefesa\b|\bdef\b/i],
    ["spe",/\bspeed\b|\bvelocidade\b|\bspe\b/i],
    ["acc",/precis[ãa]o|accuracy|\bacc\b/i],
    ["eva",/evas[ãa]o|evasion|evasiva/i]
  ];
  const STAT_RE=/(?:especial|special) (?:ataque|attack|defesa|defense)|sp\.?\s*atk|sp\.?\s*attack|special attack|ataque especial|sp\.?\s*def(?:ense)?|special defense|defesa especial|\battack\b|\bataque\b|\bdefense\b|\bdefesa\b|\bspeed\b|\bvelocidade\b|precis[ãa]o|accuracy|evas[ãa]o|evasion|evasiva|todos (?:os )?(?:seus )?(?:atributos|status|stats)|all\s+(?:of\s+)?(?:(?:the|its|his|o|do)\s+)*(?:user|usu[áa]rio)?(?:[’']s)?\s*stats/gi;
  const STAT_LABEL={atk:"Attack",def:"Defense",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed",acc:"Precisão",eva:"Evasão"};
  function statKey(s){
    if(/^todos\b|^all\b/i.test(s))return "all";
    for(const [k,re] of STATS)if(re.test(s))return k;
    return null;
  }

  const STATUS=[
    ["tox",/\btoxic\b|gravemente envenenad/i],
    ["dbrn",/deep burn|queimadura profunda/i],
    ["psn",/\bpoison(?:ed)?\b|envenen\w*|\bveneno\b/i],
    ["brn",/\bburn(?:ed)?\b|queimad\w*|\bqueimar\b|queima o alvo/i],
    ["par",/paralys\w*|paralis\w*|paraliz\w*/i],
    ["slp",/\bsleep\b|\basleep\b|dormir|dormindo|adormec\w*|\bsono\b/i],
    ["frz",/\bfreeze\b|\bfrozen\b|congel\w*/i],
    ["cnf",/confus\w*|confund\w*/i]
  ];
  const STATUS_LABEL={psn:"Envenenado",tox:"Toxic",brn:"Queimado",dbrn:"Deep Burn",par:"Paralisado",slp:"Dormindo",frz:"Congelado",cnf:"Confuso"};
  function statusKeys(s){const out=[];for(const [k,re] of STATUS)if(re.test(s)&&!out.includes(k))out.push(k);
    if(out.includes("tox"))return out.filter(x=>x!=="psn");
    if(out.includes("dbrn"))return out.filter(x=>x!=="brn");
    return out;}

  const WEATHER=[
    ["rain",/\bchuva\b|\brain\b|chover|chovendo/i],
    ["sun",/\bsol\b|ensolarad\w*|\bsunny\b|\bsun\b|luz do sol|harsh sunlight/i],
    ["sand",/tempestade de areia|sandstorm|\bareia\b/i],
    ["hail",/granizo|\bhail\b/i],
    ["snow",/\bneve\b|\bsnow\b|nevasca|snowscape/i]
  ];
  const WEATHER_LABEL={rain:"Chuva",sun:"Sol forte",sand:"Tempestade de areia",hail:"Granizo",snow:"Neve"};
  const TERRAIN_MOVES={"electric terrain":"electric","grassy terrain":"grassy","psychic terrain":"psychic","misty terrain":"misty"};
  const TERRAIN_LABEL={electric:"Electric Terrain",grassy:"Grassy Terrain",psychic:"Psychic Terrain",misty:"Misty Terrain"};
  const WEATHER_MOVES={"rain dance":"rain","sunny day":"sun","sandstorm":"sand","hail":"hail","snowscape":"snow","chilly reception":"snow"};
  function weatherKey(s){for(const [k,re] of WEATHER)if(re.test(s))return k;return null;}

  const TYPES=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const TYPE_PT={fogo:"Fire",agua:"Water","água":"Water",eletrico:"Electric","elétrico":"Electric",planta:"Grass",grama:"Grass",gelo:"Ice",lutador:"Fighting",luta:"Fighting",veneno:"Poison",venenoso:"Poison",terra:"Ground",voador:"Flying",psiquico:"Psychic","psíquico":"Psychic",inseto:"Bug",pedra:"Rock",rocha:"Rock",fantasma:"Ghost",dragao:"Dragon","dragão":"Dragon",sombrio:"Dark",metal:"Steel",aco:"Steel","aço":"Steel",fada:"Fairy"};
  function typesIn(s){
    const out=new Set();
    for(const t of TYPES)if(new RegExp("\\b"+t+"\\b","i").test(s))out.add(t);
    for(const [pt,t] of Object.entries(TYPE_PT))if(new RegExp("(?:tipo|do tipo|de tipo)\\s+"+pt+"\\b","i").test(s))out.add(t);
    return [...out];
  }

  const key=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9' -]/g,"").trim();
  const num=s=>Number(String(s).replace(/[−–]/g,"-"));
  function sentences(text){
    return String(text||"").replace(/\r/g,"").split(/(?<!\b(?:Sp|sp|SP|m[áa]x|Máx|Lv|lv|ex|Ex|aprox)\.)(?<=[.;!])\s+|\n+|•/).map(x=>x.trim()).filter(Boolean);
  }
  function chanceIn(s){const m=/(\d{1,3})\s*%\s*(?:de\s+)?(?:chance|probabilidade|chance de)/i.exec(s)||/chance\s+de\s+(\d{1,3})\s*%/i.exec(s);return m?Math.min(100,Number(m[1])):100;}

  /* "Aumenta Sp. Atk, Sp. Def e Speed do usuário em 1 estágio cada",
     "Reduz o Sp. Atk do alvo em 1 estágio", "+1 Estágio de Speed (máx. +3)",
     "Inimigos recebem −1 estágio de Speed", "Reduz a Speed do alvo em 2 estágios". */
  function parseStages(s,defaultWho){
    const out=[];
    const lower=s.toLowerCase();
    if(/taxa de cr[ií]tico|critical|cr[ií]tico/i.test(s)&&!STAT_RE.test(s.replace(/cr[ií]tico/gi,""))){STAT_RE.lastIndex=0;return out;}
    STAT_RE.lastIndex=0;
    const max=/m[áa]x(?:imo)?\.?\s*(?:de\s*)?\+?\s*(\d)/i.exec(s)||/at[ée]\s*(?:o m[áa]ximo de\s*)?\+\s*(\d)/i.exec(s);
    const cap=max?Number(max[1]):null;
    let who=defaultWho;
    if(/\b(do|o|ao|no) usu[áa]rio\b|\bde si\b|si mesmo|\bseu(s)? pr[óo]pri|\bganha\b|\bgains?\b|\bown\b|\buser'?s?\b/i.test(s))who="self";
    if(/\b(do|o|ao|no|os|dos) alvos?\b|inimig|oponent|advers|\bdeles\b|\bdelas\b|\btarget\b|\bfoe|\bopponent/i.test(s)&&!/\b(do|o) usu[áa]rio\b/i.test(s))who="foe";
    if(/todos os aliados|aliados|allies/i.test(s)&&!/inimig/i.test(s.split(/aliados/i)[0]||""))who=/inimig/i.test(s)&&lower.indexOf("inimig")<lower.indexOf("aliad")?"foe":"team";
    // forma "+N estágio(s) de X"
    const reB=/([+\-−–])\s*(\d)\s*est[áa]gios?\s+(?:de|em|no|na)\s+((?:[^.;,()]|,(?=\s*(?:sp|spe|att|def|pre|eva|vel|ata)))+)/gi;
    let m;
    while((m=reB.exec(s))){
      const sign=m[1]==="+"?1:-1,n=Number(m[2]);
      const part=m[3];
      const stats=(part.match(STAT_RE)||[]).map(statKey).filter(Boolean);STAT_RE.lastIndex=0;
      let w=who;const before=s.slice(Math.max(0,m.index-60),m.index);
      if(/inimig|alvo|oponent|advers/i.test(before))w="foe";
      else if(/aliad/i.test(before))w="team";
      else if(/\b(ganha|recebe|usu[áa]rio)\b/i.test(before)&&!/inimig/i.test(before))w=w==="foe"&&/recebem/i.test(before)?"foe":"self";
      if(sign<0&&w==="self"&&!/usu[áa]rio|si mesmo|pr[óo]pri/i.test(s)&&/inimig|alvo/i.test(s))w="foe";
      if(!w)w=sign>0?"self":"foe";
      (stats.length?stats:[]).forEach(st=>out.push({who:w,stat:st,n:sign*n,cap}));
    }
    if(out.length)return out;
    // forma "verbo ... STATS ... em N estágio(s)"
    const verb=/(aument\w*|elev\w*|ganh\w*|sobe|subir|raise[sd]?|boost\w*|increase[sd]?|reduz\w*|diminu\w*|abaix\w*|baix\w*|perde\w*|lower[sd]?|decrease[sd]?|drops?|cai)\b/i.exec(s);
    const amt=/em\s+(\d)\s+est[áa]gios?|by\s+(\d)\s+stages?|(\d)\s+est[áa]gios?|(\d)\s+stages?/i.exec(s);
    if(verb&&amt){
      const n=Number(amt[1]||amt[2]||amt[3]||amt[4]);
      const sign=/aument|elev|ganh|sobe|subir|raise|boost|increase/i.test(verb[1])?1:-1;
      const seg=s.slice(verb.index,amt.index+amt[0].length);
      const stats=[...new Set((seg.match(STAT_RE)||[]).map(statKey).filter(Boolean))];STAT_RE.lastIndex=0;
      let w=who;
      if(/do alvo|dos alvos|o alvo|dos inimigos|deles|do oponente|target|foe|opponent/i.test(seg))w="foe";
      if(/do usu[áa]rio|o usu[áa]rio|user|de si/i.test(seg))w="self";
      if(!w)w=sign>0?"self":"foe";
      // "aumenta a Speed e reduz a Defense": cada verbo com o próprio sinal
      const down=/(reduz\w*|diminu\w*|abaix\w*|baix\w*|lower[sd]?|decrease[sd]?)\b/i,dm=sign>0?down.exec(seg):null;
      const lost=new Set(dm?(seg.slice(dm.index).match(STAT_RE)||[]).map(statKey):[]);STAT_RE.lastIndex=0;
      const kept=new Set(dm?(seg.slice(0,dm.index).match(STAT_RE)||[]).map(statKey):[]);STAT_RE.lastIndex=0;
      stats.forEach(st=>{
        if(kept.size&&lost.has(st)&&!kept.has(st)){out.push({who:w,stat:st,n:-n,cap});return;}
        if(st==="all")["atk","def","spa","spd","spe"].forEach(x=>out.push({who:w,stat:x,n:sign*n,cap}));
        else out.push({who:w,stat:st,n:sign*n,cap});
      });
    }
    return out;
  }

  /* Golpes de dano que mexem nos atributos de QUEM USA (dados oficiais da PokéAPI).
     a=Attack d=Defense A=Sp.Atk D=Sp.Def s=Speed e=Evasão */
  const SELF_STAT={"steel wing":"d+1","rapid spin":"s+1","metal claw":"a+1","ancient power":"a+1d+1A+1D+1s+1","superpower":"a-1d-1","meteor mash":"a+1","overheat":"A-2","silver wind":"a+1d+1A+1D+1s+1","psycho boost":"A-2","hammer arm":"s-1","close combat":"d-1D-1","draco meteor":"A-2","leaf storm":"A-2","charge beam":"A+1","ominous wind":"a+1d+1A+1D+1s+1","flame charge":"s+1","fiery dance":"A+1","v-create":"d-1D-1s-1","diamond storm":"d+2","power-up punch":"a+1","dragon ascent":"d-1D-1","hyperspace fury":"d-1","ice hammer":"s-1","clanging scales":"d-1","fleur cannon":"A-2","clangorous soulblaze":"a+1d+1A+1D+1s+1","zippy zap":"e+1","aura wheel":"s+1","trailblaze":"s+1","aqua step":"s+1","esper wing":"s+1","torch song":"A+1","psyshield bash":"d+1","mystical power":"A+1","scale shot":"s+1d-1","headlong rush":"d-1D-1","armor cannon":"d-1D-1","make it rain":"A-1","spin out":"s-2"};
  const selfStages=name=>[...String(SELF_STAT[name]||"").matchAll(/([adADse])([+-]\d)/g)].map(m=>({who:"self",stat:{a:"atk",d:"def",A:"spa",D:"spd",s:"spe",e:"eva"}[m[1]],n:Number(m[2]),cap:null}));
  /* chance oficial do efeito: usada quando o texto diz só "tem chance de…", sem número */
  const OFF_CHANCE={};
  Object.entries({
    10:"acid|ancient power|aurora beam|blaze kick|blizzard|bone club|bubble|bubble beam|bug buzz|confusion|constrict|cross poison|earth power|ember|energy ball|extrasensory|fire blast|fire fang|fire punch|flame wheel|flamethrower|flare blitz|flash cannon|focus blast|freeze-dry|freezing glare|heat wave|hyper fang|ice beam|ice fang|ice punch|metal claw|ominous wind|play rough|poison tail|powder snow|psybeam|psychic|pyro ball|relic song|shadow bolt|shadow chill|shadow fire|signal beam|silver wind|sludge wave|steel wing|thunder fang|thunder punch|thunder shock|thunderbolt|volt tackle",
    30:"air slash|astonish|bite|body slam|bounce|discharge|double iron bash|dragon breath|floaty fall|force palm|freeze shock|gunk shot|headbutt|heart stamp|hurricane|ice burn|icicle crash|iron head|iron tail|lava plume|lick|mirror shot|moonblast|mud bomb|muddy water|needle arm|poison jab|poison sting|rock slide|rolling kick|scald|scorching sands|searing shot|secret power|sky attack|sludge|sludge bomb|snore|spark|splishy splash|steam eruption|steamroller|stomp|thunder|zing zap",
    20:"blue flare|bolt strike|crunch|dark pulse|dizzy punch|dragon rush|fiery wrath|liquidation|meteor mash|rock climb|shadow ball|shadow bone|shell side arm|strange steam|tri attack|twineedle|twister|water pulse|waterfall|zen headbutt",
    40:"night daze|seed flare|smog",
    50:"crush claw|diamond storm|fiery dance|leaf tornado|luster purge|mist ball|octazooka|poison fang|razor shell|rock smash|sacred fire",
    70:"charge beam"
  }).forEach(([c,l])=>l.split("|").forEach(n=>{OFF_CHANCE[n]=Number(c);}));

  const PROTECT=new Set(["protect","detect","spiky shield","king's shield","baneful bunker","silk trap","burning bulwark","obstruct","max guard"]);
  const HEAL50=new Set(["recover","roost","soft-boiled","slack off","synthesis","moonlight","morning sun","milk drink","heal order","shore up","lunar blessing","cpr"]);
  const POWDER=new Set(["sleep powder","poison powder","stun spore","spore","cotton spore","rage powder","powder","magic powder"]);
  const PRIORITY={
    "extreme speed":2,"first impression":2,"feint":2,"fake out":3,"upper hand":3,"quick guard":3,"wide guard":3,
    "protect":4,"detect":4,"endure":4,"spiky shield":4,"king's shield":4,"baneful bunker":4,"silk trap":4,"burning bulwark":4,"obstruct":4,
    "quick attack":1,"aqua jet":1,"mach punch":1,"bullet punch":1,"ice shard":1,"shadow sneak":1,"sucker punch":1,"accelerock":1,
    "jet punch":1,"vacuum wave":1,"water shuriken":1,"grassy glide":1,"thunderclap":1,"zippy zap":2,
    "ally switch":2,"mind partition":3,"baby-doll eyes":1,"beak blast":-3,"bide":1,"circle throw":-6,"crafty shield":3,"dragon tail":-6,"ion deluge":1,"magic coat":4,"shell trap":-3,"snatch":4,"teleport":-6,"vital throw":-1,"spotlight":3,
    "counter":-5,"mirror coat":-5,"revenge":-4,"avalanche":-4,"focus punch":-3,"roar":-6,"whirlwind":-6,"trick room":-7,"follow me":2,"rage powder":2,"spotlight":3,"helping hand":5
  };
  /* Golpes clássicos cujo texto na ficha às vezes é só narrativo */
  const KNOWN={
    "swords dance":{stages:[{who:"self",stat:"atk",n:2}]},"nasty plot":{stages:[{who:"self",stat:"spa",n:2}]},
    "dragon dance":{stages:[{who:"self",stat:"atk",n:1},{who:"self",stat:"spe",n:1}]},"calm mind":{stages:[{who:"self",stat:"spa",n:1},{who:"self",stat:"spd",n:1}]},
    "bulk up":{stages:[{who:"self",stat:"atk",n:1},{who:"self",stat:"def",n:1}]},"quiver dance":{stages:[{who:"self",stat:"spa",n:1},{who:"self",stat:"spd",n:1},{who:"self",stat:"spe",n:1}]},
    "agility":{stages:[{who:"self",stat:"spe",n:2}]},"iron defense":{stages:[{who:"self",stat:"def",n:2}]},"harden":{stages:[{who:"self",stat:"def",n:1}]},
    "growl":{stages:[{who:"foe",stat:"atk",n:-1}]},"leer":{stages:[{who:"foe",stat:"def",n:-1}]},"tail whip":{stages:[{who:"foe",stat:"def",n:-1}]},
    "string shot":{stages:[{who:"foe",stat:"spe",n:-2}]},"sand attack":{stages:[{who:"foe",stat:"acc",n:-1}]},"double team":{stages:[{who:"self",stat:"eva",n:1}]},
    "screech":{stages:[{who:"foe",stat:"def",n:-2}]},"charm":{stages:[{who:"foe",stat:"atk",n:-2}]},"scary face":{stages:[{who:"foe",stat:"spe",n:-2}]},
    "thunder wave":{status:[{who:"foe",st:"par",chance:100}]},"toxic":{status:[{who:"foe",st:"tox",chance:100}]},"will-o-wisp":{status:[{who:"foe",st:"brn",chance:100}]},
    "hypnosis":{status:[{who:"foe",st:"slp",chance:100}]},"sleep powder":{status:[{who:"foe",st:"slp",chance:100}]},"spore":{status:[{who:"foe",st:"slp",chance:100}]},
    "stun spore":{status:[{who:"foe",st:"par",chance:100}]},"poison powder":{status:[{who:"foe",st:"psn",chance:100}]},"confuse ray":{status:[{who:"foe",st:"cnf",chance:100}]},
    "supersonic":{status:[{who:"foe",st:"cnf",chance:100}]},"swagger":{status:[{who:"foe",st:"cnf",chance:100}],stages:[{who:"foe",stat:"atk",n:2}]},
    "focus energy":{selfCrit:2},"rest":{rest:true},"haze":{haze:true},"toxic spikes":{hazard:"tspikes"},
    "close combat":{stages:[{who:"self",stat:"def",n:-1},{who:"self",stat:"spd",n:-1}]},"superpower":{stages:[{who:"self",stat:"atk",n:-1},{who:"self",stat:"def",n:-1}]},
    "draco meteor":{stages:[{who:"self",stat:"spa",n:-2}]},"overheat":{stages:[{who:"self",stat:"spa",n:-2}]},"leaf storm":{stages:[{who:"self",stat:"spa",n:-2}]}
  };

  /* Efeitos oficiais que o texto da ficha às vezes não diz (dados da PokéAPI). Só entram se o texto não deu outro número. */
  const RECUO={"brave bird":33,"double-edge":33,"flare blitz":33,"head charge":25,"head smash":50,"light of ruin":50,"submission":25,"take down":25,"volt tackle":33,"wild charge":25,"wood hammer":33,"wave crash":33};
  const FURIA_CNF=new Set(["outrage","thrash","petal dance","raging fury"]);
  const DA_STATUS={"bounce":["par",30],"buzzy buzz":["par",100],"freeze-dry":["frz",10],"sizzly slide":["brn",100],"splishy splash":["par",30],"toxic thread":["psn",100],"combat torque":["par",30],"blazing torque":["brn",30],"noxious torque":["psn",30],"magical torque":["cnf",30],"wildbolt storm":["par",20],"sandsear storm":["brn",20],"malignant chain":["tox",50],"axe kick":["cnf",30]};
  const DA_FLINCH={"double iron bash":30,"floaty fall":30,"wicked torque":0,"triple arrows":30};
  const DA_ESTAGIO={"hyperspace fury":[["self","def",-1]],"shift gear":[["self","atk",1],["self","spe",2]],"sweet scent":[["foe","eva",-2]],"zippy zap":[["self","eva",1]],"springtide storm":[["foe","atk",-1,30]],"bleakwind storm":[["foe","spe",-1,30]],"toxic thread":[["foe","spe",-1]]};
  const CRIT_ALTO=new Set(["razor wind","sky attack","snipe shot"]);
  /* golpes que mudam de Power por conta própria: o "dobra" do texto não entra duas vezes (ver arena-efeitos-v8.js) */
  /* Golpes de vários acertos oficiais. "2–5" segue a regra do Heaven & Hell:
     3 acertos fixos, 5 no Crítico Natural (Skill Link, Loaded Dice e afins: 5).
     perHit: Power de cada acerto quando ele muda (Triple Axel, Triple Kick). */
  const MULTI={
    "arm thrust":[2,5],"barrage":[2,5],"bone rush":[2,5],"bullet seed":[2,5],"comet punch":[2,5],"double slap":[2,5],"fury attack":[2,5],
    "fury swipes":[2,5],"icicle spear":[2,5],"pin missile":[2,5],"rock blast":[2,5],"scale shot":[2,5],"spike cannon":[2,5],"tail slap":[2,5],
    "water shuriken":[2,5],"bonemerang":[2,2],"double hit":[2,2],"double iron bash":[2,2],"double kick":[2,2],"dragon darts":[2,2],
    "dual chop":[2,2],"dual wingbeat":[2,2],"gear grind":[2,2],"tachyon cutter":[2,2],"twin beam":[2,2],"twineedle":[2,2],
    "surging strikes":[3,3],"triple dive":[3,3],"population bomb":[1,10],
    "triple axel":[3,3,[20,40,60]],"triple kick":[3,3,[10,20,30]]
  };
  /* Golpes com mecânica própria (Arena): o motor lê fx.mech */
  const SEMI_HIT={fly:{"thunder":1,"hurricane":1,"gust":2,"twister":2,"sky uppercut":1,"smack down":1,"thousand arrows":1},
    dig:{"earthquake":2,"magnitude":2,"fissure":1},dive:{"surf":2,"whirlpool":2},phantom:{}};
  const MECH={
    // dois turnos com invulnerabilidade
    "fly":{semi:"fly",say:"voou bem alto!"},"bounce":{semi:"fly",say:"saltou bem alto!"},"sky drop":{semi:"fly",say:"subiu aos céus!"},
    "dig":{semi:"dig",say:"cavou um buraco!"},"dive":{semi:"dive",say:"mergulhou fundo!"},
    "phantom force":{semi:"phantom",breakProtect:true,say:"sumiu de vista!"},"shadow force":{semi:"phantom",breakProtect:true,say:"sumiu nas sombras!"},
    // dois turnos sem invulnerabilidade
    "solar beam":{charge:true,skipIn:"sun",say:"absorveu luz!"},"solar blade":{charge:true,skipIn:"sun",say:"absorveu luz!"},
    "sky attack":{charge:true,say:"foi envolto por uma luz forte!"},"razor wind":{charge:true,say:"criou um redemoinho!"},
    "skull bash":{charge:true,chargeStage:{stat:"def",n:1},say:"abaixou a cabeça!"},"meteor beam":{charge:true,chargeStage:{stat:"spa",n:1},say:"juntou energia cósmica!"},
    "electro shot":{charge:true,skipIn:"rain",chargeStage:{stat:"spa",n:1},say:"juntou eletricidade!"},
    "freeze shock":{charge:true,say:"ficou coberto de gelo!"},"ice burn":{charge:true,say:"ficou coberto de ar congelante!"},
    "geomancy":{charge:true,say:"absorveu energia!",selfStages:[{stat:"spa",n:2},{stat:"spd",n:2},{stat:"spe",n:2}]},
    // precisa recarregar
    "hyper beam":{recharge:true},"giga impact":{recharge:true},"blast burn":{recharge:true},"hydro cannon":{recharge:true},"frenzy plant":{recharge:true},
    "rock wrecker":{recharge:true},"roar of time":{recharge:true},"prismatic laser":{recharge:true},"eternabeam":{recharge:true},"meteor assault":{recharge:true},
    // só funcionam contra a ação do alvo
    "sucker punch":{needFoeAttack:true},"thunderclap":{needFoeAttack:true},"upper hand":{needFoePriority:true,flinch:100},
    "feint":{breakProtect:true,needFoeProtect:false},"fake out":{firstTurn:true,flinch:100},"first impression":{firstTurn:true},
    "focus punch":{focus:true},"bide":{charge:true,bide:true,say:"está aguentando os golpes!"},
    "future sight":{futuro:true},"doom desire":{futuro:true},
    "hyper drill":{breakProtect:true},"mighty cleave":{breakProtect:true},"hyperspace fury":{breakProtect:true},"hyperspace hole":{breakProtect:true},
    // custam a própria vida
    "explosion":{selfKO:true},"self-destruct":{selfKO:true},"misty explosion":{selfKO:true},
    "memento":{selfKO:true,foeStages:[{stat:"atk",n:-2},{stat:"spa",n:-2}]},
    "revival blessing":{revival:true},
    "healing wish":{selfKO:true,healWish:true},"lunar dance":{selfKO:true,healWish:true},
    "final gambit":{selfKO:true,gambit:true},
    "curse":{curse:true},"belly drum":{bellyDrum:true},"substitute":{substitute:true},"destiny bond":{destiny:true},"perish song":{perish:true},
    "mind blown":{halfCost:true},"steel beam":{halfCost:true},"chloroblast":{halfCost:true},
    "endure":{endure:true},"pain split":{painSplit:true},"endeavor":{endeavor:true},
    // dano fixo e nocaute
    "seismic toss":{fixed:"level"},"night shade":{fixed:"level"},"dragon rage":{fixed:40},"sonic boom":{fixed:20},"psywave":{fixed:"psywave"},
    "super fang":{fixed:"half"},"ruination":{fixed:"half"},"nature's madness":{fixed:"half"},
    "fissure":{ohko:true},"guillotine":{ohko:true},"horn drill":{ohko:true},"sheer cold":{ohko:true},
    // Power variável
    "reversal":{power:"reversal"},"flail":{power:"reversal"},"eruption":{power:"hpHigh"},"water spout":{power:"hpHigh"},"dragon energy":{power:"hpHigh"},
    "stored power":{power:"boosts"},"power trip":{power:"boosts"},"acrobatics":{power:"acrobatics"},"brine":{power:"brine"},
    "weather ball":{power:"weather"},"knock off":{knockOff:true},"metal burst":{metalBurst:true},
    // efeitos no alvo
    "taunt":{taunt:true},"encore":{encore:true},"disable":{disable:true},"leech seed":{leechSeed:true},"yawn":{yawn:true},
    "trick":{swapItems:true},"switcheroo":{swapItems:true},"thief":{stealItem:true},"covet":{stealItem:true},
    "roar":{phaze:true},"whirlwind":{phaze:true},"dragon tail":{phaze:true},"circle throw":{phaze:true},
    "u-turn":{pivot:true},"volt switch":{pivot:true},"flip turn":{pivot:true},"teleport":{pivot:true},
    "parting shot":{pivot:true,foeStages:[{stat:"atk",n:-1},{stat:"spa",n:-1}]},"sweet contempt":{pivot:true,foeStages:[{stat:"def",n:-1},{stat:"spd",n:-1}]},"baton pass":{pivot:true,baton:true},"shed tail":{pivot:true,shedTail:true},
    "sleep talk":{sleepTalk:true},"snore":{snore:true},"wish":{wish:true},
    // campo
    "trick room":{trickRoom:true},"tailwind":{tailwind:true},"reflect":{screen:"reflect"},"light screen":{screen:"light"},"aurora veil":{screen:"veil"},
    "brick break":{breakScreens:true},"psychic fangs":{breakScreens:true},"raging bull":{breakScreens:true},
    "stealth rock":{hazard:"rocks"},"spikes":{hazard:"spikes"},"sticky web":{hazard:"web"},
    "stone axe":{deixa:"rocks"},"ceaseless edge":{deixa:"spikes"},
    "rapid spin":{clearHazards:"self"},"mortal spin":{clearHazards:"self"},"defog":{clearHazards:"both",clearFoeScreens:true},
    "tidy up":{clearHazards:"both",selfStages:[{stat:"atk",n:1},{stat:"spe",n:1}]},
    "smack down":{grounds:true},"thousand arrows":{grounds:true},"growth":{growth:true},
    // batalha em dupla
    "follow me":{follow:"all"},"rage powder":{follow:"powder"},"spotlight":{follow:"all"},"helping hand":{help:true},"wide guard":{guard:"wide"},"quick guard":{guard:"quick"}
  };

  /* Nomes vindos do PokéAPI chegam sem apóstrofo e sem hífen ("kings-shield" vira
     "Kings Shield", "u-turn" vira "U Turn"). canon() devolve a chave das tabelas. */
  const flat=s=>String(s||"").replace(/['’‘`´]/g,"").replace(/[-\s]+/g," ").trim();
  const HIFEN=new Set(["lock-on","topsy-turvy","trick-or-treat","mud-slap","wake-up slap","freeze-dry","power-up punch","baby-doll eyes","double-edge","x-scissor","v-create","multi-attack","forest's curse","land's wrath","self-destruct","will-o-wisp","soft-boiled"]);
  let ALIAS=null;
  function canon(s){
    const k=key(String(s||"").replace(/[’‘`´]/g,"'"));
    if(!ALIAS){ALIAS=new Map();for(const t of [PROTECT,POWDER,new Set(Object.keys(PRIORITY)),new Set(Object.keys(KNOWN)),new Set(Object.keys(MULTI)),new Set(Object.keys(MECH)),HIFEN,new Set(Object.keys(WEATHER_MOVES)),new Set(Object.keys(TERRAIN_MOVES)),...Object.values(SEMI_HIT).map(o=>new Set(Object.keys(o)))])for(const x of t)if(flat(x)!==x)ALIAS.set(flat(x),x);}
    return ALIAS.get(flat(k))||k;
  }
  /* Golpe exclusivo: mecânica escolhida no formulário (move.mechanic) ou escrita
     no texto ("cava e ataca no próximo turno", "fica invulnerável", "precisa
     recarregar", "volta para a Poké Ball depois de atacar"). */
  const MECHANICS={
    "semi-dig":{semi:"dig",say:"se escondeu debaixo da terra!"},"semi-fly":{semi:"fly",say:"subiu bem alto!"},
    "semi-dive":{semi:"dive",say:"mergulhou fundo!"},"semi-phantom":{semi:"phantom",say:"sumiu de vista!"},
    "charge":{charge:true,say:"está se preparando!"},"recharge":{recharge:true},"pivot":{pivot:true},
    "first-turn":{firstTurn:true},"self-ko":{selfKO:true},"foe-attack":{needFoeAttack:true}
  };
  function mechFromMove(move,text,cat){
    const pick=String(move?.mechanic||"");
    if(pick&&MECHANICS[pick])return {...MECHANICS[pick],custom:true};
    const T=String(text||"");if(!T)return null;
    const later=/pr[óo]xim[oa] (?:turno|rodada)|turno seguinte|segundo turno|next turn|second turn|following turn|ataca(?:r)? depois|hits? (?:on the )?next/i.test(T);
    const hide=/invulner|dodg\w* all|evita todos|esquiva\w*[^.]*(?:todos|qualquer)|n[ãa]o pode ser (?:atingid|alvo)|fora de alcance|desaparece|some de vista|vanish|disappear|\bdigs?\b|\bcava\b|burrow|enterra|esconde|hides?\b|flies up|voa (?:bem )?alto|sobe aos c[ée]us|mergulha|dives? (?:under|deep)/i.test(T);
    if(cat!=="status"&&later&&hide){
      const k=/\bdigs?\b|\bcava\b|burrow|enterra|underground|subterr|terra|ch[ãa]o|under(?:neath)? a|debaixo d[oa] (?:arbusto|ch[ãa]o|terra)|bush|arbust/i.test(T)?"dig"
        :/flies|voa|c[ée]u|\bsky\b|\bar\b|altura|high up/i.test(T)?"fly"
        :/mergulh|dives?|underwater|debaixo d'[áa]gua|submers/i.test(T)?"dive":"phantom";
      return {...MECHANICS["semi-"+k],custom:true};
    }
    if(cat!=="status"&&later&&/carrega|concentra|acumula energia|prepara|absorve|charges?|gathers?|builds? up|primeiro turno|first turn/i.test(T)&&/ataca|dispara|libera|attacks?|strikes?|unleash|hits?/i.test(T))return {...MECHANICS.charge,custom:true};
    if(/(?:precisa|deve|tem que|must)\s+(?:descansar|recarregar|recharge|rest)|n[ãa]o pode agir no (?:pr[óo]ximo|turno seguinte)|perde o pr[óo]ximo turno|cannot move next turn/i.test(T))return {...MECHANICS.recharge,custom:true};
    if(/(?:volta|retorna|recua) para a pok[eé] ?ball|(?:troca|switch(?:es)? out)[^.]*(?:ap[óo]s|depois de|after) (?:atacar|attacking|o ataque)|(?:ap[óo]s|depois de|after) (?:atacar|attacking)[^.]*(?:troca|switch)/i.test(T))return {...MECHANICS.pivot,custom:true};
    return null;
  }
  /* textos do GM: arena-leitor-v8.js lê o que os padrões daqui não alcançam */
  const LEITOR=()=>typeof module!=="undefined"&&module.exports?require("./arena-leitor-v8.js"):(typeof window!=="undefined"?window:globalThis).hhLeitor;
  const propria=k=>!!(SPECIAL[k]||OFFICIAL[k]||DOMAINS[k]||CONVERT[k]||FORCA[k]||CORRIGE[k]||/^(protosynthesis|quark drive|adaptability|technician|tough claws|mega launcher|contrary|simple)$/.test(k));
  /* golpes próprios de Elysius: a regra está em arena-efeitos-v8.js, o texto não é lido */
  const DOS_LIDERES={"royal decree":{},"magical terrain":{},/* Enormash: a chance muda com o peso do alvo */ "caustic avalanche":{status:[{who:"foe",st:"tox",chance:25}]},"tectonic ruin":{},biorelay:{},"high noon burst":{hits:{min:2,max:6}},"mossy barrier":{priority:2},
    /* time do Sunny */ "echo resonance":{sound:true},"tectonic shell":{},"calm current":{},"aqua shuriken final form":{priority:1},"sweet contempt":{},
    /* Skordragon: o Toxic que o alvo já tem soma no dano (no motor) */ "tyrant stinger":{status:[{who:"foe",st:"tox",chance:100}]}};
  /* ---------- categorias do golpe: contato, soco, corte… ----------
     Vêm do registro oficial; num golpe da mesa, do nome. A lista "tags" do golpe manda em tudo: "Corte" liga, "Sem corte" desliga. */
  const MARCAS=[["contato","Contato"],["soco","Soco"],["corte","Corte"],["mordida","Mordida"],["som","Som"],["pulso","Pulso"],["vento","Vento"],["danca","Dança"],["bola","Bola e bomba"],["po","Pó"]];
  const MARCA_L={soco:"comet punch|mega punch|fire punch|ice punch|thunder punch|dizzy punch|mach punch|dynamic punch|focus punch|meteor mash|shadow punch|sky uppercut|hammer arm|drain punch|bullet punch|power up punch|ice hammer|plasma fists|double iron bash|wicked blow|surging strikes|jet punch|headlong rush|rage fist",
    mordida:"bite|hyper fang|crunch|poison fang|thunder fang|ice fang|fire fang|psychic fangs|jaw lock|fishious rend",
    corte:"aerial ace|air cutter|air slash|aqua cutter|behemoth blade|bitter blade|ceaseless edge|cross poison|cut|fury cutter|kowtow cleave|leaf blade|mighty cleave|night slash|population bomb|psyblade|psycho cut|razor leaf|razor shell|sacred sword|secret sword|slash|solar blade|stone axe|tachyon cutter|x scissor",
    som:"growl|roar|sing|supersonic|screech|snore|perish song|heal bell|uproar|hyper voice|metal sound|grass whistle|howl|bug buzz|chatter|round|echoed voice|relic song|snarl|noble roar|disarming voice|parting shot|boomburst|confide|sparkling aria|clanging scales|clangorous soulblaze|clangorous soul|overdrive|eerie spell|torch song|alluring voice|psychic noise",
    pulso:"water pulse|aura sphere|dark pulse|dragon pulse|heal pulse|origin pulse|terrain pulse",
    vento:"air cutter|bleakwind storm|blizzard|fairy wind|gust|heat wave|hurricane|icy wind|petal blizzard|sandsear storm|sandstorm|springtide storm|tailwind|twister|whirlwind|wildbolt storm",
    danca:"swords dance|petal dance|feather dance|teeter dance|dragon dance|lunar dance|quiver dance|fiery dance|revelation dance|clangorous soul|aqua step|victory dance",
    bola:"egg bomb|barrage|sludge bomb|octazooka|zap cannon|shadow ball|mist ball|ice ball|weather ball|bullet seed|rock blast|gyro ball|aura sphere|seed bomb|focus blast|energy ball|mud bomb|rock wrecker|magnet bomb|electro ball|acid spray|searing shot|pollen puff|beak blast|pyro ball|syrup bomb",
    po:"poison powder|stun spore|sleep powder|spore|cotton spore|rage powder|powder|magic powder"};
  const MARCA_E={soco:"sucker punch",mordida:"super fang|bug bite",corte:"razor wind|swords dance|precipice blades|behemoth bash",som:"roar of time",pulso:"eerie impulse|aura wheel",vento:"razor wind|silver wind|leaf storm|magma storm|ominous wind|storm throw|diamond storm|splintered stormshards|max hailstorm|max wyrmwind|max mindstorm|tera starstorm",danca:"rain dance",bola:"spike cannon|hydro cannon|flash cannon|seed flare|fleur cannon|dynamax cannon|astral barrage|barb barrage|population bomb|armor cannon",po:"powder snow"};
  const MARCA_RX={soco:/punch|\bfists?\b/,mordida:/\bbite\b|\bfangs?\b|crunch|\bjaws?\b|chomp/,corte:/slash|\bcut\b|blade|\bswords?\b|scissor|razor|cutter|cleave|\baxe\b|tachyon|behemoth/,som:/\bsound|\bsong\b|\bvoice\b|\bnoise\b|snarl|uproar|howl|\broar\b|scream|screech|boomburst|chatter/,pulso:/\bpulse\b|\baura\b/,vento:/\bgust\b|\bwind\b|storm\b|hurricane|heat wave|twister|blizzard|tornado/,danca:/\bdance\b/,bola:/\bballs?\b|\bbombs?\b|cannon|barrage|\bbullet seed\b/,po:/powder|spore/};
  const plano=s=>key(s).replace(/['-]/g," ").replace(/\s+/g," ").trim(),conj=s=>new Set(s.split("|"));for(const o of [MARCA_L,MARCA_E])for(const k in o)o[k]=conj(o[k]);
  const SEM_CONTATO=conj("pay day|poison sting|twineedle|pin missile|razor leaf|rock throw|earthquake|fissure|self destruct|egg bomb|bone club|spike cannon|barrage|sky attack|explosion|bonemerang|rock slide|bone rush|present|sacred fire|magnitude|beat up|secret power|rock tomb|sand tomb|bullet seed|icicle spear|rock blast|natural gift|feint|metal burst|fling|seed bomb|ice shard|psycho cut|rock wrecker|gunk shot|magnet bomb|stone edge|attack order|smack down|bulldoze|freeze shock|icicle crash|fusion bolt|petal blizzard|diamond storm|thousand arrows|thousand waves|lands wrath|precipice blades|hyperspace fury|spirit shackle|leafage|beak blast|shadow bone|sappy seed|dragon darts|drum beating|pyro ball|aura wheel|grav apple|meteor assault|scale shot|poltergeist|glacial lance|raging fury|mountain gale|barb barrage|triple arrows|last respects|order up|salt cure|flower trick|gigaton hammer|aqua cutter|blazing torque|wicked torque|noxious torque|combat torque|magical torque|ivy cudgel"),CONTATO_ESP=conj("petal dance|trump card|wring out|grass knot|draining kiss|infestation|electro drift");
  const MARCA_P={contato:"contato(?: fisico)?|contact",soco:"soco|punho|punch",corte:"corte|cortantes?|laminas?|slicing",mordida:"mordida|bite|biting",som:"som|sonor[oa]|sound",pulso:"pulso|pulse|aura",vento:"vento|wind",danca:"danca|dance",bola:"bola e bomba|bola|bomba|ball|bomb|projetil|bola ou bomba",po:"po|powder"};
  const marcaDe=t=>{const x=plano(String(t).split("/")[0]).replace(/^(?:tambem )?de /,""),n=/^(?:sem|nao faz|nao e de|nao e) /.exec(x),y=n?x.slice(n[0].length):x;for(const [k] of MARCAS)if(new RegExp("^(?:"+MARCA_P[k]+")$").test(y))return [k,!n];return null;};
  /* "É um golpe de corte.", "Não faz contato.": a descrição também diz a categoria */
  const fraseMarca=q=>{const t=String(q||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[.!]\s*$/,"").split(":")[0].trim(),so=/^[a-z ,]+$/.test(t)&&t.split(/,| e (?!bomba)/).map(marcaDe);if(so&&so.length&&so.every(Boolean))return so;
    const m=/^(?:(?:este|esse|o) (?:golpe|move|ataque) )?(?:tambem )?(nao )?(?:e|faz|conta como|e considerado|considerado)(?: tambem)?(?: um| uma)?(?: (?:golpe|move|ataque))?(?: de| do tipo)? ([a-z ,]+?)$/.exec(t);if(!m)return null;const L=m[2].split(/,| e (?!bomba)/).map(marcaDe);return L.length&&L.every(Boolean)?L.map(([k,v])=>[k,v&&!m[1]]):null;};
  const MC=new Map();
  function marcas(move){
    if(!move)return new Set();const cat=String(move.category||"").toLowerCase(),nome=plano(canon(move.zBase||move.name)),txt=String(move.desc||move.description||move.text||""),ck=[nome,cat,move.zBase?1:0,(move.tags||[]).join(","),txt].join("\u0001");
    const g=MC.get(ck);if(g)return g;const o=new Set(),st=cat==="status",liga=(k,v)=>v?o.add(k):o.delete(k);
    if(!st&&(cat==="physical"?!SEM_CONTATO.has(nome)||!!move.zBase:CONTATO_ESP.has(nome)&&!move.zBase))o.add("contato");
    if(!move.zBase){
      for(const k in MARCA_L)if(MARCA_L[k].has(nome)||MARCA_RX[k].test(nome)&&!MARCA_E[k].has(nome))o.add(k);
      const t=txt.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
      if(/\bmove de som\b/.test(t))o.add("som");
      for(const q of t.split(/[.;\n]+/))(fraseMarca(q)||[]).forEach(([k,v])=>liga(k,v));
      for(const x of move.tags||[]){const m=marcaDe(x);if(m)liga(m[0],m[1]);}
    }
    if(MC.size>900)MC.clear();MC.set(ck,o);return o;
  }
  const marca=(move,k)=>marcas(move).has(k);
  function parseMove(move){
    const name=canon(move?.name);
    const minha=DOS_LIDERES[name],inteiro=minha?"":String(move?.desc||move?.description||""),lido=inteiro.trim()&&name&&move.name!=="§"?LEITOR()?.regrasDe("golpe",{name:move.name,type:move.type,category:move.category,power:move.power,text:inteiro}):null;
    const text=lido?lido.texto:inteiro;
    const cat=String(move?.category||"").toLowerCase();
    const fx={stages:[],status:[],flinch:0,drain:0,heal:0,recoil:0,weather:null,hits:null,critStage:0,selfCrit:0,
      protect:PROTECT.has(name),firstTurnOnly:false,falseSwipe:false,counter:null,doubleIf:[],hazard:null,
      powder:marca(move,"po"),sound:marca(move,"som")||/\bmove de som\b|sound/i.test(text),contact:marca(move,"contato"),priority:0,
      field:null,haze:false,rest:false,neverMiss:false,special:[]};
    const offChance=Math.min(100,Number(move?.effectChance)||0)||OFF_CHANCE[name]||0;
    // "tem chance de" sem número: chance da ficha ou a oficial, nunca 100%
    const chance=s=>{const c=chanceIn(s);return c===100&&cat!=="status"&&offChance&&!/\d\s*%/.test(s)&&/chance|probabilidade|\bpode\b|\bmay\b/i.test(s)?offChance:c;};
    // prioridade
    const pm=/prioridade\s*([+\-−–])\s*(\d)/i.exec(text)||/priority\s*([+\-−–])\s*(\d)/i.exec(text);
    fx.priority=pm?(pm[1]==="+"?1:-1)*Number(pm[2]):(PRIORITY[name]||0);
    if(cat!=="status"&&/chance maior de (?:acerto )?cr[íi]tico/i.test(text))fx.critStage=Math.max(fx.critStage,1);
    if(HEAL50.has(name))fx.heal=50;
    if(name==="life dew"||name==="jungle healing")fx.heal=25;
    if(WEATHER_MOVES[name])fx.weather={kind:WEATHER_MOVES[name],turns:5};
    if(TERRAIN_MOVES[name]){fx.terrain={kind:TERRAIN_MOVES[name],turns:5};fx.stages=[];fx.status=[];}
    for(const s of sentences(text)){
      const low=s.toLowerCase();
      if(/prioridade|priority/i.test(s)&&!/estágio|stage|chance|dano|power|poder/i.test(s.replace(/prioridade\s*[+\-−–]\s*\d/i,"")))continue;
      // crítico
      if(/taxa de cr[ií]tico|cr[ií]tico aumentad|critical hit ratio|high critical/i.test(s)){
        const n=/(\d)\s*est[áa]gios?/i.exec(s);const v=n?Number(n[1]):1;
        if(cat==="status"){if(/aumenta a taxa|usu[áa]rio|at[ée] sair|raises?/i.test(s))fx.selfCrit=Math.max(fx.selfCrit,v);}
        else fx.critStage=Math.max(fx.critStage,v);
        continue;
      }
      // clima
      const wk=weatherKey(s);
      if(wk&&/invoca|cria|ativa|summons?|causa|inicia|por\s+\d+\s+turnos/i.test(s)&&!/durante|enquanto|se estiver|while|during/i.test(s)){
        const t=/(\d+)\s*(?:turnos|rodadas|turns)/i.exec(s);fx.weather={kind:wk,turns:t?Number(t[1]):5};continue;
      }
      // armadilhas
      if(/espinhos venenosos|toxic spikes/i.test(s)){fx.hazard="tspikes";continue;}
      // vários acertos
      if(!fx.hits){
        const hm=/(\d{1,2})\s*(?:a|-|–|ou|to)\s*(\d{1,2})\s*(?:acertos|vezes|hits|golpes|times|sementes|agulhas|espinhos|pedras|ataques)/i.exec(s);
        const hf=/(\d)\s*acertos fixos|(\d)\s*hits?\b|(?:ataca|acerta|atinge|golpeia|chuta|bate)\s+(?:o alvo\s+)?(\d+)\s+vezes|(\d+)\s+vezes\s+seguidas|(?:hits|strikes)\s+(?:the target\s+)?(\d+)\s+times|(?:duas|two) vezes|\btwice\b|(?:tr[êe]s|three) vezes/i.exec(s);
        if(hm&&Number(hm[2])>=2&&Number(hm[2])<=10)fx.hits={min:Number(hm[1]),max:Number(hm[2])};
        else if(hf){const n=Number(hf[1]||hf[2]||hf[3]||hf[4]||hf[5]||(/tr[êe]s|three/i.test(hf[0])?3:2));if(n>=2&&n<=10)fx.hits={min:n,max:n};}
      }
      // primeiro turno
      // só quando o texto restringe o uso (Fake Out); "cava no primeiro turno" (Dig) não conta
      if(/(?:s[óo]|apenas|somente)[^.]{0,40}primeiro turno|primeiro turno (?:em campo|ap[óo]s entrar|depois de entrar)|only (?:works|be used)[^.]{0,30}first turn|first turn (?:out|after)/i.test(s))fx.firstTurnOnly=true;
      // false swipe
      if(/pelo menos 1 de hp|leaves the target with at least 1|n[ãa]o consegue derrotar/i.test(s))fx.falseSwipe=true;
      // counter / mirror coat
      if(/devolve|returns? .*(dano|damage)/i.test(s)){fx.counter=/especial|special/i.test(s)?"special":/f[íi]sico|physical/i.test(s)?"physical":"any";continue;}
      // power em dobro
      if(/(poder|power)[^.]*dobra|dobra[^.]*(poder|power)|double[sd]? (?:in )?power/i.test(s)){
        const sts=statusKeys(s);
        if(/alvo estiver com|target is|se o alvo tiver|alvo com/i.test(s)&&sts.length)fx.doubleIf.push({cond:"targetStatus",st:sts});
        else if(/j[áa] recebeu dano|already (?:taken|been) damage/i.test(s))fx.doubleIf.push({cond:"targetHurt"});
        else if(/foi derrotado|fainted/i.test(s))fx.doubleIf.push({cond:"allyFainted"});
        else if(/uso consecutivo|consecutiv/i.test(s))fx.doubleIf.push({cond:"consecutive"});
        else if(/usu[áa]rio (?:estiver|tiver)? ?(?:com )?(?:status|condi)|user is (?:burned|poisoned|paralyzed)/i.test(s))fx.doubleIf.push({cond:"userStatus"});
        continue;
      }
      // dreno e cura
      const dr=/(?:recupera|cura|drena|restaura|recebe de volta)\w*\s+(\d+)\s*%\s*(?:do|de)\s+(?:todo\s+o\s+)?dano|recovers?\s+(\d+)\s*%\s*of the damage|(?:recupera|cura|drena)\w*\s+(metade|half|tr[êe]s quartos|3\/4)\s+do dano|(?:restores?|heals?)\s+(?:the user\s+)?(?:by\s+)?(half|75%)\s+(?:of\s+)?the damage/i.exec(s);
      if(dr){const w=String(dr[3]||dr[4]||"").toLowerCase();fx.drain=w?(/tr[êe]s|3\/4|75/.test(w)?75:50):Number(dr[1]||dr[2]);continue;}
      const hl=/(?:recupera|cura|restaura|heals?|restores?)\s+(?:at[ée]\s+)?(\d+)\s*%\s*(?:do|of)?\s*(?:seu\s+)?(?:hp|vida)/i.exec(s)||/(?:recupera|cura|restaura)\s+(metade)\s+(?:do|de)\s+(?:seu\s+)?(?:hp|vida)/i.exec(s);
      if(hl&&cat==="status"){fx.heal=hl[1]==="metade"?50:Number(hl[1]);continue;}
      const rc=/(?:recebe|sofre|takes?)\s+(\d+)\s*%\s*(?:do dano|of the damage)[^.]*(?:recuo|recoil)?|(?:recuo|recoil)[^.]*?(\d+)\s*%|(\d)\/(\d)\s+do dano[^.]*recuo/i.exec(s);
      if(rc){fx.recoil=rc[3]?Math.round(100*Number(rc[3])/Number(rc[4])):Number(rc[1]||rc[2]);continue;}
      // regras reworkadas: Swords Dance / Iron Defense
      if(/(?:pr[óo]ximo|primeiro) (?:move|golpe|ataque)[^.]*(?:dobro|2×|2x)|double[sd]? the damage of the next/i.test(s)){fx.nextDouble=/f[íi]sico|physical/i.test(s)?"physical":/especial|special/i.test(s)?"special":"any";continue;}
      if(/(?:reduz|corta)[^.]*(?:50\s*%|metade)[^.]*pr[óo]ximo dano|pr[óo]ximo dano[^.]*(?:metade|50\s*%)/i.test(s)){fx.nextHalf=true;continue;}
      // nunca erra
      if(/nunca erra|never misses|n[ãa]o erra/i.test(s))fx.neverMiss=true;
      // frases condicionais ("se o usuário ficar Incapacitado por Sleep… o efeito é perdido")
      // descrevem o que quebra o golpe, não um status que ele causa
      const cond=/se o usu[áa]rio (?:ficar|for|estiver|sofrer)|antes de atacar|efeito [ée] perdido|perde o efeito|o efeito termina/i.test(s);
      // flinch
      if(!cond&&/flinch|hesitar|recuar de medo|vacilar/i.test(s)&&!/imune|immune/i.test(s)){fx.flinch=Math.max(fx.flinch,chance(s));}
      // status
      const sts=statusKeys(s);
      if(sts.length&&!cond&&!/imune|immune|remove|cura |cures?|se o alvo estiver|if the target is|usu[áa]rio estiver|alvo com|enquanto/i.test(s)){
        const ch=chance(s);
        const self=/usu[áa]rio (?:then |depois |ent[ãa]o |tamb[ée]m |will )*(?:fica|adormece|dorme|becomes?)|user (?:then |also |will )*(?:falls? asleep|becomes?)|(?:deixa|deixando|confunde|confundindo|confus(?:es?|ing)) (?:then )?(?:o|the) (?:pr[óo]prio )?(?:usu[áa]rio|user)|(?:causa|inflig|aplica)[^.]*\b(?:no|ao) (?:pr[óo]prio )?usu[áa]rio/i.test(s);
        sts.forEach(st=>{if(!(st==="psn"&&/toxic/i.test(name)))fx.status.push({who:self?"self":"foe",st,chance:ch});});
      }
      // estágios
      const st=parseStages(s,cat==="status"?null:"foe");
      if(cat!=="status"&&st.length){
        // golpe de dano: aumento é de quem usa, a não ser que o texto diga que é do alvo;
        // queda oficial do próprio usuário (Close Combat, Overheat…) também
        const user=/usu[áa]rio|\buser/i.test(s),mine=new Set(selfStages(name).filter(x=>x.n<0).map(x=>x.stat));
        const foeUp=!user&&/(?:aument|elev|sobe|rais|boost|increas)[^.;]*?(?:\b(?:do|dos|da|das|no|nos|ao|aos) (?:alvo|inimig|oponent|advers)|target[’']?s)|(?:alvo|inimig|oponent|advers)\w*\s+(?:ganha|recebe)/i.test(s);
        const foeDown=/\b(?:do|dos|no|nos|ao|aos) (?:alvo|inimig|oponent|advers)|target[’']?s|inimigos? (?:perde|recebe)/i.test(s);
        for(const x of st){
          if(x.who!=="foe")continue;
          if(x.n>0?!foeUp:mine.has(x.stat)&&!foeDown)x.who="self";
        }
        if(/\bKOs?\b|nocaut|\bderrot|knocks? out|faints?\b/i.test(s))st.forEach(x=>{if(x.who==="self"&&x.n>0)x.onKO=true;});
      }
      st.forEach(x=>{x.chance=chance(s);fx.stages.push(x);});
    }
    // texto fala de atributos mas não deu para ler (descrição em inglês do jogo): usa o oficial
    if(cat!=="status"&&!fx.stages.length&&SELF_STAT[name]&&(!text.trim()||/\bstats?\b|atributo|\b(?:raise|lower|boost)/i.test(text)))
      fx.stages=selfStages(name).map(x=>({...x,chance:offChance||100}));
    /* o preço de Fleur Cannon, Close Combat, Overheat… é cobrado mesmo quando a descrição veio de um jeito que o leitor
       não pega ("a Defense do usuário cai…", texto da Pokédex). Só não vale se o texto disser que ele deixou de existir */
    const custo=cat==="status"?[]:selfStages(name).filter(x=>x.n<0);
    const gratis=/\b(?:sem|n[ãa]o|nunca|deixa de|without|no longer|does ?n[o']t)\b[^.;]{0,40}(?:reduz|diminu|perd|ca(?:i|em)|baix|lower|drop|penalid)/i.test(text);
    if(custo.length&&!gratis&&!fx.stages.some(x=>x.who==="self"&&x.n<0)){
      const fala=/est[áa]gio|atributo|\bstats?\b|\bstages?\b/i.test(text)||STAT_RE.test(text);STAT_RE.lastIndex=0;
      if(fala||!fx.stages.length&&!fx.status.length&&!fx.heal&&!fx.drain)for(const x of custo)if(!fx.stages.some(y=>y.stat===x.stat&&y.who==="self"))fx.stages.push({...x,chance:100});
    }
    const kn=KNOWN[name];
    if(kn){
      if(kn.stages&&!fx.stages.length&&!(gratis&&custo.length)&&!fx.nextDouble&&!fx.nextHalf)fx.stages=kn.stages.map(x=>({...x,chance:100}));
      if(kn.status&&!fx.status.length)fx.status=kn.status.slice();
      if(kn.selfCrit)fx.selfCrit=Math.max(fx.selfCrit,kn.selfCrit);
      if(kn.hazard)fx.hazard=kn.hazard;if(kn.haze)fx.haze=true;if(kn.rest)fx.rest=true;
    }
    if(minha)Object.assign(fx,minha);
    if(name==="royal command")fx.field="royal";
    if(name==="rest"){fx.rest=true;fx.heal=0;}
    if(fx.hazard)fx.status=[];
    if(cat!=="status"){
      if(!fx.recoil&&RECUO[name])fx.recoil=RECUO[name];
      if(!fx.critStage&&CRIT_ALTO.has(name))fx.critStage=1;
      if(!fx.flinch&&DA_FLINCH[name])fx.flinch=DA_FLINCH[name];
    }
    // Outrage e companhia: a Confusion é de quem usa e só vem no fim da fúria, que o motor conta. No alvo, só com texto que diga isso
    if(FURIA_CNF.has(name)&&!/(?:confunde|confuses?|deixa|confus[ãa]o (?:no|ao)|confusion (?:no|ao|on))\s*(?:o |the )?(?:alvo|target|advers[áa]rio|oponente|inimigo)/i.test(text))fx.status=fx.status.filter(x=>x.st!=="cnf");
    // o texto cita o Status, mas o golpe não o causa no alvo: Beak Blast queima só quem encosta (no motor), Dream Eater e Uproar só falam de Sleep
    if(/^(?:beak blast|dream eater|uproar|safeguard)$/.test(name)&&!/chance de/i.test(text))fx.status=[];
    {const q=DA_STATUS[name];if(q&&!fx.status.some(x=>x.who==="foe"))fx.status.push({who:"foe",st:q[0],chance:q[1]});}
    for(const [who,stat,n,ch] of DA_ESTAGIO[name]||[])if(!fx.stages.some(x=>x.stat===stat))fx.stages.push({who,stat,n,cap:null,chance:ch||100});
    // o motor sorteia o status destes (Tri Attack: Burn, Freeze ou Paralysis)
    if(name==="false swipe"||name==="hold back")fx.falseSwipe=true;
    if(/^(syrup bomb|octolock)$/.test(name))fx.stages=[]; // a queda é no fim de cada turno
    if(/^(tri attack|dire claw|secret power|psycho shift)$/.test(name))fx.status=[];
    // golpes de dreno oficiais (quando o texto não diz quanto)
    const DRAIN={"absorb":50,"mega drain":50,"giga drain":50,"drain punch":50,"leech life":50,"horn leech":50,"draining kiss":75,"oblivion wing":75,"parabolic charge":50,"dream eater":50,"bitter blade":50,"matcha gotcha":50,"bouncy bubble":100};
    if(!fx.drain&&DRAIN[name]&&cat!=="status")fx.drain=DRAIN[name];
    // tabela oficial manda sobre o texto
    if(MULTI[name]){const [a,b2,per]=MULTI[name];fx.hits={min:a,max:b2,...(per?{perHit:per}:{})};}
    if(cat==="status")fx.hits=null;
    fx.mech=MECH[name]||mechFromMove(move,text,cat)||null;
    // mecânicas escritas no texto do golpe (arena-leitor-v8.js)
    if(lido?.mec&&!MECH[name]){const m=lido.mec;fx.mech={...(fx.mech||{}),...m,custom:true};if(m.prot)fx.protect=true;if(m.recuo)fx.recoil=m.recuo;}
    if(Number.isFinite(Number(move?.priority))&&Number(move?.priority)!==0)fx.priority=Number(move.priority);
    if(fx.mech){
      const M=fx.mech;
      if(M.firstTurn)fx.firstTurnOnly=true;
      if(M.flinch)fx.flinch=Math.max(fx.flinch,M.flinch);
      // o motor cuida destes: não deixa o texto aplicar de novo
      if(M.curse||M.bellyDrum||M.substitute||M.selfKO||M.taunt||M.encore||M.disable||M.leechSeed||M.yawn||M.screen||M.hazard||M.trickRoom||M.tailwind||M.perish||M.destiny||M.pivot||M.wish||M.painSplit){fx.stages=M.foeStages||M.curse?[]:fx.stages.filter(x=>x.who!=="foe"||cat!=="status");fx.status=[];fx.heal=0;}
      if(M.curse||M.bellyDrum)fx.stages=[];
      if(M.hazard)fx.hazard=null;
      if(M.follow||M.help||M.guard){fx.stages=[];fx.status=[];fx.heal=0;fx.protect=false;}
    }
    if(lido?.regras.length){fx.leitor=lido.regras;
      if(HEAL50.has(name)&&lido.regras.some(r=>r.ef.some(e=>e.k==="cura")))fx.heal=0;// CPR: quem cura é o texto, uma vez só
      for(const r of lido.regras)if(!r.q&&!r.f&&!r.se)for(const e of r.ef){if(e.k==="prio")fx.priority=e.n;if(e.k==="certeiro")fx.neverMiss=true;if(e.k==="furaProt")fx.mech={...(fx.mech||{}),breakProtect:true};}
    }
    fx.scale=parseScale(text);
    // "+1QD de qualidade" por Velocidade não é aumento de estágio: não deixa virar stage
    if(fx.scale.length&&fx.stages?.length)fx.stages=fx.stages.filter(st=>!fx.scale.some(x=>x.stat===st.stat));
    return fx;
  }

  /* ---------------- Abilities ---------------- */
  /* atributos citados num trecho: "Defesa e Defesa Especial" → def, spd */
  function statsIn(t){
    let x=" "+String(t||"").toLowerCase()+" ";const o=[],take=(rx,k)=>{if(rx.test(x)){o.push(k);x=x.replace(rx," ");}};
    take(/(?:ataque especial|especial attack|special attack|sp\.?\s*atk)/g,"spa");take(/(?:defesa especial|especial defense|special defense|sp\.?\s*def)/g,"spd");
    take(/(?:ataque|attack)/g,"atk");take(/(?:defesa|defense)/g,"def");take(/(?:velocidade|speed)/g,"spe");return o;
  }
  function emptyAbility(name){
    return {name:String(name||""),onEnter:{stages:[],foeStatus:null,weather:null,terrain:null,field:null,foeAccFirstTurn:0},onHit:[],onKO:{stages:[],healPct:0,nextPhys:0},
      lowHp:null,weatherSpeed:null,weatherBoost:[],pinch:null,immune:{status:new Set(),flinch:false,powder:false,drain:false,types:new Set(),intimidate:false,statDrop:false,stats:[],teamStats:[]},stageHeal:null,wonder:false,wonderHurt:0,soulOnce:false,twin:false,breakImmune:false,
      absorb:{},onHurtContact:[],hitBack:[],dmgTaken:[],tinted:false,maxHits:false,endTurn:{stages:[],healPct:0},sturdy:false,guts:false,
      critMode:null,aerial:false,keepOnMiss:false,ruin:[],notes:[],dmgBoost:[],guard:[],autoCrit:[],prio:[],seFlat:0,scale:[],entryTurn:null,sandCore:false,hurtStage:null,deepBoost:null,noCrit:false,plate:false,shell:null,stick:null,tar:null};
  }
  const OFFICIAL={
    "intimidate":a=>a.onEnter.stages.push({who:"foe",stat:"atk",n:-1}),
    "sword of ruin":a=>a.ruin.push({stat:"def",pct:25}),"beads of ruin":a=>a.ruin.push({stat:"spd",pct:25}),
    "tablets of ruin":a=>a.ruin.push({stat:"atk",pct:25}),"vessel of ruin":a=>a.ruin.push({stat:"spa",pct:25}),
    "drizzle":a=>a.onEnter.weather={kind:"rain",turns:5},"drought":a=>a.onEnter.weather={kind:"sun",turns:5},
    "sand stream":a=>a.onEnter.weather={kind:"sand",turns:5},"snow warning":a=>a.onEnter.weather={kind:"snow",turns:5},
    "electric surge":a=>a.onEnter.terrain={kind:"electric",turns:5},"grassy surge":a=>a.onEnter.terrain={kind:"grassy",turns:5},
    "psychic surge":a=>a.onEnter.terrain={kind:"psychic",turns:5},"misty surge":a=>a.onEnter.terrain={kind:"misty",turns:5},
    "hadron engine":a=>a.onEnter.terrain={kind:"electric",turns:5},"surge surfer":a=>a.terrainSpeed="electric",
    "swift swim":a=>a.weatherSpeed="rain","chlorophyll":a=>a.weatherSpeed="sun","sand rush":a=>a.weatherSpeed="sand","slush rush":a=>a.weatherSpeed="hail",
    "speed boost":a=>a.endTurn.stages.push({who:"self",stat:"spe",n:1}),
    "static":a=>a.onHurtContact.push({st:"par",chance:30}),"poison point":a=>a.onHurtContact.push({st:"psn",chance:30}),"flame body":a=>a.onHurtContact.push({st:"brn",chance:30}),
    "wonder guard":a=>{a.wonder=true;},"twin strike":a=>{a.twin=true;},"unsealed soul":a=>{a.wonder=true;a.wonderHurt=a.wonderHurt||1/8;a.soulOnce=true;},"mold breaker":a=>{a.breakImmune=true;},"aggressive cuteness":a=>{a.breakImmune=true;},"teravolt":a=>{a.breakImmune=true;},"turboblaze":a=>{a.breakImmune=true;},
    "levitate":a=>a.immune.types.add("Ground"),"flash fire":a=>{a.immune.types.add("Fire");},
    "water absorb":a=>{a.immune.types.add("Water");a.absorb.Water??=25;},"volt absorb":a=>{a.immune.types.add("Electric");a.absorb.Electric??=25;},
    "sap sipper":a=>{a.immune.types.add("Grass");},"lightning rod":a=>a.immune.types.add("Electric"),"storm drain":a=>a.immune.types.add("Water"),"motor drive":a=>a.immune.types.add("Electric"),
    "inner focus":a=>{a.immune.flinch=true;a.immune.intimidate=true;},"own tempo":a=>a.immune.status.add("cnf"),"insomnia":a=>a.immune.status.add("slp"),"vital spirit":a=>a.immune.status.add("slp"),
    "limber":a=>a.immune.status.add("par"),"immunity":a=>{a.immune.status.add("psn");a.immune.status.add("tox");},"water veil":a=>{a.immune.status.add("brn");a.immune.status.add("dbrn");},
    "magma armor":a=>a.immune.status.add("frz"),"clear body":a=>a.immune.statDrop=true,"white smoke":a=>a.immune.statDrop=true,"keen eye":a=>a.immune.statDrop=true,
    "sturdy":a=>a.sturdy=true,"guts":a=>a.guts=true,"tinted lens":a=>a.tinted=true,"skill link":a=>a.maxHits=true,"overcoat":a=>a.immune.powder=true,
    "blaze":a=>a.pinch="Fire","torrent":a=>a.pinch="Water","overgrow":a=>a.pinch="Grass","swarm":a=>a.pinch="Bug"
  };

  /* Protosynthesis / Quark Drive (oficial + texto da ficha):
     maior atributo ×1,3 (Speed ×1,5) no Sol (ou Electric Terrain) ou com Booster Energy,
     e bônus escritos: "+1QD em golpes físicos Ground e Fighting", "+20 de Speed",
     "na primeira vez … reduz em −1QD o dano físico recebido até o fim do turno". */
  function parseParadox(a,nm,T){
    a.proto={weather:nm==="protosynthesis"?"sun":null,terrain:nm==="quark drive"?"electric":null,mult:1.3,speMult:1.5,boost:null,speedFlat:0,firstGuard:null};
    for(const s of sentences(T)){
      const b=/golpes\s+(f[íi]sicos|especiais)?\s*([^.]*?)\s+(?:recebem|ganham|causam)\s*\+\s*(\d)\s*(?:QD|dados? da QD)/i.exec(s);
      if(b){a.proto.boost={cat:b[1]?(/f[íi]s/i.test(b[1])?"physical":"special"):null,types:typesIn(b[2]),dice:Number(b[3])};continue;}
      const sp=/\+\s*(\d+)\s*de\s*(?:Speed|Velocidade)/i.exec(s);if(sp){a.proto.speedFlat=Number(sp[1]);continue;}
      const g=/primeira vez[^.]*?(?:reduz|diminui)[^.]*?[−–-]\s*(\d)\s*QD(?:[^.]*?(f[íi]sico|especial))?/i.exec(s);
      if(g){a.proto.firstGuard={dice:Number(g[1]),cat:g[2]?(/f[íi]s/i.test(g[2])?"physical":"special"):null};continue;}
      const m=/×\s*(\d+[.,]\d+)/.exec(s);if(m&&/maior atributo|highest stat/i.test(s))a.proto.mult=Number(m[1].replace(",","."));
    }
    return a;
  }
  /* Bônus que crescem com um atributo ou com estágios:
     "Para cada 100 de Velocidade, +1 QD de qualidade" (degrau da QD) /
     "Para cada estágio positivo de Speed, +1 QD" (dado da QD) /
     "Se atacar no mesmo turno em que entra, +2 dados extras". */
  const statWord=s=>{for(const [k,r] of STATS)if(r.test(s))return k;return "";};
  const UNIT="(QD|dados?(?:\\s+(?:da\\s+QD|extras?))?|degraus?|passos?|n[íi]veis? de QD)(\\s+de\\s+qualidade|\\s+na\\s+qualidade)?";
  const kindOf=(u,q)=>/degra|passo|n[íi]ve/i.test(u)||q?"step":"dice";
  function parseScale(s){
    const out=[];let m;
    const reVal=new RegExp("para cada\\s+(\\d+)\\s*(?:pontos?\\s*)?(?:de|em)\\s+([^,.;]{2,30}?)(?:,|\\s)[^.;]*?\\+\\s*(\\d+)\\s*"+UNIT,"gi");
    while((m=reVal.exec(s))){const st=statWord(m[2]);if(st)out.push({per:Number(m[1]),stat:st,n:Number(m[3]),kind:kindOf(m[4],m[5])});}
    const reStg=new RegExp("para cada\\s+est[áa]gio\\s+(positivo|negativo)?\\s*(?:de|em)\\s+([^,.;]{2,30}?)(?:,|\\s)[^.;]*?\\+\\s*(\\d+)\\s*"+UNIT,"gi");
    while((m=reStg.exec(s))){const st=statWord(m[2]);if(st)out.push({perStage:true,neg:/negativo/i.test(m[1]||""),stat:st,n:Number(m[3]),kind:kindOf(m[4],m[5])});}
    return out;
  }
  function parseEntryTurn(s){
    if(!/(?:mesmo )?turno em que (?:entr|é enviad|chega)|ao atacar assim que entra|turn it (?:enters|switches in)/i.test(s))return null;
    const m=new RegExp("\\+\\s*(\\d+)\\s*"+UNIT,"i").exec(s);
    return m?{n:Number(m[1]),kind:kindOf(m[2],m[3])}:null;
  }
  /* Condição de golpe escrita no texto: tipo, categoria, contato, soco, mordida,
     som, corte, pulso, recoil, super efetivo, HP cheio, invulnerabilidade. */
  // tipo escrito com inicial maiúscula ("Moves Fire") ou "do tipo fogo"; "dano normal" não é tipo
  function typesCase(s){
    const out=new Set();
    for(const t of TYPES)if(new RegExp("\\b"+t+"\\b").test(s))out.add(t);
    for(const [pt,t] of Object.entries(TYPE_PT))if(new RegExp("(?:tipo|do tipo|de tipo)\\s+"+pt+"\\b","i").test(s))out.add(t);
    return [...out];
  }
  function moveCond(s){
    const c={};
    // "Ice Fang, Fire Punch…" são nomes de golpe, não tipo
    const ts=typesCase(s.replace(/(?:pok[eé]mon|aliados?|inimigos?|usu[áa]rio)\s+(?:do\s+)?tipo\s+\w+/gi,"").replace(/\b\w+\s+(?:fang|punch|kick|lock|claw|beam|pulse|wave|spinner|blade|hammer|fist|bash)\b/gi,""));if(ts.length)c.types=ts;
    if(/f[íi]sicos?|physical/i.test(s))c.cat="physical";else if(/especia(?:l|is)|special/i.test(s))c.cat="special";
    if(/contato|contact/i.test(s))c.contact=true;
    if(/\bsocos?\b|de punho|punching|punch/i.test(s))c.punch=true;
    if(/mordida|\bbite|\bfangs?\b|presas/i.test(s))c.bite=true;
    if(/sonoros?|\bsom\b|sound/i.test(s))c.sound=true;
    if(/cortantes?|slicing|de corte/i.test(s))c.slice=true;
    if(/\bpulsos?\b|pulse|aura/i.test(s))c.pulse=true;
    if(/recoil|recuo|dano ao usu[áa]rio/i.test(s))c.recoil=true;
    if(/super efetiv|super effective/i.test(s))c.superEff=true;
    if(/hp cheio|hp m[áa]ximo|full hp/i.test(s))c.fullHp=true;
    if(/invulner|subterr[âa]ne|debaixo da terra|no ar\b|semi-?invulner/i.test(s))c.semi=true;
    return c;
  }
  // frases que dependem de um gatilho/estado que a Arena não acompanha
  const STATEFUL=/pr[óo]xim|quando |ao (?!entrar)|ap[óo]s|depois|\bse\b|turnos? em que|acumul|cargas?\b|enquanto (?!o usu[áa]rio (?:estiver|est[áa]) em campo)|durante|por \d+ (?:turnos|rodadas)|primeir|consecutiv|sequ[êe]ncia|uma vez|1 vez|forma |fora de|faixa de hp|amaldi[çc]o|explosiv|\bball\b|\bbomb|\bbalas?\b|peso|weight|vento|\bwind\b|dan[çc]a|dance/i;
  function parseGeneric(a,s){
    let hit=false;
    for(const c of s.split(/,\s*(?:mas|e|enquanto)\s+(?=(?:moves|golpes|ataques)\b)|;\s*/i)){
      // crítico automático em certos golpes (ex.: golpes com invulnerabilidade)
      if(/cr[íi]tico autom[áa]tico|sempre (?:[ée]|s[ãa]o|resulta[mr]? em) (?:um )?(?:golpes? )?cr[íi]tico|always (?:land|result)s? (?:in )?(?:a )?critical/i.test(c)){a.autoCrit.push(moveCond(c));hit=true;continue;}
      const fh=/hp cheio|full hp/i.test(c);
      // golpes do usuário com +N dados da QD (sem gatilho)
      let m=/(?:golpes|moves|ataques)\b(.*?)(?:recebem|ganham|causam|t[êe]m)\s*\+\s*(\d)\s*dados?\s+(?:da\s+QD|extras?)/i.exec(c)||/^(.*?)(?:recebem|ganham|causam)\s*\+\s*(\d)\s*dados?\s+da\s+QD/i.exec(c);
      if(m&&!/contra (?:o usu[áa]rio|ele|ela)/i.test(c)&&!STATEFUL.test(c.replace(/(?:enquanto estiver )?com (?:o )?hp cheio,?/i,""))){
        const head=c.slice(0,Math.max(0,c.search(/(?:recebem|ganham|causam|t[êe]m)\s*\+/i)));
        const cond=moveCond(head+(fh?" hp cheio":""));if(/super efetiv/i.test(c))cond.superEff=true;
        if(/aliados/i.test(c)&&!/usados por ele/i.test(c))continue;
        // "Moves de contato causam −2 contra o usuário, mas Moves Fire causam +1": o +1 também é contra ele
        if(/contra (?:o usu[áa]rio|ele|ela)/i.test(s))a.guard.push({dice:-Number(m[2]),cond});
        else a.dmgBoost.push({dice:Number(m[2]),cond});
        hit=true;continue;
      }
      // "Moves Fire causam +1 dado da QD de dano contra ele"
      m=/^(?:golpes|moves|ataques)\b(.*?)causam\s*\+\s*(\d)\s*dados?\s+da\s+QD(?:\s+de dano)?\s+contra (?:o usu[áa]rio|ele|ela)/i.exec(c.trim());
      if(m&&!STATEFUL.test(c)){a.guard.push({dice:-Number(m[2]),cond:moveCond(m[1])});hit=true;continue;}
      // golpes contra o usuário com −N dados da QD
      m=/(?:golpes|moves|ataques)\b(.*?)contra (?:o usu[áa]rio|ele|ela|\w+)\s+(?:sofrem|causam|recebem|t[êe]m)\s*[−\-–]\s*(\d)\s*dados?\s+da\s+QD/i.exec(c)
        ||/(?:golpes|moves|ataques)\b(.*?)(?:causam|sofrem)\s*[−\-–]\s*(\d)\s*dados?\s+da\s+QD(?:\s+de dano)?\s+contra (?:o usu[áa]rio|ele|ela)/i.exec(c)
        ||/(?:o usu[áa]rio|\w+) (?:sofre|recebe)\s*[−\-–]\s*(\d)\s*dados?\s+da\s+QD de dano(?: de)?(.*)$/i.exec(c);
      if(m&&!STATEFUL.test(c.replace(/(?:enquanto estiver )?com (?:o )?hp cheio,?/i,""))){
        const n=Number(/^\d$/.test(m[1])?m[1]:m[2]);
        const cond=moveCond(c.replace(/[−\-–]\s*\d\s*dados?\s+da\s+QD(?:\s+de dano)?/i," "));if(/super efetiv/i.test(c))cond.superEff=true;
        a.guard.push({dice:n,cond});hit=true;continue;
      }
      // golpes X ganham prioridade +N
      m=/(?:golpes|moves|ataques)\b(.*?)(?:ganham|recebem|t[êe]m)\s+prioridade\s*\+\s*(\d)/i.exec(c);
      if(m&&!STATEFUL.test(c.replace(/(?:enquanto estiver )?com (?:o )?hp cheio,?/i,""))){a.prio.push({n:Number(m[2]),cond:moveCond(m[1]+(fh?" hp cheio":""))});hit=true;continue;}
      // super efetivo contra o usuário: −N de dano final
      m=/super efetiv[^.]*?(?:reduz|causam|sofre|recebe)[^.]*?[−\-–]\s*(\d+)\s*(?:de dano|pontos)|super efetiv[^.]*?reduz o dano final em\s*(\d+)/i.exec(c);
      if(m&&!/pr[óo]xim|ap[óo]s/i.test(c)){a.seFlat=Math.max(a.seFlat,Number(m[1]||m[2]));hit=true;continue;}
    }
    return hit;
  }
  /* Domínios: um por tipo. Ficam ativos enquanto o dono estiver em campo. */
  const DOMAINS={
    "firestorm":{kind:"fire",type:"Fire",name:"Domínio das Chamas",powerPct:30,burnOnInvoke:50,burnOnEntry:true,status:"brn",upgrade:{st:"dbrn",chance:40},
      // climas: convive com Sol e Areia; Chuva e Granizo (e Neve, o granizo novo) não acontecem
      blockWeather:["rain","hail","snow"]},
    "miasma reign":{kind:"poison",type:"Poison",name:"Domínio do Miasma",powerPct:30,burnOnInvoke:50,burnOnEntry:true,status:"psn",upgrade:{st:"tox",chance:40},lockStatus:true,toxDouble:true},
    "skyward reign":{kind:"wind",type:"Flying",name:"Domínio dos Ventos Altos",powerPct:30,rainPowerPct:50,tailwind:true,windSure:true,prioShield:true,sweep:"own",blockHazards:"own",
      blockWeather:["sand"],holdWeather:["rain"]},
    "shardstorm bastion":{kind:"rock",type:"Rock",name:"Domínio de Pedra",sand:true,hazardBoost:true,shards:true,dust:10,bastion:true},
    "tidefall":{kind:"water",type:"Water",name:"Domínio das Marés",powerPct:30,weaken:{types:["Fire","Ground","Rock"],pct:30},sweep:"all",blockHazards:"all",foeAcc:10,
      blockWeather:["sun"],holdWeather:["rain"],rainGuard:1},
    // guard: atributos do lado do dono que o inimigo não reduz; webEntry/entryStun: quem entra fica preso
    "silken swarm":{kind:"bug",type:"Bug",name:"Domínio do Enxame",powerPct:30,turnHeal:{frac:1/8,type:"Bug"},guard:["spe","atk","spa"],webEntry:true,entryStun:true},
    // parHurt: dano de quem perde a ação por paralisia; immuneSelf: Pokémon do tipo imunes a golpes do tipo; spreadType: golpes do tipo acertam todos
    "thunder throne":{kind:"electric",type:"Electric",name:"Domínio dos Trovões",powerPct:30,burnOnInvoke:50,burnOnEntry:true,status:"par",parHurt:1/6,immuneSelf:true,spreadType:true},
    // turnHeal.all: cura quem está em campo nos dois lados (o banco só do dono); trap: inimigos não trocam; drainX: roubo de vida cura mais, para todos
    "verdant prison":{kind:"grass",type:"Grass",name:"Domínio da Selva",powerPct:30,turnHeal:{frac:1/8,bench:true,all:true},trap:true,drainX:2},
    // hail: Granizo sem fim; statBuff: Pokémon do tipo com atributos ×mult; frzMax: teto da chance de Freeze; frzHold: congela por uma rodada a mais
    "endless winter":{kind:"ice",type:"Ice",name:"Domínio do Gelo Eterno",powerPct:30,hail:true,holdWeather:["hail"],blockWeather:["rain","sun","sand","snow"],statBuff:{stats:["def","spd"],mult:1.5},frzMax:40,frzHold:1},
    // missCrit: o inimigo que erra leva crítico do próximo golpe do tipo
    "total eclipse":{kind:"dark",type:"Dark",name:"Domínio do Eclipse",powerPct:30,foeAcc:15,missCrit:true},
    // screens2: barreiras gastam um turno a cada duas rodadas; cnfHurt: inimigo confuso sempre se fere
    "sovereign mind":{kind:"psychic",type:"Psychic",name:"Domínio da Mente",powerPct:30,statBuff:{stats:["spa","spd"],mult:1.5},screens2:true,cnfHurt:true},
    // stabOnly: só golpes do tipo recebem STAB; pierce: o tipo acerta quem seria imune (×1); flatten: zera os estágios ao surgir
    "common ground":{kind:"normal",type:"Normal",name:"Domínio da Igualdade",powerPct:30,stabOnly:"Normal",pierce:{type:"Normal",def:"Ghost"},flatten:true},
    // kin*: valem para o dono e para os aliados do tipo; koStage: estágio de quem derruba alguém
    "champion's ring":{kind:"fighting",type:"Fighting",name:"Domínio da Arena",powerPct:30,kinFlinch:true,kinGuard:["atk"],kinPierceProtect:true,kinKo:{stat:"atk",n:1}},
    // groundAll: o inimigo conta como no chão; switchHurt: preço de trocar de Pokémon
    "worldbreaker":{kind:"ground",type:"Ground",name:"Domínio da Terra Partida",powerPct:30,groundAll:true,switchHurt:1/8,blockTerrain:true},
    // noHeal: o inimigo não recupera HP; lastCurse: quem derruba o dono fica com essa fração do HP que tinha
    "phantom requiem":{kind:"ghost",type:"Ghost",name:"Domínio das Almas",powerPct:30,noHeal:true,pierce:{type:"Ghost",def:"Normal"},lastCurse:1/4},
    // allyOnly: o bônus de atributo é só do lado do dono; foeEntry: estágios de quem entra do outro lado
    "draconic sovereignty":{kind:"dragon",type:"Dragon",name:"Domínio do Dragão Ancestral",powerPct:30,statBuff:{stats:["atk","spa"],mult:1.3,allyOnly:true},pierce:{type:"Dragon",def:"Fairy"},foeEntry:[["atk",-1],["spa",-1]]},
    "iron citadel":{kind:"steel",type:"Steel",name:"Domínio da Fortaleza de Aço",powerPct:30,kinNoCrit:true,kinDice:1,kinSpikes:1/8},
    // ward: o lado do dono não pega status e se cura; charm: % de o inimigo perder a ação
    "fairytale court":{kind:"fairy",type:"Fairy",name:"Domínio do Conto de Fadas",powerPct:30,ward:true,charm:30,weaken:{types:["Dragon"],pct:50}}
  };
  /* tipos do alvo que contam contra um golpe, com o Domínio em campo (sem o tipo que daria imunidade) */
  function domainTypes(kind,mtype,types,foe){
    const P={normal:["Normal","Ghost"],ghost:["Ghost","Normal"],dragon:["Dragon","Fairy"]}[kind];
    if(P&&P[0]===mtype)return types.filter(t=>t!==P[1]);
    return kind==="ground"&&mtype==="Ground"&&foe?types.filter(t=>t!=="Flying"):types;
  }
  /* Revide: o que o atacante sofre ao atingir o dono da ability.
     "Quando atingido por golpe físico, o atacante perde 1/8 da Vida" → fração do HP Máximo de quem atacou;
     "devolve 50% do dano recebido" → fração do dano que entrou; "o atacante perde 1 estágio de Speed". */
  const FRAC=/(\d+)\s*\/\s*(\d+)|(\d+(?:[.,]\d+)?)\s*%|\b(metade|um ter[çc]o|um quarto|um oitavo|o dobro|todo)\b/gi;
  const FRACW={metade:1/2,"um terço":1/3,"um terco":1/3,"um quarto":1/4,"um oitavo":1/8,"o dobro":2,todo:1};
  const HITME=/(?:^|\s)(?:for|[ée]|ser|seja|sendo|quando|ao)\s+(?:atingid|acertad|golpead|atacad|ser atingid)|ating[ií](?:-l[oa]|r)|(?:sempre que|quando|se)[^.;,]*(?:\s(?:o|a)\s+(?:ating|acert|atac(?!ante)|golpe[ai])|(?:acert|atac|golpe)\S*-l[oa])|(?:sofr|receb|lev|tom)\w+\s+(?:dano|(?:um\s+|algum\s+|qualquer\s+)?(?:golpe|move|ataque))|(?:golpes?|ataques?|moves?)[^.;]*?(?:contra|atinge\w*|acerta\w*)\s+(?:o usu[áa]rio|ele\b|ela\b)|(?:ating|acert)\w+\s+(?:o usu[áa]rio|ele\b|ela\b)|is hit/i;
  function fracOf(tail,units){
    FRAC.lastIndex=0;let m;
    while((m=FRAC.exec(tail))){
      const u=new RegExp("^\\s*(?:\\([^)]*\\))?\\s*(?:(?:de|do|da|o)\\s+)?(?:[\\wÀ-ú.]+\\s+){0,3}?("+units+")(?![\\wÀ-ú])","i").exec(tail.slice(m.index+m[0].length));
      if(!u)continue;
      const f=m[1]?Number(m[1])/Number(m[2]):m[3]?Number(m[3].replace(",","."))/100:FRACW[m[4].toLowerCase()];
      FRAC.lastIndex=0;
      if(f>0&&f<=3)return {frac:f,of:/dano/i.test(u[1])?"dealt":"max"};
    }
    return null;
  }
  function parseHitBack(s){
    const out=[];
    if(/(?:alvo|inimig\w*|oponente|advers\w+)\s+(?:for|[ée])\s+(?:atingid|acertad)|(?:for|[ée]|ao ser)\s+(?:nocautead|derrotad)|status negativo|j[áa] estiver/i.test(s))return out;
    for(const c of s.split(/;\s*|,?\s+e\s+(?=(?:quando|sempre|ao|se|caso)\s)/i)){
      const ret=/(?:devolv|reflet|ricochete|rebat)\w*/i.exec(c);
      const foe=/(?:atacante|agressor|inimig[oa]|oponente|advers[áa]ri[oa]|quem\s+(?:o\s+|a\s+)?(?:atac|ating|acert|golpe|encost)\w*)[^.;]*?\s(?:perd|sofr|receb|tom|lev)\w+/i.exec(c);
      // o gatilho vem antes ("quando atingido…, o atacante perde") ou depois ("o atacante perde … quando o atingir")
      const late=foe?/\s(?:quando|sempre que|ao|se)\s.*$/i.exec(c.slice(foe.index+foe[0].length)):null;
      const hitMe=!!foe&&(HITME.test(c.slice(0,foe.index))||!!late&&HITME.test(late[0]));
      let r=null,at=0;
      if(ret&&!/est[áa]gio|status/i.test(c)&&(r=fracOf(c.slice(ret.index),"dano")))at=ret.index;
      else if(foe&&hitMe&&(r=fracOf(c.slice(foe.index),"hp|pv|vida|dano")))at=foe.index;
      const st=foe&&hitMe?/perde\w*\s+(\d)\s+est[áa]gios?\s+(?:de|em|no|na)\s+([\w. À-ú]+)/i.exec(c.slice(foe.index)):null;
      if(!r&&!st)continue;
      if(!r)at=foe.index;
      const head=c.slice(0,at)+(late?late[0]:""),scope=r?.of==="dealt"?c:head;
      const ph=/f[íi]sic|physical/i.test(scope),sp=/especia(?:l|is)|special/i.test(scope),ts=typesIn(head);
      const e={cat:ph===sp?null:ph?"physical":"special",contact:/contato|contact/i.test(head)&&!/sem contato/i.test(head),types:ts.length?ts:null,chance:chanceIn(c),frac:r?.frac||0,of:r?.of||"max"};
      if(st){const k=(st[2].match(STAT_RE)||[]).map(statKey).find(Boolean);STAT_RE.lastIndex=0;if(k)e.stage={stat:k,n:-Number(st[1])};}
      if(e.frac||e.stage)out.push(e);
    }
    return out;
  }
  const CONVERT={pixilate:{kind:"pixilate",from:"Normal",to:"Fairy",pct:30,drop:{stat:"spa",n:-1,rounds:3}},
    aerilate:{kind:"aerilate",from:"Normal",to:"Flying",pct:20,drop:{stat:"acc",n:-1,rounds:3}},
    refrigerate:{kind:"refrigerate",from:"Normal",to:"Ice",pct:20,drop:{stat:"spe",n:-1,rounds:3}},galvanize:{kind:"galvanize",from:"Normal",to:"Electric",pct:20,drop:{stat:"spe",n:-1,rounds:3}},
    dragonize:{kind:"dragonize",from:"Normal",to:"Dragon",pct:20,drop:{stat:"spd",n:-1,rounds:3}},"power conduit":{kind:"powerconduit",from:"Normal",to:"Electric",pct:0}};
  /* golpe de dois tipos ao mesmo tempo: a fraqueza conta os dois e cada tipo dá o próprio STAB */
  const DOIS_TIPOS={"sky gallop":["Electric","Flying"]};
  /* com Skycurrent Flow, Water também conta como Flying e vice-versa */
  const tipo2=(move,ab)=>{if(move&&!move.zBase&&key(ab)==="skycurrent flow"&&/^(Water|Flying)$/.test(move.type)&&String(move.category||"").toLowerCase()!=="status")return move.type==="Water"?"Flying":"Water";const q=move&&!move.zBase&&DOIS_TIPOS[key(move.name)],w=!q&&move&&!move.zBase&&move.fx?.mech?.tipo2;if(w)return w===move.type?"":w;return q?(q[0]===move.type?q[1]:q[1]===move.type?q[0]:""):"";};
  /* golpes que escolhem o próprio tipo ficam de fora */
  const SELF_TYPE=/^(struggle|weather ball|terrain pulse|tera blast|tera starstorm|hidden power|judgment|multi-attack|techno blast|natural gift|revelation dance)$/;
  /* o golpe como ele sai com a Ability: usado pelo motor, pelo botão e pelo computador */
  function convertMove(move,abil,type){const c=abil?.convert;return c&&move&&!move.zBase&&(type||move.type)===c.from&&!SELF_TYPE.test(key(move.name))?{...move,type:c.to,conv:c.kind,convPct:c.pct}:move;}
  /* Abilities que só aumentam o Power de um grupo de golpes. Technician, Tough Claws e
     Mega Launcher já entram na conta da QD; aqui ficam as outras. Vale no motor, no botão e na ficha. */
  const FORCA={sharpness:{pct:50,m:"corte",drop:true},"strong jaw":{pct:50,m:"mordida",drop:true},"punk rock":{pct:30,m:"som"},"scorching rocks":{pct:50,type:"Rock"},
    steelworker:{pct:50,type:"Steel"},"dragon's maw":{pct:50,type:"Dragon"},transistor:{pct:50,type:"Electric"},"rocky payload":{pct:50,type:"Rock"},"fire mane":{pct:50,type:"Fire"},"water bubble":{pct:50,type:"Water"}};
  const forca=(abil,move,type)=>{const q=FORCA[key(typeof abil==="string"?abil:abil?.name)];return q&&move&&!move.zBase&&(q.type?(type||move.type)===q.type:marca(move,q.m))?q:null;};
  const forcaPct=(abil,move,type)=>forca(abil,move,type)?.pct||0;
  /* a Ability de quem ataca apaga a resistência do alvo a este golpe? (Aggressive Cuteness e Abilities escritas assim) */
  const semResist=(a,move)=>{const cat=String(move?.category||"").toLowerCase();if(!a||!move||cat==="status")return false;if(key(a.name)==="aggressive cuteness")return cat==="physical";
    return (a.leitor||[]).some(q=>q.ef?.some(e=>e.k==="semResist")&&!q.se&&(!q.f||Object.keys(q.f).every(k=>k==="cat"||k==="tipos"))&&(!q.f?.cat||q.f.cat===(cat==="physical"?"fis":"esp"))&&(!q.f?.tipos||q.f.tipos.includes(move.type)));};
  function parseAbility(name,text){
    const a=emptyAbility(name);
    const nm=key(name);
    let T=String(text||"");
    if(/^(subterranean instinct|current bloom|thorn recoil|rooted harmony|skycurrent flow|steam veil|perfect forme|sweet escape|snow pack)$/.test(nm))T=""; // regra inteira em arena-habilidades-v8.js
    if(nm&&T.trim()&&!propria(nm)){const q=LEITOR()?.regrasDe("ability",{name,text:T});if(q){T=q.texto;if(q.regras.length){a.leitor=q.regras;const E=q.regras.flatMap(r=>r.q?[]:r.ef);if(E.some(e=>e.k==="furaAb"))a.breakImmune=true;if(E.some(e=>e.k==="semDreno"&&e.seed))a.immune.seed=true;if(E.some(e=>e.k==="imFlinch"))a.immune.flinch=true;if(E.some(e=>e.k==="semDreno"))a.immune.drain=true;}}}
    if(nm==="protosynthesis"||nm==="quark drive")return parseParadox(a,nm,T);
    // Domínios (exclusivos dos Pokémon Apex): o motor cuida de tudo, o texto não é lido
    // Pixilate: golpes de um tipo viram de outro, com Power extra e uma queda no 1º alvo do turno
    if(CONVERT[nm]){a.convert={...CONVERT[nm]};a.notes.push(`Golpes ${a.convert.from} viram ${a.convert.to}`);return a;}
    if(DOMAINS[nm]){a.domain={...DOMAINS[nm]};a.notes.push(a.domain.name);return a;}
    for(const s of sentences(T)){
      const low=s.toLowerCase();
      // fora de combate: ignora
      if(/fora de combate|fora da batalha|outside of battle/i.test(s))continue;
      // quem atinge o usuário sofre dano (Rough Skin e parecidas)
      {const hb=parseHitBack(s);if(hb.length){a.hitBack.push(...hb);if(!statusKeys(s).length&&!/imun/i.test(s))continue;}}
      // golpes do usuário que não teriam efeito (imunidade) causam uma fração do dano
      {const m=/golpes?\s+(?:n[ãa]o[-\s]+efetivos?|sem efeito|que\s+n[ãa]o\s+(?:afetam|t[êe]m\s+efeito)|contra\s+(?:alvos?\s+)?imunes?)[^.]*?(?:causam|d[ãa]o|fazem)\s+(metade|um\s+quarto|1\s*\/\s*2|1\s*\/\s*4|\d+\s*%)/i.exec(s);
        if(m){const w=m[1].toLowerCase();a.pierceImmune=/quarto|1\s*\/\s*4/.test(w)?.25:/%/.test(w)?Number(w.replace(/\D/g,""))/100:.5;continue;}}
      // golpes neutros (×1) recebidos causam só uma fração do dano
      {const m=/golpes?\s+(?:que\s+(?:forem|sejam|for)\s+)?neutros?(?:\s+recebidos?)?[^.]*?(?:causam|d[ãa]o|fazem|causar[ãa]o)\s+(?:apenas\s+|s[óo]\s+|somente\s+)?(metade|um\s+quarto|tr[êe]s\s+quartos|\d+\s*\/\s*\d+|\d+\s*%)/i.exec(s);
        if(m){const w=m[1].toLowerCase().replace(/\s+/g,"");let f=w==="metade"?.5:/umquarto/.test(w)?.25:/tr[êe]squartos/.test(w)?.75:/%/.test(w)?Number(w.replace(/\D/g,""))/100:Number(w.split("/")[0])/Number(w.split("/")[1]);
          if(f>0&&f<1){a.neutralGuard=f;continue;}}}
      // cura ao receber um golpe ao qual é imune
      {const m=/(?:receber|for atingido por|levar|sofrer)\s+(?:um\s+)?golpe\s+(?:ao\s+qual\s+|que\s+(?:[ée]\s+)?|de\s+que\s+)?[ée]?\s*imune[^.]*?(?:cura|recupera)\w*\s*(?:em\s*)?(?:(\d+)\s*\/\s*(\d+)|(\d+)\s*%)/i.exec(s);
        if(m){a.immuneHeal=m[3]?Number(m[3]):Math.round(100*Number(m[1])/Number(m[2]));continue;}}
      // aura que reduz um atributo de todos os outros (Sword of Ruin e afins)
      {const rx=/(?:reduz|diminui|abaixa|corta)\w*\s+(?:em\s+)?(\d+)\s*%\s+(?:d[oa]s?\s+|[oa]s?\s+)?(ataque especial|defesa especial|sp\.?\s*atk|sp\.?\s*def|ataque|defesa|velocidade|speed|attack|defense)\b[^.]*?(todos os outros|outros pok[eé]mon|dos? inimigos?|dos? advers[aá]rios?|dos? oponentes?|do alvo|dos? rivais?)/i.exec(s)
          ||/(?:lowers?|reduces?)\s+the\s+(sp\.?\s*atk|sp\.?\s*def|attack|defense|speed)\s+of\s+all\s+(?:other\s+)?pok[eé]mon/i.exec(s);
        if(rx){const pct=rx.length>3?Number(rx[1]):25,word=(rx.length>3?rx[2]:rx[1]).toLowerCase().replace(/\s+/g," ");
          const stat=/ataque especial|sp\.? ?atk/.test(word)?"spa":/defesa especial|sp\.? ?def/.test(word)?"spd":/ataque|attack/.test(word)?"atk":/defesa|defense/.test(word)?"def":"spe";
          if(pct>0&&pct<100){a.ruin.push({stat,pct});continue;}}}
      // "Moves Ground não causam dano nem efeitos ao usuário e restauram 25% do HP máximo, enquanto Moves Fire…"
      {const m=/^(?:golpes|moves|ataques)\s+(?:do tipo\s+)?(\w+)\b[^.]*?n[ãa]o causam dano/i.exec(s),t=m&&TYPES.find(x=>x.toLowerCase()===m[1].toLowerCase());
        if(t){const [head,...rest]=s.split(/,\s*enquanto\s+/i),h=/(?:restauram?|recuperam?)\s+(?:(\d+)\s*%|1\s*\/\s*(\d+))/i.exec(head);
          a.immune.types.add(t);if(h)a.absorb[t]=h[1]?Number(h[1]):100/Number(h[2]);
          if(rest.length)parseGeneric(a,rest.join(", enquanto "));continue;}}
      // imunidades
      if(/imune|immune|n[ãa]o pode ser|cannot be|impede/i.test(s)){
        if(!/de p[óo]|powder/i.test(s))statusKeys(s).forEach(k=>{a.immune.status.add(k);if(k==="psn")a.immune.status.add("tox");if(k==="brn")a.immune.status.add("dbrn");});
        // "imune a Burn e Deep Burn": as duas formas, não só a mais forte
        if(a.immune.status.has("dbrn")&&/(?<!deep )\bburn(?:ed)?\b/i.test(s))a.immune.status.add("brn");
        if(a.immune.status.has("tox")&&/(?<!badly )\bpoison(?:ed)?\b(?!\s*(?:type|$))/i.test(s)&&!/(?:golpes|moves) (?:do tipo )?poison/i.test(s))a.immune.status.add("psn");
        if(/flinch|hesit/i.test(s))a.immune.flinch=true;
        if(/de p[óo]|powder/i.test(s))a.immune.powder=true;
        if(/drenam|leech seed|drain/i.test(s))a.immune.drain=true;
        if(/intimida|medo|intimidate/i.test(s))a.immune.intimidate=true;
        // "imune a redução de Defesa Especial": só aquele atributo; "toda sua equipe imune" vale para o time
        {const m=/imunes?\s+(?:a|à|às)\s+redu(?:ção|coes|ções|cao)\s+(?:de|d[oa]s?)\s+([^.;]+)/i.exec(s);if(m){const L=statsIn(m[1]);if(L.length)a.immune[/(?:equipe|time|aliados)[^.]*imune/i.test(s)?"teamStats":"stats"].push(...L);}}
        if(/redu[çc][õo]es de (attack|ataque)|stat drops?|redu[çc][õo]es de atributos/i.test(s))a.immune.statDrop=true;
        const tm=/(?:imune a|immune to) (?:golpes |moves |ataques )?(?:do tipo )?(\w+)/i.exec(s);
        if(tm){const t=TYPES.find(x=>x.toLowerCase()===tm[1].toLowerCase())||TYPE_PT[tm[1].toLowerCase()];if(t)a.immune.types.add(t);}
        // a mesma frase pode trazer um redutor: "é imune a Burn, e Moves Fire causam −2 dados da QD contra ele"
        {const g=/,\s*(?:e|mas)\s+((?:moves|golpes)\s[^.]*dados?\s+da\s+QD[^.]*contra (?:o usu[áa]rio|ele|ela)[^.]*)/i.exec(s);if(g)parseGeneric(a,g[1]);}
        continue;
      }
      // bônus em clima: "Durante chuva ..., seus ataques do tipo Water causam +1d6"
      const wk=weatherKey(s);
      if(wk&&/durante|enquanto|while|during|sob|em clima/i.test(s)){
        const dm=/\+\s*(\d)\s*(?:d6|dados?\s+da\s+QD)/i.exec(s);const ts=typesIn(s);
        if(dm)a.weatherBoost.push({weather:wk,types:ts,dice:Number(dm[1])});
        if(/speed|velocidade/i.test(s)&&/(dobra|aument|ganha|double)/i.test(s))a.weatherSpeed=wk;
        if(!dm&&!a.weatherSpeed)a.notes.push(s);
        continue;
      }
      // Wonder Guard escrita na ficha: "Moves diretos que não sejam super efetivos não causam dano ao usuário"
      if(/(?:n[ãa]o (?:sejam|s[ãa]o|forem) super[- ]?efetivos?[^.]*(?:n[ãa]o causam|sem) dano|s[óo] (?:é atingido|recebe dano|sofre dano)[^.]*super[- ]?efetiv)/i.test(s)){a.wonder=true;continue;}
      // Unsealed Soul: o golpe bloqueado volta em quem bateu, e a alma segura a casca uma vez
      {const m=/bloque\w*[^.]*(?:atacante|inimigo|agressor)[^.]*perde\s+(\d+)\s*\/\s*(\d+)/i.exec(s);if(m){a.wonderHurt=Number(m[1])/Number(m[2]);continue;}}
      if(/(?:uma|1) vez por batalha[^.]*(?:derrub|nocaut|desmai)[^.]*(?:fica|permanece|sobrevive)[^.]*1 (?:de )?(?:hp|vida)/i.test(s)){a.soulOnce=true;continue;}
      // Twin Strike: o primeiro golpe depois de entrar sai duas vezes
      if(/(?:executa|usa|repete)[^.]*primeir[oa] (?:golpe|move|ataque)[^.]*(?:segunda vez|duas vezes|de novo|novamente)/i.test(s)){a.twin=true;continue;}
      if(/ignora[^.]*imunidades?[^.]*(?:habilidades?|abilit(?:y|ies))/i.test(s)){a.breakImmune=true;continue;}
      // "sempre que receber / ocorrer um aumento de Estágios…, cura em 1/6 a vida de toda a equipe"
      {const m=/(receb\w*|ocorr\w*|ganh\w*|houver)\s+(?:um\s+|qualquer\s+)?aumento\s+(?:de|nos?)\s+est[áa]gios?([^,]*),\s*(?:cura|recupera)\w*\s+(?:em\s+)?(?:(\d+)\s*\/\s*(\d+)|(\d+)\s*%)[^.]*(?:equipe|time|aliados)/i.exec(s);
        if(m){a.stageHeal={team:/equipe|time|aliad/i.test(m[2]),stats:statsIn(m[2]),frac:m[5]?Number(m[5])/100:Number(m[3])/Number(m[4])};continue;}}
      // ao entrar em campo
      if(/ao entrar em campo|sempre que entra|quando entra em campo|on (?:switch|entering)|ao entrar na batalha|ao ser enviado/i.test(s)){
        const wk2=weatherKey(s);
        if(wk2&&/cria|ativa|invoca|summons?|inicia|causa/i.test(s)){const t=/(\d+)\s*(?:turnos|rodadas)/i.exec(s);a.onEnter.weather={kind:wk2,turns:t?Number(t[1]):5};}
        if(/campo real|royal field/i.test(s)){const t=/(\d+)\s*(?:turnos|rodadas)/i.exec(s);a.onEnter.field={kind:"royal",turns:t?Number(t[1]):3};}
        parseStages(s,"self").forEach(x=>a.onEnter.stages.push(x));
        continue;
      }
      if(/^inimigos recebem|^os inimigos|^oponentes recebem/i.test(s)&&/est[áa]gio/i.test(s)&&/primeiro turno|first turn/i.test(s)){
        parseStages(s,"foe").forEach(x=>{if(x.stat==="acc")a.onEnter.foeAccFirstTurn=x.n;else a.onEnter.stages.push({...x,who:"foe",rounds:1});});continue;
      }
      if(/todos os aliados/i.test(s)&&/est[áa]gio/i.test(s)){parseStages(s,"team").forEach(x=>a.onEnter.stages.push({...x,who:"team"}));continue;}
      // derrotar / nocautear
      if(/derrota|nocaute|derrubar|knocks? out|faints? a|defeats?/i.test(s)){
        parseStages(s,"self").forEach(x=>a.onKO.stages.push({...x,who:"self"}));
        const h=/recupera\s+(\d+)\s*%/i.exec(s);if(h)a.onKO.healPct=Number(h[1]);
        const nx=/\+\s*(\d)\s*(?:d6|dados?\s+da\s+QD)[^.]*pr[óo]ximo ataque( f[íi]sico)?/i.exec(s);if(nx)a.onKO.nextPhys=Number(nx[1]);
        continue;
      }
      // HP baixo
      const hp=/hp[^.]*(?:abaixo de|menos de|cai (?:para|abaixo)|below|at or below)\s*(?:de\s*)?(\d+)\s*%|(?:1\/3|um ter[çc]o) ou menos/i.exec(s);
      if(hp){const pct=hp[1]?Number(hp[1]):34;a.lowHp={pct,stages:parseStages(s,"self").map(x=>({...x,who:"self"})),once:/uma vez|once/i.test(s)};
        const ts=typesIn(s);if(ts.length&&/(1,5|\+\s*1\s*(?:d6|dado da QD)|dano)/i.test(s))a.pinch=ts[0];continue;}
      // ao receber golpe de contato
      if(/(recebe|sofre|[ée] atingid\w*|is hit|takes? damage)[^.]*(f[íi]sico|contato|contact|physical)/i.test(s)||/golpes de contato contra/i.test(s)
        ||/(?:for|quando|ao ser)\s+atingid\w*[^.]*(?:f[íi]sico|contato)/i.test(s)&&!/(?:alvo|inimig\w*|oponente)\s+(?:for|[ée])\s+atingid/i.test(s)&&statusKeys(s).length){
        const sts=statusKeys(s);const ch=chanceIn(s);
        sts.forEach(st=>a.onHurtContact.push({st,chance:ch===100&&/podem|pode|may/i.test(s)?30:ch}));
        continue;
      }
      // ao acertar
      if(/acerta|acertar|hits?|ao usar|quando usa/i.test(s)&&/est[áa]gio/i.test(s)){
        const cond={};
        if(/f[íi]sico|physical/i.test(s))cond.cat="physical";if(/especial|special/i.test(s))cond.cat="special";
        if(/contato|contact/i.test(s))cond.contact=true;
        if(/cr[íi]tico|critical/i.test(s))cond.crit=true;
        if(/flinch|recuar|hesitar/i.test(s))cond.flinch=true;
        // "do tipo Fighting" / "Se o golpe for Fire ou Fighting"
        const parts=s.split(/\.\s*/);
        parseStages(s,"self").forEach(x=>{
          const seg=s;const tm=/(?:do tipo|for|tipo)\s+((?:\w+)(?:\s+ou\s+\w+)*)/i.exec(seg);
          const ts=tm?typesIn(tm[0]):[];
          a.onHit.push({cond:{...cond,types:ts.length?ts:null},stage:{...x,who:x.who==="foe"?"foe":"self"}});
        });
        if(/at[ée] errar|mant[ée]m[^.]*at[ée] errar/i.test(s))a.keepOnMiss=true;
        continue;
      }
      if(/se o golpe for/i.test(s)&&/est[áa]gio/i.test(s)){
        const ts=typesIn(s);parseStages(s,"self").forEach(x=>a.onHit.push({cond:{types:ts,contact:true},stage:{...x,who:"self"}}));continue;
      }
      // fim do turno
      if(/fim de cada turno|fim do turno|end of each turn|ao fim de cada rodada/i.test(s)){
        parseStages(s,"self").forEach(x=>a.endTurn.stages.push(x));
        const h=/recupera\s+(\d+)\s*%|recupera\s+1\/(\d+)/i.exec(s);if(h)a.endTurn.healPct=h[1]?Number(h[1]):Math.round(100/Number(h[2]));
        continue;
      }
      // dano recebido reduzido: "recebe -1d6 de dano Fire"
      const dt=/recebe\s*[−\-–]\s*(\d)\s*(?:d6|dados?\s+da\s+QD)\s*de dano\s*(\w+)?/i.exec(s);
      if(dt){const t=TYPES.find(x=>x.toLowerCase()===String(dt[2]||"").toLowerCase());a.dmgTaken.push({type:t||null,dice:-Number(dt[1]),fullHp:/hp cheio|full hp/i.test(s)});continue;}
      // pouco efetivo vira neutro
      if(/pouco efetivos?[^.]*(neutro|normal)|not very effective[^.]*(normal|neutral)/i.test(s)){a.tinted=true;continue;}
      if(/multi-?hit[^.]*(m[áa]ximo|maximum)/i.test(s)){a.maxHits=true;continue;}
      {const sc=parseScale(s),et=parseEntryTurn(s);
        if(sc.length||et){a.scale.push(...sc);if(et)a.entryTurn=et;continue;}}
      if(parseGeneric(a,s))continue;
      a.notes.push(s);
    }
    const off=OFFICIAL[nm];if(off)off(a);
    if(SPECIAL[nm])SPECIAL[nm](a,T);
    if(CORRIGE[nm])CORRIGE[nm](a,T);
    // quantos dados Guts, Blaze, Torrent, Overgrow e Swarm somam: o número do texto, ou 2
    {const m=/\+\s*(\d)\s*(?:d6|dados?\b)/i.exec(T);if(a.guts||a.pinch)a.forcaN=m?Number(m[1]):2;}
    // o texto e a regra oficial diziam a mesma coisa duas vezes (Static dava 30% + 30%)
    {const v=new Set();a.onHurtContact=a.onHurtContact.filter(x=>!v.has(x.st)&&v.add(x.st));}
    return a;
  }
  /* Leituras erradas do texto: o efeito certo destas está em arena-habilidades-v8.js */
  const semTipo=(a,...t)=>t.forEach(x=>a.immune.types.delete(x)),semSt=(a,...t)=>t.forEach(x=>a.immune.status.delete(x));
  const CORRIGE={
    "healer":a=>{semTipo(a,"Poison");},"immunity":a=>{semTipo(a,"Poison");},"leaf guard":a=>{a.immune.status.clear();a.immune.types.clear();},
    "magic guard":a=>{a.immune.status.clear();},"levitate":a=>{semSt(a,"tox","psn");},"eelevate":a=>{semSt(a,"tox","psn");a.immune.types.add("Ground");},
    "guts":a=>{a.onHurtContact=[];},"toxic debris":a=>{a.onHurtContact=[];},"keen eye":a=>{a.immune.statDrop=false;},"draconic rampage":a=>{a.immune.statDrop=false;a.breakImmune=true;},
    "magnet pull":a=>{a.onEnter.stages=[];},"download":a=>{a.onEnter.stages=[];},"commander":a=>{a.onEnter.stages=[];},"wimp out":a=>{a.endTurn.stages=[];},"grass pelt":a=>{a.endTurn.healPct=0;},"poison heal":a=>{a.endTurn.healPct=0;},
    "speed boost":a=>{a.endTurn.stages=[{who:"self",stat:"spe",n:1,cap:3}];},"gluttony":a=>{a.lowHp=null;},"harvest guardian":a=>{a.onKO.stages=[];},"predatory bloom":a=>{a.onKO.healPct=0;},
    "chilling neigh":a=>{a.onKO.stages=[{who:"self",stat:"atk",n:1,cap:null}];},"as one (glastrier)":a=>{a.onKO.stages=[{who:"self",stat:"atk",n:1,cap:null}];},
    "relentless combo":a=>{a.onHit=[];},"jaw dominus":a=>{a.onHit=[];},"verdant rampage":a=>{a.onHit=[];},"undertow":a=>{a.onHit=[];},"white funeral":a=>{a.onHit=[];},"fossil sovereign":a=>{a.onHit=[];},"tidal armor":a=>{a.onHit=[];},"counterstep":a=>{a.onHit=[];},
    "rock head":a=>{a.dmgTaken=[];},"telepathy":a=>{a.dmgTaken=[];},"aura break":a=>{a.guard=[];},"purifying salt":a=>{["psn","tox","brn","dbrn","par","slp","frz"].forEach(x=>a.immune.status.add(x));},
    "eter force":a=>{a.immune.types.delete("Ground");a.immune.types.delete("Fighting");},"riptide rush":a=>{a.weatherBoost=[];a.onHit=[{cond:{cat:"physical",types:["Water","Fighting"]},stage:{who:"self",stat:"spe",n:1}}];},"divider":a=>{a.breakImmune=true;}
  };

  /* Abilities com regras que não cabem nos padrões acima. O motor lê
     estas marcações em pontos específicos da batalha. */
  /* Zero to Hero: quanto a Hero Form tem a mais que a Zero Form (o HP é igual) */
  const HEROI={delta:{atk:90,def:25,spa:53,spd:25,spe:0},types:["Water"],
    img:"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10256.png",
    serve:p=>/palafin/i.test(`${p?.species||""} ${p?.name||""} ${p?.baseName||""} ${p?.apiData?.speciesName||""}`),
    // mantém a versão shiny. "Palafin Zero" vira "Palafin Hero"; apelido fica com "(Hero)"
    arte:src=>/official-artwork\/(shiny\/)?964\.png/.test(src||"")?src.replace("964.png","10256.png"):HEROI.img,
    nome:n=>/zero/i.test(n)?n.replace(/zero/i,"Hero"):/palafin/i.test(n)?`${n} Hero`:`${n} (Hero)`};
  const SPECIAL={
    "zero to hero":a=>{a.heroi=true;a.notes=[];},
    // atributo reduzido pelo inimigo: +2 Attack por 2 rodadas e +1 dado nos físicos do turno
    "defiant":a=>{a.defiant=true;a.notes=[];},
    // Mega Kleavor: perigos no máximo e que ninguém retira; o +50% de Power em Rock está em FORCA
    "scorching rocks":a=>{a.hazFixo=true;a.notes=[];},
    "sharpness":a=>{a.notes=[];},"strong jaw":a=>{a.notes=[];},
    "royal field":a=>{a.onEnter.field={kind:"royal",turns:3};a.onEnter.stages=a.onEnter.stages.filter(x=>!(x.who==="foe"&&x.stat==="spe"));a.immune.powder=true;a.royal=true;},
    "command pheromone":a=>{a.onEnter.stages=[{who:"team",stat:"atk",n:1,cap:3}];a.onEnter.foeAccFirstTurn=-1;a.onKO.healPct=a.onKO.healPct||10;},
    // valem mesmo se a ficha tiver só o nome da ability, sem o texto
    "sire pheromone":a=>{a.stageHeal=a.stageHeal||{team:false,stats:["def","spd"],frac:1/6};if(!a.immune.stats.length)a.immune.stats=["spd"];},
    "queen fragrancy":a=>{a.stageHeal=a.stageHeal||{team:true,stats:[],frac:1/6};if(!a.immune.teamStats.length)a.immune.teamStats=["spd"];},
    "superior commander":a=>{if(!a.onEnter.stages.length)a.onEnter.stages=["atk","def","spa"].map(stat=>({who:"team",stat,n:1,cap:3}));a.onEnter.foeAccFirstTurn=a.onEnter.foeAccFirstTurn||-2;a.onKO.healPct=a.onKO.healPct||25;},
    // névoa ao entrar: envenena todos os inimigos em campo
    "toxic aura":a=>{a.onEnter.foeStatus="psn";a.notes=[];},
    // abaixo de 50% do HP, uma vez por batalha e até o fim dela: −1 QD recebido e Defense não cai
    "sand core":a=>{a.sandCore=true;a.lowHp=null;a.dmgTaken=[];a.notes=[];},
    // +1 Defense a cada golpe físico; +1 QD em Water na chuva ou em água profunda
    // resistiu por tipagem: +2 QD no próximo ataque; imunidade: +3 QD e cura 1/16. Até 3 cargas, perdidas se errar
    "aegis sovereign":a=>{a.aegis={resist:2,immune:3,max:3,heal:1/16,stage:"spa"};a.notes=[];},
    // contato sofrido: +1 Defense (até +3); Water +5 fixo na chuva ou em água profunda;
    // golpe Dark de contato com +2 Defense ou mais: +12 fixo e gasta os estágios de Defense
    "abyssal reef":a=>{a.hurtStage={cat:"physical",stat:"def",n:1,cap:3,contato:true};a.deepBoost={type:"Water",dice:0,flat:5};a.reef={type:"Dark",min:2,flat:12};a.hitBack=[];a.weatherBoost=[];a.dmgBoost=[];a.scale=[];a.notes=[];},
    "pressure reef":a=>{a.hurtStage={cat:"physical",stat:"def",n:1};a.deepBoost={type:"Water",dice:1};a.weatherBoost=[];a.notes=[];},
    // sem críticos, −5 em golpe super efetivo e metade dos dados no primeiro golpe físico da batalha
    "battle armor":a=>{a.noCrit=true;a.seFlat=5;a.plate=true;a.notes=[];},
    "swagger drive":a=>{a.onEnter.stages=[{who:"self",stat:"atk",n:1}];a.onHit=a.onHit.filter(h=>!h.cond.crit);a.critMode={turns:2,physDice:1,immuneDrops:["atk","spe"]};},
    "toxic shell":a=>{a.onHurtContact=[{st:"psn",chance:35}];a.immune.status.add("tox");a.immune.drain=true;a.immune.seed=true;},
    "emergency dash":a=>{a.lowHp={pct:50,stages:[{who:"self",stat:"spe",n:2}],once:true};},
    "hydro rush":a=>{a.onHit=[{cond:{cat:"physical",types:["Fighting"]},stage:{who:"self",stat:"spe",n:1}}];a.weatherBoost=[{weather:"rain",types:["Water"],dice:1}];},
    "hydro rush+":a=>{},
    "killer instinct":a=>{a.onKO={stages:[{who:"self",stat:"spe",n:1}],healPct:0,nextPhys:1};},
    "kappa style":a=>{a.maxHits=true;a.onKO.stages=[{who:"self",stat:"acc",n:1}];},
    "aerial momentum":a=>{a.aerial=true;a.onHit=[{cond:{flinch:true},stage:{who:"self",stat:"spe",n:1,cap:3}}];},
    "blazing heart":a=>{a.onHit=[{cond:{contact:true},stage:{who:"self",stat:"atk",n:1,cap:3}},{cond:{contact:true,types:["Fire","Fighting"]},stage:{who:"self",stat:"spe",n:1}}];a.keepOnMiss=true;},
    // piche de Elegoop e Tartusk: o item não sai, e quem encosta fica preso (o motor dá 1 turno de −1 QD em Elegoop e 2 em Tartusk)
    "sticky mud":(a,T)=>{a.stick={spe:0};a.tar={dmg:/elegoop/i.test(T||"")&&!/tartusk|usu[áa]rio/i.test(T||"")?1:2,trap:2};a.notes=[];},
    "sticky hold":a=>{a.stick={spe:1};a.notes=[];},
    // linha do Pupitar de Elysium: +1 dado em Fire e Steel especiais e −1d6 no primeiro golpe físico da rodada
    "forge belly":a=>{a.shell={frac:0,burn:0};a.dmgBoost=[{dice:1,cond:{cat:"special",types:["Fire","Steel"],overHalf:true}}];a.onHurtContact=[{st:"brn",chance:30}];a.hitBack=[];a.notes=[];},
    // quando a couraça segura o golpe, o atacante perde 1/16 da Vida e, se encostou, tem 40% de Burn
    "kiln shell":a=>{a.shell={frac:1/16,burn:40};a.dmgBoost=[{dice:1,cond:{cat:"special",types:["Fire","Steel"]}}];a.onHurtContact=[];a.hitBack=[];a.notes=[];},
    "water veil":a=>{a.immune.status.add("brn");a.immune.status.add("dbrn");}
  };

  /* Atributo alto: acima de 175, +5 fixo a cada 25 pontos (176, 201, 226, 251), no máximo 20.
     No Attack/Sp.Atk soma no dano; no Defense/Sp.Def tira do dano, sem passar da metade do golpe. */
  const highStat=v=>{v=Number(v)||0;return v<=175?0:Math.min(20,Math.ceil((v-175)/25)*5);};
  /* o item pode sair do Pokémon? Mega Stone e Z-Crystal não saem */
  const tiravel=it=>!!it?.name&&(!/(?:[a-z]ite(?: [xyz])?|ium z)$/i.test(String(it.name).trim())||/^eviolite$/i.test(String(it.name).trim()));
  /* usos por batalha dos golpes de cura: 100% da Vida = 1, a partir de 50% = 3, menos = 5. Roubo de vida e cura passiva não têm limite. */
  const curaUsos=m=>{const fx=m?.fx||parseMove(m);if(!fx||String(m?.category||"").toLowerCase()!=="status")return 0;const h=fx.heal||100*Math.max(0,...(fx.leitor||[]).filter(r=>!r.q||r.q==="usa").flatMap(r=>r.ef).map(e=>e.k==="cura"&&/^(eu|time|ali|um)$/.test(e.w)?e.f||0:0));return fx.rest||h>=100?1:h>=50||fx.mech?.wish?3:h>0?5:0;};
  const api={MARCAS,marcas,marca,marcaDe,fraseMarca,semResist,propria,HEROI,tipo2,curaUsos,forca,forcaPct,tiravel,highStat,convertMove,domainTypes,parseScale,parseEntryTurn,canon,moveCond,MECHANICS,parseMove,parseAbility,parseStages,statusKeys,weatherKey,STAT_LABEL,STATUS_LABEL,WEATHER_LABEL,TERRAIN_LABEL,TERRAIN_MOVES,key,SEMI_HIT,MECH};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.hhArenaRules=api;
})(typeof window!=="undefined"?window:globalThis);
