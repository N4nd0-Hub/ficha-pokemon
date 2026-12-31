/* =========================================================================
   V7 — Mesa na nuvem
   O Mestre cria a mesa e passa o código; cada jogador entra com o código +
   nome e recebe um código pessoal (para abrir a ficha em outro aparelho).
   A ficha continua salva no navegador; a nuvem guarda uma cópia, um resumo
   para o Painel do Mestre, o histórico de mudanças e as entregas do Mestre.
   Tudo passa por funções do banco que conferem um segredo (nada de e-mail).
   ========================================================================= */
(function(){
  "use strict";
  const SB_URL="https://eoteckuikfmhfmkbbndc.supabase.co";
  const SB_KEY="sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8";
  const SB_JS="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  const KEY="hh_mesa_v1";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  /* O login da mesa fica guardado em três lugares (localStorage, IndexedDB e
     um cookie de 400 dias) e o navegador é avisado para não apagar os dados do
     site. Atualizar a página, Ctrl+F5 ou uma versão nova não desconectam. */
  const CK="hh_mesa";
  const LOGIN_KEYS=["player","token","recover","mesa","mesaName","name","gm","gmCode","gmName"];
  const loginOf=v=>{const o={};LOGIN_KEYS.forEach(k=>{if(v&&v[k])o[k]=v[k];});return o;};
  const readCookie=()=>{try{const m=document.cookie.match(/(?:^|;\s*)hh_mesa=([^;]*)/);return m?JSON.parse(decodeURIComponent(m[1])):null;}catch(e){return null;}};
  const writeCookie=v=>{try{const o=loginOf(v);delete o.mesaName;delete o.gmName;const txt=encodeURIComponent(JSON.stringify(o));
    document.cookie=Object.keys(o).length?`${CK}=${txt}; max-age=34560000; path=/; SameSite=Lax${location.protocol==="https:"?"; Secure":""}`:`${CK}=; max-age=0; path=/`;}catch(e){}};
  const idb=(mode,fn)=>new Promise(ok=>{try{const r=indexedDB.open("hh_mesa",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");
    r.onsuccess=()=>{try{const tx=r.result.transaction("kv",mode),st=tx.objectStore("kv"),q=fn(st);tx.oncomplete=()=>ok(q?.result);tx.onerror=()=>ok(null);}catch(e){ok(null);}};r.onerror=()=>ok(null);}catch(e){ok(null);}});
  const load=()=>{let v={};try{v=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){}
    if(!v.player&&!v.gm){const c=readCookie();if(c&&(c.player||c.gm))v={...v,...c};}return v;};
  const store=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}writeCookie(v);idb("readwrite",st=>st.put(loginOf(v),"login"));};
  let M=load();
  let sb=null,dirty=false,pushTimer=null,pushing=false,lastSync=M.lastSync||0,syncErr="",ui={tab:"join"};

  function loadSb(){
    if(window.supabase?.createClient)return Promise.resolve();
    return new Promise((ok,ko)=>{const s=document.createElement("script");s.src=SB_JS;s.onload=ok;s.onerror=()=>ko(new Error("Sem conexão com a nuvem."));document.head.appendChild(s);});
  }
  async function rpc(fn,args){
    await loadSb();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error}=await sb.rpc(fn,args);
    if(error)throw new Error(String(error.message||error).replace(/^.*?:\s*(?=[A-ZÁÉÍÓÚ])/,""));
    return data;
  }
  /* canal ao vivo (Supabase Realtime, só broadcast: nada vai para o banco) */
  async function channel(name){await loadSb();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});return sb.channel(name,{config:{broadcast:{self:false,ack:false}}});}
  const joined=()=>!!(M.player&&(M.token||M.recover));
  const tok=()=>M.token||M.recover;
  /* se a chave deste aparelho deixar de valer, entra de novo sozinho com o código pessoal */
  async function reauth(){
    if(!M.recover)return false;
    try{const r=await rpc("hh_player_recover",{p_recover:M.recover});if(r?.player!==M.player)return false;M.token=r.token;M.mesaName=r.mesaName||M.mesaName;store(M);return true;}catch(e){return false;}
  }
  async function prpc(fn,args){
    try{return await rpc(fn,{...args,p_id:M.player,p_token:tok()});}
    catch(e){if(/inválida/i.test(e.message||"")&&await reauth())return await rpc(fn,{...args,p_id:M.player,p_token:tok()});throw e;}
  }
  const isGm=()=>!!(M.gm&&M.gmCode);

  /* ---------- cópia da ficha para a nuvem (artes encolhidas) ---------- */
  const imgCache=new Map();
  async function shrink(src){
    if(typeof src!=="string"||!src.startsWith("data:")||src.length<60000)return src;
    const k=src.length+":"+src.slice(-80);
    if(imgCache.has(k))return imgCache.get(k);
    let out="";
    try{
      const img=new Image();img.decoding="async";
      await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=src;});
      const s=Math.min(1,360/Math.max(img.naturalWidth,img.naturalHeight));
      const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*s));c.height=Math.max(1,Math.round(img.naturalHeight*s));
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      out=c.toDataURL("image/webp",.84);
    }catch(e){out="";}
    imgCache.set(k,out);return out;
  }
  async function cloudSheet(){
    return encolhe(JSON.parse(JSON.stringify(state)));
  }
  async function encolhe(s){
    for(const list of [s.pokemon||[],s.speciesBank||[]])
      for(const p of list){if(p&&typeof p.imageUrl==="string")p.imageUrl=await shrink(p.imageUrl);
        if(p?.gimmicks?.mega?.snapshot?.imageUrl)p.gimmicks.mega.snapshot.imageUrl=await shrink(p.gimmicks.mega.snapshot.imageUrl);
        for(const h of p?.evolutionHistory||[])if(h?.snap?.imageUrl)h.snap.imageUrl=await shrink(h.snap.imageUrl);}
    return s;
  }

  /* ---------- resumo para o Painel do Mestre ---------- */
  const artOf=p=>{
    const u=String(p?.imageUrl||"");
    if(/^https?:/.test(u))return u;
    const id=Number(p?.apiData?.pokemonId||0)||Number(String(p?.dex||"").replace(/\D/g,""))||0;
    return id&&id<1100?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`:"";
  };
  function summary(){
    const t=state.trainer||{},team=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").slice(0,6);
    const ex=window.hhExplore;let vida=null;try{vida={now:Math.floor(ex.hpNow()),max:ex.maxHp()};}catch(e){}
    const bag=Object.entries(state.combatBag||{}).filter(([,q])=>q>0).map(([k,q])=>({slug:k,q:Number(q)}));
    const inv=(t.inventory?.items||[]).filter(i=>Number(i.qty||0)>0).map(i=>({name:i.name,q:Number(i.qty)}));
    const dex=t.dex||{};
    return {
      trainer:String(t.name||"").slice(0,40),player:String(t.player||"").slice(0,40),photo:/^https?:/.test(String(t.photo||""))?t.photo:"",money:Number(t.money||0),vida,
      team:team.map(p=>({id:p.id,name:String(p.name||"").slice(0,30),level:Number(p.level||1),hp:Number(p.currentHp||0),max:Number(p.maxHp||0),
        types:[p.type1,p.type2].filter(Boolean),img:artOf(p),status:statusOf(p),ppg:Number(p.currentPpg||0),item:p.heldItem||p.item||""})),
      box:(state.pokemon||[]).length-team.length,
      boxList:(state.pokemon||[]).filter(p=>(p.storageGroup||"team")!=="team").slice(0,80).map(p=>({id:p.id,name:String(p.name||"").slice(0,30),level:Number(p.level||1),types:[p.type1,p.type2].filter(Boolean)})),
      applied:(M.applied||[]).slice(-40),
      caps:CAPS,h:sheetHash(),
      bag,inv,
      badges:(t.badges||[]).filter(b=>b&&b.earned).map(b=>String(b.name||"Insígnia")),
      dex:(c=>({seen:c?c.v+c.ev:0,caught:c?c.c+c.ec:0}))(window.hhPoryRegras?.conta(t)),
      at:Date.now()
    };
  }
  /* o que esta versão da ficha sabe aplicar (o painel do Mestre confere antes de enviar) */
  const CAPS=["swap","edit2"];
  /* muda quando algo da ficha dos Pokémon muda: avisa o painel que vale buscar a ficha de novo */
  function sheetHash(){
    let h=5381;const s=JSON.stringify((state.pokemon||[]).map(p=>[p.id,p.stats,p.baseStats,p.natureName,p.type1,p.type2,p.abilityName,p.abilityText,p.heldItem,p.happiness,!!p.shiny,p.gimmicks?.tera?.fixed,p.gimmicks?.zMove?.crystal,(p.moves||[]).filter(m=>m.active).map(m=>[m.name,m.power]),(p.evolutionHistory||[]).length]));
    for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);
  }
  const swapped=new Set();// trocas de versão feitas pelo Mestre: não contam como evolução no histórico
  function statusOf(p){try{return normalizePokemonStatusCondition(p)||"";}catch(e){return (Array.isArray(p.conditions)&&p.conditions[0])||"";}}
  /* o que mudou desde o último envio vira uma linha no histórico */
  function diff(a,b){
    if(!a||!b)return [];
    const out=[],push=(text,kind="change")=>out.push({text,kind});
    if(a.money!==b.money)push(`Dinheiro ₽ ${a.money.toLocaleString("pt-BR")} → ₽ ${b.money.toLocaleString("pt-BR")}`,"money");
    const ai=new Map(a.team.map(p=>[p.id,p])),bi=new Map(b.team.map(p=>[p.id,p]));
    for(const p of b.team){const o=ai.get(p.id);
      if(!o)push(`${p.name} (Lv. ${p.level}) entrou na equipe`,"team");
      else{if(swapped.delete(p.id))push(`${o.name} trocou de versão${o.name!==p.name?`: agora é ${p.name}`:""}`,"evo");else if(o.name!==p.name)push(`${o.name} evoluiu para ${p.name}`,"evo");
        if(o.level!==p.level)push(`${p.name}: Lv. ${o.level} → Lv. ${p.level}`,"level");}}
    for(const p of a.team)if(!bi.has(p.id))push(`${p.name} saiu da equipe`,"team");
    const qa=new Map([...a.bag.map(x=>[x.slug,x.q]),...a.inv.map(x=>["inv:"+x.name,x.q])]),qb=new Map([...b.bag.map(x=>[x.slug,x.q]),...b.inv.map(x=>["inv:"+x.name,x.q])]);
    const nm=k=>k.startsWith("inv:")?k.slice(4):(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.get(k)?.name)||(typeof POKEAPI_ITEM_BY_SLUG!=="undefined"&&POKEAPI_ITEM_BY_SLUG.get(k)?.name)||k;
    const ch=[];new Set([...qa.keys(),...qb.keys()]).forEach(k=>{const d=(qb.get(k)||0)-(qa.get(k)||0);if(d)ch.push(`${d>0?"+":"−"}${Math.abs(d)} ${nm(k)}`);});
    if(ch.length)push(`Itens: ${ch.slice(0,8).join(", ")}${ch.length>8?"…":""}`,"items");
    const nb=(b.badges||[]).filter(x=>!(a.badges||[]).includes(x));if(nb.length)push(`Nova insígnia: ${nb.join(", ")}`,"badge");
    return out;
  }

  /* ---------- envio ---------- */
  function markDirty(){if(!joined())return;dirty=true;paintBtn();clearTimeout(pushTimer);pushTimer=setTimeout(push,Math.max(6000,ultimo+12000-Date.now()));}
  /* base: o que a nuvem já tem, em partes, e a versão que ela respondeu */
  let base=null,ultimo=0,falhas=0;
  async function push(force=false){
    if(!joined()||pushing||(!dirty&&!force))return;
    pushing=true;dirty=false;paintBtn();
    try{
      const sum=summary(),events=diff(M.lastSum,sum);
      const FP=window.hhFichaParcial,agora=FP.corta(state),m=FP.muda(base,agora);let resp=null;
      if(m?.nada)resp=await prpc("hh_player_push",{p_sheet:null,p_summary:sum,p_events:events});
      else if(m){
        const mons=Object.values(m.mons);await encolhe({pokemon:mons,speciesBank:m.top.speciesBank});
        resp=await prpc("hh_player_patch",{p_rev:base.rev,p_top:m.top,p_del:m.del,p_mons:m.mons,p_order:m.ordem,p_summary:sum,p_events:events});
        if(resp?.full)resp=null;
      }
      if(!resp){base=null;resp=await prpc("hh_player_push",{p_sheet:agora.ok?await encolhe(FP.junta(agora)):await cloudSheet(),p_summary:sum,p_events:events});}
      base=resp?.rev!=null?{...agora,rev:resp.rev}:null;falhas=0;
      M.lastSum=sum;M.lastSync=lastSync=Date.now();syncErr="";store(M);
    }catch(e){syncErr=e.message||"Falha ao enviar";dirty=true;if(/inválida/i.test(syncErr))syncErr="Você foi removido da mesa ou o código pessoal mudou. Entre de novo pela aba Outro aparelho.";
      /* tenta de novo sozinho, cada vez com mais espaço */
      falhas++;clearTimeout(pushTimer);pushTimer=setTimeout(push,Math.min(300000,15000*2**(falhas-1)));}
    ultimo=Date.now();pushing=false;paintBtn();if(ui.open)render();
  }

  /* ---------- entregas do Mestre ---------- */
  async function pullGrants(){
    if(!joined())return;
    if(pullGrants.busy)return;pullGrants.busy=true;
    let list=[];try{list=await prpc("hh_player_grants",{})||[];}catch(e){pullGrants.busy=false;return;}
    let n=0;
    for(const g of list){
      let ok=false;
      // troca de versão: só consome a entrega depois de achar a espécie (sem internet, tenta de novo depois)
      try{if(!await prepareGrant(g))continue;}catch(e){continue;}
      try{ok=await prpc("hh_player_claim",{p_grant:g.id});}catch(e){ok=false;}
      if(!ok)continue;
      let msg="";try{msg=await applyGrant(g);}catch(e){console.error(e);}
      M.applied=[...(M.applied||[]),g.id].slice(-40);n++;
      if(msg)toast((g.kind==="patch"?"♛ Mestre: ":"🎁 Do Mestre: ")+msg+(g.note?` — “${g.note}”`:""));
    }
    if(n){store(M);try{renderAll();}catch(e){}try{saveState();}catch(e){}dirty=true;setTimeout(()=>push(true),400);}
    pullGrants.busy=false;
  }
  /* ---------- mudanças que o Mestre fez com a ficha aberta na aba dele ----------
     Chegam como mudanças pontuais. A fila na nuvem só esvazia depois que a ficha daqui
     aplicou, salvou e subiu: se a página fechar no meio, elas chegam de novo e dão no mesmo. */
  const digitando=()=>{const e=document.activeElement;return !!e&&(/^(TEXTAREA|SELECT)$/.test(e.tagName)||e.isContentEditable||e.tagName==="INPUT"&&!/^(button|checkbox|radio|range|color|file)$/i.test(e.type));};
  async function pullEdits(){
    const O=window.hhFichaOps;if(!joined()||!O||pullEdits.busy)return;pullEdits.busy=true;
    try{
      const L=await prpc("hh_player_edits",{})||[];if(!L.length){pullEdits.n=0;return;}
      // espera um pouco quem está escrevendo, sem segurar para sempre
      if(digitando()&&(pullEdits.n=(pullEdits.n||0)+1)<4)return;pullEdits.n=0;
      const feitas=new Set(M.edits||[]),novas=L.filter(e=>!feitas.has(e.id));
      if(novas.length){
        const s0=summary(),ev=diff(M.lastSum,s0),nomes=new Set();
        for(const e of novas){O.onde(e.ops,state).forEach(n=>nomes.add(n));O.apply(state,e.ops);}
        if(!(state.pokemon||[]).includes(current)){current=getCurrent();if(current)state.currentId=current.id;}
        try{ensureTrainerData();}catch(e){}
        try{renderAll();}catch(e){console.error(e);}
        await flushLocalSave({reason:"Mudanças do Mestre"});
        M.edits=[...(M.edits||[]),...novas.map(e=>e.id)].slice(-60);store(M);
        // o histórico já tem a linha do Mestre: aqui sobe só o que era do jogador
        while(pushing)await new Promise(q=>setTimeout(q,150));
        if(ev.length)prpc("hh_player_push",{p_sheet:null,p_summary:s0,p_events:ev}).catch(()=>{});
        M.lastSum=summary();store(M);
        const N=[...nomes];toast(`♛ O Mestre atualizou a sua ficha: ${N.slice(0,3).join(", ")}${N.length>3?` e mais ${N.length-3}`:""}.`);
        document.dispatchEvent(new CustomEvent("hh:mestre-editou"));
      }
      while(pushing)await new Promise(q=>setTimeout(q,150));
      dirty=true;await push(true);
      if(!syncErr)await prpc("hh_player_edit_done",{p_ids:L.map(e=>e.id)});
    }catch(e){console.warn("Mudanças do Mestre:",e?.message||e);}
    finally{pullEdits.busy=false;}
  }
  function applyGrant(g){
    const p=g.payload||{},t=ensureTrainerData();
    const team=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team");
    if(g.kind==="money"){t.money=Math.max(0,Number(t.money||0)+Number(p.n||0));return `₽ ${Number(p.n||0).toLocaleString("pt-BR")}`;}
    if(g.kind==="item"){
      const n=Math.max(1,Number(p.n||1));
      if(p.slug&&window.hhItemsUI?.addOfficial){window.hhItemsUI.addOfficial(p.slug,n);return `${p.label||p.slug}`;}
      window.hhTrainerInventory?.add({name:p.name||"Item",icon:"📦",category:"other",desc:p.desc||"Presente do Mestre.",price:0},n);return `${p.name||"Item"} ×${n}`;
    }
    if(g.kind==="ppg"){const n=Number(p.n||0);team.forEach(x=>{x.currentPpg=Math.max(0,Number(x.currentPpg||0)+n);});return `+${n} PPg para cada Pokémon da equipe`;}
    if(g.kind==="vida"){try{const X=window.hhExplore.state;X.hp=window.hhExplore.maxHp();X.at=Date.now();}catch(e){}return "Vida de exploração cheia";}
    if(g.kind==="badge"){
      // usa o estojo de insígnias do Cartão de Treinador: acende a de mesmo nome ou a próxima vazia
      t.badges=Array.isArray(t.badges)?t.badges:[];
      let b=t.badges.find(x=>String(x.name||"").toLowerCase()===String(p.name||"").toLowerCase())||(p.verdadeira&&p.type&&t.badges.find(x=>x.earned&&x.type===p.type))||t.badges.find(x=>!x.earned);
      if(!b){b={id:Math.random().toString(36).slice(2,14)};t.badges.push(b);}
      Object.assign(b,{name:p.name||b.name,earned:true,type:p.type||b.type||"",note:p.note||b.note||"",...(p.verdadeira?{verdadeira:true}:{})});
      if(p.verdadeira){setTimeout(()=>{try{window.hhBadgeCase?.cerimonia?.(b);window.hhBadgeCase?.render?.();}catch(e){}},900);return `Forma verdadeira: ${b.name}`;}
      return `Insígnia ${p.name||""}`;}
    if(g.kind==="quest"){t.quests=t.quests||[];if(!t.quests.some(q=>q.id===p.id))t.quests.push({...p,at:Date.now(),done:false});try{document.dispatchEvent(new CustomEvent("hh:quest",{detail:p}));}catch(e){}return `Nova missão: ${p.title||""}`;}
    if(g.kind==="note"&&p.frost){try{return window.hhExplore?.frost?.(p.frost)||"Frostrine";}catch(e){return "Frostrine";}}
    if(g.kind==="note")return p.text||"recado";
    if(g.kind==="patch")return applyPatch(p);
    if(g.kind==="mon")return giveMon(p);
    return "";
  }

  /* ---------- mudanças feitas pelo Mestre (combate, correções) ---------- */
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const numOp=(cur,o)=>o==null?cur:typeof o==="object"?("set" in o?Number(o.set):Number(cur||0)+Number(o.add||0)):Number(o);
  function withCurrent(X,fn){
    const back=current;
    try{current=X;state.currentId=X.id;return fn();}
    finally{const keep=(state.pokemon||[]).includes(back)?back:(state.pokemon||[])[0];if(keep){current=keep;state.currentId=keep.id;}}
  }
  async function prepareGrant(g){
    if(g.kind!=="patch")return true;
    for(const op of g.payload?.ops||[]){
      const w=op?.swap;if(op.t!=="mon"||!w)continue;
      if(w.src==="gm"){
        const B=window.HH_GM_CATALOG_BRIDGE;if(!B)return false;
        const find=()=>B.getCatalog().find(s=>String(s.gmId)===String(w.id)&&!s.megaOnly);
        let sp=find();
        if(!sp||Number(sp.revision||1)<Number(w.rev||1)){await B.refresh(true);sp=find();if(!sp&&!B.getStatus().online)return false;}
        w._sp=sp||null;// publicada e depois despublicada: usa a cópia que veio na entrega
      }else if(w.src==="official"){
        const res=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(w.id)}/`);if(!res.ok&&res.status!==404)return false;
        w._ok=res.ok;
      }
    }
    return true;
  }
  /* Troca a versão de um Pokémon sem perder o investimento.
     Ficam: nível, pontos investidos, Nature, golpes equipados, item, PPg, felicidade, Tera, cristal, diário. */
  async function swapSpecies(X,w){
    const G=window.hhGmPatch,back=current,a=document.getElementById("preserveInvestedStats"),b=document.getElementById("syncCurrentStats"),old=[a?.checked,b?.checked];
    current=X;state.currentId=X.id;
    try{
      if(X.formActive){if(X.formDelta)window.hhTriggerForms?.desliga(X);if(X.formBaseTypes){X.type1=X.formBaseTypes[0];X.type2=X.formBaseTypes[1]||"";}X.formActive=null;X.formBaseTypes=null;}
      clearTemporaryGimmicksForSpeciesChange();
      const snap=JSON.parse(JSON.stringify(X));delete snap.evolutionHistory;
      const inv=w.invest?{...G.investOf(X),...w.invest}:G.investOf(X),hp={maxHp:X.maxHp,currentHp:X.currentHp,stats:X.stats};
      const fromName=X.name,v=w.pv||{};
      if(w._sp){
        const sp=w._sp;applyIntegratedCustomSpecies(sp,{preserveInvested:true,syncCurrent:false});
        const trig=(sp.forms||[]).filter(f=>f.formType==="trigger").map(f=>({id:f.id,name:f.name,types:f.types,baseStats:f.baseStats,image:f.image?.dataUrl||"",trigger:f.trigger||{},specialRules:f.specialRules||[]}));
        X.triggerForms=trig;Object.assign(X.apiData,{gmCatalogId:sp.gmId,gmCatalogRevision:sp.revision});
      }else if(w._ok){
        if(a)a.checked=true;if(b)b.checked=false;
        const before=JSON.stringify(X.apiData||{});
        await searchPokemonFromApi(String(w.id),{official:true});
        X.triggerForms=[];if(JSON.stringify(X.apiData||{})===before)w._ok=false;
      }
      if(!w._sp&&!w._ok){// cópia da entrega: tipos, base, arte e Ability
        if(!v.base)return "";
        X.name=v.name||X.name;X.type1=v.types?.[0]||X.type1;X.type2=v.types?.[1]||"";X.baseStats={...v.base};if(v.img)X.imageUrl=v.img;
        if(v.ability){X.abilityName=v.ability;X.abilityText=v.abilityText||"";}
      }
      Object.assign(X,hp);G.setStats(X,G.totals(X,X.baseStats,inv));
      X.moves=G.mergeMoves(snap.moves,X.moves,X.level);
      if(w.ability==="keep"){X.abilityName=snap.abilityName;X.abilityText=snap.abilityText;X.abilityFromSpecies=snap.abilityFromSpecies||"";}
      else if(w.ability){const ab=(w._sp?.abilities||[]).find(z=>z.name===w.ability);X.abilityName=w.ability;const tx=ab?.description||w.abilityText||"";if(tx)X.abilityText=tx;X.abilityFromSpecies=ab?.description?ab.name:"";}
      if(w.name)X.name=String(w.name).slice(0,40);
      X.evolutionHistory=[...(X.evolutionHistory||[]),{at:Date.now(),fromName,toName:v.name||X.name,snap,gm:true}].slice(-1);
      X.evoAlerted=[];swapped.add(X.id);
      return v.name&&v.name!==fromName?`${fromName} virou ${v.name}`:`${X.name} foi atualizado`;
    }finally{
      if(a)a.checked=old[0];if(b)b.checked=old[1];
      const keep=(state.pokemon||[]).includes(back)?back:(state.pokemon||[])[0];if(keep){current=keep;state.currentId=keep.id;}
    }
  }
  function undoSwap(X){
    const h=(X.evolutionHistory||[]).slice(-1)[0];if(!h?.snap)return "";
    const id=X.id,group=X.storageGroup,name=X.name;
    Object.keys(X).forEach(k=>{delete X[k];});Object.assign(X,JSON.parse(JSON.stringify(h.snap)),{id,storageGroup:group,evolutionHistory:[]});swapped.add(id);
    return `${name} voltou a ser ${X.name}`;
  }
  /* ajustes finos: Nature, tipos, pontos, Ability, felicidade, shiny, Tera, golpes equipados */
  async function fineEdit(X,op){
    const G=window.hhGmPatch;
    if("nature" in op){const n=findPokemonNature(op.nature);if(n){X.natureName=n.name;X.naturePlus=n.plus;X.natureMinus=n.minus;syncNatureBonus(X);}}
    if(op.invest){G.setStats(X,G.totals(X,X.baseStats,{...G.investOf(X),...op.invest}));}
    if(op.types){delete X.labType;X.type1=op.types[0]||X.type1;X.type2=op.types[1]&&op.types[1]!==X.type1?op.types[1]:"";}
    if(op.ability){X.abilityName=String(op.ability.name||"").slice(0,60);let tx=op.ability.text;
      if(!tx){tx=findCustomAbility(X.abilityName)?.description||"";if(!tx)try{tx=await fetchAbilityDescription(X.abilityName.toLowerCase().replace(/[^a-z0-9]+/g,"-"));}catch(e){}}
      X.abilityText=String(tx||"").slice(0,3000);X.abilityFromSpecies=op.ability.text?X.abilityName:"";}
    if(op.happy!=null)X.happiness=clamp(Math.round(Number(op.happy)||0),0,255);
    if("shiny" in op)X.shiny=!!op.shiny;
    if("tera" in op){ensurePage2Data(X);X.gimmicks.tera.fixed=op.tera||"";}
    if(op.move){const m=(X.moves||[]).find(z=>String(z.id)===String(op.move.id));if(m&&(!op.move.on||(X.moves||[]).filter(z=>z.active).length<5))m.active=!!op.move.on;}
  }
  async function applyPatch(p){
    const t=ensureTrainerData(),out=[];
    for(const op of p.ops||[]){
      try{
        if(op.t==="mon"){
          const X=(state.pokemon||[]).find(x=>x.id===op.id);if(!X)continue;
          if(op.release){state.pokemon=state.pokemon.filter(x=>x!==X);out.push(`${X.name} foi solto`);continue;}
          if(op.swap){const m=await swapSpecies(X,op.swap);if(m)out.push(m);continue;}
          if(op.undoSwap){const m=undoSwap(X);if(m)out.push(m);continue;}
          await fineEdit(X,op);
          if(op.name&&op.name!==X.name)X.name=String(op.name).slice(0,40);
          if(op.level&&Number(op.level)!==Number(X.level)){
            const lv=clamp(Math.round(Number(op.level)),1,100);
            withCurrent(X,()=>{const el=document.getElementById("level");
              if(el){el.value=String(lv);el.dispatchEvent(new Event("change",{bubbles:true}));}else{X.level=lv;try{syncNatureBonus(X);}catch(e){}}});
          }
          const max=Math.max(1,Number(X.maxHp||1));
          if(op.heal){X.currentHp=max;X.conditions=[];try{resetStatusRuntimeFor(X,"");}catch(e){}}
          if(op.hp!=null)X.currentHp=clamp(Math.round(numOp(X.currentHp,op.hp)),0,max);
          if("status" in op){const s=op.status?normalizeStatusInternalName(op.status):"";X.conditions=s?[s]:[];try{resetStatusRuntimeFor(X,s);}catch(e){}}
          if(op.ppg!=null)X.currentPpg=Math.max(0,Math.round(numOp(X.currentPpg,op.ppg)));
          if("item" in op){const it=String(op.item||"").trim();
            if(it&&typeof registerOfficialItem==="function"&&typeof officialItemByQuery==="function"&&officialItemByQuery(it))withCurrent(X,()=>{try{registerOfficialItem(it,{equip:true});}catch(e){X.heldItem=it;}});
            else X.heldItem=it;}
          if(op.group==="team"||op.group==="box")X.storageGroup=op.group;
        }
        else if(op.t==="money")t.money=Math.max(0,Math.round(numOp(t.money,op.v)*100)/100);
        else if(op.t==="bag"){state.combatBag=state.combatBag||{};const q=Math.max(0,Math.round(numOp(state.combatBag[op.slug],op.v)));if(q)state.combatBag[op.slug]=q;else delete state.combatBag[op.slug];}
        else if(op.t==="inv"){const items=t.inventory?.items||[];const it=items.find(i=>i.name===op.name);if(it){it.qty=Math.max(0,Math.round(numOp(it.qty,op.v)));if(!it.qty)t.inventory.items=items.filter(i=>i!==it);}}
        else if(op.t==="vida"){try{const X=window.hhExplore.state,mx=window.hhExplore.maxHp();X.hp=clamp(numOp(window.hhExplore.hpNow(),op.v),0,mx);X.at=Date.now();}catch(e){}}
        else if(op.t==="healAll"){(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").forEach(x=>{x.currentHp=Math.max(1,Number(x.maxHp||1));x.conditions=[];try{resetStatusRuntimeFor(x,"");}catch(e){}});out.push("equipe curada");}
      }catch(e){console.error("patch",op,e);}
    }
    return p.label||out.join(", ")||"ficha ajustada";
  }
  async function giveMon(p){
    const name=String(p.species||"").trim();if(!name||typeof createBlankPokemon!=="function")return "";
    const back=current,teamCount=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").length;
    let gm=null;try{gm=(window.HH_GM_CATALOG_BRIDGE?.getCatalog()||[]).find(s=>String(s.name||"").toLowerCase()===name.toLowerCase());}catch(e){}
    createBlankPokemon();const fresh=current;
    try{await searchPokemonFromApi(gm?gm.id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),gm?{}:{official:true});}catch(e){}
    if(!fresh.name||/^novo/i.test(fresh.name))fresh.name=name;
    fresh.storageGroup=p.group==="box"||teamCount>=6?"box":"team";
    if(p.shiny)fresh.shiny=true;window.hhPorydex?.pegou(fresh);
    const lv=clamp(Number(p.level)||5,1,100);
    if(lv>1&&current===fresh){const el=document.getElementById("level");if(el){el.value=String(lv);el.dispatchEvent(new Event("change",{bubbles:true}));}else fresh.level=lv;}
    if(p.nick)fresh.name=String(p.nick).slice(0,40);
    fresh.notes=[fresh.notes,"Recebido do Mestre."].filter(Boolean).join("\n");
    if(back&&(state.pokemon||[]).includes(back)){current=back;state.currentId=back.id;}
    return `${fresh.name} (Lv. ${fresh.level}) ${fresh.storageGroup==="team"?"entrou na equipe":"foi para o PC"}`;
  }

  /* ---------- ações ---------- */
  async function act(kind,form){
    const f=k=>String(form?.querySelector(`[name=${k}]`)?.value||"").trim();
    ui.busy=true;ui.err="";render();
    try{
      if(kind==="join"){
        if(!f("code")||!f("name"))throw new Error("Preencha o código da mesa e o seu nome.");
        const r=await rpc("hh_mesa_join",{p_code:f("code"),p_name:f("name")});
        M={...M,player:r.player,token:r.token,recover:String(r.recover||"").replace(/[^A-Za-z0-9]/g,"").toUpperCase()||r.recover,mesa:r.mesa,mesaName:r.mesaName,name:f("name"),lastSum:null};store(M);
        ui.fresh=true;await push(true);toast(`Você entrou na mesa ${r.mesaName}!`);
      }else if(kind==="recover"){
        if(!f("recover"))throw new Error("Digite o seu código pessoal.");
        const r=await rpc("hh_player_recover",{p_recover:f("recover")});
        const hasLocal=(state.pokemon||[]).length>0;
        if(r.sheet&&(!hasLocal||confirm(`Abrir a ficha de ${r.name} da nuvem neste aparelho?\nAs fichas que estão aqui agora serão substituídas.\n(Exporte um JSON antes, se quiser guardar.)`))){
          applyRestoredLocalState(r.sheet);try{saveState();}catch(e){}
        }
        M={...M,player:r.player,token:r.token,recover:f("recover").toUpperCase(),mesa:r.mesa,mesaName:r.mesaName,name:r.name,lastSum:summary()};store(M);
        toast(`Ficha de ${r.name} aberta neste aparelho.`);
      }else if(kind==="create"){
        const r=await rpc("hh_mesa_create",{p_name:f("mesa")||"Mesa"});
        M={...M,gmCode:r.code,gm:r.gm,gmName:r.name};store(M);ui.newGm=true;
      }else if(kind==="gmlogin"){
        const r=await rpc("hh_gm_overview",{p_code:f("code"),p_gm:f("gm")});
        M={...M,gmCode:r.mesa,gm:f("gm").toUpperCase(),gmName:r.name};store(M);toast("Mestre conectado à mesa "+r.name+".");
      }
    }catch(e){ui.err=e.message||String(e);}
    ui.busy=false;if(!ui.err&&(kind==="join"||kind==="recover")&&joined()&&ui.volta){const v=ui.volta;ui.volta=null;paintBtn();close();v();return;}render();paintBtn();
  }
  async function leave(){
    if(!confirm("Sair da mesa? A cópia da sua ficha na nuvem é apagada; as fichas deste aparelho continuam aqui."))return;
    try{await prpc("hh_player_leave",{});}catch(e){}
    M={gm:M.gm,gmCode:M.gmCode,gmName:M.gmName};store(M);render();paintBtn();
  }

  /* ---------- interface ---------- */
  let root=null,btn=null;
  function mount(){
    if(btn)return;
    const bar=document.getElementById("mobileToolsPanel");if(!bar)return;
    btn=document.createElement("button");btn.type="button";btn.className="btn ms7-btn";btn.id="mesaBtn";
    btn.innerHTML=`<i class="ms7-dot"></i><span>Mesa</span>`;
    const ref=document.getElementById("exportBtn");bar.insertBefore(btn,ref||null);
    btn.addEventListener("click",open);
    root=document.createElement("div");root.className="ms7";root.hidden=true;document.body.appendChild(root);
    root.addEventListener("click",e=>{
      const b=e.target.closest("[data-ms]");if(e.target===root)return close();if(!b)return;
      const a=b.dataset.ms;
      if(a==="close")close();
      else if(a==="tab"){ui.tab=b.dataset.v;ui.err="";render();}
      else if(a==="sync"){dirty=true;push(true);}
      else if(a==="leave")leave();
      else if(a==="reveal"){ui.show=!ui.show;render();}
      else if(a==="copy"){navigator.clipboard?.writeText(b.dataset.v).then(()=>toast("Copiado!"),()=>{});}
      else if(a==="gm-open"){close();window.hhGmPanel?.open();}
      else if(a==="gm-out"){if(confirm("Desconectar o Mestre deste aparelho? Guarde o código do Mestre para entrar de novo.")){delete M.gm;delete M.gmCode;delete M.gmName;store(M);render();}}
      else if(a==="ok-new"){ui.newGm=false;ui.fresh=false;render();}
      else if(a==="rename"){const n=prompt("Nome do jogador na mesa (não muda nada na ficha):",M.name||"");if(n&&n.trim()){prpc("hh_player_rename",{p_name:n.trim()}).then(v=>{M.name=v;store(M);render();toast("Nome do jogador atualizado na mesa.");},e=>toast(e.message));}}
    });
    root.addEventListener("submit",e=>{e.preventDefault();act(e.target.dataset.ms,e.target);});
    paintBtn();
  }
  function paintBtn(){
    if(!btn)return;
    const st=!joined()?"off":pushing?"busy":syncErr?"err":dirty?"wait":"ok";
    btn.dataset.st=st;btn.classList.toggle("gm",isGm());
    btn.title=!joined()?(isGm()?"Mesa (Mestre)":"Mesa na nuvem: entrar ou criar"):st==="ok"?`Mesa ${M.mesaName}: ficha sincronizada`:st==="err"?"Não consegui enviar a ficha: "+syncErr:"Enviando a ficha para a mesa…";
  }
  const ago=t=>{if(!t)return "ainda não";const s=Math.round((Date.now()-t)/1000);return s<60?"agora há pouco":s<3600?`há ${Math.round(s/60)} min`:`há ${Math.round(s/3600)} h`;};
  /* volta: o que fazer depois de entrar na mesa (o Chalé manda abrir ele mesmo) */
  function open(o){mount();if(!root)return;ui.volta=typeof o?.volta==="function"?o.volta:null;if(o?.aba&&!joined())ui.tab=o.aba;ui.err="";ui.open=true;root.hidden=false;root.innerHTML="";render();pullGrants();try{document.getElementById("mobileToolsPanel")?.classList.remove("open");}catch(e){}}
  function close(){ui.open=false;root.hidden=true;ui.err="";}
  function render(){
    if(!root||root.hidden)return;
    const err=ui.err?`<p class="ms7-err">${esc(ui.err)}</p>`:"";
    let body="";
    if(ui.newGm&&isGm()){
      body=`<div class="ms7-new"><h3>Mesa criada!</h3>
        <p>Passe este código para os jogadores:</p>
        <button type="button" class="ms7-code big" data-ms="copy" data-v="${esc(M.gmCode)}">${esc(M.gmCode)}<small>copiar</small></button>
        <p>E guarde <b>só para você</b> o código do Mestre. É ele que abre o Painel do Mestre em outro aparelho:</p>
        <button type="button" class="ms7-code" data-ms="copy" data-v="${esc(M.gm)}">${esc(M.gm)}<small>copiar</small></button>
        <button type="button" class="ms7-go" data-ms="ok-new">Pronto, guardei</button></div>`;
    }else if(joined()){
      body=`<div class="ms7-in">
        <div class="ms7-mesa"><small>Você está na mesa</small><b>${esc(M.mesaName||"")}</b><span>código ${esc(M.mesa||"")}</span></div>
        <div class="ms7-who"><div><small>Jogador</small><b>${esc(M.name||"")}</b><em>Só na mesa: o Cartão de Treinador não muda.</em></div><button type="button" class="ms7-mini" data-ms="rename">Trocar nome</button></div>
        <div class="ms7-sync ${syncErr?"err":""}"><i class="ms7-dot" data-st="${btn?.dataset.st||""}"></i><span>${pushing?"Enviando a ficha…":syncErr?"Não consegui enviar: "+esc(syncErr):`Ficha na nuvem: ${ago(lastSync)}`}</span><button type="button" class="ms7-mini" data-ms="sync">Enviar agora</button></div>
        <div class="ms7-rec"><small>Seu código pessoal</small><p>Use para abrir a sua ficha em outro aparelho (só uma vez por aparelho: depois fica salvo, mesmo atualizando a página). Não passe para ninguém.</p>
          ${ui.show?`<button type="button" class="ms7-code" data-ms="copy" data-v="${esc(M.recover||"")}">${esc(M.recover||"—")}<small>copiar</small></button>`:`<button type="button" class="ms7-mini" data-ms="reveal">Mostrar código</button>`}</div>
        ${ui.fresh?`<p class="ms7-hint">✨ Pronto! A ficha é enviada sozinha alguns segundos depois de cada mudança. O Mestre vê o seu time e pode mandar presentes.</p>`:""}
        <button type="button" class="ms7-link" data-ms="leave">Sair da mesa</button></div>`;
    }else{
      const t=ui.tab;
      body=`<nav class="ms7-tabs">${[["join","Entrar"],["recover","Outro aparelho"],["gm","Sou o Mestre"]].map(([k,l])=>`<button type="button" class="${t===k?"on":""}" data-ms="tab" data-v="${k}">${l}</button>`).join("")}</nav>
        ${t==="join"?`<form data-ms="join" class="ms7-form"><p>Peça o código da mesa ao Mestre. Suas fichas continuam neste navegador; a mesa guarda uma cópia.</p>
          <label>Código da mesa<input name="code" maxlength="8" autocomplete="off" placeholder="EX: K7QM2D" required></label>
          <label>Nome do jogador<input name="name" maxlength="40" value="${esc(M.name||"")}" placeholder="Quem joga com esta ficha" required></label>
          <small class="ms7-sub">Só para a mesa e o Mestre: não muda o nome do treinador nem nada na ficha.</small>
          <button class="ms7-go" ${ui.busy?"disabled":""}>${ui.busy?"Entrando…":"Entrar na mesa"}</button></form>`
        :t==="recover"?`<form data-ms="recover" class="ms7-form"><p>Já está numa mesa em outro aparelho? Digite o seu <b>código pessoal</b> para trazer a ficha para cá.</p><p class="ms7-onde">Onde achar: no outro aparelho, abra <b>Central › Mesa</b> e toque em <b>Mostrar código</b>.</p>
          <label>Código pessoal<input name="recover" maxlength="12" autocomplete="off" placeholder="XXXX-XXXX" required></label>
          <button class="ms7-go" ${ui.busy?"disabled":""}>${ui.busy?"Abrindo…":"Abrir minha ficha"}</button></form>`
        :`<form data-ms="create" class="ms7-form"><p>Crie a mesa e passe o código para os jogadores. No <b>Painel do Mestre</b> você vê o time de todos e manda presentes.</p>
          <label>Nome da mesa<input name="mesa" maxlength="60" placeholder="Ex.: Elysius — Quinta à noite"></label>
          <button class="ms7-go" ${ui.busy?"disabled":""}>Criar mesa</button></form>
          <form data-ms="gmlogin" class="ms7-form alt"><p>Já tem uma mesa? Entre com os dois códigos.</p>
          <div class="ms7-row"><label>Código da mesa<input name="code" maxlength="8" required></label><label>Código do Mestre<input name="gm" maxlength="20" required></label></div>
          <button class="ms7-go ghost" ${ui.busy?"disabled":""}>Entrar como Mestre</button></form>`}`;
    }
    const gmBox=isGm()&&!ui.newGm?`<div class="ms7-gm"><span>♛ Mestre da mesa <b>${esc(M.gmName||"")}</b> (${esc(M.gmCode)})</span><button type="button" class="ms7-go" data-ms="gm-open">Abrir Painel do Mestre</button><button type="button" class="ms7-link" data-ms="gm-out">desconectar</button></div>`:"";
    const html=`<header><b>☁ Mesa</b><button type="button" class="ms7-x" data-ms="close" aria-label="Fechar">✕</button></header>${err}${body}${gmBox}`;
    // só troca o conteúdo; a caixa fica (a animação de entrada não repete e nada pisca)
    let card=root.querySelector(".ms7-card");
    if(card&&card._html===html)return;
    const keep=root.contains(document.activeElement)&&document.activeElement.tagName==="INPUT"?{n:document.activeElement.name,v:document.activeElement.value}:null;
    if(!card){card=document.createElement("div");card.className="ms7-card";card.setAttribute("role","dialog");card.setAttribute("aria-label","Mesa na nuvem");root.appendChild(card);}
    card.innerHTML=html;card._html=html;
    if(keep){const i=card.querySelector(`input[name="${keep.n}"]`);if(i){i.value=keep.v;i.focus();}}
  }

  /* ---------- liga no salvamento da ficha ---------- */
  function hook(){
    if(typeof window.saveState!=="function"||window.saveState.__mesa)return;
    const orig=window.saveState;
    const wrapped=function(...a){const r=orig.apply(this,a);try{markDirty();}catch(e){}return r;};
    wrapped.__mesa=true;window.saveState=wrapped;
    try{saveState=wrapped;}catch(e){}
  }
  /* a ficha deste navegador sumiu (dados limpos)? traz a cópia da nuvem sozinha */
  async function restoreIfEmpty(){
    const empty=!(state.pokemon||[]).some(p=>p&&(p.name||p.dex))&&!String(state.trainer?.name||"").trim();
    if(!empty||!M.recover)return false;
    try{const r=await rpc("hh_player_recover",{p_recover:M.recover});
      if(r?.sheet&&(r.sheet.pokemon||[]).length){applyRestoredLocalState(r.sheet);try{saveState();renderAll();}catch(e){}M.token=r.token;store(M);toast("☁ Ficha recuperada da mesa.");return true;}}catch(e){}
    return false;
  }
  async function boot(){
    mount();hook();
    try{navigator.storage?.persist?.();}catch(e){}
    if(!M.player&&!M.gm){const v=await idb("readonly",st=>st.get("login"));if(v&&(v.player||v.gm)){M={...M,...v};store(M);paintBtn();}}
    else store(M);
    if(joined()){if(!M.lastSum)M.lastSum=null;await restoreIfEmpty();setTimeout(()=>{dirty=true;push(true);},4000);setTimeout(pullGrants,2500);setTimeout(pullEdits,1500);}
    setInterval(()=>{if(joined()&&!document.hidden){pullGrants();pullEdits();}},12000);
    /* sinal de vida para o Mestre saber quem está com a ficha aberta */
    setInterval(()=>{if(joined()&&!document.hidden&&!pushing&&!dirty)prpc("hh_player_push",{p_sheet:null,p_summary:summary(),p_events:[]}).then(()=>{lastSync=Date.now();},()=>{});},60000);
    /* o Mestre pode renomear a mesa: o jogador pega o nome novo de vez em quando */
    const syncName=()=>{if(!joined()||document.hidden)return;prpc("hh_player_mesa_name",{}).then(n=>{if(n&&n!==M.mesaName){M.mesaName=n;store(M);try{render();}catch(e){}}},()=>{});};
    setTimeout(syncName,4000);setInterval(syncName,60000);
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&dirty)push(true);else if(!document.hidden)pullEdits();});
  }
  window.hhMesa={get state(){return M;},save:()=>store(M),rpc,prpc,cloudSheet,push,pullGrants,pullEdits,diff,digitando,open,isGm,joined,summary,applyGrant,channel,shrink};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,300));else setTimeout(boot,300);
})();
