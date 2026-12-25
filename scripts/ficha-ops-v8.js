/* =========================================================================
   Mudanças pontuais numa ficha — V8
   hhFichaOps.diff(antes,depois) devolve só o que mudou; apply(ficha,ops) repete
   isso em outra cópia sem encostar no resto. É assim que o Mestre mexe na ficha
   do jogador sem apagar o que ele fez ao mesmo tempo.
   Listas com id (Pokémon, golpes, itens, insígnias) são comparadas peça a peça.
   Op: {p,v} põe · {p,d} apaga · {p,a,i} entra na lista · {p,r} sai · {p,o} ordem
   Passo do caminho: "chave" ou [id,nome] para uma peça de lista.
   ========================================================================= */
(root=>{
  "use strict";
  const TOP=["pokemon","trainer","combatBag","speciesBank","damageMatrix"];
  /* relógios e contas que andam sozinhos em cada aparelho */
  const FORA=new Set(["trainer.explore","trainer.comida","trainer.esforco","trainer.sitioDia","trainer.sitioPet","trainer.tempo","trainer.trocas","trainer.daycare","trainer.eggs",
    "pokemon.*.evoAlerted","pokemon.*.abilityLocalizationVersion","pokemon.*.systemReworkVersion","pokemon.*.combatArena"]);
  const RUIM=/^(__proto__|constructor|prototype)$/;
  const obj=v=>!!v&&typeof v==="object"&&!Array.isArray(v),cp=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const vazio=v=>v==null||v===""||v===0||v===false||(typeof v==="object"&&!Object.keys(v).length);
  const igual=(a,b)=>{
    if(a===b)return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
    if(Array.isArray(a))return a.length===b.length&&a.every((x,i)=>igual(x,b[i]));
    const A=Object.keys(a).filter(k=>a[k]!==undefined),B=Object.keys(b).filter(k=>b[k]!==undefined);return A.length===B.length&&A.every(k=>igual(a[k],b[k]));};
  const comId=L=>Array.isArray(L)&&L.every(x=>obj(x)&&x.id!=null&&x.id!=="")&&new Set(L.map(x=>String(x.id))).size===L.length;
  const pick=s=>{const o={};for(const k of TOP)if(s?.[k]!==undefined)o[k]=cp(s[k]);return o;};
  function diff(a,b){
    const out=[];
    const anda=(x,y,p,n)=>{
      if(FORA.has(n)||igual(x,y))return;
      if(obj(x)&&obj(y)){
        for(const k of new Set([...Object.keys(x),...Object.keys(y)])){const m=n?n+"."+k:k,q=[...p,k];
          if(RUIM.test(k)||FORA.has(m))continue;
          if(y[k]===undefined){if(x[k]!==undefined)out.push({p:q,d:1});}
          else if(x[k]===undefined){if(!vazio(y[k]))out.push({p:q,v:cp(y[k])});}
          else anda(x[k],y[k],q,m);}
        return;}
      if(comId(x)&&comId(y)&&(x.length||y.length)){
        const X=new Map(x.map(e=>[String(e.id),e])),Y=new Map(y.map(e=>[String(e.id),e]));
        for(const id of X.keys())if(!Y.has(id))out.push({p,r:id});
        y.forEach((e,i)=>{const id=String(e.id);if(X.has(id))anda(X.get(id),e,[...p,[id,String(X.get(id).name||"")]],n+".*");else out.push({p,a:cp(e),i});});
        const f=(L,M)=>L.map(e=>String(e.id)).filter(id=>M.has(id));if(f(x,Y).join("\n")!==f(y,X).join("\n"))out.push({p,o:y.map(e=>String(e.id))});
        return;}
      out.push({p,v:cp(y)});
    };
    anda(pick(a),pick(b),[],"");return out;
  }
  const acha=(L,[id,nome])=>{let i=L.findIndex(e=>String(e?.id)===id);if(i<0&&nome){const N=L.map((e,j)=>e?.name===nome?j:-1).filter(j=>j>=0);if(N.length===1)i=N[0];}return i;};
  function apply(s,ops){
    let n=0,falta=0;
    for(const op of ops||[]){
      const P=op.p||[];if(!P.length||!TOP.includes(P[0])||P.some(k=>typeof k==="string"&&RUIM.test(k))){falta++;continue;}
      const lista="a" in op||"r" in op||"o" in op,fim=lista?P.length:P.length-1;let q=s,ok=true;
      for(let i=0;i<fim;i++){const k=P[i];
        if(Array.isArray(k)){const j=Array.isArray(q)?acha(q,k):-1;if(j<0){ok=false;break;}q=q[j];}
        else{if(q[k]==null||typeof q[k]!=="object"){if(op.d||"r" in op||Array.isArray(P[i+1])){ok=false;break;}q[k]=lista&&i===fim-1?[]:{};}q=q[k];}}
      if(!ok||lista&&!Array.isArray(q)){falta++;continue;}
      if("a" in op){const e=cp(op.a),j=q.findIndex(x=>String(x?.id)===String(e.id));if(j>=0)q[j]=e;else q.splice(Math.max(0,Math.min(q.length,op.i??q.length)),0,e);}
      else if("r" in op){const j=q.findIndex(x=>String(x?.id)===op.r);if(j>=0)q.splice(j,1);}
      else if("o" in op){const pos=new Map(op.o.map((id,i)=>[id,i])),J=[],E=[];q.forEach((e,i)=>{if(pos.has(String(e?.id))){J.push(i);E.push(e);}});E.sort((a,b)=>pos.get(String(a.id))-pos.get(String(b.id)));J.forEach((i,m)=>{q[i]=E[m];});}
      else{const k=P[P.length-1];if(Array.isArray(k)){falta++;continue;}if(op.d)delete q[k];else q[k]=cp(op.v);}
      n++;
    }
    return {n,falta};
  }
  /* nomes para o aviso: "Aurorus, Mochila, Dinheiro" */
  const NT={money:"Dinheiro",inventory:"Mochila",badges:"Insígnias",skills:"Perícias",attributes:"Atributos do treinador",exclusiveAbilities:"Abilities do treinador",name:"Nome do treinador",photo:"Foto"};
  function onde(ops,s){
    const L=new Set();for(const {p,a,r} of ops){
      if(p[0]==="pokemon"){const id=p[1]?.[0]??a?.id??r,m=(s?.pokemon||[]).find(x=>String(x.id)===String(id));if(m||p[1]||a)L.add(m?.name||a?.name||p[1]?.[1]||"Pokémon");else L.add("Equipe e PC");}
      else if(p[0]==="trainer")L.add(NT[p[1]]||"Treinador");else L.add(p[0]==="combatBag"?"Mochila":p[0]==="speciesBank"?"Banco de espécies":"Regras de dano");}
    return [...L];}
  const api={TOP,diff,apply,pick,onde,igual};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.hhFichaOps=api;
})(typeof window!=="undefined"?window:globalThis);
