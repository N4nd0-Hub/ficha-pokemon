/* ============================================================
   V6 — Pokédex como aparelho
   Substitui a visão geral com o Modo Pokédex ligado. Lê o Pokémon atual da
   ficha (state/current) e busca na PokéAPI o que a ficha não
   guarda: categoria, registro dos jogos, altura, peso e grito.
   Preferências do visor ficam em state.dexDevice e passam pelo
   debouncedSave, como o resto da ficha.
   ============================================================ */
(function(){
  "use strict";

  if(typeof state==="undefined"||typeof getCurrent!=="function")return;

  const SECTIONS=[
    {id:"entry",label:"ENTRADA",short:"ENT"},
    {id:"stats",label:"STATUS",short:"STS"},
    {id:"types",label:"TIPOS",short:"TPS"},
    {id:"moves",label:"GOLPES",short:"GLP"},
    {id:"evo",label:"EVOLUÇÃO",short:"EVO"},
    {id:"ability",label:"ABILITY",short:"ABL"},
    {id:"find",label:"BUSCAR",short:"BUSCA"}
  ];
  /* visor: o Pokémon no lugar dele, no raio X ou do lado do treinador */
  const MODOS=[["campo","CAMPO"],["raio","RAIO X"],["tamanho","TAMANHO"]];
  const CENA={Fire:"volcanic",Water:"water",Grass:"forest",Bug:"forest",Fairy:"forest",Electric:"city",Steel:"city",Ice:"mountain",Dragon:"mountain",Rock:"cave",Poison:"cave",Ground:"desert",Ghost:"night",Dark:"night",Psychic:"temple",Flying:"sky",Fighting:"quadra",Normal:"standard"};
  const CASA_PT={cave:"Cavernas",forest:"Florestas",grassland:"Campos",mountain:"Montanhas",rare:"Lugares raros","rough-terrain":"Terreno difícil",sea:"Mar aberto",urban:"Cidades","waters-edge":"Beira da água"};
  const OVO={"no-eggs":"No Eggs Discovered",plant:"Grass",ground:"Field",humanshape:"Human-Like",indeterminate:"Amorphous",water1:"Water 1",water2:"Water 2",water3:"Water 3"};
  const Tit=v=>String(v||"").split("-").map(w=>w?w[0].toUpperCase()+w.slice(1):w).join(" ");
  const tipoDe=n=>{const t=Tit(n);return TYPE_TINT[t]?t:"";};
  const STAT_SHORT={hp:"HP",atk:"ATK",def:"DEF",spa:"SP.ATK",spd:"SP.DEF",spe:"SPD"};
  const STAT_COLORS={hp:"#4fe36f",atk:"#ff9538",def:"#4f8dff",spa:"#b067ff",spd:"#76e7ff",spe:"#ffd84a"};
  const TYPE_TINT={
    Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",
    Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",
    Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"
  };

  const reduceMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const $=(sel,root=document)=>root.querySelector(sel);
  const escHtml=s=>typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const pad=n=>String(n||0).padStart(4,"0");
  /* visita: outra espécie aberta pela busca ou pela evolução, sem mexer na ficha */
  let visita=null;
  const daFicha=()=>typeof current!=="undefined"&&current?current:getCurrent();
  const now=()=>visita||daFicha();
  const page=$("#page1");
  if(!page)return;
  const editSheet=$("#dexEditSheetBtn");
  const isDexHome=()=>page.classList.contains("active")&&document.documentElement.dataset.sheetMode==="pokedex";
  const navigation=$(".sheet-head .sheet-navigation");
  const pageKeys=[...document.querySelectorAll(".sheet-head [data-dex-label]")];
  const navReadout=$("#dexNavCurrent");

  function updateNavReadout(pageId){
    pageKeys.forEach(key=>{
      const active=key.dataset.page===pageId;
      if(active)key.setAttribute("aria-current","page");
      else key.removeAttribute("aria-current");
      if(active&&navReadout){
        const number=$(".hardware-code",key)?.textContent||"06";
        navReadout.textContent=`${number} / ${key.dataset.dexLabel.toUpperCase()}`;
      }
    });
  }

  navigation?.addEventListener("keydown",event=>{
    if(document.documentElement.dataset.sheetMode!=="pokedex")return;
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const keys=pageKeys.filter(key=>navigation.contains(key));
    const index=keys.indexOf(event.target);
    if(index<0)return;
    const next={
      ArrowLeft:(index-1+keys.length)%keys.length,
      ArrowRight:(index+1)%keys.length,
      Home:0,
      End:keys.length-1
    }[event.key];
    if(!Number.isInteger(next))return;
    event.preventDefault();
    keys[next].focus({preventScroll:true});
    keys[next].click();
  });

  /* ---------- Preferências do visor ---------- */
  function prefs(){
    if(!state.dexDevice||typeof state.dexDevice!=="object")state.dexDevice={};
    const d=state.dexDevice;
    if(!SECTIONS.some(s=>s.id===d.section))d.section="entry";
    d.shiny=!!d.shiny;
    if(!MODOS.some(m=>m[0]===d.modo))d.modo="campo";
    d.folded=!!d.folded;
    if(d.sound==null)d.sound=true;
    d.sound=!!d.sound;
    return d;
  }
  function savePrefs(){
    if(typeof debouncedSave==="function")debouncedSave();
  }

  function setSound(enabled){
    prefs().sound=!!enabled;
    savePrefs();
    syncPills();
    if(enabled)chirp();
  }

  /* ---------- Som (bipes curtos, gerados na hora) ---------- */
  let audioCtx=null;
  function beep(freq=880,ms=55,type="square",gain=.035){
    if(!prefs().sound)return;
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      const osc=audioCtx.createOscillator(),vol=audioCtx.createGain();
      osc.type=type;osc.frequency.value=freq;
      vol.gain.setValueAtTime(gain,audioCtx.currentTime);
      vol.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+ms/1000);
      osc.connect(vol).connect(audioCtx.destination);
      osc.start();osc.stop(audioCtx.currentTime+ms/1000+.02);
    }catch(error){}
  }
  const chirp=()=>{beep(1180,40);setTimeout(()=>beep(1560,50),55)};

  /* ---------- Dados da espécie ---------- */
  const speciesCache=new Map();
  let fetchController=null;

  /* golpes por nível, do jogo mais recente em que a espécie aparece */
  function porNivel(moves){
    const G=new Map();for(const m of moves)for(const v of m.version_group_details||[])if(v.move_learn_method?.name==="level-up"){const n=Number(String(v.version_group?.url||"").match(/(\d+)\/?$/)?.[1]||0);if(!G.has(n))G.set(n,[]);G.get(n).push([v.level_learned_at,Tit(m.move?.name)]);}
    const k=Math.max(...G.keys());return (G.get(k)||[]).sort((a,b)=>a[0]-b[0]);
  }
  const cadeias=new Map();
  async function loadCadeia(url){
    if(!url)return [];if(cadeias.has(url))return cadeias.get(url);
    const q=await fetch(url);if(!q.ok)throw new Error("PokéAPI indisponível");const d=await q.json(),L=[];
    const como=e=>{if(!e)return "";const o=[];if(e.min_level)o.push(`Nv. ${e.min_level}`);if(e.item)o.push(Tit(e.item.name));if(e.trigger?.name==="trade")o.push("Troca");if(e.held_item)o.push(`segurando ${Tit(e.held_item.name)}`);if(e.min_happiness||e.min_affection)o.push("Amizade");if(e.known_move)o.push(`sabendo ${Tit(e.known_move.name)}`);if(e.known_move_type)o.push(`com golpe ${tipoDe(e.known_move_type.name)||""}`);if(e.location)o.push("Lugar especial");if(e.time_of_day)o.push(({day:"de dia",night:"de noite",dusk:"no fim da tarde"})[e.time_of_day]||"");if(e.gender)o.push(e.gender===1?"fêmea":"macho");if(e.needs_overworld_rain)o.push("na chuva");return o.filter(Boolean).join(", ")||"Condição especial";};
    const anda=(n,f)=>{(L[f]=L[f]||[]).push({id:Number(String(n.species?.url||"").match(/(\d+)\/?$/)?.[1]||0),nome:Tit(n.species?.name),como:f?como(n.evolution_details?.[0]):""});(n.evolves_to||[]).forEach(x=>anda(x,f+1));};
    anda(d.chain,0);cadeias.set(url,L);return L;
  }
  let nomes=null;
  async function loadNomes(){if(nomes)return nomes;const q=await fetch("https://pokeapi.co/api/v2/pokemon-species?limit=1025");if(!q.ok)throw new Error("PokéAPI indisponível");return nomes=(await q.json()).results.map((x,i)=>({id:i+1,nome:Tit(x.name)}));}

  /* texto do visor: escrito a partir dos dados da espécie, em três páginas */
  const nx=n=>String(n).replace(".",","),lista=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" e "+L[L.length-1];
  function registro(d){
    const h=d.height,w=d.weight,NM={hp:"HP",atk:"Attack",def:"Defense",spa:"Sp. Attack",spd:"Sp. Defense",spe:"Speed"},B=Object.entries(d.base).sort((a,b)=>b[1]-a[1]),X=t=>{try{return defensiveMultiplier(t,d.tipos);}catch(e){return 1;}},T=Object.keys(TYPE_TINT);
    const alt=h<=.2?"cabe na palma da mão":h<=.4?"bate na canela de um treinador":h<=.8?"passa do joelho de um treinador":h<=1.1?"bate na cintura de um treinador":h<=1.5?"chega ao ombro de um treinador":h<=2.1?"tem o tamanho de uma pessoa":h<=4?"passa da altura de uma porta":h<=9?"é maior que uma casa":"é do tamanho de um prédio";
    const pes=w<1?"quase não pesa nada":w<=10?"dá para levar no colo":w<=35?"já cansa quem tenta carregar":w<=95?"pesa como uma pessoa adulta":w<=250?"só sai do chão com ajuda":w<=600?"pesa mais que um piano":"pesa mais que um carro inteiro";
    const p1=[`${d.nome} é do tipo ${d.tipos.join(" e ")}.`,d.mythical?"É um Pokémon mítico: quase ninguém pode dizer que já viu um.":d.legendary?"É um Pokémon lendário, e encontrar um é coisa de uma vez na vida.":"",h?`Com ${nx(h)} m, ${alt}.`:"",w?`São ${nx(w)} kg: ${pes}.`:""];
    const x4=T.filter(t=>X(t)>=4),x2=T.filter(t=>X(t)===2),x0=T.filter(t=>X(t)===0),dif=B[0][1]-B[5][1];
    const p2=[dif<=15?`Os atributos são bem equilibrados, com ${NM[B[0][0]]} em ${B[0][1]}.`:`O forte dele é ${NM[B[0][0]]}, com ${B[0][1]} de base, seguido de ${NM[B[1][0]]}.`,dif>15?`O ponto fraco é ${NM[B[5][0]]}, com ${B[5][1]}.`:"",x4.length?`Cuidado com ${lista(x4)}: o dano vem quadruplicado.`:x2.length?`Leva o dobro de dano de ${lista(x2)}.`:"",x0.length?`Golpes de ${lista(x0)} não fazem nada nele.`:""];
    const HB={cave:"em cavernas",forest:"em florestas",grassland:"em campos abertos",mountain:"nas montanhas",rare:"em lugares raros",["rough-terrain"]:"em terrenos acidentados",sea:"no mar",urban:"perto das cidades",["waters-edge"]:"na beira da água"}[d.habitat],c=d.captura,f=d.femea;
    const p3=[HB?`Costuma viver ${HB}.`:"",c<=3?"É dos mais difíceis de capturar que existem.":c<=45?"Resiste bastante à captura: enfraqueça antes de lançar a Poké Ball.":c<=120?"A captura dá algum trabalho.":"É fácil de capturar.",f<0?"A espécie não tem gênero.":f===0?"Só existem machos.":f===8?"Só existem fêmeas.":f===1?"Para cada fêmea há sete machos.":f===2?"Para cada fêmea há três machos.":f===6?"Para cada macho há três fêmeas.":f===7?"Para cada macho há sete fêmeas.":"Há tantos machos quanto fêmeas.",d.golpes?.length?`O último golpe que aprende por nível é ${d.golpes[d.golpes.length-1][1]}, no Nv. ${d.golpes[d.golpes.length-1][0]}.`:""];
    return [["Perfil",p1],["Em batalha",p2],["Na natureza",p3]].map(([version,L])=>({version,text:L.filter(Boolean).join(" ")}));
  }

  async function loadOfficial(id){
    if(speciesCache.has(id))return speciesCache.get(id);
    fetchController?.abort();
    fetchController=new AbortController();
    const signal=fetchController.signal;
    const [pokemonRes,speciesRes]=await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}/`,{signal}),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`,{signal})
    ]);
    if(!pokemonRes.ok||!speciesRes.ok)throw new Error("PokéAPI indisponível");
    const pokemon=await pokemonRes.json(),species=await speciesRes.json();
    const tab=await window.hhEncy?.dados?.();
    const data={
      official:true,
      id,
      genus:tab?.g?.[id-1]?`Pokémon ${tab.g[id-1]}`:"",
      height:Number(pokemon.height||0)/10,
      weight:Number(pokemon.weight||0)/10,
      generation:String(species.generation?.name||"").replace("generation-","").toUpperCase(),
      habitat:species.habitat?.name||"",
      legendary:!!species.is_legendary,
      mythical:!!species.is_mythical,
      cry:pokemon.cries?.latest||pokemon.cries?.legacy||"",
      cryLegacy:pokemon.cries?.legacy||"",
      nome:Tit(pokemon.name),
      tipos:(pokemon.types||[]).map(t=>tipoDe(t.type?.name)).filter(Boolean),
      base:Object.fromEntries((pokemon.stats||[]).map(x=>[{hp:"hp",attack:"atk",defense:"def","special-attack":"spa","special-defense":"spd",speed:"spe"}[x.stat?.name],x.base_stat])),
      abilities:(pokemon.abilities||[]).map(a=>({nome:Tit(a.ability?.name),oculta:!!a.is_hidden})),
      golpes:porNivel(pokemon.moves||[]),
      captura:Number(species.capture_rate||0),femea:Number(species.gender_rate??-1),
      ovo:(species.egg_groups||[]).map(g=>OVO[g.name]||Tit(g.name)),
      cadeia:species.evolution_chain?.url||""
    };
    data.entries=registro(data);
    speciesCache.set(id,data);
    return data;
  }

  function customSpeciesFor(p){
    const sid=p?.apiData?.integratedSpeciesId;
    if(!sid||typeof INTEGRATED_CUSTOM_SPECIES==="undefined")return null;
    return INTEGRATED_CUSTOM_SPECIES.find(s=>s.id===sid)||null;
  }

  function localEntry(p){
    const sp=customSpeciesFor(p);
    const parts=[];
    if(sp?.notes)parts.push(sp.notes);
    const abilityName=sp?.ability?.name||p.abilityName;
    const abilityText=sp?.ability?.description||p.abilityText;
    if(abilityText)parts.push(`${abilityName||"Ability"}: ${abilityText}`);
    if(sp?.evolution?.method)parts.push(sp.evolution.method);
    return {
      official:false,
      entries:[{text:parts.join(" ")||"Registro de campo ainda vazio. Este Pokémon não consta no banco oficial.",version:sp?"Banco H&H":"Registro manual"}],
      genus:sp?.classification?`Pokémon ${sp.classification}`:"Pokémon não catalogado",
      height:0,weight:0,generation:"",habitat:"",cry:""
    };
  }

  /* ---------- Montagem do aparelho ---------- */
  let root=null;
  let typingTimer=0,typingFull="",typingEl=null;
  let entryIndex=0;
  let lastId=null;
  let info=null;

  function build(){
    if(root)return root;
    root=document.createElement("section");
    root.className="dex-device";
    root.id="dexDevice";
    root.tabIndex=0;
    root.setAttribute("aria-label","Pokédex • use as setas para navegar, A para o grito e B para a narração");
    root.innerHTML=`
      <div class="dex-half dex-left">
        <div class="dex-left-top">
          <span class="dex-top-leds" aria-hidden="true"><i class="r"></i><i class="y"></i><i class="g"></i></span>
          <span class="dex-device-title">VISOR DE REGISTRO</span>
          <button class="dex-fold-btn" type="button" data-dex="fold" aria-expanded="true" aria-controls="dexScreen dexBody">
            <span class="dex-fold-icon">▾</span><span class="dex-fold-text">FECHAR</span>
          </button>
        </div>
        <div class="dex-screen-bezel">
          <div class="dex-screen" id="dexScreen">
            <div class="dex-cena" aria-hidden="true"></div>
            <div class="dex-screen-grid" aria-hidden="true"><i></i></div>
            <div class="dex-regua" id="dexRegua" aria-hidden="true"></div>
            <button type="button" class="dex-sprite-wrap" data-dex="carinho" aria-label="Fazer carinho no Pokémon">
              <img class="dex-sprite" id="dexSprite" alt="" draggable="false" />
              <span class="dex-sprite-empty" id="dexSpriteEmpty">SEM IMAGEM</span>
            </button>
            <span class="dex-scanline" aria-hidden="true"></span>
            <div class="dex-screen-hud">
              <span id="dexNumber">Nº 0000</span>
              <span class="dex-hud-flags" id="dexFlags"></span>
            </div>
            <div class="dex-screen-status" id="dexStatus">AGUARDANDO</div>
          </div>
          <div class="dex-bezel-foot">
            <button type="button" class="dex-red-button" data-dex="scan" aria-label="Escanear de novo" title="Escanear de novo"></button>
            <span class="dex-modos" role="group" aria-label="Modo do visor">${MODOS.map(([k,n])=>`<button type="button" data-modo="${k}">${n}</button>`).join("")}</span>
            <span class="dex-grill" aria-hidden="true"></span>
          </div>
        </div>
        <div class="dex-controls">
          <div class="dex-dpad" role="group" aria-label="Direcional">
            <button type="button" class="up" data-dex="up" aria-label="Pokémon anterior" title="Pokémon anterior (↑)"></button>
            <button type="button" class="left" data-dex="left" aria-label="Seção anterior" title="Seção anterior (←)"></button>
            <button type="button" class="right" data-dex="right" aria-label="Próxima seção" title="Próxima seção (→)"></button>
            <button type="button" class="down" data-dex="down" aria-label="Próximo Pokémon" title="Próximo Pokémon (↓)"></button>
          </div>
          <div class="dex-ident">
            <div class="dex-ident-screen">
              <b id="dexName">-</b>
              <small id="dexGenus">-</small>
            </div>
            <div class="dex-pills">
              <button type="button" data-dex="shiny" class="dex-pill" id="dexShinyBtn" aria-pressed="false">SHINY</button>
              <button type="button" data-dex="sound" class="dex-pill" id="dexSoundBtn" aria-pressed="true">SOM</button>
            </div>
          </div>
          <div class="dex-ab">
            <span><button type="button" class="dex-btn-b" data-dex="voice" title="Narrar o registro (B)">B</button><small>VOZ</small></span>
            <span><button type="button" class="dex-btn-a" data-dex="cry" title="Tocar o grito (A)">A</button><small>GRITO</small></span>
          </div>
        </div>
      </div>
      <div class="dex-hinge" aria-hidden="true"></div>
      <div class="dex-half dex-right">
        <div class="dex-visita" id="dexVisita" hidden><span></span><button type="button" data-dex="volta">Voltar para a ficha</button></div>
        <nav class="dex-tabs" role="tablist" aria-label="Seções da Pokédex">
          ${SECTIONS.map(s=>`<button type="button" role="tab" data-section="${s.id}"><span>${s.label}</span><small>${s.short}</small></button>`).join("")}
        </nav>
        <div class="dex-data-screen">
          <div class="dex-body" id="dexBody" role="tabpanel"></div>
        </div>
        <div class="dex-info-row">
          <div class="dex-lcd"><small>ALTURA</small><b id="dexHeight">-</b></div>
          <div class="dex-lcd"><small>PESO</small><b id="dexWeight">-</b></div>
          <div class="dex-lcd"><small>GERAÇÃO</small><b id="dexGen">-</b></div>
        </div>
        <div class="dex-keypad" id="dexKeypad" aria-label="Equipe"></div>
      </div>`;
    page.prepend(root);
    bindEvents();
    return root;
  }

  /* ---------- Extras do visor novo ---------- */
  const ui={stat:"",lado:"def",tipo:"",alvo:[],golpe:"",busca:"",filtro:"todos",max:60};
  function setModo(k){const d=prefs();if(d.modo===k)return;d.modo=k;savePrefs();chirp();syncModo();scan(false);}
  function syncModo(){
    const d=prefs(),sc=$("#dexScreen"),t=typesOf(now())[0];sc.dataset.modo=d.modo;root.querySelectorAll("[data-modo]").forEach(b=>b.tagName==="BUTTON"&&b.setAttribute("aria-pressed",String(b.dataset.modo===d.modo)));
    sc.style.setProperty("--cena",`url("${new URL(`assets/arenas/${CENA[t]||"standard"}.png?v=20261225j1`,location.href).href}")`);
    /* tamanho: o treinador tem 1,65 m e os dois dividem a mesma régua */
    const h=info?.height||0,rg=$("#dexRegua"),TS=window.hhTrainerSprites;let look="";try{look=window.hhExplore?.state?.look||"";}catch(e){}
    if(d.modo!=="tamanho"){rg.innerHTML="";return;}
    if(!h){rg.innerHTML='<p>Altura não registrada.</p>';sc.style.setProperty("--alto","70%");return;}
    const tot=Math.max(h,1.65)*1.12,passo=tot>12?5:tot>5?2:tot>2.4?1:.5;let li="";for(let m=passo;m<tot;m+=passo)li+=`<i style="bottom:${m/tot*100}%"><b>${String(+m.toFixed(1)).replace(".",",")} m</b></i>`;
    let tr="";try{tr=(TS?.canvas(look||"ranger","down",0)||TS?.canvas(TS.list[0].id,"down",0))?.toDataURL()||"";}catch(e){}
    rg.innerHTML=`${li}${tr?`<img src="${tr}" alt="" style="height:${1.65/tot*100*48/42}%">`:""}`;sc.style.setProperty("--alto",`${h/tot*100}%`);
  }
  function carinho(){
    const w=$(".dex-sprite-wrap",root);if(!w)return;beep(1320,50);setTimeout(()=>beep(1760,70),70);
    if(!reduceMotion()){w.classList.remove("pulo");void w.offsetWidth;w.classList.add("pulo");for(let i=0;i<3;i++){const c=document.createElement("i");c.className="dex-coracao";c.style.setProperty("--x",`${(i-1)*34+(Math.random()*16-8)}px`);c.style.animationDelay=i*.09+"s";w.append(c);setTimeout(()=>c.remove(),1100);}}
    toast(`${now().name||"Ele"} gostou!`);
  }
  /* abre outra espécie no aparelho; a ficha continua a mesma */
  function consulta(id,nome){
    if(!id)return;const f=daFicha();if(!visita&&typeof officialPokedexId==="function"&&officialPokedexId(f)===id){setSection("entry");return;}
    visita={id:"v:"+id,visita:true,name:nome||`Nº ${id}`,dex:String(id),type1:"",type2:"",level:0,moves:[],stats:{},apiData:{pokemonId:id}};prefs().section="entry";chirp();refresh({newPokemon:true});
  }
  function volta(){if(!visita)return;visita=null;chirp();refresh({newPokemon:true});}
  function completaVisita(){if(!visita||!info?.official)return;Object.assign(visita,{name:info.nome,type1:info.tipos[0]||"",type2:info.tipos[1]||"",stats:{...info.base},baseStats:{...info.base}});}
  /* os que estão na ficha (equipe e PC) */
  const meus=()=>new Set((Array.isArray(state.pokemon)?state.pokemon:[]).map(p=>typeof officialPokedexId==="function"?officialPokedexId(p):0).filter(Boolean));
  function pintaBusca(){
    const box=$("#dexLista");if(!box)return;if(!nomes){box.innerHTML='<p class="dex-loading">CARREGANDO REGISTROS<i>.</i><i>.</i><i>.</i></p>';loadNomes().then(pintaBusca).catch(()=>{box.innerHTML='<p class="dex-empty">Sem conexão com a PokéAPI. Tente de novo daqui a pouco.</p>';});return;}
    const N=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),q=N(ui.busca).trim(),num=Number(q.replace(/\D/g,"")),M=meus(),L=nomes.filter(x=>(!q||N(x.nome).includes(q)||num&&/^\d+$/.test(q)&&String(x.id).includes(String(num)))&&(ui.filtro==="todos"||M.has(x.id)));
    box.innerHTML=L.length?L.slice(0,ui.max).map(x=>{return `<button type="button" data-ver="${x.id}" data-nome="${escHtml(x.nome)}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${x.id}.png" alt="" width="64" height="64" loading="lazy"><small>${pad(x.id)}</small><b>${escHtml(x.nome)}</b>${M.has(x.id)?'<i title="Está na sua ficha"></i>':""}</button>`;}).join("")+(L.length>ui.max?`<button type="button" class="mais" data-mais>Mostrar mais ${Math.min(60,L.length-ui.max)}</button>`:""):`<p class="dex-empty">${ui.filtro==="todos"?"Nenhum Pokémon com esse nome.":"Nenhum dos seus Pokémon nesta busca."}</p>`;
  }

  /* ---------- Eventos ---------- */
  function bindEvents(){
    root.addEventListener("click",event=>{
      const tab=event.target.closest(".dex-tabs [data-section]");
      if(tab){setSection(tab.dataset.section);return;}
      const key=event.target.closest("[data-pokemon-id]");
      if(key){switchPokemon(key.dataset.pokemonId);return;}
      const md=event.target.closest("[data-modo]");
      if(md){setModo(md.dataset.modo);return;}
      const vi=event.target.closest("[data-ver]");
      if(vi){consulta(Number(vi.dataset.ver),vi.dataset.nome);return;}
      const st=event.target.closest("[data-stat]");
      if(st){ui.stat=ui.stat===st.dataset.stat?"":st.dataset.stat;beep(900,30);renderSection(false);return;}
      const tp=event.target.closest("[data-tipo]");
      if(tp){const t=tp.dataset.tipo;if(ui.lado==="def")ui.tipo=ui.tipo===t?"":t;else ui.alvo=ui.alvo.includes(t)?ui.alvo.filter(q=>q!==t):[...ui.alvo,t].slice(-2);beep(900,30);renderSection(false);return;}
      const la=event.target.closest("[data-lado]");
      if(la){ui.lado=la.dataset.lado;beep(980,35);renderSection(false);return;}
      const gp=event.target.closest("[data-golpe]");
      if(gp){ui.golpe=ui.golpe===gp.dataset.golpe?"":gp.dataset.golpe;beep(900,30);renderSection(false);return;}
      const fl=event.target.closest("[data-filtro]");
      if(fl){ui.filtro=fl.dataset.filtro;ui.max=60;beep(980,35);renderSection(false);return;}
      if(event.target.closest("[data-mais]")){ui.max+=60;pintaBusca();return;}
      const btn=event.target.closest("[data-dex]");
      if(btn){press(btn.dataset.dex,btn);return;}
      if(event.target.closest(".dex-typing"))finishTyping();
    });

    root.addEventListener("input",event=>{if(event.target.id==="dexBusca"){ui.busca=event.target.value;ui.max=60;pintaBusca();}});
    root.addEventListener("keydown",event=>{
      if(event.target.matches("input,textarea,select,[contenteditable]"))return;
      const map={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",a:"cry",A:"cry",b:"voice",B:"voice",s:"shiny",S:"shiny"};
      const action=map[event.key];
      if(!action)return;
      event.preventDefault();
      const btn=root.querySelector(`[data-dex="${action}"]`);
      press(action,btn);
    });
  }

  function flashButton(btn){
    if(!btn)return;
    btn.classList.remove("is-pressed");void btn.offsetWidth;btn.classList.add("is-pressed");
    setTimeout(()=>btn.classList.remove("is-pressed"),180);
  }

  function press(action,btn){
    if(!root||!isDexHome())return;
    flashButton(btn);
    const d=prefs();
    switch(action){
      case "left":stepSection(-1);break;
      case "right":stepSection(1);break;
      case "up":stepPokemon(-1);break;
      case "down":stepPokemon(1);break;
      case "scan":beep(660,60);scan(true);break;
      case "carinho":carinho();break;
      case "volta":volta();break;
      case "cry":playCry();break;
      case "voice":narrate();break;
      case "shiny":
        d.shiny=!d.shiny;savePrefs();chirp();
        renderSprite(true);syncPills();break;
      case "sound":
        setSound(!d.sound);break;
      case "fold":
        d.folded=!d.folded;savePrefs();beep(d.folded?420:760,70);syncFold();break;
      case "entry-prev":case "entry-next":{
        const list=currentEntries();
        if(list.length>1){
          entryIndex=(entryIndex+(action==="entry-next"?1:-1)+list.length)%list.length;
          beep(1040,35);renderSection(true);
        }
        break;
      }
    }
  }

  /* ---------- Navegação ---------- */
  function setSection(id,{sound=true}={}){
    if(!root)return;
    const d=prefs();
    if(d.section===id){if(sound)beep(700,30);return;}
    d.section=id;savePrefs();
    if(sound)beep(980,40);
    renderSection(true);
  }
  function stepSection(dir){
    const i=SECTIONS.findIndex(s=>s.id===prefs().section);
    setSection(SECTIONS[(i+dir+SECTIONS.length)%SECTIONS.length].id);
  }

  function orderedPokemon(){
    const all=Array.isArray(state.pokemon)?state.pokemon:[];
    const team=all.filter(p=>(p.storageGroup||"team")==="team");
    const box=all.filter(p=>(p.storageGroup||"team")!=="team");
    return [...team,...box];
  }
  function stepPokemon(dir){
    if(visita){const id=officialPokedexId(visita)+dir;if(id<1||id>1025){beep(220,90,"sawtooth",.025);return;}const s=prefs().section;consulta(id,nomes?.[id-1]?.nome);prefs().section=s;renderSection(true);return;}
    const list=orderedPokemon();
    if(list.length<2){beep(220,90,"sawtooth",.025);nudge(dir);return;}
    const i=Math.max(0,list.findIndex(p=>p.id===state.currentId));
    switchPokemon(list[(i+dir+list.length)%list.length].id);
  }
  function nudge(dir){
    const screen=$("#dexScreen");
    if(!screen||reduceMotion())return;
    screen.style.setProperty("--nudge",dir>0?"6px":"-6px");
    screen.classList.remove("is-nudged");void screen.offsetWidth;screen.classList.add("is-nudged");
  }
  function switchPokemon(id){
    if(visita){visita=null;if(id===state.currentId){chirp();refresh({newPokemon:true});return;}}
    if(!id||id===state.currentId){beep(700,30);return;}
    chirp();
    state.currentId=id;
    current=getCurrent();
    renderAll();
    if(typeof debouncedSave==="function")debouncedSave();
  }

  /* ---------- Desenho ---------- */
  function typesOf(p){
    const norm=typeof normalizeTypeName==="function"?normalizeTypeName:(t=>t);
    return [...new Set([norm(p.type1),norm(p.type2)].filter(Boolean))];
  }
  function typeBadge(t){
    return typeof typeIconHtml==="function"?typeIconHtml(t,true):`<span class="tag">${escHtml(t)}</span>`;
  }

  function currentEntries(){
    return info?.entries||[];
  }
  function currentGenus(){
    return info?.genus||"";
  }

  function renderSprite(animate){
    const p=now();
    const img=$("#dexSprite"),empty=$("#dexSpriteEmpty");
    if(!img)return;
    const d=prefs();
    const officialId=typeof officialPokedexId==="function"?officialPokedexId(p):0;
    const canShiny=!!officialId;
    const src=typeof displayPokemonImage==="function"
      ?displayPokemonImage(p,{shiny:(d.shiny&&canShiny)||!!p.shiny})
      :(p.imageUrl||"");
    $("#dexShinyBtn")?.toggleAttribute("disabled",!canShiny);
    if(!src){img.hidden=true;empty.hidden=false;return;}
    img.onerror=()=>{img.hidden=true;empty.hidden=false;};
    img.onload=()=>{img.hidden=false;empty.hidden=true;};
    if(img.getAttribute("src")!==src)img.src=src;
    else{img.hidden=false;empty.hidden=true;}
    if(animate&&!reduceMotion()){
      img.classList.remove("is-sparkle");void img.offsetWidth;
      if(d.shiny&&canShiny)img.classList.add("is-sparkle");
    }
    root.classList.toggle("is-shiny",d.shiny&&canShiny);
  }

  function renderIdentity(){
    const p=now();
    const types=typesOf(p);
    const tint=TYPE_TINT[types[0]]||"#59cfff";
    const tint2=TYPE_TINT[types[1]]||tint;
    root.style.setProperty("--dex-tint",tint);
    root.style.setProperty("--dex-tint-2",tint2);
    $("#dexNumber").textContent=Number(String(p.dex||"").replace(/\D/g,""))?`Nº ${pad(String(p.dex).replace(/\D/g,""))}`:"Nº ----";
    $("#dexName").textContent=(p.name||"Sem nome").toUpperCase();
    $("#dexGenus").textContent=currentGenus()||(info?"-":"CONSULTANDO…");
    const flags=[];
    if(info?.legendary)flags.push('<span class="flag legend">LENDÁRIO</span>');
    if(info?.mythical)flags.push('<span class="flag myth">MÍTICO</span>');
    if(p.apiData?.custom)flags.push('<span class="flag fake">FAKEMON</span>');
    flags.push(p.visita?'<span class="flag lv">CONSULTA</span>':`<span class="flag lv">LV ${Number(p.level||1)}</span>`);
    const cx=$("#dexVisita");cx.hidden=!visita;cx.firstElementChild.textContent=visita?`Consultando ${p.name}`:"";syncModo();
    $("#dexFlags").innerHTML=flags.join("");
    $("#dexHeight").innerHTML=info?.height?`${info.height.toFixed(1).replace(".",",")}<small> m</small>`:"-";
    $("#dexWeight").innerHTML=info?.weight?`${info.weight.toFixed(1).replace(".",",")}<small> kg</small>`:"-";
    $("#dexGen").textContent=info?.generation||(p.apiData?.custom?"H&H":"-");
  }

  function renderKeypad(){
    const pad=$("#dexKeypad");
    const list=orderedPokemon().slice(0,10);
    pad.innerHTML=list.map((p,i)=>{
      const src=typeof displayPokemonImage==="function"?displayPokemonImage(p):(p.imageUrl||"");
      const active=!visita&&p.id===state.currentId;
      return `<button type="button" class="dex-key${active?" active":""}" data-pokemon-id="${escHtml(p.id)}"
        title="${escHtml(p.name||"Pokémon")} • Lv. ${Number(p.level||1)}" aria-pressed="${active}">
        <span class="dex-key-num">${String(i+1).padStart(2,"0")}</span>
        ${src?`<img src="${escHtml(src)}" alt="" loading="lazy" draggable="false">`:'<span class="dex-key-ball">◓</span>'}
      </button>`;
    }).join("")+Array.from({length:Math.max(0,5-list.length)},()=>'<span class="dex-key empty" aria-hidden="true"></span>').join("");
  }

  function syncTabs(){
    const d=prefs();
    root.querySelectorAll(".dex-tabs [data-section]").forEach(tab=>{
      const on=tab.dataset.section===d.section;
      tab.classList.toggle("active",on);
      tab.setAttribute("aria-selected",String(on));
    });
  }
  function syncPills(){
    const d=prefs();
    $("#dexShinyBtn")?.setAttribute("aria-pressed",String(d.shiny));
    $("#dexSoundBtn")?.setAttribute("aria-pressed",String(d.sound));
    $("#dexSoundBtn")&&($("#dexSoundBtn").textContent=d.sound?"SOM":"MUDO");
  }
  function syncFold(){
    const d=prefs();
    root.classList.toggle("is-folded",d.folded);
    const button=$(".dex-fold-btn",root);
    button.setAttribute("aria-expanded",String(!d.folded));
    button.setAttribute("aria-label",d.folded?"Abrir visor da Pokédex":"Fechar visor da Pokédex");
    const text=$(".dex-fold-text",root),icon=$(".dex-fold-icon",root);
    if(text)text.textContent=d.folded?"ABRIR":"FECHAR";
    if(icon)icon.textContent=d.folded?"▸":"▾";
  }

  /* Seções do visor direito */
  function sectionHtml(id){
    const p=now();
    if(id==="entry"){
      const list=currentEntries();
      const entry=list[entryIndex]||list[0];
      const nav=list.length>1?`<span class="dex-entry-nav">
          <button type="button" class="dex-chip" data-dex="entry-prev" aria-label="Registro anterior">‹</button>
          <span>${entryIndex+1}/${list.length}</span>
          <button type="button" class="dex-chip" data-dex="entry-next" aria-label="Próximo registro">›</button>
        </span>`:"";
      const notes=String(p.notes||"").trim();
      return `
        <div class="dex-entry-head">
          <span class="dex-kicker">${entry?.version?escHtml(entry.version.toUpperCase()):"REGISTRO"}</span>
          <span class="dex-entry-tools">${nav}</span>
        </div>
        <p class="dex-typing" title="Clique para mostrar o texto todo">${info?"":'<span class="dex-loading">CONSULTANDO BANCO DE DADOS<i>.</i><i>.</i><i>.</i></span>'}</p>
        ${tecnicaHtml()}
        ${notes?`<div class="dex-notes"><span class="dex-kicker">NOTAS DO TREINADOR</span><p>${escHtml(notes)}</p></div>`:""}`;
    }
    if(id==="stats"){
      const K=["hp","atk","def","spe","spd","spa"],stats=p.stats||{},v=k=>Number(stats[k]||0),keys=typeof STAT_KEYS!=="undefined"?STAT_KEYS.map(([k])=>k):Object.keys(STAT_SHORT);
      const vals=keys.map(k=>[k,v(k)]),maior=Math.max(...vals.map(x=>x[1]),1),top=Math.max(100,Math.ceil(maior*1.12/25)*25),total=vals.reduce((a,[,x])=>a+x,0),QF=window.hhDamageMatrix?.quality,sel=keys.includes(ui.stat)?ui.stat:"";
      const NOME={hp:"HP",atk:"Attack",def:"Defense",spa:"Sp. Attack",spd:"Sp. Defense",spe:"Speed"};let diz=visita?"Atributos base da espécie. Toque em um para destacar.":"Toque em um atributo para comparar com a equipe.";
      if(sel){const q=vals.slice().sort((a,b)=>b[1]-a[1]).findIndex(x=>x[0]===sel)+1;diz=`${NOME[sel]} ${v(sel)}: ${q===1?"o ponto mais forte":q===6?"o ponto mais fraco":`${q}º melhor atributo`} ${visita?"da espécie":"dele"}.`;
        if(!visita){const eq=orderedPokemon().filter(x=>(x.storageGroup||"team")==="team");if(eq.length>1&&eq.some(x=>x.id===p.id)){const pos=eq.filter(x=>Number(x.stats?.[sel]||0)>v(sel)).length+1;diz+=` ${pos===1?"É o maior":`É o ${pos}º maior`} da equipe.`;}if(p.naturePlus===sel)diz+=" A Nature aumenta.";if(p.natureMinus===sel)diz+=" A Nature diminui.";}}
      return `
        <div class="dex-stats2"><div class="dex-hex"><canvas id="dexHex" data-v="${K.map(k=>(v(k)/top).toFixed(3)).join()}" data-s="${K.indexOf(sel)}" role="img" aria-label="Gráfico dos atributos"></canvas>${K.map((k,i)=>`<button type="button" class="hx${i}${sel===k?" on":""}" data-stat="${k}" style="--stat-color:${STAT_COLORS[k]}">${STAT_SHORT[k]}</button>`).join("")}</div>
        <div class="dex-stat-list">
          ${vals.map(([k,x],i)=>`<button type="button" data-stat="${k}" class="dex-stat${sel===k?" on":""}" style="--stat-color:${STAT_COLORS[k]};--stat-pct:${Math.min(100,x/top*100)}%;--i:${i}">
              <span class="dex-stat-name">${STAT_SHORT[k]}${p.naturePlus===k?' <em class="up">+</em>':""}${p.natureMinus===k?' <em class="down">-</em>':""}</span>
              <span class="dex-stat-bar"><i></i></span><b class="dex-stat-value" data-count="${x}">${x}</b>${k!=="hp"&&QF&&!visita?`<small class="dex-stat-q" title="Qualidade do atributo no dano por QD">Q${QF(x)}</small>`:'<small class="dex-stat-q blank"></small>'}</button>`).join("")}
        </div></div>
        <p class="dex-diz">${escHtml(diz)}</p>
        <div class="dex-stat-foot"><span>TOTAL <b data-count="${total}">${total}</b></span>${visita?"":`<span>NATURE <b>${escHtml(p.natureName||"-")}</b></span><span>HP <b>${Math.max(0,Number(p.currentHp||0))}/${Math.max(1,Number(p.maxHp||1))}</b></span>${p.happiness!=null?`<span>FELICIDADE <b>${escHtml(p.happiness)}</b></span>`:""}`}</div>`;
    }
    if(id==="types"){
      const types=typesOf(p);if(!types.length)return `<p class="dex-empty">${visita&&!info?"Consultando banco de dados.":"Nenhuma tipagem definida."}</p>`;
      const T=typeof POKEMON_TYPES!=="undefined"?POKEMON_TYPES:Object.keys(TYPE_TINT),X=m=>m===0?"0":m===.25?"¼":m===.5?"½":String(m),cl=m=>m===0?"zero":m>=4?"x4":m>=2?"x2":m<=.25?"q4":m<1?"q2":"um",at=(p.moves||[]).filter(m=>m.active&&Number(m.power)>0),atk=ui.lado==="atk"&&!visita;
      const cab=`<div class="dex-type-main">${types.map(t=>`<span class="dex-type-big" style="--t:${TYPE_TINT[t]||"#888"}">${escHtml(t)}</span>`).join("")}${visita?"":`<span class="dex-lados"><button type="button" data-lado="def" aria-pressed="${!atk}">DEFESA</button><button type="button" data-lado="atk" aria-pressed="${atk}">ATAQUE</button></span>`}</div>`;
      const norm=typeof normalizeTypeName==="function"?normalizeTypeName:(t=>t);
      const grade=(val,on)=>`<div class="dex-tipos">${T.map(t=>{const m=val(t);return `<button type="button" data-tipo="${t}" class="${m==null?"":cl(m)}" aria-pressed="${on(t)}" style="--t:${TYPE_TINT[t]}"><span>${t}</span>${m==null?"":`<b>×${X(m)}</b>`}</button>`;}).join("")}</div>`;
      if(!atk){const m=ui.tipo?defensiveMultiplier(ui.tipo,types):null,F=T.filter(t=>defensiveMultiplier(t,types)>1).length;
        return cab+`<p class="dex-diz">${m==null?`Quanto dano ele leva de cada tipo. ${F} ${F===1?"fraqueza":"fraquezas"}.`:`Golpe de ${ui.tipo} em ${escHtml(p.name)}: ${m===0?"não faz nada.":m>1?`dano ×${X(m)}. É super efetivo.`:m<1?`dano ×${X(m)}. É pouco efetivo.`:"dano normal."}`}</p>`+grade(t=>defensiveMultiplier(t,types),t=>ui.tipo===t);}
      const L=ui.alvo.length?at.map(m=>({m,x:defensiveMultiplier(norm(m.type),ui.alvo)*(types.includes(norm(m.type))?1.01:1)})).sort((a,b)=>b.x-a.x):[];
      return cab+`<p class="dex-diz">${!at.length?"Nenhum golpe de dano equipado.":!ui.alvo.length?"Escolha um ou dois tipos para o alvo e veja qual golpe usar.":`Alvo ${ui.alvo.join(" e ")}: use ${escHtml(L[0].m.name)}.`}</p>${L.length?`<ul class="dex-alvo">${L.map(q=>{const m=Math.round(q.x*4)/4;return `<li class="${cl(m)}"><span style="--t:${TYPE_TINT[norm(q.m.type)]||"#888"}">${escHtml(q.m.name)}</span><b>×${X(m)}</b></li>`;}).join("")}</ul>`:""}`+grade(()=>null,t=>ui.alvo.includes(t));
    }
    if(id==="moves"){
      if(visita){const L=info?.golpes||[];return L.length?`<p class="dex-diz">Golpes que ${escHtml(p.name)} aprende subindo de nível.</p><ol class="dex-nivel">${L.map(([n,g])=>`<li><b>${n>1?n:n===1?"1":"Evo"}</b><span>${escHtml(g)}</span></li>`).join("")}</ol>`:'<p class="dex-empty">Consultando banco de dados.</p>';}
      const moves=Array.isArray(p.moves)?p.moves:[],active=moves.filter(m=>m.active);
      if(!active.length)return `<p class="dex-empty">Nenhum golpe equipado. ${moves.length} na memória.</p>`;
      return `<ol class="dex-move-list">${active.map((m,i)=>{
            let dice="";try{const pr=window.hhDamageMatrix?.profile?.(m,p);if(pr)dice=pr.immune?"IMUNE":`${pr.short}, ${pr.qd.toUpperCase()}`;}catch(e){}
            const acc=Number(m.accuracy)>0?`${Number(m.accuracy)}%`:"",on=ui.golpe===String(i),tx=String(m.description||m.effect||m.desc||"").trim();
            return `<li style="--i:${i};--t:${TYPE_TINT[normalizeTypeName?.(m.type)]||"#888"}"><button type="button" data-golpe="${i}" aria-expanded="${on}"><b>${escHtml(m.name||"-")}</b><span class="dex-move-meta">${typeBadge(m.type)}<em>${escHtml(m.category||"-")}</em>${Number(m.power)>0?`<em>Power ${Number(m.power)}</em>`:""}${acc?`<em>${acc}</em>`:""}${dice?`<em class="dex-qd">${escHtml(dice)}</em>`:""}</span></button>${on?`<p>${escHtml(tx||"Sem descrição na ficha.")}${m.pp!=null?` <i>PP ${escHtml(m.pp)}${m.maxPp?`/${escHtml(m.maxPp)}`:""}</i>`:""}</p>`:""}</li>`;}).join("")}</ol>
        <p class="dex-foot-note">${active.length} equipados, ${moves.length} na memória. Toque em um golpe para ler.</p>`;
    }
    if(id==="evo"){
      if(!info)return '<p class="dex-loading">CONSULTANDO BANCO DE DADOS<i>.</i><i>.</i><i>.</i></p>';
      if(!info.cadeia)return '<p class="dex-empty">A linha evolutiva deste Pokémon não está no banco oficial.</p>';
      const L=cadeias.get(info.cadeia);if(!L){loadCadeia(info.cadeia).then(()=>{if(prefs().section==="evo")renderSection(true);}).catch(()=>toast("Sem conexão com a PokéAPI"));return '<p class="dex-loading">MONTANDO LINHA EVOLUTIVA<i>.</i><i>.</i><i>.</i></p>';}
      const mostra=x=>`<button type="button" data-ver="${x.id}" data-nome="${escHtml(x.nome)}" class="${x.id===info.id?"aqui":""}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${x.id}.png" alt="" loading="lazy"><b>${escHtml(x.nome)}</b>${x.como?`<small>${escHtml(x.como)}</small>`:"<small>Primeira forma</small>"}</button>`;
      return L.length<2?`<div class="dex-evo">${mostra(L[0][0])}</div><p class="dex-diz">${escHtml(L[0][0].nome)} não evolui.</p>`:`<div class="dex-evo">${L.map(f=>`<div class="${f.length>3?"muitos":""}">${f.map(mostra).join("")}</div>`).join('<i class="seta" aria-hidden="true"></i>')}</div><p class="dex-diz">Toque em um deles para abrir o registro.</p>`;
    }
    if(id==="find")return `<div class="dex-busca"><label><span>Nome ou número</span><input id="dexBusca" type="search" autocomplete="off" value="${escHtml(ui.busca)}" placeholder="Ex.: Lucario ou 448"></label><div role="group" aria-label="Mostrar">${[["todos","Todos"],["meus","Na minha ficha"]].map(([k,n])=>`<button type="button" data-filtro="${k}" aria-pressed="${ui.filtro===k}">${n}</button>`).join("")}</div></div><div class="dex-lista" id="dexLista"></div>`;
    if(id==="ability"&&visita)return info?`<div class="dex-ability">${info.abilities.map(a=>`<h4>${escHtml(a.nome)}</h4><p>${a.oculta?"Ability oculta.":"Ability comum da espécie."}</p>`).join("")}</div><p class="dex-diz">O texto de cada Ability está na aba Dex.</p>`:'<p class="dex-empty">Consultando banco de dados.</p>';
    if(id==="ability"){
      return `
        <div class="dex-ability">
          <span class="dex-kicker">ABILITY</span>
          <h4>${escHtml(p.abilityName||"Sem Ability")}</h4>
          <p>${escHtml(p.abilityText||"Nenhum efeito registrado.")}</p>
        </div>
        ${heldHtml(p)}
        ${conditionHtml(p)}`;
    }
    return "";
  }

  /* ficha técnica da espécie, embaixo do registro */
  function tecnicaHtml(){
    if(!info?.official)return "";const f=info.femea,O=[["Habitat",CASA_PT[info.habitat]||"Desconhecido"],["Gênero",f<0?"Sem gênero":f===0?"Só macho":f===8?"Só fêmea":`♂ ${String(100-f*12.5).replace(".",",")}%  ♀ ${String(f*12.5).replace(".",",")}%`],["Grupo de ovo",info.ovo.join(" e ")||"-"],["Taxa de captura",info.captura?`${info.captura}, ${info.captura>=150?"fácil":info.captura>=75?"média":info.captura>=30?"difícil":"muito difícil"}`:"-"]];
    return `<dl class="dex-tecnica">${O.map(([a,b])=>`<div><dt>${a}</dt><dd>${escHtml(b)}</dd></div>`).join("")}</dl>`;
  }
  /* Item segurado com sprite e efeito; condição e estágios atuais. */
  function heldHtml(p){
    const name=String(p.heldItem||"").trim();
    if(!name)return `<div class="dex-ability held"><span class="dex-kicker">ITEM SEGURADO</span><h4>Nenhum item</h4></div>`;
    const rec=window.hhItemsUI?.recordOf?.(p,name)||(p.itemMemory||[]).find(x=>String(x.name||"").toLowerCase()===name.toLowerCase());
    const desc=rec?.description||rec?.desc||"";
    const url=!rec?.custom&&typeof pokeApiItemSpriteUrl==="function"?pokeApiItemSpriteUrl(name):"";
    return `<div class="dex-ability held">
      <span class="dex-kicker">ITEM SEGURADO</span>
      <h4>${url?`<img class="dex-held-ico" src="${escHtml(url)}" alt="" onerror="this.remove()">`:""}${escHtml(name)}</h4>
      ${desc?`<p>${escHtml(desc)}</p>`:""}
    </div>`;
  }
  function conditionHtml(p){
    let st="";try{st=typeof activeStatusCondition==="function"?activeStatusCondition(p):"";}catch(e){}
    const meta=st&&typeof statusConditionMeta==="function"?statusConditionMeta(st):null;
    const stages=[];
    try{
      if(typeof COMBAT_STAGE_STATS!=="undefined"&&typeof combatStageTotal==="function")
        COMBAT_STAGE_STATS.forEach(x=>{const v=combatStageTotal(p,x.key);if(v)stages.push(`<em class="${v>0?"up":"down"}">${escHtml(x.short)} ${v>0?"+":""}${v}</em>`);});
    }catch(e){}
    if(!meta&&!stages.length)return "";
    return `<div class="dex-ability cond">
      <span class="dex-kicker">EM BATALHA</span>
      ${meta?`<h4 class="dex-cond-name">${escHtml(st)} <small>${escHtml(meta.label)}</small></h4><p>${escHtml(meta.description)}</p>`:""}
      ${stages.length?`<div class="dex-stage-row">${stages.join("")}</div>`:""}
    </div>`;
  }

  function renderSection(animate){
    const body=$("#dexBody");
    if(!body)return;
    clearInterval(typingTimer);
    typingEl=null;
    const d=prefs();
    syncTabs();
    body.dataset.section=d.section;
    body.innerHTML=sectionHtml(d.section);
    if(animate&&!reduceMotion()){
      body.classList.remove("is-switching");void body.offsetWidth;body.classList.add("is-switching");
    }
    if(d.section==="entry"&&info){
      const entry=currentEntries()[entryIndex]||currentEntries()[0];
      typeText($(".dex-typing",body),entry?.text||"",animate);
    }
    if(d.section==="stats"){const c=$("#dexHex");if(c)window.hhDexArte?.hexagono(c,c.dataset.v.split(",").map(Number),TYPE_TINT[typesOf(now())[0]]||"#59cfff",Number(c.dataset.s));if(animate)countUp(body);}
    if(d.section==="find")pintaBusca();
  }

  function typeText(el,text,animate){
    clearInterval(typingTimer);
    typingEl=el;typingFull=text;
    if(!el)return;
    if(!animate||reduceMotion()){el.textContent=text;return;}
    el.textContent="";
    el.classList.add("is-typing");
    let i=0;
    typingTimer=setInterval(()=>{
      i+=2;
      el.textContent=text.slice(0,i);
      if(i%6===0)beep(1900+Math.random()*300,12,"square",.012);
      if(i>=text.length)finishTyping();
    },22);
  }
  function finishTyping(){
    clearInterval(typingTimer);
    if(typingEl){typingEl.textContent=typingFull;typingEl.classList.remove("is-typing");}
  }

  function countUp(scope){
    scope.querySelectorAll("[data-count]").forEach(el=>{
      const target=Number(el.dataset.count||0);
      const t0=performance.now(),dur=650;
      const step=t=>{
        const k=Math.min(1,(t-t0)/dur);
        el.textContent=String(Math.round(target*(1-Math.pow(1-k,3))));
        if(k<1)requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Escaneamento ---------- */
  let scanTimer=0;
  function scan(force){
    const screen=$("#dexScreen"),status=$("#dexStatus");
    if(!screen)return;
    clearTimeout(scanTimer);
    if(reduceMotion()){status.textContent="REGISTRADO";return;}
    screen.classList.remove("is-scanning","is-registered");void screen.offsetWidth;
    screen.classList.add("is-scanning");
    status.textContent="ESCANEANDO…";
    root.classList.add("is-busy");
    if(force!==false)beep(520,80,"triangle",.03);
    scanTimer=setTimeout(()=>{
      screen.classList.remove("is-scanning");
      screen.classList.add("is-registered");
      if(!status.classList.contains("is-alert"))status.textContent="REGISTRADO";
      root.classList.remove("is-busy");
      chirp();
    },1150);
  }

  /* ---------- Grito e narração ---------- */
  let cryAudio=null;
  function setSpeaking(on){
    root.classList.toggle("is-speaking",on);
    document.querySelector(".full-pokedex-camera")?.classList.toggle("is-speaking",on);
  }
  function playCry(){
    const url=info?.cry;
    if(!url){beep(220,120,"sawtooth",.03);toast(info?.official?"Grito indisponível.":"Este Pokémon não tem grito registrado.");return;}
    try{
      cryAudio?.pause();
      cryAudio=new Audio(url);
      cryAudio.volume=.55;
      setSpeaking(true);
      cryAudio.onended=cryAudio.onerror=()=>setSpeaking(false);
      cryAudio.play().catch(()=>{
        if(info.cryLegacy&&url!==info.cryLegacy){
          cryAudio=new Audio(info.cryLegacy);cryAudio.volume=.55;
          cryAudio.onended=cryAudio.onerror=()=>setSpeaking(false);
          cryAudio.play().catch(()=>{setSpeaking(false);toast("Este navegador não tocou o grito.");});
        }else{setSpeaking(false);toast("Este navegador não tocou o grito.");}
      });
    }catch(error){setSpeaking(false);}
  }
  function narrate(){
    const synth=window.speechSynthesis;
    if(!synth){toast("Narração indisponível neste navegador.");return;}
    if(synth.speaking){synth.cancel();setSpeaking(false);return;}
    const p=now();
    const d=prefs();
    const entry=currentEntries()[entryIndex]||currentEntries()[0];
    const lang="pt-BR";
    const text=[p.name,currentGenus(),entry?.text].filter(Boolean).join(". ");
    const utter=new SpeechSynthesisUtterance(text);
    utter.lang=lang;utter.rate=1.02;utter.pitch=.82;
    const voice=synth.getVoices().find(v=>v.lang?.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));
    if(voice)utter.voice=voice;
    utter.onstart=()=>setSpeaking(true);
    utter.onend=utter.onerror=()=>setSpeaking(false);
    if(prefs().section!=="entry")setSection("entry",{sound:false});
    synth.speak(utter);
  }

  function toast(message){
    const status=$("#dexStatus");
    if(!status)return;
    status.textContent=message.toUpperCase();
    status.classList.add("is-alert");
    clearTimeout(toast.t);
    toast.t=setTimeout(()=>{status.classList.remove("is-alert");status.textContent="REGISTRADO";},2400);
  }

  /* ---------- Atualização ---------- */
  async function refresh({newPokemon=false}={}){
    if(!isDexHome()){
      if(lastId!==null){
        lastId=null;
        fetchController?.abort();
        finishTyping();
        clearTimeout(scanTimer);
        root.classList.remove("is-busy");
        $("#dexScreen",root).classList.remove("is-scanning");
        window.speechSynthesis?.cancel();
        cryAudio?.pause();
        setSpeaking(false);
      }
      return;
    }
    build();
    const p=now();
    const id=p?.id;
    const changed=newPokemon||id!==lastId;
    lastId=id;

    if(changed){
      entryIndex=0;
      window.speechSynthesis?.cancel();
      cryAudio?.pause();
      setSpeaking(false);
      const officialId=typeof officialPokedexId==="function"?officialPokedexId(p):0;
      info=officialId?(speciesCache.get(officialId)||null):localEntry(p);completaVisita();
      renderAll_();
      scan(false);
      if(officialId&&!info){
        try{
          const data=await loadOfficial(officialId);
          if(!isDexHome()||now()?.id!==id)return;
          info=data;completaVisita();
        }catch(error){
          if(error.name==="AbortError"||!isDexHome()||now()?.id!==id)return;
          info=localEntry(p);
          toast("Sem conexão com a PokéAPI");
        }
        renderIdentity();
        renderSection(true);
      }
    }else{
      // Mesma ficha, outro dado mudou (stats, golpes, nome...): atualiza sem reescanear.
      syncFold();
      syncPills();
      renderIdentity();
      renderKeypad();
      const d=prefs();
      if(!["entry","find","evo"].includes(d.section)||$("#dexBody").dataset.section!==d.section)renderSection(false);
      renderSprite(false);
    }
  }
  function renderAll_(){
    syncFold();
    syncPills();
    renderIdentity();
    renderSprite(true);
    renderKeypad();
    renderSection(true);
  }

  /* ---------- Ligar / desligar ---------- */
  function playBoot(){
    if(reduceMotion())return Promise.resolve();
    return new Promise(resolve=>{
      const overlay=document.createElement("div");
      overlay.className="dex-boot";
      overlay.innerHTML=`
        <div class="dex-boot-top"><span class="dex-boot-lens"></span><span class="dex-boot-leds"><i></i><i></i><i></i></span></div>
        <div class="dex-boot-bottom">
          <div class="dex-boot-screen">
            <b>H&amp;H DEX-03</b>
            <span class="dex-boot-line">INICIANDO SISTEMA</span>
            <span class="dex-boot-bar"><i></i></span>
            <small>Toque para pular</small>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      let done=false;
      const finish=()=>{
        if(done)return;done=true;
        overlay.classList.add("is-opening");
        chirp();
        setTimeout(()=>{overlay.remove();resolve();},520);
      };
      overlay.addEventListener("click",finish);
      [0,180,360].forEach((t,i)=>setTimeout(()=>beep(660+i*220,60),t+150));
      setTimeout(()=>{const line=$(".dex-boot-line",overlay);if(line)line.textContent="CARREGANDO REGISTROS";},700);
      setTimeout(finish,1650);
    });
  }

  if(typeof window.setSheetPokedexMode==="function"){
    const original=window.setSheetPokedexMode;
    let powerOffTimer=0;
    window.setSheetPokedexMode=function(enabled){
      clearTimeout(powerOffTimer);
      root?.classList.remove("is-powering-off");
      const was=!!state.sheetPokedexMode;
      const apply=()=>{
        const restoreFocus=!enabled&&document.activeElement===editSheet;
        const result=original.call(this,enabled);
        if(!was&&enabled&&isDexHome()){
          build();
          playBoot().then(()=>refresh());
        }else{
          refresh();
        }
        if(restoreFocus)$("#sumScreen [data-sum-tab].active")?.focus({preventScroll:true});
        return result;
      };
      if(was&&!enabled&&root&&isDexHome()&&!prefs().folded&&!reduceMotion()){
        root.classList.add("is-powering-off");
        beep(440,90,"triangle");setTimeout(()=>beep(220,140,"triangle"),90);
        powerOffTimer=setTimeout(()=>{
          root.classList.remove("is-powering-off");
          apply();
        },380);
        return;
      }
      return apply();
    };
    editSheet?.addEventListener("click",()=>window.setSheetPokedexMode(false));
  }

  document.addEventListener("hh:pagechange",event=>{
    updateNavReadout(event.detail.to);
    if(document.documentElement.dataset.sheetMode==="pokedex")beep(980,60);
    refresh();
  });
  document.addEventListener("hh:pokemonchange",()=>{visita=null;refresh({newPokemon:true});});
  document.addEventListener("hh:render",()=>refresh());

  // Estado inicial (a ficha pode abrir já no Modo Pokédex).
  updateNavReadout(pageKeys.find(key=>key.classList.contains("active"))?.dataset.page);
  prefs();
  refresh();

  // API pequena para testes e para quem quiser chamar de fora.
  window.hhDexDevice={consulta,volta,setModo,ui,refresh,press,setSection,playBoot,beep,setSound,soundEnabled:()=>prefs().sound};
})();
