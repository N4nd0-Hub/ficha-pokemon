/* =========================================================================
   Ficha do Pokémon — V8 (parte 2)
   • TIPOS fica em scripts/types-v8.js.
   • STATUS: cada atributo ganha barra, faixa de qualidade e botões −/+.
   • Adicionar Move: prévia ao vivo do golpe enquanto se preenche.
   Tudo lê e escreve nos campos originais (mesmos IDs e eventos).
   ========================================================================= */
(()=>{
  "use strict";
  const $=(s,r=document)=>r.querySelector(s);
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const cur=()=>{try{return current;}catch(e){return null;}};
  const TINT={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const badge=t=>typeof typeIconHtml==="function"?typeIconHtml(t,true):`<span class="tag">${E(t)}</span>`;
  const norm=t=>{try{return normalizeTypeName(t);}catch(e){return t;}};

  /* ======================= STATUS ======================= */
  const QOF=v=>v<=49?0:v<=75?1:v<=100?2:v<=125?3:v<=150?4:v<=175?5:v<=200?6:v<=225?7:8;
  const SCOL={hp:"#4cd06a",atk:"#f5853a",def:"#4f8de8",spa:"#a070e0",spd:"#4cc0d8",spe:"#f5c83a"};
  function statRows(){
    const ed=$("#statEditor");if(!ed)return;
    ed.querySelectorAll(".stat-row").forEach(row=>{
      const inp=row.querySelector("input");if(!inp)return;const k=row.dataset.stat;
      if(!row.querySelector(".st8-bar")){row.style.setProperty("--sc",SCOL[k]||"#8aa0c0");
        row.insertAdjacentHTML("beforeend",`<span class="st8-bar"><i></i></span><em class="st8-q"></em><span class="st8-step"><button type="button" data-st8="-5" title="−5">−</button><button type="button" data-st8="5" title="+5">+</button></span>`);
        row.addEventListener("click",e=>{const b=e.target.closest("[data-st8]");if(!b)return;const v=Math.max(1,Math.min(999,Number(inp.value||0)+Number(b.dataset.st8)));inp.value=v;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));upd(row,inp);sfx("select");});
        inp.addEventListener("input",()=>upd(row,inp));}
      upd(row,inp);});
  }
  function upd(row,inp){const v=Number(inp.value||0);row.querySelector(".st8-bar i").style.width=Math.max(2,Math.min(100,v/255*100))+"%";const q=row.querySelector(".st8-q");q.textContent="Q"+QOF(v);q.dataset.q=QOF(v);}

  /* ======================= ADICIONAR MOVE ======================= */
  function movePreview(){
    const form=$(".move-form");if(!form||$("#mv8Preview"))return;
    const panel=form.closest(".panel");panel?.classList.add("am8-panel");
    form.insertAdjacentHTML("beforebegin",`<div class="am8-prev" id="mv8Preview" aria-live="polite"></div>`);
    const ids=["moveName","moveType","moveCategory","movePower","moveAccuracy","moveEffectChance","movePriority","moveDescription","moveMechanic"];
    const draw=()=>{const g=id=>document.getElementById(id)?.value||"";const t=norm(g("moveType"))||"Normal",cat=String(g("moveCategory")).toLowerCase();
      const c=cat.startsWith("phys")?["physical","✸","Físico"]:cat.startsWith("spec")?["special","◎","Especial"]:["status","◐","Status"];
      const pw=Number(g("movePower"))||0,ac=Number(g("moveAccuracy"))||0,pr=Number(g("movePriority"))||0,ch=Number(g("moveEffectChance"))||0;
      $("#mv8Preview").innerHTML=`<div class="am8-card" style="--tc:${TINT[t]||"#888"}"><small class="am8-tag">PRÉVIA</small>
        <div class="am8-top">${badge(t)}<b>${E(g("moveName")||"Novo golpe")}</b><i class="am8-cat ${c[0]}" title="${c[2]}">${c[1]}</i></div>
        <div class="am8-stats"><span><small>Poder</small><b>${pw||"—"}</b></span><span><small>Precisão</small><b>${ac?ac+"%":"—"}</b></span><span><small>Prioridade</small><b>${pr>0?"+"+pr:pr}</b></span>${ch?`<span><small>Efeito</small><b>${ch}%</b></span>`:""}</div>
        <p>${E(g("moveDescription")||"A descrição aparece aqui enquanto você escreve.")}</p></div>`;};
    ids.forEach(id=>{const el=document.getElementById(id);el?.addEventListener("input",draw);el?.addEventListener("change",draw);});
    document.getElementById("moveApiLookupBtn")?.addEventListener("click",()=>setTimeout(draw,1200));
    draw();
  }

  function all(){try{statRows();}catch(e){}try{movePreview();}catch(e){}}
  /* cabeçalho inteiro dos painéis recolhíveis abre/fecha (não só o botão) */
  document.addEventListener("click",e=>{const h=e.target.closest("#page1 .general-stack-panel>.panel-head");if(!h||e.target.closest("button,input,select,textarea,a,label"))return;
    const b=h.querySelector(":scope>.general-stack-toggle");if(b){b.click();sfx("select");}});
  function boot(){all();
    document.addEventListener("hh:render",()=>setTimeout(()=>{try{statRows();}catch(e){}},0));
    document.addEventListener("hh:pokemonchange",()=>setTimeout(()=>{all();},50));
    const name=$("#sumName");if(name)new MutationObserver(()=>setTimeout(all,50)).observe(name,{childList:true,characterData:true,subtree:true});
    setTimeout(all,1000);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);
})();
