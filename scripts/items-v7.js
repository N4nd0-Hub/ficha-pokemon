/* ============================================================
   V7 — 🎒 Mochila (área de itens)
   Uma tela só para os itens, aberta pela página 01 (botão 🎒 MOCHILA e
   pelo item segurado da aba INFO). Junta tudo o que estava espalhado:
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
    if(name==="bag"&&window.hhIcons){const s=window.hhIcons.svg("bag",16,cls);icoCache.set(k,s);return s;}
    const rows=ICONS[name];let out="";
    if(rows){
      let rects="";rows.forEach((row,y)=>{let x=0;while(x<16){const ch=row[x];if(!PAL[ch]){x++;continue;}let w=1;while(x+w<16&&row[x+w]===ch)w++;rects+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PAL[ch]}"/>`;x+=w;}});
      out=`<svg class="${cls}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
    }else if(typeof window.hhInvPx==="function")out=window.hhInvPx(name,cls)||"";
    if(out)icoCache.set(k,out);
    return out||`<i class="${cls}">📦</i>`;
  }
  const GROUP_ICO={all:"bag",heal:"potion",status:"spark",battle:"sword",held:"gem",berry:"berry",ball:"ball",evo:"shard",other:"box"};

  /* ---------- Categorias ---------- */
  const GROUPS=[["all","Tudo","🎒"],["heal","Cura","🧪"],["status","Status","✨"],["battle","Batalha","⚔"],["held","Segurados","💎"],["berry","Bagas","🍒"],["ball","Poké Balls","◓"],["evo","Evolução e TMs","🧬"],["other","Outros","📦"]];
  function groupOf(it){
    const c=String(it.category||""),slug=String(it.apiName||""),d=String(it.description||it.desc||"");
    if(/balls$/.test(c)||/-ball$/.test(slug)||it.invCat==="balls")return "ball";
    if(/-berry$/.test(slug)||/berr(y|ies)/i.test(it.name||""))return "berry";
    if(/^(healing|revival|pp-recovery)$/.test(c)||/(Cura|Restaura|Recupera)\s+\d+\s*HP|Reviv|Cura totalmente/i.test(d)&&!/^Segurad/.test(d))return "heal";
    if(c==="status-cures"||/^Cura (?:Poison|Burn|Sleep|Freeze|Paralysis|todos)/i.test(d))return "status";
    if(/^(stat-boosts|miracle-shooter|flutes)$/.test(c)||/^Na batalha/i.test(d))return "battle";
    if(/^Segurad/.test(d)||/^(held-items|choice|type-enhancement|plates|jewels|type-protection|bad-held-items|species-specific|scarves|memories|in-a-pinch)$/.test(c)||it.invCat==="held")return "held";
    if(/^(evolution|all-machines|mega-stones|z-crystals|tera-shard)$/.test(c)||/^(Ensina|Evolução)/.test(d))return "evo";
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
        automation:off?.automation||null,category:off?.category||"",apiName:off?.apiName||"",invCat:i.category,icon:i.icon,img:off?.apiName?sprite(off.apiName):""});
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
  function useOn(entry){
    const p=cur();if(!p||!entry)return;
    let slug=entry.src==="bag"?entry.slug:entry.apiName;
    if(!slug||typeof BAG_CONSUMABLE_BY_SLUG==="undefined"||!BAG_CONSUMABLE_BY_SLUG.has(slug)){toast("Esse item não tem uso automático: aplique o efeito com o Mestre.");return;}
    // item do inventário do treinador: passa 1 unidade para a Bolsa e usa por lá
    let moved=false;
    if(entry.src==="inv"){if(!spend(entry))return;setBagQuantity(slug,bagQuantity(slug)+1,{render:false,save:false});moved=true;}
    const before=bagQuantity(slug);
    try{useBagItem(slug);}catch(e){console.error(e);}
    if(bagQuantity(slug)<before){const L=log();L.unshift({id:"lg"+Math.random().toString(36).slice(2,9),at:Date.now(),name:entry.name,api:slug,src:"bag",qty:before-bagQuantity(slug),reason:"usado",note:`em ${p.name}`,snap:null});if(L.length>80)L.length=80;}
    if(moved&&bagQuantity(slug)>=before){setBagQuantity(slug,bagQuantity(slug)-1,{render:false,save:false});const it=inv().items.find(i=>i.id===entry.invId);if(it)it.qty+=1;}
    try{renderAll();}catch(e){}
    save();render();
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
  const REASONS=[["usado","Usei","✓"],["perdido","Perdi","✕"],["dado","Dei / troquei","🤝"],["outro","Outro motivo","•"]];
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
  function restore(id){
    const L=log();const e=L.find(x=>x.id===id);if(!e)return;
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
  const ALT_BLOCK=new Set(["master-ball","cherish-ball","laorigin-ball","lastrange-ball","rare-candy","ability-patch","dynamax-candy","gold-bottle-cap","bottle-cap","max-mushrooms","wishing-piece","armorite-ore","dynite-ore","galarica-twig","pass-orb","blank-plate","sacred-ash"]);
  const BALL_PRICE={"safari-ball":600,"park-ball":600,"lapoke-ball":200,"lagreat-ball":600,"laultra-ball":800,"laheavy-ball":400,"laleaden-ball":800,"lagigaton-ball":1200,"lafeather-ball":300,"lawing-ball":600,"lajet-ball":1000,"dream-ball":1500,"beast-ball":3000,"premier-ball":200};
  function basePrice(it){
    const slug=String(it.apiName||""),c=String(it.category||""),cost=Number(it.cost||0),d=String(it.description||"");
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
    if(c==="vitamins")return Math.max(cost,1000);
    if(c==="choice")return Math.max(cost,5000);
    if(/^(held-items|bad-held-items)$/.test(c))return Math.max(cost,4000);
    if(/^(type-enhancement|plates|memories)$/.test(c))return Math.max(cost,2000);
    if(c==="jewels")return Math.max(cost,1500);
    if(c==="all-machines")return Math.min(cost||3000,10000);
    if(c==="evolution")return cost||3000;
    if(c==="flutes"||c==="collectibles"||c==="spelunking")return Math.max(cost,500);
    if(c==="training")return cost||3000;
    return Math.max(cost,100);
  }
  function altSells(it){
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
    if(!priceCache.has(it.apiName))priceCache.set(it.apiName,altSells(it)?altCurve(basePrice(it)):0);
    return priceCache.get(it.apiName);
  }
  let shopCache=null;
  function shopItems(){
    if(shopCache)return shopCache;
    shopCache=[...CAT().values()].filter(altSells)
      .sort((a,b)=>GROUPS.findIndex(g=>g[0]===groupOf(a))-GROUPS.findIndex(g=>g[0]===groupOf(b))||altPrice(a)-altPrice(b)||a.name.localeCompare(b.name));
    return shopCache;
  }

  /* ---------- Tela ---------- */
  let ui={open:false,tab:"bag",group:"all",q:"",sel:null,page:1};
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
    return box;
  }
  function open(tab){ensure();ui.open=true;if(tab)ui.tab=tab;box.hidden=false;box.classList.remove("settled");clearTimeout(box._st);box._st=setTimeout(()=>box.classList.add("settled"),400);document.body.classList.add("it7-open");sfx("page");render();setTimeout(()=>box.querySelector("[data-it=q]")?.focus({preventScroll:true}),60);}
  function close(){if(!box)return;ui.open=false;box.hidden=true;document.body.classList.remove("it7-open");}
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ui.open)close();});

  function tagChips(r,max=6){return r.tags.slice(0,max).map(t=>`<span class="it7-tag ${esc(t.kind)}">${esc(t.icon)} ${esc(t.label)}</span>`).join("");}
  function fallbackIco(e){const m=/^px:(\w+)/.exec(e.icon||"");if(m&&typeof window.hhInvPx==="function"&&window.hhInvPx(m[1]))return ico(m[1]);if(/^ball:/.test(e.icon||""))return ico("ball");return ico(GROUP_ICO[e.src?groupOf(e):"held"]||"box");}
  function face(e,size=40){const fb=fallbackIco(e);return e.img?`<img src="${esc(e.img)}" alt="" width="${size}" height="${size}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="it7-fb" hidden>${fb}</span>`:`<span class="it7-fb">${fb}</span>`;}

  function listData(){
    if(ui.tab==="bag")return owned();
    if(ui.tab==="shop")return shopItems().map(it=>({id:"shop:"+it.apiName,src:"shop",name:it.name,description:it.description,automation:it.automation,category:it.category,apiName:it.apiName,cost:altPrice(it),img:sprite(it.apiName),item:it}));
    if(ui.tab==="dex")return [...CAT().values()].map(it=>({id:"dex:"+it.apiName,src:"dex",name:it.name,description:it.description,automation:it.automation,category:it.category,apiName:it.apiName,cost:altPrice(it),img:sprite(it.apiName),item:it}));
    return [];
  }
  function filtered(){
    const q=ui.q.trim().toLowerCase();
    return listData().filter(e=>(ui.group==="all"||groupOf(e)===ui.group)&&(!q||`${e.name} ${e.description||""}`.toLowerCase().includes(q)));
  }
  function render(){
    ensure();
    const p=cur();
    const extra=(window.hhItemsTabs||[]);
    const tabs=[["bag","bag","Bolsa","O que você tem"],["team","gem","Equipe","Itens segurados"],["shop","cart","Loja","Altamuralha"],["dex","book","Itemdex","Todos os itens"],["out","box","Saídas","Usados e perdidos"],...extra.map(t=>[t.key,t.icon,t.label,t.sub])];
    const ext=extra.find(t=>t.key===ui.tab);
    const all=ui.tab==="team"||ui.tab==="out"||ext?[]:listData();
    const count=k=>k==="all"?all.length:all.filter(e=>groupOf(e)===k).length;
    box.innerHTML=`<div class="it7-win">
      <header class="it7-head">
        <span class="it7-logo">${ico("bag")}</span>
        <div class="it7-title"><b>Mochila</b><small>${p?`Usando em <b>${esc(p.name)}</b>`:"Itens do treinador"}</small></div>
        <span class="it7-wallet" title="Carteira">${ico("coin")}<b>${fmtMoney(money())}</b></span>
        <button type="button" class="it7-x" data-it="close" aria-label="Fechar">✕</button>
      </header>
      <nav class="it7-tabs" role="tablist">${tabs.map(([k,i,l,s])=>`<button type="button" role="tab" aria-selected="${ui.tab===k}" class="${ui.tab===k?"on":""}" data-it="tab" data-v="${k}">${ico(i)}<b>${l}</b><small>${s}</small></button>`).join("")}</nav>
      <div class="it7-body" data-tab="${ui.tab}">${ext?`<div class="it7-ext">${ext.view()}</div>`:ui.tab==="team"?teamView():ui.tab==="out"?outView():`
        <nav class="it7-pockets" aria-label="Bolsos">${GROUPS.map(([k,l])=>{const n=count(k);return `<button type="button" class="${ui.group===k?"on":""}${n?"":" empty"}" data-it="group" data-v="${k}">${ico(GROUP_ICO[k])}<span>${l}</span><em>${n}</em></button>`;}).join("")}</nav>
        <div class="it7-listcol">
          <div class="it7-tools">${ui.tab==="bag"?`<button type="button" class="it7-btn go it7-create" data-it="create">＋ Criar item</button>`:""}${ui.tab==="shop"?`<div class="it7-city">${ico("mart")}<div><b>Loja de Altamuralha</b><small>A Grande Cidade na montanha, lar do Rochedo Eterno. · ${shopItems().length} itens à venda</small></div></div>`:""}
            <label class="it7-search"><span>⌕</span><input class="it7-q" data-it="q" type="search" placeholder="Buscar item ou efeito (Fire, cura, crítico…)" value="${esc(ui.q)}" aria-label="Buscar item"></label></div>
          <div class="it7-list" role="list"></div>
        </div>
        <aside class="it7-detail" aria-live="polite"></aside>`}</div>
    </div>`;
    if(ui.tab!=="team"&&ui.tab!=="out"&&!ext){renderList();renderDetail();}
    if(ext)ext.after?.(box);
  }
  function renderList(){
    const el=box?.querySelector(".it7-list");if(!el)return;
    const all=filtered();
    const shown=all.slice(0,ui.page*60);
    el.innerHTML=shown.length?shown.map(e=>{const r=read(e);return `<button type="button" role="listitem" class="it7-card${ui.sel===e.id?" on":""}" data-it="sel" data-id="${esc(e.id)}">
      <span class="it7-face">${face(e)}</span>
      <span class="it7-info"><b>${esc(e.name)}</b><small>${r.tags[0]?`${esc(r.tags[0].icon)} ${esc(r.tags[0].label)}`:esc(String(e.description||"").slice(0,60))}</small></span>
      <span class="it7-qty">${e.src==="shop"?fmtMoney(e.cost):e.qty?`×${e.qty}`:""}</span></button>`;}).join("")+(all.length>shown.length?`<button type="button" class="it7-more" data-it="more">Mostrar mais (${all.length-shown.length})</button>`:"")
      :`<p class="it7-empty">${ico(GROUP_ICO[ui.group]||"bag","it7-px big")}<span>${ui.tab==="bag"?"Nenhum item neste bolso. Compre na aba Loja.":"Nenhum item encontrado."}</span></p>`;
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
  function renderDetail(){
    const el=box?.querySelector(".it7-detail");if(!el)return;
    if(ui.create){el.innerHTML=creator();return;}
    const e=ui.sel&&findEntry(ui.sel);
    if(!e){el.innerHTML=`<div class="it7-hint">${ico("bag","it7-px big")}<p>Escolha um item para ver o que ele faz${ui.tab==="bag"?", usar ou dar para um Pokémon segurar":ui.tab==="shop"?" e comprar":""}.</p></div>`;return;}
    const r=read(e),p=cur(),g=groupOf(e);
    const usable=(e.src==="bag"||e.src==="inv")&&e.apiName&&typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(e.apiName)&&g!=="ball";
    const holdable=(e.src==="bag"||e.src==="inv")&&canHold(e);
    const have=e.src==="shop"||e.src==="dex"?owned().filter(o=>o.apiName===e.apiName||o.name===e.name).reduce((a,o)=>a+o.qty,0):e.qty;
    const team=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").slice(0,6);
    el.innerHTML=`<div class="it7-stage"><span class="it7-pedestal">${face(e,72)}</span>
        <b class="it7-name">${esc(e.name)}</b>
        <small class="it7-sub">${ico(GROUP_ICO[g]||"box","it7-px sm")}${esc(GROUPS.find(x=>x[0]===g)?.[1]||"Item")}${e.src==="inv"?" · Inventário":e.src==="bag"?" · Bolsa":""}${have?` · <b>você tem ${have}</b>`:""}</small></div>
      ${r.tags.length?`<div class="it7-tags">${tagChips(r,10)}</div>`:""}
      <p class="it7-desc">${esc(e.description||"Sem descrição.")}</p>
      ${r.usableInBattle&&r.held?`<p class="it7-note">⚔ Funciona sozinho nas batalhas da Arena quando o Pokémon segura o item.</p>`:""}
      ${e.src==="inv"&&e.custom?fxEditor(e.fx||R.KNOWN.find(k=>k.rx.test(e.name))?.fx,`data-name="${esc(e.name)}"`):""}
      <div class="it7-acts">
        ${usable&&p?`<button type="button" class="it7-btn go" data-it="use">Usar em ${esc(p.name)}</button>`:""}
        ${holdable?`<div class="it7-give"><small>Dar para segurar:</small><div>${team.map(x=>{let im="";try{im=displayPokemonImage(x)||"";}catch(err){}return `<button type="button" data-it="give" data-p="${esc(String(x.id))}" title="${esc(x.name)}${x.heldItem?` (segura ${esc(x.heldItem)})`:""}">${im?`<img src="${esc(im)}" alt="" width="34" height="34">`:"◓"}<span>${esc(x.name)}</span>${x.heldItem?`<em>${esc(x.heldItem)}</em>`:""}</button>`;}).join("")}</div></div>`:""}
        ${(e.src==="bag"||e.src==="inv")&&e.qty>0?`<details class="it7-out"${ui.outOpen?" open":""}><summary>${ico("box","it7-px sm")} Tirar da Mochila <small>usado fora da ficha, perdido, dado…</small></summary>
          <div class="it7-out-row"><div class="it7-step"><button type="button" data-it="outq" data-d="-1" aria-label="Menos">−</button><input type="number" min="1" max="${e.qty}" value="${Math.min(ui.outQ||1,e.qty)}" data-it="outn" aria-label="Quantidade"><button type="button" data-it="outq" data-d="1" aria-label="Mais">＋</button></div><small>de ${e.qty}</small></div>
          <div class="it7-out-why">${REASONS.map(([k,l,i])=>`<button type="button" class="it7-btn r-${k}" data-it="out" data-v="${k}">${i} ${l}</button>`).join("")}</div>
          <input class="it7-out-note" data-it="outnote" maxlength="80" placeholder="Anotação (opcional): onde, com quem…">
        </details>`:""}
        ${e.src==="shop"?`<div class="it7-buy"><button type="button" class="it7-btn go" data-it="buy" data-n="1" ${money()<e.cost?"disabled":""}>Comprar 1 · ${fmtMoney(e.cost)}</button><button type="button" class="it7-btn" data-it="buy" data-n="5" ${money()<e.cost*5?"disabled":""}>×5 · ${fmtMoney(e.cost*5)}</button></div>`:""}
        ${e.src==="dex"?(e.cost?`<button type="button" class="it7-btn" data-it="toShop" data-id="${esc(e.apiName)}">Ver na Loja de Altamuralha · ${fmtMoney(e.cost)}</button>`:`<p class="it7-note off">Não é vendido em Altamuralha.</p>`):""}
      </div>`;
  }
  function outView(){
    const L=log(),f=ui.outF||"all",list=L.filter(x=>f==="all"||x.reason===f);
    const day=t=>{const d=new Date(t),n=new Date();const same=(a,b)=>a.toDateString()===b.toDateString();const y=new Date(n);y.setDate(n.getDate()-1);
      return same(d,n)?"Hoje":same(d,y)?"Ontem":d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short"});};
    let last="";
    return `<div class="it7-outv">
      <div class="it7-outhead"><b>Saídas da Mochila</b><small>Tudo o que foi usado, perdido ou dado fica aqui. Errou? Toque em <b>Devolver</b>.</small></div>
      <nav class="it7-outf">${[["all","Tudo"],...REASONS.map(r=>[r[0],r[1]])].map(([k,l])=>`<button type="button" class="${f===k?"on":""}" data-it="outf" data-v="${k}">${l}<em>${k==="all"?L.length:L.filter(x=>x.reason===k).length}</em></button>`).join("")}</nav>
      ${list.length?`<ul class="it7-outlist">${list.map(x=>{const d=day(x.at);const h=d!==last?`<li class="it7-outday">${esc(d)}</li>`:"";last=d;const r=RLAB[x.reason]||RLAB.outro;
        return `${h}<li class="it7-outitem r-${esc(x.reason)}"><span class="it7-face">${face({img:x.api?sprite(x.api):"",icon:x.snap?.icon||"px:box",src:x.src})}</span>
          <span class="it7-info"><b>${esc(x.name)} <em>×${x.qty}</em></b><small><i class="it7-why">${r[2]} ${esc(r[1])}</i>${x.note?` · ${esc(x.note)}`:""} · ${new Date(x.at).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</small></span>
          <button type="button" class="it7-btn" data-it="restore" data-id="${esc(x.id)}">↶ Devolver</button></li>`;}).join("")}</ul>`
        :`<p class="it7-empty">${ico("box","it7-px big")}<span>Nada saiu da Mochila${f!=="all"?" com esse motivo":""} ainda. Para tirar um item, abra a <b>Bolsa</b>, escolha o item e use <b>Tirar da Mochila</b>.</span></p>`}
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
    if(a==="close")close();
    else if(a==="tab"){ui.tab=b.dataset.v;ui.sel=null;ui.page=1;if(ui.tab!=="bag")ui.group=ui.group==="held"&&ui.tab==="shop"?"held":"all";ui.q="";sfx("select");render();}
    else if(a==="group"){ui.group=b.dataset.v;ui.page=1;box.querySelectorAll(".it7-pockets button").forEach(x=>x.classList.toggle("on",x===b));renderList();sfx("select");}
    else if(a==="sel"){ui.create=false;ui.outQ=1;ui.sel=b.dataset.id;box.querySelectorAll(".it7-card").forEach(x=>x.classList.toggle("on",x===b));renderDetail();sfx("select");if(matchMedia("(max-width:760px)").matches)box.querySelector(".it7-detail")?.scrollIntoView({behavior:"smooth",block:"start"});}
    else if(a==="more"){ui.page++;renderList();}
    else if(a==="use"){useOn(findEntry(ui.sel));}
    else if(a==="give"){const p=(state.pokemon||[]).find(x=>String(x.id)===b.dataset.p);giveTo(p,findEntry(ui.sel));render();}
    else if(a==="take"){const p=(state.pokemon||[]).find(x=>String(x.id)===b.dataset.p);takeFrom(p);render();}
    else if(a==="pickFor"){ui.tab="bag";ui.group="held";ui.sel=null;render();toast("Escolha um item segurado e toque no Pokémon em “Dar para segurar”.");}
    else if(a==="buy"){const e2=findEntry(ui.sel);if(e2?.item)buy(e2.item,Number(b.dataset.n||1));render();}
    else if(a==="toShop"){ui.tab="shop";ui.sel="shop:"+b.dataset.id;ui.group="all";render();}
    else if(a==="outq"){const n=box.querySelector("[data-it=outn]");if(n){n.value=Math.max(1,Math.min(Number(n.max||1),Number(n.value||1)+Number(b.dataset.d)));ui.outQ=Number(n.value);}}
    else if(a==="out"){const e2=findEntry(ui.sel);if(!e2)return;const n=Math.max(1,Number(box.querySelector("[data-it=outn]")?.value||1));const note=box.querySelector("[data-it=outnote]")?.value||"";
      const took=removeEntry(e2,n,b.dataset.v,note);if(!took)return;ui.outQ=1;ui.outOpen=false;
      try{renderAll();}catch(err){}save();sfx("cancel");
      toast(`${RLAB[b.dataset.v][2]} ${e2.name} ×${took} saiu da Mochila (${RLAB[b.dataset.v][1].toLowerCase()}). Dá para devolver em Saídas.`);
      if(!findEntry(ui.sel))ui.sel=null;render();}
    else if(a==="create"){ui.create=true;ui.draft={};ui.sel=null;renderDetail();sfx("page");if(matchMedia("(max-width:760px)").matches)box.querySelector(".it7-detail")?.scrollIntoView({behavior:"smooth",block:"start"});}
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
  window.hhItemsUI={recordOf,reconcile,reconcileAll,open,close,interpret:read,groupOf,owned,altPrice,shopItems,ALT,addOfficial,ownedQty,removeEntry,render:()=>{if(ui.open)render();},ico,sprite,inv,esc,fmtMoney,get tab(){return ui.tab;}};
})();
