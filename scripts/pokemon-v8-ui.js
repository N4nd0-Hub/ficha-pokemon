/* =========================================================================
   Pokémon (página principal) — camada interativa V8
   • Lateral: palco com inclinação e respiração, onda ao ouvir o grito,
     atalhos de HP (−10 −1 +1 +10 Curar) e ícones nos botões.
   • Nature: a roda fica em natures-v8.js; o crescimento, em crescimento-v8.js.
   • Item, vínculo e diário ficam em companheiro-v8.js.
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

  /* ---------------- Nature: a roda fica em natures-v8.js ---------------- */
  const natureChart=()=>window.hhNatures?.pinta();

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
  function all(){try{itemIcon();}catch(e){}try{sidebar();}catch(e){}try{natureChart();}catch(e){}}
  function boot(){all();
    const name=$("#sumName");if(name)new MutationObserver(()=>{natureChart();}).observe(name,{childList:true,characterData:true,subtree:true});
    document.addEventListener("hh:render",()=>setTimeout(all,0));
    setTimeout(all,800);setTimeout(all,2500);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);
})();
