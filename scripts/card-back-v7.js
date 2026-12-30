/* ============================================================
   V7 — Verso do Trainer Card
   Verso interativo: radar de atributos, mesa de dados (rola
   atributos e perícias ali mesmo), perícias com chance de
   sucesso, habilidades que abrem, talentos e comandos, mochila
   com nome dos itens e anotações editáveis.
   Clicar em área vazia continua virando o cartão.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const PX=(n,s=18)=>{try{return window.hhArenaPix?window.hhArenaPix.svg(n,s):"";}catch(e){return "";}};
  const reduce=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const save=()=>{try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}};
  const ATTRS=typeof TRAINER_ATTRIBUTES!=="undefined"?TRAINER_ATTRIBUTES:[];
  const COLOR={life:"#e85a5a",body:"#f09030",mind:"#4aa0e0",presence:"#e8c030",spirit:"#a070e0"};
  const GRADES=typeof TRAINER_SKILL_GRADES!=="undefined"?TRAINER_SKILL_GRADES:{S:{dice:5},A:{dice:4},B:{dice:3},C:{dice:2},D:{dice:1},E:{dice:3,worst:true}};
  const GRADE_ORDER=["S","A","B","C","D","E"];
  const GRADE_NAME={S:"Mestre",A:"Especialista",B:"Experiente",C:"Treinado",D:"Iniciante",E:"Destreinado"};
  const CAP=80;

  let sel={kind:"attr",id:"body"};
  let openAbility=null,bagPick=null,lastRoll=null,history=[],editingNotes=false,el=null,pending=false;

  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||{};}};
  const val=(t,k)=>Math.max(0,Math.trunc(Number(t.attributes?.[k]||0)));
  const attrDef=k=>ATTRS.find(a=>a.key===k)||{key:k,label:k,icon:""};
  const pct=n=>`${Math.round(n*100)}%`;
  function odds(target,rule){
    const p=Math.max(0,Math.min(100,target))/100;
    return rule.worst?Math.pow(p,rule.dice):1-Math.pow(1-p,rule.dice);
  }
  function cls(roll,target){
    try{return trainerRollClass(roll,target);}catch(e){}
    if(roll<=Math.floor(target/4))return "critical";
    return roll<=target?"success":"failure";
  }
  const CLS_LABEL={critical:"CRÍTICO",success:"SUCESSO",failure:"FALHA"};
  const itemName=slug=>(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.get(slug)?.name)||slug.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());

  /* ---------- O que está na mesa de dados ---------- */
  function subject(t){
    if(sel.kind==="skill"){
      const s=(t.skills||[]).find(x=>String(x.id)===String(sel.id));
      if(s){
        const rule=GRADES[s.grade]||GRADES.D,target=val(t,s.attribute);
        return {kind:"skill",name:s.name,grade:s.grade,attr:s.attribute,target,crit:Math.floor(target/4),dice:rule.dice,worst:!!rule.worst,chance:odds(target,rule)};
      }
      sel={kind:"attr",id:"body"};
    }
    const a=attrDef(sel.id),target=val(t,a.key);
    return {kind:"attr",name:a.label,attr:a.key,target,crit:Math.floor(target/4),dice:1,worst:false,chance:Math.min(1,target/100)};
  }

  /* ---------- Radar ---------- */
  function radar(t){
    const cx=110,cy=112,R=82,n=ATTRS.length||5;
    const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
    const ring=f=>ATTRS.map((_,i)=>pt(i,R*f).map(v=>v.toFixed(1)).join(",")).join(" ");
    const shape=ATTRS.map((a,i)=>pt(i,R*Math.min(1,val(t,a.key)/CAP)).map(v=>v.toFixed(1)).join(",")).join(" ");
    const axes=ATTRS.map((_,i)=>{const [x,y]=pt(i,R);return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;}).join("");
    const nodes=ATTRS.map((a,i)=>{
      const v=val(t,a.key),[x,y]=pt(i,R*Math.min(1,v/CAP)),[lx,ly]=pt(i,R+17),on=sel.kind==="attr"&&sel.id===a.key;
      return `<g class="cb-node${on?" on":""}" data-cb-attr="${a.key}" tabindex="0" role="button" aria-label="${esc(a.label)} ${v}" style="--c:${COLOR[a.key]}">
        <circle class="cb-hit" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="16"/>
        <circle class="cb-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on?6:4.5}"/>
        <circle class="cb-lbl" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="12"/>
        <text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}">${esc(a.icon||"")}</text>
      </g>`;
    }).join("");
    return `<svg class="cb-radar" viewBox="0 0 220 224" aria-label="Radar de atributos">
      <g class="cb-web">${[1,.75,.5,.25].map(f=>`<polygon points="${ring(f)}"/>`).join("")}${axes}</g>
      <polygon class="cb-shape" points="${shape}"/>
      ${nodes}
    </svg>`;
  }

  /* ---------- Mesa de dados ---------- */
  function tray(t){
    const s=subject(t);
    const c=COLOR[s.attr]||"#888";
    const r=lastRoll&&lastRoll.key===`${s.kind}:${s.kind==="skill"?sel.id:s.attr}`?lastRoll:null;
    const dice=r?r.rolls.map((v,i)=>`<span class="cb-die ${cls(v,s.target)}${r.keep===i?" keep":""}" data-final="${v}">${v}</span>`).join("")
      :Array.from({length:s.dice},()=>`<span class="cb-die idle">?</span>`).join("");
    const verdict=r?`<p class="cb-verdict ${r.result}"><b>${CLS_LABEL[r.result]}</b><small>${esc(r.text)}</small></p>`
      :`<p class="cb-verdict idle"><b>Pronto pra rolar</b><small>${s.dice}d100${s.worst?", fica o pior":""} · sucesso ≤ ${s.target}</small></p>`;
    const hist=history.length?`<ol class="cb-hist">${history.map(h=>`<li class="${h.result}" title="${esc(h.name)}: ${esc(h.rolls.join(" / "))}"><i style="background:${COLOR[h.attr]||"#888"}"></i>${esc(h.short)}<b>${CLS_LABEL[h.result][0]}</b></li>`).join("")}</ol>`:"";
    return `<div class="cb-tray" style="--c:${c}">
      <header>
        <span class="cb-tray-tag">${s.kind==="skill"?`<span class="tc-grade g-${esc(s.grade)}">${esc(s.grade)}</span>`:`<span class="cb-ico">${esc(attrDef(s.attr).icon||"")}</span>`}</span>
        <div><small>${s.kind==="skill"?`PERÍCIA · ${esc(attrDef(s.attr).label)}`:"TESTE DE ATRIBUTO"}</small><b>${esc(s.name)}</b></div>
        <span class="cb-chance" title="Chance de passar"><b>${pct(s.chance)}</b><small>chance</small></span>
      </header>
      <div class="cb-scale" aria-hidden="true">
        <i class="crit" style="width:${Math.min(100,s.crit)}%"></i><i class="ok" style="width:${Math.max(0,Math.min(100,s.target)-Math.min(100,s.crit))}%"></i>
        ${r?r.rolls.map(v=>`<em class="${cls(v,s.target)}" style="left:${Math.min(99,v)}%"></em>`).join(""):""}
      </div>
      <div class="cb-scale-lbl"><span>1</span><span>crít ≤ ${s.crit}</span><span>alvo ${s.target}</span><span>100</span></div>
      <div class="cb-dice">${dice}</div>
      ${verdict}
      <button type="button" class="cb-roll" data-cb-roll>${PX("ball",16)}<span>ROLAR ${s.dice}d100</span></button>
      ${hist}
    </div>`;
  }

  function doRoll(){
    const t=T(),s=subject(t);
    const rolls=Array.from({length:s.dice},()=>{try{return rollTrainerD100();}catch(e){return Math.floor(Math.random()*100)+1;}});
    let result,text,keep=-1;
    if(s.worst){
      const w=Math.max(...rolls);keep=rolls.indexOf(w);result=cls(w,s.target);
      text=`Fica o pior: ${w} (alvo ${s.target})`;
    }else{
      const ok=rolls.filter(v=>v<=s.target).length,cr=rolls.filter(v=>v<=s.crit).length;
      result=cr?"critical":ok?"success":"failure";
      if(s.dice===1)text=`Tirou ${rolls[0]} (alvo ${s.target})`;
      else text=`${ok}/${s.dice} sucesso${ok===1?"":"s"}${cr?` · ${cr} crítico${cr===1?"":"s"}`:""}`;
    }
    const key=`${s.kind}:${s.kind==="skill"?sel.id:s.attr}`;
    lastRoll={key,rolls,result,text,keep};
    history.unshift({name:s.name,short:s.name.length>11?s.name.slice(0,10)+"…":s.name,attr:s.attr,rolls,result});
    history=history.slice(0,6);
    try{showToast(`${s.name}${s.grade?` [${s.grade}]`:""} • d100: ${rolls.join(" / ")} • ${CLS_LABEL[result]} • Alvo ${s.target}`);}catch(e){}
    render();
    animateDice();
    sfx(result==="failure"?"cancel":"select");
  }
  function animateDice(){
    if(!el||reduce())return;
    const dice=[...el.querySelectorAll(".cb-die[data-final]")];
    const verdict=el.querySelector(".cb-verdict");
    verdict?.classList.add("wait");
    dice.forEach(d=>d.classList.add("spin"));
    let n=0;
    const timer=setInterval(()=>{
      n++;
      dice.forEach((d,i)=>{
        if(n>6+i*2){if(d.classList.contains("spin")){d.classList.remove("spin");d.textContent=d.dataset.final;d.classList.add("land");}}
        else d.textContent=String(Math.floor(Math.random()*100)+1);
      });
      if(dice.every(d=>!d.classList.contains("spin"))){clearInterval(timer);verdict?.classList.remove("wait");}
    },45);
  }

  /* ---------- Blocos ---------- */
  function attrList(t){
    return ATTRS.map(a=>{
      const v=val(t,a.key),on=sel.kind==="attr"&&sel.id===a.key;
      return `<button type="button" class="cb-attr${on?" on":""}" data-cb-attr="${a.key}" style="--c:${COLOR[a.key]};--p:${Math.min(100,v/CAP*100)}%" title="${esc(a.description||"")}">
        <span class="cb-ico">${esc(a.icon||"")}</span><span class="cb-attr-name">${esc(a.label)}</span>
        <span class="cb-bar"><i></i></span><b>${v}</b><small>${Math.floor(v/10)} pt · crít ${Math.floor(v/4)}</small>
      </button>`;
    }).join("");
  }
  function skillCards(t){
    const skills=[...(t.skills||[])].sort((a,b)=>GRADE_ORDER.indexOf(a.grade)-GRADE_ORDER.indexOf(b.grade)||String(a.name).localeCompare(String(b.name)));
    if(!skills.length)return `<p class="cb-empty">Nenhuma perícia ainda. Elas aparecem aqui quando você cria ou ganha uma.</p>`;
    return `<div class="cb-skills">${skills.map(s=>{
      const rule=GRADES[s.grade]||GRADES.D,target=val(t,s.attribute),on=sel.kind==="skill"&&String(sel.id)===String(s.id);
      const ch=odds(target,rule);
      return `<button type="button" class="cb-skill${on?" on":""}" data-cb-skill="${esc(s.id)}" style="--c:${COLOR[s.attribute]||"#888"};--ch:${Math.round(ch*100)}%" title="${esc(GRADE_NAME[s.grade]||"")} · ${rule.dice}d100${rule.worst?" (fica o pior)":""}${s.note?` · ${esc(s.note)}`:""}">
        <span class="tc-grade g-${esc(s.grade)}">${esc(s.grade)}</span>
        <span class="cb-skill-main"><b>${esc(s.name)}</b><small>${esc(attrDef(s.attribute).label)} · ${rule.dice}d100</small></span>
        <span class="cb-ring"><b>${Math.round(ch*100)}</b></span>
      </button>`;
    }).join("")}</div>`;
  }
  function abilities(t){
    const list=t.exclusiveAbilities||[];
    if(!list.length)return `<p class="cb-empty">Nenhuma habilidade exclusiva.</p>`;
    return `<div class="cb-abil">${list.map(a=>{
      const on=openAbility===String(a.id);
      return `<div class="cb-ab${on?" open":""}" style="--c:${COLOR[a.attribute]||"#888"}">
        <button type="button" data-cb-ab="${esc(a.id)}" aria-expanded="${on}"><i></i><b>${esc(a.name)}</b><small>${esc(attrDef(a.attribute).label||"")}</small><span class="cb-caret">${on?"▾":"▸"}</span></button>
        ${on?`<p>${esc(a.description||"Sem descrição.").replace(/\n/g,"<br>")}</p>`:""}
      </div>`;
    }).join("")}</div>`;
  }
  function perks(t){
    const out=[];
    try{
      const N=window.hhNivel;
      if(N){
        const ids=Object.values(N.data().claims||{}).filter(c=>c&&c.type==="talent").map(c=>c.talentId);
        ids.forEach(id=>{const x=N.talents.find(y=>y.id===id);if(x)out.push({icon:x.icon,name:x.name,desc:x.desc,tag:"Talento",go:"nivel"});});
      }
    }catch(e){}
    try{
      const D=window.hhDestaque?.data?.();
      (D?.owned||[]).forEach(o=>{
        if(o.kind==="command"&&o.equipped!==false)out.push({icon:"📣",name:o.name,desc:o.desc||`Custa ${o.life||"?"} de Vida.`,tag:"Comando",go:"destaque"});
        else if(o.kind==="ability"&&o.active!==false)out.push({icon:"🎖️",name:o.name,desc:o.desc||"",tag:"Destaque",go:"destaque"});
      });
    }catch(e){}
    if(!out.length)return `<p class="cb-empty">Talentos (aba Nível) e comandos (aba Destaque) aparecem aqui.</p>`;
    return `<div class="cb-perks">${out.map(p=>`<button type="button" class="cb-perk" data-cb-go="${p.go}" title="${esc(p.desc)}"><span>${esc(p.icon)}</span><b>${esc(p.name)}</b><small>${esc(p.tag)}</small></button>`).join("")}</div>`;
  }
  function bag(){
    const items=Object.entries(state.combatBag||{}).filter(([,q])=>Number(q)>0);
    if(!items.length)return `<p class="cb-empty">Mochila vazia.</p>`;
    const total=items.reduce((s,[,q])=>s+Number(q),0);
    const pick=items.find(([s])=>s===bagPick);
    return `<div class="cb-bag">${items.map(([slug,q])=>`<button type="button" class="cb-item${slug===bagPick?" on":""}" data-cb-item="${esc(slug)}" title="${esc(itemName(slug))}"><img src="${esc(window.hhItemIcone?.(slug)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(slug)}.png`)}" alt="${esc(itemName(slug))}" loading="lazy" onerror="this.style.visibility='hidden'"><b>×${Number(q)}</b></button>`).join("")}</div>
      <p class="cb-bag-info">${pick?`<b>${esc(itemName(pick[0]))}</b> · ${Number(pick[1])} na mochila`:`${items.length} tipos · ${total} itens. Toque num item para ver o nome.`}</p>`;
  }
  function notes(t){
    const v=String(t.notes||"");
    return `<textarea class="cb-notes" data-cb-notes rows="3" placeholder="Objetivos, contatos, títulos, promessas… (salva sozinho)">${esc(v)}</textarea>`;
  }
  function chips(t){
    let lv=1,pend=0,pd=null;
    try{lv=window.hhNivel?.level?.()||1;const N=window.hhNivel;if(N){const c=N.data().claims||{};for(let L=2;L<=lv;L++)pend+=N.slotsFor(L).filter(s=>!c[s.key]).length;}}catch(e){}
    try{pd=window.hhDestaque?.data?.().pd;}catch(e){}
    const earned=(t.badges||[]).filter(b=>b.earned).length;
    return `<div class="cb-chips">
      <button type="button" class="cb-chip lv" data-cb-go="nivel" title="Abrir a aba Nível">${PX("trophy",16)}<span><small>NÍVEL</small><b>${lv}<i>/20</i></b></span><span class="cb-lvbar"><i style="width:${lv/20*100}%"></i></span>${pend?`<em>${pend}</em>`:""}</button>
      ${pd!=null?`<button type="button" class="cb-chip pd" data-cb-go="destaque" title="Abrir a loja de Destaque">${PX("medal",16)}<span><small>DESTAQUE</small><b>${Number(pd)||0}<i> PD</i></b></span></button>`:""}
      <span class="cb-chip bd">${PX("crown",16)}<span><small>INSÍGNIAS</small><b>${earned}<i>/${Math.max(8,(t.badges||[]).length)}</i></b></span></span>
    </div>`;
  }

  function html(t){
    const total=ATTRS.reduce((s,a)=>s+val(t,a.key),0);
    return `
      <header class="tc-head back cb-head">
        <div class="cb-title"><b>FICHA DO TREINADOR</b><small>${esc(t.name||"Treinador")}</small></div>
        ${chips(t)}
        <span class="cb-total" title="Soma dos atributos"><small>TOTAL</small><b>${total}</b></span>
      </header>
      <div class="cb-grid">
        <div class="cb-col cb-main">
          <section class="cb-panel cb-attrs"><h4>${PX("dumbbell",16)}Atributos</h4>
            <div class="cb-attrs-in">${radar(t)}<div class="cb-attr-list">${attrList(t)}</div></div>
          </section>
          <section class="cb-panel cb-skillbox"><h4>${PX("compass",16)}Perícias <small>toque para rolar</small></h4>${skillCards(t)}</section>
          <section class="cb-panel cb-bagbox"><h4>${PX("basket",16)}Mochila</h4>${bag()}</section>
          <section class="cb-panel cb-notebox"><h4>${PX("mail",16)}Anotações</h4>${notes(t)}</section>
        </div>
        <div class="cb-col cb-side">
          <section class="cb-panel cb-dicebox"><h4>${PX("ball",16)}Mesa de dados</h4>${tray(t)}</section>
          <section class="cb-panel cb-abbox"><h4>${PX("crown",16)}Habilidades</h4>${abilities(t)}</section>
          <section class="cb-panel cb-perkbox"><h4>${PX("medal",16)}Talentos e comandos</h4>${perks(t)}</section>
        </div>
      </div>
      <footer class="tc-hint cb-flip" data-cb-flip role="button" tabindex="0">◀ Virar para a frente</footer>`;
  }

  function render(target,t){
    if(target)el=target;
    if(!el)el=document.querySelector(".tc-back");
    if(!el)return;
    if(editingNotes){pending=true;return;}
    el.classList.add("cb-on");
    el.innerHTML=html(t||T());
  }

  /* ---------- Interação ---------- */
  function bind(node){
    if(!node||node.dataset.cbBound)return;
    node.dataset.cbBound="1";
    const stop=e=>e.stopPropagation();
    node.addEventListener("click",e=>{
      const b=e.target.closest("[data-cb-attr],[data-cb-skill],[data-cb-roll],[data-cb-ab],[data-cb-item],[data-cb-go],[data-cb-notes],[data-cb-flip]");
      if(!b)return;// área vazia: deixa virar
      if(b.matches("[data-cb-flip]"))return;// o cartão vira normalmente
      stop(e);
      if(b.matches("[data-cb-notes]"))return;
      if(b.dataset.cbAttr){sel={kind:"attr",id:b.dataset.cbAttr};sfx("select");render();return;}
      if(b.dataset.cbSkill){
        const same=sel.kind==="skill"&&String(sel.id)===b.dataset.cbSkill;
        sel={kind:"skill",id:b.dataset.cbSkill};
        if(same)doRoll();else{sfx("select");render();}
        return;
      }
      if(b.matches("[data-cb-roll]")){doRoll();return;}
      if(b.dataset.cbAb){openAbility=openAbility===b.dataset.cbAb?null:b.dataset.cbAb;sfx("page");render();return;}
      if(b.dataset.cbItem){bagPick=bagPick===b.dataset.cbItem?null:b.dataset.cbItem;sfx("select");render();return;}
      if(b.dataset.cbGo){
        sfx("page");
        try{window.hhTrainerPage?.setView?.(b.dataset.cbGo);}catch(err){}
        document.getElementById("pageTrainer")?.scrollIntoView({behavior:reduce()?"auto":"smooth",block:"start"});
      }
    });
    node.addEventListener("keydown",e=>{
      const g=e.target.closest(".cb-node");
      if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();sel={kind:"attr",id:g.dataset.cbAttr};sfx("select");render();return;}
      if(e.target.closest("button,textarea"))e.stopPropagation();// não vira o cartão
    });
    // anotações: salva enquanto digita, sem redesenhar o cartão
    node.addEventListener("focusin",e=>{if(e.target.matches("[data-cb-notes]"))editingNotes=true;});
    node.addEventListener("focusout",e=>{if(e.target.matches("[data-cb-notes]")){editingNotes=false;if(pending){pending=false;setTimeout(()=>render(),0);}}});
    node.addEventListener("input",e=>{
      if(!e.target.matches("[data-cb-notes]"))return;
      e.stopPropagation();
      T().notes=e.target.value;
      const f=document.getElementById("trainerNotes");if(f)f.value=e.target.value;
      save();
    });
    ["change","pointerdown","pointermove"].forEach(ev=>node.addEventListener(ev,e=>{if(e.target.closest("[data-cb-notes]"))e.stopPropagation();}));
  }

  window.hhCardBack={render(target,t){bind(target);render(target,t);},roll:doRoll,select(kind,id){sel={kind,id};render();}};
  const first=document.querySelector(".tc-back");
  if(first){bind(first);render(first);}
  document.addEventListener("hh:render",()=>render());
})();
