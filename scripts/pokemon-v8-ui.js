/* =========================================================================
   Pokémon (página principal) — camada interativa V8
   • Lateral: palco com inclinação e respiração, onda ao ouvir o grito,
     atalhos de HP (−10 −1 +1 +10 Curar) e ícones nos botões.
   • Nature: tabela clicável (atributo que sobe × atributo que desce) e
     ordem de prioridade com fichas que se arrastam/trocam.
   • Vínculo: botão de carinho com corações.
   Tudo continua usando os campos originais (mesmos IDs e eventos).
   ========================================================================= */
(()=>{
  "use strict";
  const $=(s,r=document)=>r.querySelector(s);
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const ico=(n,s=16)=>window.hhIcons?.has?.(n)?window.hhIcons.svg(n,s):"";
  const reduce=()=>matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const cur=()=>{try{return current;}catch(e){return null;}};
  const STATS=["hp","atk","def","spa","spd","spe"];
  const SL={hp:"Vida",atk:"Ataque",def:"Defesa",spa:"Atq. Esp.",spd:"Def. Esp.",spe:"Velocidade"};
  const SS={hp:"HP",atk:"ATQ",def:"DEF",spa:"A.ESP",spd:"D.ESP",spe:"VEL"};
  const SC={hp:"#ff5959",atk:"#f5ac78",def:"#fae078",spa:"#9db7f5",spd:"#a7db8d",spe:"#fa92b2"};
  function poke(id,value){const el=document.getElementById(id);if(!el)return;el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));}

  /* ---------------- lateral ---------------- */
  function sidebar(){
    const scr=$("#sumScreen");if(!scr||scr.dataset.p8)return !!scr;scr.dataset.p8="1";
    const stage=$("#sumStage");
    if(stage){
      stage.insertAdjacentHTML("beforeend",`<span class="p8-shadow" aria-hidden="true"></span><span class="p8-wave" aria-hidden="true"></span><span class="p8-sparks" aria-hidden="true">${"<i></i>".repeat(6)}</span>`);
      stage.addEventListener("pointermove",e=>{if(reduce())return;const r=stage.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        stage.style.setProperty("--tx",(x*10).toFixed(2));stage.style.setProperty("--ty",(y*10).toFixed(2));});
      stage.addEventListener("pointerleave",()=>{stage.style.removeProperty("--tx");stage.style.removeProperty("--ty");});
      stage.addEventListener("click",()=>{stage.classList.remove("p8-cry");void stage.offsetWidth;stage.classList.add("p8-cry");});
    }
    const hp=$(".sum-hpbox",scr);
    if(hp&&!$(".p8-hpq",scr)){
      hp.insertAdjacentHTML("beforeend",`<div class="p8-hpq" role="group" aria-label="Ajustar HP">
        <button type="button" data-p8hp="-10" title="Tirar 10 de HP">−10</button><button type="button" data-p8hp="-1" title="Tirar 1 de HP">−1</button>
        <button type="button" data-p8hp="1" title="Recuperar 1 de HP">+1</button><button type="button" data-p8hp="10" title="Recuperar 10 de HP">+10</button>
        <button type="button" class="heal" data-p8hp="full" title="Curar tudo">${ico("heart",12)} Curar</button></div>`);
      hp.addEventListener("click",e=>{const b=e.target.closest("[data-p8hp]");if(!b)return;const p=cur();if(!p)return;
        const max=Math.max(1,Number(p.maxHp||1)),now=Number(p.currentHp||0),v=b.dataset.p8hp;
        const nv=v==="full"?max:Math.max(0,Math.min(max,now+Number(v)));if(nv===now){sfx("cancel");return;}
        poke("currentHp",nv);sfx(nv>now?"page":"select");
        hp.classList.remove("p8-hit","p8-heal");void hp.offsetWidth;hp.classList.add(nv>now?"p8-heal":"p8-hit");
        float(hp,(nv>now?"+":"")+(nv-now),nv>now?"#3fcf6a":"#ff5959");
        try{window.renderSummaryScreen?.();}catch(err){}});
    }
    const acts=$(".sum-left-actions",scr);
    if(acts){const map={cry:"note",tools:"gear",toggle:"star"};
      acts.querySelectorAll("button").forEach(b=>{const k=b.dataset.sumAct||b.dataset.shiny;if(map[k]&&!b.querySelector(".p8-ai"))b.insertAdjacentHTML("afterbegin",`<span class="p8-ai">${ico(map[k],18)}</span>`);});}
    return true;
  }
  function float(host,txt,color){const s=document.createElement("b");s.className="p8-float";s.textContent=txt;s.style.color=color;host.appendChild(s);setTimeout(()=>s.remove(),900);}

  /* ---------------- Nature: tabela ---------------- */
  function natureChart(){
    const slot=$('.np-slot[data-slot="nature"]');const sel=$("#pokemonNature");if(!slot||!sel||typeof POKEMON_NATURES==="undefined")return;
    let box=$(".p8-nat",slot);
    if(!box){slot.insertAdjacentHTML("afterbegin",`<div class="p8-nat"></div>`);box=$(".p8-nat",slot);
      box.addEventListener("click",e=>{const b=e.target.closest("[data-p8nat]");if(!b)return;const opt=[...sel.options].find(o=>o.value===b.dataset.p8nat||o.textContent.trim().toLowerCase().startsWith(b.dataset.p8nat.toLowerCase()));
        if(!opt)return;if(sel.value!==opt.value){sel.value=opt.value;sel.dispatchEvent(new Event("change",{bubbles:true}));sel.dispatchEvent(new Event("input",{bubbles:true}));sfx("page");}natureChart();});
      box.addEventListener("pointerover",e=>{const c=e.target.closest("[data-r]");box.querySelectorAll(".hl").forEach(x=>x.classList.remove("hl"));if(!c)return;
        box.querySelectorAll(`[data-hr="${c.dataset.r}"],[data-hc="${c.dataset.c}"]`).forEach(x=>x.classList.add("hl"));});
      box.addEventListener("pointerleave",()=>box.querySelectorAll(".hl").forEach(x=>x.classList.remove("hl")));
      sel.addEventListener("change",()=>setTimeout(natureChart,0));}
    const curName=(sel.options[sel.selectedIndex]?.textContent||"").split("·")[0].trim().toLowerCase();
    const curN=POKEMON_NATURES.find(n=>n.name.toLowerCase()===curName)||POKEMON_NATURES.find(n=>sel.value&&n.name.toLowerCase()===String(sel.value).toLowerCase());
    const at=(p,m)=>POKEMON_NATURES.find(n=>n.plus===p&&n.minus===m);
    const neutral=POKEMON_NATURES.filter(n=>!n.plus);
    let g=`<div class="p8-natgrid"><span class="corner"><i class="up">▲</i>sobe <i class="down">▼</i>desce</span>${STATS.map(s=>`<span class="ch" data-hc="${s}" style="--c:${SC[s]}">▼ ${SS[s]}</span>`).join("")}`;
    for(const r of STATS){g+=`<span class="rh" data-hr="${r}" style="--c:${SC[r]}">▲ ${SS[r]}</span>`;
      for(const c of STATS){const n=at(r,c);
        if(r===c){g+=`<span class="cell diag" data-r="${r}" data-c="${c}"></span>`;continue;}
        g+=n?`<button type="button" class="cell ${curN===n?"on":""}" data-r="${r}" data-c="${c}" data-p8nat="${E(n.name)}" title="${E(n.name)}: +${SL[r]} / −${SL[c]}">${E(n.name)}</button>`:`<span class="cell none" data-r="${r}" data-c="${c}"></span>`;}}
    g+=`</div><div class="p8-neutral"><small>Neutras (não mudam nada):</small>${neutral.map(n=>`<button type="button" class="${curN===n?"on":""}" data-p8nat="${E(n.name)}">${E(n.name)}</button>`).join("")}</div>`;
    const card=curN?`<div class="p8-natnow"><small>Nature atual</small><b>${E(curN.name)}</b>${curN.plus?`<span><em class="up" style="--c:${SC[curN.plus]}">▲ ${SL[curN.plus]}</em><em class="down" style="--c:${SC[curN.minus]}">▼ ${SL[curN.minus]}</em></span><p>Sempre que <b>${SL[curN.plus]}</b> recebe pontos, ganha +1 extra; <b>${SL[curN.minus]}</b> perde 1.</p>`:`<span><em>Neutra</em></span><p>Nenhum atributo ganha ou perde pontos extras.</p>`}</div>`:"";
    box.innerHTML=card+g;
  }

  /* ---------------- prioridade automática: fichas ---------------- */
  let pickIdx=-1;
  function priorityChips(){
    const slot=$('.np-slot[data-slot="auto"]'),grid=$("#priorityGrid");if(!slot||!grid)return;
    let box=$(".p8-prio",slot);
    if(!box){grid.insertAdjacentHTML("beforebegin",`<div class="p8-prio" aria-label="Ordem de prioridade"></div>`);box=$(".p8-prio",slot);
      new MutationObserver(()=>priorityChips()).observe(grid,{childList:true});
      box.addEventListener("click",e=>{const b=e.target.closest("[data-pi]");if(!b)return;const i=Number(b.dataset.pi);
        if(e.target.closest("[data-mv]")){swap(i,i+Number(e.target.closest("[data-mv]").dataset.mv));return;}
        if(pickIdx<0){pickIdx=i;sfx("select");priorityChips();return;}if(pickIdx===i){pickIdx=-1;priorityChips();return;}swap(pickIdx,i);});
      let drag=-1;
      box.addEventListener("dragstart",e=>{const b=e.target.closest("[data-pi]");if(!b)return;drag=Number(b.dataset.pi);e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",String(drag));}catch(x){}b.classList.add("drag");});
      box.addEventListener("dragover",e=>{if(drag<0)return;e.preventDefault();box.querySelectorAll(".over").forEach(x=>x.classList.remove("over"));e.target.closest("[data-pi]")?.classList.add("over");});
      box.addEventListener("drop",e=>{e.preventDefault();const b=e.target.closest("[data-pi]");if(b&&drag>=0)swap(drag,Number(b.dataset.pi));drag=-1;});
      box.addEventListener("dragend",()=>{drag=-1;box.querySelectorAll(".drag,.over").forEach(x=>x.classList.remove("drag","over"));});}
    const sels=[...grid.querySelectorAll("select")];if(!sels.length){box.innerHTML="";return;}
    const order=sels.map(s=>s.value);
    box.innerHTML=`<p class="p8-prtip">Arraste uma ficha sobre outra (ou toque em duas) para trocar a ordem. A 1ª recebe os pontos primeiro.</p><ol>${order.map((k,i)=>`<li><button type="button" draggable="true" class="p8-chip ${pickIdx===i?"pick":""}" data-pi="${i}" style="--c:${SC[k]||"#aaa"}">
      <span class="n">${i+1}º</span><b>${SL[k]||k}</b><span class="mv">${i>0?`<i data-mv="-1" title="Subir">◀</i>`:""}${i<order.length-1?`<i data-mv="1" title="Descer">▶</i>`:""}</span></button></li>`).join("")}</ol>`;
  }
  function swap(a,b){pickIdx=-1;const grid=$("#priorityGrid");const ss=grid?[...grid.querySelectorAll("select")]:[];
    if(b<0||b>=ss.length||a===b||!ss[a]){priorityChips();return;}ss[a].value=ss[b].value;ss[a].dispatchEvent(new Event("change",{bubbles:true}));sfx("page");}

  /* ---------------- Vínculo: carinho ---------------- */
  function bond(){
    const strip=$("#generalHappinessStrip");if(!strip||$(".p8-pet",strip))return;
    const head=$(".general-happiness-label",strip);if(!head)return;
    head.insertAdjacentHTML("beforeend",`<button type="button" class="p8-pet" title="Fazer carinho (+1 de felicidade)">${ico("heart",14)} Carinho</button>`);
    $(".p8-pet",strip).addEventListener("click",e=>{const plus=strip.querySelector('[data-hv-step="1"]');if(plus)plus.click();else{const h=$("#happiness");if(h)poke("happiness",Math.min(255,Number(h.value||0)+1));}
      const sym=$(".general-happiness-symbol",strip);sym?.classList.remove("p8-pop");void sym?.offsetWidth;sym?.classList.add("p8-pop");
      for(let i=0;i<5;i++){const h=document.createElement("i");h.className="p8-heart";h.style.setProperty("--x",`${(Math.random()*60-30).toFixed(0)}px`);h.style.animationDelay=`${i*70}ms`;h.textContent="♥";e.currentTarget.appendChild(h);setTimeout(()=>h.remove(),1200);}});
  }

  /* ---------------- Item: sprite oficial quando não há ícone próprio ---------------- */
  function itemIcon(){
    const box=$("#generalHeldItemPixelIcon"),inp=$("#heldItem");if(!box||!inp)return;
    if(!inp.dataset.p8){inp.dataset.p8="1";inp.addEventListener("change",()=>setTimeout(itemIcon,50));inp.addEventListener("input",()=>{clearTimeout(itemIcon.t);itemIcon.t=setTimeout(itemIcon,400);});}
    const name=String(inp.value||"").trim();const own=box.querySelector("img:not(.p8-itemimg),svg");
    let img=box.querySelector(".p8-itemimg");
    if(own||!name){if(img)img.remove();box.classList.toggle("p8-empty",!name&&!own);return;}
    const slug=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’.]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const src=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`;
    if(img&&img.dataset.src===src)return;
    if(!img){img=document.createElement("img");img.className="p8-itemimg";img.alt="";box.appendChild(img);}
    img.dataset.src=src;box.classList.remove("p8-has");img.onload=()=>box.classList.add("p8-has");img.onerror=()=>{box.classList.remove("p8-has");img.remove();};img.src=src;
  }
  function all(){try{itemIcon();}catch(e){}try{sidebar();}catch(e){}try{natureChart();}catch(e){}try{priorityChips();}catch(e){}try{bond();}catch(e){}}
  function boot(){all();
    const name=$("#sumName");if(name)new MutationObserver(()=>{natureChart();}).observe(name,{childList:true,characterData:true,subtree:true});
    document.addEventListener("hh:render",()=>setTimeout(all,0));
    setTimeout(all,800);setTimeout(all,2500);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);
})();
