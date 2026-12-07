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
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){return {};}};
  const store=v=>{try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}};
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
  const joined=()=>!!(M.player&&M.token);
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
    const s=JSON.parse(JSON.stringify(state));
    for(const list of [s.pokemon||[],s.speciesBank||[]])
      for(const p of list){if(p&&typeof p.imageUrl==="string")p.imageUrl=await shrink(p.imageUrl);
        if(p?.gimmicks?.mega?.snapshot?.imageUrl)p.gimmicks.mega.snapshot.imageUrl=await shrink(p.gimmicks.mega.snapshot.imageUrl);}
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
        types:[p.type1,p.type2].filter(Boolean),img:artOf(p),status:p.status||"",ppg:Number(p.currentPpg||0),item:p.heldItem||p.item||""})),
      box:(state.pokemon||[]).length-team.length,
      bag,inv,
      badges:(t.badges||[]).filter(b=>b&&b.earned).map(b=>String(b.name||"Insígnia")),
      dex:{seen:Object.keys(dex.seen||{}).length,caught:Object.keys(dex.caught||{}).length},
      at:Date.now()
    };
  }
  /* o que mudou desde o último envio vira uma linha no histórico */
  function diff(a,b){
    if(!a||!b)return [];
    const out=[],push=(text,kind="change")=>out.push({text,kind});
    if(a.money!==b.money)push(`Dinheiro ₽ ${a.money.toLocaleString("pt-BR")} → ₽ ${b.money.toLocaleString("pt-BR")}`,"money");
    const ai=new Map(a.team.map(p=>[p.id,p])),bi=new Map(b.team.map(p=>[p.id,p]));
    for(const p of b.team){const o=ai.get(p.id);
      if(!o)push(`${p.name} (Lv. ${p.level}) entrou na equipe`,"team");
      else{if(o.name!==p.name)push(`${o.name} evoluiu para ${p.name}`,"evo");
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
  function markDirty(){if(!joined())return;dirty=true;paintBtn();clearTimeout(pushTimer);pushTimer=setTimeout(push,6000);}
  async function push(force=false){
    if(!joined()||pushing||(!dirty&&!force))return;
    pushing=true;dirty=false;paintBtn();
    try{
      const sum=summary(),events=diff(M.lastSum,sum);
      const sheet=await cloudSheet();
      await rpc("hh_player_push",{p_id:M.player,p_token:M.token,p_sheet:sheet,p_summary:sum,p_events:events});
      M.lastSum=sum;M.lastSync=lastSync=Date.now();syncErr="";store(M);
    }catch(e){syncErr=e.message||"Falha ao enviar";dirty=true;if(/inválida/i.test(syncErr)){toast("A sessão da mesa expirou neste aparelho. Entre de novo com seu código pessoal.");M.token="";store(M);}}
    pushing=false;paintBtn();if(ui.open)render();
  }

  /* ---------- entregas do Mestre ---------- */
  async function pullGrants(){
    if(!joined())return;
    let list=[];try{list=await rpc("hh_player_grants",{p_id:M.player,p_token:M.token})||[];}catch(e){return;}
    for(const g of list){
      let ok=false;
      try{ok=await rpc("hh_player_claim",{p_id:M.player,p_token:M.token,p_grant:g.id});}catch(e){ok=false;}
      if(!ok)continue;
      const msg=applyGrant(g);if(msg)toast("🎁 Do Mestre: "+msg+(g.note?` — “${g.note}”`:""));
    }
    if(list.length){try{saveState();renderAll();}catch(e){}}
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
      let b=t.badges.find(x=>String(x.name||"").toLowerCase()===String(p.name||"").toLowerCase())||t.badges.find(x=>!x.earned);
      if(!b){b={id:Math.random().toString(36).slice(2,14)};t.badges.push(b);}
      Object.assign(b,{name:p.name||b.name,earned:true,type:p.type||b.type||"",note:p.note||b.note||""});
      return `Insígnia ${p.name||""}`;}
    if(g.kind==="quest"){t.quests=t.quests||[];if(!t.quests.some(q=>q.id===p.id))t.quests.push({...p,at:Date.now(),done:false});try{document.dispatchEvent(new CustomEvent("hh:quest",{detail:p}));}catch(e){}return `Nova missão: ${p.title||""}`;}
    if(g.kind==="note")return p.text||"recado";
    return "";
  }

  /* ---------- ações ---------- */
  async function act(kind,form){
    const f=k=>String(form?.querySelector(`[name=${k}]`)?.value||"").trim();
    ui.busy=true;ui.err="";render();
    try{
      if(kind==="join"){
        if(!f("code")||!f("name"))throw new Error("Preencha o código da mesa e o seu nome.");
        const r=await rpc("hh_mesa_join",{p_code:f("code"),p_name:f("name")});
        M={...M,player:r.player,token:r.token,recover:r.recover,mesa:r.mesa,mesaName:r.mesaName,name:f("name"),lastSum:null};store(M);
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
    ui.busy=false;render();paintBtn();
  }
  async function leave(){
    if(!confirm("Sair da mesa? A cópia da sua ficha na nuvem é apagada; as fichas deste aparelho continuam aqui."))return;
    try{await rpc("hh_player_leave",{p_id:M.player,p_token:M.token});}catch(e){}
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
      else if(a==="rename"){const n=prompt("Nome do jogador na mesa (não muda nada na ficha):",M.name||"");if(n&&n.trim()){rpc("hh_player_rename",{p_id:M.player,p_token:M.token,p_name:n.trim()}).then(v=>{M.name=v;store(M);render();toast("Nome do jogador atualizado na mesa.");},e=>toast(e.message));}}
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
  function open(){ui.open=true;root.hidden=false;render();pullGrants();try{document.getElementById("mobileToolsPanel")?.classList.remove("open");}catch(e){}}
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
        <div class="ms7-rec"><small>Seu código pessoal</small><p>Use para abrir a sua ficha em outro aparelho. Não passe para ninguém.</p>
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
        :t==="recover"?`<form data-ms="recover" class="ms7-form"><p>Já está numa mesa em outro aparelho? Digite o seu <b>código pessoal</b> para trazer a ficha para cá.</p>
          <label>Código pessoal<input name="recover" maxlength="12" autocomplete="off" placeholder="XXXX-XXXX" required></label>
          <button class="ms7-go" ${ui.busy?"disabled":""}>${ui.busy?"Abrindo…":"Abrir minha ficha"}</button></form>`
        :`<form data-ms="create" class="ms7-form"><p>Crie a mesa e passe o código para os jogadores. No <b>Painel do Mestre</b> você vê o time de todos e manda presentes.</p>
          <label>Nome da mesa<input name="mesa" maxlength="60" placeholder="Ex.: Helikon — Quinta à noite"></label>
          <button class="ms7-go" ${ui.busy?"disabled":""}>Criar mesa</button></form>
          <form data-ms="gmlogin" class="ms7-form alt"><p>Já tem uma mesa? Entre com os dois códigos.</p>
          <div class="ms7-row"><label>Código da mesa<input name="code" maxlength="8" required></label><label>Código do Mestre<input name="gm" maxlength="20" required></label></div>
          <button class="ms7-go ghost" ${ui.busy?"disabled":""}>Entrar como Mestre</button></form>`}`;
    }
    const gmBox=isGm()&&!ui.newGm?`<div class="ms7-gm"><span>♛ Mestre da mesa <b>${esc(M.gmName||"")}</b> (${esc(M.gmCode)})</span><button type="button" class="ms7-go" data-ms="gm-open">Abrir Painel do Mestre</button><button type="button" class="ms7-link" data-ms="gm-out">desconectar</button></div>`:"";
    root.innerHTML=`<div class="ms7-card" role="dialog" aria-label="Mesa na nuvem"><header><b>☁ Mesa</b><button type="button" class="ms7-x" data-ms="close" aria-label="Fechar">✕</button></header>${err}${body}${gmBox}</div>`;
  }

  /* ---------- liga no salvamento da ficha ---------- */
  function hook(){
    if(typeof window.saveState!=="function"||window.saveState.__mesa)return;
    const orig=window.saveState;
    const wrapped=function(...a){const r=orig.apply(this,a);try{markDirty();}catch(e){}return r;};
    wrapped.__mesa=true;window.saveState=wrapped;
    try{saveState=wrapped;}catch(e){}
  }
  function boot(){
    mount();hook();
    if(joined()){if(!M.lastSum)M.lastSum=null;setTimeout(()=>{dirty=true;push(true);},4000);setTimeout(pullGrants,5000);}
    setInterval(()=>{if(joined()&&!document.hidden)pullGrants();},45000);
    document.addEventListener("visibilitychange",()=>{if(document.hidden&&dirty)push(true);});
  }
  window.hhMesa={get state(){return M;},rpc,push,pullGrants,open,isGm,joined,summary,applyGrant};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,300));else setTimeout(boot,300);
})();
