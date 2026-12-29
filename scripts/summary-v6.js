/* ============================================================
   V6 — Tela de resumo do Pokémon (página principal)
   Monta a tela como nos jogos: à esquerda o Pokémon no palco,
   à direita abas INFO / STATUS / GOLPES / HABILIDADE / TIPOS.
   As partes editáveis que já existiam (gráfico e status, Nature,
   item, felicidade, Ability e fraquezas) são MOVIDAS para dentro
   das abas — continuam sendo os mesmos elementos, com os mesmos
   eventos e o mesmo salvamento.
   ============================================================ */
(function(){
  "use strict";
  const page=document.getElementById("page1");
  if(!page||typeof state==="undefined"||page.querySelector(".sum-screen"))return;

  const store={
    get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},
    set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  };
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>window.hhClassicSfx?.[n]?.();
  const reduceMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const norm=t=>typeof normalizeTypeName==="function"?normalizeTypeName(t):t;
  const typeBadge=t=>typeof typeIconHtml==="function"?typeIconHtml(t,true):`<span class="tag">${esc(t)}</span>`;
  const TYPE_TINT={
    Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",
    Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",
    Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"
  };
  const TABS=[
    {id:"info",label:"INFO"},
    {id:"status",label:"STATUS"},
    {id:"moves",label:"GOLPES & HABILIDADE"},
    {id:"types",label:"TIPOS"}
  ];
  let tab=null;
  let selectedMove=null;

  /* ---------- Estrutura ---------- */
  const screen=document.createElement("section");
  screen.className="sum-screen";
  screen.id="sumScreen";
  screen.innerHTML=`
    <div class="sum-left">
      <header class="sum-namebar">
        <span class="sum-ball" aria-hidden="true"></span>
        <span class="sum-no" id="sumNo">Nº0000</span>
        <b class="sum-name" id="sumName">—</b>
        <span class="sum-lv" id="sumLv">Lv1</span>
      </header>
      <button type="button" class="sum-stage" id="sumStage" title="Clique para ouvir o grito">
        <span class="sum-rays" aria-hidden="true"></span>
        <img id="sumSprite" alt="" draggable="false">
        <span class="sum-empty" id="sumEmpty">SEM IMAGEM</span>
        <span class="sum-flash" aria-hidden="true"></span>
      </button>
      <div class="sum-types" id="sumTypes"></div>
      <div class="sum-hpbox">
        <div class="sum-hpline"><small>HP</small><span class="sum-hpbar"><i id="sumHpFill"></i></span></div>
        <div class="sum-hpnum"><b id="sumHpNum">0 / 0</b><span id="sumHpPct">100%</span></div>
      </div>
      <div class="sum-left-actions">
        <button type="button" data-sum-act="cry">♪ GRITO</button>
        <button type="button" data-sum-act="tools" id="sumToolsBtn" aria-pressed="false">⚙ FERRAMENTAS</button>
      </div>
    </div>
    <div class="sum-right">
      <nav class="sum-tabs" role="tablist" aria-label="Resumo do Pokémon">
        <button type="button" class="sum-arrow" data-sum-step="-1" aria-label="Aba anterior">◀</button>
        ${TABS.map(t=>`<button type="button" role="tab" data-sum-tab="${t.id}">${t.label}</button>`).join("")}
        <button type="button" class="sum-arrow" data-sum-step="1" aria-label="Próxima aba">▶</button>
      </nav>
      <div class="sum-pages">
        <div class="sum-page" data-sum-page="info">
          <div class="sum-table si8-host" id="sumInfoTable"></div>
          <div class="sum-slot" data-slot="item"></div>
          <div class="sum-slot" data-slot="happiness"></div>
          <div class="sum-slot" data-slot="nature"></div>
        </div>
        <div class="sum-page" data-sum-page="status"><div class="sum-slot" data-slot="radar"></div></div>
        <div class="sum-page mv8-page" data-sum-page="moves">
          <section class="mv8-ability" id="mv8Ability"></section>
          <div class="sum-slot mv8-abedit" data-slot="ability"></div>
          <div class="mv8-moves">
            <div class="mv8-list">
              <div class="mv8-listhead"><b>GOLPES EQUIPADOS</b><small id="mv8Count"></small></div>
              <ol class="sum-moves" id="sumMoves"></ol>
              <button type="button" class="sum-link mv8-mem" data-sum-act="memory">▼ Gerenciar golpes na memória</button>
            </div>
            <div class="sum-move-detail mv8-detail" id="sumMoveDetail"></div>
          </div>
        </div>
        <div class="sum-page" data-sum-page="types"><div class="sum-slot" data-slot="types"></div></div>
      </div>
    </div>`;
  page.prepend(screen);
  page.classList.add("sum-active");

  /* ---------- Mover as peças editáveis para as abas ---------- */
  function adopt(slot,node){
    const holder=screen.querySelector(`[data-slot="${slot}"]`);
    if(holder&&node&&!holder.contains(node)){holder.appendChild(node);node.classList.add("sum-adopted");}
  }
  adopt("radar",page.querySelector(".general-status-panel .radar-wrap"));
  adopt("item",page.querySelector(".general-held-strip"));
  adopt("happiness",document.getElementById("generalHappinessStrip"));
  adopt("nature",page.querySelector(".general-stack-nature"));
  adopt("ability",page.querySelector(".general-stack-ability"));
  adopt("types",page.querySelector(".general-stack-weakness"));

  /* ---------- Abas ---------- */
  function setTab(id,{sound=true}={}){
    if(tab===id||!TABS.some(t=>t.id===id))return;
    tab=id;
    if(sound)store.set("hh_sum_tab",id);
    screen.querySelectorAll("[data-sum-tab]").forEach(b=>{
      const on=b.dataset.sumTab===id;
      b.classList.toggle("active",on);
      b.setAttribute("aria-selected",String(on));
    });
    screen.querySelectorAll("[data-sum-page]").forEach(p=>{
      p.hidden=p.dataset.sumPage!==id;
    });
    if(id==="status"&&typeof drawRadar==="function"){
      requestAnimationFrame(()=>{if(tab==="status")drawRadar();});
    }
    if(sound)sfx("select");
  }
  function stepTab(d){
    const i=TABS.findIndex(t=>t.id===tab);
    setTab(TABS[(i+d+TABS.length)%TABS.length].id);
  }

  /* ---------- Conteúdo ---------- */
  const val=v=>v==null||v===""?"—":v;
  /* INFO: cartão de identificação + blocos (Nature, status base, treinador) */
  const STAT_PT={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Atq. Esp.",spd:"Def. Esp.",spe:"Velocidade"};
  const STAT_AB={hp:"HP",atk:"ATK",def:"DEF",spa:"SPA",spd:"SPD",spe:"SPE"};
  const ico=(n,sz=16)=>window.hhIcons?.has?.(n)?window.hhIcons.svg(n,sz):"";
  function infoRows(p){
    const types=[norm(p.type1),norm(p.type2)].filter(Boolean);
    const stats=p.baseStats||p.stats||{};const keys=["hp","atk","def","spa","spd","spe"];
    const bst=keys.reduce((a,k)=>a+Number(stats[k]||0),0);
    const custom=!!p.apiData?.custom,official=p.apiData?.source==="PokeAPI";
    const source=custom?"Fakemon · Banco H&H":official?"Oficial · PokéAPI":"Registro manual";
    const trainer=state.trainer?.name||"Treinador";
    const nat=(typeof POKEMON_NATURES!=="undefined"?POKEMON_NATURES:[]).find(n=>String(n.name).toLowerCase()===String(p.natureName||"").toLowerCase());
    const lv=Math.max(1,Math.min(100,Number(p.level||1)));
    const dex=String(p.dex||"").replace(/\D/g,"").padStart(4,"0")||"----";
    const tr=window.hhTrainerSprites?.byName?.(trainer);let trImg="";try{if(tr)trImg=window.hhTrainerSprites.url(tr.id,"down",0);}catch(e){}
    const tData=state.trainer||{};const tPhoto=typeof tData.photo==="string"&&tData.photo?tData.photo:"";const tRegion=String(tData.region||"").trim(),tAge=String(tData.age||"").trim();
    const badgesWon=(Array.isArray(tData.badges)?tData.badges:[]).filter(b=>b&&b.earned).length;
    const team=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team");const teamPos=team.indexOf(p)+1;
    const hap=Math.max(0,Math.min(255,Number(p.happiness||0)));
    const tier=hap>=255?["Melhores amigos","#ff3d6e"]:hap>=200?["Apegado","#ec4f86"]:hap>=150?["Muito amigável","#f27aa5"]:hap>=100?["Amigável","#f6a6c1"]:hap>=50?["Neutro","#9fb4d8"]:["Desconfiado","#7f8aa3"];tier[2]=tier[1];
    const since=(Array.isArray(p.diary)&&p.diary.length)?Math.min(...p.diary.map(d=>Number(d.at)||Infinity)):0;
    const days=since&&isFinite(since)?Math.max(1,Math.floor((Date.now()-since)/864e5)+1):0;const daysTxt=days?String(days):"—";
    const sinceTxt=since&&isFinite(since)?new Date(since).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}):"";
    const bars=keys.map(k=>{const v=Number(stats[k]||0),w=Math.max(3,Math.min(100,v/180*100));
      const cls=nat&&nat.plus===k?"up":nat&&nat.minus===k?"down":"";
      return `<div class="si8-bar ${cls}" title="${STAT_PT[k]}: ${v}"><small>${STAT_AB[k]}</small><span><i style="width:${w}%;--h:${Math.round(Math.min(v,180)/180*120)}"></i></span><b>${v}</b></div>`;}).join("");
    return `<div class="si8">
      <div class="si8-id">
        <div class="si8-dex" title="Número na Pokédex"><span class="si8-dexball" aria-hidden="true"></span><small>Nº</small><b>${esc(dex)}</b></div>
        <div class="si8-main">
          <label class="si8-namefield" title="Clique para renomear">${ico("note",14)}<input class="sum-inline si8-name" data-proxy="pokemonName" value="${esc(p.name||"")}" maxlength="40" aria-label="Nome" spellcheck="false"></label>
          <div class="si8-types">${types.map(t=>`<button type="button" class="si8-type" data-sum-goto="types" title="Ver fraquezas e resistências">${typeBadge(t)}</button>`).join("")||"<span class='si8-muted'>Sem tipo</span>"}</div>
          <span class="si8-origin ${custom?"fk":official?"of":"mn"}">${ico(custom?"sprout":official?"pokeball":"note",14)}${esc(source)}</span>
        </div>
        <div class="si8-level" style="--p:${lv}">
          <button type="button" data-level-step="-1" aria-label="Baixar nível">−</button>
          <div class="si8-ring"><div><small>NÍVEL</small><input class="sum-inline num" data-proxy="level" type="number" min="1" max="100" value="${lv}" aria-label="Nível"></div></div>
          <button type="button" data-level-step="1" aria-label="Subir nível">+</button>
        </div>
      </div>
      <div class="si8-tiles">
        <button type="button" class="si8-tile si8-nature" data-sum-act="nature" title="Trocar a Nature">
          <span class="si8-tl">${ico("sprout",14)} NATURE</span>
          <b>${esc(p.natureName||"—")}</b>
          ${nat&&nat.plus?`<span class="si8-mods"><em class="up">▲ ${STAT_PT[nat.plus]}</em><em class="down">▼ ${STAT_PT[nat.minus]}</em></span>`:`<span class="si8-mods"><em>Neutra: nenhum atributo muda</em></span>`}
          <small class="si8-hint">Trocar Nature ›</small>
        </button>
        <button type="button" class="si8-tile si8-bst" data-sum-goto="status" title="Ver o gráfico de status">
          <span class="si8-tl">${ico("dumbbell",14)} STATUS BASE <i>BST ${bst}</i></span>
          <div class="si8-bars">${bars}</div>
          <small class="si8-hint">Ver gráfico completo ›</small>
        </button>
        <button type="button" class="si8-tile si8-trainer" data-sum-act="trainer" title="Abrir a página do Treinador">
          <span class="si8-tl">${ico("trainer",14)} TREINADOR <i class="si8-ot">${ico("heart",11)} Original</i></span>
          <div class="si8-tr">
            <span class="si8-pic ${tPhoto?"photo":trImg?"sprite":"init"}">${tPhoto?`<img src="${esc(tPhoto)}" alt="">`:trImg?`<img src="${trImg}" alt="">`:`<b>${esc(trainer.trim().charAt(0).toUpperCase()||"?")}</b>`}<span class="si8-ball" aria-hidden="true"></span></span>
            <div class="si8-trtxt"><b>${esc(trainer)}</b><small>${esc([tRegion,tAge?tAge+" anos":""].filter(Boolean).join(" · ")||"Treinador Pokémon")}</small></div>
          </div>
          <div class="si8-trstats">
            <span title="Insígnias conquistadas">${ico("medal",13)}<b>${badgesWon}</b><small>insígnias</small></span>
            <span title="${teamPos?"Posição na equipe":"Fora da equipe"}">${ico("pokeball",13)}<b>${teamPos?teamPos+"º":"—"}</b><small>${teamPos?"na equipe":"no PC"}</small></span>
            <span title="${sinceTxt?"Juntos desde "+esc(sinceTxt):"Dias juntos"}">${ico("sun",13)}<b>${daysTxt}</b><small>${days===1?"dia junto":"dias juntos"}</small></span>
          </div>
          <div class="si8-bond" style="--hc:${tier[2]};--hp:${Math.round(hap/255*100)}%" title="Felicidade ${hap}/255"><span class="si8-bheart">♥</span><div><small>${esc(tier[0])}</small><span class="si8-bbar"><i></i></span></div><b>${hap}</b></div>
          <small class="si8-hint">Ver ficha do treinador ›</small>
        </button>
      </div>
    </div>`;
  }

  function activeMoves(p){
    const locked=m=>typeof isMoveLevelLocked==="function"?isMoveLevelLocked(m,p):false;
    return (p.moves||[]).filter(m=>m.active&&!locked(m)).slice(0,5);
  }
  const CAT={physical:"FÍSICO",special:"ESPECIAL",status:"STATUS"};
  const catOf=m=>{const c=String(m.category||"").toLowerCase();return c.startsWith("phys")?"physical":c.startsWith("spec")?"special":"status"};
  const CAT_ICO={physical:"✸",special:"◎",status:"◐"};
  const pTypes=p=>[norm(p.type1),norm(p.type2)].filter(Boolean);
  function movesHtml(p){
    const list=activeMoves(p);
    const cnt=screen.querySelector("#mv8Count");if(cnt)cnt.textContent=`${list.length}/5`;
    if(list.length&&!list.some(m=>String(m.id)===String(selectedMove)))selectedMove=list[0].id;
    const types=pTypes(p);
    const cards=list.map((m0,i)=>{
      const m=window.hhDamageMatrix?.convert?.(m0,p)||m0;
      const t=norm(m.type)||"Normal";const cat=catOf(m);
      const on=String(m.id)===String(selectedMove);const stab=cat!=="status"&&types.includes(t);
      return `<li style="--i:${i}"><button type="button" class="sum-move mv8-card${on?" active":""}" data-move="${esc(m.id)}" style="--t:${TYPE_TINT[t]||"#888"}" aria-pressed="${on}">
        <span class="mv8-ty">${typeBadge(t)}</span>
        <b class="mv8-name">${esc(m.name||"—")}</b>
        <span class="mv8-meta"><i class="mv8-cat ${cat}" title="${CAT[cat]}">${CAT_ICO[cat]}</i>${Number(m.power)>0?`<em>${Number(m.convPower||m.power)}</em><small>poder</small>`:`<small>sem dano</small>`}${Number(m.accuracy)>0?`<span class="mv8-acc">${Number(m.accuracy)}%</span>`:""}</span>
        ${stab?`<span class="mv8-stab" title="Mesmo tipo do Pokémon (STAB)">STAB</span>`:""}
      </button></li>`;
    });
    for(let i=list.length;i<5;i++)cards.push(`<li style="--i:${i}"><button type="button" class="mv8-card empty" data-sum-act="memory" title="Equipar um golpe pela Memória de Moves"><span>+</span><small>Espaço livre</small></button></li>`);
    return cards.join("");
  }
  function moveDetailHtml(p){
    const m0=(p.moves||[]).find(x=>String(x.id)===String(selectedMove));
    if(!m0)return "";
    const m=window.hhDamageMatrix?.convert?.(m0,p)||m0;
    const dice=typeof powerToDice==="function"?powerToDice(m.convPower||m.power):"";
    const cat=catOf(m);
    const desc=typeof translateMoveEffectPt==="function"?translateMoveEffectPt(m.description||""):(m.description||"");
    let bonus="";
    try{bonus=typeof moveOffensiveBonus==="function"?moveOffensiveBonus(m):""}catch(e){}
    const t=norm(m.type)||"Normal";const stab=cat!=="status"&&pTypes(p).includes(t);
    const pw=Number(m.convPower||m.power)||0,acc=Number(m.accuracy)||0;
    return `
      <header class="mv8-dhead" style="--t:${TYPE_TINT[t]||"#888"}">
        <div><small>${CAT[cat]}${stab?" · STAB":""}</small><b>${esc(m.name||"—")}</b></div>
        <span class="mv8-dty">${typeBadge(t)}</span>
        <i class="mv8-dcat ${cat}">${CAT_ICO[cat]}</i>
      </header>
      <div class="mv8-gauges">
        <div class="mv8-g"><small>PODER</small><span class="mv8-gb"><i style="width:${Math.min(100,pw/150*100)}%"></i></span><b>${pw>0?pw:"—"}</b></div>
        <div class="mv8-g"><small>PRECISÃO</small><span class="mv8-gb acc"><i style="width:${acc>0?Math.min(100,acc):100}%"></i></span><b>${acc>0?acc+"%":"Sempre acerta"}</b></div>
      </div>
      <div class="sum-move-stats">
        <span class="cl-move-cat ${cat}">${CAT[cat]}</span>
        <span><small>PODER</small><b>${pw>0?pw:"—"}</b></span>
        ${(()=>{const dm=window.hhDamageMatrix,pr=dm?.enabled()?dm.profile(m0,p):null;
          return pr?`<span title="${esc(pr.expression)}"><small>DANO 🧪</small><b>${esc(pr.short)}</b></span><span><small>QD</small><b>${esc(pr.qd)}</b></span>`
                   :`<span><small>DADOS</small><b>${dice&&dice!=="—"?dice:"—"}</b></span>`;})()}
        <span><small>PRECISÃO</small><b>${Number(m.accuracy)>0?Number(m.accuracy)+"%":"—"}</b></span>
        ${(()=>{try{const fx=window.hhArenaRules?.parseMove({...m,desc:m.description});if(!fx)return "";
          const M=fx.mech||{},lab=M.semi?"Some 1 turno":M.charge?"Carrega 1 turno":M.recharge?"Recarrega":M.pivot?"Troca após":M.firstTurn?"Só 1º turno":M.selfKO?"Sacrifício":M.needFoeAttack?"Se o alvo atacar":"";
          const tip=M.semi?"Na Arena: some no primeiro turno (quase nada acerta) e ataca no seguinte":M.charge?"Na Arena: carrega no primeiro turno e ataca no seguinte":M.recharge?"Na Arena: perde o turno seguinte recarregando":M.pivot?"Na Arena: volta pra Poké Ball depois de atacar":"";
          const SN={atk:"Atk",def:"Def",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed"};
          const sc=(fx.scale||[]).map(x=>`+${x.n} ${x.kind==="step"?"degrau":"dado"} / ${x.perStage?"estágio de "+SN[x.stat]:x.per+" de "+SN[x.stat]}`).join(" · ");
          return (sc?`<span title="Na Arena: calculado na hora com o valor atual em batalha"><small>ESCALA</small><b>${esc(sc)}</b></span>`:"")+(lab?`<span title="${esc(tip)}"><small>MECÂNICA</small><b>${esc(lab)}</b></span>`:"")+(fx.priority?`<span><small>PRIORIDADE</small><b>${fx.priority>0?"+":""}${fx.priority}</b></span>`:"");}catch(e){return "";}})()}
        ${bonus&&!window.hhDamageMatrix?.enabled()?`<span><small>BÔNUS</small><b>${esc(bonus)}</b></span>`:""}
      </div>
      ${window.hhMarcas?.selos({...m0,description:m0.description||""})||""}
      <p class="sum-dialog mv8-desc">${esc(desc||"Sem descrição registrada.")}${Number(m.effectChance)>0?` <em>(Efeito ${Number(m.effectChance)}%)</em>`:""}</p>
      ${m.conv?`<p class="mv8-note">✦ ${esc(m.convBy)}: ${esc(m.convFrom)} virou ${esc(m.type)}${m.convPower>0?`, Power ${Number(m.power)} → ${m.convPower}`:""}.</p>`:""}
      ${stab?`<p class="mv8-note">✦ Mesmo tipo do Pokémon: este golpe recebe o bônus de STAB.</p>`:""}`;
  }

  let lastId=null,abEdit=false;
  function renderAbility(p){
    const box=screen.querySelector("#mv8Ability");if(!box)return;
    screen.querySelector(".mv8-page")?.classList.toggle("ab-editing",abEdit);
    const name=p.abilityName||document.getElementById("abilityName")?.value||"";
    const text=p.abilityText||document.getElementById("abilityText")?.value||"";
    const src=document.getElementById("activeAbilitySource")?.textContent?.trim()||"";
    const t1=pTypes(p)[0];
    box.innerHTML=`<div class="mv8-abcard" style="--t:${TYPE_TINT[t1]||"#8aa0c0"}">
      <span class="mv8-abic" aria-hidden="true">✦</span>
      <div class="mv8-abtop"><small>HABILIDADE</small><b>${esc(name||"Sem habilidade")}</b>${src?`<span class="mv8-absrc">${esc(src)}</span>`:""}</div>
      <button type="button" class="mv8-abbtn" data-sum-act="abedit">${abEdit?"✔ Pronto":"✎ Editar"}</button>
      <p class="mv8-abtext">${esc(text||"Nenhuma descrição. Toque em Editar para escrever o efeito.")}</p>
    </div>`;
  }
  function render(){
    if(window.hhDefer?.("page1",render))return;
    const p=typeof current!=="undefined"&&current?current:getCurrent();
    if(!p)return;
    const isNew=p.id!==lastId;
    lastId=p.id;
    const types=[norm(p.type1),norm(p.type2)].filter(Boolean);
    screen.style.setProperty("--sum-t1",TYPE_TINT[types[0]]||"#8aa0c0");
    screen.style.setProperty("--sum-t2",TYPE_TINT[types[1]||types[0]]||"#8aa0c0");
    screen.querySelector("#sumNo").textContent=`Nº${String(p.dex||"—").replace(/\D/g,"").padStart(4,"0")||"----"}`;
    screen.querySelector("#sumName").textContent=(p.name||"Sem nome").toUpperCase();
    screen.querySelector("#sumLv").textContent=`Lv${Number(p.level||1)}`;
    screen.querySelector("#sumTypes").innerHTML=types.map(typeBadge).join("");

    const img=screen.querySelector("#sumSprite"),empty=screen.querySelector("#sumEmpty");
    const src=typeof displayPokemonImage==="function"?displayPokemonImage(p):(p.imageUrl||"");
    if(src){
      if(img.getAttribute("src")!==src)img.src=src;
      img.hidden=false;empty.hidden=true;
      img.onerror=()=>{img.hidden=true;empty.hidden=false;};
    }else{img.hidden=true;empty.hidden=false;}
    if(isNew&&!reduceMotion()){
      const stage=screen.querySelector("#sumStage");
      stage.classList.remove("sum-release");void stage.offsetWidth;stage.classList.add("sum-release");
    }

    const max=Math.max(1,Number(p.maxHp||1)),cur=Math.max(0,Number(p.currentHp||0));
    const pct=Math.max(0,Math.min(100,cur/max*100));
    const fill=screen.querySelector("#sumHpFill");
    fill.style.width=pct+"%";
    fill.className=pct<25?"danger":pct<=50?"warning":"";
    screen.querySelector("#sumHpNum").textContent=`${cur} / ${max}`;
    screen.querySelector("#sumHpPct").textContent=`${Math.round(pct)}%`;

    const table=screen.querySelector("#sumInfoTable");
    if(!table.contains(document.activeElement))table.innerHTML=infoRows(p);
    if(isNew)selectedMove=null;
    screen.querySelector("#sumMoves").innerHTML=movesHtml(p);
    renderAbility(p);
    screen.querySelector("#sumMoveDetail").innerHTML=moveDetailHtml(p);
  }

  /* ---------- Eventos ---------- */
  function proxy(id,value){
    const el=document.getElementById(id);
    if(!el)return;
    el.value=value;
    el.dispatchEvent(new Event("input",{bubbles:true}));
    el.dispatchEvent(new Event("change",{bubbles:true}));
  }
  screen.addEventListener("click",event=>{
    const t=event.target.closest("[data-sum-tab]");
    if(t){setTab(t.dataset.sumTab);return;}
    const s=event.target.closest("[data-sum-step]");
    if(s){stepTab(Number(s.dataset.sumStep));return;}
    const mv=event.target.closest("[data-move]");
    if(mv){
      selectedMove=mv.dataset.move;
      screen.querySelectorAll("[data-move]").forEach(b=>b.classList.toggle("active",b===mv));
      screen.querySelectorAll("[data-move]").forEach(b=>b.setAttribute("aria-pressed",String(b===mv)));
      const dt=screen.querySelector("#sumMoveDetail");dt.innerHTML=moveDetailHtml(current);
      dt.classList.remove("mv8-in");void dt.offsetWidth;dt.classList.add("mv8-in");sfx("select");
      return;
    }
    const step=event.target.closest("[data-level-step]");
    if(step){
      const previousLevel=Number(current.level||1);
      if(Number(step.dataset.levelStep)>0){
        confirmNextLevel();
        const level=Number(current.level||1);
        screen.querySelector('[data-proxy="level"]').value=level;
        const report=document.getElementById("progressWarning").textContent;
        showToast(level>previousLevel?`${current.name||"Pokémon"} subiu para o nível ${level}!`:report);
      }else{
        proxy("level",Math.max(1,previousLevel-1));
        render();
      }
      return;
    }
    const go=event.target.closest("[data-sum-goto]");
    if(go){setTab(go.dataset.sumGoto);return;}
    const act=event.target.closest("[data-sum-act]")?.dataset.sumAct;
    if(act==="abedit"){abEdit=!abEdit;sfx("select");render();if(abEdit)setTimeout(()=>{const ta=document.getElementById("abilityText");if(ta){ta.closest(".sum-slot")?.scrollIntoView({behavior:"smooth",block:"nearest"});}try{fitGeneralAbilityText();}catch(e){}},50);return;}
    if(act==="trainer"){document.querySelector('.tab[data-page="pageTrainer"]')?.click();sfx("page");return;}
    if(act==="nature"){const sel=page.querySelector(".general-stack-nature select");if(sel){sel.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block:"center"});setTimeout(()=>{sel.focus();sel.closest(".np-panel,.panel")?.classList.add("si8-flash");setTimeout(()=>sel.closest(".np-panel,.panel")?.classList.remove("si8-flash"),1200);},350);}sfx("select");return;}
    if(act==="cry"||event.target.closest("#sumStage"))playCry();
    if(act==="tools"){
      const on=!page.classList.contains("sum-tools");
      page.classList.toggle("sum-tools",on);
      screen.querySelector("#sumToolsBtn").setAttribute("aria-pressed",String(on));
      if(on)page.querySelector(".general-top-identity")?.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block:"start"});
    }
    if(act==="memory")document.getElementById("moveMemoryPanel")?.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block:"start"});
  });
  screen.addEventListener("change",event=>{
    const input=event.target.closest("[data-proxy]");
    if(!input)return;
    proxy(input.dataset.proxy,input.value);
    render();
  });
  screen.addEventListener("keydown",event=>{
    if(event.target.closest("input,textarea,select"))return;
    if((event.key==="ArrowDown"||event.key==="ArrowUp")&&event.target.closest(".sum-moves")){
      const bs=[...screen.querySelectorAll(".sum-moves [data-move]")];const i=bs.indexOf(event.target.closest("[data-move]"));
      const nb=bs[(i+(event.key==="ArrowDown"?1:-1)+bs.length)%bs.length];if(nb){event.preventDefault();nb.click();nb.focus();}return;}
    if(event.key==="ArrowRight"){event.preventDefault();stepTab(1);}
    if(event.key==="ArrowLeft"){event.preventDefault();stepTab(-1);}
  });

  let cry=null;
  function playCry(){
    const id=typeof officialPokedexId==="function"?officialPokedexId(current):0;
    const stage=screen.querySelector("#sumStage");
    if(!reduceMotion()){stage.classList.remove("sum-hop");void stage.offsetWidth;stage.classList.add("sum-hop");}
    if(!id){sfx("select");return;}
    try{
      cry?.pause();
      cry=new Audio(`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${id}.ogg`);
      cry.volume=.5;
      cry.play().catch(()=>{});
    }catch(e){}
  }

  document.addEventListener("hh:render",render);
  document.addEventListener("hh:moveschange",render);
  document.addEventListener("hh:matrixchange",render);
  document.addEventListener("hh:pokemonchange",render);
  let t=0;
  page.addEventListener("input",event=>{
    if(event.target.closest(".sum-table"))return;
    clearTimeout(t);t=setTimeout(render,150);
  });

  /* A descrição da Ability se ajusta quando a largura muda (ex.: ao abrir a aba). */
  const abilityText=document.getElementById("abilityText");
  if(abilityText&&"ResizeObserver" in window&&typeof fitGeneralAbilityText==="function"){
    let lastW=0;
    new ResizeObserver(entries=>{
      const w=Math.round(entries[0].contentRect.width);
      if(w===lastW)return;
      lastW=w;
      if(w)requestAnimationFrame(()=>{if(tab==="moves"&&abEdit)fitGeneralAbilityText();});
    }).observe(abilityText);
  }

  let savedTab=store.get("hh_sum_tab","info");if(savedTab==="ability")savedTab="moves";
  setTab(TABS.some(t=>t.id===savedTab)?savedTab:"info",{sound:false});
  render();
})();
