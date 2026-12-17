/* ============================================================
   V8 — Mega Stone universal
   Um único item, "Mega Stone", que deixa qualquer Pokémon Mega
   Evoluir (formas oficiais ou personalizadas), sem precisar criar
   uma pedra para cada espécie. As pedras específicas oficiais
   (Charizardite X…) e as pedras personalizadas continuam valendo.
   Sem pedra segurada, a Mega Evolução fica travada na ficha e na Arena.
   ============================================================ */
(function(){
  "use strict";
  const ICON="assets/items/mega-stone.png?v=1";
  const ITEM={id:99001,apiName:"mega-stone",name:"Mega Stone",category:"mega-stones",categoryPt:"Mega Stone",cost:0,flingPower:80,
    description:"Segurado: Pedra Mega universal. Permite que o Pokémon que a segura Mega Evolua em qualquer uma das suas formas Mega, oficiais ou personalizadas. Substitui as pedras específicas (Charizardite, Lucarionite…).",automation:null};
  const norm=v=>{try{return normalizeItemSearch(v);}catch(e){return String(v||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");}};
  try{
    if(typeof POKEAPI_ITEM_CATALOG!=="undefined"&&!POKEAPI_ITEM_CATALOG.some(i=>i.apiName==="mega-stone"))POKEAPI_ITEM_CATALOG.push(ITEM);
    if(typeof POKEAPI_ITEM_SEARCH!=="undefined")["mega-stone","Mega Stone","Pedra Mega","Megastone","Mega Pedra"].forEach(k=>POKEAPI_ITEM_SEARCH.set(norm(k),ITEM));
    if(typeof POKEAPI_ITEM_BY_SLUG!=="undefined")POKEAPI_ITEM_BY_SLUG.set("mega-stone",ITEM);
  }catch(e){}
  // o ícone não existe na PokéAPI: troca pelo nosso em qualquer lugar do site
  document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&/\/items\/(mega-stone|pedra-mega|megastone)\.png/.test(t.src||"")&&!t.dataset.ms){
    // troca antes que o próprio <img> trate o erro (e se remova)
    e.stopImmediatePropagation();t.dataset.ms="1";t.src=ICON;}},true);
  try{const orig=window.pokeApiItemSpriteUrl;if(typeof orig==="function")window.pokeApiItemSpriteUrl=function(x){const s=norm(typeof x==="string"?x:(x?.apiName||x?.name||""));return s==="mega-stone"||s==="pedra-mega"?ICON:orig.apply(this,arguments);};}catch(e){}

  /* o Pokémon está segurando alguma pedra que libera a Mega? */
  function holds(p){
    const name=String(p?.heldItem||"").trim();if(!name)return false;
    const k=norm(name);
    if(k==="mega-stone"||k==="pedra-mega"||k==="megastone"||k==="mega-pedra")return true;
    let off=null;try{off=officialItemByQuery(name);}catch(e){}
    if(off&&off.category==="mega-stones"){
      const m=/permite que (.+?) Mega Evolua/i.exec(off.description||"");
      if(!m)return true;
      const sp=[p.apiData?.speciesName,p.apiData?.pokemonName,p.name,p.species].map(x=>String(x||"").toLowerCase()).join(" ");
      return sp.includes(m[1].toLowerCase());
    }
    // pedras personalizadas: "…zite", "…ita", ou texto falando de Mega
    const mem=(p.itemMemory||[]).find(r=>norm(r.name)===k);
    if(/mega/i.test(String(mem?.description||"")))return true;
    return /(ite|ita)( [xy])?$/i.test(name);
  }
  window.hhMegaStone={holds,item:ITEM,icon:ICON};

  /* ficha: trava a Mega sem pedra e mostra o aviso no módulo */
  const lockMsg="Segure uma Mega Stone (ou a pedra da espécie) para Mega Evoluir.";
  function guard(fn){return function(){try{if(typeof current!=="undefined"&&!current?.gimmicks?.mega?.active&&!holds(current)){try{showToast(lockMsg);}catch(e){}const st=document.getElementById("megaGimmickStatus");if(st)st.textContent="🔒 "+lockMsg;return;}}catch(e){}return fn.apply(this,arguments);};}
  function note(){
    const box=document.querySelector("#megaGimmickModal .mega-modern-toolbar");if(!box||typeof current==="undefined")return;
    let n=box.parentElement.querySelector(":scope>.ms8-note");if(!n){n=document.createElement("div");n.className="ms8-note";box.before(n);}
    const ok=holds(current),held=String(current?.heldItem||"").trim();
    n.className="ms8-note"+(ok?" on":"");
    n.innerHTML=`<img src="${ICON}" alt="" width="30" height="30"><span><b>${ok?"Pedra Mega pronta":"Sem pedra Mega"}</b><small>${ok?`Segurando ${held.replace(/[<>&]/g,"")}: a Mega Evolução está liberada.`:"Dê uma Mega Stone para este Pokémon segurar (Mochila → Dar para segurar)."}</small></span>`;
  }
  function wire(){
    if(typeof window.activateMegaEvolution==="function"&&!window.activateMegaEvolution.ms8){const g=guard(window.activateMegaEvolution);g.ms8=1;window.activateMegaEvolution=g;}
    if(typeof window.activateCustomMegaEvolution==="function"&&!window.activateCustomMegaEvolution.ms8){const g=guard(window.activateCustomMegaEvolution);g.ms8=1;window.activateCustomMegaEvolution=g;}
    if(typeof window.openMegaGimmickModal==="function"&&!window.openMegaGimmickModal.ms8){const o=window.openMegaGimmickModal;const g=function(){const r=o.apply(this,arguments);setTimeout(note,30);return r;};g.ms8=1;window.openMegaGimmickModal=g;}
  }
  wire();document.addEventListener("DOMContentLoaded",()=>setTimeout(wire,500));setTimeout(wire,2500);
})();
