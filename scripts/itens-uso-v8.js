/* ============================================================
   V8 — O que cada item faz fora da cura e do item segurado.
   spec(slug)  → uso pela Mochila: em um Pokémon (alvo "mon") ou pelo treinador (alvo "eu")
   arena(slug) → uso durante a batalha (o motor aplica em useItem)
   texto(slug) → descrição que aparece na Mochila, na Loja e no Itemdex
   semUso(it)  → itens de história e coleção que a ficha não usa
   Os efeitos que duram (Repel, Lure, flautas, Honey, Mulch) ficam em inventory.efeitos.
   A parte de contas roda no Node (tests/itens-uso.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const V=typeof require==="function"&&typeof module==="object"?require("./vitaminas-v8.js"):root.hhVitaminas;
  const n=v=>Math.max(0,Math.round(Number(v)||0)),KEYS=["hp","atk","def","spa","spd","spe"],TIPOS="normal fire water electric grass ice fighting poison ground flying psychic bug rock ghost dragon dark steel fairy".split(" "),Cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
  const CORTA={"pomeg-berry":"hp","kelpsy-berry":"atk","qualot-berry":"def","hondew-berry":"spa","grepa-berry":"spd","tamato-berry":"spe"};
  const REPEL={repel:100,"super-repel":200,"max-repel":250},LURE={lure:100,"super-lure":200,"max-lure":250},FOGE=["poke-doll","fluffy-tail","poke-toy"];
  const TROCA={"red-shard":["fire-stone",{"red-shard":3}],"blue-shard":["water-stone",{"blue-shard":3}],"yellow-shard":["thunder-stone",{"yellow-shard":3}],"green-shard":["leaf-stone",{"green-shard":3}],"shoal-salt":["shell-bell",{"shoal-salt":4,"shoal-shell":4}],"shoal-shell":["shell-bell",{"shoal-salt":4,"shoal-shell":4}]};
  const NOMET={"fire-stone":"Fire Stone","water-stone":"Water Stone","thunder-stone":"Thunder Stone","leaf-stone":"Leaf Stone","shell-bell":"Shell Bell"};
  const NECTAR={"red-nectar":["Fire","Baile",741],"yellow-nectar":["Electric","Pom-Pom",10123],"pink-nectar":["Psychic","Pa'u",10124],"purple-nectar":["Ghost","Sensu",10125]};
  const LENCO={"red-scarf":["estilo","Coolness"],"blue-scarf":["beleza","Beauty"],"pink-scarf":["fofura","Cuteness"],"green-scarf":["astucia","Smartness"],"yellow-scarf":["forca","Toughness"]};
  /* adubo: cada saco vale para 12 plantas suas. comeca = quanto a muda já nasce crescida */
  const ADUBO={"growth-mulch":{comeca:.25,t:"As mudas que você plantar já nascem com 25% do caminho feito."},"boost-mulch":{comeca:.4,t:"As mudas que você plantar já nascem com 40% do caminho feito."},"damp-mulch":{agua:2,t:"A terra que você regar fica molhada pelo dobro do tempo."},"stable-mulch":{agua:3,t:"A terra que você regar fica molhada pelo triplo do tempo."},"rich-mulch":{mais:2,t:"Cada colheita sua dá mais 2 frutas."},"gooey-mulch":{mais:1,t:"Cada colheita sua dá mais 1 fruta."},"surprise-mulch":{outra:.35,t:"Cada colheita sua tem 35% de chance de dar também uma fruta de outra planta."},"amaze-mulch":{mais:2,outra:.35,t:"Cada colheita sua dá mais 2 frutas e tem 35% de chance de dar uma de outra planta."}},SACO=12;
  /* frutas sem outro uso fora da batalha: petisco que deixa o Pokémon mais feliz */
  const PETISCO=/^(razz|bluk|nanab|wepear|pinap|cornn|magost|rabuta|nomel|spelon|pamtre|watmel|durin|belue)-berry$/,FELIZ=5;
  /* Nanab e parentes também acalmam: o arremesso fica mais fácil */
  const CALMA={"nanab-berry":5,"silver-nanab-berry":10,"golden-nanab-berry":15};
  const FRUTA_CAP={"razz-berry":["razz",10],"silver-razz-berry":["razz",15],"golden-razz-berry":["razz",25],"nanab-berry":["nanab",.1],"silver-nanab-berry":["nanab",.05],"golden-nanab-berry":["nanab",0],"pinap-berry":["pinap",1],"silver-pinap-berry":["pinap",2],"golden-pinap-berry":["pinap",3]};
  const st=(stat,amount)=>({kind:"stage",stat,amount}),XS={attack:"atk",defense:"def",speed:"spe",accuracy:"accuracy","sp-atk":"spa","sp-def":"spd"};
  function arena(s){
    s=String(s||"");let m;
    if((m=/^x-(attack|defense|speed|accuracy|sp-atk|sp-def)-([236])$/.exec(s)))return st(XS[m[1]],Number(m[2]));
    if((m=/^dire-hit(?:-([23]))?$/.exec(s)))return {kind:"crit",amount:Number(m[1]||1)};
    return {"guard-spec":{kind:"nevoa"},"max-mushrooms":{kind:"stageAll",amount:1},"reset-urge":{kind:"zera"},
      ether:{kind:"usos",amount:1},"leppa-berry":{kind:"usos",amount:1},"hopo-berry":{kind:"usos",amount:1},elixir:{kind:"usos",amount:2},"max-ether":{kind:"usos",amount:99},"max-elixir":{kind:"usos",amount:99},
      "blue-flute":{kind:"cureCondition",condition:"Dormindo",reusa:true},"yellow-flute":{kind:"cureCondition",condition:"Confuso",reusa:true},"red-flute":{kind:"amor",reusa:true},"max-honey":{kind:"reviveFull"},"rage-candy-bar":{kind:"healFlat",amount:20},
      "lansat-berry":{kind:"crit",amount:2},"micle-berry":{kind:"mira",amount:20},"custap-berry":{kind:"antes"},"kee-berry":st("def",1),"maranga-berry":st("spd",1),"enigma-berry":{kind:"healFraction",num:1,den:4}}[s]||null;
  }
  function spec(s,it){
    s=String(s||"");const mon=(kind,o)=>({alvo:"mon",kind,...o}),eu=(kind,o)=>({alvo:"eu",kind,...o});let m;
    if(CORTA[s])return mon("corta",{stat:CORTA[s]});if(PETISCO.test(s))return mon("petisco");if(s==="fresh-start-mochi")return mon("cortaTudo");
    if((m=/^([a-z]+)-mint$/.exec(s)))return mon("nature",{nature:Cap(m[1])});
    if((m=/^([a-z]+)-tera-shard$/.exec(s))&&TIPOS.includes(m[1]))return mon("tera",{tipo:Cap(m[1])});
    if(s==="ability-capsule"||s==="ability-patch")return mon("ability",{oculta:s==="ability-patch"});
    if(s==="bottle-cap")return mon("tampa");if(s==="gold-bottle-cap")return mon("tampaOuro");
    if(NECTAR[s])return mon("nectar",{f:NECTAR[s]});
    if(s==="linking-cord"||/^galarica-(cuff|wreath)$/.test(s)||it?.category==="evolution")return mon("evolui",{slug:s});
    if(REPEL[s])return eu("repel",{n:REPEL[s]});if(LURE[s])return eu("lure",{n:LURE[s]});
    if(s==="black-flute"||s==="white-flute")return eu("flauta",{f:s.split("-")[0],reusa:true});
    if(s==="honey")return eu("mel");if(s==="escape-rope")return eu("corda");
    if(ADUBO[s])return eu("adubo",{k:s});if(TROCA[s])return eu("troca",{da:TROCA[s][0],pede:TROCA[s][1]});
    return null;
  }
  function captura(s){
    const f=FRUTA_CAP[s];if(!f)return "";return f[0]==="razz"?`Na captura: +${f[1]} no NAC até o fim do encontro.`:f[0]==="nanab"?`Na captura: +${CALMA[s]} no arremesso e o selvagem ${f[1]?`foge menos (${Math.round(f[1]*100)}% por erro, em vez de 25%)`:"não foge mais"}.`:`Na captura: se você capturar, ganha ${f[1]} ite${f[1]>1?"ns":"m"} a mais.`;
  }
  const plano=t=>String(t||"").replace(/^Efeito oficial:.*$/,"");
  function texto(s,it){
    s=String(s||"");const q=spec(s,it),a=arena(s),cat=it?.category||"",old=String(it?.description||"");
    /* estas valem seguradas: o texto oficial (que a Arena lê) fica como está */
    if(/^(lansat|micle|custap|kee|maranga|enigma)-berry$/.test(s))return old;
    if(s==="leppa-berry"||s==="hopo-berry")return "Segurado: quando acabam os usos de um golpe de cura, é consumida e devolve 1 uso. Pela Mochila, na batalha, devolve 1 uso de cada.";
    const cap=captura(s);if(cap)return `${cap}${PETISCO.test(s)?` Como petisco, +${FELIZ} de Felicidade.`:""}`;
    if(q)switch(q.kind){
      case "petisco":return `Petisco: +${FELIZ} de Felicidade. Também vale nos Concursos.`;
      case "corta":return `Tira até 5 pontos de Vitaminas de ${V.NOME[q.stat]} e dá 10 de Felicidade.`;
      case "cortaTudo":return "Tira todos os pontos de Vitaminas e Penas, para distribuir de novo.";
      case "nature":return `Troca a Nature do Pokémon para ${q.nature}. O bônus por nível passa para o atributo novo.`;
      case "tera":return `Muda o Tera Type do Pokémon para ${q.tipo}.`;
      case "ability":return q.oculta?"Troca a Ability pela oculta da espécie, ou da oculta de volta para uma comum.":"Troca a Ability pela outra Ability comum da espécie.";
      case "tampa":return `Completa os pontos de Vitaminas de um atributo à sua escolha, até ${V.POR}.`;
      case "tampaOuro":return `Completa os ${V.TOTAL} pontos de Vitaminas, começando pelos melhores atributos.`;
      case "nectar":return `Muda Oricorio para o Estilo ${q.f[1]} (${q.f[0]}).`;
      case "evolui":return s==="linking-cord"?"Faz evoluir quem só evolui por troca. É gasto na evolução.":/^(Evolução|.*evolui)/.test(old)&&!/^Item (de|registrado)/.test(old)?old:"Item de evolução. Use em quem evolui com ele; é gasto na evolução.";
      case "repel":return `Por ${q.n} passos, nenhum Pokémon selvagem aparece no mato.`;
      case "lure":return `Por ${q.n} passos, a chance de aparecer um selvagem no mato dobra.`;
      case "flauta":return `${q.f==="black"?"Corta pela metade":"Dobra"} a chance de encontros enquanto estiver tocando. Use de novo para parar. Não se gasta.`;
      case "mel":return "O próximo passo no mato atrai um Pokémon selvagem.";
      case "corda":return "Na Aventura, leva você de volta à cidade sem perder nada.";
      case "adubo":return `${ADUBO[s].t} Um saco dá para ${SACO} plantas no Sítio.`;
      case "troca":return s.startsWith("shoal")?"4 Shoal Salt e 4 Shoal Shell viram um Shell Bell.":`3 iguais viram uma ${NOMET[q.da]}.`;
    }
    if(a)switch(a.kind){
      case "stage":return `Na batalha: +${a.amount} estágios de ${{atk:"Attack",def:"Defense",spe:"Speed",accuracy:"Precisão",spa:"Sp.Atk",spd:"Sp.Def"}[a.stat]}.`;
      case "crit":return `Na batalha: crítico aumentado +${a.amount} estágio${a.amount>1?"s":""} enquanto estiver em campo.`;
      case "nevoa":return "Na batalha: por 5 rodadas, os inimigos não reduzem os atributos do seu time.";
      case "stageAll":return "Na batalha: +1 estágio em Attack, Defense, Sp.Atk, Sp.Def e Speed.";
      case "zera":return "Na batalha: volta os estágios do Pokémon em campo para zero.";
      case "usos":{const t=a.amount>9?"Na batalha: devolve todos os usos dos golpes de cura.":`Na batalha: devolve ${a.amount} uso${a.amount>1?"s":""} de cada golpe de cura.`;return t;}
      case "amor":return "Na batalha: cura Attract. Não se gasta.";
      case "cureCondition":return `Na batalha: cura ${a.condition==="Dormindo"?"Sleep":"Confusão"}. Não se gasta.`;
      case "reviveFull":return "Revive um Pokémon com o HP Máximo.";case "healFlat":return `Restaura ${a.amount} HP.`;
    }
    if(FOGE.includes(s))return "Ao fugir de um selvagem, é gasto no lugar de 1 Vida.";
    if(LENCO[s])return `Segurado: nos Concursos, ajuda na entrada da categoria ${LENCO[s][1]}.`;
    return {"soothe-bell":"Segurado: dobra a Felicidade ganha.","amulet-coin":"Segurado: dobra o dinheiro ganho em batalhas. Não acumula com Luck Incense.","luck-incense":"Segurado: dobra o dinheiro ganho em batalhas. Não acumula com Amulet Coin.","lucky-egg":"Segurado: +50% de PPg nas batalhas. O meio PPg fica guardado para a próxima.",
      "cleanse-tag":"Segurado pelo primeiro da Equipe: os encontros no mato caem quase pela metade.","pure-incense":"Segurado pelo primeiro da Equipe: os encontros no mato caem quase pela metade.",everstone:"Segurado: impede a evolução por nível.","smoke-ball":"Segurado por alguém da Equipe: fugir de um selvagem não gasta Vida."}[s]||"";
  }
  const NADA=/^(plot-advancement|unused|event-items|data-cards|dynamax-crystals|tm-materials|picnic|sandwich-ingredients|curry-ingredients|all-mail|gameplay|species-candies|miracle-shooter)$/,SEM=/^(pp-up|pp-max|dynamax-candy|pass-orb|wishing-piece|galarica-twig|armorite-ore|dynite-ore|odd-keystone|strange-ball|discount-coupon)$/;
  /* itens que a ficha só guarda: não aparecem no Itemdex, a não ser que a pessoa peça */
  const semUso=it=>{const s=it?.apiName||"";if(!it||it.gm||spec(s,it)||arena(s)||texto(s,it))return false;return NADA.test(it.category||"")||SEM.test(s)||it.category==="loot"&&!preco(it);};
  /* tesouros que servem para vender */
  function preco(it){const s=it?.apiName||"";if(!it||spec(s,it)&&!TROCA[s]||!/^(loot|collectibles)$/.test(it.category||"")&&s!=="odd-keystone"||SEM.test(s)&&s!=="odd-keystone")return 0;const m=/vendido por (\d+)/.exec(it.preco0??it.description??"");return m?Number(m[1]):Math.floor(n(it.cost)/2);}

  /* ---------- contas puras ---------- */
  function corta(p,k){const t=V.tem(p,k),q=Math.min(5,t);if(!q)return 0;p.vitaminas={...p.vitaminas,[k]:t-q};p.stats[k]=Math.max(1,Number(p.stats[k])-q);if(k==="hp"){p.maxHp=Math.max(1,Number(p.maxHp)-q);p.currentHp=Math.min(p.maxHp,Number(p.currentHp)||0);}return q;}
  function completa(p,k){const q=Math.min(V.POR-V.tem(p,k),V.TOTAL-V.soma(p));if(q<=0)return 0;V.usa(p,{kind:"vitamina",stat:k,amount:q});return q;}
  /* chance de encontro no mato, com o que estiver valendo */
  const chance=(base,ef,lider)=>n(ef?.repel)>0?0:base*(n(ef?.lure)>0?2:1)*(ef?.flauta==="black"?.5:ef?.flauta==="white"?2:1)*(/^(cleanse tag|pure incense)$/i.test(String(lider?.heldItem||"").trim())?.6:1);
  const segura=(p,rx)=>rx.test(String(p?.heldItem||"").trim());
  const dinheiro=(v,time)=>(time||[]).some(p=>segura(p,/^(amulet coin|luck incense)$/i))?v*2:v;
  function sorte(p,ppg){if(!segura(p,/^lucky egg$/i)||ppg<=0)return 0;const m=n(p.ovoMeio)+ppg;p.ovoMeio=m%2;return Math.floor(m/2);}
  const api={CALMA,FELIZ,spec,arena,texto,semUso,preco,corta,completa,chance,dinheiro,sorte,segura,CORTA,REPEL,LURE,TROCA,ADUBO,SACO,LENCO,FRUTA_CAP,FOGE,NECTAR};
  if(typeof module==="object"&&module.exports)module.exports=api;
  root.hhItensUso=api;if(!root.document)return;

  /* ---------- no navegador ---------- */
  const U=()=>root.hhItemsUI,aviso=t=>{try{showToast(t);}catch(e){}},inv=()=>ensureTrainerData().inventory,ef=()=>{const I=inv();return I.efeitos=I.efeitos||{};},qt=s=>U()?.ownedQty(s)||0,nomeDe=s=>POKEAPI_ITEM_BY_SLUG.get(s)?.name||s;
  function gasta(s,q=1,nota=""){const e=U().owned().find(x=>x.apiName===s);return !!e&&U().removeEntry(e,q,"usado",nota)===q;}
  const salva=()=>{try{renderAll();}catch(e){console.error(e);}try{saveState();}catch(e){}};
  const time=()=>(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team");
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  /* janelinha de escolha */
  function escolhe(titulo,L){return new Promise(ok=>{const d=document.createElement("dialog");d.className="iu8";d.innerHTML=`<h3>${E(titulo)}</h3><div>${L.map((x,i)=>`<button type="button" data-i="${i}" ${x.off?"disabled":""}><b>${E(x.n)}</b>${x.t?`<small>${E(x.t)}</small>`:""}</button>`).join("")}</div><button type="button" class="sair">Cancelar</button>`;
    let v=null;d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;v=b.dataset.i!=null?L[b.dataset.i].v:null;d.close();});d.addEventListener("close",()=>{d.remove();ok(v);});d.addEventListener("keydown",e=>e.stopPropagation());document.body.append(d);d.showModal();});}
  async function abilities(p){
    const id=p.apiData?.pokemonId||p.apiData?.id||p.apiData?.pokemonName||(p.apiData?.source==="PokeAPI"?p.dex:"");if(!id||p.apiData?.integratedSpeciesId)return null;
    const r=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(String(id).toLowerCase())}`);if(!r.ok)throw 0;
    return (await r.json()).abilities.map(a=>({s:a.ability.name,n:officialAbilityEnglishName(a.ability.name),o:a.is_hidden}));}
  const mega=p=>p.gimmicks?.mega?.active?`Desfaça a Mega Evolução de ${p.name} antes.`:"";
  /* devolve {ok:"frase",curto} ou {erro}; gastar fica com quem chamou */
  async function noMon(p,q){
    const N=p.name,noAtual=f=>{const c=current;try{current=p;return f();}finally{current=c;}};
    if(q.kind==="petisco"){const h=root.hhLife?.addHappy(p,FELIZ)||0;return h?{ok:`${N} adorou! +${h} de Felicidade.`,curto:`+${h}`}:{erro:`${N} já está no máximo de Felicidade.`};}
    if(q.kind==="corta"){if(mega(p))return {erro:mega(p)};const c=corta(p,q.stat),h=root.hhLife?.addHappy(p,10)||0;return c||h?{ok:`${N}: ${c?`−${c} de ${V.NOME[q.stat]}, `:""}+${h} de Felicidade.`,curto:c?`−${c}`:`+${h}`}:{erro:`${N} não tem pontos de Vitaminas em ${V.NOME[q.stat]} e já está no máximo de Felicidade.`};}
    if(q.kind==="cortaTudo"){if(mega(p))return {erro:mega(p)};let t=0;for(const k of KEYS)while(V.tem(p,k))t+=corta(p,k);return t?{ok:`${N}: ${t} pontos de Vitaminas tirados.`,curto:`−${t}`}:{erro:`${N} não tem pontos de Vitaminas.`};}
    if(q.kind==="nature"){if(mega(p))return {erro:mega(p)};if(p.natureName===q.nature)return {erro:`${N} já é ${q.nature}.`};if(!findPokemonNature(q.nature))return {erro:"Nature não encontrada."};noAtual(()=>applyPokemonNature(q.nature));return {ok:`${N} agora é ${q.nature}.`,curto:q.nature};}
    if(q.kind==="tera"){noAtual(()=>ensureGimmicks());const t=p.gimmicks.tera;if(t.active)return {erro:`Desfaça a Tera de ${N} antes.`};if((t.choice||p.type1)===q.tipo)return {erro:`O Tera Type de ${N} já é ${q.tipo}.`};t.choice=q.tipo;t.type="";return {ok:`O Tera Type de ${N} agora é ${q.tipo}.`,curto:q.tipo};}
    if(q.kind==="tampa"){if(mega(p))return {erro:mega(p)};if(V.soma(p)>=V.TOTAL)return {erro:`${N} já tem os ${V.TOTAL} pontos de Vitaminas.`};const k=await escolhe(`Qual atributo de ${N}?`,KEYS.map(k=>{const c=Math.min(V.POR-V.tem(p,k),V.TOTAL-V.soma(p));return {v:k,n:V.NOME[k],t:c>0?`+${c}`:"Completo",off:c<=0};}));if(!k)return {nada:1};const c=completa(p,k);return {ok:`${N}: +${c} de ${V.NOME[k]}.`,curto:`+${c}`};}
    if(q.kind==="tampaOuro"){if(mega(p))return {erro:mega(p)};let t=0;for(const k of [...KEYS].sort((a,b)=>n(p.baseStats?.[b])-n(p.baseStats?.[a])))t+=completa(p,k);return t?{ok:`${N}: +${t} pontos nos melhores atributos.`,curto:`+${t}`}:{erro:`${N} já tem os ${V.TOTAL} pontos de Vitaminas.`};}
    if(q.kind==="nectar"){if(!/^oricorio/i.test(p.name)&&Number(p.dex)!==741)return {erro:"Só funciona em Oricorio."};if(p.type1===q.f[0])return {erro:`${N} já está nesse estilo.`};p.type1=q.f[0];p.type2="Flying";p.imageUrl=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${q.f[2]}.png`;return {ok:`${N} mudou para o Estilo ${q.f[1]}.`,curto:q.f[1]};}
    if(q.kind==="ability"){
      if(mega(p))return {erro:mega(p)};let L;try{L=await abilities(p);}catch(e){return {erro:"Não consegui buscar as Abilities agora. Tente de novo."};}
      if(!L)return {erro:`Só funciona em Pokémon oficiais. ${N} é da mesa.`};
      const at=L.find(a=>a.n===p.abilityName),O=q.oculta?(at?.o?L.filter(a=>!a.o):L.filter(a=>a.o)):L.filter(a=>!a.o&&a.n!==p.abilityName);
      if(!q.oculta&&at?.o)return {erro:`${N} está com a Ability oculta. Use um Ability Patch.`};if(!O.length)return {erro:q.oculta?`${N} não tem Ability oculta.`:`${N} só tem uma Ability comum.`};
      const T=await Promise.all(O.map(a=>fetchAbilityDescription(a.s).catch(()=>""))),v=await escolhe(`Trocar ${p.abilityName||"a Ability"} de ${N} por…`,O.map((a,i)=>({v:i+1,n:a.n,t:T[i]})));if(!v)return {nada:1};
      p.abilityName=O[v-1].n;p.abilityText=T[v-1]||"";p.abilityFromSpecies="";return {ok:`${N} agora tem ${p.abilityName}.`,curto:p.abilityName};}
    if(q.kind==="evolui"){
      const X=root.hhEvolution,L=X?.optionsOf(p)||[],i=L.findIndex(o=>o.item===q.slug||q.slug==="linking-cord"&&o.trade||o.held&&String(o.held).toLowerCase()===nomeDe(q.slug).toLowerCase());
      if(i<0)return {erro:`${N} não evolui com ${nomeDe(q.slug)}.`};const s=X.statusOf(p,L[i]);if(s.kind==="held"&&!s.ready)return {erro:`${N} precisa segurar ${nomeDe(q.slug)}.`};if(!s.ready)return {erro:`${N}: ${s.label}.`};
      state.currentId=p.id;current=p;U().close();try{renderAll();}catch(e){}X.openPreview(i,{fromChooser:true});return {nada:1};}
    return {erro:"Este item não tem uso automático."};
  }
  function comigo(s,q){
    const e=ef();
    if(q.kind==="repel"){if(n(e.repel)>0)return {erro:`Ainda faltam ${n(e.repel)} passos do último Repel.`};e.repel=q.n;e.lure=0;return {ok:`${nomeDe(s)}: ${q.n} passos sem encontros no mato.`};}
    if(q.kind==="lure"){if(n(e.lure)>0)return {erro:`Ainda faltam ${n(e.lure)} passos do último Lure.`};e.lure=q.n;e.repel=0;return {ok:`${nomeDe(s)}: ${q.n} passos com o dobro de encontros.`};}
    if(q.kind==="flauta"){e.flauta=e.flauta===q.f?"":q.f;return {ok:e.flauta?`${nomeDe(s)} tocando: ${q.f==="black"?"metade dos":"o dobro de"} encontros.`:`Você parou de tocar a ${nomeDe(s)}.`};}
    if(q.kind==="mel"){if(e.mel)return {erro:"O cheiro do Honey ainda está no ar. Ande no mato."};e.mel=1;return {ok:"O cheiro do Honey se espalhou. Ande no mato!"};}
    if(q.kind==="corda"){const r=root.hhExplore?.corda?.();return r===true?{ok:"Você voltou para a cidade."}:{erro:r||"Use na Aventura, andando pelo mapa."};}
    if(q.kind==="adubo"){if(e.adubo?.n>0&&e.adubo.k!==q.k)return {erro:`Ainda tem ${nomeDe(e.adubo.k)} para ${e.adubo.n} plantas.`};e.adubo={k:q.k,n:n(e.adubo?.n)+SACO};return {ok:`${nomeDe(s)} pronto para ${e.adubo.n} plantas no Sítio.`};}
    if(q.kind==="troca"){for(const k in q.pede)if(qt(k)<q.pede[k])return {erro:`Precisa de ${q.pede[k]} ${nomeDe(k)}. Você tem ${qt(k)}.`};for(const k in q.pede)gasta(k,q.pede[k],"troca");U().addOfficial(q.da,1);return {ok:`Você ganhou 1 ${nomeDe(q.da)}!`,pago:1};}
    return {erro:"Este item não tem uso automático."};
  }
  /* usa um item da Mochila; p só para os itens de Pokémon */
  let ocupado=false;
  async function usar(entry,p){
    const s=entry?.apiName||entry?.slug,q=spec(s,entry);if(!q||ocupado)return null;ocupado=true;
    try{const r=q.alvo==="mon"?await noMon(p,q):comigo(s,q);if(r.nada)return null;if(r.erro){aviso(r.erro);return {falhou:1};}
      if(!q.reusa&&!r.pago)gasta(s,1,q.alvo==="mon"?`em ${p.name}`:"");salva();aviso(r.ok);return r;}finally{ocupado=false;}
  }
  /* do gaveteiro da Bolsa (useBagItem): vale para o Pokémon aberto */
  api.daBolsa=item=>usar({...item,category:item.category},current);
  api.usar=usar;api.escolhe=escolhe;api.efeitos=ef;api.gasta=gasta;
  /* um passo no mundo: conta o Repel e o Lure */
  api.passo=()=>{const e=ef();for(const k of ["repel","lure"])if(n(e[k])>0&&--e[k]===0)aviso(k==="repel"?"O efeito do Repel acabou.":"O efeito do Lure acabou.");};
  api.mel=()=>{const e=ef();if(!e.mel)return false;e.mel=0;return true;};
  api.usaAdubo=c=>{const e=ef(),a=e.adubo,d=a?.n>0&&ADUBO[a.k];if(!d||!(c in d))return 0;if(--a.n<=0){delete e.adubo;aviso(`Acabou o saco de ${nomeDe(a.k)}.`);}return d;};
  /* fugir: quem segura Smoke Ball ou um boneco poupa a Vida */
  api.fuga=()=>{if(time().some(p=>segura(p,/^smoke ball$/i)))return "Smoke Ball";const s=FOGE.find(x=>qt(x)>0);return s?nomeDe(s):"";};
  api.foge=()=>{if(time().some(p=>segura(p,/^smoke ball$/i)))return "Smoke Ball";const s=FOGE.find(x=>qt(x)>0);if(s&&gasta(s,1,"ao fugir"))return nomeDe(s);return "";};
  api.captura=captura;api.frutas=todas=>Object.keys(FRUTA_CAP).filter(s=>todas||qt(s)>0).map(s=>({s,n:nomeDe(s),q:qt(s),k:FRUTA_CAP[s][0],v:FRUTA_CAP[s][1],calma:CALMA[s]||0}));
  api.vende=(entry,q)=>{const it=POKEAPI_ITEM_BY_SLUG.get(entry.apiName),v=preco(it);if(!v)return 0;const k=U().removeEntry(entry,q,"vendido",`por ₽ ${(v*q).toLocaleString("pt-BR")}`);if(!k)return 0;const t=ensureTrainerData();t.money=Number(t.money||0)+v*k;salva();return v*k;};
  /* o catálogo passa a dizer o que cada item faz aqui */
  for(const M of [POKEAPI_ITEM_BY_SLUG,BAG_CONSUMABLE_BY_SLUG])for(const [s,i] of M){if(i.gm)continue;if(/^(loot|collectibles)$/.test(i.category))i.preco0=i.description;const t=texto(s,i);
    if(t){i.description=t;}
    else if(preco(i))i.description=`Tesouro: vale ₽ ${preco(i).toLocaleString("pt-BR")} na venda.`;
    else if(semUso(i))i.description=s==="pp-up"||s==="pp-max"?"A ficha não conta PP, então este item não tem uso.":"Item de coleção. Não tem uso na ficha.";
    else if(/^Efeito oficial: (Restores|Cures|Revives)/.test(i.description||""))i.description=i.description.replace(/^Efeito oficial: Restores (\d+) HP.*/,"Restaura $1 HP.").replace(/^Efeito oficial: Cures any status.*/,"Remove todas as condições principais e Confuso.").replace(/^Efeito oficial: Revives all.*/,"Revive todos os Pokémon desmaiados com o HP Máximo.").replace(/^Efeito oficial: Revives with.*/,"Revive um Pokémon com o HP Máximo.");}
})(typeof window!=="undefined"?window:globalThis);
