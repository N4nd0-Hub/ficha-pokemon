/* ============================================================
   V8 — Pratos do Chalé: o que cada um faz na exploração e por quanto tempo.
   Ficam no Inventário do treinador; o efeito fica em trainer.comida.
   Quem usa: explore-v7.js, explore-life-v8.js e arena-online-v7.js (boost).
   ============================================================ */
(function(root){
  "use strict";
  const H=36e5,MAX=2;
  const FX={folego:{n:"Fôlego",d:"andar no mato gasta metade da Vida",ic:"👟"},sorte:{n:"Sorte",d:"achados melhores",ic:"🍀"},forca:{n:"Força",d:"+1 Attack e Sp.Atk no começo das batalhas",ic:"⚔️",b:{atk:1,spa:1}},escudo:{n:"Escudo",d:"+1 Defense e Sp.Def no começo das batalhas",ic:"🛡️",b:{def:1,spd:1}},
    veloz:{n:"Veloz",d:"+1 Speed no começo das batalhas",ic:"💨",b:{spe:1}},ouro:{n:"Ouro",d:"+50% de dinheiro ao vencer treinadores e raids",ic:"🪙"},captura:{n:"Captura",d:"+10 no NAC",ic:"◓"},tudo:{n:"Banquete Real",d:"Força, Escudo, Veloz e Sorte juntos",ic:"👑",all:["forca","escudo","veloz","sorte"]}};
  /* regras puras: L = [{k,end}] */
  const live=(L,now)=>(Array.isArray(L)?L:[]).filter(q=>q&&FX[q.k]&&q.end>now);
  const add=(L,k,ms,now)=>{const o=live(L,now).filter(q=>q.k!==k);o.sort((a,b)=>b.end-a.end);return [{k,end:now+ms},...o].slice(0,MAX);};
  const has=(L,k,now)=>live(L,now).some(q=>q.k===k||(FX[q.k].all||[]).includes(k));
  const boost=(L,now)=>{const o={};for(const q of live(L,now))for(const k of [q.k,...(FX[q.k].all||[])])for(const s in FX[k].b||{})o[s]=1;return Object.keys(o).length?o:null;};
  const rules={FX,live,add,has,boost};
  if(typeof module!=="undefined"&&module.exports){module.exports=rules;return;}
  const D=()=>root.hhChaletWork?.DISHES||[],T=()=>{try{return ensureTrainerData();}catch(e){return {};}},toast=s=>{try{showToast(s);}catch(e){}},save=()=>{try{saveState();renderAll();}catch(e){}};
  const inv=()=>T().inventory?.items||[],find=q=>inv().filter(i=>i.name===q.n&&Number(i.qty)>0);
  const text=q=>[q.fx?`${FX[q.fx].n}: ${FX[q.fx].d}, por ${q.fx==="tudo"?1:2}h`:"",q.cura?"Cura todo o time da exploração":"",q.happy?`Felicidade +${q.happy} para o time`:"",`+${q.vida}% da Vida`].filter(Boolean).join(". ");
  function eat(id){
    const q=D().find(x=>x.id===id),it=q&&find(q)[0];if(!it)return false;const t=T(),now=Date.now(),X=root.hhExplore;it.qty=Number(it.qty)-1;if(it.qty<1){const L=inv();L.splice(L.indexOf(it),1);}
    if(q.fx)t.comida=add(t.comida,q.fx,(q.fx==="tudo"?1:2)*H,now);if(q.happy)for(const p of (state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team"))try{root.hhLife?.addHappy(p,q.happy);}catch(e){}
    X?.restore?.({vida:q.vida/100,team:!!q.cura});save();try{root.hhClassicSfx?.heal?.();}catch(e){}toast(`${q.n}: ${text(q)}.`);return true;
  }
  root.hhFood={...rules,FX,text,eat,
    /* prato pronto vai para o Inventário (por nome, como os itens da mesa) */
    store(q,n=1){root.hhTrainerInventory?.add({name:q.n,icon:"🍲",category:"other",desc:`Prato do Chalé. ${text(q)}.`,price:600},n);save();},
    /* tira um prato do Inventário sem comer (concursos) */
    gasta(id){const q=D().find(x=>x.id===id),it=q&&find(q)[0];if(!it)return false;it.qty=Number(it.qty)-1;if(it.qty<1){const L=inv();L.splice(L.indexOf(it),1);}save();return true;},
    list:()=>D().map(q=>({q,n:find(q).reduce((a,i)=>a+Number(i.qty),0)})).filter(o=>o.n>0),
    active:()=>live(T().comida,Date.now()),has:k=>has(T().comida,k,Date.now()),boost:()=>boost(T().comida,Date.now()),give(k,ms){const t=T();t.comida=add(t.comida,k,ms,Date.now());save();}};
})(typeof window!=="undefined"?window:globalThis);
