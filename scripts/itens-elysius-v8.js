/* ============================================================
   V8 — Itens de Elysius
   Itens da mesa que não existem na PokéAPI: entram no catálogo oficial
   (Mochila, Loja, Itemdex, item segurado) com ícone próprio.
   ============================================================ */
(function(){
  "use strict";
  const ITENS=[
    {id:99010,apiName:"life-vest",name:"Life Vest",category:"evolution",categoryPt:"Evolução",cost:3000,flingPower:30,
      description:"Evolução: segurando este item, Charcadet evolui para Vaporage ao subir de nível durante Rain.",automation:null,icon:"assets/items/life-vest.png?v=1"},
    {id:99011,apiName:"bolsa-de-ovo",name:"Bolsa de Ovo",category:"training",categoryPt:"Treinamento",cost:30000,flingPower:0,
      description:"Bolsa quente para carregar ovos. Na Mochila, cada passo vale por dois para todos os seus ovos, e a chuva, a neve e a areia não atrapalham. Não gasta.",automation:null,icon:"assets/items/bolsa-de-ovo.png?v=1"},
    {id:99012,apiName:"muzzle-fossil",name:"Muzzle Fossil",category:"dex-completion",categoryPt:"Pokédex",cost:7000,flingPower:100,
      description:"Fóssil: pode ser revivido em Pistolodactyl.",automation:null,icon:"assets/items/muzzle-fossil.png?v=1"}
  ];
  const norm=v=>{try{return normalizeItemSearch(v);}catch(e){return String(v||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");}};
  const POR=new Map();
  /* põe itens da mesa no catálogo; um item do Mestre (gm) que mudou é atualizado no lugar */
  function registra(L){try{L.forEach(n=>{
      const v=POKEAPI_ITEM_CATALOG.find(x=>x.apiName===n.apiName);if(v&&!v.gm&&n.gm)return;let i=n;
      if(v){if(v.gm){for(const k of Object.keys(v))delete v[k];Object.assign(v,n);}i=v;}else POKEAPI_ITEM_CATALOG.push(n);
      for(const k of [norm(i.apiName),norm(i.name)]){if(!i.gm||!POKEAPI_ITEM_SEARCH.has(k)||POKEAPI_ITEM_SEARCH.get(k).gm)POKEAPI_ITEM_SEARCH.set(k,i);POR.set(k,i);}
      POKEAPI_ITEM_BY_SLUG.set(i.apiName,i);
    });}catch(e){}}
  registra(ITENS);
  try{const orig=window.pokeApiItemSpriteUrl;if(typeof orig==="function")window.pokeApiItemSpriteUrl=function(x){const i=POR.get(norm(typeof x==="string"?x:(x?.apiName||x?.name||"")));return i?i.icon:orig.apply(this,arguments);};}catch(e){}
  // imagem montada direto do endereço da PokéAPI: troca pela nossa
  document.addEventListener("error",e=>{const t=e.target;if(t?.tagName!=="IMG"||t.dataset.ely)return;const m=/\/items\/([a-z0-9-]+)\.png/.exec(t.src||""),i=m&&POR.get(norm(m[1]));if(i){e.stopImmediatePropagation();t.dataset.ely="1";t.src=i.icon;}},true);
  /* ícone próprio de um item da mesa ("" quando o item é da PokéAPI) */
  window.hhItemIcone=s=>POR.get(norm(s))?.icon||"";
  window.hhItensElysius=ITENS;window.hhRegistraItens=registra;
})();
