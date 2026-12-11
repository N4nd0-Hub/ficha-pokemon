/* ============================================================
   V7 — Painéis de combate mais interativos
   - Estágios: barra de −6 a +6 em cada atributo e botões − / +
     para ajustar na hora (o − desfaz um + recente e vice-versa).
   - EVA do alvo com − / +.
   - Condições com nome em português, sigla dos jogos e destaque.
   - Item segurado com o sprite do item.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>window.hhClassicSfx?.[n]?.();

  /* ---------- Estágios ---------- */
  const summary=$("combatStageSummary");
  function pips(stage){
    let o="";
    for(let i=-6;i<=6;i++){
      if(i===0){o+=`<i class="zero"></i>`;continue;}
      const on=(stage>0&&i>0&&i<=stage)||(stage<0&&i<0&&i>=stage);
      o+=`<i class="${i<0?"neg":"pos"}${on?" on":""}"></i>`;
    }
    return `<span class="cp-pips" aria-hidden="true">${o}</span>`;
  }
  function enhanceSlots(){
    if(!summary)return;
    summary.querySelectorAll(".pokemon-stage-slot:not([data-cp])").forEach(slot=>{
      slot.dataset.cp="1";
      const key=slot.dataset.stat;
      const stage=parseInt(slot.querySelector(".pokemon-stage-slot-stage")?.textContent||"0",10)||0;
      const label=slot.querySelector(".pokemon-stage-slot-label")?.textContent||key;
      slot.insertAdjacentHTML("beforeend",`${pips(stage)}
        <span class="cp-step">
          <button type="button" data-cp-stage="${esc(key)}:-1" aria-label="${esc(label)} −1 estágio" ${stage<=-6?"disabled":""}>−</button>
          <button type="button" data-cp-stage="${esc(key)}:1" aria-label="${esc(label)} +1 estágio" ${stage>=6?"disabled":""}>+</button>
        </span>`);
    });
  }
  function nudge(stat,dir){
    if(typeof current==="undefined"||!current)return;
    const total=typeof combatStageTotal==="function"?combatStageTotal(current,stat):0;// normaliza (recria a lista)
    const list=current.stageEffects||[];
    // Desfaz primeiro o efeito oposto mais recente do mesmo atributo.
    for(let i=list.length-1;i>=0;i--){
      const e=list[i];
      if(e.stat!==stat||Math.sign(Number(e.amount))!==-dir)continue;
      e.amount=Number(e.amount)+dir;
      if(e.grantedAmount!=null)e.grantedAmount=Number(e.grantedAmount)+dir;
      if(!e.amount)list.splice(i,1);
      if(typeof refreshCombatStageCalculations==="function")refreshCombatStageCalculations();
      sfx("select");
      return;
    }
    // Junta cliques seguidos no mesmo efeito de ajuste rápido desta rodada.
    const round=Math.max(1,Math.trunc(Number(state.combatRound||1)));
    const same=[...list].reverse().find(e=>e.stat===stat&&Math.sign(Number(e.amount))===dir&&e.source==="Ajuste rápido"&&Number(e.createdRound||1)===round);
    if(same){
      if(Math.abs(total+dir)>6)return;
      same.amount=Number(same.amount)+dir;
      if(same.grantedAmount!=null)same.grantedAmount=Number(same.grantedAmount)+dir;
      if(typeof refreshCombatStageCalculations==="function")refreshCombatStageCalculations();
      sfx("select");
      return;
    }
    const st=$("combatStageStat"),am=$("combatStageAmount"),src=$("combatStageSource");
    if(!st||!am||typeof applyCombatStageEffect!=="function")return;
    const keep=src?.value||"";
    st.value=stat;am.value=String(dir);if(src)src.value="Ajuste rápido";
    applyCombatStageEffect();
    if(src)src.value=keep;am.value="1";
    sfx("select");
  }
  summary?.addEventListener("click",e=>{
    const b=e.target.closest("[data-cp-stage]");if(!b||b.disabled)return;
    e.stopPropagation();
    const [stat,d]=b.dataset.cpStage.split(":");
    nudge(stat,Number(d));
  });
  if(summary){new MutationObserver(enhanceSlots).observe(summary,{childList:true});enhanceSlots();}

  /* EVA do alvo com − / + */
  const eva=$("combatTargetEvasion");
  if(eva&&!eva.closest(".cp-eva")){
    const wrap=document.createElement("span");wrap.className="cp-eva";
    eva.parentNode.insertBefore(wrap,eva);
    wrap.innerHTML=`<button type="button" data-cp-eva="-1" aria-label="EVA do alvo −1">−</button>`;
    wrap.appendChild(eva);
    wrap.insertAdjacentHTML("beforeend",`<button type="button" data-cp-eva="1" aria-label="EVA do alvo +1">+</button>`);
    wrap.addEventListener("click",e=>{
      const b=e.target.closest("[data-cp-eva]");if(!b)return;
      e.preventDefault();
      const v=Math.max(-6,Math.min(6,Number(eva.value||0)+Number(b.dataset.cpEva)));
      if(String(v)===eva.value)return;
      eva.value=String(v);eva.dispatchEvent(new Event("change",{bubbles:true}));sfx("select");
    });
  }

  /* ---------- Condições ---------- */
  const COND={
    "Queimado":{pt:"Queimado",tag:"BRN"},"Envenenado":{pt:"Envenenado",tag:"PSN"},"Toxic":{pt:"Tóxico",tag:"TOX"},
    "Paralisado":{pt:"Paralisado",tag:"PAR"},"Dormindo":{pt:"Dormindo",tag:"SLP"},"Congelado":{pt:"Congelado",tag:"FRZ"},
    "Confuso":{pt:"Confuso",tag:"CNF"},"Deep Burn":{pt:"Queimadura funda",tag:"DBR"},"Exaustão":{pt:"Exausto",tag:"EXH"}
  };
  const EN={burn:"Queimado",poisoned:"Envenenado",toxic:"Tóxico",paralyzed:"Paralisado",asleep:"Dormindo",frozen:"Congelado",confused:"Confuso","deep burn":"Queimadura funda",exhausted:"Exausto"};
  const condBox=$("conditions");
  function enhanceConditions(){
    if(!condBox)return;
    condBox.querySelectorAll(".status-condition-button:not([data-cp])").forEach(btn=>{
      btn.dataset.cp="1";
      const info=COND[btn.dataset.condition];
      const name=btn.querySelector(".condition-name");
      if(name&&info){
        const en=name.textContent.replace(/[\[\]]/g,"");
        name.innerHTML=`${esc(info.pt)}`;
        name.insertAdjacentHTML("afterend",`<small class="cp-en">${esc(en)}</small>`);
        btn.insertAdjacentHTML("afterbegin",`<b class="cp-tag">${info.tag}</b>`);
      }
      const st=btn.querySelector(".condition-state");
      if(st)st.textContent=btn.classList.contains("active")?"ATIVA":"";
      btn.setAttribute("aria-pressed",btn.classList.contains("active")?"true":"false");
    });
    const badge=document.querySelector("#conditionInfoTitle .condition-info-badge");
    if(badge&&!badge.dataset.cp){badge.dataset.cp="1";const en=badge.textContent.replace(/[\[\]]/g,"").trim().toLowerCase();const hit=Object.entries(EN).find(([k])=>k===en);badge.textContent=hit?hit[1]:en.toUpperCase();}
    const card=$("combatConditionsCard");
    if(card)card.classList.toggle("cp-has-active",!!condBox.querySelector(".status-condition-button.active"));
  }
  if(condBox){new MutationObserver(enhanceConditions).observe(condBox,{childList:true});enhanceConditions();}
  const condTitle=$("conditionInfoTitle");
  if(condTitle)new MutationObserver(enhanceConditions).observe(condTitle,{childList:true});

  /* ---------- Item segurado: sprite ---------- */
  const itemName=$("combatHeldItemName");
  function paintItem(){
    const card=$("combatItemCard");if(!card||!itemName)return;
    const name=(itemName.textContent||"").trim();
    const none=!name||/^nenhum item$/i.test(name);
    card.classList.toggle("cp-empty",none);
    let ico=card.querySelector(".cp-item-ico");
    if(!ico){ico=document.createElement("span");ico.className="cp-item-ico";itemName.parentNode.insertBefore(ico,itemName);}
    if(ico.dataset.name===name)return;
    ico.dataset.name=name;
    if(none){ico.innerHTML=`<span class="cp-item-none" aria-hidden="true"></span>`;return;}
    const rec=window.hhItemsUI?.recordOf?.(typeof current!=="undefined"?current:null,name);
    const custom=rec&&rec.custom;
    const url=!custom&&typeof pokeApiItemSpriteUrl==="function"?pokeApiItemSpriteUrl(name):"";
    ico.innerHTML=url?`<img src="${esc(url)}" alt="" loading="lazy">`:`<span class="cp-item-bag" aria-hidden="true">${esc(rec?.icon||"✦")}</span>`;
    const img=ico.querySelector("img");
    if(img)img.onerror=()=>{ico.innerHTML=`<span class="cp-item-bag" aria-hidden="true">✦</span>`;};
  }
  if(itemName){new MutationObserver(paintItem).observe(itemName,{childList:true,characterData:true,subtree:true});paintItem();}

  /* ---------- Ability ---------- */
  const abName=$("combatAbilityName");
  function paintAbility(){
    const card=abName?.closest(".combat-info-card");if(!card)return;
    card.classList.add("cp-ability-card");
    card.classList.toggle("cp-empty",/^sem ability$/i.test((abName.textContent||"").trim()));
  }
  if(abName){new MutationObserver(paintAbility).observe(abName,{childList:true,characterData:true,subtree:true});paintAbility();}
})();
