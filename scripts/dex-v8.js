/* =========================================================================
   Enciclopédia Pokédex — V8
   Mesmo aparelho, visor novo: tela de identificação na cor do tipo,
   barras de poder/precisão, texto que "digita" como na Pokédex, botões de
   copiar e de registro aleatório, índice colorido por tipo.
   Mantém o estado e as ações originais (data-ency-action).
   ========================================================================= */
(()=>{
  "use strict";
  if(typeof renderEncyclopediaDetail!=="function"||typeof encyclopediaState==="undefined")return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const reduce=()=>matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const TINT={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const norm=t=>{try{return normalizeTypeName(t)||t;}catch(e){return t;}};
  const badge=t=>{try{return typeIconHtml(t,true);}catch(e){return `<span class="tag">${E(t)}</span>`;}};
  const catOf=c=>{c=String(c||"").toLowerCase();return c.startsWith("phys")||c.startsWith("fís")?["physical","✸","Físico"]:c.startsWith("spec")||c.startsWith("esp")?["special","◎","Especial"]:["status","◐","Status"];};
  const fixPt=t=>{try{return window.hhFixEffectPt?.(t)||t;}catch(e){return t;}};

  function position(key){try{const list=encyclopediaFilteredEntries();const i=list.findIndex(x=>x.encyKey===key);return {n:i+1,total:list.length};}catch(e){return {n:0,total:0};}}
  const num=(n)=>String(n||0).padStart(3,"0");

  function abilityHtml(a){
    if(!a)return `<div class="dx8-empty"><span class="dx8-blink">▶</span> Selecione uma Ability no índice.</div>`;
    const pos=position(a.name);const label=(()=>{try{return encyclopediaAbilityMetaLabel(a);}catch(e){return "";}})();
    const nando=(()=>{try{return encyclopediaAbilityIsNando(a);}catch(e){return false;}})();
    return `<div class="dx8 ab">
      <section class="dx8-id" style="--tc:#4fb0e8">
        <div class="dx8-top"><span class="dx8-kind">ABILITY</span><span class="dx8-no">Nº ${num(pos.n)}<i>/${num(pos.total)}</i></span></div>
        <div class="dx8-emblem"><span>✦</span></div>
        <h2 class="dx8-name">${E(a.name)}</h2>
        <div class="dx8-tags">${label?`<span>${E(label)}</span>`:""}<span class="${nando?"gold":""}">${nando?"Criação autoral":"Versão do sistema"}</span></div>
      </section>
      <section class="dx8-data">
        <div class="dx8-box"><h4>EFEITO DA ABILITY</h4><p class="dx8-text" data-dx8-type>${E(fixPt(a.description)||"Sem descrição registrada.")}</p></div>
        ${a.distribution?`<div class="dx8-box small"><h4>DISTRIBUIÇÃO</h4><p>${E(a.distribution)}</p></div>`:""}
        <div class="dx8-actions">
          <button class="encyclopedia-action primary dx8-btn go" type="button" data-ency-action="equip-ability">★ Usar como Ability ativa</button>
          <button class="encyclopedia-action dx8-btn" type="button" data-ency-action="remember-ability">＋ Adicionar à memória</button>
          <button class="dx8-btn ghost" type="button" data-dx8="copy" title="Copiar nome e efeito">⧉ Copiar</button>
        </div>
      </section></div>`;
  }
  function moveHtml(move,key){
    if(!move)return `<div class="dx8-empty"><span class="dx8-blink">▶</span> Selecione um Move no índice.</div>`;
    const d=encyclopediaState.moveDetails.get(key)||move;
    const loading=move.encySource==="official"&&!encyclopediaState.moveDetails.has(key);
    const t=norm(d.type)||"Normal",c=catOf(d.category),pos=position(key);
    const pw=Number(d.power)||0,acc=Number(d.accuracy)||0;
    const pwL=(()=>{try{return encyclopediaMovePower(d);}catch(e){return pw||"—";}})(),acL=(()=>{try{return encyclopediaMoveAccuracy(d);}catch(e){return acc?acc+"%":"—";}})();
    const tags=(d.tags||[]).map(x=>`<span>${E(x)}</span>`).join("");
    const learn=(d.learnableBy||[]).length||d.learnRule?`<div class="dx8-box small"><h4>QUEM APRENDE</h4><p>${E((d.learnableBy||[]).join(", ")||"")}${d.learnRule?`${(d.learnableBy||[]).length?"<br>":""}${E(d.learnRule)}`:""}</p></div>`:"";
    return `<div class="dx8 mv">
      <section class="dx8-id" style="--tc:${TINT[t]||"#8a90a0"}">
        <div class="dx8-top"><span class="dx8-kind">MOVE · ${d.encySource==="official"?"OFICIAL":"SISTEMA H&H"}</span><span class="dx8-no">Nº ${num(pos.n)}<i>/${num(pos.total)}</i></span></div>
        <div class="dx8-emblem"><i class="dx8-cat ${c[0]}" title="${c[2]}">${c[1]}</i></div>
        <h2 class="dx8-name">${E(d.name)}</h2>
        <div class="dx8-tags"><span class="ty">${badge(t)}</span><span class="cat ${c[0]}">${c[2]}</span></div>
      </section>
      <section class="dx8-data">
        <div class="dx8-gauges">
          <div><small>PODER</small><span class="dx8-gb"><i style="width:${Math.min(100,pw/150*100)}%"></i></span><b>${E(pwL)}</b></div>
          <div><small>PRECISÃO</small><span class="dx8-gb acc"><i style="width:${acc?Math.min(100,acc):100}%"></i></span><b>${E(acL)}</b></div>
        </div>
        <div class="dx8-box"><h4>DESCRIÇÃO E EFEITO</h4>${loading?`<p class="dx8-text dx8-loading">Consultando o registro oficial<span class="dx8-dots"><i>.</i><i>.</i><i>.</i></span></p>`:`<p class="dx8-text" data-dx8-type>${E(fixPt(d.description)||"Este Move não tem descrição no arquivo atual.")}</p>`}</div>
        ${tags?`<div class="dx8-chips">${tags}</div>`:""}
        ${learn}
        <div class="dx8-actions">
          <button class="encyclopedia-action primary dx8-btn go" type="button" data-ency-action="remember-move" ${loading?"disabled":""}>＋ Adicionar à Memória de Moves</button>
          <button class="dx8-btn ghost" type="button" data-dx8="copy" title="Copiar nome e efeito">⧉ Copiar</button>
        </div>
      </section></div>`;
  }
  let lastKey="";
  function typewrite(reader){
    const p=reader.querySelector("[data-dx8-type]");if(!p||reduce())return;
    const full=p.textContent;if(full.length>900)return;
    p.style.minHeight=p.offsetHeight+"px";p.textContent="";p.classList.add("typing");
    let i=0;const step=Math.max(2,Math.ceil(full.length/45));
    const tick=()=>{if(!p.isConnected)return;i=Math.min(full.length,i+step);p.textContent=full.slice(0,i);if(i<full.length)requestAnimationFrame(tick);else{p.classList.remove("typing");p.style.minHeight="";}};
    requestAnimationFrame(tick);
  }
  const origDetail=window.renderEncyclopediaDetail;
  window.renderEncyclopediaDetail=function(){
    if(encyclopediaState.mode==="rules"){lastKey="";return origDetail.apply(this,arguments);}
    const reader=document.getElementById("encyclopediaReader");if(!reader)return;
    let key,html;
    if(encyclopediaState.mode==="abilities"){key="a:"+encyclopediaState.selectedAbility;const a=COMPENDIUM_ABILITIES.find(x=>x.name===encyclopediaState.selectedAbility);html=abilityHtml(a);}
    else{key="m:"+encyclopediaState.selectedMove+(encyclopediaState.moveDetails.has(encyclopediaState.selectedMove)?"+":"");const m=encyclopediaMoveEntries().find(x=>x.encyKey===encyclopediaState.selectedMove);html=moveHtml(m,encyclopediaState.selectedMove);}
    reader.innerHTML=html;
    if(key!==lastKey){lastKey=key;const box=reader.querySelector(".dx8");box?.classList.add("in");typewrite(reader);}
  };

  /* índice: cor do tipo e ícone de categoria em cada linha */
  const origList=window.renderEncyclopediaList;
  if(typeof origList==="function")window.renderEncyclopediaList=function(){
    const r=origList.apply(this,arguments);
    try{const list=document.getElementById("encyclopediaList");if(!list)return r;
      if(encyclopediaState.mode==="moves"){const map=new Map(encyclopediaMoveEntries().map(x=>[x.encyKey,x]));
        list.querySelectorAll(".encyclopedia-entry").forEach(b=>{const m=map.get(b.dataset.encyKey);if(!m)return;const t=norm(m.type);b.style.setProperty("--tc",TINT[t]||"#5a6378");
          const code=b.querySelector(".encyclopedia-entry-code");if(code&&t){code.textContent=catOf(m.category)[1];code.title=t;code.classList.add("dx8-code");}});}
      else if(encyclopediaState.mode==="abilities")list.querySelectorAll(".encyclopedia-entry").forEach(b=>b.style.setProperty("--tc","#4fb0e8"));
      else list.querySelectorAll(".encyclopedia-entry").forEach(b=>b.style.setProperty("--tc","#e8a03a"));
      const head=document.querySelector(".encyclopedia-index-head");
      if(head&&!head.querySelector("[data-dx8='random']"))head.insertAdjacentHTML("beforeend",`<button type="button" class="dx8-rand" data-dx8="random" title="Abrir um registro aleatório">🎲</button>`);
    }catch(e){}
    return r;
  };

  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-dx8]");if(!b||!b.closest("#page4"))return;
    if(b.dataset.dx8==="random"){const all=[...document.querySelectorAll("#encyclopediaList .encyclopedia-entry")];if(!all.length)return;const pick=all[Math.floor(Math.random()*all.length)];pick.scrollIntoView({block:"nearest",behavior:reduce()?"auto":"smooth"});pick.click();sfx("page");return;}
    if(b.dataset.dx8==="copy"){const r=document.getElementById("encyclopediaReader");const name=r?.querySelector(".dx8-name")?.textContent||"",txt=r?.querySelector(".dx8-text")?.textContent||"";
      const done=()=>{b.textContent="✔ Copiado";setTimeout(()=>{b.textContent="⧉ Copiar";},1400);sfx("select");};
      try{navigator.clipboard.writeText(`${name}\n${txt}`).then(done,done);}catch(err){done();}}
  });
  try{renderEncyclopediaList();renderEncyclopediaDetail();}catch(e){}
})();
