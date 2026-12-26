/* =========================================================================
   Z-Move — página nova (V8): encaixe do cristal, golpes que viram Z e a
   coleção de cristais. As regras ficam em z-crystals-v8.js e no app-core.
   ========================================================================= */
(()=>{
  "use strict";
  const $=id=>document.getElementById(id),root=$("z8"),modal=$("zGimmickModal"),Z=window.hhZ;if(!root||!modal||!Z)return;
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}},calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const color=t=>{try{return moveTypePalette(t).main;}catch(e){return "#e0b030";}};
  const pic=p=>{try{return displayPokemonImage(p)||"";}catch(e){return "";}};
  const ui={mv:null,see:null,pid:null};
  const st=()=>{try{ensureGimmicks();}catch(e){}Z.sync(current);return current.gimmicks.zMove;};
  const bag=()=>{const m=new Map();try{for(const e of window.hhItemsUI.owned()){const c=Z.info(e.apiName||e.name);if(c){const o=m.get(c.name)||{n:0,e};o.n+=e.qty;m.set(c.name,o);}}}catch(e){}return m;};
  const moves=c=>(current.moves||[]).filter(m=>m.active&&Z.ok(current,m,c));
  const dmg=m=>{try{const r=window.hhDamageMatrix.profile(m,current,{z:true});return r&&!r.immune?r.short:"";}catch(e){return "";}};
  function paint(){
    if(!current)return;const z=st(),c=Z.crystalOf(current),L=c?moves(c):[],B=bag();
    if(!L.some(m=>String(m.id)===ui.mv))ui.mv=L[0]?String(L[0].id):null;
    const f=document.activeElement,q=root.contains(f)&&f.dataset.z?`[data-z="${f.dataset.z}"][data-v="${CSS.escape(f.dataset.v||"")}"]`:"";
    root.style.setProperty("--t",c?color(c.type):"#7b7fa0");
    $("z8Stage").className="z8-stage"+(c?" on":"")+(z.used?" used":"");
    $("z8Stage").innerHTML=`<div class="z8-rays" aria-hidden="true"></div>
      <div class="z8-mon">${pic(current)?`<span><img src="${E(pic(current))}" alt=""></span>`:""}<b>${E(current.name)}</b></div>
      <div class="z8-slot">${c?`<img src="${Z.icon(c.type)}" alt="">`:`<i>Z</i>`}<b>${c?E(c.name):"Encaixe vazio"}</b>${c&&Z.info(z.crystal)?`<button type="button" data-z="out" data-v="">Tirar</button>`:c?"<small>No item segurado</small>":""}</div>
      <div class="z8-moves">${c?`<b>${E(Z.title(c,c.type))}</b>${L.length?`<div role="radiogroup" aria-label="Golpe que vira Z-Move">${L.map(m=>`<button type="button" role="radio" data-z="mv" data-v="${E(String(m.id))}" aria-checked="${ui.mv===String(m.id)}"><span>${E(m.name)}</span><small>${dmg(m)?`${E(dmg(m))}, não erra`:"Não erra"}</small></button>`).join("")}</div>`:`<p>${c.move?`Precisa do golpe ${E(c.move)} equipado.`:`Nenhum golpe de dano ${E(c.type)} equipado.`}</p>`}`:`<b>Z-Move</b><p>Encaixe um cristal para liberar o golpe mais forte da batalha. Ele não ocupa o item segurado.</p>`}</div>`;
    const go=$("usePreparedZMoveBtn"),rs=$("resetZMoveBtn"),tip=go.querySelector(".gx-hold-tip");
    if(go.firstChild?.nodeType===3)go.firstChild.nodeValue=z.used?"Z-Move já usado":"Usar Z-Move";go.disabled=!c||!L.length||!!z.used;if(tip)tip.hidden=go.disabled;rs.disabled=!z.used;
    const types=new Set((current.moves||[]).filter(m=>m.active&&!/status/i.test(m.category||"")).map(m=>{try{return normalizeTypeName(m.type);}catch(e){return m.type;}}));
    const show=Z.ALL.filter(x=>!x.species||Z.fits(current,x)||B.has(x.name));
    $("z8Grid").innerHTML=show.map(x=>{const n=B.get(x.name)?.n||0,eq=c?.name===x.name,fit=types.has(x.type)&&!x.species;return `<button type="button" class="${eq?"eq":n?"has":"no"}${ui.see===x.name?" see":""}" data-z="gem" data-v="${E(x.name)}" style="--c:${color(x.type)}" aria-pressed="${eq}" title="${E(x.name)}: ${E(x.z)}"><img src="${Z.icon(x.type)}" alt=""><b>${E(x.name.replace(/ Z$/,""))}</b>${eq?"<em>no encaixe</em>":n?`<em>×${n}</em>`:""}${fit&&!eq?`<i title="Combina com um golpe equipado">●</i>`:""}</button>`;}).join("");
    const s=ui.see&&Z.info(ui.see),n=s?B.get(s.name)?.n||0:0;
    $("z8Pick").innerHTML=s&&!n&&c?.name!==s.name?`<b>${E(s.name)}</b> libera <b>${E(s.z)}</b>${s.species?` com ${E(s.move)}, só para a espécie certa`:`, com golpes ${E(s.type)}`}. Você ainda não tem. ${s.species?"Peça ao Mestre.":`<button type="button" data-z="shop" data-v="${E(s.name)}">Ver na Loja</button>`}`
      :`Toque num cristal que você tem para encaixar. <i>●</i> combina com um golpe equipado.`;
    if(q)root.querySelector(q)?.focus({preventScroll:true});
  }
  root.addEventListener("click",e=>{
    const b=e.target.closest("[data-z]");if(!b)return;const a=b.dataset.z,v=b.dataset.v;
    if(a==="mv"){ui.mv=v;sfx("select");paint();}
    else if(a==="out"){window.hhItemsUI.takeZ(current);paint();}
    else if(a==="shop"){modal.classList.remove("open");window.hhItemsUI.open("shop");const i=document.querySelector(".it7 .it7-q");if(i){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));}}
    else if(a==="gem"){const x=Z.info(v),o=bag().get(x.name);ui.see=x.name;
      if(!o||Z.crystalOf(current)?.name===x.name){sfx("type");paint();return;}
      const from=b.querySelector("img").getBoundingClientRect();window.hhItemsUI.giveTo(current,o.e);ui.see=null;paint();
      const to=root.querySelector(".z8-slot img");if(to&&!calm()){const r=to.getBoundingClientRect();to.animate([{transform:`translate(${from.left+from.width/2-r.left-r.width/2}px,${from.top+from.height/2-r.top-r.height/2}px) scale(.4)`},{transform:"translateY(-18px) scale(1.25) rotate(360deg)",offset:.75},{transform:"rotate(360deg)"}],{duration:620,easing:"cubic-bezier(.3,0,.2,1)"});}}
  });
  window.hhZUse=()=>{const m=(current.moves||[]).find(x=>String(x.id)===ui.mv);if(m)window.consumeZMove(m.name);};
  let open=false;new MutationObserver(()=>{const on=modal.classList.contains("open");if(on===open)return;open=on;if(on){if(ui.pid!==current?.id){ui.pid=current?.id;ui.mv=null;}ui.see=null;paint();}}).observe(modal,{attributes:true,attributeFilter:["class"]});
  const r0=window.renderGimmickUI;if(typeof r0==="function")window.renderGimmickUI=function(){const r=r0.apply(this,arguments);if(open)paint();return r;};
  // cristal equipado: entra no lugar do anel, no botão da área de poderes
  const btn=$("zGimmickBtn");
  const mark=()=>{try{const c=Z.crystalOf(current);const casa=btn?.querySelector(".gx-tile")||btn;let i=btn?.querySelector(".z8-badge");casa?.classList.toggle("com-z",!!c);if(!c){i?.remove();return;}if(!i&&casa){i=document.createElement("img");i.className="z8-badge gx-px";i.alt="";casa.append(i);}if(i)i.src=Z.icon(c.type);}catch(e){}};
  document.addEventListener("hh:render",mark);document.addEventListener("hh:pokemonchange",mark);setTimeout(mark,800);
})();
