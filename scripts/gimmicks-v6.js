/* ============================================================
   V6 — Gimmicks (Tera, Z-Move, Mega)
   • Os três botões viram um "painel de poderes" com orbes, nome,
     luz de estado (pronto / ativo / usado) e brilho quando ativos.
   • Os menus ganham fundo animado próprio, grade de cristais de
     tipo no lugar do <select> e ativação de "segurar para carregar".
   • Ao ativar, a arena toca uma cena: prismas e crista (Tera, em tera-fx-v8.js), raios
     dourados com o Z (Z-Move) ou a esfera de energia (Mega). Depois
     o Pokémon fica com uma aura enquanto o poder estiver ativo.
   As regras continuam nas funções originais da ficha.
   ============================================================ */
(function(){
  "use strict";
  const screen=document.querySelector(".combat-screen");
  const dock=document.querySelector(".combat-gimmicks");
  if(!screen||!dock||dock.dataset.gx||typeof state==="undefined")return;
  dock.dataset.gx="1";

  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const reduce=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const sfx=n=>window.hhClassicSfx?.[n]?.();
  const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,60):ms));
  const TYPES=typeof POKEMON_TYPES!=="undefined"?POKEMON_TYPES:["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const color=t=>{try{return moveTypePalette(t).main;}catch(e){return "#9aa0a8";}};
  const g=()=>{try{ensureGimmicks();}catch(e){}return current?.gimmicks||{};};
  const norm1=t=>{try{return t?normalizeTypeName(t):"";}catch(e){return t||"";}};
  const say=t=>{const el=document.getElementById("btText");if(el)el.textContent=t;};

  /* ---------- Painel de poderes ---------- */
  const INFO={
    tera:{id:"teraGimmickBtn",name:"TERA",hint:"Terastalizar",color:"#5fd8ea",px:"gm_tera"},
    z:{id:"zGimmickBtn",name:"Z-MOVE",hint:"Poder Z",color:"#f2c230",px:"gm_z"},
    mega:{id:"megaGimmickBtn",name:"MEGA",hint:"Mega Evolução",color:"#c38cff",px:"gm_mega"}
  };
  dock.classList.add("gx-dock");
  dock.insertAdjacentHTML("afterbegin",`<div class="gx-dock-head"><i></i>PODERES</div>`);
  // V8: símbolos em pixel art no lugar das imagens antigas
  const PXI=(n,sz)=>window.hhIcons&&window.hhIcons.has(n)?window.hhIcons.svg(n,sz,"gx-px"):"";
  Object.entries(INFO).forEach(([k,info])=>{
    const b=document.getElementById(info.id);if(!b)return;
    b.classList.add("gx-orb",`gx-${k}`);
    const art=PXI(info.px,32);if(art){const im=b.querySelector("img");if(im)im.outerHTML=`<span class="gx-tile">${art}</span>`;}
    b.style.setProperty("--gx",info.color);
    b.insertAdjacentHTML("afterbegin",`<span class="gx-ring" aria-hidden="true"></span>`);
    b.insertAdjacentHTML("beforeend",`<span class="gx-label"><b>${info.name}</b><small class="gx-state">PRONTO</small></span><span class="gx-led" aria-hidden="true"></span>`);
  });

  function syncDock(){
    const G=g();
    const st={
      tera:G.tera?.active?["on",`${G.tera.type||"ATIVO"}`]:["ready",String(norm1(G.tera?.fixed)||"PRONTO").toUpperCase()],
      z:G.zMove?.prepared?(G.zMove.used?["used","USADO"]:["on",`Z ${G.zMove.type||""}`]):["ready","PRONTO"],
      mega:G.mega?.active?["on","ATIVA"]:["ready","PRONTO"]
    };
    Object.entries(INFO).forEach(([k,info])=>{
      const b=document.getElementById(info.id);if(!b)return;
      const [s,label]=st[k];
      b.dataset.gxState=s;
      const lab=b.querySelector(".gx-state");if(lab)lab.textContent=label.toUpperCase();
      if(k==="tera")b.style.setProperty("--gx",G.tera?.active?color(G.tera.type):info.color);
      b.setAttribute("aria-label",`${info.hint}: ${label}`);
    });
    // aura persistente na arena
    screen.classList.toggle("gx-tera-on",!!G.tera?.active);
    screen.classList.toggle("gx-z-on",!!(G.zMove?.prepared&&!G.zMove?.used));
    screen.classList.toggle("gx-mega-on",!!G.mega?.active);
    if(G.tera?.active)screen.style.setProperty("--gx-tera",color(G.tera.type));
    if(G.zMove?.prepared)screen.style.setProperty("--gx-z",color(G.zMove.type));
  }

  /* ---------- Menus ---------- */
  const MODALS={
    tera:{el:document.getElementById("teraGimmickModal"),select:"teraTypeSelect",title:"Escolha o Tera Type",icon:"assets/gimmicks/tera.webp",px:"gm_tera"},
    z:{el:document.getElementById("zGimmickModal"),select:"zMoveTypeSelect",title:"Escolha a Z-Stone",icon:"assets/gimmicks/z-move.webp",px:"gm_z"},
    mega:{el:document.getElementById("megaGimmickModal"),icon:"assets/gimmicks/mega.webp",px:"gm_mega"}
  };
  Object.entries(MODALS).forEach(([k,m])=>{
    const modal=m.el?.querySelector(".gimmick-modal");if(!modal)return;
    modal.classList.add("gx-modal",`gx-modal-${k}`);
    modal.insertAdjacentHTML("afterbegin",`<div class="gx-bg" aria-hidden="true"><i></i><i></i><i></i></div>`);
    const sym=modal.querySelector(".gimmick-modern-hero-symbol");
    const art=(sz)=>PXI(m.px,sz)||`<img src="${m.icon}" alt="">`;
    if(sym)sym.innerHTML=`<span class="gx-orbit"></span>${art(56)}`;
    const orb=modal.querySelector(".gimmick-modern-orb");
    if(orb)orb.innerHTML=art(32);
    if(m.select){
      const field=modal.querySelector(".gimmick-modern-field");
      field?.classList.add("gx-hidden-field");
      field?.insertAdjacentHTML("afterend",`<div class="gx-gems-wrap"><div class="gx-gems-head"><span class="gimmick-modern-step">01</span><b>${m.title}</b><small class="gx-picked"></small></div><div class="gx-gems" data-gx-select="${m.select}" role="radiogroup" aria-label="${m.title}">${TYPES.map(t=>`<button type="button" class="gx-gem" role="radio" data-type="${esc(t)}" style="--t:${color(t)};${gemPos(t)}"><i></i><span>${esc(t)}</span></button>`).join("")}</div></div>`);
    }
  });
  /* Tera fixo: o tipo que este Pokémon leva para as partidas (tera.fixed). A Arena usa ele
     mesmo que outro cristal tenha sido só tocado aqui. */
  MODALS.tera.el?.querySelector(".gx-gems-wrap")?.insertAdjacentHTML("afterend",`<div class="gx-fix" aria-live="polite"></div>`);
  function syncFix(){
    const box=document.querySelector(".gx-fix"),sel=document.getElementById("teraTypeSelect");if(!box||!sel||!current)return;
    const f=norm1(g().tera?.fixed),pick=sel.value,same=f&&f===pick,crest=t=>window.hhTera?.crestIcon(t)||"";
    box.classList.toggle("has",!!f);box.style.setProperty("--f",f?color(f):"#8a93a8");
    box.innerHTML=`<span class="gx-fix-slot">${f?crest(f):"<i>?</i>"}</span>
      <span class="gx-fix-txt"><small>Tera fixo para as partidas</small><b>${f?esc(f):"Nenhum tipo fixado"}</b><span>${f?`Ao Terastalizar na Arena, ${esc(current.name||"este Pokémon")} vira ${esc(f)}.`:"Toque num cristal acima e fixe. A Arena vai usar esse tipo."}</span></span>
      <span class="gx-fix-acts">${same?"":`<button type="button" data-gx-fix="${esc(pick)}">${f?"Trocar para":"Fixar"} ${esc(pick)}</button>`}${f?`<button type="button" class="off" data-gx-fix="">Soltar</button>`:""}</span>`;
    document.querySelectorAll("#teraGimmickModal .gx-gem").forEach(b=>{const on=b.dataset.type===f;b.classList.toggle("fixed",on);if(on)b.title="Tera fixo para as partidas";else b.removeAttribute("title");});
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-gx-fix]");if(!b)return;const T=g().tera;if(!T)return;
    const t=norm1(b.dataset.gxFix);if(t){T.fixed=t;T.choice=t;}else delete T.fixed;
    try{debouncedSave();}catch(err){}
    syncFix();try{syncDock();window.hhTypes?.refresh?.();}catch(err){}
    sfx(t?"coin":"cancel");try{showToast(t?`${current.name}: Tera ${t} fixado para as partidas.`:`${current.name} ficou sem Tera fixo.`);}catch(err){}
    const s=document.querySelector(".gx-fix-slot"),from=t&&document.querySelector(`#teraGimmickModal .gx-gem[data-type="${t}"] i`);
    document.querySelector(".gx-fix-acts button")?.focus({preventScroll:true});
    if(s&&from&&!reduce()){const a=from.getBoundingClientRect(),z=s.getBoundingClientRect();
      s.firstElementChild?.animate([{transform:`translate(${a.left+a.width/2-z.left-z.width/2}px,${a.top+a.height/2-z.top-z.height/2}px) scale(.8)`},{transform:"translate(0,-14px) scale(1.3)",offset:.75},{transform:"none"}],{duration:520,easing:"cubic-bezier(.4,0,.3,1)"});}
  });
  /* cristais Tera em pixel art: folha 6×3 de 24 px, na ordem dos tipos */
  function gemPos(t){const i=["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"].indexOf(String(t||"").toLowerCase());return i<0?"":`--gx:${i%6};--gy:${Math.floor(i/6)}`;}
  function syncGems(){
    document.querySelectorAll(".gx-gems").forEach(grid=>{
      const sel=document.getElementById(grid.dataset.gxSelect);if(!sel)return;
      grid.querySelectorAll(".gx-gem").forEach(b=>{const on=b.dataset.type===sel.value;b.classList.toggle("on",on);b.setAttribute("aria-checked",on);});
      const head=grid.parentElement.querySelector(".gx-picked");if(head)head.innerHTML=(sel.id==="teraTypeSelect"&&window.hhTera?window.hhTera.crestIcon(sel.value):`<i style="--t:${color(sel.value)};${gemPos(sel.value)}"></i>`)+esc(sel.value);
      grid.closest(".gx-modal")?.style.setProperty("--gx-pick",color(sel.value));
    });
    syncFix();
  }
  document.addEventListener("click",e=>{
    const gem=e.target.closest(".gx-gem");if(!gem)return;
    const sel=document.getElementById(gem.closest(".gx-gems").dataset.gxSelect);if(!sel)return;
    sel.value=gem.dataset.type;sel.dispatchEvent(new Event("change",{bubbles:true}));
    // guarda o Tera Type escolhido mesmo sem ligar: é ele que a Arena oferece
    if(sel.id==="teraTypeSelect"){const T=g().tera;if(T){T.choice=sel.value;try{debouncedSave();}catch(err){}}}
    syncGems();sfx("select");
    if(!reduce())gem.animate([{transform:"scale(1)"},{transform:"scale(1.18) rotate(-6deg)"},{transform:"scale(1)"}],{duration:280});
  });

  /* ---------- Segurar para ativar ---------- */
  const HOLD=650;
  function holdButton(id,action,label){
    const b=document.getElementById(id);if(!b)return;
    b.onclick=null;b.classList.add("gx-hold");
    b.insertAdjacentHTML("beforeend",`<span class="gx-hold-fill" aria-hidden="true"></span><small class="gx-hold-tip">SEGURE</small>`);
    let raf=0,t0=0,done=false;
    const set=v=>b.style.setProperty("--hold",v);
    const stop=()=>{cancelAnimationFrame(raf);if(!done)set(0);b.classList.remove("charging");};
    b.addEventListener("pointerdown",e=>{
      if(b.disabled||e.button>0)return;
      done=false;t0=performance.now();b.classList.add("charging");sfx("type");
      const tick=now=>{const k=Math.min(1,(now-t0)/HOLD);set(k);if(k>=1){done=true;b.classList.remove("charging");set(0);action();return;}raf=requestAnimationFrame(tick);};
      raf=requestAnimationFrame(tick);
    });
    ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>{if(!done&&b.classList.contains("charging")){b.classList.add("nudge");setTimeout(()=>b.classList.remove("nudge"),400);}stop();}));
    // teclado (Enter/Espaço) ativa direto
    b.addEventListener("click",e=>{if(e.detail===0&&!b.disabled)action();});
    b.setAttribute("aria-label",`${label} (segure para ativar)`);
  }
  holdButton("activateTeraBtn",()=>window.activateTera(),"Terastalizar");
  holdButton("prepareZMoveBtn",()=>window.prepareZMove(),"Preparar Z-Stone");
  holdButton("usePreparedZMoveBtn",()=>window.consumeZMove(),"Consumir Z-Move");

  /* ---------- Cenas de ativação na arena ---------- */
  const fx=document.createElement("div");fx.className="gx-fx";fx.setAttribute("aria-hidden","true");screen.appendChild(fx);
  const closeModals=()=>document.querySelectorAll("#teraGimmickModal.open,#zGimmickModal.open,#megaGimmickModal.open").forEach(m=>m.classList.remove("open"));
  function stageCenter(){
    const s=screen.getBoundingClientRect(),p=(document.getElementById("combatPortraitImg")||screen.querySelector(".combat-pokemon-stage")).getBoundingClientRect();
    return {x:p.left-s.left+p.width/2,y:p.top-s.top+p.height*.5,w:p.width,h:p.height};
  }
  function clear(){fx.innerHTML="";fx.className="gx-fx";}
  async function cinematicTera(type){
    const img=document.getElementById("combatPortraitImg");syncCrest();
    if(reduce()||!window.hhTera||!img?.offsetWidth)return;
    clear();
    const ms=window.hhTera.play(screen,{img,layer:window.hhTera.layerOf(img),type});if(!ms)return;
    fx.classList.add("gx-play","tera");fx.style.setProperty("--c",color(type));
    fx.insertAdjacentHTML("beforeend",`<div class="gx-title">${window.hhTera.crestIcon(type)}<small>TERASTALIZAÇÃO</small><b>${esc(type)}</b></div>`);
    await wait(ms+900);if(fx.classList.contains("tera"))clear();
  }
  /* crista sobre a cabeça: na Batalha (arrastável) e na ficha */
  function syncCrest(){
    if(!window.hhTera)return;const T=g().tera,type=T?.active?T.type:"";
    window.hhTera.attach(document.getElementById("combatPortraitImg"),type,{crest:T?.crest,onMove:c=>{const t=g().tera;if(!t)return;if(c.x||c.y)t.crest=c;else delete t.crest;syncCrest();try{debouncedSave();}catch(e){}}});
    window.hhTera.attach(document.getElementById("sumSprite"),type,{crest:T?.crest});
  }
  ["combatPortraitImg","sumSprite"].forEach(id=>{const im=document.getElementById(id);if(im)new MutationObserver(()=>syncCrest()).observe(im,{attributes:true,attributeFilter:["src","hidden"]});});
  async function cinematicZ(type,used){
    if(reduce())return;
    const c=stageCenter(),col=color(type);
    clear();fx.classList.add("gx-play","z");fx.style.setProperty("--c",col);
    fx.insertAdjacentHTML("beforeend",`<div class="gx-dim"></div><div class="gx-rays" style="left:${c.x}px;top:${c.y}px"></div><div class="gx-bigz">Z</div><div class="gx-title"><small>${used?"Z-MOVE!":"Z-STONE PREPARADA"}</small><b>${esc(type)}</b></div><div class="gx-flash"></div>`);
    sfx("page");
    await wait(1800);clear();
  }
  let megaCharge=null;
  function megaStart(){
    if(reduce())return;
    const c=stageCenter();
    clear();fx.classList.add("gx-play","mega","charging");
    fx.insertAdjacentHTML("beforeend",`<div class="gx-dim"></div><div class="gx-sphere" style="left:${c.x}px;top:${c.y}px;width:${Math.max(c.w,c.h)}px;height:${Math.max(c.w,c.h)}px"><i></i><i></i><i></i></div><div class="gx-dna" style="left:${c.x}px;top:${c.y}px">${Array.from({length:10},(_,i)=>`<i style="--i:${i}"></i>`).join("")}</div>`);
    megaCharge=Date.now();
  }
  async function megaEnd(ok,label){
    if(reduce()){clear();return;}
    if(!megaCharge)megaStart();
    const elapsed=Date.now()-(megaCharge||Date.now());
    if(elapsed<1100)await wait(1100-elapsed);
    megaCharge=null;
    if(!ok){clear();return;}
    fx.classList.remove("charging");
    fx.insertAdjacentHTML("beforeend",`<div class="gx-flash rainbow"></div><div class="gx-title"><small>MEGA EVOLUÇÃO</small><b>${esc(label||"Mega")}</b></div>`);
    sfx("page");
    await wait(1500);clear();
  }

  /* ---------- Ligando nas funções da ficha ---------- */
  function wrap(name,after){
    const orig=window[name];if(typeof orig!=="function")return;
    window[name]=function(){
      const before=JSON.parse(JSON.stringify(g()));
      const r=orig.apply(this,arguments);
      if(r&&typeof r.then==="function")return r.then(v=>{after(before,arguments);return v;});
      after(before,arguments);return r;
    };
  }
  wrap("activateTera",before=>{const G=g();if(G.tera?.active&&(!before.tera?.active||before.tera.type!==G.tera.type)){closeModals();say(`${(current.name||"").toUpperCase()} Terastalizou! Agora é tipo ${G.tera.type}.`);cinematicTera(G.tera.type);}});
  wrap("prepareZMove",before=>{const G=g();if(G.zMove?.prepared&&!G.zMove.used){closeModals();say(`Z-Stone ${G.zMove.type} preparada! O poder Z está pronto.`);cinematicZ(G.zMove.type,false);}});
  wrap("consumeZMove",before=>{const G=g();if(G.zMove?.used&&!before.zMove?.used){closeModals();say(`${(current.name||"").toUpperCase()} libera todo o poder Z!`);cinematicZ(G.zMove.type,true);}});
  ["activateMegaEvolution","activateCustomMegaEvolution"].forEach(name=>{
    const orig=window[name];if(typeof orig!=="function")return;
    window[name]=function(){
      const was=!!g().mega?.active;
      closeModals();megaStart();
      let r;
      try{r=orig.apply(this,arguments);}catch(e){megaEnd(false);throw e;}
      Promise.resolve(r).then(()=>{
        const G=g();const ok=!!G.mega?.active&&(!was||true);
        if(ok)say(`${(current.name||"").toUpperCase()} Mega Evoluiu!`);
        megaEnd(ok,current.name);
      },()=>megaEnd(false));
      return r;
    };
  });
  const origUI=window.renderGimmickUI;
  if(typeof origUI==="function")window.renderGimmickUI=function(){const r=origUI.apply(this,arguments);try{syncDock();syncGems();syncCrest();}catch(e){}return r;};
  ["openTeraGimmickModal","openZGimmickModal","openMegaGimmickModal"].forEach(n=>{
    const orig=window[n];if(typeof orig!=="function")return;
    window[n]=function(){if(n==="openTeraGimmickModal"){const T=g().tera,f=norm1(T?.fixed);if(f&&!T.active)T.choice=f;}const r=orig.apply(this,arguments);syncGems();sfx("page");return r;};
  });
  // os botões foram ligados às funções antigas; religa para as novas
  document.getElementById("teraGimmickBtn").onclick=()=>window.openTeraGimmickModal();
  document.getElementById("zGimmickBtn").onclick=()=>window.openZGimmickModal();
  document.getElementById("megaGimmickBtn").onclick=()=>window.openMegaGimmickModal();
  document.getElementById("deactivateTeraBtn").onclick=()=>window.deactivateTera();
  document.getElementById("resetZMoveBtn").onclick=()=>window.resetZMove();
  document.getElementById("revertMegaBtn").onclick=()=>window.revertMegaEvolution();

  // desligar: a crista quebra
  {const orig=window.deactivateTera;if(typeof orig==="function")window.deactivateTera=function(){
    const T=g().tera,img=document.getElementById("combatPortraitImg");
    if(T?.active&&img?.offsetWidth)try{window.hhTera?.shatter(screen,window.hhTera.layerOf(img),T.type);}catch(e){}
    const r=orig.apply(this,arguments);syncCrest();return r;};}
  document.addEventListener("hh:render",syncCrest);document.addEventListener("hh:pokemonchange",syncCrest);
  try{syncDock();syncGems();syncCrest();}catch(e){}
  window.hhGimmicks={holdButton,cinematicTera,cinematicZ,megaStart,megaEnd,syncDock};
})();
