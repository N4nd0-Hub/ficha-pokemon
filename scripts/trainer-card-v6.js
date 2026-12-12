/* ============================================================
   V6 — Trainer Card (página do Treinador)
   Cartão de treinador como nos jogos: frente com foto, nome,
   ID, dinheiro, equipe e estojo de insígnias; verso com
   atributos, perícias e habilidades. Clique para virar.
   "Editar cartão" mostra o formulário completo que já existia.
   ============================================================ */
(function(){
  "use strict";
  const page=document.getElementById("pageTrainer");
  if(!page||typeof state==="undefined"||page.querySelector(".tc-wrap"))return;

  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>window.hhClassicSfx?.[n]?.();
  const reduceMotion=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ATTRS=typeof TRAINER_ATTRIBUTES!=="undefined"?TRAINER_ATTRIBUTES:[];
  const ATTR_COLOR={life:"#e85a5a",body:"#f09030",mind:"#4aa0e0",presence:"#e8c030",spirit:"#a070e0"};
  const BADGE_TINT={
    Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",
    Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",
    Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"
  };

  function trainerId(t){
    // ID estável de 5 dígitos a partir do nome, como o "IDNo." dos jogos.
    const src=String(t.name||"")+String(t.player||"");
    let h=7;for(const c of src)h=(h*31+c.charCodeAt(0))%100000;
    return String(h).padStart(5,"0");
  }
  function stars(t){
    const earned=(t.badges||[]).filter(b=>b.earned).length;
    return Math.min(5,Math.floor(earned/2)+(team().length>=6?1:0));
  }
  const team=()=>state.pokemon.filter(p=>(p.storageGroup||"team")==="team").slice(0,6);
  const img=p=>typeof displayPokemonImage==="function"?displayPokemonImage(p):(p.imageUrl||"");

  const CARD_COLORS={front:"#4aa078",back:"#4a70b8",border:"#181a24"};
  const CARD_PATTERNS=["listras","quadriculado","liso"];

  const wrap=document.createElement("section");
  wrap.className="tc-wrap";
  wrap.innerHTML=`
    <div class="tc-toolbar">
      <button type="button" data-tc="flip">⟲ VIRAR CARTÃO</button>
      <button type="button" data-tc="order" aria-pressed="false">⇅ ORGANIZAR EQUIPE</button>
      <button type="button" data-tc="edit" aria-pressed="false">✎ EDITAR CARTÃO</button>
    </div>
    <section class="tc-order" hidden aria-label="Ordem da equipe">
      <p class="tc-order-hint">Arraste os Pokémon (ou use ◀ ▶) para escolher a ordem da equipe no cartão. A mesma ordem vale para a faixa da equipe, o PC e a Arena.</p>
      <ol class="tc-order-list"></ol>
    </section>
    <details class="tc-custom">
      <summary>⚙ PERSONALIZAR VISUAL</summary>
      <div class="tc-custom-fields">
        <label>Frente <input type="color" name="front"></label>
        <label>Verso <input type="color" name="back"></label>
        <label>Moldura <input type="color" name="border"></label>
        <label>Textura <select name="pattern">
          <option value="listras">Listras clássicas</option>
          <option value="quadriculado">Quadriculado</option>
          <option value="liso">Liso</option>
        </select></label>
        <button type="button" data-tc-reset>Restaurar padrão</button>
      </div>
    </details>
    <div class="tc-scene">
      <div class="tc-card" id="tcCard" tabindex="0" role="button" aria-label="Trainer Card — clique para virar">
        <div class="tc-face tc-front"></div>
        <div class="tc-face tc-back"></div>
      </div>
    </div>
    <section class="tc-dossier" aria-label="Dossiê do treinador"></section>`;
  page.prepend(wrap);
  page.classList.add("tc-active");

  function front(t){
    const photo=t.photo
      ?`<img src="${esc(t.photo)}" alt="" draggable="false">`
      :`<span class="tc-photo-empty">${esc(String(t.name||"TR").slice(0,2).toUpperCase())}</span>`;
    const party=team();
    const n=stars(t);
    const badges=(t.badges||[]).slice(0,8);
    return `
      <header class="tc-head">
        <b>TRAINER CARD</b>
        <span class="tc-stars" aria-label="${n} estrelas">${"★".repeat(n)}<i>${"★".repeat(5-n)}</i></span>
        <span class="tc-idno">IDNo. ${trainerId(t)}</span>
      </header>
      <div class="tc-body">
        <dl class="tc-lines">
          <dt>NOME</dt><dd>${esc(t.name||"—")}</dd>
          <dt>JOGADOR</dt><dd>${esc(t.player||"—")}</dd>
          <dt>ORIGEM</dt><dd>${esc(t.region||"—")}</dd>
          <dt>IDADE</dt><dd>${esc(t.age||"—")}</dd>
          <dt>DINHEIRO</dt><dd class="tc-money">₽ ${Number(t.money||0).toLocaleString("pt-BR")}</dd>
          <dt>POKÉMON</dt><dd>${state.pokemon.length}</dd>
        </dl>
        <div class="tc-photo">${photo}</div>
      </div>
      <div class="tc-party">${Array.from({length:6},(_,i)=>{
        const p=party[i];
        if(!p)return `<span class="tc-ball" aria-hidden="true"></span>`;
        const src=img(p);
        return `<span class="tc-mon" title="${esc(p.name)} • Lv. ${Number(p.level||1)}">${src?`<img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy" draggable="false">`:"◓"}</span>`;
      }).join("")}</div>
      <div class="tc-stats">${(()=>{const dex=t.dex||{},seen=Object.keys(dex.seen||{}).length,caught=Object.keys(dex.caught||{}).length,earned=(t.badges||[]).filter(b=>b.earned).length,best=Number(state.arenaSurvivalBest||0);
        return [["POKÉDEX",`${caught}<small>/${seen}</small>`],["INSÍGNIAS",`${earned}<small>/${Math.max(8,(t.badges||[]).length)}</small>`],["RECORDE",`${best}<small> ondas</small>`],["EQUIPE",`${party.length}<small>/6</small>`]].map(([k,v])=>`<span><small>${k}</small><b>${v}</b></span>`).join("");})()}</div>
      <div class="tc-badgecase">
        <small>ESTOJO DE INSÍGNIAS</small>
        <div>${badges.map(b=>{
          const tint=BADGE_TINT[b.type]||"#c0c4d0";
          return `<span class="tc-badge${b.earned?" earned":""}" style="--b:${tint}" title="${esc(b.name)}${b.type?` • ${esc(b.type)}`:""}${b.earned?" • conquistada":" • não conquistada"}"></span>`;
        }).join("")}</div>
      </div>
      <footer class="tc-hint">Clique no cartão para ver o verso ▶</footer>`;
  }

  function back(t){
    const attrs=ATTRS.map(a=>{
      const v=Number(t.attributes?.[a.key]||0);
      const pct=Math.min(100,v/60*100);
      return `<div class="tc-attr" style="--c:${ATTR_COLOR[a.key]||"#888"};--p:${pct}%">
        <span>${esc(a.icon||"")} ${esc(a.label)}</span><span class="tc-bar"><i></i></span><b>${v}</b>
      </div>`;
    }).join("");
    const label=k=>ATTRS.find(a=>a.key===k)?.label||k;
    const skills=(t.skills||[]).map(s=>`<li><span class="tc-grade g-${esc(s.grade)}">${esc(s.grade)}</span><b>${esc(s.name)}</b><small>${esc(label(s.attribute))}</small></li>`).join("");
    const abilities=(t.exclusiveAbilities||[]).map(a=>`<li><b>${esc(a.name)}</b><small>${esc(label(a.attribute))}</small></li>`).join("");
    const total=ATTRS.reduce((s,a)=>s+Number(t.attributes?.[a.key]||0),0);
    const bag=Object.entries(state.combatBag||{}).filter(([,q])=>Number(q)>0).slice(0,12);
    const itemName=slug=>(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.get(slug)?.name)||slug.replace(/-/g," ");
    const bagHtml=bag.length?`<div class="tc-bag">${bag.map(([slug,q])=>`<span title="${esc(itemName(slug))}"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(slug)}.png" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><b>×${Number(q)}</b></span>`).join("")}</div>`:'<p class="tc-none">Mochila vazia.</p>';
    const notes=String(t.notes||"").trim();
    return `
      <header class="tc-head back"><b>FICHA DO TREINADOR</b><span class="tc-idno">TOTAL ${total}</span></header>
      <div class="tc-back-body">
        <section><h4>ATRIBUTOS</h4>${attrs}</section>
        <section><h4>PERÍCIAS</h4>${skills?`<ul class="tc-list">${skills}</ul>`:'<p class="tc-none">Nenhuma perícia.</p>'}</section>
        <section><h4>HABILIDADES</h4>${abilities?`<ul class="tc-list">${abilities}</ul>`:'<p class="tc-none">Nenhuma habilidade exclusiva.</p>'}</section>
        <section class="wide"><h4>MOCHILA</h4>${bagHtml}</section>
        <section class="wide"><h4>ANOTAÇÕES</h4>${notes?`<p class="tc-notes">${esc(notes)}</p>`:'<p class="tc-none">Sem anotações.</p>'}</section>
      </div>
      <footer class="tc-hint">◀ Clique para voltar à frente</footer>`;
  }

  /* ---------- Dossiê: atributos, perícias e habilidades em detalhe ---------- */
  const GRADE_INFO=typeof TRAINER_SKILL_GRADES!=="undefined"?TRAINER_SKILL_GRADES:{};
  const GRADE_ORDER=["S","A","B","C","D","E"];
  const pct=n=>`${Math.round(n*100)}%`;
  function skillOdds(target,rule){
    const p=Math.max(0,Math.min(100,target))/100;
    if(rule.worst)return {label:"Chance de passar",value:pct(Math.pow(p,rule.dice))};
    return {label:"Chance de ≥1 sucesso",value:pct(1-Math.pow(1-p,rule.dice))};
  }
  function costOf(text){
    const m=String(text||"").match(/custo[^0-9−-]*[−-]?\s*(\d+)\s*de\s*(vida|corpo|mente|presen[çc]a|esp[ií]rito)/i);
    return m?`${m[1]} de ${m[2][0].toUpperCase()}${m[2].slice(1).toLowerCase()}`:"";
  }
  function dossier(t){
    const attrVal=k=>Math.max(0,Math.trunc(Number(t.attributes?.[k]||0)));
    const attrCards=ATTRS.map(a=>{
      const v=attrVal(a.key);
      return `<article class="tcd-attr" style="--c:${ATTR_COLOR[a.key]||"#888"}">
        <header><span class="tcd-attr-icon">${esc(a.icon||"")}</span><b>${esc(a.label)}</b><strong>${v}</strong></header>
        <div class="tcd-meter"><i style="width:${Math.min(100,v)}%"></i></div>
        <footer><span>${Math.floor(v/10)} ponto${Math.floor(v/10)===1?"":"s"}</span><span>Crítico ≤ ${Math.floor(v/4)}</span></footer>
        <p>${esc(a.description||"")}</p>
      </article>`;
    }).join("");

    const skills=[...(t.skills||[])].sort((a,b)=>GRADE_ORDER.indexOf(a.grade)-GRADE_ORDER.indexOf(b.grade));
    const skillGroups=ATTRS.map(a=>({a,rows:skills.filter(s=>s.attribute===a.key)})).filter(g=>g.rows.length);
    const skillHtml=skillGroups.length?skillGroups.map(({a,rows})=>{
      const target=attrVal(a.key);
      return `<div class="tcd-skill-group" style="--c:${ATTR_COLOR[a.key]||"#888"}">
        <h5>${esc(a.icon||"")} ${esc(a.label)} <small>alvo ${target}</small></h5>
        ${rows.map(s=>{
          const rule=GRADE_INFO[s.grade]||{dice:1};
          const odds=skillOdds(target,rule);
          return `<div class="tcd-skill">
            <span class="tc-grade g-${esc(s.grade)}">${esc(s.grade)}</span>
            <div class="tcd-skill-main">
              <b>${esc(s.name)} <span class="tcd-odds" title="${esc(odds.label)}">${odds.value}</span></b>
              <small>${rule.dice}d100${rule.worst?" (fica o pior)":""} · sucesso ≤ ${target} · crítico ≤ ${Math.floor(target/4)}</small>
              ${s.note?`<em>${esc(s.note)}</em>`:""}
            </div>
            <button type="button" class="tcd-roll" data-tcd-roll="${esc(s.id)}" title="Rolar ${esc(s.name)}">🎲</button>
          </div>`;
        }).join("")}
      </div>`;
    }).join(""):'<p class="tcd-empty">Nenhuma perícia. Use “Editar cartão” para criar.</p>';

    const abilities=t.exclusiveAbilities||[];
    const isCommand=a=>/^comando\s*[:\-–]/i.test(a.name)||/comando (de )?pok[eé]mon/i.test(a.description||"");
    const abilityCard=(a,cmd)=>{
      const label=ATTRS.find(x=>x.key===a.attribute)?.label||"";
      const cost=costOf(a.name+" "+a.description);
      const name=cmd?String(a.name).replace(/^comando\s*[:\-–]\s*/i,""):a.name;
      return `<article class="tcd-ability${cmd?" is-command":""}" style="--c:${ATTR_COLOR[a.attribute]||"#888"}">
        <header>
          <b>${esc(name)}</b>
          <span class="tcd-tags">${cost?`<em class="tcd-cost">♥ ${esc(cost)}</em>`:""}${label?`<em>${esc(label)}</em>`:""}</span>
        </header>
        <p>${esc(a.description||"Sem descrição.").replace(/\n/g,"<br>")}</p>
      </article>`;
    };
    const cmds=abilities.filter(isCommand),others=abilities.filter(a=>!isCommand(a));
    const total=ATTRS.reduce((sum,a)=>sum+attrVal(a.key),0);
    return `
      <header class="tcd-head">
        <div><small>DOSSIÊ DO TREINADOR</small><b>${esc(t.name||"Treinador")}</b></div>
        <div class="tcd-summary">
          <span><strong>${total}</strong>atributos</span>
          <span><strong>${(t.skills||[]).length}</strong>perícias</span>
          <span><strong>${others.length}</strong>habilidades</span>
          <span><strong>${cmds.length}</strong>comandos</span>
        </div>
      </header>
      <section class="tcd-block"><h4>Atributos</h4><div class="tcd-attrs">${attrCards}</div></section>
      <section class="tcd-block"><h4>Perícias</h4><p class="tcd-help">Teste: role os d100 da nota; cada dado ≤ atributo é um sucesso e ≤ ¼ do atributo é crítico. A porcentagem é a chance de tirar pelo menos 1 sucesso. 🎲 rola o teste.</p><div class="tcd-skills">${skillHtml}</div></section>
      <section class="tcd-block"><h4>Habilidades de Treinador</h4>${others.length?`<div class="tcd-abilities">${others.map(a=>abilityCard(a,false)).join("")}</div>`:'<p class="tcd-empty">Nenhuma habilidade exclusiva.</p>'}</section>
      ${cmds.length?`<section class="tcd-block"><h4>Comandos Exclusivos</h4><div class="tcd-abilities">${cmds.map(a=>abilityCard(a,true)).join("")}</div></section>`:""}`;
  }

  function renderAppearance(appearance){
    Object.entries(CARD_COLORS).forEach(([key,fallback])=>{
      const saved=appearance?.[key];
      const color=typeof saved==="string"&&/^#[0-9a-f]{6}$/i.test(saved)?saved:null;
      if(color)card.style.setProperty(`--tc-${key}`,color);
      else card.style.removeProperty(`--tc-${key}`);
      custom.querySelector(`[name="${key}"]`).value=color||fallback;
    });
    const pattern=CARD_PATTERNS.includes(appearance?.pattern)?appearance.pattern:"listras";
    card.dataset.pattern=pattern;
    custom.querySelector('select[name="pattern"]').value=pattern;
  }

  /* ---------- Ordem da equipe ----------
     Reordena os Pokémon da Equipe dentro de state.pokemon, mantendo os
     da Caixa onde estão; assim todas as telas seguem a nova ordem. */
  const orderBox=wrap.querySelector(".tc-order"),orderList=orderBox.querySelector(".tc-order-list");
  function setTeamOrder(ids){
    const all=state.pokemon;
    const isTeam=p=>(p.storageGroup||"team")==="team";
    const byId=new Map(all.map(p=>[String(p.id),p]));
    const ordered=[...ids.map(id=>byId.get(String(id))).filter(Boolean),...all.filter(p=>isTeam(p)&&!ids.includes(String(p.id)))];
    let k=0;
    state.pokemon=all.map(p=>isTeam(p)?ordered[k++]:p);
    try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}
    try{if(typeof renderAll==="function")renderAll();else render();}catch(e){render();}
    renderOrder();sfx("select");
  }
  function renderOrder(){
    if(orderBox.hidden)return;
    const party=team();
    orderList.innerHTML=party.length?party.map((p,i)=>{const src=img(p);return `<li class="tc-order-item" data-id="${esc(String(p.id))}" draggable="false">
      <span class="tc-order-n">${i+1}</span>
      <span class="tc-order-grip" aria-hidden="true">⠿</span>
      <span class="tc-order-mon">${src?`<img src="${esc(src)}" alt="" draggable="false">`:"◓"}</span>
      <span class="tc-order-name"><b>${esc(p.name)}</b><small>Lv. ${Number(p.level||1)}</small></span>
      <span class="tc-order-btns"><button type="button" data-tco="left" aria-label="Mover ${esc(p.name)} para trás" ${i===0?"disabled":""}>◀</button><button type="button" data-tco="right" aria-label="Mover ${esc(p.name)} para frente" ${i===party.length-1?"disabled":""}>▶</button></span>
    </li>`;}).join(""):`<li class="tc-order-empty">Nenhum Pokémon na Equipe.</li>`;
  }
  orderList.addEventListener("click",e=>{
    const b=e.target.closest("[data-tco]");if(!b)return;
    const ids=team().map(p=>String(p.id)),id=b.closest("[data-id]").dataset.id,i=ids.indexOf(id);
    const j=b.dataset.tco==="left"?i-1:i+1;if(i<0||j<0||j>=ids.length)return;
    [ids[i],ids[j]]=[ids[j],ids[i]];setTeamOrder(ids);
    orderList.querySelector(`[data-id="${CSS.escape(id)}"] [data-tco="${b.dataset.tco}"]`)?.focus();
  });
  // arrastar (mouse e toque)
  let drag=null;
  orderList.addEventListener("pointerdown",e=>{
    const item=e.target.closest(".tc-order-item");
    if(!item||e.target.closest("button"))return;
    e.preventDefault();
    const r=item.getBoundingClientRect();
    drag={item,id:item.dataset.id,startX:e.clientX,startY:e.clientY,moved:false,ghost:null,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width};
    item.setPointerCapture?.(e.pointerId);
  });
  orderList.addEventListener("pointermove",e=>{
    if(!drag)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return;
    if(!drag.moved){
      drag.moved=true;drag.item.classList.add("dragging");
      const g=drag.item.cloneNode(true);g.classList.add("tc-order-ghost");g.style.width=drag.w+"px";document.body.appendChild(g);drag.ghost=g;
    }
    drag.ghost.style.transform=`translate(${e.clientX-drag.dx}px,${e.clientY-drag.dy}px)`;
    const over=document.elementFromPoint(e.clientX,e.clientY)?.closest(".tc-order-item");
    if(over&&over!==drag.item&&orderList.contains(over)){
      const r=over.getBoundingClientRect();
      const after=(e.clientX-r.left)>r.width/2||(e.clientY-r.top)>r.height*.75;
      orderList.insertBefore(drag.item,after?over.nextSibling:over);
    }
  });
  function endDrag(){
    if(!drag)return;
    const d=drag;drag=null;
    d.ghost?.remove();d.item.classList.remove("dragging");
    if(d.moved)setTeamOrder([...orderList.querySelectorAll(".tc-order-item")].map(x=>x.dataset.id));
  }
  orderList.addEventListener("pointerup",endDrag);
  orderList.addEventListener("pointercancel",endDrag);

  function render(){
    if(window.hhDefer?.("pageTrainer",render))return;
    renderOrder();
    const t=typeof ensureTrainerData==="function"?ensureTrainerData():state.trainer||{};
    renderAppearance(t.cardAppearance);
    wrap.querySelector(".tc-front").innerHTML=front(t);
    const backEl=wrap.querySelector(".tc-back");
    if(window.hhCardBack)window.hhCardBack.render(backEl,t);else backEl.innerHTML=back(t);
    wrap.querySelector(".tc-dossier").innerHTML=dossier(t);
  }
  wrap.querySelector(".tc-dossier").addEventListener("click",event=>{
    const b=event.target.closest("[data-tcd-roll]");
    if(!b||typeof testTrainerSkill!=="function")return;
    testTrainerSkill(b.dataset.tcdRoll);
    sfx("select");
  });

  const card=wrap.querySelector("#tcCard");
  const custom=wrap.querySelector(".tc-custom");
  custom.addEventListener("input",event=>{
    const control=event.target;
    const key=control.name;
    if(!Object.hasOwn(CARD_COLORS,key)&&key!=="pattern")return;
    const t=ensureTrainerData();
    t.cardAppearance={...t.cardAppearance,[key]:control.value};
    renderAppearance(t.cardAppearance);
    debouncedSave();
  });
  custom.querySelector("[data-tc-reset]").addEventListener("click",()=>{
    delete ensureTrainerData().cardAppearance;
    renderAppearance();
    debouncedSave();
  });

  function flip(){
    card.classList.toggle("flipped");
    if(card.classList.contains("flipped")){card.style.setProperty("--rx","0deg");card.style.setProperty("--ry","0deg");}
    sfx("page");
  }
  card.addEventListener("click",flip);
  card.addEventListener("keydown",e=>{if(e.target!==card&&!e.target.matches?.("[data-cb-flip]"))return;if(e.key==="Enter"||e.key===" "){e.preventDefault();flip();}});
  card.addEventListener("pointermove",e=>{
    if(reduceMotion()||e.pointerType!=="mouse"||card.classList.contains("flipped"))return;
    const r=card.getBoundingClientRect();
    card.style.setProperty("--rx",`${((e.clientY-r.top)/r.height-.5)*-6}deg`);
    card.style.setProperty("--ry",`${((e.clientX-r.left)/r.width-.5)*8}deg`);
    card.style.setProperty("--shine",`${(e.clientX-r.left)/r.width*100}%`);
  });
  card.addEventListener("pointerleave",()=>{card.style.setProperty("--rx","0deg");card.style.setProperty("--ry","0deg");});

  wrap.querySelector(".tc-toolbar").addEventListener("click",e=>{
    const b=e.target.closest("[data-tc]");
    if(!b)return;
    if(b.dataset.tc==="flip")flip();
    if(b.dataset.tc==="order"){
      const on=orderBox.hidden;orderBox.hidden=!on;b.setAttribute("aria-pressed",String(on));
      b.textContent=on?"✓ PRONTO":"⇅ ORGANIZAR EQUIPE";renderOrder();sfx("page");
    }
    if(b.dataset.tc==="edit"){
      const on=!page.classList.contains("tc-editing");
      page.classList.toggle("tc-editing",on);
      b.setAttribute("aria-pressed",String(on));
      b.textContent=on?"✓ FECHAR EDIÇÃO":"✎ EDITAR CARTÃO";
      if(on)page.querySelector(".trainer-license-card")?.scrollIntoView({behavior:reduceMotion()?"auto":"smooth",block:"start"});
      else render();
    }
  });

  if(typeof window.renderTrainerPage==="function"){
    const original=window.renderTrainerPage;
    window.renderTrainerPage=function(){const r=original.apply(this,arguments);render();return r;};
  }
  let timer=0;
  page.addEventListener("input",event=>{
    if(custom.contains(event.target))return;
    clearTimeout(timer);timer=setTimeout(render,200);
  });
  page.addEventListener("change",event=>{
    if(custom.contains(event.target))return;
    clearTimeout(timer);timer=setTimeout(render,50);
  });
  document.addEventListener("hh:render",render);
  document.addEventListener("hh:pokemonchange",render);
  render();
})();
