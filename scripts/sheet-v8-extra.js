/* =========================================================================
   Ficha do Pokémon — V8 (parte 2)
   • TIPOS: tabela das 18 tipagens (defesa e ataque), clicável.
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
  const TYPES=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const PT={Normal:"Normal",Fire:"Fogo",Water:"Água",Electric:"Elétrico",Grass:"Planta",Ice:"Gelo",Fighting:"Lutador",Poison:"Veneno",Ground:"Terra",Flying:"Voador",Psychic:"Psíquico",Bug:"Inseto",Rock:"Pedra",Ghost:"Fantasma",Dragon:"Dragão",Dark:"Sombrio",Steel:"Aço",Fairy:"Fada"};
  const TINT={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const badge=t=>typeof typeIconHtml==="function"?typeIconHtml(t,true):`<span class="tag">${E(t)}</span>`;
  const norm=t=>{try{return normalizeTypeName(t);}catch(e){return t;}};
  const chart=(a,d)=>{try{const v=TYPE_CHART[a]?.[d];return v===undefined?1:v;}catch(e){return 1;}};

  /* ======================= TIPOS ======================= */
  const GROUPS=[["superEffectiveTypes",4,"x4","Super efetivo","Recebe ×4"],["effectiveTypes",2,"x2","Efetivo","Recebe ×2"],["resistTypes",.5,"h","Resiste","Recebe ½"],["hyperResistTypes",.25,"q","Hyper resiste","Recebe ¼"],["immuneTypes",0,"z","Imune","Não recebe dano"]];
  const ui={view:"def",sel:null,filter:null};
  function readDefense(){
    const m={};TYPES.forEach(t=>m[t]=1);const rules={};
    for(const [id,mult,cls] of GROUPS){const box=document.getElementById(id);if(!box)continue;
      box.querySelectorAll(".type-icon-badge").forEach(b=>{const t=norm(b.getAttribute("title")||[...b.classList].find(c=>c.startsWith("type-")&&c!=="type-icon-badge")?.slice(5)||"");const T=TYPES.find(x=>x.toLowerCase()===String(t).toLowerCase());if(T)m[T]=mult;});
      rules[cls]=box.closest(".matchup-group")?.querySelector(".matchup-rule")?.textContent.trim()||"";}
    return {m,rules};
  }
  const clsOf=v=>v>=4?"x4":v>=2?"x2":v===0?"z":v<=.25?"q":v<1?"h":"n";
  const lab=v=>v===0?"0":v===.5?"½":v===.25?"¼":"×"+v;
  function typesHtml(){
    const p=cur();if(!p)return "";
    const own=[norm(p.type1),norm(p.type2)].filter(Boolean);
    const {m,rules}=readDefense();
    const counts={};TYPES.forEach(t=>{const c=clsOf(m[t]);counts[c]=(counts[c]||0)+1;});
    const weak=(counts.x4||0)+(counts.x2||0),res=(counts.h||0)+(counts.q||0),imm=counts.z||0;
    let body="";
    if(ui.view==="def"){
      const legend=[["x4","×4"],["x2","×2"],["n","×1"],["h","½"],["q","¼"],["z","0"]].map(([c,l])=>`<button type="button" class="ty8-leg c-${c} ${ui.filter===c?"on":""}" data-ty8f="${c}"><i>${l}</i>${counts[c]||0}</button>`).join("");
      const tiles=TYPES.map(t=>{const v=m[t],c=clsOf(v);return `<button type="button" class="ty8-tile c-${c} ${ui.sel===t?"sel":""} ${ui.filter&&ui.filter!==c?"dim":""}" data-ty8t="${t}" style="--tc:${TINT[t]}" title="Golpes ${PT[t]} → ${lab(v)}">
        <span class="ty8-ico">${badge(t)}</span><b>${lab(v)}</b></button>`;}).join("");
      const s=ui.sel&&m[ui.sel]!==undefined?ui.sel:null;
      const sv=s?m[s]:null,sc=s?clsOf(sv):"";
      const why=s?own.map(d=>{const f=chart(s,d);return `<span class="ty8-why">${badge(d)}<em>${lab(f)}</em></span>`;}).join(`<i class="ty8-x">×</i>`):"";
      const ruleKey={x4:"x4",x2:"x2",h:"h",q:"q",z:"z"}[sc];
      const detail=s?`<div class="ty8-detail c-${sc}" style="--tc:${TINT[s]}"><div class="ty8-dh">${badge(s)}<span class="ty8-dt">Golpes do tipo <b>${PT[s]}</b> contra ${E(p.name||"este Pokémon")}</span><strong>${lab(sv)}</strong></div>
        <div class="ty8-calc">${why}<i class="ty8-x">=</i><span class="ty8-res">${lab(sv)}</span></div>
        <p>${E(ruleKey?rules[ruleKey]||"":"Dano normal: sem bônus nem redução por tipo.")}</p></div>`
        :`<p class="ty8-hint">Toque num tipo para ver a conta e o efeito no dano.</p>`;
      body=`<div class="ty8-legend">${legend}</div><div class="ty8-grid">${tiles}</div>${detail}`;
    }else{
      const moves=(p.moves||[]).filter(x=>x.active).map(x=>norm(x.type)).filter(Boolean);
      const atk=[...new Set([...own,...moves])];
      const best=t=>Math.max(...atk.map(a=>chart(a,t)),0);
      const tiles=TYPES.map(t=>{const v=atk.length?best(t):1,c=v>=2?"x2":v===0?"z":v<1?"h":"n";const who=atk.filter(a=>chart(a,t)===v);
        return `<div class="ty8-tile c-${c}" style="--tc:${TINT[t]}" title="Melhor golpe contra ${PT[t]}: ${lab(v)}"><span class="ty8-ico">${badge(t)}</span><b>${lab(v)}</b><small>${who.slice(0,3).map(a=>`<i style="--tc:${TINT[a]}"></i>`).join("")}</small></div>`;}).join("");
      const rows=own.map(a=>{const se=TYPES.filter(t=>chart(a,t)>=2),nv=TYPES.filter(t=>chart(a,t)<1);
        return `<div class="ty8-off" style="--tc:${TINT[a]}"><div class="ty8-offh">${badge(a)}<span>STAB</span></div>
          <div><small>Super efetivo contra</small><div class="ty8-chips">${se.map(badge).join("")||"<em>nenhum</em>"}</div></div>
          <div><small>Pouco efetivo / sem efeito</small><div class="ty8-chips dim">${nv.map(badge).join("")||"<em>nenhum</em>"}</div></div></div>`;}).join("");
      const cover=TYPES.filter(t=>best(t)>=2).length;
      body=`<p class="ty8-hint">Contra cada tipo, o melhor multiplicador entre os tipos do Pokémon e os golpes equipados. <b>${cover}/18</b> tipos levam dano super efetivo.</p><div class="ty8-grid">${tiles}</div>${rows}`;
    }
    return `<div class="ty8">
      <header class="ty8-head"><div class="ty8-own">${own.map(badge).join("")}</div>
        <div class="ty8-sum"><span class="w"><b>${weak}</b> fraquezas</span><span class="r"><b>${res}</b> resistências</span><span class="i"><b>${imm}</b> imunidades</span></div>
        <div class="ty8-tabs"><button type="button" class="${ui.view==="def"?"on":""}" data-ty8v="def">🛡 Defesa</button><button type="button" class="${ui.view==="atk"?"on":""}" data-ty8v="atk">⚔ Ataque</button></div></header>
      ${body}</div>`;
  }
  function renderTypes(){
    const slot=$('[data-slot="types"]');if(!slot)return;
    let box=$(".ty8-host",slot);
    if(!box){slot.insertAdjacentHTML("afterbegin",`<div class="ty8-host"></div>`);box=$(".ty8-host",slot);
      box.addEventListener("click",e=>{const v=e.target.closest("[data-ty8v]"),t=e.target.closest("[data-ty8t]"),f=e.target.closest("[data-ty8f]");
        if(v){ui.view=v.dataset.ty8v;sfx("select");}else if(t){ui.sel=ui.sel===t.dataset.ty8t?null:t.dataset.ty8t;sfx("select");}else if(f){ui.filter=ui.filter===f.dataset.ty8f?null:f.dataset.ty8f;sfx("select");}else return;
        box.innerHTML=typesHtml();});
      const groups=$(".matchup-groups");if(groups)new MutationObserver(()=>{clearTimeout(renderTypes.t);renderTypes.t=setTimeout(()=>{box.innerHTML=typesHtml();},60);}).observe(groups,{childList:true,subtree:true});}
    box.innerHTML=typesHtml();
  }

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

  function all(){try{renderTypes();}catch(e){console.warn(e);}try{statRows();}catch(e){}try{movePreview();}catch(e){}}
  /* cabeçalho inteiro dos painéis recolhíveis abre/fecha (não só o botão) */
  document.addEventListener("click",e=>{const h=e.target.closest("#page1 .general-stack-panel>.panel-head");if(!h||e.target.closest("button,input,select,textarea,a,label"))return;
    const b=h.querySelector(":scope>.general-stack-toggle");if(b){b.click();sfx("select");}});
  function boot(){all();
    document.addEventListener("hh:render",()=>setTimeout(()=>{try{const b=$(".ty8-host");if(b)b.innerHTML=typesHtml();}catch(e){}try{statRows();}catch(e){}},0));
    document.addEventListener("hh:pokemonchange",()=>setTimeout(()=>{ui.sel=null;all();},50));
    const name=$("#sumName");if(name)new MutationObserver(()=>setTimeout(all,50)).observe(name,{childList:true,characterData:true,subtree:true});
    setTimeout(all,1000);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);
})();
