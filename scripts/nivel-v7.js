/* ============================================================
   V7 — Nível do Treinador (1 a 20)
   • Todo nível: melhorar 1 perícia (sobe 1 grau ou aprende uma nova em D).
   • A cada 3 níveis: 1 Talento.
   • A cada 4 níveis: +10 em um atributo ou +5 em dois.
   • A cada 5 níveis: 1 Habilidade Única de graça.
   Cada recompensa fica registrada e pode ser desfeita.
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
  const save=()=>{try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}};
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||(state.trainer={});}};
  const toast=t=>{try{showToast(t);}catch(e){}};
  const rerender=()=>{try{renderTrainerPage();}catch(e){}};

  const MAX_LEVEL=20,ATTR_CAP=80;
  const ATTR={life:"Vida",body:"Corpo",mind:"Mente",presence:"Presença",spirit:"Espírito"};
  const ATTR_ICON={life:"♥",body:"✊",mind:"✦",presence:"☀",spirit:"☾"};
  const GRADES=["E","D","C","B","A","S"];
  const attrVal=k=>{try{return trainerAttributeValue(k);}catch(e){return Math.trunc(Number(T().attributes?.[k]||0));}};

  /* ---------- Talentos ---------- */
  const CATS=[["explora","Exploração","🧭"],["social","Social","💬"],["cuidado","Cuidado","🍳"],["batalha","Batalha","⚔️"],["espirito","Espírito","🔮"]];
  const TALENTS=[
    // Exploração
    {id:"rastreador",cat:"explora",icon:"🐾",name:"Rastreador",attr:["mind"],desc:"Role Mente ao seguir as pistas de um Pokémon.",ok:"Segue o rastro e sabe há quanto tempo ele passou.",crit:"Descobre também o nível aproximado e se ele está ferido."},
    {id:"coletor",cat:"explora",icon:"🫐",name:"Coletor",attr:["body"],desc:"Ao explorar uma área nova, role Corpo.",ok:"Encontra 1d3 Berries comuns.",crit:"Encontra uma Berry rara ou um item de evolução."},
    {id:"escalador",cat:"explora",icon:"🧗",name:"Escalador Nato",passive:true,desc:"Escalada, natação e travessias difíceis rolam 1 dado a mais."},
    {id:"bussola",cat:"explora",icon:"🧭",name:"Bússola Viva",attr:["mind"],desc:"Nunca se perde. Em viagens, role Mente.",ok:"Acha um atalho e a viagem leva metade do tempo.",crit:"Acha um atalho e um lugar escondido no caminho."},
    // Social
    {id:"negociador",cat:"social",icon:"🪙",name:"Negociador",attr:["presence"],desc:"Role Presença ao comprar ou vender.",ok:"10% de desconto (ou 10% a mais na venda).",crit:"25% de desconto e um brinde."},
    {id:"rosto",cat:"social",icon:"🎩",name:"Rosto Conhecido",attr:["presence"],desc:"Role Presença ao chegar numa cidade.",ok:"Alguém te reconhece e ajuda com informações.",crit:"Consegue um favor, abrigo ou um contato importante."},
    {id:"leitor",cat:"social",icon:"👁️",name:"Leitor de Pessoas",attr:["mind"],desc:"Role Mente durante uma conversa.",ok:"Percebe se a pessoa está mentindo.",crit:"Percebe a mentira e o que ela está escondendo."},
    {id:"palco",cat:"social",icon:"🎭",name:"Estrela do Palco",attr:["presence"],req:{presence:30},desc:"Em concursos e apresentações, role Presença.",ok:"+10 nas rolagens da apresentação.",crit:"+20 e a plateia escolhe seu Pokémon como favorito."},
    // Cuidado
    {id:"enfermeiro",cat:"cuidado",icon:"🩹",name:"Enfermeiro de Campo",attr:["mind"],desc:"1x por descanso, cuide de um Pokémon fora de batalha.",ok:"Recupera 2d10 HP.",crit:"Recupera 4d10 HP e remove 1 status."},
    {id:"chef",cat:"cuidado",icon:"🍲",name:"Chef Pokémon",attr:["mind","presence"],desc:"Prepare a refeição da equipe no descanso.",ok:"+1d4 de Felicidade para toda a equipe.",crit:"+2d4 de Felicidade e +10 HP para todos."},
    {id:"treinador",cat:"cuidado",icon:"🏋️",name:"Treinador Dedicado",passive:true,desc:"Os testes de treino de PPg rolam 1 dado a mais."},
    {id:"sussurro",cat:"cuidado",icon:"🍃",name:"Sussurrador",attr:["spirit"],desc:"Tente acalmar um Pokémon selvagem irritado.",ok:"Ele para de atacar por 1 turno.",crit:"Ele se acalma de vez e fica curioso com você."},
    // Batalha
    {id:"voz",cat:"batalha",icon:"📣",name:"Voz de Comando",passive:true,battle:true,desc:"O primeiro comando de cada batalha não custa Vida."},
    {id:"folego",cat:"batalha",icon:"🫁",name:"Fôlego de Treinador",passive:true,battle:true,req:{life:30},desc:"O Esforço sobe mais devagar: 2 → 2 → 5 → 10 → 15…"},
    {id:"leitura",cat:"batalha",icon:"📖",name:"Leitura de Batalha",attr:["mind"],desc:"1x por batalha, role Mente observando o oponente.",ok:"Descobre um dos golpes dele.",crit:"Descobre o golpe que ele vai usar agora."},
    {id:"estrategista",cat:"batalha",icon:"♟️",name:"Estrategista",passive:true,req:{mind:40},desc:"1x por batalha, role de novo o acerto de um golpe do seu Pokémon."},
    {id:"arremesso",cat:"batalha",icon:"⚾",name:"Braço de Ouro",passive:true,desc:"+10 nas rolagens de captura e arremesso de Poké Ball."},
    {id:"grito",cat:"batalha",icon:"🔥",name:"Grito de Guerra",attr:["presence"],desc:"1x por batalha, role Presença ao entrar em campo.",ok:"Seu Pokémon começa com +1 estágio em ATK ou SP. ATK.",crit:"+1 estágio em ATK e SP. ATK."},
    // Espírito
    {id:"elo",cat:"espirito",icon:"💞",name:"Elo Espiritual",attr:["spirit"],desc:"Role Espírito para sentir o que seu Pokémon sente.",ok:"Sabe o que ele quer ou teme agora.",crit:"Sabe isso e ele ganha +1 de Felicidade."},
    {id:"sexto",cat:"espirito",icon:"🌫️",name:"Sexto Sentido",attr:["spirit"],desc:"Role Espírito ao entrar num lugar.",ok:"Pressente perigo por perto.",crit:"Pressente Fantasmas, Psíquicos ou Lendários e a direção deles."},
    {id:"medium",cat:"espirito",icon:"🕯️",name:"Médium",attr:["spirit"],req:{spirit:40},desc:"Role Espírito para se comunicar com Pokémon Fantasma.",ok:"Entende a intenção dele.",crit:"Conversa de verdade e pode pedir um favor."},
    {id:"aura",cat:"espirito",icon:"✨",name:"Aura Serena",passive:true,req:{spirit:30},desc:"Pokémon selvagens até o seu nível de treinador não te atacam primeiro."}
  ];
  const talent=id=>TALENTS.find(t=>t.id===id)||null;

  /* ---------- Dados ---------- */
  function N(){
    const t=T();
    if(!t.nivel||typeof t.nivel!=="object")t.nivel={};
    const n=t.nivel;
    n.level=Math.max(1,Math.min(MAX_LEVEL,Math.trunc(Number(n.level||1))));
    if(!n.claims||typeof n.claims!=="object")n.claims={};
    if(!n.rolls||typeof n.rolls!=="object")n.rolls={};
    return n;
  }
  function slotsFor(L){
    if(L<2)return [];
    const s=[{key:`L${L}-skill`,type:"skill",level:L}];
    if(L%3===0)s.push({key:`L${L}-talent`,type:"talent",level:L});
    if(L%4===0)s.push({key:`L${L}-attr`,type:"attr",level:L});
    if(L%5===0)s.push({key:`L${L}-ability`,type:"ability",level:L});
    return s;
  }
  const allSlots=upTo=>{const o=[];for(let L=2;L<=upTo;L++)o.push(...slotsFor(L));return o;};
  const ownedTalents=()=>Object.values(N().claims).filter(c=>c&&c.type==="talent").map(c=>c.talentId);
  const hasTalent=id=>ownedTalents().includes(id);
  const pendingCount=()=>allSlots(N().level).filter(s=>!N().claims[s.key]).length;
  const SLOT_LABEL={skill:"Melhorar perícia",talent:"Talento",attr:"Atributos",ability:"Habilidade Única"};
  const SLOT_ICON={skill:"🧩",talent:"⭐",attr:"📈",ability:"🔮"};

  /* ---------- Aplicar e desfazer ---------- */
  function claim(slot,data){N().claims[slot.key]={type:slot.type,level:slot.level,at:Date.now(),...data};}
  function apply(slot,form){
    const t=T();
    if(slot.type==="skill"){
      if(form.mode==="new"){
        const name=String(form.name||"").trim();if(!name)return "Dê um nome para a perícia.";
        const attr=ATTR[form.attr]?form.attr:"body";
        const skill={id:uidx(),name,attribute:attr,grade:"D",note:`Aprendida no nível ${slot.level}`};
        t.skills=Array.isArray(t.skills)?t.skills:[];t.skills.push(skill);
        claim(slot,{mode:"new",skillId:skill.id,label:`Aprendeu ${name} (${ATTR[attr]}) em Grau D`});
      }else{
        const sk=(t.skills||[]).find(s=>String(s.id)===String(form.skillId));if(!sk)return "Escolha uma perícia.";
        const i=GRADES.indexOf(sk.grade);if(i<0||i>=GRADES.length-1)return "Essa perícia já está no Grau S.";
        const from=sk.grade,to=GRADES[i+1];sk.grade=to;
        claim(slot,{mode:"up",skillId:sk.id,from,to,label:`${sk.name}: Grau ${from} → ${to}`});
      }
    }
    if(slot.type==="attr"){
      const picks=(form.picks||[]).filter(k=>ATTR[k]);
      const mode=form.mode==="two"?"two":"one",add=mode==="two"?5:10;
      if(mode==="one"&&picks.length!==1)return "Escolha 1 atributo.";
      if(mode==="two"&&(picks.length!==2||picks[0]===picks[1]))return "Escolha 2 atributos diferentes.";
      if(picks.some(k=>attrVal(k)+add>ATTR_CAP))return `O teto de cada atributo é ${ATTR_CAP}.`;
      const changes=picks.map(k=>{const from=attrVal(k);t.attributes[k]=from+add;return {k,from,to:from+add};});
      // A Vida atual do treinador acompanha o novo máximo.
      if(picks.includes("life")&&t.esforco&&Number.isFinite(Number(t.esforco.vida)))t.esforco.vida=Number(t.esforco.vida)+add;
      claim(slot,{mode,changes,label:changes.map(c=>`${ATTR[c.k]} ${c.from} → ${c.to}`).join(" · ")});
    }
    if(slot.type==="ability"){
      const name=String(form.name||"").trim();if(!name)return "Dê um nome para a habilidade.";
      const ab={id:uidx(),name,attribute:ATTR[form.attr]?form.attr:"spirit",description:String(form.desc||"").trim()};
      t.exclusiveAbilities=Array.isArray(t.exclusiveAbilities)?t.exclusiveAbilities:[];t.exclusiveAbilities.push(ab);
      claim(slot,{abilityId:ab.id,label:`Criou ${name}`});
    }
    if(slot.type==="talent"){
      const tl=talent(form.talentId);if(!tl)return "Escolha um talento.";
      if(hasTalent(tl.id))return "Você já tem esse talento.";
      const miss=reqMissing(tl);if(miss)return `Precisa de ${miss}.`;
      claim(slot,{talentId:tl.id,label:`${tl.icon} ${tl.name}`});
    }
    return "";
  }
  function undo(key){
    const n=N(),c=n.claims[key],t=T();if(!c)return;
    if(c.type==="skill"){
      if(c.mode==="new")t.skills=(t.skills||[]).filter(s=>String(s.id)!==String(c.skillId));
      else{const sk=(t.skills||[]).find(s=>String(s.id)===String(c.skillId));if(sk&&sk.grade===c.to)sk.grade=c.from;}
    }
    if(c.type==="attr")(c.changes||[]).forEach(ch=>{t.attributes[ch.k]=Math.max(0,attrVal(ch.k)-(ch.to-ch.from));});
    if(c.type==="ability")t.exclusiveAbilities=(t.exclusiveAbilities||[]).filter(a=>String(a.id)!==String(c.abilityId));
    if(c.type==="talent")delete n.rolls[c.talentId];
    delete n.claims[key];
  }
  function reqMissing(tl){
    if(!tl.req)return "";
    return Object.entries(tl.req).filter(([k,v])=>attrVal(k)<v).map(([k,v])=>`${ATTR[k]} ${v}`).join(" e ");
  }

  /* ---------- Interface ---------- */
  const tPage=$("pageTrainer");
  let root=null,open="",form={},confirmUndo="",talentCat="",flashLevel=false;

  function track(level){
    let o="";
    for(let L=1;L<=MAX_LEVEL;L++){
      const marks=[L%3===0?"t":"",L%4===0?"a":"",L%5===0?"h":""].filter(Boolean);
      o+=`<li class="${L<level?"done":L===level?"now":""}" title="Nível ${L}${marks.length?": "+marks.map(m=>({t:"Talento",a:"Atributos",h:"Habilidade"})[m]).join(", "):""}">
        <b>${L}</b>${marks.length?`<span>${marks.map(m=>`<i class="m-${m}"></i>`).join("")}</span>`:""}</li>`;
    }
    return `<ol class="nv-track">${o}</ol>`;
  }

  function slotForm(slot){
    const t=T();
    if(slot.type==="skill"){
      const mode=form.mode||((t.skills||[]).some(s=>s.grade!=="S")?"up":"new");
      const opts=(t.skills||[]).filter(s=>s.grade!=="S").map(s=>{const i=GRADES.indexOf(s.grade);return `<button type="button" class="nv-pick${form.skillId===s.id?" on":""}" data-nv-f="skillId:${esc(s.id)}"><b>${esc(s.name||"Perícia")}</b><small>${ATTR[s.attribute]||""} · ${s.grade} → ${GRADES[Math.min(i+1,5)]}</small></button>`;}).join("");
      return `<div class="nv-seg"><button type="button" class="${mode==="up"?"on":""}" data-nv-f="mode:up">Subir 1 grau</button><button type="button" class="${mode==="new"?"on":""}" data-nv-f="mode:new">Nova perícia (Grau D)</button></div>
        ${mode==="up"?(opts?`<div class="nv-picks">${opts}</div>`:`<p class="nv-note">Nenhuma perícia para subir. Aprenda uma nova.</p>`)
        :`<div class="nv-fields"><label>Nome<input type="text" id="nvSkillName" maxlength="40" placeholder="Ex.: Escalada, Rastrear" value="${esc(form.name||"")}"></label>
          <label>Atributo<select id="nvSkillAttr">${Object.entries(ATTR).map(([k,l])=>`<option value="${k}" ${(form.attr||"body")===k?"selected":""}>${l}</option>`).join("")}</select></label></div>`}`;
    }
    if(slot.type==="attr"){
      const mode=form.mode==="two"?"two":"one",add=mode==="two"?5:10,picks=form.picks||[];
      return `<div class="nv-seg"><button type="button" class="${mode==="one"?"on":""}" data-nv-f="mode:one">+10 em um atributo</button><button type="button" class="${mode==="two"?"on":""}" data-nv-f="mode:two">+5 em dois atributos</button></div>
        <div class="nv-attrs">${Object.entries(ATTR).map(([k,l])=>{const v=attrVal(k),dis=v+add>ATTR_CAP,on=picks.includes(k);
          return `<button type="button" class="nv-attr${on?" on":""}" data-nv-pick="${k}" ${dis?"disabled":""}><span>${ATTR_ICON[k]}</span><b>${l}</b><small>${v} → ${dis?"teto":on?`<em>${v+add}</em>`:v+add}</small></button>`;}).join("")}</div>
        <p class="nv-note">Escolha ${mode==="two"?"2 atributos diferentes":"1 atributo"}. Teto: ${ATTR_CAP}.</p>`;
    }
    if(slot.type==="ability"){
      return `<div class="nv-fields"><label>Nome<input type="text" id="nvAbName" maxlength="48" placeholder="Ex.: Conexão Psíquica" value="${esc(form.name||"")}"></label>
        <label>Atributo<select id="nvAbAttr">${Object.entries(ATTR).map(([k,l])=>`<option value="${k}" ${(form.attr||"spirit")===k?"selected":""}>${l}</option>`).join("")}</select></label></div>
        <label class="nv-wide">Efeito<textarea id="nvAbDesc" rows="2" maxlength="400" placeholder="O que ela faz e quanto custa (combine com o Mestre)">${esc(form.desc||"")}</textarea></label>
        <p class="nv-note">De graça: não gasta pontos de atributo. Vai para Habilidades Exclusivas na Ficha do jogador.</p>`;
    }
    if(slot.type==="talent"){
      const cat=talentCat||CATS[0][0];
      return `<nav class="nv-cats">${CATS.map(([k,l,i])=>`<button type="button" class="${cat===k?"on":""}" data-nv-cat="${k}"><span aria-hidden="true">${i}</span>${l}</button>`).join("")}</nav>
        <div class="nv-talents">${TALENTS.filter(x=>x.cat===cat).map(x=>talentCard(x,true)).join("")}</div>`;
    }
    return "";
  }

  function talentCard(x,pick){
    const owned=hasTalent(x.id),miss=reqMissing(x),sel=form.talentId===x.id;
    return `<${pick?"button type=\"button\"":"article"} class="nv-talent${owned?" owned":""}${miss?" locked":""}${sel?" on":""}" ${pick&&!owned&&!miss?`data-nv-f="talentId:${x.id}"`:pick?"disabled":""}>
      <span class="nv-t-ico" aria-hidden="true">${x.icon}</span>
      <span class="nv-t-copy"><b>${esc(x.name)}</b><small>${esc(x.desc)}</small>
        ${x.ok?`<small class="nv-res"><i class="ok">Sucesso</i>${esc(x.ok)}${x.crit?` <i class="crit">Crítico</i>${esc(x.crit)}`:""}</small>`:""}
        <span class="nv-t-tags">${x.attr?`<em>🎲 ${x.attr.map(k=>ATTR[k]).join("/")}</em>`:`<em>Passivo</em>`}${x.battle?`<em class="b">Automático no combate</em>`:""}${miss?`<em class="r">Requer ${esc(miss)}</em>`:""}${owned?`<em class="o">✓ Você tem</em>`:""}</span>
      </span></${pick?"button":"article"}>`;
  }

  function slotRow(slot){
    const c=N().claims[slot.key],isOpen=open===slot.key;
    if(c)return `<li class="nv-slot done ${slot.type}">
      <span class="nv-s-ico" aria-hidden="true">${SLOT_ICON[slot.type]}</span>
      <span class="nv-s-copy"><small>${SLOT_LABEL[slot.type]}</small><b>${esc(c.label||"Feito")}</b></span>
      <button type="button" class="nv-undo${confirmUndo===slot.key?" sure":""}" data-nv-undo="${slot.key}" title="Desfazer">${confirmUndo===slot.key?"Desfazer?":"↶"}</button></li>`;
    return `<li class="nv-slot pending ${slot.type}${isOpen?" open":""}">
      <div class="nv-slot-head">
        <span class="nv-s-ico" aria-hidden="true">${SLOT_ICON[slot.type]}</span>
        <span class="nv-s-copy"><small>${SLOT_LABEL[slot.type]}</small><b>${({skill:"Suba 1 grau de uma perícia ou aprenda uma nova",talent:"Escolha um talento",attr:"+10 em um atributo ou +5 em dois",ability:"Crie uma Habilidade Única de graça"})[slot.type]}</b></span>
        ${isOpen?"":`<button type="button" class="nv-go" data-nv-open="${slot.key}">Escolher</button>`}
      </div>
      ${isOpen?`<div class="nv-form">${slotForm(slot)}<div class="nv-actions"><button type="button" class="nv-go" data-nv-apply="${slot.key}">Confirmar</button><button type="button" data-nv-close>Cancelar</button><span class="nv-err" id="nvErr"></span></div></div>`:""}
    </li>`;
  }

  // a pessoa está digitando num campo do painel? então ninguém de fora redesenha agora
  const typing=()=>{const a=document.activeElement;return !!(root&&a&&root.contains(a)&&a.matches("input,select,textarea"));};
  function render(){
    // guarda o que a pessoa já digitou/escolheu: outras partes da ficha podem pedir um redesenho no meio da digitação
    if(root&&open)readForm();
    const act=document.activeElement,fid=root&&act&&root.contains(act)&&act.id?act.id:"";
    let selS=null,selE=null;try{selS=act.selectionStart;selE=act.selectionEnd;}catch(e){}
    render.inner();
    if(fid){const el=document.getElementById(fid);if(el&&root.contains(el)){el.focus({preventScroll:true});try{if(selS!=null)el.setSelectionRange(selS,selE);}catch(e){}}}
  }
  render.inner=function(){
    if(!root)return;
    const n=N(),L=n.level,pend=pendingCount();
    const levels=[];for(let i=L;i>=2;i--)levels.push(i);
    const next=L<MAX_LEVEL?slotsFor(L+1).map(s=>SLOT_LABEL[s.type]).join(" · "):"";
    const mine=ownedTalents().map(talent).filter(Boolean);
    root.innerHTML=`
      <div class="nv">
        <section class="nv-hero">
          <div class="nv-badge${flashLevel?" up":""}"><small>NÍVEL</small><b>${L}</b><span>/ ${MAX_LEVEL}</span></div>
          <div class="nv-hero-copy">
            <h3>${L>=MAX_LEVEL?"Nível máximo!":`Próximo nível: ${L+1}`}</h3>
            <p>${L>=MAX_LEVEL?"Seu treinador chegou ao topo da jornada.":`Ganha: ${esc(next)}`}</p>
            ${pend?`<p class="nv-pend">✦ ${pend} recompensa${pend>1?"s":""} para escolher</p>`:""}
          </div>
          <div class="nv-hero-ctl">
            <button type="button" class="nv-up" data-nv-level="1" ${L>=MAX_LEVEL?"disabled":""}>▲ Subir de nível</button>
            <button type="button" class="nv-down" data-nv-level="-1" ${L<=1?"disabled":""}>▼ Voltar 1 nível</button>
          </div>
          ${track(L)}
          <div class="nv-legend"><span><i class="m-t"></i>Talento (a cada 3)</span><span><i class="m-a"></i>Atributos (a cada 4)</span><span><i class="m-h"></i>Habilidade (a cada 5)</span><span><i class="m-s"></i>Perícia (todo nível)</span></div>
        </section>

        <section class="nv-rewards">
          <h4>${PX("trophy",16)} Recompensas</h4>
          ${levels.length?levels.map(lv=>{const ss=slotsFor(lv),done=ss.every(s=>n.claims[s.key]);
            return `<div class="nv-level${done?" done":""}"><h5><span>Nível ${lv}</span>${done?"<em>✓ completo</em>":""}</h5><ul>${ss.map(slotRow).join("")}</ul></div>`;}).join("")
            :`<p class="nv-empty">No nível 1 o personagem é a criação normal. Suba de nível para ganhar recompensas.</p>`}
        </section>

        <section class="nv-mine">
          <h4>⭐ Seus talentos <em>${mine.length}</em></h4>
          ${mine.length?`<ul>${mine.map(x=>{const r=n.rolls[x.id];return `<li>
              <span class="nv-t-ico" aria-hidden="true">${x.icon}</span>
              <span class="nv-t-copy"><b>${esc(x.name)}</b><small>${esc(x.desc)}</small>${r?`<small class="nv-last ${r.cls}">${r.roll} · ${r.label}${r.res?` — ${esc(r.res)}`:""}</small>`:""}</span>
              ${x.attr?`<button type="button" data-nv-roll="${x.id}">🎲 ${x.attr.map(k=>ATTR[k]).join("/")}</button>`:`<em>${x.battle?"No combate":"Passivo"}</em>`}
            </li>`;}).join("")}</ul>`:`<p class="nv-empty">Talentos chegam nos níveis 3, 6, 9, 12, 15 e 18.</p>`}
          <details class="nv-all"><summary>Ver todos os talentos (${TALENTS.length})</summary>
            ${CATS.map(([k,l,i])=>`<h5>${i} ${l}</h5><div class="nv-talents">${TALENTS.filter(x=>x.cat===k).map(x=>talentCard(x,false)).join("")}</div>`).join("")}
          </details>
        </section>
      </div>`;
    flashLevel=false;
    root.dataset.formFor=open;
  }

  function readForm(){
    if(!root||root.dataset.formFor!==open)return; // os campos na tela são de outra recompensa
    const v=id=>$(id)?.value;
    if($("nvSkillName"))form.name=v("nvSkillName");
    if($("nvSkillAttr"))form.attr=v("nvSkillAttr");
    if($("nvAbName"))form.name=v("nvAbName");
    if($("nvAbAttr"))form.attr=v("nvAbAttr");
    if($("nvAbDesc"))form.desc=v("nvAbDesc");
  }

  function setLevel(dir){
    const n=N(),to=n.level+dir;
    if(to<1||to>MAX_LEVEL)return;
    if(dir<0){
      const above=slotsFor(n.level).filter(s=>n.claims[s.key]);
      if(above.length){toast(`Desfaça antes as recompensas do nível ${n.level}.`);sfx("error");return;}
    }
    n.level=to;open="";form={};
    if(dir>0){flashLevel=true;sfx("page");toast(`${T().name||"Treinador"} subiu para o nível ${to}!`);}else sfx("cancel");
    save();render();paintHero();
    if(dir>0&&!reduce())burst();
  }
  function burst(){
    const b=root?.querySelector(".nv-badge");if(!b)return;
    for(let i=0;i<12;i++){const s=document.createElement("i");s.className="nv-spark";s.style.setProperty("--a",`${i*30}deg`);b.appendChild(s);setTimeout(()=>s.remove(),900);}
  }

  function rollTalent(id){
    const x=talent(id);if(!x?.attr)return;
    const k=x.attr.reduce((a,b)=>attrVal(b)>attrVal(a)?b:a);
    const target=attrVal(k),roll=1+Math.floor(Math.random()*100);
    let cls;try{cls=trainerRollClass(roll,target);}catch(e){cls=roll<=Math.floor(target/4)?"critical":roll<=target?"success":"failure";}
    const label={critical:"CRÍTICO",success:"SUCESSO",failure:"FALHA"}[cls];
    const res=cls==="critical"?(x.crit||x.ok):cls==="success"?x.ok:"";
    N().rolls[id]={roll,cls,label,res};
    save();render();sfx(cls==="failure"?"error":"page");
    toast(`${x.name} (${ATTR[k]} ${target}): ${roll} • ${label}${res?` — ${res}`:""}`);
  }

  function paintHero(){
    const nums=tPage?.querySelector(".tp7-nums");if(!nums)return;
    let chip=nums.querySelector(".nv-chip");
    if(!chip){chip=document.createElement("span");chip.className="nv-chip";nums.prepend(chip);}
    const p=pendingCount();
    chip.innerHTML=`<small>Nível</small><b>${N().level}</b>${p?`<i title="${p} recompensa(s) para escolher">${p}</i>`:""}`;
  }

  function mount(){
    if(!tPage||root)return;
    root=document.createElement("section");root.className="nv-wrap";root.id="trainerNivel";
    tPage.appendChild(root);
    root.addEventListener("click",ev=>{
      const el=ev.target.closest("button");if(!el||el.disabled)return;
      const d=el.dataset;
      if(d.nvLevel){setLevel(Number(d.nvLevel));return;}
      if(d.nvOpen){open=d.nvOpen;form={};confirmUndo="";const s=allSlots(N().level).find(x=>x.key===open);if(s?.type==="talent")talentCat=CATS[0][0];sfx("select");render();return;}
      if("nvClose" in d){open="";form={};render();return;}
      if(d.nvF){readForm();const [k,v]=d.nvF.split(":");form[k]=v;if(k==="mode")form.picks=[];sfx("select");render();return;}
      if(d.nvPick){
        readForm();const two=form.mode==="two";let p=form.picks||[];
        if(p.includes(d.nvPick))p=p.filter(x=>x!==d.nvPick);else p=two?[...p,d.nvPick].slice(-2):[d.nvPick];
        form.picks=p;sfx("select");render();return;
      }
      if(d.nvCat){readForm();talentCat=d.nvCat;sfx("select");render();return;}
      if(d.nvApply){
        readForm();
        const slot=allSlots(N().level).find(x=>x.key===d.nvApply);if(!slot)return;
        if(slot.type==="skill"&&!form.mode)form.mode=(T().skills||[]).some(s=>s.grade!=="S")?"up":"new";
        const err=apply(slot,form);
        if(err){const e=$("nvErr");if(e)e.textContent=err;sfx("error");return;}
        open="";form={};save();rerender();render();paintHero();sfx("page");
        window.hhDestaque?.renderPanel?.();
        return;
      }
      if(d.nvUndo){
        const k=d.nvUndo;
        if(confirmUndo===k){undo(k);confirmUndo="";save();rerender();render();paintHero();sfx("cancel");}
        else{confirmUndo=k;render();setTimeout(()=>{if(confirmUndo===k){confirmUndo="";render();}},4000);}
        return;
      }
      if(d.nvRoll){rollTalent(d.nvRoll);return;}
    });
    ["input","change"].forEach(t=>root.addEventListener(t,ev=>{if(ev.target.matches("input,select,textarea"))readForm();}));
    root.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&ev.target.matches("input")){ev.preventDefault();root.querySelector("[data-nv-apply]")?.click();}});
    new MutationObserver(()=>{if(tPage.dataset.tpView==="nivel"&&!typing())render();paintHero();}).observe(tPage,{attributes:true,attributeFilter:["data-tp-view"]});
    const head=tPage.querySelector(".tp7-head");
    if(head)new MutationObserver(()=>{if(!head.querySelector(".nv-chip"))paintHero();}).observe(head,{childList:true,subtree:true});
    ["hh:render"].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(mount.t);mount.t=setTimeout(()=>{paintHero();if(tPage.dataset.tpView==="nivel"&&!open)render();},150);}));
    render();paintHero();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(mount,450));else setTimeout(mount,450);

  window.hhNivel={talents:TALENTS,has:hasTalent,level:()=>N().level,slotsFor,apply,undo,data:N,render};
})();
