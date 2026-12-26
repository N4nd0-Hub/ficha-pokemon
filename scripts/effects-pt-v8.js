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

  /* textos que acompanham regra nova: Knock Off com Power dobrado e Sticky Mud com "Preso em Piche" */
  const PICHE={t:"O piche mineral de Tartusk é mais denso e se prende violentamente a qualquer coisa que o toque. O item segurado por Tartusk não pode ser removido, roubado nem trocado. Quem acerta Tartusk com um golpe de contato fica Preso em Piche por 2 turnos: −1 dado da QD nos golpes físicos e não pode ser trocado. O efeito não acumula: outro golpe de contato só reinicia a duração.",
    e:"O corpo de piche mineral de Elegoop gruda em tudo que encosta. O item segurado por Elegoop não pode ser removido, roubado nem trocado. Quem acerta Elegoop com um golpe de contato fica Preso em Piche por 2 turnos e não pode ser trocado; no primeiro deles, também perde 1 dado da QD nos golpes físicos. O efeito não acumula: outro golpe de contato só reinicia a duração."};
  function atual(p){
    let ch=false;
    (p.moves||[]).concat(p.moveMemory||[]).forEach(m=>{if(!/^knock[ -]off$/i.test(m?.name||"")||typeof m.description!=="string")return;
      const d=m.description.replace("O alvo derruba o item que está segurando.","Se o alvo segura um item, o Power dobra e o item cai até o fim da batalha.").replace(/Se o alvo segurar um item removível, o Power aumenta em 50%/g,"Se o alvo segurar um item removível, o Power dobra");if(d!==m.description){m.description=d;ch=true;}});
    // golpes de Hisui e Paldea salvos com o texto em inglês pela metade: volta o efeito escrito à mão
    (p.moves||[]).concat(p.moveMemory||[]).forEach(m=>{const t=window.HH_EFEITO_NOVO?.[String(m?.name||"").toLowerCase().trim().replace(/['’.]/g,"").replace(/\s+/g,"-")];
      if(t&&m.description!==t&&/\b(?:its|the|this|with|for|several|from|user|target)\b/i.test(m.description||"")){m.description=t;ch=true;}});
    if(/^zero to hero$/i.test(String(p.abilityName||"").trim())&&/ Reúne as 20 Abilities criadas[^.]*\./.test(p.abilityText||"")){p.abilityText=p.abilityText.replace(/ Reúne as 20 Abilities criadas[^.]*\./,"");ch=true;}
    if(/^sticky mud$/i.test(String(p.abilityName||"").trim())&&/Prendido em Piche|piche mineral do usuário/i.test(p.abilityText||"")){
      const n=`${p.name||""} ${p.apiData?.speciesName||""} ${p.abilityText.replace(/Em Elegoop.*$/,"")}`,k=/elegoop/i.test(n)?"e":/tartusk/i.test(n)?"t":"";
      if(k){p.abilityText=PICHE[k];p.abilityFromSpecies=p.abilityName;ch=true;}}
    return ch;
  }
  /* conserta o que já está salvo: golpes e ability dos Pokémon e a enciclopédia */
  function migrate(){
    let changed=false;
    try{(state.pokemon||[]).forEach(p=>{
      if(atual(p))changed=true;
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
