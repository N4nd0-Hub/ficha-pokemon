/* ============================================================
   V8 — O que mudou na ficha desde o último envio para a nuvem.
   A ficha é cortada em partes (cada Pokémon e cada área); só as partes diferentes sobem.
   ============================================================ */
(function(root,f){const x=f();if(typeof module==="object"&&module.exports)module.exports=x;else root.hhFichaParcial=x;})(typeof self!=="undefined"?self:this,function(){
  "use strict";
  /* tudo de uma vez, para a foto da ficha ser de um instante só */
  function corta(s){
    const tops=new Map(),mons=new Map();let ok=Array.isArray(s?.pokemon);
    for(const k of Object.keys(s||{})){if(k==="pokemon")continue;const v=JSON.stringify(s[k]);if(v!==undefined)tops.set(k,v);}
    for(const p of s?.pokemon||[]){const id=p&&p.id;if(typeof id!=="string"||!id||mons.has(id)){ok=false;break;}mons.set(id,JSON.stringify(p));}
    return {tops,mons,ok};
  }
  /* null: não dá para mandar em partes (primeiro envio, id repetido); vai a ficha inteira */
  function muda(base,agora){
    if(!base||!base.ok||!agora.ok)return null;
    const top={},mons={},del=[...base.tops.keys()].filter(k=>!agora.tops.has(k)),A=[...base.mons.keys()],B=[...agora.mons.keys()];
    for(const [k,v] of agora.tops)if(base.tops.get(k)!==v)top[k]=JSON.parse(v);
    for(const [k,v] of agora.mons)if(base.mons.get(k)!==v)mons[k]=JSON.parse(v);
    const mudou=Object.keys(mons).length>0,lista=A.length!==B.length||A.some((x,i)=>x!==B[i]);
    return {top,del,mons,ordem:lista?B:null,nada:!lista&&!mudou&&!del.length&&!Object.keys(top).length};
  }
  const junta=p=>{const s={};for(const [k,v] of p.tops)s[k]=JSON.parse(v);s.pokemon=[...p.mons.values()].map(v=>JSON.parse(v));return s;};
  return {corta,muda,junta};
});
