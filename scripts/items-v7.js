/* ============================================================
   V7 — 🎒 Mochila (área de itens)
   Uma tela só para os itens, aberta pela página 01 (botão 🎒 MOCHILA e
   pelo item segurado da aba INFO). A janela é uma mochila aberta: bolsos
   com zíper à esquerda, espaços com os itens no meio e a Equipe à direita,
   para arrastar o item até o Pokémon. Junta tudo o que estava espalhado:
   • Bolsa: o que você tem (Bolsa de combate + inventário do treinador),
     por categoria, com busca e o efeito "lido" de cada item;
   • Equipe: o item segurado de cada Pokémon, para trocar ou tirar;
   • Loja de Altamuralha: a primeira cidade grande vende quase todos os
     itens oficiais (menos Master Ball, itens-chave e afins), 25% mais caro;
   • Itemdex: o catálogo inteiro para consultar.
   O efeito de cada item é interpretado por item-rules-v7.js (o mesmo
   leitor que faz o item funcionar nas batalhas da Arena).
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined"||!window.hhItemRules)return;
  const R=window.hhItemRules;
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const toast=t=>{try{showToast(t);}catch(e){}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const save=()=>{try{debouncedSave();}catch(e){try{saveState();}catch(_){}}};
  const cur=()=>{try{return current;}catch(e){return null;}};
  const CAT=()=>typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG:new Map();
  const sprite=slug=>{try{return slug?pokeApiItemSpriteUrl(slug):"";}catch(e){return "";}};
  const money=()=>{try{return Math.max(0,Number(ensureTrainerData().money||0));}catch(e){return 0;}};
  const fmtMoney=n=>`${Number(n||0).toLocaleString("pt-BR")}₽`;
  const officialOf=name=>{try{const o=officialItemByQuery(name);return o?.apiName?CAT().get(o.apiName)||o:null;}catch(e){return null;}};
  const inv=()=>{try{const t=ensureTrainerData();t.inventory=t.inventory||{};t.inventory.items=Array.isArray(t.inventory.items)?t.inventory.items:[];return t.inventory;}catch(e){return {items:[]};}};

  /* ---------- Ícones em pixel art (16×16) ----------
     Os da Mochila são desenhados aqui; os outros vêm do inventário do
     treinador (window.hhInvPx: poção, gema, Poké Ball, carrinho…). */
  const PAL={o:"#1b1d2a",R:"#e0393e",r:"#a8222a",Y:"#ffd23f",y:"#d9961a",W:"#fff6dc",G:"#7a5a3a",B:"#3b6fd8",b:"#234a9e",P:"#f4efe0",p:"#cfc6a8",S:"#dfe5f0",s:"#8a93a8",H:"#a0703a",L:"#43c17a",l:"#2d8a4a"};
  const ICONS={
    disc:["................",".....oooooo.....","...ooBBBBBBoo...","..oBBBBBBBBBBo..","..oBWWBBBBBBBo..",".oBBWBBoooBBBBo.",".oBBBBoYYoBBBBo.",".oBBBBoYYoBBBBo.",".oBBBBBooBBBBBo.",".oBBBBBBBBBBBbo.","..oBBBBBBBBBbo..","..oBBBBBBBBbbo..","...oobbbbbboo...",".....oooooo.....","................","................"],
    gift:["................","....oo....oo....","...oRRo..oRRo...","....oRRooRRo....","..oooooooooooo..","..oRRRRYYRRRRo..","..oRRRRYYRRRRo..","..oooooooooooo..","...oRRRYYRRRo...","...oRRRYYRRRo...","...oRRRYYRRRo...","...oRRRYYRRRo...","...orrrYYrrro...","...oooooooooo...","................","................"],
    bag:["................",".....oooooo.....","....oGGGGGGo....","....oGo..oGo....","..oooooooooooo..",".oRWRRRRRRRRRro.",".oWRRRRRRRRRRro.",".oRRRRRRRRRRRro.",".oooooooooooooo.",".oRRoYYYYYYoRro.",".oRRoYWWyyYoRro.",".oRRoYyyyyYoRro.",".oRRooooooooRro.",".orRRRRRRRRRRro.","..orrrrrrrrrro..","...oooooooooo..."],
    book:["................","...ooooooooooo..","..oBBBBBBBBBBpo.","..oBWBBBBBBBBpo.","..oBBBYYYYBBBpo.","..oBBBYooYBBBpo.","..oBBBYYYYBBBpo.","..oBBBBBBBBBBpo.","..oBBBBBBBBBBpo.","..oBBBBBBBBBBpo.","..obbbbbbbbbbpo.","..oPPPPPPPPPPPo.","..opppppppppppo.","...ooooooooooo..","................","................"],
    sword:["................","............oo..","...........oSso.","..........oSso..",".........oSso...","........oSso....",".......oSso.....","......oSso......","..oo.oSso.......","..oYoSso........","...oYso.........","...oHYYo........","..oHo.oYo.......",".oHo...oo.......",".oo.............","................"],
    spark:["................",".......o........","......oYo.......","......oYo.......",".....oYWYo......","..oooYWWWYooo...",".oYYYWWWWWYYYo..","..oooYWWWYooo...",".....oYWYo......","......oYo.......","......oYo.......",".......o........","................","................","................","................"],
    berry:["................",".......oo.oo....","......oLLoLLo...",".......oLLlo....",".....oooooooo...","....oRRRRRRRRo..","...oRWWRRRRRRro.","...oRWRRRRRRRro.","...oRRRRRRRRRro.","...oRRRRRRRRRro.","...oRRRRRRRRrro.","....oRRRRRRrro..",".....orrrrrro...","......oooooo....","................","................"]
  };
  const icoCache=new Map();
  function ico(name,cls="it7-px"){
    const k=name+"|"+cls;if(icoCache.has(k))return icoCache.get(k);
    if(name==="zgem"){const s=`<img class="${cls}" src="assets/items/z/electric.png?v=1" alt="">`;icoCache.set(k,s);return s;}
    if(name==="bag"&&window.hhIcons){const s=window.hhIcons.svg("bag",16,cls);icoCache.set(k,s);return s;}
    const rows=ICONS[name];let out="";
    if(rows){
      let rects="";rows.forEach((row,y)=>{let x=0;while(x<16){const ch=row[x];if(!PAL[ch]){x++;continue;}let w=1;while(x+w<16&&row[x+w]===ch)w++;rects+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PAL[ch]}"/>`;x+=w;}});
      out=`<svg class="${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
    }else if(typeof window.hhInvPx==="function")out=window.hhInvPx(name,cls)||"";
    if(out)icoCache.set(k,out);
    return out||`<i class="${cls}">📦</i>`;
  }
  const GROUP_ICO={all:"bag",heal:"potion",status:"spark",battle:"sword",held:"gem",berry:"berry",ball:"ball",power:"zgem",evo:"shard",other:"box"};

  /* ---------- Categorias ---------- */
  const GROUPS=[["all","Tudo","🎒"],["heal","Cura","🧪"],["status","Status","✨"],["battle","Batalha","⚔"],["held","Segurados","💎"],["berry","Bagas","🍒"],["ball","Poké Balls","◓"],["power","Mega e Z","💠"],["evo","Evolução e TMs","🧬"],["other","Outros","📦"]];
  function groupOf(it){
    const c=String(it.category||""),slug=String(it.apiName||""),d=String(it.description||it.desc||"");
    if(/^(mega-stones|z-crystals)$/.test(c)||window.hhZ?.info(it))return "power";
    if(/balls$/.test(c)||/-ball$/.test(slug)||it.invCat==="balls")return "ball";
    if(/-berry$/.test(slug)||/berr(y|ies)/i.test(it.name||""))return "berry";
    if(/^(healing|revival|pp-recovery)$/.test(c)||/(Cura|Restaura|Recupera)\s+\d+\s*HP|Reviv|Cura totalmente/i.test(d)&&!/^(Segurad|Fóssil)/.test(d))return "heal";
    if(c==="status-cures"||/^Cura (?:Poison|Burn|Sleep|Freeze|Paralysis|todos)/i.test(d))return "status";
    if(/^(stat-boosts|miracle-shooter|flutes)$/.test(c)||/^Na batalha/i.test(d))return "battle";
    if(/^Segurad/.test(d)||/^(held-items|choice|type-enhancement|plates|jewels|type-protection|bad-held-items|species-specific|scarves|memories|in-a-pinch)$/.test(c)||it.invCat==="held")return "held";
    if(/^(evolution|all-machines|tera-shard)$/.test(c)||/^(Ensina|Evolução)/.test(d))return "evo";
    return "other";
  }
  const read=it=>R.interpret({name:it.name,description:it.description||it.desc||"",automation:it.automation||null,category:it.category,apiName:it.apiName,fx:it.fx||null});
  /* ---------- itens personalizados ----------
     O efeito de um item feito pela mesa fica em item.fx (escolhido na Mochila)
     e vai junto quando um Pokémon segura o item (p.itemMemory). */
  const low=s=>String(s||"").trim().toLowerCase();
  const customInv=name=>inv().items.find(i=>low(i.name)===low(name));
  function recordOf(p,name){
    name=String(name||"").trim();if(!name)return null;
    const off=officialOf(name),mem=(p?.itemMemory||[]).find(r=>low(r.name)===low(name)),ci=customInv(name);
    if(off&&!mem?.fx&&!ci?.fx)return {...off,name};
    return {name,description:String(mem?.description||ci?.desc||off?.description||""),fx:mem?.fx||ci?.fx||null,automation:off?.automation||null,apiName:off?.apiName||"",icon:ci?.icon||mem?.icon||"",custom:!off};
  }
  /* Receptáculo: troca o tipo secundário enquanto o Pokémon segura o item e
     devolve os tipos originais quando o item sai. */
  const nt=t=>{try{return normalizeTypeName(t)||"";}catch(e){return String(t||"");}};
  function reconcile(p){
    if(!p)return false;
    const r=String(p.heldItem||"").trim()?recordOf(p,p.heldItem):null;
    const vt=r?(R.vesselOf(r)||read(r).battle.vessel||null):null;
    if(vt){
      if(!p.vessel||!Array.isArray(p.vessel.base))p.vessel={base:[p.type1||"",p.type2||""],type:null};
      let want=R.vesselTypes(p.vessel.base.map(nt).filter(Boolean),vt);
      const now=[nt(p.type1),nt(p.type2)].filter(Boolean);
      if(p.vessel.type===vt&&JSON.stringify(now)!==JSON.stringify(want)){ // o tipo foi mudado à mão: vira a nova base
        p.vessel.base=[now[0]&&now[0]!==vt?now[0]:p.vessel.base[0],p.vessel.base[1]];want=R.vesselTypes(p.vessel.base.map(nt).filter(Boolean),vt);}
      p.vessel.type=vt;
      if(JSON.stringify(now)!==JSON.stringify(want)){p.type1=want[0]||"";p.type2=want[1]||"";return true;}
      return false;
    }
    if(p.vessel){const b=p.vessel.base||[];p.type1=b[0]||p.type1;p.type2=b[1]||"";delete p.vessel;return true;}
    return false;
  }
  let reconciling=false;
  function reconcileAll(){
    if(reconciling)return false;reconciling=true;let changed=false;
    try{for(const p of state.pokemon||[])if(reconcile(p))changed=true;}finally{reconciling=false;}
    if(changed){save();try{renderAll();}catch(e){}}
    return changed;
  }
  const TYPES_ALL=R.TYPES;
  const FX_STATS=[["atk","Attack"],["def","Defense"],["spa","Sp.Atk"],["spd","Sp.Def"],["spe","Speed"]];
  function fxEditor(fx,attrs){
    fx=fx||{};const opt=(v,l,cur)=>`<option value="${esc(v)}"${String(cur??"")===String(v)?" selected":""}>${esc(l)}</option>`;
    const num=(k,label,max=50,step=1)=>`<label><span>${label}</span><input type="number" min="0" max="${max}" step="${step}" data-fx="${k}" value="${Number(fx[k])||""}" placeholder="0"></label>`;
    return `<details class="it7-fxed"${ui.fxOpen?" open":""}><summary>⚙ Efeito em batalha <small>item personalizado · funciona na Arena</small></summary>
      <div class="it7-fxgrid">
        <label class="w2"><span>🏺 Receptáculo: o tipo secundário vira</span><select data-fx="vessel">${opt("","Nenhum",fx.vessel)}${TYPES_ALL.map(t=>opt(t,t,fx.vessel)).join("")}</select></label>
        ${num("auraAcc","🌑 Em campo: inimigos −N de Precisão",50,5)}
        ${num("foeAcc","🌫 Inimigos −N de Precisão contra quem segura",50,5)}
        ${num("acc","👁 +N de Precisão nos golpes",50,5)}
        ${num("crit","🎯 Crítico +N estágios",3)}
        <label><span>📈 Atributo</span><select data-fx="stat">${opt("","Nenhum",fx.stat)}${FX_STATS.map(([k,l])=>opt(k,l,fx.stat)).join("")}</select></label>
        <label><span>× quanto</span><select data-fx="statX">${[1.1,1.2,1.3,1.5,2].map(x=>opt(x,`×${String(x).replace(".",",")}`,fx.statX||1.5)).join("")}</select></label>
        <label><span>🔥 +dados da QD no tipo</span><select data-fx="qdType">${opt("","Nenhum",fx.qdType)}${TYPES_ALL.map(t=>opt(t,t,fx.qdType)).join("")}</select></label>
        ${num("qdN","quantos dados",3)}
        ${num("allQD","⚔ +dados da QD em todos os golpes",3)}
        <label><span>💚 Cura por rodada</span><select data-fx="endHeal">${[["","Nada"],[1/16,"1/16 do HP"],[1/8,"1/8 do HP"],[1/4,"1/4 do HP"]].map(([v,l])=>opt(v,l,fx.endHeal)).join("")}</select></label>
      </div>
      <div class="it7-fxbar"><button type="button" class="it7-btn go" data-it="fxsave" ${attrs}>Salvar efeito</button><small>Vale para todo mundo que tiver ou segurar esse item.</small></div></details>`;
  }
  function readFx(scope){
    const fx={};scope.querySelectorAll("[data-fx]").forEach(el=>{const k=el.dataset.fx,v=el.value;if(v===""||v==null)return;
      if(["vessel","stat","qdType"].includes(k))fx[k]=v;else{const n=Number(v);if(n>0)fx[k]=n;}});
    if(!fx.stat)delete fx.statX;if(!fx.qdType)delete fx.qdN;if(fx.qdType&&!fx.qdN)fx.qdN=1;
    return fx;
  }
  function saveFx(name,fx){
    const has=Object.keys(fx).length>0;
    for(const i of inv().items)if(low(i.name)===low(name)){if(has)i.fx=fx;else delete i.fx;}
    for(const p of state.pokemon||[])for(const r of p.itemMemory||[])if(low(r.name)===low(name)){if(has)r.fx=fx;else delete r.fx;}
    reconcileAll();save();try{renderAll();}catch(e){}
  }
  const canHold=it=>{const g=groupOf(it);return g==="held"||g==="berry"||read(it).held;};

  /* ---------- O que o treinador tem ---------- */
  /* mesma arte do Inventário de Viagem: ícone em pixel art próprio, sprite salvo no item (TMs) ou o oficial */
  function artOf(i,off){
    const a=window.hhTrainerInventory?.art?.(i)||{};
    const slug=off?.apiName||a.sprite||(i.tm?.type?`tm-${low(i.tm.type)}`:"");
    return {pix:a.pix||"",img:slug?sprite(slug):""};
  }
  function owned(){
    const out=[];
    try{initializeUnifiedBagInventory();}catch(e){}
    for(const [slug,q] of Object.entries(state.combatBag||{})){
      const n=Math.floor(Number(q||0));if(n<=0)continue;
      const it=CAT().get(slug);if(!it)continue;
      out.push({id:"bag:"+slug,src:"bag",slug,qty:n,name:it.name,description:it.description,automation:it.automation,category:it.category,apiName:slug,img:sprite(slug)});
    }
    for(const i of inv().items){
      if(!(Number(i.qty)>0))continue;
      const off=officialOf(i.name);
      out.push({id:"inv:"+i.id,src:"inv",invId:i.id,qty:Number(i.qty),name:i.name,fx:off?null:(i.fx||null),custom:!off,
        description:off?.description&&/^(held|consumables|balls)$/.test(i.category)?off.description:(i.desc||""),
        automation:off?.automation||null,category:off?.category||"",apiName:off?.apiName||"",invCat:i.category,icon:i.icon,tm:i.tm||null,...artOf(i,off)});
    }
    return out.sort((a,b)=>a.name.localeCompare(b.name));
  }

  /* ---------- Ações ---------- */
  function addHeldBack(name,p){
    if(!name)return;
    const off=officialOf(name);const mem=(p?.itemMemory||[]).find(r=>low(r.name)===low(name));
    if(off?.apiName&&typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(off.apiName)){setBagQuantity(off.apiName,bagQuantity(off.apiName)+1,{render:false,save:false});return;}
    const I=inv();const ex=I.items.find(i=>String(i.name).toLowerCase()===String(name).toLowerCase());
    if(ex)ex.qty=Number(ex.qty||0)+1;
    else I.items.push({id:"it"+Math.random().toString(36).slice(2,9),name,icon:mem?.icon||"💎",category:"held",qty:1,price:Number(off?.cost||0),desc:off?.description||mem?.description||"",...(mem?.fx&&!off?{fx:mem.fx}:{})});
  }
  function spend(entry){
    if(entry.src==="bag"){const q=bagQuantity(entry.slug);if(q<=0)return false;setBagQuantity(entry.slug,q-1,{render:false,save:false});return true;}
    const it=inv().items.find(i=>i.id===entry.invId);if(!it||!(it.qty>0))return false;it.qty-=1;return true;
  }
  function giveTo(p,entry){
    if(!p||!entry)return;
    // cristal Z vai para o encaixe Z, sem ocupar o item segurado
    const zc=window.hhZ?.info(entry.apiName||entry.name);
    if(zc){
      if(!window.hhZ.fits(p,zc)){toast(`${zc.name} só funciona com a espécie dele.`);return;}
      if(!spend(entry)){toast("Você não tem mais esse item.");return;}
      try{ensureGimmicks(p);}catch(e){}
      const old=window.hhZ.info(p.gimmicks?.zMove?.crystal);if(old)addHeldBack(old.name,p);
      window.hhZ.set(p,zc);try{renderAll();}catch(e){}save();sfx("coin");
      toast(`${p.name} recebeu o ${zc.name}${old?`. ${old.name} voltou para a Mochila`:""}.`);return;
    }
    const ci=entry.src==="inv"?inv().items.find(i=>i.id===entry.invId):null;
    if(!spend(entry)){toast("Você não tem mais esse item.");return;}
    const prev=String(p.heldItem||"").trim();
    if(prev)addHeldBack(prev,p);
    p.heldItem=entry.name;
    // item personalizado: o Pokémon guarda o texto e o efeito (para a ficha e a Arena)
    if(ci&&!entry.apiName){p.itemMemory=Array.isArray(p.itemMemory)?p.itemMemory:[];const data={name:entry.name,description:ci.desc||"",custom:true,icon:ci.icon||"",...(ci.fx?{fx:ci.fx}:{})};
      const rec=p.itemMemory.find(r=>low(r.name)===low(entry.name));if(rec){Object.assign(rec,data);if(!ci.fx)delete rec.fx;}else p.itemMemory.push({id:"im"+Math.random().toString(36).slice(2,9),...data});}
    try{if(entry.apiName&&p===cur())registerOfficialItem(entry.apiName,{equip:true});}catch(e){}
    p.heldItem=entry.name;
    const vt0=reconcile(p)&&p.vessel?.type;
    try{renderAll();}catch(e){}
    save();sfx("select");
    toast(`💎 ${p.name} agora segura ${entry.name}${prev?` · ${prev} voltou para a Mochila`:""}${vt0?` · 🏺 agora é ${[p.type1,p.type2].filter(Boolean).join("/")}`:""}.`);
  }
  function takeFrom(p){
    const prev=String(p?.heldItem||"").trim();if(!prev)return;
    addHeldBack(prev,p);p.heldItem="";reconcile(p);
    try{renderAll();}catch(e){}
    save();sfx("select");toast(`${prev} voltou para a Mochila.`);
  }
  function takeZ(p){
    const c=window.hhZ?.info(p?.gimmicks?.zMove?.crystal);if(!c)return;
    addHeldBack(c.name,p);window.hhZ.set(p,null);try{renderAll();}catch(e){}save();sfx("select");toast(`${c.name} voltou para a Mochila.`);
  }
  const specOf=e=>{try{const it=BAG_CONSUMABLE_BY_SLUG.get(e.src==="bag"?e.slug:window.hhVitaminas?.slugDe(e.apiName)||e.apiName);return it?bagItemUseSpec(it):null;}catch(err){return null;}};
  /* itens de atributo e doces mexem na tela da ficha: só no Pokémon aberto */
  const REMOTE=/^(heal|full|cure|revive|vitamina|ppg)/;
  const usableIn=e=>{const s=(e?.src==="bag"||e?.src==="inv")&&groupOf(e)!=="ball"?specOf(e):null;return s&&s.kind!=="capture"?s:null;};
  /* usos fora da cura: Natures, Tera, Ability, evolução, Repel, adubo… (itens-uso-v8.js) */
  const IU=()=>window.hhItensUso,itemCat=e=>CAT().get(e?.apiName||e?.slug),usoDe=e=>(e?.src==="bag"||e?.src==="inv")&&!e.fx&&IU()?.spec(e.apiName||e.slug,itemCat(e))||null,naLuta=e=>!!IU()?.arena(e?.apiName||e?.slug);
  const comoEsta=(x,q)=>q.kind==="nature"?x.natureName||"Sem Nature":q.kind==="tera"?`Tera ${x.gimmicks?.tera?.choice||x.type1||"—"}`:q.kind==="ability"?x.abilityName||"—":q.kind==="corta"?hhVitaminas.resumo(x,q):/^(cortaTudo|tampa|tampaOuro)$/.test(q.kind)?`${hhVitaminas.soma(x)}/${hhVitaminas.TOTAL}`:"";
  const HARD=["Paralisado","Dormindo","Envenenado","Queimado","Confuso","Congelado","Toxic","Deep Burn"];
  /* este Pokémon precisa deste item agora? */
  function needs(p,spec){
    if(!spec)return false;const hp=Number(p.currentHp??p.maxHp??0),mx=Math.max(1,Number(p.maxHp||1)),c=(p.conditions||[]).filter(x=>HARD.includes(x));
    if(/^revive/.test(spec.kind))return hp<=0;
    if(hp<=0)return false;
    if(spec.kind==="fullRestore")return hp<mx||c.length>0;
    if(/^heal/.test(spec.kind))return hp<mx;
    if(spec.kind==="cureAll")return c.length>0;
    if(spec.kind==="cureCondition")return c.includes(spec.condition)||spec.condition==="Queimado"&&c.includes("Deep Burn")||spec.condition==="Envenenado"&&c.includes("Toxic");
    return false;
  }
  function useOn(entry,p=cur()){
    const now=cur();if(!p||!entry)return false;
    let slug=entry.src==="bag"?entry.slug:window.hhVitaminas?.slugDe(entry.apiName)||entry.apiName;
    if(!slug||typeof BAG_CONSUMABLE_BY_SLUG==="undefined"||!BAG_CONSUMABLE_BY_SLUG.has(slug)){toast("Esse item não tem uso automático: aplique o efeito com o Mestre.");return false;}
    if(p!==now&&!REMOTE.test(specOf(entry)?.kind||"")){toast(`Para usar ${entry.name} em ${p.name}, abra a ficha dele primeiro.`);return false;}
    // item do inventário do treinador: passa 1 unidade para a Bolsa e usa por lá
    let moved=false;
    if(entry.src==="inv"){if(!spend(entry))return false;setBagQuantity(slug,bagQuantity(slug)+1,{render:false,save:false});moved=true;}
    const before=bagQuantity(slug);
    // useBagItem age no Pokémon aberto: troca só durante a chamada
    try{current=p;useBagItem(slug);}catch(e){console.error(e);}finally{current=now;}
    const ok=bagQuantity(slug)<before;
    if(ok){const L=log();L.unshift({id:"lg"+Math.random().toString(36).slice(2,9),at:Date.now(),name:entry.name,api:slug,src:"bag",qty:before-bagQuantity(slug),reason:"usado",note:`em ${p.name}`,snap:null});if(L.length>80)L.length=80;}
    if(moved&&!ok){setBagQuantity(slug,bagQuantity(slug)-1,{render:false,save:false});const it=inv().items.find(i=>i.id===entry.invId);if(it)it.qty+=1;}
    try{renderAll();}catch(e){}
    save();return ok;
  }
  const INV_CAT={ball:"balls",heal:"consumables",status:"consumables",battle:"consumables",held:"held",berry:"held",evo:"other",other:"other"};
  /* Item oficial (Itemdex) entra sempre no mesmo lugar, venha de qual loja vier:
     consumível/Poké Ball na Bolsa, o resto no Inventário com o nome do Itemdex. */
  const inBag=api=>typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(api);
  function addOfficial(api,n=1,extra={}){
    const item=CAT().get(api);if(!item||!(n>0))return null;
    if(inBag(api)){setBagQuantity(api,bagQuantity(api)+n,{render:false,save:false});return {src:"bag",api};}
    const I=inv();const ex=I.items.find(i=>String(i.name).toLowerCase()===String(item.name).toLowerCase());
    if(ex){ex.qty=Number(ex.qty||0)+n;return {src:"inv",id:ex.id,api};}
    const g=groupOf(item),ic=item.category==="spelunking"?"exploration":(INV_CAT[g]||"other");
    const it={id:"it"+Math.random().toString(36).slice(2,9),name:item.name,icon:ic==="held"?"💎":ic==="balls"?"ball:poke":"📦",category:ic==="consumables"&&!/^(heal|status|battle)$/.test(g)?"other":ic,qty:n,price:Number(extra.price||item.cost||0),desc:item.description||"",sprite:api,...(extra.shopId?{shopId:extra.shopId}:{})};
    I.items.push(it);return {src:"inv",id:it.id,api};
  }
  function ownedQty(api){
    const item=CAT().get(api);if(!item)return 0;
    if(inBag(api))return bagQuantity(api);
    return inv().items.filter(i=>String(i.name).toLowerCase()===String(item.name).toLowerCase()).reduce((a,i)=>a+Number(i.qty||0),0);
  }
  /* Saídas: o que saiu da Mochila (usado, perdido, dado…) fica registrado e pode voltar */
  const REASONS=[["descartado","Descartei","✕"],["vendido","Vendi","₽"],["usado","Usei","✓"],["perdido","Perdi","✕"],["dado","Dei / troquei","🤝"],["outro","Outro motivo","•"]];
  const RLAB=Object.fromEntries(REASONS.map(r=>[r[0],r]));
  function log(){const I=inv();if(!Array.isArray(I.log))I.log=[];return I.log;}
  function removeEntry(entry,n,reason,note=""){
    if(!entry||!(n>0))return 0;
    let took=0;
    if(entry.src==="bag"){const q=bagQuantity(entry.slug);took=Math.min(q,n);if(!took)return 0;setBagQuantity(entry.slug,q-took,{render:false,save:false});}
    else{const it=inv().items.find(i=>i.id===entry.invId);if(!it)return 0;took=Math.min(Number(it.qty||0),n);if(!took)return 0;it.qty=Number(it.qty)-took;
      if(it.qty<=0&&!it.rest&&!it.backpack)inv().items=inv().items.filter(x=>x!==it);
      entry.snap=JSON.parse(JSON.stringify({...it,qty:0}));}
    const L=log();
    L.unshift({id:"lg"+Math.random().toString(36).slice(2,9),at:Date.now(),name:entry.name,api:entry.apiName||entry.slug||"",src:entry.src,qty:took,reason,note:String(note||"").slice(0,80),snap:entry.snap||null});
    if(L.length>80)L.length=80;
    return took;
  }
  /* o efeito ficou no Pokémon (Vitamina, Pena, doces): o item não volta */
  const gastou=x=>x.reason==="vendido"||x.reason==="usado"&&(/^em /.test(x.note||"")&&(x.api==="rare-candy"||!!window.hhVitaminas?.spec(x.api))||!!x.note&&!!IU()?.spec(x.api,CAT().get(x.api))||x.note==="troca");
  function restore(id){
    const L=log();const e=L.find(x=>x.id===id);if(!e||gastou(e))return;
    if(e.src==="bag"&&e.api)setBagQuantity(e.api,bagQuantity(e.api)+e.qty,{render:false,save:false});
    else{const I=inv();const ex=I.items.find(i=>String(i.name).toLowerCase()===String(e.name).toLowerCase());
      if(ex)ex.qty=Number(ex.qty||0)+e.qty;
      else if(e.snap)I.items.push({...e.snap,id:"it"+Math.random().toString(36).slice(2,9),qty:e.qty});
      else if(e.api)addOfficial(e.api,e.qty);}
    L.splice(L.indexOf(e),1);
  }
  function buy(item,n=1){
    const unit=altPrice(item);if(!unit){toast("Esse item não é vendido aqui.");return;}
    const price=unit*n;
    const t=ensureTrainerData();
    if(money()<price){toast("Dinheiro insuficiente.");return;}
    t.money=money()-price;
    addOfficial(item.apiName,n,{price:unit,shopId:"altamuralha"});
    try{renderAll();}catch(e){}
    save();sfx("page");toast(`🛒 ${item.name} ×${n} por ${fmtMoney(price)}.`);
  }

  /* ---------- Loja de Altamuralha ----------
     Primeira cidade grande da região (loja de meio de jogo): vende boa parte do catálogo,
     25% mais caro que o preço base (itens baratos seguem uma curva a partir de 1.000₽). Fora da loja: Master Ball e outras bolas
     de captura garantida, itens-chave/de história, itens de eventos,
     doces de nível/EXP, Ability Patch, Bottle Caps, itens de valor (que só
     servem para vender) e materiais de jogos que a ficha não usa. */
  const ALT={id:"altamuralha",name:"Loja de Altamuralha",mult:1.25};
  const ALT_BLOCK_CAT=/^(plot-advancement|unused|event-items|data-cards|dynamax-crystals|tm-materials|picnic|sandwich-ingredients|curry-ingredients|all-mail|miracle-shooter|gameplay|loot|species-candies)$/;
  const ALT_BLOCK=new Set(["pp-up","pp-max","master-ball","cherish-ball","laorigin-ball","lastrange-ball","rare-candy","ability-patch","dynamax-candy","gold-bottle-cap","bottle-cap","max-mushrooms","wishing-piece","armorite-ore","dynite-ore","galarica-twig","pass-orb","blank-plate","sacred-ash"]);
  const BALL_PRICE={"safari-ball":600,"park-ball":600,"lapoke-ball":200,"lagreat-ball":600,"laultra-ball":800,"laheavy-ball":400,"laleaden-ball":800,"lagigaton-ball":1200,"lafeather-ball":300,"lawing-ball":600,"lajet-ball":1000,"dream-ball":1500,"beast-ball":3000,"premier-ball":200};
  function basePrice(it){
    const slug=String(it.apiName||""),c=String(it.category||""),cost=Number(it.cost||0),d=String(it.description||"");
    if(it.gm)return cost;
    if(BALL_PRICE[slug])return BALL_PRICE[slug];
    if(c==="apricorn-balls")return 1000;
    if(/-berry$/.test(slug)&&c!=="catching-bonus"){
      const b=read(it).battle;
      if(b.pinch?.healFrac||b.seHeal||b.hitRecoil)return 2000;
      if(b.pinch?.stage||b.pinch?.nextAcc||b.pinch?.nextFirst)return 2500;
      if(b.cure==="any")return 2000;
      if(b.resist)return 1500;
      if(b.cure||b.pinch?.healFlat||b.hitStage)return 600;
      return c==="effort-drop"?1000:300;
    }
    if(c==="mega-stones")return 30000;
    if(c==="z-crystals")return /^Segurado por/.test(d)?24000:16000;
    if(/-mask$/.test(slug))return 25000;
    if(slug==="legend-plate")return 20000;
    if(c==="species-specific"&&!cost)return 15000;
    if(c==="nature-mints")return 8000;
    if(/-wing$/.test(slug))return Math.max(cost,2000);// cinco Penas custam o mesmo que uma Vitamina
    if(slug==="ability-capsule")return 60000;
    if(/-mochi$/.test(slug))return slug==="fresh-start-mochi"?4000:6000;
    if(c==="vitamins")return Math.max(cost,1000);
    if(c==="choice")return Math.max(cost,5000);
    if(/^(held-items|bad-held-items)$/.test(c))return Math.max(cost,4000);
    if(/^(type-enhancement|plates|memories)$/.test(c))return Math.max(cost,2000);
    if(c==="jewels")return Math.max(cost,1500);
    if(c==="all-machines")return Math.min(cost||3000,10000);
    if(c==="evolution")return Math.max(cost||3000,2000);
    if(c==="flutes"||c==="collectibles"||c==="spelunking")return Math.max(cost,500);
    if(c==="training")return cost||3000;
    return Math.max(cost,100);
  }
  function altSells(it){
    if(it?.gm)return !!it.loja&&Number(it.cost)>0;
    if(!it?.apiName||ALT_BLOCK.has(it.apiName)||ALT_BLOCK_CAT.test(String(it.category||"")))return false;
    if(/-candy(-l|-xl)?$/.test(it.apiName))return false;
    // loja de meio de jogo: nada exclusivo de um Pokémon (Plates, Memories, Drives, Orbs, Mega Stones, Cristais Z exclusivos…)
    if(/^(plates|memories|species-specific|mega-stones)$/.test(String(it.category||"")))return false;
    if(/^Segurado por /.test(String(it.description||""))||read(it).battle.species?.length)return false;
    if(/^Item registrado no PokéAPI/.test(String(it.description||""))&&!/held|mega|z-crystal/.test(String(it.category||"")))return false;
    return true;
  }
  /* Mínimo de 1.000₽, mas sem achatar os baratos: abaixo de 2.000 de base o preço
     cresce devagar (1.000 + 75% da base), acima disso vale base +25%. Assim uma
     Poção nunca custa o mesmo que uma Super Poção. */
  function altCurve(b){return Math.round(Math.max(b*ALT.mult,1000+b*.75)/50)*50;}
  const priceCache=new Map();
  function altPrice(it){
    if(!it?.apiName)return Number(it?.cost||0);
    if(!priceCache.has(it.apiName))priceCache.set(it.apiName,altSells(it)?it.gm?it.cost:altCurve(basePrice(it)):0);
    const v=priceCache.get(it.apiName),d=window.hhCidades?.api?.desc?.()||0;return d&&v?Math.max(50,Math.round(v*(1-d)/50)*50):v;// estima da cidade: desconto na Loja dela
  }
  let shopCache=null;
  document.addEventListener("hh:itensgm",()=>{shopCache=null;priceCache.clear();if(ui.open)render();});
  /* item do Mestre que não está na Loja só aparece no Itemdex para quem já tem, para o Mestre ou pelo nome exato */
  const escondido=it=>{if(!it.gm||it.loja||window.hhGm?.isOn?.()||ownedQty(it.apiName)>0)return false;return low(ui.q)!==low(it.name);};
  function shopItems(){
    if(shopCache)return shopCache;
    shopCache=[...CAT().values()].filter(altSells)
      .sort((a,b)=>GROUPS.findIndex(g=>g[0]===groupOf(a))-GROUPS.findIndex(g=>g[0]===groupOf(b))||altPrice(a)-altPrice(b)||a.name.localeCompare(b.name));
    return shopCache;
  }

  /* ---------- Tela ---------- */
  const PREF=(()=>{try{return JSON.parse(localStorage.getItem("hh_it8")||"{}")||{};}catch(e){return {};}})();
  const setPref=o=>{Object.assign(PREF,o);try{localStorage.setItem("hh_it8",JSON.stringify(PREF));}catch(e){}};
  const SORTS=[["cat","Por bolso"],["name","Nome"],["qty","Quantidade"]];
  const pins=()=>{const I=inv();if(!Array.isArray(I.pins))I.pins=[];return I.pins;};
  const pinned=e=>pins().includes(low(e.name));
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const small=()=>matchMedia("(max-width:760px)").matches;
  let ui={open:false,tab:"bag",group:"all",q:"",sel:null,page:1,mode:"use"},pour=true;
  let box=null;
  function ensure(){
    if(box)return box;
    box=document.createElement("div");box.className="it7";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Mochila");
    document.body.appendChild(box);
    box.addEventListener("click",onClick);
    box.addEventListener("input",e=>{const f=e.target.closest("[data-it-form=create]");if(!f)return;const fd=new FormData(f);ui.draft={...ui.draft,name:fd.get("name"),icon:fd.get("icon"),qty:fd.get("qty"),category:fd.get("category"),desc:fd.get("desc"),fx:readFx(f)};
      const n=f.querySelector(".it7-name"),ic=f.querySelector(".it7-newico");if(n)n.textContent=ui.draft.name||"Novo item";if(ic)ic.textContent=ui.draft.icon||"💎";});
    box.addEventListener("submit",e=>{const f=e.target.closest("[data-it-form=create]");if(!f)return;e.preventDefault();
      const fd=new FormData(f),name=String(fd.get("name")||"").trim();if(!name){toast("Dê um nome ao item.");return;}
      const fx=readFx(f),I=inv(),ex=I.items.find(i=>low(i.name)===low(name)&&!officialOf(name));const qty=Math.max(1,Math.min(99,Number(fd.get("qty"))||1));
      const data={name,icon:String(fd.get("icon")||"💎").slice(0,4),category:String(fd.get("category")||"held"),desc:String(fd.get("desc")||"").trim(),price:0,...(Object.keys(fx).length?{fx}:{})};
      let id;if(ex){Object.assign(ex,data);ex.qty=Number(ex.qty||0)+qty;id=ex.id;}else{id="it"+Math.random().toString(36).slice(2,9);I.items.push({id,qty,...data});}
      if(Object.keys(fx).length)saveFx(name,fx);
      ui.create=false;ui.draft={};ui.group="all";ui.q="";ui.sel="inv:"+id;save();try{renderAll();}catch(err){}sfx("level");toast(`＋ ${name} criado e guardado na Mochila.`);render();});
    box.addEventListener("submit",e=>{const ext=(window.hhItemsTabs||[]).find(t=>t.key===ui.tab);if(ext?.onSubmit){e.preventDefault();ext.onSubmit(e);}});
    box.addEventListener("input",e=>{const ext=(window.hhItemsTabs||[]).find(t=>t.key===ui.tab);if(ext?.onInput&&!e.target.matches("[data-it=q]")){ext.onInput(e);return;}if(e.target.matches("[data-it=q]")){ui.q=e.target.value;ui.page=1;renderList();}});
    box.addEventListener("change",e=>{if(e.target.matches("[data-it=sort]")){setPref({sort:e.target.value});pour=true;renderList();}else if(e.target.matches("[data-it=buyn]")){ui.buyN=Math.max(1,Math.min(99,Number(e.target.value)||1));renderDetail();}});
    box.addEventListener("click",e=>{if(ui.dye&&!e.target.closest(".bg-dye,[data-it=dye]")){ui.dye=false;box.querySelector(".bg-dye")?.remove();box.querySelector("[data-it=dye]")?.setAttribute("aria-expanded","false");}},true);
    bindDrag(box);bindKeys(box);
    return box;
  }
  function open(tab){ensure();ui.open=true;if(tab)ui.tab=tab;box.hidden=false;box.classList.remove("settled");clearTimeout(box._st);box._st=setTimeout(()=>box.classList.add("settled"),900);pour=true;document.body.classList.add("it7-open");sfx("page");render();setTimeout(()=>{if(!small())box.querySelector("[data-it=q]")?.focus({preventScroll:true});},60);}
  function close(){if(!box)return;ui.open=false;box.hidden=true;document.body.classList.remove("it7-open");}
  document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!ui.open)return;if(ui.dye){ui.dye=false;render();return;}if(small()&&(ui.sel||ui.create)){ui.sel=null;ui.create=false;render();}else close();});

  function tagChips(r,max=6){return r.tags.slice(0,max).map(t=>`<span class="it7-tag ${esc(t.kind)}">${esc(t.icon)} ${esc(t.label)}</span>`).join("");}
  function fallbackIco(e){if(e.tm||/^TM /.test(e.name||""))return ico("disc");if(e.custom&&e.icon&&!/^(px:|ball:|💎|📦)/.test(e.icon))return `<span class="it8-emoji">${esc(e.icon)}</span>`;const m=/^px:(\w+)/.exec(e.icon||"");if(m&&typeof window.hhInvPx==="function"&&window.hhInvPx(m[1]))return ico(m[1]);if(/^ball:/.test(e.icon||""))return ico("ball");return ico(GROUP_ICO[e.src?groupOf(e):"held"]||"box");}
  function face(e,size=40){if(e.pix&&window.hhIcons?.has?.(e.pix))return `<span class="it7-fb">${window.hhIcons.svg(e.pix,size,"it7-px")}</span>`;const fb=fallbackIco(e);return e.img?`<img src="${esc(e.img)}" alt="" width="${size}" height="${size}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="it7-fb" hidden>${fb}</span>`:`<span class="it7-fb">${fb}</span>`;}

  function listData(){
    if(ui.tab==="bag")return owned();
    if(ui.tab==="shop")return shopItems().map(it=>({id:"shop:"+it.apiName,src:"shop",name:it.name,description:it.description,automation:it.automation,category:it.category,apiName:it.apiName,cost:altPrice(it),img:sprite(it.apiName),item:it}));
    if(ui.tab==="dex")return [...CAT().values()].filter(it=>!escondido(it)&&(PREF.colecao||!IU()?.semUso(it)||low(ui.q)===low(it.name))).map(it=>({id:"dex:"+it.apiName,src:"dex",name:it.name,description:it.description,automation:it.automation,category:it.category,apiName:it.apiName,cost:altPrice(it),img:sprite(it.apiName),item:it}));
    return [];
  }
  function filtered(){
    const q=ui.q.trim().toLowerCase();
    const L=listData().filter(e=>(ui.group==="all"||groupOf(e)===ui.group)&&(!q||`${e.name} ${e.description||""}`.toLowerCase().includes(q)));
    const how=PREF.sort||"cat",gi=e=>GROUPS.findIndex(g=>g[0]===groupOf(e)),pin=ui.tab==="bag"?e=>pinned(e)?0:1:()=>0;
    if(how==="name")L.sort((a,b)=>a.name.localeCompare(b.name));
    else if(how==="qty"&&ui.tab==="bag")L.sort((a,b)=>b.qty-a.qty||a.name.localeCompare(b.name));
    else L.sort((a,b)=>pin(a)-pin(b)||gi(a)-gi(b)||(ui.tab==="shop"?a.cost-b.cost:0)||a.name.localeCompare(b.name));
    return L;
  }
  function render(){
    ensure();
    const p=cur();
    const extra=(window.hhItemsTabs||[]);
    const tabs=[["bag","bag","Bolsa","O que você tem"],["team","gem","Equipe","Itens segurados"],["shop","cart","Loja","Altamuralha"],["dex","book","Itemdex","Todos os itens"],...extra.map(t=>[t.key,t.icon,t.label,t.sub]),["out","box","Saídas","Usados e perdidos"]];
    const ext=extra.find(t=>t.key===ui.tab),shelf=!ext&&ui.tab!=="team"&&ui.tab!=="out";
    const all=shelf?listData():[];
    const count=k=>k==="all"?all.length:all.filter(e=>groupOf(e)===k).length;
    // o redesenho não pode perder a rolagem nem o foco
    const keep=[".it7-list",".it7-detail",".it7-body"].map(q=>[q,box.querySelector(q)?.scrollTop||0]),f=box.contains(document.activeElement)?document.activeElement:null;
    const fk=f&&["data-it","data-id","data-p","data-v"].filter(k=>f.hasAttribute(k)).map(k=>`[${k}="${CSS.escape(f.getAttribute(k))}"]`).join("");
    const tabX=box.querySelector(".it7-tabs")?.scrollLeft||0;
    box.dataset.dye=dye();
    box.innerHTML=`<div class="it7-win${shelf&&(ui.sel||ui.create)?" has-sel":""}">
      <span class="bg-handle" aria-hidden="true"></span><span class="bg-side l" aria-hidden="true"></span><span class="bg-side r" aria-hidden="true"></span>
      <header class="it7-head">
        <div class="it7-title"><b>Mochila</b><small>${p?`de ${esc(ensureTrainerData().name||"treinador")}`:"Itens do treinador"}</small></div>
        ${p?`<span class="bg-charm" title="Ficha aberta: ${esc(p.name)}"><i>${pic(p)?`<img src="${esc(pic(p))}" alt="">`:ico("ball")}</i><span><small>Ficha aberta</small><b>${esc(p.name)}</b></span></span>`:""}
        <span class="bg-strap a" aria-hidden="true"></span>
        <button type="button" class="it7-logo" data-it="dye" aria-expanded="${!!ui.dye}" aria-label="Trocar a cor da mochila" title="Trocar a cor da mochila"></button>
        <span class="bg-strap b" aria-hidden="true"></span>
        <span class="it7-wallet" title="Carteira">${ico("coin")}<b>${fmtMoney(money())}</b></span>
        <button type="button" class="it7-x" data-it="close" aria-label="Fechar">✕</button>
      </header>
      ${ui.dye?`<div class="bg-dye" role="group" aria-label="Cor da mochila"><b>Cor da mochila</b><div>${DYES.map(([k,l,c])=>`<button type="button" data-it="dyeset" data-v="${k}" aria-pressed="${dye()===k}" style="--d:${c}"><i></i>${l}</button>`).join("")}</div></div>`:""}
      <nav class="it7-tabs" role="tablist"><span class="bg-zip" aria-hidden="true"></span>${tabs.map(([k,i,l,s])=>`<button type="button" role="tab" aria-selected="${ui.tab===k}" class="${ui.tab===k?"on":""}" data-it="tab" data-v="${k}" title="${s}">${ico(i)}<b>${l}</b></button>`).join("")}<i class="bg-pull" aria-hidden="true"></i></nav>
      <div class="it7-body${shelf?" shelf":""}" data-tab="${ui.tab}">${ext?`<div class="it7-ext">${ext.view()}</div>`:ui.tab==="team"?teamView():ui.tab==="out"?outView():`
        <nav class="it7-pockets" aria-label="Bolsos">${GROUPS.map(([k,l])=>{const n=count(k);return `<button type="button" class="${ui.group===k?"on":""}${n?"":" empty"}" data-it="group" data-v="${k}" aria-pressed="${ui.group===k}"><i class="zip" aria-hidden="true"></i>${ico(GROUP_ICO[k])}<span>${l}</span><em>${n}</em></button>`;}).join("")}</nav>
        <div class="it7-listcol">
          <div class="it7-tools">${ui.tab==="shop"?`<div class="it7-city">${ico("mart")}<div><b>Loja de Altamuralha</b><small>A Grande Cidade na montanha, lar do Rochedo Eterno. ${shopItems().length} itens à venda.</small></div></div>`:""}
            ${ui.tab==="bag"?valendo():""}<div class="it8-bar"><label class="it7-search"><span aria-hidden="true">⌕</span><input class="it7-q" data-it="q" type="search" placeholder="Buscar por nome ou efeito" value="${esc(ui.q)}" aria-label="Buscar item"></label>
              <select class="it8-sort" data-it="sort" aria-label="Ordenar">${SORTS.filter(x=>x[0]!=="qty"||ui.tab==="bag").map(([k,l])=>`<option value="${k}"${(PREF.sort||"cat")===k?" selected":""}>${l}</option>`).join("")}</select>
              <button type="button" class="it8-view" data-it="view" aria-pressed="${PREF.view==="list"}" title="${PREF.view==="list"?"Ver em espaços":"Ver em lista com o efeito"}" aria-label="${PREF.view==="list"?"Ver em espaços":"Ver em lista"}"><i class="${PREF.view==="list"?"g":"l"}"></i></button>
              ${ui.tab==="dex"?`<button type="button" class="it7-btn" data-it="colecao" aria-pressed="${!!PREF.colecao}">${PREF.colecao?"Só os que têm uso":"Mostrar também os de coleção"}</button>`:""}
              ${ui.tab==="bag"?`<button type="button" class="it7-btn" data-it="lixo" aria-pressed="${!!ui.lixo}">${ui.lixo?"Cancelar":"Descartar vários"}</button>${ui.lixo?"":`<button type="button" class="it7-btn go" data-it="create">Criar item</button>`}`:""}</div>${ui.lixo?`<div class="it8-lixo"><p aria-live="polite"></p><button type="button" class="it7-btn r-descartado" data-it="lixook">Descartar</button></div>`:""}</div>
          <div class="it7-list" role="list"></div>
        </div>
        <aside class="it7-detail" aria-live="polite"></aside>`}</div>
    </div>`;
    if(shelf){renderList();renderDetail();}barra();
    if(ext)ext.after?.(box);
    // medidas no próximo quadro (ainda antes de pintar): a tela é montada uma vez só
    const mede=()=>{if(!ui.open)return;fit();zipTo(tabX);keep.forEach(([q,y])=>{const e=box.querySelector(q);if(e&&y)e.scrollTop=y;});};
    cancelAnimationFrame(render.f);if(document.hidden||keep.some(q=>q[1]))mede();else render.f=requestAnimationFrame(mede);
    if(fk)box.querySelector(fk)?.focus({preventScroll:true});
  }
  /* o que está valendo agora: Repel, Lure, flauta, Honey e adubo */
  function valendo(){const e=IU()?.efeitos();if(!e)return "";const nm=s=>CAT().get(s)?.name||s,L=[];if(e.repel>0)L.push(`Repel: ${e.repel} passos`);if(e.lure>0)L.push(`Lure: ${e.lure} passos`);if(e.flauta)L.push(`${nm(e.flauta+"-flute")} tocando`);if(e.mel)L.push("Honey no ar");if(e.adubo?.n>0)L.push(`${nm(e.adubo.k)}: ${e.adubo.n} plantas`);return L.length?`<div class="it8-vale"><b>Valendo agora</b>${L.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:"";}
  function barra(){const d=box?.querySelector(".it8-lixo");if(!d||!ui.lixo)return;const L=[...ui.lixo].map(findEntry).filter(Boolean),q=L.reduce((s,e)=>s+Number(e.qty||0),0);d.firstElementChild.textContent=L.length?`${L.length} ${L.length===1?"tipo marcado":"tipos marcados"}, ${q} no total.`:"Toque nos itens que vai jogar fora. Vai a quantidade toda.";d.lastElementChild.disabled=!L.length;}
  /* cor da lona, guardada com o inventário do treinador */
  const DYES=[["red","Vermelha","#c63a3f"],["blue","Azul","#3b70bf"],["green","Verde","#3b8a5a"],["purple","Roxa","#7650bd"],["sand","Areia","#cb963e"],["night","Noite","#3b4162"]];
  const dye=()=>{const k=inv().bagColor;return DYES.some(d=>d[0]===k)?k:"red";};
  /* o puxador do zíper corre até a aba aberta */
  function zipTo(scroll){
    const nav=box.querySelector(".it7-tabs"),on=nav?.querySelector("button.on"),pull=nav?.querySelector(".bg-pull");if(!on||!pull)return;
    nav.scrollLeft=scroll;const l=on.offsetLeft,w=on.offsetWidth;
    if(l<nav.scrollLeft+20||l+w>nav.scrollLeft+nav.clientWidth-20)nav.scrollLeft=l-(nav.clientWidth-w)/2;
    const x=l+w/2-15,x0=ui.zipX;pull.style.left=x+"px";ui.zipX=x;
    if(x0!=null&&Math.abs(x0-x)>2&&!calm())pull.animate([{left:x0+"px"},{left:x+"px"}],{duration:380,easing:"cubic-bezier(.4,0,.2,1)"});
  }
  /* largura dos espaços: bolsos com poucos itens dividem a mesma linha */
  function fit(){const el=box?.querySelector(".it7-list");if(!el)return;const c=getComputedStyle(el),w=el.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-1;if(w<=0)return;const g=11,n=Math.max(1,Math.floor((w+g)/((small()?94:106)+g)));el.style.setProperty("--s",Math.floor((w-g*(n-1))/n)+"px");}
  window.addEventListener("resize",()=>{if(ui.open){fit();ui.zipX=null;zipTo(box.querySelector(".it7-tabs")?.scrollLeft||0);}});
  function renderList(){
    const el=box?.querySelector(".it7-list");if(!el)return;
    const all=filtered(),list=PREF.view==="list",bySec=(PREF.sort||"cat")==="cat"&&ui.group==="all";
    const shown=all.slice(0,ui.page*60);
    const sec=e=>ui.tab==="bag"&&pinned(e)?"pin":groupOf(e);
    let last="";
    el.className="it7-list"+(list?" rows":"")+(bySec?" secs":"")+(pour&&!calm()?" pour":"");pour=false;
    el.innerHTML=shown.length?shown.map((e,i)=>{
      const k=sec(e),n=Math.min(i,26);let h="";
      if(bySec&&k!==last){h=`${last?"</section>":""}<section class="it8-grp" style="--k:${shown.filter(x=>sec(x)===k).length}"><h3 class="it8-sec g-${k}">${k==="pin"?"Favoritos":esc(GROUPS.find(g=>g[0]===k)?.[1]||"Outros")}</h3>`;last=k;}
      const r=list?read(e):null,tag=e.src==="shop"?fmtMoney(e.cost):e.qty?`×${e.qty}`:"";
      return `${h}<button type="button" class="it8-slot g-${groupOf(e)}${ui.sel===e.id?" on":""}${ui.lixo?.has(e.id)?" lixo":""}" style="--n:${n}" data-it="${ui.lixo&&ui.tab==="bag"?"marca":"sel"}" data-id="${esc(e.id)}" ${ui.sel===e.id?'aria-current="true"':""} title="${esc(e.name)}">
        <span class="it8-face">${face(e,48)}</span><span class="it8-name">${esc(e.name)}${r?`<small>${r.tags[0]?`${esc(r.tags[0].icon)} ${esc(r.tags[0].label)}`:esc(String(e.description||"").slice(0,90))}</small>`:""}</span>${tag?`<em>${tag}</em>`:""}${ui.tab==="bag"&&pinned(e)?`<i class="it8-star" aria-label="Favorito">★</i>`:""}</button>`;}).join("")+(last?"</section>":"")+(all.length>shown.length?`<button type="button" class="it7-more" data-it="more">Mostrar mais (${all.length-shown.length})</button>`:"")
      :`<p class="it7-empty">${ico(GROUP_ICO[ui.group]||"bag","it7-px big")}<span>${ui.q?`Nada encontrado para “${esc(ui.q)}”.`:ui.tab==="bag"?"Este bolso está vazio. Compre itens na Loja.":"Nenhum item encontrado."}</span></p>`;
  }
  function findEntry(id){return listData().find(e=>e.id===id)||null;}
  /* criador de itens personalizados (vai para o inventário do treinador) */
  const NEW_CATS=[["held","💎 Segurado (Held Item)"],["consumables","🧪 Consumível"],["balls","◓ Poké Ball"],["exploration","🧭 Exploração"],["other","📦 Outros"]];
  function creator(){
    const d=ui.draft||{};
    return `<form class="it7-new" data-it-form="create">
      <div class="it7-stage"><span class="it7-pedestal it7-newico">${esc(d.icon||"💎")}</span><b class="it7-name">${esc(d.name||"Novo item")}</b><small class="it7-sub">Item personalizado da mesa</small></div>
      <div class="it7-fxgrid">
        <label class="w2"><span>Nome</span><input name="name" maxlength="40" required value="${esc(d.name||"")}" placeholder="Ex.: Darkest Dust, Vessel Water"></label>
        <label><span>Ícone (emoji)</span><input name="icon" maxlength="4" value="${esc(d.icon||"💎")}"></label>
        <label><span>Quantidade</span><input name="qty" type="number" min="1" max="99" value="${Number(d.qty)||1}"></label>
        <label class="w2"><span>Tipo de item</span><select name="category">${NEW_CATS.map(([k,l])=>`<option value="${k}"${(d.category||"held")===k?" selected":""}>${l}</option>`).join("")}</select></label>
        <label class="w2"><span>Descrição (o que o item faz, do jeito da mesa)</span><textarea name="desc" rows="3" maxlength="600" placeholder="Ex.: Segurado: enquanto estiver em campo, os inimigos têm −10 de Precisão.">${esc(d.desc||"")}</textarea></label>
      </div>
      ${fxEditor(d.fx||{},"").replace('<details class="it7-fxed"','<details class="it7-fxed" open').replace(/<div class="it7-fxbar">[\s\S]*?<\/div><\/details>/,"</details>")}
      <p class="it7-note">Dica: nomes como “Vessel Water” e “Darkest Dust” já funcionam sozinhos. Para os outros, escolha o efeito acima.</p>
      <div class="it7-acts"><button type="submit" class="it7-btn go">＋ Criar e guardar na Mochila</button><button type="button" class="it7-btn" data-it="createcancel">Cancelar</button></div>
    </form>`;
  }
  const teamNow=()=>(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").slice(0,6);
  const pic=x=>{try{return displayPokemonImage(x)||"";}catch(e){return "";}};
  /* o que dá para fazer com o item: usar, segurar ou os dois */
  function modes(e){const m=[];if(e&&(usableIn(e)||usoDe(e)?.alvo==="mon"))m.push("use");if(e&&(e.src==="bag"||e.src==="inv")&&canHold(e))m.push("hold");return m;}
  function teamPanel(e){
    const team=teamNow(),m=modes(e),mode=m.includes(ui.mode)?ui.mode:m[0],spec=mode==="use"?usableIn(e):null,uso=mode==="use"?usoDe(e):null;
    if(!team.length)return "";
    const cap=!e?"Arraste um item até um Pokémon, ou toque no item primeiro.":!m.length?(groupOf(e)==="ball"?"Poké Balls são lançadas, não usadas na Equipe.":naLuta(e)?"É usado durante a batalha, pela Mochila da Arena.":"Este item não age direto em um Pokémon."):mode==="use"?`Em quem usar ${e.name}?`:window.hhZ?.info(e)?`Em quem encaixar ${e.name}? O item segurado continua livre.`:`Quem vai segurar ${e.name}?`;
    return `<section class="it8-team${e&&m.length?" live":""}" aria-label="Equipe"><header><b>Equipe</b>${m.length>1?`<div class="it8-mode" role="group" aria-label="O que fazer">${[["use","Usar"],["hold","Segurar"]].map(([k,l])=>`<button type="button" data-it="mode" data-v="${k}" aria-pressed="${mode===k}">${l}</button>`).join("")}</div>`:""}</header><p>${esc(cap)}</p>
      <div>${team.map(x=>{const hp=Math.max(0,Number(x.currentHp??x.maxHp??0)),mx=Math.max(1,Number(x.maxHp||1)),pc=Math.round(100*Math.min(hp,mx)/mx),im=pic(x),held=String(x.heldItem||"").trim(),rec=held?recordOf(x,held):null,need=spec&&needs(x,spec),c=(x.conditions||[]).filter(y=>HARD.includes(y));
        return `<button type="button" class="it8-mon${need?" need":""}${hp<=0?" ko":""}" data-it="target" data-p="${esc(String(x.id))}" ${e&&!m.length?"disabled":""} title="${esc(x.name)}${held?` · segura ${esc(held)}`:""}">
          <span class="it8-pic">${im?`<img src="${esc(im)}" alt="" draggable="false">`:ico("ball")}${held?`<i class="it8-held">${face({img:rec?.apiName?sprite(rec.apiName):"",icon:rec?.icon||"px:gem"},22)}</i>`:""}</span>
          <b>${esc(x.name)}</b><span class="it7-slot-hp ${pc<=25?"low":pc<=50?"mid":""}"><i style="width:${pc}%"></i></span><small>${uso&&comoEsta(x,uso)?esc(comoEsta(x,uso)):/^(vitamina|ppg)$/.test(spec?.kind)?esc(hhVitaminas.resumo(x,spec)):mode==="hold"&&held?esc(held):c.length?esc(c[0]):hp<=0?"Nocauteado":`${hp}/${mx} HP`}</small></button>`;}).join("")}</div></section>`;
  }
  /* Úteis agora: para cada Pokémon que precisa, o menor item que resolve */
  function hints(){
    const mine=owned().map(e=>({e,spec:usableIn(e)})).filter(x=>x.spec&&REMOTE.test(x.spec.kind)),out=[];
    for(const p of teamNow()){
      const hp=Number(p.currentHp??p.maxHp??0),mx=Math.max(1,Number(p.maxHp||1)),c=(p.conditions||[]).filter(y=>HARD.includes(y));
      const gain=s=>s.kind==="healFlat"?Number(s.amount||0):s.kind==="healFraction"?mx*s.num/s.den:mx;
      let pick=null,why="";
      if(hp<=0){pick=mine.find(x=>/^revive(Fraction|Full)$/.test(x.spec.kind));why="Nocauteado";}
      else if(c.length){pick=mine.find(x=>x.spec.kind==="cureCondition"&&needs(p,x.spec))||mine.find(x=>x.spec.kind==="cureAll");why=c[0];}
      if(!pick&&hp>0&&hp/mx<=.6){const h=mine.filter(x=>/^heal/.test(x.spec.kind)).sort((a,b)=>gain(a.spec)-gain(b.spec));pick=h.find(x=>gain(x.spec)>=(mx-hp)*.8)||h[h.length-1];why=`${hp}/${mx} HP`;}
      if(pick)out.push({p,e:pick.e,why});
    }
    return out.slice(0,3);
  }
  function renderDetail(){
    const el=box?.querySelector(".it7-detail");if(!el)return;
    const win=box.querySelector(".it7-win"),shut=`<button type="button" class="it8-shut" data-it="unsel" aria-label="Fechar detalhes">✕</button>`;
    const e=!ui.create&&ui.sel?findEntry(ui.sel):null;win.classList.toggle("has-sel",!!(e||ui.create));
    if(ui.create){el.innerHTML=shut+creator();return;}
    if(!e){const h=ui.tab==="bag"?hints():[];
      el.innerHTML=`${h.length?`<section class="it8-now"><b>Úteis agora</b>${h.map(x=>`<button type="button" data-it="quick" data-id="${esc(x.e.id)}" data-p="${esc(String(x.p.id))}"><span class="it8-face">${face(x.e,36)}</span><span><strong>Usar ${esc(x.e.name)} em ${esc(x.p.name)}</strong><small>${esc(x.why)}</small></span></button>`).join("")}</section>`
        :`<div class="it7-hint">${ico("bag","it7-px big")}<p>${ui.tab==="shop"?"Escolha um item para ver o que ele faz e comprar.":ui.tab==="dex"?"Escolha um item para ver o que ele faz.":"Escolha um item para ver o que ele faz."}</p></div>`}${ui.tab==="bag"?teamPanel(null):""}`;return;}
    const r=read(e),g=groupOf(e),mine=e.src==="bag"||e.src==="inv";
    const have=mine?e.qty:owned().filter(o=>o.apiName===e.apiName||o.name===e.name).reduce((a,o)=>a+o.qty,0);
    const n=Math.max(1,ui.buyN||1),can=Math.floor(money()/Math.max(1,e.cost||1)),star=mine&&pinned(e);
    el.innerHTML=`${shut}<div class="it7-stage g-${g}"><button type="button" class="it7-pedestal" data-it="poke" aria-label="Examinar ${esc(e.name)}">${face(e,96)}</button>
        ${mine?`<button type="button" class="it8-pin" data-it="pin" aria-pressed="${star}" title="${star?"Tirar dos favoritos":"Pôr nos favoritos"}" aria-label="Favorito">${star?"★":"☆"}</button>`:""}
        <b class="it7-name">${esc(e.name)}</b>
        <small class="it7-sub">${esc(GROUPS.find(x=>x[0]===g)?.[1]||"Item")}${have?` · você tem <b>${have}</b>`:""}</small></div>
      ${r.tags.length?`<div class="it7-tags">${tagChips(r,10)}</div>`:""}
      <p class="it7-desc">${esc(e.description||"Sem descrição.")}</p>
      ${r.usableInBattle&&r.held?`<p class="it7-note">Funciona sozinho na Arena quando o Pokémon segura o item.</p>`:""}
      ${mine&&!e.tm&&usoDe(e)?.alvo!=="eu"?teamPanel(e):""}
      ${e.src==="inv"&&e.custom&&!e.tm?fxEditor(e.fx||R.KNOWN.find(k=>k.rx.test(e.name))?.fx,`data-name="${esc(e.name)}"`):""}
      <div class="it7-acts">
        ${e.tm?`<button type="button" class="it7-btn go" data-it="tab" data-v="tm">Ensinar este TM</button>`:""}
        ${usoDe(e)?.alvo==="eu"?`<button type="button" class="it7-btn go" data-it="usaeu">${usoDe(e).kind==="troca"?"Trocar":usoDe(e).kind==="flauta"&&IU().efeitos().flauta===usoDe(e).f?"Parar de tocar":"Usar"}</button>`:""}
        ${e.src==="bag"&&g==="ball"?`<button type="button" class="it7-btn go" data-it="throw">Lançar ${esc(e.name)}</button>`:""}
        ${mine&&e.qty>0?`<div class="it8-fora"><div class="it8-forar"><div class="it7-step"><button type="button" data-it="outq" data-d="-1" aria-label="Menos">−</button><input type="number" min="1" max="${e.qty}" value="${Math.min(ui.outQ||1,e.qty)}" data-it="outn" aria-label="Quantidade"><button type="button" data-it="outq" data-d="1" aria-label="Mais">＋</button></div>${e.qty>1?`<button type="button" class="it7-link" data-it="outall">Todos (${e.qty})</button>`:""}${IU()?.preco(itemCat(e))?`<button type="button" class="it7-btn go" data-it="vende">Vender por ${fmtMoney(IU().preco(itemCat(e)))} cada</button>`:""}<button type="button" class="it7-btn r-descartado" data-it="out" data-v="descartado">Descartar</button></div>
        <details class="it7-out"${ui.outOpen?" open":""}><summary>Saiu de outro jeito</summary>
          <div class="it7-out-why">${REASONS.slice(2).map(([k,l,i])=>`<button type="button" class="it7-btn r-${k}" data-it="out" data-v="${k}">${i} ${l}</button>`).join("")}</div>
          <input class="it7-out-note" data-it="outnote" maxlength="80" placeholder="Anotação (opcional): onde, com quem…">
        </details></div>`:""}
        ${e.src==="shop"?`<div class="it8-buy"><div class="it7-step"><button type="button" data-it="buyq" data-d="-1" aria-label="Menos">−</button><input type="number" min="1" max="99" value="${n}" data-it="buyn" aria-label="Quantidade"><button type="button" data-it="buyq" data-d="1" aria-label="Mais">＋</button></div><button type="button" class="it7-btn go" data-it="buy" data-n="${n}" ${can<n?"disabled":""}>Comprar por ${fmtMoney(e.cost*n)}</button></div><p class="it7-note${can<n?" off":""}">${can<n?`Faltam ${fmtMoney(e.cost*n-money())}.`:`Sobram ${fmtMoney(money()-e.cost*n)} na carteira.`}</p>`:""}
        ${e.src==="dex"?(e.cost?`<button type="button" class="it7-btn" data-it="toShop" data-id="${esc(e.apiName)}">Ver na Loja por ${fmtMoney(e.cost)}</button>`:e.item?.gm?`<button type="button" class="it7-btn go" data-it="guardaGm" data-id="${esc(e.apiName)}">Guardar 1 na Mochila</button><p class="it7-note off">Item do Mestre: não está à venda.</p>`:`<p class="it7-note off">Não é vendido em Altamuralha.</p>`):""}
      </div>`;
  }

  /* ---------- Movimento: o item voa até o Pokémon ---------- */
  const monEl=p=>[...box.querySelectorAll(".it8-mon")].find(x=>x.dataset.p===String(p.id));
  function fly(from,to,html){
    if(calm()||!from||!to)return Promise.resolve();
    const a=from.getBoundingClientRect?from.getBoundingClientRect():from,b=to.getBoundingClientRect(),d=document.createElement("span");
    if(!a.width||!b.width)return Promise.resolve();
    d.className="it8-fly";d.innerHTML=html;d.style.left=a.left+a.width/2-28+"px";d.style.top=a.top+a.height/2-28+"px";document.body.appendChild(d);
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height*.38-a.top-a.height/2,up=Math.min(-60,dy/2-70);
    return d.animate([{transform:"scale(1)"},{transform:`translate(${dx*.5}px,${up}px) rotate(200deg) scale(1.35)`,offset:.5,easing:"ease-in"},{transform:`translate(${dx}px,${dy}px) rotate(360deg) scale(.5)`}],{duration:460,easing:"ease-out"}).finished.catch(()=>{}).then(()=>d.remove());
  }
  function burst(p,text,cls=""){
    const el=monEl(p);if(!el)return;el.classList.add(cls==="no"?"nope":"yay");setTimeout(()=>el.classList.remove("nope","yay"),700);
    if(!text)return;const r=el.getBoundingClientRect(),t=document.createElement("b");t.className="it8-float "+cls;t.textContent=text;t.style.left=r.left+r.width/2+"px";t.style.top=r.top+6+"px";document.body.appendChild(t);setTimeout(()=>t.remove(),1100);
  }
  let busy=false;
  async function act(e,p,mode,from){
    if(!e||!p||busy)return;
    if(mode!=="hold"&&usoDe(e)?.alvo==="mon"){busy=true;try{await fly(from||box.querySelector(".it7-pedestal"),monEl(p),face(e,56));const r=await IU().usar(e,p);if(!ui.open)return;if(!findEntry(ui.sel))ui.sel=null;render();if(r)burst(p,r.curto||"",r.falhou?"no":"");if(r&&!r.falhou)sfx("level");}finally{busy=false;}return;}
    busy=true;
    try{
      await fly(from||box.querySelector(".it7-pedestal")||box.querySelector(".it8-slot.on"),monEl(p),face(e,56));
      if(mode==="hold"){giveTo(p,e);if(!findEntry(ui.sel))ui.sel=null;render();burst(p,"Segurando!");return;}
      const h0=Number(p.currentHp||0),c0=(p.conditions||[]).length,l0=Number(p.level||1),sp=specOf(e),ok=useOn(e,p);
      if(!findEntry(ui.sel))ui.sel=null;render();
      const dh=Number(p.currentHp||0)-h0,dc=c0-(p.conditions||[]).length,vt=/^(vitamina|ppg)$/.test(sp?.kind)?`+${sp.amount} ${sp.kind==="ppg"?"PPg":hhVitaminas.NOME[sp.stat]}`:"";
      burst(p,!ok?"":vt||(dh>0?`+${dh} HP`:dc>0?"Curado!":Number(p.level||1)>l0?"Subiu de nível!":"Usado!"),ok?"":"no");if(ok)sfx("select");
    }finally{busy=false;}
  }
  /* quando dá para usar e segurar, pergunta ali mesmo */
  function ask(e,p,from){
    const m=modes(e);if(!m.length){toast(`${e.name} não age direto em um Pokémon.`);burst(p,"","no");return;}
    if(m.length===1){act(e,p,m[0],from);return;}
    box.querySelector(".it8-ask")?.remove();const el=monEl(p);if(!el)return;
    const w=box.querySelector(".it7-win"),a=el.getBoundingClientRect(),b=w.getBoundingClientRect(),d=document.createElement("div");d.className="it8-ask";d.style.left=Math.min(b.width-190,Math.max(8,a.left-b.left+a.width/2-90))+"px";d.style.top=a.top-b.top-54+"px";
    d.innerHTML=`<button type="button">Usar</button><button type="button">Segurar</button>`;w.appendChild(d);
    [...d.children].forEach((x,i)=>{x.onclick=ev=>{ev.stopPropagation();d.remove();act(e,p,i?"hold":"use",from);};});d.firstChild.focus();
  }
  function bindDrag(root){
    let st=null;
    const over=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest?.(".it8-mon");
    root.addEventListener("pointerdown",ev=>{
      const b=ev.target.closest(".it8-slot");if(!b||ui.tab!=="bag"||ev.button||ev.pointerType==="touch")return;
      const e=findEntry(b.dataset.id);if(e)st={e,b,x:ev.clientX,y:ev.clientY,g:null,t:null};
    });
    window.addEventListener("pointermove",ev=>{
      if(!st)return;
      if(!st.g){if(Math.hypot(ev.clientX-st.x,ev.clientY-st.y)<7)return;
        st.g=document.createElement("span");st.g.className="it8-fly drag";st.g.innerHTML=face(st.e,56);document.body.appendChild(st.g);st.b.classList.add("lifted");
        // com o arrasto, a Equipe mostra quem precisa do item
        const m=modes(st.e);root.querySelectorAll(".it8-mon").forEach(x=>{const p=teamNow().find(q=>String(q.id)===x.dataset.p);x.classList.toggle("need",!!p&&needs(p,usableIn(st.e)));x.classList.toggle("off",!m.length);x.disabled=false;});
        root.querySelector(".it8-team")?.classList.add("live","drop");root.querySelector(".it8-team")?.scrollIntoView({block:"nearest"});sfx("type");}
      st.g.style.left=ev.clientX-28+"px";st.g.style.top=ev.clientY-34+"px";
      const t=over(ev);if(t!==st.t){st.t?.classList.remove("over");t?.classList.add("over");st.t=t;}
      ev.preventDefault();
    });
    const end=ev=>{
      if(!st)return;const s=st;st=null;if(!s.g)return;
      const r=s.g.getBoundingClientRect();s.g.remove();s.b.classList.remove("lifted");s.t?.classList.remove("over");
      const stop=x=>{x.stopPropagation();x.preventDefault();};window.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>window.removeEventListener("click",stop,true),0);
      const p=ev.type==="pointerup"&&s.t?teamNow().find(q=>String(q.id)===s.t.dataset.p):null;
      if(p)ask(s.e,p,r);else renderDetail();
    };
    window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
    root.addEventListener("dragstart",e=>{if(e.target.closest(".it7-win"))e.preventDefault();});
    // o pedestal acompanha o mouse
    root.addEventListener("pointermove",ev=>{const s=ev.target.closest?.(".it7-stage");if(!s||ev.pointerType==="touch"||calm())return;const r=s.getBoundingClientRect();s.style.setProperty("--rx",((ev.clientY-r.top)/r.height-.5)*-14+"deg");s.style.setProperty("--ry",((ev.clientX-r.left)/r.width-.5)*22+"deg");});
  }
  /* setas andam pelos espaços */
  function bindKeys(root){
    root.addEventListener("keydown",ev=>{
      if(ev.key==="ArrowDown"&&ev.target.matches?.("[data-it=q]")){ev.preventDefault();root.querySelector(".it8-slot")?.focus();return;}
      const b=ev.target.closest?.(".it8-slot");if(!b||!/^Arrow/.test(ev.key))return;ev.preventDefault();
      const all=[...root.querySelectorAll(".it8-slot")],i=all.indexOf(b);let t=null;
      if(ev.key==="ArrowRight")t=all[i+1];else if(ev.key==="ArrowLeft")t=all[i-1];
      else{const r=b.getBoundingClientRect(),d=ev.key==="ArrowDown"?1:-1,c=all.map(x=>[x,x.getBoundingClientRect()]).filter(([,q])=>(q.top-r.top)*d>4);
        const y=d>0?Math.min(...c.map(x=>x[1].top)):Math.max(...c.map(x=>x[1].top));t=c.filter(x=>Math.abs(x[1].top-y)<4).sort((m,n)=>Math.abs(m[1].left-r.left)-Math.abs(n[1].left-r.left))[0]?.[0];}
      t?.focus();t?.scrollIntoView({block:"nearest"});
    });
  }
  function outView(){
    const L=log(),f=ui.outF||"all",list=L.filter(x=>f==="all"||x.reason===f);
    const day=t=>{const d=new Date(t),n=new Date();const same=(a,b)=>a.toDateString()===b.toDateString();const y=new Date(n);y.setDate(n.getDate()-1);
      return same(d,n)?"Hoje":same(d,y)?"Ontem":d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short"});};
    let last="";
    return `<div class="it7-outv">
      <div class="it7-outhead"><b>Saídas da Mochila</b><small>Tudo o que foi descartado, usado, perdido ou dado fica aqui. Errou? Toque em <b>Devolver</b>.</small></div>
      <nav class="it7-outf">${[["all","Tudo"],...REASONS.map(r=>[r[0],r[1]])].map(([k,l])=>`<button type="button" class="${f===k?"on":""}" data-it="outf" data-v="${k}">${l}<em>${k==="all"?L.length:L.filter(x=>x.reason===k).length}</em></button>`).join("")}</nav>
      ${list.length?`<ul class="it7-outlist">${list.map(x=>{const d=day(x.at);const h=d!==last?`<li class="it7-outday">${esc(d)}</li>`:"";last=d;const r=RLAB[x.reason]||RLAB.outro;
        return `${h}<li class="it7-outitem r-${esc(x.reason)}"><span class="it7-face">${face({...(x.snap?artOf(x.snap,x.api?{apiName:x.api}:null):{img:x.api?sprite(x.api):""}),name:x.name,icon:x.snap?.icon||"px:box",src:x.src})}</span>
          <span class="it7-info"><b>${esc(x.name)} <em>×${x.qty}</em></b><small><i class="it7-why">${r[2]} ${esc(r[1])}</i>${x.note?` · ${esc(x.note)}`:""} · ${new Date(x.at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</small></span>
          ${gastou(x)?"":`<button type="button" class="it7-btn" data-it="restore" data-id="${esc(x.id)}">↶ Devolver</button>`}</li>`;}).join("")}</ul>`
        :`<p class="it7-empty">${ico("box","it7-px big")}<span>Nada saiu da Mochila${f!=="all"?" com esse motivo":""} ainda. Para tirar um item, abra a <b>Bolsa</b>, escolha o item e use <b>Descartar</b>.</span></p>`}
      ${L.length?`<button type="button" class="it7-link it7-outclear" data-it="outclear">Limpar o registro</button>`:""}
    </div>`;
  }
  function teamView(){
    const team=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").slice(0,6);
    if(!team.length)return `<p class="it7-empty">${ico("ball","it7-px big")}<span>Nenhum Pokémon na Equipe.</span></p>`;
    const pal=t=>{try{return moveTypePalette(normalizeTypeName(t)).main;}catch(e){return "#8a90a0";}};
    const holding=team.filter(x=>String(x.heldItem||"").trim()).length;
    return `<div class="it7-teamhead"><b>${holding}/${team.length}</b><span>Pokémon segurando item</span><small>Toque no espaço do item para trocar</small></div>
    <div class="it7-team">${team.map(x=>{
      let im="";try{im=displayPokemonImage(x)||"";}catch(e){}
      const it=x.heldItem?recordOf(x,x.heldItem):null;
      const r=it?read({...it,name:x.heldItem}):null;
      const types=[x.type1,x.type2].map(t=>typeof normalizeTypeName==="function"?normalizeTypeName(t):t).filter(Boolean);
      const c1=pal(types[0]||"Normal"),c2=pal(types[1]||types[0]||"Normal");
      const hp=Math.max(0,Number(x.currentHp??x.maxHp??0)),mx=Math.max(1,Number(x.maxHp||x.stats?.hp||1)),pc=Math.round(100*Math.min(hp,mx)/mx);
      const arena=r?.usableInBattle&&r?.held;
      return `<article class="it7-slot" style="--t1:${c1};--t2:${c2}">
        <div class="it7-slot-top">
          <span class="it7-mon">${im?`<img src="${esc(im)}" alt="" loading="lazy">`:"◓"}</span>
          <div class="it7-slot-id"><b>${esc(x.name)}</b>
            <span class="it7-slot-meta"><em>Lv ${Number(x.level||1)}</em>${types.map(t=>`<i style="--tc:${pal(t)}">${esc(t)}</i>`).join("")}</span>
            <span class="it7-slot-hp ${pc<=25?"low":pc<=50?"mid":""}" title="HP ${hp}/${mx}"><i style="width:${pc}%"></i></span></div>
        </div>
        <button type="button" class="it7-hold${it?"":" empty"}" data-it="pickFor" data-p="${esc(String(x.id))}" aria-label="${it?`Trocar ${esc(x.heldItem)}`:"Dar um item"}">
          <span class="it7-hold-ico">${it?face({img:sprite(it.apiName),icon:"px:gem"},32):ico("plus","it7-px")}</span>
          <span class="it7-hold-txt"><small>${it?"Segurando":"Sem item"}</small><b>${it?esc(x.heldItem):"Toque para dar um item"}</b></span>
          ${arena?`<span class="it7-hold-arena" title="Funciona sozinho na Arena">⚔</span>`:""}
        </button>
        ${(()=>{const z=window.hhZ?.info(x.gimmicks?.zMove?.crystal);return z?`<div class="it8-zslot"><img src="${window.hhZ.icon(z.type)}" alt=""><span><small>Encaixe Z</small><b>${esc(z.name)}</b></span><button type="button" class="it7-btn" data-it="takeZ" data-p="${esc(String(x.id))}">Tirar</button></div>`:"";})()}
        ${r&&r.tags.length?`<div class="it7-tags">${tagChips(r,3)}</div>`:""}
        ${x.vessel?`<p class="it7-vessel">🏺 Receptáculo ativo: era ${esc((x.vessel.base||[]).filter(Boolean).join("/"))}, agora é ${esc(types.join("/"))}</p>`:""}
        <div class="it7-slot-acts">${it?`<button type="button" class="it7-btn" data-it="take" data-p="${esc(String(x.id))}">Tirar</button>`:""}<button type="button" class="it7-btn${it?"":" go"}" data-it="pickFor" data-p="${esc(String(x.id))}">${it?"Trocar":"Dar item"}</button>${it?.custom?`<button type="button" class="it7-btn" data-it="fxfor" data-p="${esc(String(x.id))}">⚙ Efeito</button>`:""}</div>
        ${it?.custom&&ui.fxFor===String(x.id)?fxEditor(it.fx||R.KNOWN.find(k=>k.rx.test(x.heldItem))?.fx,`data-name="${esc(x.heldItem)}"`).replace('<details class="it7-fxed"','<details class="it7-fxed" open'):""}
      </article>`;}).join("")}</div>`;
  }
  function onClick(e){
    const b=e.target.closest("[data-it]");
    if(!b){if(e.target===box)close();return;}
    const a=b.dataset.it;
    const ext=(window.hhItemsTabs||[]).find(t=>t.key===ui.tab);
    if(ext?.onClick?.(a,b,e)===true)return;
    if(a!=="marca"&&/^(close|tab)$/.test(a))ui.lixo=null;
    if(a==="close")close();
    else if(a==="tab"){ui.dye=false;ui.tab=b.dataset.v;ui.sel=null;ui.create=false;ui.page=1;if(ui.tab!=="bag")ui.group=ui.group==="held"&&ui.tab==="shop"?"held":"all";ui.q="";pour=true;sfx("select");render();}
    else if(a==="group"){ui.group=b.dataset.v;ui.page=1;box.querySelectorAll(".it7-pockets button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",String(x===b));});pour=true;renderList();const l=box.querySelector(".it7-list");if(l)l.scrollTop=0;sfx("select");}
    else if(a==="sel"){ui.create=false;ui.outQ=1;ui.buyN=1;ui.outOpen=false;ui.sel=b.dataset.id;ui.mode="use";box.querySelectorAll(".it8-slot").forEach(x=>x.classList.toggle("on",x===b));renderDetail();const d=box.querySelector(".it7-detail");if(d){d.scrollTop=0;d.classList.remove("swap");void d.offsetWidth;d.classList.add("swap");clearTimeout(d._s);d._s=setTimeout(()=>d.classList.remove("swap"),500);}sfx("select");}
    else if(a==="dye"){ui.dye=!ui.dye;sfx("select");render();}
    else if(a==="dyeset"){inv().bagColor=b.dataset.v;save();sfx("select");render();const d=box.querySelector(".bg-dye");if(d)d.style.animation="none";}
    else if(a==="unsel"){ui.sel=null;ui.create=false;box.querySelectorAll(".it8-slot.on").forEach(x=>x.classList.remove("on"));renderDetail();}
    else if(a==="view"){setPref({view:PREF.view==="list"?"grid":"list"});pour=true;render();sfx("select");}
    else if(a==="mode"){ui.mode=b.dataset.v;renderDetail();sfx("select");}
    else if(a==="poke"){if(!calm())b.firstElementChild?.animate([{transform:"none"},{transform:"translateY(-16px) rotate(-14deg) scale(1.12)"},{transform:"rotate(12deg)"},{transform:"none"}],{duration:480,easing:"ease-out"});sfx("type");}
    else if(a==="pin"){const e2=findEntry(ui.sel);if(!e2)return;const k=low(e2.name),L=pins(),i=L.indexOf(k);if(i>=0)L.splice(i,1);else L.push(k);save();sfx("select");render();}
    else if(a==="quick"){const e2=findEntry(b.dataset.id),p=teamNow().find(x=>String(x.id)===b.dataset.p);act(e2,p,"use",b.querySelector(".it8-face"));}
    else if(a==="target"){const e2=ui.sel&&findEntry(ui.sel),p=teamNow().find(x=>String(x.id)===b.dataset.p);if(!e2){ui.tab="team";ui.sel=null;render();return;}const m=modes(e2);act(e2,p,m.includes(ui.mode)?ui.mode:m[0]);}
    else if(a==="throw"){const e2=findEntry(ui.sel);if(e2?.slug){close();try{useBagItem(e2.slug);}catch(err){console.error(err);}}}
    else if(a==="buyq"){ui.buyN=Math.max(1,Math.min(99,(ui.buyN||1)+Number(b.dataset.d)));renderDetail();box.querySelector(`[data-it=buyq][data-d="${b.dataset.d}"]`)?.focus();}
    else if(a==="more"){ui.page++;renderList();}
    else if(a==="takeZ"){const p=teamNow().find(x=>String(x.id)===b.dataset.p);if(p)takeZ(p);render();}
    else if(a==="take"){const p=(state.pokemon||[]).find(x=>String(x.id)===b.dataset.p);takeFrom(p);render();}
    else if(a==="pickFor"){ui.tab="bag";ui.group="held";ui.sel=null;ui.mode="hold";pour=true;render();toast("Escolha um item e toque no Pokémon que vai segurar.");}
    else if(a==="buy"){const e2=findEntry(ui.sel);if(!e2?.item)return;const m0=money();buy(e2.item,Number(b.dataset.n||1));const paid=money()<m0;if(paid)fly(box.querySelector(".it7-pedestal"),box.querySelector(".it7-logo"),face(e2,56));ui.buyN=1;render();if(paid)box.querySelector(".it7-wallet")?.classList.add("spent");}
    else if(a==="guardaGm"){addOfficial(b.dataset.id,1);save();try{renderAll();}catch(err){}sfx("level");toast("Item guardado na Mochila.");render();}
    else if(a==="toShop"){ui.tab="shop";ui.sel="shop:"+b.dataset.id;ui.group="all";render();}
    else if(a==="usaeu"){const e2=findEntry(ui.sel);if(!e2||busy)return;busy=true;IU().usar(e2).then(r=>{busy=false;if(r&&!r.falhou)sfx("level");if(!ui.open)return;if(!findEntry(ui.sel))ui.sel=null;render();});}
    else if(a==="vende"){const e2=findEntry(ui.sel),q=Math.max(1,Math.min(Number(e2?.qty||0),Number(box.querySelector("[data-it=outn]")?.value||1))),v=e2&&IU().vende(e2,q);if(!v)return;ui.outQ=1;sfx("coin");toast(`${e2.name} ×${q} vendido por ${fmtMoney(v)}.`);if(!findEntry(ui.sel))ui.sel=null;render();}
    else if(a==="colecao"){setPref({colecao:!PREF.colecao});ui.page=1;render();sfx("select");}
    else if(a==="outall"){const n=box.querySelector("[data-it=outn]");n.value=n.max;ui.outQ=Number(n.max);}
    else if(a==="lixo"){ui.lixo=ui.lixo?null:new Set();if(ui.lixo){ui.sel=null;ui.create=false;}sfx("select");render();}
    else if(a==="marca"){const id=b.dataset.id;ui.lixo.has(id)?ui.lixo.delete(id):ui.lixo.add(id);sfx("select");b.classList.toggle("lixo",ui.lixo.has(id));b.setAttribute("aria-pressed",String(ui.lixo.has(id)));barra();}
    else if(a==="lixook"){let t=0,q=0;for(const id of [...ui.lixo]){const e2=findEntry(id);if(!e2)continue;const k=removeEntry(e2,e2.qty,"descartado");if(k){t++;q+=k;}}ui.lixo=null;ui.sel=null;try{renderAll();}catch(err){}save();sfx("cancel");if(t)toast(`${q} ${q===1?"item descartado":"itens descartados"}. Dá para devolver em Saídas.`);render();}
    else if(a==="outq"){const n=box.querySelector("[data-it=outn]");if(n){n.value=Math.max(1,Math.min(Number(n.max||1),Number(n.value||1)+Number(b.dataset.d)));ui.outQ=Number(n.value);}}
    else if(a==="out"){const e2=findEntry(ui.sel);if(!e2)return;const n=Math.max(1,Number(box.querySelector("[data-it=outn]")?.value||1));const note=box.querySelector("[data-it=outnote]")?.value||"";
      const took=removeEntry(e2,n,b.dataset.v,note);if(!took)return;ui.outQ=1;ui.outOpen=false;
      try{renderAll();}catch(err){}save();sfx("cancel");
      toast(`${RLAB[b.dataset.v][2]} ${e2.name} ×${took} saiu da Mochila (${RLAB[b.dataset.v][1].toLowerCase()}). Dá para devolver em Saídas.`);
      if(!findEntry(ui.sel))ui.sel=null;render();}
    else if(a==="create"){ui.create=true;ui.draft={};ui.sel=null;renderDetail();sfx("page");}
    else if(a==="createcancel"){ui.create=false;renderDetail();}
    else if(a==="fxsave"){const scope=b.closest(".it7-fxed");const fx=readFx(scope);saveFx(b.dataset.name,fx);ui.fxOpen=true;sfx("select");toast(Object.keys(fx).length?`⚙ Efeito de ${b.dataset.name} salvo.`:`Efeito de ${b.dataset.name} removido.`);render();}
    else if(a==="fxfor"){ui.fxFor=ui.fxFor===b.dataset.p?null:b.dataset.p;render();}
    else if(a==="outf"){ui.outF=b.dataset.v;render();sfx("select");}
    else if(a==="restore"){restore(b.dataset.id);try{renderAll();}catch(err){}save();sfx("select");toast("↶ Item devolvido para a Mochila.");render();}
    else if(a==="outclear"){if(confirm("Apagar o registro de saídas? Os itens não voltam.")){inv().log=[];save();render();}}
  }

  /* ---------- Entradas: botão no topo (junto da Arena) e item da INFO ---------- */
  function mountTop(){
    let btn=document.getElementById("hhBagBtn");
    if(!btn){
      const brand=document.querySelector(".topbar .brand");if(!brand)return;
      brand.insertAdjacentHTML("afterend",`<button type="button" id="hhBagBtn" class="ar7-open-btn it7-top" data-it-open="bag" aria-label="Mochila: itens, Equipe e Loja" title="Mochila: itens, Equipe e Loja">${ico("bag","it7-px top")}<span class="ar7-open-txt">Mochila</span></button>`);
      btn=document.getElementById("hhBagBtn");
    }
    const arena=document.getElementById("hhArenaBtn");
    if(arena){if(arena.nextElementSibling!==btn)arena.after(btn);}
    else{const tools=document.getElementById("mobileToolsPanel");if(tools&&matchMedia("(min-width:901px)").matches&&btn.parentElement!==tools)tools.prepend(btn);}
  }
  // a Arena muda de lugar entre computador e celular: a Mochila vai junto
  matchMedia("(min-width:901px)").addEventListener?.("change",()=>setTimeout(mountTop,0));
  let tries=0;const waitArena=setInterval(()=>{mountTop();if(document.getElementById("hhArenaBtn")||++tries>40)clearInterval(waitArena);},250);
  function mountEntry(){
    mountTop();
    // aba INFO: o que o item segurado faz + atalho para a Mochila
    const strip=document.querySelector(".general-held-strip");
    if(strip){
      let box2=strip.parentElement.querySelector(".it7-heldfx");
      if(!box2){box2=document.createElement("div");box2.className="it7-heldfx";strip.insertAdjacentElement("afterend",box2);}
      const p=cur();const name=String(p?.heldItem||"").trim();
      const it=name?recordOf(p,name):null;
      const r=it?read({...it,name}):null;
      box2.innerHTML=`${r&&r.tags.length?`<div class="it7-tags">${tagChips(r,5)}</div>`:""}<button type="button" class="it7-link" data-it-open="team">🎒 ${name?"Trocar item na Mochila":"Escolher item na Mochila"}</button>`;
    }
  }
  document.addEventListener("click",e=>{const b=e.target.closest("[data-it-open]");if(b){e.preventDefault();open(b.dataset.itOpen==="team"?"bag":b.dataset.itOpen);if(b.dataset.itOpen==="team"){ui.group="held";render();}}});
  ["hh:render","hh:pokemonchange"].forEach(ev=>document.addEventListener(ev,()=>{if(reconcileAll())return;mountEntry();if(ui.open)render();}));
  setTimeout(reconcileAll,1200);
  if(document.readyState!=="loading")setTimeout(mountEntry,0);
  window.hhItemsUI={giveTo,takeFrom,basePrice,takeZ,recordOf,reconcile,reconcileAll,open,close,interpret:read,groupOf,owned,altPrice,shopItems,ALT,addOfficial,ownedQty,removeEntry,render:()=>{if(ui.open)render();},ico,sprite,inv,esc,fmtMoney,get tab(){return ui.tab;}};
})();
