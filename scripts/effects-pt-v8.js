/* =========================================================================
   Tradutor dos efeitos de golpes e abilities — V8
   Usa a tabela window.HH_EFFECT_PT (frases inteiras traduzidas à mão) no
   lugar da troca palavra por palavra, que deixava textos como
   "Reduz all targets' Ataque and …". Também conserta descrições que já
   foram salvas meio traduzidas. Nomes de golpes e abilities nunca são
   traduzidos.
   ========================================================================= */
(()=>{
  "use strict";
  const D=window.HH_EFFECT_PT;if(!D)return;
  const h=s=>{let x=0x811c9dc5;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,0x01000193)>>>0;}return x.toString(36);};
  const N=s=>String(s).replace(/[’‘]/g,"'").replace(/Pokemon/g,"Pokémon").replace(/\s+/g," ").trim().toLowerCase();
  const clean=s=>String(s||"").replace(/\[(.*?)\]\{.*?\}/g,"$1").replace(/\[\]\{[a-z]+:([a-z-]+)\}/g,(_,w)=>w.replace(/-/g," ")).replace(/\$effect_chance%?/gi,"").replace(/\s+/g," ").trim();
  const look=s=>{const k=h(N(s));const i=k in D.T?D.T[k]:D.M[k];return i==null?null:D.P[i];};
  const cache=new Map();
  /* uma frase: direto da tabela ou, em "Has a 10% chance…", com o número devolvido ao lugar */
  function one(c){
    let r=look(c);if(r!=null)return r;
    const m=c.match(/(\d+)% chance/i);if(!m)return null;
    const c2=c.replace(/\ban? \d+% chance\b/i,"a chance").replace(/\b\d+% chance\b/i,"chance");const t=look(c2);if(t==null)return null;
    return t.replace(/^Tem chance de/,`Tem ${m[1]}% de chance de`).replace(/ e chance de /,` e ${m[1]}% de chance de `).replace(/\btem chance de\b/,`tem ${m[1]}% de chance de`);
  }
  function fix(text){
    const raw=String(text??"");if(!raw.trim())return null;
    if(cache.has(raw))return cache.get(raw);
    const parts=raw.split(/\n\s*\n/);const head=parts.shift();const extra=parts.length?"\n\n"+parts.join("\n\n"):"";
    const c=clean(head);let r=one(c);
    if(r==null){
      /* frase por frase (textos com mais de um efeito) */
      const ss=c.match(/[^.!?]+(?:[.!?]+|$)/g)||[];
      if(ss.length>1){const out=ss.map(x=>one(x.trim()));if(out.every(x=>x!=null))r=out.join(" ");}
    }
    const res=r==null?null:r+extra;
    if(cache.size>4000)cache.clear();cache.set(raw,res);return res;
  }
  window.hhFixEffectPt=fix;

  const oldMove=window.translateMoveEffectPt,oldAb=window.translateAbilityTextPt;
  if(typeof oldMove==="function")window.translateMoveEffectPt=v=>fix(v)??oldMove(v);
  if(typeof oldAb==="function")window.translateAbilityTextPt=v=>fix(v)??oldAb(v);

  /* conserta o que já está salvo: golpes e ability dos Pokémon e a enciclopédia */
  function migrate(){
    let changed=false;
    try{(state.pokemon||[]).forEach(p=>{
      (p.moves||[]).forEach(mv=>{const f=fix(mv.description);if(f&&f!==mv.description){mv.description=f;changed=true;}});
      const fa=fix(p.abilityText);if(fa&&fa!==p.abilityText){p.abilityText=fa;changed=true;}
    });}catch(e){}
    try{(typeof COMPENDIUM_ABILITIES!=="undefined"?COMPENDIUM_ABILITIES:[]).forEach(a=>{const f=fix(a.description);if(f&&f!==a.description)a.description=f;});}catch(e){}
    if(changed){try{debouncedSave();}catch(e){}try{const t=document.getElementById("abilityText");if(t&&current&&t.value!==current.abilityText)t.value=current.abilityText;}catch(e){}
      try{document.dispatchEvent(new Event("hh:render"));}catch(e){}}
  }
  window.hhMigrateEffectsPt=migrate;
  const run=()=>setTimeout(migrate,600);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
  document.addEventListener("hh:pokemonchange",run);
})();
