/* ============================================================
   V6 — Damage Matrix v0.2 (portada do Pokémon Arena)
   Regras, iguais às do Arena:
   - Poder efetivo (com Technician, Tough Claws, Mega Launcher e
     multi-hit) define a QUANTIDADE de dados (1d a 6d).
   - Qualidade do atributo ofensivo atual (ATK ou SP.ATK com
     estágios) menos a Qualidade da defesa do alvo define a QD:
       gap < 0 → d4 · 0 → d6 · 1 → d8 · 2 → d10 · 3 → d12
       4 → d12+d4 · 5 → d12+d6 · 6+ → d20
   - Efetividade em passos: ×2 = +1, ×4 = +2, ×½ = −1, ×¼ = −2.
     Cada passo mexe a QD um degrau e 1 dado; passo que estoura a
     escala (acima de d20 / abaixo de d4) vira 1 dado a mais/menos.
   - STAB +1 dado da QD (Tera do mesmo tipo ou Adaptability: +2 dados da QD).
   - Dano fixo de nível: ⌊nível ÷ 5⌋.
   - Crítico natural: dados da QD no máximo.
   Configuração salva em state.damageMatrix.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;

  const QDS=["d4","d6","d8","d10","d12","d12+d4","d12+d6","d20"];
  const QD_DICE={d4:[4],d6:[6],d8:[8],d10:[10],d12:[12],"d12+d4":[12,4],"d12+d6":[12,6],d20:[20]};
  const EFFECTIVENESS=[
    {v:0,label:"×0 Imune"},{v:.25,label:"×¼"},{v:.5,label:"×½"},
    {v:1,label:"×1 Normal"},{v:2,label:"×2"},{v:4,label:"×4"}
  ];
  /* Golpes de vários acertos — mesma tabela do Pokémon Arena (dados do Showdown). */
  const MULTI_HIT={armthrust:[2, 5],barrage:[2, 5],bonemerang:2,bonerush:[2, 5],bulletseed:[2, 5],cometpunch:[2, 5],doublehit:2,doubleironbash:2,doublekick:2,doubleslap:[2, 5],dragondarts:2,dualchop:2,dualwingbeat:2,furyattack:[2, 5],furyswipes:[2, 5],geargrind:2,iciclespear:[2, 5],pinmissile:[2, 5],populationbomb:10,rockblast:[2, 5],scaleshot:[2, 5],spikecannon:[2, 5],surgingstrikes:3,tachyoncutter:2,tailslap:[2, 5],tripleaxel:3,tripledive:3,triplekick:3,twinbeam:2,twineedle:2,watershuriken:[2, 5]};

  const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const normType=t=>typeof normalizeTypeName==="function"?normalizeTypeName(t):t;
  const powerDice=p=>p<=0?0:Math.max(1,Math.ceil(p/20));
  const highStat=v=>window.hhArenaRules?.highStat?.(v)||0; // atributo acima de 175
  const quality=s=>s<=49?0:s<=75?1:s<=100?2:s<=125?3:s<=150?4:s<=175?5:s<=200?6:s<=225?7:8;
  const qdFromGap=g=>g<0?"d4":QDS[Math.min(7,g+1)];
  const hasAbility=(p,name)=>norm(p?.abilityName)===norm(name);
  const isPhysical=m=>String(m?.category||"").toLowerCase().startsWith("phys");
  const isSpecial=m=>String(m?.category||"").toLowerCase().startsWith("spec");

  function settings(){
    const raw=state.damageMatrix&&typeof state.damageMatrix==="object"?state.damageMatrix:{};
    const clampStat=v=>Math.max(1,Math.min(999,Math.round(Number(v)||100)));
    const eff=EFFECTIVENESS.some(e=>e.v===Number(raw.effectiveness))?Number(raw.effectiveness):1;
    state.damageMatrix={
      enabled:true,// V7: dano por Qualidade é o dano do sistema
      targetDef:clampStat(raw.targetDef??100),
      targetSpd:clampStat(raw.targetSpd??100),
      effectiveness:eff,
      alvoItem:raw.alvoItem===true
    };
    return state.damageMatrix;
  }

  function offensiveStat(p,key){
    if(typeof combatEffectiveStat==="function")return combatEffectiveStat(p,key);
    return Number(p?.stats?.[key]||0);
  }

  function hitCount(p,m){
    const raw=MULTI_HIT[norm(m?.name)];
    if(!raw)return 1;
    if(typeof raw==="number")return raw;
    if(hasAbility(p,"Skill Link"))return raw[1];
    return Math.floor((raw[0]+raw[1])/2);
  }

  /* Pixilate e parecidas: o golpe como ele sai com a Ability (mesma regra da Arena).
     O golpe salvo na ficha não muda; convPower é o Power já com o bônus. */
  function convert(m,p=(typeof current!=="undefined"?current:null)){
    const R=window.hhArenaRules;if(!m||!p||!R?.convertMove)return m;
    const c=R.convertMove(m,R.parseAbility(p.abilityName||"",""),normType(m.type)||"Normal");
    if(!c?.conv)return m;
    return {...c,convFrom:normType(m.type)||"Normal",convBy:p.abilityName,convPower:Math.round(Number(m.power||0)*(1+c.convPct/100))};
  }
  const knock=m=>norm(m?.name)===norm("Knock Off");
  function effectivePower(p,m){
    let power=Number(m?.convPower??m?.power??0);
    if(knock(m)&&settings().alvoItem)power*=2;
    {const pf=window.hhArenaRules?.forcaPct?.(p?.abilityName||"",m,normType(m?.type))||0;if(pf)power=Math.round(power*(1+pf/100));}
    if(hasAbility(p,"Technician")&&power<=60)power=Math.floor(power*1.5);
    if(hasAbility(p,"Tough Claws")&&isPhysical(m))power=Math.floor(power*1.30);
    if(hasAbility(p,"Mega Launcher")&&/(pulse|aura)/i.test(m?.name||""))power=Math.floor(power*1.5);
    return power;
  }

  function stabDice(p,m,bpDice){
    const type=normType(m?.type);
    const tera=p?.gimmicks?.tera;
    if(tera?.active&&normType(tera.type)===type)return 2;
    // com Tera ligada, os tipos originais continuam dando STAB
    const sn=tera?.active?tera.snapshot:null;
    const types=[p?.type1,p?.type2,sn?.type1,sn?.type2].map(normType).filter(Boolean);
    const t2=window.hhArenaRules?.tipo2?.({name:m?.name,type})||"",mais=t2&&types.includes(t2)?1:0;
    if(!types.includes(type))return mais;
    void bpDice;
    return (hasAbility(p,"Adaptability")?2:1)+mais;
  }

  /* Perfil completo do golpe, ou null para golpes sem dano. */
  /* Power do Z-Move (tabela oficial) e se este golpe pode virar Z agora */
  const zPower=x=>{x=Number(x||0);return x<=55?100:x<=65?120:x<=75?140:x<=85?160:x<=95?175:x<=100?180:x<=110?185:x<=125?190:x<=130?195:200;};
  function zReady(m,p=(typeof current!=="undefined"?current:null)){
    const z=p?.gimmicks?.zMove;return !!(z?.prepared&&!z.used&&(isPhysical(m)||isSpecial(m))&&normType(z.type)&&normType(m?.type)===normType(z.type)&&(!window.hhZ||window.hhZ.ok(p,m)));
  }
  /* Tinted Lens (ou Ability escrita com o mesmo efeito): uma resistência do alvo não conta */
  function ignoraResist(p){try{return !!window.hhArenaRules?.parseAbility(p?.abilityName||"",p?.abilityText||"").tinted;}catch(e){return hasAbility(p,"Tinted Lens");}}
  /* Aggressive Cuteness (ou Ability escrita assim): nenhuma resistência do alvo conta para o golpe */
  function semResist(p,m){try{const R=window.hhArenaRules;return !!R?.semResist?.(R.parseAbility(p?.abilityName||"",p?.abilityText||""),{...m,type:normType(m.type)});}catch(e){return false;}}
  /* Forge Belly / Kiln Shell: +1 dado em golpes especiais Fire e Steel (Forge Belly só acima de metade da Vida) */
  function forjaDados(p,m){
    try{const a=window.hhArenaRules?.parseAbility(p?.abilityName||"",p?.abilityText||"");if(!a?.shell||!isSpecial(m))return 0;
      const b=a.dmgBoost.find(x=>x.cond.types.includes(normType(m.type)));if(!b||b.cond.overHalf&&Number(p.currentHp??p.maxHp)*2<=Number(p.maxHp||1))return 0;return b.dice;}catch(e){return 0;}
  }
  function profile(m,p=(typeof current!=="undefined"?current:null),{z=false}={}){
    if(!m||!p)return null;
    if(!(isPhysical(m)||isSpecial(m))||!(Number(m.power)>0))return null;
    if(!z)m=convert(m,p);
    const cfg=settings();
    const offKey=isPhysical(m)?"atk":"spa";
    const defKey=isPhysical(m)?"def":"spd";
    const offStat=offensiveStat(p,offKey);
    const defStat=defKey==="def"?cfg.targetDef:cfg.targetSpd;
    const offQ=quality(offStat),defQ=quality(defStat),gap=offQ-defQ;
    const hits=z?1:hitCount(p,m);
    const effectiveBP=z?zPower(m.power):effectivePower(p,m)*hits;
    const bpDice=z?Math.ceil(effectiveBP/20):powerDice(effectiveBP);
    let count=bpDice,qd=qdFromGap(gap);
    const eff0=cfg.effectiveness,inteira=eff0>0&&eff0<1&&semResist(p,m),lente=inteira||eff0>0&&eff0<1&&ignoraResist(p),eff=inteira?1:lente?Math.min(1,eff0*2):eff0,index=QDS.indexOf(qd);
    const steps=eff>=4?2:eff>=2?1:eff>0&&eff<=.25?-2:eff>0&&eff<1?-1:0;
    {let q=index+steps,o=0;if(q>7){o=q-7;q=7;}else if(q<0){o=q;q=0;}qd=QDS[q];count=Math.max(1,count+steps+o);}
    const levelBonus=Math.floor(Number(p.level||1)/5);
    // STAB agora são dados da QD (o mesmo dado do golpe)
    const stab=stabDice(p,m,bpDice);
    count+=stab;
    const forja=forjaDados(p,m);count+=forja;
    const baseExpression=QD_DICE[qd].map(s=>`${count}d${s}`).join(" + ");
    const immune=eff===0,statPlus=highStat(offStat),statCut=highStat(defStat),fix=levelBonus+statPlus;
    const expression=immune?"Imune • 0 HP":`${baseExpression}${stab?` (inclui +${stab} STAB)`:""}${forja?` (inclui +${forja} de ${p.abilityName})`:""}${levelBonus?` + ${levelBonus} fixos`:""}${statPlus?` + ${statPlus} do atributo alto`:""}${statCut?` − ${statCut} da defesa alta do alvo`:""}`;
    const short=immune?"Imune":`${QD_DICE[qd].map(x=>`${count}d${x}`).join("+")}${fix?` +${fix}`:""}${statCut?` −${statCut}`:""}`;
    return {baseQd:qdFromGap(gap),baseCount:bpDice,count,qd,sides:QD_DICE[qd],hits,effectiveBP,offKey,defKey,offStat,defStat,offQ,defQ,gap,effectiveness:eff,lente:lente?String(p.abilityName||"Tinted Lens"):"",inteira,stab,levelBonus,statPlus,statCut,immune,baseExpression,expression,short};
  }

  /* Rola um perfil. critical: "none" | "natural". */
  function roll(pr,{critical="none"}={}){
    const d=n=>Math.floor(Math.random()*n)+1;
    if(!pr||pr.immune)return {dice:[],total:0};
    const dice=[];
    pr.sides.forEach(s=>{for(let i=0;i<pr.count;i++)dice.push({sides:s,value:critical==="natural"?s:d(s),group:"qd"});});
    const cheio=dice.reduce((a,x)=>a+x.value,0)+pr.levelBonus+(pr.statPlus||0),cut=Math.min(pr.statCut||0,Math.floor(cheio/2));
    return {dice,total:cheio-cut,cut};
  }

  function enabled(){return settings().enabled;}
  function set(patch){
    Object.assign(settings(),patch);
    settings();
    if(typeof debouncedSave==="function")debouncedSave();
    document.dispatchEvent(new CustomEvent("hh:matrixchange"));
  }

  /* ---------- Régua da QD (d4 → d20) ---------- */
  function ladderHtml(pr){
    if(!pr||pr.immune)return "";
    const base=QDS.indexOf(pr.baseQd),fin=QDS.indexOf(pr.qd);
    const e=pr.effectiveness,st=e>=4?2:e>=2?1:e>0&&e<=.25?-2:e>0&&e<1?-1:0,moved=Math.abs(fin-base),left=Math.abs(st)-moved;
    const note=!st?"":st>0?`▲ ${e>=4?"×4":"×2"}: ${moved?`sobe ${moved} degrau${moved>1?"s":""}`:"já no topo (d20)"} e +${st+left} dado${st+left>1?"s":""}`:`▼ ${e<=.25?"×¼":"×½"}: ${moved?`desce ${moved} degrau${moved>1?"s":""}`:"já no piso (d4)"} e −${-st+left} dado${-st+left>1?"s":""}`;
    return `<div class="dm-ladder" aria-label="Escala de QD">
      ${QDS.map((q,i)=>`<span class="${i===fin?"is-final":i===base?"is-base":""}">${q}</span>`).join("")}
    </div>${note||pr.lente?`<small class="dm-ladder-note">${[pr.lente?`${escapeHtml(pr.lente)}: ignora ${pr.inteira?"a resistência do alvo":"uma resistência"}`:"",note].filter(Boolean).join(" · ")}</small>`:""}`;
  }

  /* ---------- Explicação ---------- */
  function exampleLine(){
    const p=typeof current!=="undefined"?current:null;
    if(!p)return "";
    const cfg=settings(),atk=offensiveStat(p,"atk"),spa=offensiveStat(p,"spa");
    const line=(label,v,def,defLabel)=>{const g=quality(v)-quality(def);return `<li><b>${label} ${v}</b> (Q${quality(v)}) contra <b>${defLabel} ${def}</b> (Q${quality(def)}) → diferença ${g>0?"+":""}${g} → <b>${qdFromGap(g)}</b></li>`;};
    return `<p class="dm-help-example">Agora, com ${escapeHtml(p.name||"seu Pokémon")}:</p><ul>${line("ATK",atk,cfg.targetDef,"DEF do alvo")}${line("SP.ATK",spa,cfg.targetSpd,"SP.DEF do alvo")}</ul>`;
  }
  const escapeHtml=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
  function helpHtml(open){
    return `<details class="dm-help"${open?" open":""}>
      <summary>❓ Como funciona a QD (dado de qualidade)</summary>
      <div class="dm-help-body">
        <section>
          <h5>1 · Quantos dados</h5>
          <p>Vem do <b>Poder</b> do golpe: até 20 → 1 dado · 21–40 → 2 · 41–60 → 3 · 61–80 → 4 · 81–100 → 5 · 101–120 → 6, e <b>mais 1 dado a cada 20</b> (121 → 7, 141 → 8, 161 → 9…).
          Technician, Tough Claws e Mega Launcher aumentam o Poder; golpes de vários acertos somam o Poder de cada acerto.</p>
        </section>
        <section>
          <h5>2 · Qualidade do atributo</h5>
          <table class="dm-qtable"><tr><th>Atributo</th><td>≤49</td><td>50–75</td><td>76–100</td><td>101–125</td><td>126–150</td><td>151–175</td><td>176–200</td><td>201–225</td><td>226+</td></tr>
          <tr><th>Qualidade</th><td>Q0</td><td>Q1</td><td>Q2</td><td>Q3</td><td>Q4</td><td>Q5</td><td>Q6</td><td>Q7</td><td>Q8</td></tr></table>
          <p>Golpe <b>físico</b> usa seu ATK contra a DEF do alvo; <b>especial</b> usa SP.ATK contra SP.DEF. Os estágios de combate contam: um +1 em ATK pode subir sua Qualidade.</p>
        </section>
        <section>
          <h5>3 · Qual dado (QD)</h5>
          <p>Sua Qualidade <b>menos</b> a Qualidade do alvo:</p>
          <div class="dm-ladder static"><span>abaixo de 0<br><b>d4</b></span><span>0<br><b>d6</b></span><span>+1<br><b>d8</b></span><span>+2<br><b>d10</b></span><span>+3<br><b>d12</b></span><span>+4<br><b>d12+d4</b></span><span>+5<br><b>d12+d6</b></span><span>+6<br><b>d20</b></span></div>
          ${exampleLine()}
        </section>
        <section>
          <h5>4 · Efetividade sobe ou desce</h5>
          <p>Cada fraqueza ou resistência é um <b>passo</b>: <b>×2</b> = +1 dado e a QD <b>sobe 1 degrau</b> · <b>×4</b> = +2 dados e <b>sobe 2 degraus</b> · <b>×½</b> = −1 dado e <b>desce 1</b> · <b>×¼</b> = −2 dados e <b>desce 2</b>. Se a QD já está em d20 (ou em d4), o degrau que não cabe vira mais 1 dado ganho (ou perdido). Mínimo 1 dado; <b>imune</b> não toma dano.</p>
        </section>
        <section>
          <h5>5 · O que soma por fora</h5>
          <p><b>STAB</b> (golpe do seu tipo): +1 dado da QD · com Tera do mesmo tipo ou Adaptability: +2 dados da QD.
          <b>Nível</b>: + nível ÷ 5 de dano fixo.
          <b>Atributo acima de 175</b>: 176–200 vale 5 · 201–225 vale 10 · 226–250 vale 15 · 251 ou mais vale 20. No ATK/SP.ATK esse valor <b>soma</b> no dano; na DEF/SP.DEF ele <b>tira</b> do dano recebido, sem passar da metade do golpe. <b>Crítico</b>: todos os dados da QD saem no valor máximo.</p>
        </section>
      </div>
    </details>`;
  }

  /* ---------- Painel da calculadora (inserido pela batalha) ---------- */
  const DIE_ICON=`<svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="#181a24" d="M3 1h10v1h1v1h1v10h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1z"/><path fill="#f4f6fb" d="M3 2h10v1h1v10h-1v1H3v-1H2V3h1z"/><path fill="#d8dce8" d="M2 11h1v2h10v-2h1v2h-1v1H3v-1H2z"/><path fill="#e3262f" d="M4 4h2v2H4zM10 4h2v2h-2zM7 7h2v2H7zM4 10h2v2H4zM10 10h2v2h-2z"/></svg>`;
  const EFF_TIP={0:"Imune: não toma dano",.25:"×¼: −2 dados e desce 2 degraus",.5:"×½: −1 dado e desce 1 degrau",1:"Dano normal",2:"×2: +1 dado e sobe 1 degrau",4:"×4: +2 dados e sobe 2 degraus"};
  function targetCard(cfg,key,label,offKey,offLabel){
    const v=cfg[key],q=quality(v);
    const p=typeof current!=="undefined"?current:null;
    const off=p?offensiveStat(p,offKey):0,oq=quality(off),die=qdFromGap(oq-q);
    const hi=highStat(v),ho=highStat(off);
    return `<div class="dm-tcard" data-kind="${offKey}">
      <div class="dm-tcard-top"><span>${label} do alvo</span><em class="dm-q">Q${q}</em></div>
      <div class="dm-step">
        <button type="button" data-dm-step="${key}:-10" aria-label="Diminuir ${label} em 10">−</button>
        <input type="number" min="1" max="999" inputmode="numeric" data-dm="${key}" value="${v}" aria-label="${label} do alvo">
        <button type="button" data-dm-step="${key}:10" aria-label="Aumentar ${label} em 10">+</button>
      </div>
      <div class="dm-qbar" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${i<=q?"on":""}${i===q?" cur":""}"></i>`).join("")}</div>
      ${p?`<div class="dm-vs"><span>Seu ${offLabel} <b>${off}</b> · Q${oq}</span><b class="dm-die" title="Dado de qualidade contra este alvo">${die}</b></div>${hi||ho?`<div class="dm-alto">${ho?`<span class="mais">+${ho} dano</span>`:""}${hi?`<span class="menos">alvo −${hi}</span>`:""}</div>`:""}`:""}
    </div>`;
  }
  function panelHtml(){
    const cfg=settings();
    return `
      <div class="dm-head">
        <span class="dm-ico">${DIE_ICON}</span>
        <div class="dm-head-text"><b class="dm-title">Dano por Qualidade</b>
        <small>O Poder dá a quantidade de dados; sua Qualidade contra a do alvo dá o dado (d4 a d20); o nível soma dano fixo.</small></div>
      </div>
      ${cfg.enabled?`
      <div class="dm-target">
        ${targetCard(cfg,"targetDef","DEF","atk","ATK")}
        ${targetCard(cfg,"targetSpd","SP.DEF","spa","SP.ATK")}
      </div>
      <div class="dm-eff" role="radiogroup" aria-label="Efetividade">
        <span class="dm-eff-label">Efetividade</span>
        <div class="dm-eff-row">${EFFECTIVENESS.map(e=>`<button type="button" role="radio" aria-checked="${e.v===cfg.effectiveness}" class="dm-effbtn e${String(e.v).replace(".","")}${e.v===cfg.effectiveness?" on":""}" data-dm-eff="${e.v}" title="${EFF_TIP[e.v]}">${e.v===0?"Imune":e.v===1?"×1":e.label}</button>`).join("")}</div>
      </div>
      ${typeof current!=="undefined"&&current?.moves?.some(m=>m.active&&knock(m))?`<div class="dm-eff"><span class="dm-eff-label">Knock Off</span><div class="dm-eff-row"><button type="button" class="dm-effbtn dm-item${cfg.alvoItem?" on":""}" data-dm-item aria-pressed="${cfg.alvoItem}" title="O Power dobra quando o alvo segura um item">${cfg.alvoItem?"Alvo com item: Power ×2":"Alvo sem item"}</button></div></div>`:""}
      ${helpHtml(helpOpen)}`:""}`;
  }
  let helpOpen=false;
  function mountPanel(host){
    if(!host)return null;
    let el=host.querySelector(".dm-panel");
    if(!el){
      el=document.createElement("div");
      el.className="dm-panel";
      host.prepend(el);
      el.addEventListener("click",e=>{
        if(e.target.closest('[data-dm="toggle"]')){set({enabled:!settings().enabled});window.hhClassicSfx?.select?.();}
        const st=e.target.closest("[data-dm-step]");
        if(st){const [k,d]=st.dataset.dmStep.split(":");set({[k]:Math.max(1,Math.min(999,Number(settings()[k])+Number(d)))});window.hhClassicSfx?.select?.();return;}
        if(e.target.closest("[data-dm-item]")){set({alvoItem:!settings().alvoItem});window.hhClassicSfx?.select?.();return;}
        const ef=e.target.closest("[data-dm-eff]");
        if(ef){set({effectiveness:Number(ef.dataset.dmEff)});window.hhClassicSfx?.select?.();}
      });
      el.addEventListener("toggle",e=>{if(e.target.matches(".dm-help"))helpOpen=e.target.open;},true);
      el.addEventListener("change",e=>{
        const f=e.target.closest("[data-dm]");
        if(!f||f.dataset.dm==="toggle")return;
        set({[f.dataset.dm]:Number(f.value)});
      });
    }
    const focused=el.contains(document.activeElement)?document.activeElement.dataset.dm:null;
    el.innerHTML=panelHtml();
    if(focused)el.querySelector(`[data-dm="${focused}"]`)?.focus();
    return el;
  }

  /* ---------- Quadro de atributos (aba STATUS) ---------- */
  const DERIVED={
    atkBonus:{key:"atk",label:"ATK",off:true,vs:"targetDef",vsLabel:"DEF do alvo",sub:"Ataque físico"},
    spaBonus:{key:"spa",label:"SP.ATK",off:true,vs:"targetSpd",vsLabel:"SP.DEF do alvo",sub:"Ataque especial"},
    defReduce:{key:"def",label:"DEF",off:false,sub:"Defesa física"},
    spdReduce:{key:"spd",label:"SP.DEF",off:false,sub:"Defesa especial"}
  };
  function paintDerived(){
    const p=typeof current!=="undefined"?current:null;
    if(!p)return;
    const on=enabled(),cfg=settings();
    Object.entries(DERIVED).forEach(([id,info])=>{
      const b=document.getElementById(id);
      const box=b?.closest(".derived-box");
      const span=box?.querySelector("span");
      if(!b||!span)return;
      if(!span.dataset.original)span.dataset.original=span.textContent;
      box.classList.toggle("dm-derived",on);
      if(!on){span.textContent=span.dataset.original;return;}
      const v=offensiveStat(p,info.key),q=quality(v);
      const stage=typeof combatStageTotal==="function"?combatStageTotal(p,info.key):0;
      b.textContent=`${info.label} ${v} · Q${q}${stage?` (${stage>0?"+":""}${stage})`:""}`;
      if(info.off){
        const g=q-quality(cfg[info.vs]);
        span.textContent=`${info.sub} · QD ${qdFromGap(g)} contra ${info.vsLabel} ${cfg[info.vs]}`;
      }else{
        span.textContent=`${info.sub} · atacante Q${q} rola d6, Q${q+1} rola d8`;
      }
    });
  }
  if(typeof window.updateDerived==="function"){
    const originalDerived=window.updateDerived;
    window.updateDerived=function(){const r=originalDerived.apply(this,arguments);paintDerived();return r;};
  }
  document.addEventListener("hh:matrixchange",()=>{if(typeof window.updateDerived==="function"&&typeof current!=="undefined"&&current)window.updateDerived();else paintDerived();});

  settings();
  window.hhDamageMatrix={convert,enabled,settings,set,profile,zReady,roll,quality,mountPanel,ladderHtml,QDS,QD_DICE};
  // as regras da Arena carregam depois: quem converte golpes se redesenha com elas prontas
  document.addEventListener("DOMContentLoaded",()=>{if((current?.moves||[]).some(m=>convert(m)!==m))document.dispatchEvent(new CustomEvent("hh:matrixchange"));});
  paintDerived();
  // Telas que já desenharam antes deste script carregar se atualizam.
  document.dispatchEvent(new CustomEvent("hh:matrixchange"));
})();
