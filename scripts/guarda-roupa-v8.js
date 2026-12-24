/* ============================================================
   V8 — Guarda-roupa: as roupas de cada personagem (Normal, Frio, Natal).
   Abre no armário de cada quarto do Chalé, na aba Quartos e em "Trocar boneco"
   da Aventura. A escolha é por personagem e fica na ficha: trainer.roupas = {faye:"natal"}.
   Os desenhos são linhas da folha dos treinadores com id "faye:natal".
   ============================================================ */
(function(){
  "use strict";
  const TS=()=>window.hhTrainerSprites,NAME={"":"Do dia a dia",frio:"Frio",natal:"Natal",banho:"Banho"};
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T=()=>{try{return ensureTrainerData();}catch(e){return {};}},sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const base=id=>String(id||"").split(":")[0],list=id=>TS()?.outfits?.(base(id))||[];
  const worn=id=>{const k=T().roupas?.[base(id)]||"";return k&&list(id).includes(k)?k:"";};
  /* o personagem com a roupa que está usando */
  const dress=id=>{const b=base(id),k=b&&worn(b);return k?`${b}:${k}`:b;};
  let root=null,cur="",mine=true,opt={},back=null,at=0;
  function wear(id,k){const t=T(),b=base(id);t.roupas=t.roupas&&typeof t.roupas==="object"?t.roupas:{};if(k)t.roupas[b]=k;else delete t.roupas[b];try{saveState();}catch(e){}
    sfx("level");try{window.hhWorld?.redraw?.();window.hhSitioScene?.refresh?.();}catch(e){}document.dispatchEvent(new CustomEvent("hh:roupa",{detail:dress(b)}));}
  function paint(){
    const c=TS().all.find(q=>q.id===cur),now=worn(cur),art=k=>`<i class="gr8-art"><i style="background-image:url(${TS().strip(k?`${cur}:${k}`:cur,"down")})"></i></i>`;
    root.innerHTML=`<div class="gr8-card" role="dialog" aria-modal="true" aria-labelledby="gr8T" style="--k:${esc(c.color)}"><header><h2 id="gr8T">Armário: ${esc(c.n)}</h2><button type="button" data-gr="x" aria-label="Fechar">✕</button></header>
      ${mine?"":`<p>Estas roupas são de ${esc(c.n)}. Dá para olhar, mas só ${esc(c.n)} veste.</p>`}
      <div class="gr8-list">${["",...list(cur)].map(k=>mine?`<button type="button" data-gr="w" data-v="${k}" aria-pressed="${now===k}">${art(k)}<b>${NAME[k]}</b><small>${now===k?"Vestindo":"Vestir"}</small></button>`:`<div>${art(k)}<b>${NAME[k]}</b></div>`).join("")}</div>
      ${mine&&opt.swap?`<button type="button" class="gr8-swap" data-gr="swap">Trocar de personagem</button>`:""}</div>`;
  }
  /* id = de quem é o armário; me = o personagem de quem está olhando */
  function open(id,o={}){
    id=base(id);if(!TS()?.all.some(q=>q.id===id)||!list(id).length)return false;
    if(!root){root=document.createElement("div");root.className="gr8";root.hidden=true;document.body.append(root);
      root.addEventListener("click",e=>{e.stopPropagation();if(e.target===root)return close();const b=e.target.closest("[data-gr]");if(!b)return;const a=b.dataset.gr;
        if(a==="x")close();else if(a==="swap"){const f=opt.swap;close();f();}else if(a==="w"){wear(cur,b.dataset.v);paint();root.querySelector(`[data-gr=w][data-v="${b.dataset.v}"]`)?.focus();}});}
    cur=id;opt=o;mine=o.me===undefined||base(o.me)===id;back=document.activeElement;TS().loadPoses?.();try{window.hhWorld?.stop?.();}catch(e){}paint();root.hidden=false;sfx("page");at=performance.now();(root.querySelector('[aria-pressed="true"]')||root.querySelector("[data-gr]"))?.focus();return true;
  }
  function close(){if(!root||root.hidden)return;root.hidden=true;root.innerHTML="";sfx("cancel");try{opt.done?.();back?.focus?.({preventScroll:true});}catch(e){}}
  /* com o armário aberto, as teclas não andam com o boneco */
  for(const ev of ["keydown","keyup"])window.addEventListener(ev,e=>{
    if(!root||root.hidden)return;e.stopImmediatePropagation();if(ev==="keyup")return;if(e.timeStamp<=at||e.repeat&&!/^(Arrow|Tab)/.test(e.key)){e.preventDefault();return;}/* a tecla que abriu o armário não conta aqui dentro */
    const L=[...root.querySelectorAll("button")],i=L.indexOf(document.activeElement);
    if(e.key==="Escape"){e.preventDefault();close();}else if(e.key==="Tab"||/^Arrow/.test(e.key)){e.preventDefault();const d=e.key==="Tab"?(e.shiftKey?-1:1):/Left|Up/.test(e.key)?-1:1;L[(i+d+L.length)%L.length]?.focus();}
    else if(/^[zZ]$/.test(e.key)){e.preventDefault();document.activeElement?.click?.();}},true);
  window.hhRoupa={open,close,dress,base,worn,wear,list,get on(){return !!root&&!root.hidden;}};
})();
