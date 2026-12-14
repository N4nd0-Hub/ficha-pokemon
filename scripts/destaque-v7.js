/* ============================================================
   V7 — Comandos do Treinador e Loja de Pontos de Destaque
   • Combate ganha a aba TREINADOR: Vida do treinador, custo de
     Esforço que sobe em turnos seguidos (2 → 5 → 10 → 15 → 20…),
     comandos básicos, narrativos e os comandos avançados comprados.
   • Página do Treinador ganha a aba "Destaque": saldo de PD,
     loja (perícias, atributos, habilidades e comandos), itens do
     Mestre e o que já foi comprado (com limites de 3 habilidades
     ativas e 5 comandos especiais).
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const PX=(n,s)=>window.hhArenaPix?window.hhArenaPix.svg(n,s):"";
  const reduce=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const uidx=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
  const d=(n,f)=>{let s=0;const r=[];for(let i=0;i<n;i++){const v=1+Math.floor(Math.random()*f);r.push(v);s+=v;}return {sum:s,rolls:r};};
  const save=()=>{try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}};
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||(state.trainer={});}};
  const cur=()=>typeof current!=="undefined"?current:null;
  const round=()=>Math.max(1,Math.trunc(Number(state.combatRound||1)));

  const ATTR={life:"Vida",body:"Corpo",mind:"Mente",presence:"Presença",spirit:"Espírito"};
  const attrVal=k=>{try{return trainerAttributeValue(k);}catch(e){return Math.trunc(Number(T().attributes?.[k]||0));}};
  const ATTR_LIMIT=50;
  const MAX_ACTIVE_ABILITIES=3,MAX_COMMANDS=5;

  /* ---------- Catálogo da loja ---------- */
  const SHOP=[
    {id:"pericia",group:"pa",kind:"skill",icon:"🧩",name:"Nova Perícia (Grau D)",cost:5,repeat:true,
      desc:"Desbloqueia uma nova perícia para treinar. Pode ser evoluída com sucessos de treino normalmente."},
    {id:"atributo",group:"pa",kind:"attr",icon:"📈",name:"Aumento de Atributo (+10)",cost:10,repeat:true,
      desc:"Aumenta um dos cinco atributos principais. Limite máximo: 50."},
    {id:"aventureiro",group:"hab",kind:"ability",icon:"🎒",name:"Treinador Aventureiro",cost:10,attr:["body"],
      desc:"Durante viagens e explorações, role Corpo.",ok:"Encontra itens naturais ou materiais de fabricação.",crit:"Encontra um item raro ou relíquia."},
    {id:"naturalista",group:"hab",kind:"ability",icon:"🌿",name:"Naturalista",cost:10,attr:["spirit"],
      desc:"Role Espírito. Em descanso em área natural, seus Pokémon recuperam +10 HP.",ok:"Identifica rastros, habitats e o estado emocional de Pokémon selvagens.",crit:"Identifica tudo isso e seus Pokémon recuperam +10 HP no próximo descanso natural."},
    {id:"labia",group:"hab",kind:"ability",icon:"💬",name:"Treinador de Lábia",cost:10,attr:["presence"],
      desc:"Role Presença em interações e barganhas.",ok:"+25 em negociações.",crit:"Ganha um item ou favor adicional."},
    {id:"carismatico",group:"hab",kind:"ability",icon:"🔮",name:"Treinador Carismático",cost:15,attr:["presence"],
      desc:"Role Presença em exploração ou descanso. Não funciona com Pokémon que já estão furiosos.",ok:"Reduz em 25% a chance de Pokémon selvagens (até o dobro do seu nível) serem agressivos.",crit:"Reduz em 25% a chance de Pokémon selvagens (até o dobro do seu nível) serem agressivos."},
    {id:"cozinheiro",group:"hab",kind:"ability",icon:"🍳",name:"Cozinheiro de Jornada",cost:10,attr:["mind","presence"],
      desc:"Role Mente ou Presença no descanso. Funciona com a Culinária Comum e a Pokémon.",ok:"+15 HP para todos.",crit:"+30 HP para todos e remove 1 status menor."},
    {id:"ataque-agora",group:"cmd",kind:"command",icon:"🔥",name:"Ataque Agora!",cost:10,life:2,
      desc:"O próximo golpe do Pokémon ganha Prioridade +1.",act:"priority"},
    {id:"juntos",group:"cmd",kind:"command",icon:"💪",name:"Ataquem Juntos, Agora!",cost:15,life:10,
      desc:"Dois Pokémon aliados agem juntos no mesmo turno. Soma os danos e adiciona +2d6 de bônus.",act:"together"},
    {id:"confie",group:"cmd",kind:"command",icon:"🧘",name:"Confie em Mim!",cost:15,life:2,
      desc:"Cancela 1 condição negativa de um Pokémon aliado ou retira 2 estágios negativos.",act:"trust"},
    {id:"nao-desista",group:"cmd",kind:"command",icon:"💀",name:"Não Desista Agora!",cost:20,life:10,
      desc:"Com 0 HP, o Pokémon ainda usa um último golpe, com metade do nível como dano adicional.",act:"lastStand"}
  ];
  const GROUPS=[["pa","Perícias & Atributos","📘"],["hab","Habilidades de Treinador","🎒"],["cmd","Comandos de Batalha Avançados","🎙️"],["mestre","Do Mestre","✦"]];
  const shopItem=id=>SHOP.find(s=>s.id===id)||null;

  /* ---------- Comandos básicos ---------- */
  const BASIC=[
    {id:"incentivar",icon:"📣",name:"Incentivar!",desc:"+1 Felicidade e +1d6 no próximo ataque.",act:"cheer"},
    {id:"defesa",icon:"🛡️",name:"Foque na defesa!",desc:"Reduz o dano recebido em 1d6 até o fim do turno.",act:"guard"},
    {id:"esquivar",icon:"💨",name:"Esquivar!",desc:"O Pokémon esquiva automaticamente de um ataque.",once:true},
    {id:"alvo",icon:"🎯",name:"Troque de alvo!",desc:"Muda o alvo de um golpe que já está a caminho."},
    {id:"segure",icon:"✊",name:"Segure firme!",desc:"Se cair a 0 HP, o Pokémon fica com 1 HP por pura garra.",once:true,act:"holdOn"}
  ];

  /* ---------- Dados salvos ---------- */
  function D(){
    const t=T();
    if(!t.destaque||typeof t.destaque!=="object")t.destaque={};
    const x=t.destaque;
    x.pd=Math.max(0,Math.trunc(Number(x.pd||0)));
    x.earned=Math.max(0,Math.trunc(Number(x.earned||0)));
    if(!Array.isArray(x.owned))x.owned=[];
    x.owned=x.owned.filter(o=>o&&typeof o==="object");
    x.owned.forEach(o=>{o.id=String(o.id||uidx());o.name=String(o.name||"Compra");o.cost=Math.max(0,Math.trunc(Number(o.cost||0)));o.kind=String(o.kind||"ability");});
    if(!Array.isArray(x.log))x.log=[];
    x.log=x.log.slice(-40);
    return x;
  }
  function E(){
    const t=T();
    if(!t.esforco||typeof t.esforco!=="object")t.esforco={};
    const e=t.esforco,max=vidaMax();
    if(e.vida==null||!Number.isFinite(Number(e.vida)))e.vida=max;
    e.vida=Math.max(0,Math.min(max,Math.trunc(Number(e.vida))));
    e.streak=Math.max(0,Math.trunc(Number(e.streak||0)));
    if(!e.once||typeof e.once!=="object")e.once={};
    if(!Array.isArray(e.log))e.log=[];
    e.log=e.log.slice(-12);
    return e;
  }
  const vidaMax=()=>Math.max(1,attrVal("life"));
  const logShop=text=>{const x=D();x.log.push({at:Date.now(),text});};

  /* ---------- Esforço ---------- */
  // 1º comando 2, 2º seguido 5, 3º 10, 4º 15, 5º 20… (+5 a cada novo turno seguido)
  const baseStep=n=>n<=0?2:n===1?5:10+(n-2)*5;
  const hasT=id=>{try{return !!window.hhNivel?.has(id);}catch(e){return false;}};
  // Talento Fôlego de Treinador: a sequência demora um comando a mais para subir.
  const stepCost=n=>hasT("folego")?(n<=1?2:baseStep(n-1)):baseStep(n);
  function effectiveStreak(){
    const e=E();
    if(e.lastRound==null)return 0;
    const r=round(),last=Number(e.lastRound);
    // Um turno sem comando (ou a rodada voltou para trás) zera a sequência.
    if(r===last||r===last+1)return e.streak;
    return 0;
  }
  function costOf(cmd){
    // Vale o maior: o custo próprio do comando ou o do esforço seguido.
    const s=effectiveStreak(),base=Math.max(0,Number(cmd.life??2)),eff=stepCost(s);
    // Talento Voz de Comando: o primeiro comando da batalha sai de graça.
    if(hasT("voz")&&!E().freeUsed)return {total:0,base,extra:0,step:s,eff,free:true};
    return {total:Math.max(base,eff),base,extra:eff>base?eff-base:0,step:s,eff};
  }

  /* ---------- Rolagens de habilidade ---------- */
  function rollClass(roll,target){
    try{return trainerRollClass(roll,target);}catch(e){}
    if(roll<=Math.floor(target/4))return "critical";
    return roll<=target?"success":"failure";
  }

  /* ============================================================
     COMBATE — aba TREINADOR
     ============================================================ */
  const page=$("page2");
  const box=page?.querySelector(".bt-box");
  let panel=null,menuBtn=null,narrOpen=false,lastMsg="";

  function sayBattle(text){
    const el=box?.querySelector("#btText");if(!el)return;
    clearInterval(sayBattle.t);
    if(reduce()){el.textContent=text;return;}
    let i=0;el.textContent="";
    sayBattle.t=setInterval(()=>{i++;el.textContent=text.slice(0,i);if(i%3===0)sfx("type");if(i>=text.length)clearInterval(sayBattle.t);},18);
  }

  function equippedCommands(){
    return D().owned.filter(o=>o.kind==="command"&&o.equipped!==false);
  }
  function commandDef(o){
    const base=shopItem(o.ref);
    return {id:"own:"+o.id,icon:base?.icon||"✦",name:o.name,desc:o.desc||base?.desc||"",life:Number(o.life??base?.life??2),act:base?.act||"",special:true};
  }

  function cmdCard(c,{extraCls=""}={}){
    const e=E(),used=c.once&&e.once[c.id];
    const cost=costOf(c);
    const low=e.vida<cost.total;
    return `<button type="button" class="ds-cmd ${c.special?"special":""} ${extraCls}" data-ds-cmd="${esc(c.id)}" ${used?"disabled":""} ${low&&!used?"data-low":""}>
      <span class="ds-cmd-ico" aria-hidden="true">${c.icon}</span>
      <span class="ds-cmd-copy"><b>${esc(c.name)}</b><small>${esc(c.desc)}</small></span>
      <span class="ds-cmd-meta">
        <i class="ds-cost${cost.extra?" up":""}" title="${cost.extra?`Esforço seguido: ${cost.eff} (o comando sozinho custa ${cost.base})`:"Custo do comando"}">${cost.free?"GRÁTIS":`−${cost.total}<span aria-hidden="true">♥</span>`}</i>
        ${c.once?`<em>${used?"USADO":"1x/BATALHA"}</em>`:""}
      </span>
    </button>`;
  }

  function renderPanel(){
    if(!panel)return;
    const e=E(),max=vidaMax(),pct=Math.round(e.vida/max*100);
    const s=effectiveStreak(),next=costOf({life:2}).total;
    const steps=[0,1,2,3,4].map(i=>`<i class="${i<s?"done":i===s?"now":""}">${stepCost(i)}</i>`).join("");
    const eq=equippedCommands();
    const t=T();
    panel.innerHTML=`
      <div class="ds-combat">
        <section class="ds-trainer">
          <div class="ds-tr-id">
            <span class="ds-tr-photo">${t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i>${esc(String(t.name||"TR").slice(0,2).toUpperCase())}</i>`}</span>
            <span><small>TREINADOR(A)</small><b>${esc(t.name||"Treinador")}</b></span>
          </div>
          <div class="ds-vida ${pct<=25?"crit":pct<=50?"warn":""}">
            <div class="ds-vida-top"><span>VIDA</span><b>${e.vida} / ${max}</b></div>
            <div class="ds-vida-bar"><i style="width:${pct}%"></i></div>
            <div class="ds-vida-ctl">
              <button type="button" data-ds="vida:-1" aria-label="Vida −1">−1</button>
              <button type="button" data-ds="vida:1" aria-label="Vida +1">+1</button>
              <button type="button" data-ds="vida:full">Descanso: Vida cheia</button>
            </div>
          </div>
          <div class="ds-effort">
            <div class="ds-effort-head"><span>ESFORÇO</span><small>Rodada ${round()}</small></div>
            <div class="ds-steps" aria-label="Custos em sequência">${steps}<i class="more">…</i></div>
            <p>Próximo comando: <b>${next?`−${next} Vida`:"grátis (Voz de Comando)"}</b>${s?` <span>(${s+1}º seguido)</span>`:""}</p>
            <div class="ds-effort-ctl">
              <button type="button" data-ds="rest" ${s?"":"disabled"}>😮‍💨 Descansar 1 turno</button>
              <button type="button" data-ds="battle">⚑ Nova batalha</button>
            </div>
          </div>
        </section>

        <section class="ds-cmds">
          <h4>${PX("chat",16)} Comandos</h4>
          <div class="ds-cmd-grid">${BASIC.map(c=>cmdCard(c)).join("")}</div>

          <h4 class="ds-h-special">${PX("medal",16)} Comandos especiais <span>${eq.length}/${MAX_COMMANDS}</span></h4>
          ${eq.length?`<div class="ds-cmd-grid">${eq.map(o=>cmdCard(commandDef(o))).join("")}</div>`
            :`<p class="ds-empty">Nenhum comando especial ainda. Compre na <button type="button" data-ds="goshop">Loja de Pontos de Destaque</button>.</p>`}

          <h4>${PX("sprout",16)} Comando narrativo</h4>
          <div class="ds-narr">
            <input type="text" id="dsNarrText" maxlength="80" placeholder="Ex.: “Suba na árvore!”, “Jogue areia nos olhos dele!”" />
            <div class="ds-narr-row">
              <button type="button" data-ds-cmd="narr:go">🎭 Dar o comando</button>
              <span class="ds-cost" title="Custo do comando">−${costOf({life:2}).total}<span aria-hidden="true">♥</span></span>
            </div>
            <small>O efeito final fica a critério do Mestre.</small>
          </div>
        </section>

        <section class="ds-log" aria-live="polite">
          <h4>Registro</h4>
          ${e.log.length?`<ol>${[...e.log].reverse().map(l=>`<li><b>R${l.r}</b> ${esc(l.text)}</li>`).join("")}</ol>`:`<p class="ds-empty">Os comandos usados aparecem aqui.</p>`}
        </section>
      </div>`;
    const narr=$("dsNarrText");if(narr&&lastMsg)narr.value=lastMsg;
  }

  function addCombatLog(text){const e=E();e.log.push({r:round(),text});}

  function useCommand(id){
    const e=E();
    let c=BASIC.find(b=>b.id===id),narrMode="";
    if(!c&&id.startsWith("own:")){const o=D().owned.find(x=>x.id===id.slice(4));if(o)c=commandDef(o);}
    if(!c&&id.startsWith("narr:")){
      narrMode=id.slice(5);
      const text=String($("dsNarrText")?.value||"").trim();
      c={id,name:text||"Comando narrativo",desc:"",act:"narr",life:2};
    }
    if(!c)return;
    if(c.once&&e.once[c.id]){sayBattle(`${c.name} já foi usado nesta batalha.`);return;}
    const cost=costOf(c);
    if(e.vida<cost.total){
      sfx("error");
      sayBattle(`${(T().name||"O treinador").toUpperCase()} está exausto demais! Precisa de ${cost.total} de Vida e tem ${e.vida}.`);
      flash(`[data-ds-cmd="${CSS.escape(id)}"]`,"shake");
      return;
    }
    e.vida-=cost.total;
    e.streak=cost.step+1;e.lastRound=round();
    if(cost.free)e.freeUsed=true;
    if(c.once)e.once[c.id]=true;

    const tName=String(T().name||"Treinador").toUpperCase();
    const p=cur(),pName=String(p?.name||"Pokémon").toUpperCase();
    let result="";
    switch(c.act){
      case "cheer":{
        const r=d(1,6).sum;
        if(p){p.happiness=Math.max(0,Math.min(255,Math.round(Number(p.happiness||0))+1));const inp=$("happiness");if(inp)inp.value=p.happiness;try{updateHappiness();}catch(err){}}
        result=`+1 Felicidade e +${r} no próximo ataque (1d6).`;break;}
      case "guard":{const r=d(1,6).sum;result=`O dano recebido cai em ${r} até o fim do turno (1d6).`;break;}
      case "holdOn":{
        if(p&&Number(p.currentHp||0)<=0){p.currentHp=1;try{renderAll();}catch(err){}result=`${pName} se levanta com 1 HP!`;}
        else result=`Se cair a 0 HP neste turno, ${pName} fica com 1 HP.`;
        break;}
      case "priority":result="O próximo golpe ganha Prioridade +1.";break;
      case "together":{const r=d(2,6);result=`Os dois Pokémon atacam juntos: some os danos e +${r.sum} (2d6: ${r.rolls.join(" + ")}).`;break;}
      case "trust":result=trust(p);break;
      case "lastStand":{const lv=Math.max(1,Math.trunc(Number(p?.level||1)));result=`${pName} usa um último golpe com +${Math.floor(lv/2)} de dano adicional (metade do nível).`;break;}
      case "narr":{
        result="O efeito fica a critério do Mestre.";
        lastMsg="";if($("dsNarrText"))$("dsNarrText").value="";
        break;}
      default:result=c.desc;
    }
    const label=c.act==="narr"?`“${c.name}”`:c.name;
    addCombatLog(`${label} −${cost.total} Vida · ${result}`);
    save();renderPanel();
    sfx("confirm");
    sayBattle(`${tName}: ${c.act==="narr"?label:c.name.toUpperCase()} ${result}${e.vida<=0?` ${tName} desabou de cansaço!`:""}`);
    flash(".ds-vida","hit");
  }

  function trust(p){
    if(!p)return "Nenhum Pokémon selecionado.";
    let cond="";try{cond=activeStatusCondition(p)||"";}catch(e){}
    if(cond){
      try{setPokemonStatusCondition(p,"");}catch(e){p.conditions=[];}
      try{renderAll();}catch(e){}
      return `${String(p.name||"O Pokémon")} se livra de ${cond}.`;
    }
    let left=2;
    try{if(typeof ensureCombatStageData==="function")ensureCombatStageData(p);}catch(e){}
    const list=Array.isArray(p.stageEffects)?p.stageEffects:[];
    for(let i=list.length-1;i>=0&&left>0;i--){
      const ef=list[i];if(Number(ef.amount)>=0)continue;
      const take=Math.min(left,-Number(ef.amount));
      ef.amount=Number(ef.amount)+take;left-=take;
      if(ef.grantedAmount!=null)ef.grantedAmount=Number(ef.grantedAmount)+take;
      if(!ef.amount)list.splice(i,1);
    }
    try{refreshCombatStageCalculations();}catch(e){try{renderAll();}catch(err){}}
    return left===2?"Nada para remover: sem condição nem estágios negativos.":`${2-left} estágio${2-left>1?"s":""} negativo${2-left>1?"s":""} removido${2-left>1?"s":""}.`;
  }

  function flash(sel,cls){
    if(reduce())return;
    const el=panel?.querySelector(sel);if(!el)return;
    el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
    setTimeout(()=>el.classList.remove(cls),500);
  }

  function mountCombat(){
    if(!box||panel)return;
    menuBtn=document.createElement("button");
    menuBtn.type="button";menuBtn.className="bt-cmd trainer";menuBtn.dataset.btMenu="trainer";menuBtn.textContent="TREINADOR";
    box.querySelector(".bt-menu")?.appendChild(menuBtn);
    panel=document.createElement("div");
    panel.className="bt-panel ds-panel";panel.dataset.btPanel="trainer";panel.hidden=true;
    box.querySelector(".bt-panels")?.appendChild(panel);
    menuBtn.addEventListener("click",()=>setTimeout(()=>{
      renderPanel();
      const e=E();
      sayBattle(`${String(T().name||"Treinador").toUpperCase()} tem ${e.vida} de Vida. Que comando vai dar?`);
    },30));
    panel.addEventListener("click",ev=>{
      const c=ev.target.closest("[data-ds-cmd]");
      if(c&&!c.disabled){useCommand(c.dataset.dsCmd);return;}
      const b=ev.target.closest("[data-ds]");if(!b)return;
      const [k,v]=b.dataset.ds.split(":");
      const e=E();
      if(k==="vida"){
        e.vida=v==="full"?vidaMax():Math.max(0,Math.min(vidaMax(),e.vida+Number(v)));
        if(v==="full"){e.streak=0;e.lastRound=null;addCombatLog("Descanso: Vida do treinador restaurada.");}
        sfx("select");save();renderPanel();return;
      }
      if(k==="rest"){
        e.streak=0;e.lastRound=null;addCombatLog("Descansou 1 turno: o custo volta para −2.");
        sfx("select");save();renderPanel();sayBattle("O treinador respira fundo. O próximo comando volta a custar 2 de Vida.");return;
      }
      if(k==="battle"){
        e.streak=0;e.lastRound=null;e.once={};e.log=[];e.freeUsed=false;
        sfx("confirm");save();renderPanel();sayBattle("Nova batalha! Esquivar! e Segure firme! estão disponíveis de novo.");return;
      }
      if(k==="goshop"){openShop();return;}
    });
    panel.addEventListener("input",ev=>{if(ev.target.id==="dsNarrText")lastMsg=ev.target.value;});
    // A rodada avança pelo painel de estágios: atualiza os custos.
    ["renderCombatPage","renderAll","refreshCombatStageCalculations"].forEach(fn=>{
      const orig=window[fn];if(typeof orig!=="function")return;
      window[fn]=function(){const r=orig.apply(this,arguments);if(panel&&!panel.hidden)renderPanel();return r;};
    });
    try{if(localStorage.getItem("hh_bt_menu")==="trainer")menuBtn.click();}catch(e){}
  }

  /* ============================================================
     TREINADOR — aba "Destaque" (loja de PD)
     ============================================================ */
  const tPage=$("pageTrainer");
  let shop=null,openForm="",shopTab="pa",confirmRefund="";

  function openShop(){
    try{setActiveSheetPage("pageTrainer");}catch(e){document.querySelector('[data-page="pageTrainer"]')?.click();}
    setTimeout(()=>{window.hhTrainerPage?.setView?.("destaque");shopTab="cmd";renderShop();},60);
  }

  function ownedCount(id){return D().owned.filter(o=>o.ref===id).length;}
  function activeAbilities(){return D().owned.filter(o=>o.kind==="ability"&&o.active!==false);}

  function itemReason(it){
    const x=D();
    if(!it.repeat&&ownedCount(it.id))return "Já comprado";
    if(it.kind==="attr"&&Object.keys(ATTR).every(k=>attrVal(k)+10>ATTR_LIMIT))return "Todos os atributos no limite";
    if(x.pd<it.cost)return `Faltam ${it.cost-x.pd} PD`;
    return "";
  }

  function shopCard(it){
    const reason=itemReason(it),owned=ownedCount(it.id),open=openForm===it.id;
    const attrs=it.attr?it.attr.map(k=>`${ATTR[k]} ${attrVal(k)}`).join(" / "):"";
    let form="";
    if(open&&it.kind==="skill"){
      form=`<div class="ds-form">
        <label>Nome da perícia<input type="text" id="dsSkillName" maxlength="40" placeholder="Ex.: Escalada, Culinária, Rastrear"></label>
        <label>Atributo<select id="dsSkillAttr">${Object.entries(ATTR).map(([k,l])=>`<option value="${k}" ${k==="body"?"selected":""}>${l}</option>`).join("")}</select></label>
        <div class="ds-form-row"><button type="button" class="ds-buy" data-ds-confirm="${it.id}">Comprar por ${it.cost} PD</button><button type="button" data-ds-cancel>Cancelar</button></div></div>`;
    }
    if(open&&it.kind==="attr"){
      form=`<div class="ds-form">
        <div class="ds-attr-pick">${Object.entries(ATTR).map(([k,l])=>{const v=attrVal(k),dis=v+10>ATTR_LIMIT;return `<button type="button" data-ds-attr="${k}" ${dis?"disabled":""}><b>${l}</b><small>${v} → ${dis?"limite":v+10}</small></button>`;}).join("")}</div>
        <div class="ds-form-row"><button type="button" data-ds-cancel>Cancelar</button></div></div>`;
    }
    return `<article class="ds-item ${reason?"locked":""} ${open?"open":""}">
      <span class="ds-item-ico" aria-hidden="true">${it.icon}</span>
      <div class="ds-item-copy">
        <b>${esc(it.name)}</b>
        <p>${esc(it.desc)}</p>
        ${it.ok?`<p class="ds-res"><span class="ok">Sucesso</span> ${esc(it.ok)}${it.crit&&it.crit!==it.ok?` <span class="crit">Crítico</span> ${esc(it.crit)}`:""}</p>`:""}
        <div class="ds-tags">
          ${attrs?`<span>🎲 ${esc(attrs)}</span>`:""}
          ${it.life!=null?`<span class="life">Custo em batalha: −${it.life} Vida</span>`:""}
          ${owned?`<span class="own">✓ ${it.repeat?`${owned}× comprado`:"Comprado"}</span>`:""}
        </div>
        ${form}
      </div>
      <div class="ds-item-buy">
        <span class="ds-price"><b>${it.cost}</b><small>PD</small></span>
        ${open?"":`<button type="button" class="ds-buy" data-ds-buy="${it.id}" ${reason?"disabled":""}>${reason||"Comprar"}</button>`}
      </div>
    </article>`;
  }

  function masterForm(){
    return `<article class="ds-item ds-master">
      <span class="ds-item-ico" aria-hidden="true">✦</span>
      <div class="ds-item-copy">
        <b>Adicionar compra do Mestre</b>
        <p>Para habilidades e comandos novos que o Mestre liberar. O custo em PD sai do saldo.</p>
        <div class="ds-form">
          <div class="ds-form-grid">
            <label>Nome<input type="text" id="dsMName" maxlength="48" placeholder="Nome da habilidade ou comando"></label>
            <label>Tipo<select id="dsMKind"><option value="ability">Habilidade</option><option value="command">Comando de batalha</option></select></label>
            <label>Custo (PD)<input type="number" id="dsMCost" min="0" max="999" value="10"></label>
            <label>Custo em Vida<input type="number" id="dsMLife" min="0" max="99" value="2"></label>
            <label>Atributo da rolagem<select id="dsMAttr"><option value="">Nenhum</option>${Object.entries(ATTR).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select></label>
          </div>
          <label>Efeito<textarea id="dsMDesc" rows="2" maxlength="300" placeholder="O que acontece quando é usado"></textarea></label>
          <div class="ds-form-row"><button type="button" class="ds-buy" data-ds-master>Adicionar</button><span class="ds-hint" id="dsMHint"></span></div>
        </div>
      </div>
    </article>`;
  }

  function ownedRow(o){
    const base=shopItem(o.ref),icon=base?.icon||(o.kind==="command"?"🎙️":o.kind==="skill"?"🧩":o.kind==="attr"?"📈":"✦");
    const attrs=o.kind==="ability"?(o.attr||base?.attr||[]):[];
    const canRoll=attrs.length>0;
    let toggle="";
    if(o.kind==="ability")toggle=`<label class="ds-switch"><input type="checkbox" data-ds-active="${o.id}" ${o.active!==false?"checked":""}><span>Ativa</span></label>`;
    if(o.kind==="command")toggle=`<label class="ds-switch"><input type="checkbox" data-ds-equip="${o.id}" ${o.equipped!==false?"checked":""}><span>Equipado</span></label>`;
    const last=o.lastRoll?`<span class="ds-lastroll ${o.lastRoll.cls}">${o.lastRoll.roll} · ${o.lastRoll.label}</span>`:"";
    return `<li class="ds-own ${o.kind}">
      <span class="ds-own-ico" aria-hidden="true">${icon}</span>
      <span class="ds-own-copy"><b>${esc(o.name)}</b><small>${esc(o.note||o.desc||base?.desc||"")}</small></span>
      <span class="ds-own-ctl">
        ${last}
        ${canRoll?`<button type="button" data-ds-roll="${o.id}">🎲 ${attrs.map(k=>ATTR[k]).join("/")}</button>`:""}
        ${toggle}
        <button type="button" class="ds-refund ${confirmRefund===o.id?"sure":""}" data-ds-refund="${o.id}" title="Desfazer a compra e devolver ${o.cost} PD">${confirmRefund===o.id?`Devolver ${o.cost} PD?`:"↶"}</button>
      </span>
    </li>`;
  }

  function renderShop(){
    if(!shop)return;
    // mantém o que já foi digitado/escolhido nos campos abertos se a loja for redesenhada no meio
    const keep=[...shop.querySelectorAll("input[id],select[id],textarea[id]")].map(el=>{let ss=null,se=null;try{ss=el.selectionStart;se=el.selectionEnd;}catch(e){}return [el.id,el.value,document.activeElement===el,ss,se];});
    renderShop.inner();
    keep.forEach(([id,v,f,ss,se])=>{const el=document.getElementById(id);if(el&&shop.contains(el)){el.value=v;if(f){el.focus({preventScroll:true});try{if(ss!=null)el.setSelectionRange(ss,se);}catch(e){}}}});
  }
  renderShop.inner=function(){
    const x=D(),spent=x.owned.reduce((s,o)=>s+o.cost,0);
    const act=activeAbilities().length,eq=equippedCommands().length;
    const list=shopTab==="mestre"?masterForm():SHOP.filter(s=>s.group===shopTab).map(shopCard).join("");
    const byKind=k=>x.owned.filter(o=>o.kind===k);
    const section=(k,label,extra="")=>{const l=byKind(k);return l.length?`<h5>${label}${extra}</h5><ul>${l.map(ownedRow).join("")}</ul>`:"";};
    shop.innerHTML=`
      <div class="ds-shop">
        <section class="ds-wallet">
          <div class="ds-coin" aria-hidden="true"><span>PD</span></div>
          <div class="ds-balance"><small>PONTOS DE DESTAQUE</small><b id="dsPd">${x.pd}</b><span>Ganhos ${x.earned} · Gastos ${spent}</span></div>
          <div class="ds-earn">
            <small>Ganhou PD na sessão?</small>
            <div class="ds-earn-row">
              <button type="button" data-ds-pd="-1" aria-label="Tirar 1 PD">−1</button>
              <button type="button" data-ds-pd="1">+1</button>
              <button type="button" data-ds-pd="5">+5</button>
              <button type="button" data-ds-pd="10">+10</button>
            </div>
          </div>
          <ul class="ds-rules">
            <li>Custo mínimo: <b>5 PD</b>.</li>
            <li>Até <b>3 habilidades ativas</b> <em class="${act>MAX_ACTIVE_ABILITIES?"over":""}">(${act}/3)</em> e <b>5 comandos especiais</b> <em class="${eq>MAX_COMMANDS?"over":""}">(${eq}/5)</em> em batalhas oficiais.</li>
            <li>Compras só <b>entre sessões</b> ou em <b>descanso prolongado</b>.</li>
          </ul>
        </section>

        <section class="ds-store">
          <nav class="ds-tabs" role="tablist">${GROUPS.map(([k,l,i])=>`<button type="button" role="tab" aria-selected="${shopTab===k}" class="${shopTab===k?"on":""}" data-ds-tab="${k}"><span aria-hidden="true">${i}</span>${l}</button>`).join("")}</nav>
          <div class="ds-list">${list}</div>
        </section>

        <section class="ds-owned">
          <h4>${PX("basket",16)} Suas compras</h4>
          ${x.owned.length?`${section("ability","Habilidades",` <em>${act}/3 ativas</em>`)}${section("command","Comandos especiais",` <em>${eq}/5 equipados</em>`)}${section("skill","Perícias")}${section("attr","Atributos")}`
            :`<p class="ds-empty">Nada comprado ainda. Junte PD nas sessões e escolha na loja.</p>`}
          ${x.log.length?`<details class="ds-history"><summary>Histórico</summary><ol>${[...x.log].reverse().slice(0,15).map(l=>`<li><time>${new Date(l.at).toLocaleDateString("pt-BR")}</time> ${esc(l.text)}</li>`).join("")}</ol></details>`:""}
        </section>
      </div>`;
  }

  function addPd(n){
    const x=D();const before=x.pd;
    x.pd=Math.max(0,x.pd+n);
    if(n>0){x.earned+=n;logShop(`+${n} PD recebido${n>1?"s":""}.`);}
    else if(x.pd!==before){x.earned=Math.max(0,x.earned+(x.pd-before));}
    save();renderShop();paintHero();sfx(n>0?"confirm":"select");
    if(n>0&&!reduce()){const el=shop?.querySelector(".ds-coin");el?.classList.remove("spin");void el?.offsetWidth;el?.classList.add("spin");}
  }

  function spend(it,extra){
    const x=D();
    if(x.pd<it.cost)return false;
    x.pd-=it.cost;
    const o={id:uidx(),ref:it.id,kind:it.kind,name:it.name,cost:it.cost,at:Date.now(),...extra};
    if(it.kind==="ability")o.active=activeAbilities().length<MAX_ACTIVE_ABILITIES;
    if(it.kind==="command"){o.equipped=equippedCommands().length<MAX_COMMANDS;o.life=it.life;}
    x.owned.push(o);
    logShop(`Comprou ${o.name}${o.note?` (${o.note})`:""} por ${it.cost} PD.`);
    return o;
  }

  function buy(id,opts={}){
    const it=shopItem(id);if(!it||itemReason(it))return;
    const t=T();
    if(it.kind==="skill"){
      const name=String(opts.name||"").trim();
      if(!name){const i=$("dsSkillName");i?.focus();i?.classList.add("need");return;}
      const attr=ATTR[opts.attr]?opts.attr:"body";
      const skill={id:uidx(),name,attribute:attr,grade:"D",note:"Comprada com Pontos de Destaque"};
      if(!spend(it,{skillId:skill.id,note:`${name} · ${ATTR[attr]} · Grau D`}))return;
      t.skills=Array.isArray(t.skills)?t.skills:[];t.skills.push(skill);
    }else if(it.kind==="attr"){
      const k=opts.attr;if(!ATTR[k]||attrVal(k)+10>ATTR_LIMIT)return;
      const from=attrVal(k);
      if(!spend(it,{attrKey:k,note:`${ATTR[k]} ${from} → ${from+10}`}))return;
      t.attributes[k]=from+10;
      if(k==="life"){const e=E();e.vida=Math.min(vidaMax(),e.vida+10);}
    }else{
      if(!spend(it,it.attr?{attr:it.attr}:{}))return;
    }
    openForm="";
    try{renderTrainerPage();}catch(e){}
    save();renderShop();paintHero();sfx("confirm");
    toast(`${it.name}: comprado!`);
  }

  function refund(oid){
    const x=D(),i=x.owned.findIndex(o=>o.id===oid);if(i<0)return;
    const o=x.owned[i],t=T();
    if(o.kind==="skill"&&o.skillId)t.skills=(t.skills||[]).filter(s=>String(s.id)!==String(o.skillId));
    if(o.kind==="attr"&&o.attrKey)t.attributes[o.attrKey]=Math.max(0,attrVal(o.attrKey)-10);
    x.owned.splice(i,1);x.pd+=o.cost;
    logShop(`Devolveu ${o.name} (+${o.cost} PD).`);
    confirmRefund="";
    try{renderTrainerPage();}catch(e){}
    save();renderShop();paintHero();if(panel&&!panel.hidden)renderPanel();sfx("select");
  }

  function rollAbility(oid){
    const o=D().owned.find(x=>x.id===oid);if(!o)return;
    const base=shopItem(o.ref),keys=o.attr||base?.attr||[];if(!keys.length)return;
    const k=keys.reduce((a,b)=>attrVal(b)>attrVal(a)?b:a);
    const target=attrVal(k),roll=1+Math.floor(Math.random()*100),cls=rollClass(roll,target);
    const label={critical:"CRÍTICO",success:"SUCESSO",failure:"FALHA"}[cls];
    o.lastRoll={roll,cls,label};
    const res=cls==="critical"?(base?.crit||base?.ok||o.desc||""):cls==="success"?(base?.ok||o.desc||""):"Nada desta vez.";
    save();renderShop();sfx(cls==="failure"?"error":"confirm");
    toast(`${o.name} (${ATTR[k]} ${target}): ${roll} • ${label}${res?` — ${res}`:""}`);
  }

  function addMaster(){
    const name=String($("dsMName")?.value||"").trim();
    const hint=$("dsMHint");
    if(!name){$("dsMName")?.focus();if(hint)hint.textContent="Dê um nome.";return;}
    const kind=$("dsMKind")?.value==="command"?"command":"ability";
    const cost=Math.max(0,Math.trunc(Number($("dsMCost")?.value||0)));
    const x=D();
    if(x.pd<cost){if(hint)hint.textContent=`Faltam ${cost-x.pd} PD.`;sfx("error");return;}
    const attr=$("dsMAttr")?.value;
    const desc=String($("dsMDesc")?.value||"").trim();
    const it={id:"mestre",kind,name,cost,life:kind==="command"?Math.max(0,Math.trunc(Number($("dsMLife")?.value||0))):undefined};
    const o=spend(it,{custom:true,desc,...(attr&&kind==="ability"?{attr:[attr]}:{})});
    if(!o)return;
    save();renderShop();paintHero();sfx("confirm");
    toast(`${name} adicionado!`);
  }

  function toast(text){try{showToast(text);}catch(e){}}

  function paintHero(){
    const nums=tPage?.querySelector(".tp7-nums");if(!nums)return;
    let chip=nums.querySelector(".ds-pd-chip");
    if(!chip){chip=document.createElement("span");chip.className="ds-pd-chip";nums.appendChild(chip);}
    chip.innerHTML=`<small>Destaque</small><b>${D().pd} PD</b>`;
  }

  function mountShop(){
    if(!tPage||shop)return;
    shop=document.createElement("section");
    shop.className="ds-wrap";shop.id="trainerDestaque";
    tPage.appendChild(shop);
    shop.addEventListener("click",ev=>{
      const g=ev.target.closest("[data-ds-tab]");if(g){shopTab=g.dataset.dsTab;openForm="";sfx("select");renderShop();return;}
      const p=ev.target.closest("[data-ds-pd]");if(p){addPd(Number(p.dataset.dsPd));return;}
      const b=ev.target.closest("[data-ds-buy]");
      if(b&&!b.disabled){
        const it=shopItem(b.dataset.dsBuy);
        if(it&&(it.kind==="skill"||it.kind==="attr")){openForm=it.id;sfx("select");renderShop();if(it.kind==="skill")setTimeout(()=>$("dsSkillName")?.focus(),30);return;}
        buy(b.dataset.dsBuy);return;
      }
      const c=ev.target.closest("[data-ds-confirm]");if(c){buy(c.dataset.dsConfirm,{name:$("dsSkillName")?.value,attr:$("dsSkillAttr")?.value});return;}
      const a=ev.target.closest("[data-ds-attr]");if(a&&!a.disabled){buy("atributo",{attr:a.dataset.dsAttr});return;}
      if(ev.target.closest("[data-ds-cancel]")){openForm="";renderShop();return;}
      if(ev.target.closest("[data-ds-master]")){addMaster();return;}
      const r=ev.target.closest("[data-ds-roll]");if(r){rollAbility(r.dataset.dsRoll);return;}
      const f=ev.target.closest("[data-ds-refund]");
      if(f){const id=f.dataset.dsRefund;if(confirmRefund===id)refund(id);else{confirmRefund=id;renderShop();setTimeout(()=>{if(confirmRefund===id){confirmRefund="";renderShop();}},4000);}return;}
    });
    shop.addEventListener("change",ev=>{
      const a=ev.target.closest("[data-ds-active]");
      if(a){
        const o=D().owned.find(x=>x.id===a.dataset.dsActive);if(!o)return;
        if(a.checked&&activeAbilities().length>=MAX_ACTIVE_ABILITIES){a.checked=false;toast("Máximo de 3 habilidades ativas. Desative outra primeiro.");sfx("error");return;}
        o.active=a.checked;save();renderShop();return;
      }
      const q=ev.target.closest("[data-ds-equip]");
      if(q){
        const o=D().owned.find(x=>x.id===q.dataset.dsEquip);if(!o)return;
        if(q.checked&&equippedCommands().length>=MAX_COMMANDS){q.checked=false;toast("Máximo de 5 comandos especiais. Tire outro primeiro.");sfx("error");return;}
        o.equipped=q.checked;save();renderShop();if(panel&&!panel.hidden)renderPanel();return;
      }
    });
    shop.addEventListener("keydown",ev=>{
      if(ev.key==="Enter"&&ev.target.id==="dsSkillName"){ev.preventDefault();buy("pericia",{name:ev.target.value,attr:$("dsSkillAttr")?.value});}
    });
    new MutationObserver(()=>{const a=document.activeElement;if(tPage.dataset.tpView==="destaque"&&!(shop&&a&&shop.contains(a)&&a.matches("input,select,textarea")))renderShop();paintHero();}).observe(tPage,{attributes:true,attributeFilter:["data-tp-view"]});
    renderShop();paintHero();
  }

  function refreshAll(){
    paintHero();
    if(shop&&tPage?.dataset.tpView==="destaque")renderShop();
    if(panel&&!panel.hidden)renderPanel();
  }

  function boot(){
    mountCombat();mountShop();
    ["hh:render","hh:pokemonchange"].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(refreshAll.t);refreshAll.t=setTimeout(refreshAll,120);}));
    // O topo da página do Treinador é redesenhado: recoloca o chip de PD.
    const head=tPage?.querySelector(".tp7-head");
    if(head)new MutationObserver(()=>{if(!head.querySelector(".ds-pd-chip"))paintHero();}).observe(head,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,400));else setTimeout(boot,400);

  window.hhDestaque={shop:SHOP,basic:BASIC,stepCost,costOf,effectiveStreak,useCommand,buy,refund,addPd,data:D,effort:E,openShop,renderPanel,renderShop};
})();
