/* ============================================================
   V8 — Captura na aba de Batalha
   Regras Heaven & Hell:
   1) Arremesso: 1d100 ≤ Corpo + dificuldade + status
      (Dormindo/Paralisado +20). Crítico ≤ ¼ do Corpo → +10 no NAC.
      Exige a perícia Arremesso de Pokébola.
   2) Captura: 1d100 ≤ NAC.
      NAC = 30 + Vida + Pokébola + Dif. Nível + Raridade + Status
      (mínimo 5, máximo 95; Master Ball = automática).
      Alvo com 0 HP: Comum/Incomum captura automática; Raro NAC 50;
      Muito Raro/Lendário NAC 20. A bola soma metade do bônus.
   A cena e o minigame ficam em capture-scene-v8.js: a distância entre a
   bola e o Pokémon vira o d100 do arremesso.
   ============================================================ */
(function(){
  "use strict";
  const page=document.getElementById("page2");
  const box=page?.querySelector(".bt-box");
  if(!page||!box||box.querySelector('[data-bt-panel="capture"]')||typeof state==="undefined"||!window.hhCatch)return;

  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=n=>window.hhClassicSfx?.[n]?.();
  const reduce=()=>document.documentElement.classList.contains("hh-lite")||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ico=(n,s=18)=>window.hhIcons?.svg(n,s,"cp8-ico")||"";
  const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  const d100=()=>Math.floor(Math.random()*100)+1;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const signed=n=>`${n>=0?"+":"−"}${Math.abs(n)}`;
  const itemSprite=slug=>window.hhItemIcone?.(slug)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(slug)}.png`;

  /* ---------- Tabelas das regras ---------- */
  const RARITY=[
    {id:"common",label:"Comum",mod:30},
    {id:"uncommon",label:"Incomum",mod:15},
    {id:"rare",label:"Raro",mod:0},
    {id:"veryrare",label:"Muito Raro",mod:-20},
    {id:"legendary",label:"Lendário",mod:-50}
  ];
  const STATUS=[
    {id:"none",label:"Nenhum",mod:0,throw:0},
    {id:"sleep",label:"Sleep",mod:30,throw:20},
    {id:"freeze",label:"Freeze",mod:30,throw:0},
    {id:"paralysis",label:"Paralysis",mod:15,throw:20},
    {id:"poison",label:"Poison",mod:15,throw:0},
    {id:"burn",label:"Burn",mod:15,throw:0},
    {id:"confusion",label:"Confusion",mod:0,throw:0}
  ];
  const DIFF=[
    {id:"veasy",label:"Muito fácil",mod:30,hint:"perto, alvo grande ou parado"},
    {id:"easy",label:"Fácil",mod:15,hint:"curta distância"},
    {id:"normal",label:"Normal",mod:0,hint:"situação comum"},
    {id:"hard",label:"Difícil",mod:-15,hint:"longe ou alvo ágil"},
    {id:"vhard",label:"Muito difícil",mod:-30,hint:"longe e alvo pequeno/ágil"}
  ];
  const HP=[{v:100,label:"76–100%"},{v:75,label:"51–75%"},{v:50,label:"26–50%"},{v:25,label:"1–25%"},{v:0,label:"0 HP"}];
  const lifeMod=pct=>pct<=25?40:pct<=50?20:pct<=75?10:0;
  function levelMod(diff){
    if(diff>=15)return -50;
    if(diff>=10)return -30;
    if(diff>=5)return -15;
    if(diff<=-10)return 20;
    if(diff<=-5)return 10;
    return 0;
  }

    /* ---------- Estado da tela ---------- */
  const saved=(()=>{try{return JSON.parse(store.get("hh_capture_v7","{}"))}catch(e){return{}}})();
  const S=Object.assign({
    name:"",level:5,myLevel:null,hp:100,rarity:"common",status:"none",diff:"normal",
    round:1,condM:null,fruta:null,frutaTreino:false,ball:"",practice:false,mode:"minigame",gmOverride:false,scene:"auto"
  },saved);
  const persist=()=>store.set("hh_capture_v7",JSON.stringify(S));
  let history=[],lastCaught=null,pending="";

  /* ---------- Treinador e Bolsa ---------- */
  const trainer=()=>typeof ensureTrainerData==="function"?ensureTrainerData():(state.trainer||{});
  const body=()=>typeof trainerAttributeValue==="function"?Number(trainerAttributeValue("body"))||0:Number(trainer().attributes?.body||0);
  function hasThrowSkill(){
    const norm=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
    return (trainer().skills||[]).some(s=>/arremesso/.test(norm(s.name))&&/pok/.test(norm(s.name)));
  }
  const qty=slug=>typeof bagQuantity==="function"?bagQuantity(slug):0;
  const RULES=()=>typeof CAPTURE_BALL_RULES!=="undefined"?CAPTURE_BALL_RULES:{};
  function allBalls(){
    const list=[],seen=new Set();
    const push=(slug,name)=>{if(!slug||seen.has(slug))return;seen.add(slug);list.push({slug,name});};
    if(typeof BAG_CONSUMABLE_BY_SLUG!=="undefined")BAG_CONSUMABLE_BY_SLUG.forEach((item,slug)=>{if(item?.bagGroup==="balls")push(slug,item.name);});
    Object.entries(RULES()).forEach(([slug,r])=>{if(!/^la/.test(slug))push(slug,r.label);});
    return list;
  }
  function availableBalls(){
    const all=allBalls().map(b=>({...b,qty:qty(b.slug)}));
    return S.practice?all.filter(b=>RULES()[b.slug]):all.filter(b=>b.qty>0);
  }
  const myLevel=()=>S.myLevel!=null?S.myLevel:Math.max(1,Number(current?.level||1));
  const ballName=slug=>allBalls().find(b=>b.slug===slug)?.name||RULES()[slug]?.label||"Poké Ball";

  /* ---------- Cálculos ---------- */
  function ballInfo(slug){
    if(!slug)return {bonus:0,auto:false,arremesso:0,text:""};
    return hhBolas.calc(slug,ctx(),slug===S.ball?S.condM:null);
  }
  /* o que a ficha já sabe do alvo e do lugar; a caixa "vale agora" manda por cima */
  let dados=null;
  function ctx(){
    const d=dados||{},c=sceneId(),nome=d.nome||S.name;
    return {nome,types:d.types||[],level:S.level,myLevel:myLevel(),turn:S.round,agua:/^(water|ocean)$/.test(c),escuro:/^(cave|night)$/.test(c)||hhBolas.noite(),
      repetida:!!S.name&&(state.pokemon||[]).some(p=>key(p.species||p.name)===key(nome)||key(p.name)===key(S.name)),vel:d.vel,peso:d.peso||window.hhPesos?.[key(nome)],
      status:S.status==="sleep"?"slp":"",parado:S.hp<=0||/^(sleep|freeze)$/.test(S.status),meu:current?.species||current?.apiData?.name||current?.name};
  }
  function throwData(){
    const st=STATUS.find(x=>x.id===S.status)||STATUS[0];
    const d=DIFF.find(x=>x.id===S.diff)||DIFF[2];
    const b=body();
    const bola=ballInfo(S.ball).arremesso||0,calma=S.fruta?.calma||0,target=clamp(b+d.mod+st.throw+bola+calma,1,99);
    return {body:b,bola,calma,target,crit:Math.min(target,Math.floor(b/4)),diff:d,st};
  }
  function nacData(crit=false){
    const ball=ballInfo(S.ball);
    const rarity=RARITY.find(r=>r.id===S.rarity)||RARITY[0];
    const st=STATUS.find(x=>x.id===S.status)||STATUS[0];
    const diff=S.level-myLevel();
    const parts=[
      ["Base",30],
      ["Vida",S.hp>0?lifeMod(S.hp):0],
      [ballName(S.ball),ball.auto?0:Number(ball.bonus||0)],
      [`Nível (${diff>=0?"+":""}${diff})`,levelMod(diff)],
      ["Raridade",rarity.mod],
      ["Status",st.mod]
    ];
    if(S.fruta?.k==="razz")parts.push([S.fruta.n,S.fruta.v]);
    if(crit)parts.push(["Arremesso crítico",10]);
    if(ball.auto)return {auto:true,value:100,raw:100,parts,ball,note:`${ballName(S.ball)}: captura certa.`};
    if(S.hp<=0){
      if(["common","uncommon"].includes(S.rarity))return {auto:true,value:100,raw:100,parts,ball,note:"0 HP + Comum/Incomum: captura automática."};
      const fixed=S.rarity==="rare"?50:20,mb=hhBolas.metade(ball.bonus);
      const value=clamp(fixed+mb+(crit?10:0),5,95);
      return {auto:false,value,raw:value,parts:[["0 HP • "+rarity.label,fixed],...(mb?[[ballName(S.ball)+" (metade)",mb]]:[]),...(crit?[["Arremesso crítico",10]]:[])],ball,note:`Desmaiado: NAC ${fixed}, e a bola vale metade.`};
    }
    const raw=parts.reduce((s,[,v])=>s+v,0);
    return {auto:false,raw,value:clamp(raw,5,95),parts,ball,note:raw>95?`Soma ${raw}, vai até 95.`:raw<5?`Soma ${raw}, mínimo 5.`:""};
  }

  /* ---------- Imagem do selvagem pelo nome (Pokédex GM, sua lista ou PokéAPI) ---------- */
  let foeImg="",foeKey="",list=null,lookTimer=0;
  const key=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  async function loadList(){if(!list){try{list=await fetch("assets/pokemon-list.json?v=1").then(r=>r.json());}catch(e){list=[];}
    $("cpNames").innerHTML=[...gmList().filter(x=>window.hhPorydex?.vistoGm(x)!==false).map(x=>x.name),...list.filter(x=>x[0]<10000||window.hhFormas?.por.has(x[1])).map(x=>x[1].replace(/(^|-)(\w)/g,(m,a,b)=>(a?" ":"")+b.toUpperCase()))].map(n=>`<option value="${esc(n)}">`).join("");}
    return list;}
  const gmList=()=>{try{return window.HH_GM_CATALOG_BRIDGE?.getCatalog().filter(x=>!x.megaOnly)||[];}catch(e){return [];}};
  async function findImg(){
    const k=key(S.name);if(k===foeKey)return;foeKey=k;foeImg="";dados=null;
    if(k)hhBolas.dados(S.name).then(d=>{if(foeKey===k){dados=d;render();}}).catch(()=>{});
    if(k){
      const gm=gmList().find(x=>key(x.name)===k||key(x.slug)===k);
      if(gm?.image?.dataUrl)foeImg=gm.image.dataUrl;
      else{
        const l=await loadList();if(foeKey!==k)return;const hit=l.find(x=>x[1]===k);
        if(hit)foeImg=`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${hit[0]}.png`;
        else{const own=(state.pokemon||[]).find(p=>key(p.name)===k);if(own)try{foeImg=displayPokemonImage(own)||"";}catch(e){}}
      }
    }
    render();
  }

  /* ---------- Estrutura ---------- */
  const menuBtn=document.createElement("button");
  menuBtn.type="button";menuBtn.className="bt-cmd capture";menuBtn.dataset.btMenu="capture";menuBtn.textContent="CAPTURAR";
  box.querySelector(".bt-menu")?.appendChild(menuBtn);
  const panel=document.createElement("div");
  panel.className="bt-panel cp8";panel.dataset.btPanel="capture";panel.hidden=true;
  box.querySelector(".bt-panels")?.appendChild(panel);
  let bolaVista="";
  const RAR_STARS={common:1,uncommon:2,rare:3,veryrare:4,legendary:5};
  const STEPS=[["1","Mire","Segure na cena. A mira firma em cerca de 1 segundo e treme se você demorar."],["2","Preveja","A bola leva meio segundo para chegar: solte onde ele vai estar."],["3","Aproveite","♪ distraído: alvo maior e ele quase para. ! em alerta: alvo menor."]];
  panel.innerHTML=`
    <div class="cp8-stage" id="cpStage"></div>
    <div class="cp8-dock">
      ${hhCatch.seta(-1)}<div class="cp8-balls" id="cpBalls" role="radiogroup" aria-label="Poké Ball"></div>${hhCatch.seta(1)}
      <div class="cp8-mode" role="radiogroup" aria-label="Modo do arremesso">
        <button type="button" data-cp-set="mode" data-v="minigame">Minigame</button>
        <button type="button" data-cp-set="mode" data-v="dice">Dado</button>
      </div>
    </div>
    <div class="cp8-frutas" id="cpFrutas" hidden></div>
    <div class="cp8-ballrule" id="cpBallRule"></div>
    <button type="button" class="cp8-throw" id="cpThrow">Rolar arremesso</button>
    <div class="cp8-warn" id="cpSkill"></div>
    <div class="cp8-after" id="cpAfter" hidden></div>
    <div class="cp8-grid">
      <section class="cp8-card">
        <h4>${ico("sprout")} Pokémon selvagem</h4>
        <label class="cp8-field"><span>Nome</span><input id="cpName" list="cpNames" maxlength="40" placeholder="Pikachu, Formiral…" autocomplete="off"><datalist id="cpNames"></datalist></label>
        <div class="cp8-two">
          <div class="cp8-field"><span>Nível dele</span><span class="cp8-num"><button type="button" data-cp-step="level" data-d="-1" aria-label="Diminuir">−</button><input type="number" id="cpLevel" min="1" max="100" aria-label="Nível dele"><button type="button" data-cp-step="level" data-d="1" aria-label="Aumentar">+</button></span></div>
          <div class="cp8-field"><span id="cpMyName">Seu Pokémon</span><span class="cp8-num"><button type="button" data-cp-step="myLevel" data-d="-1" aria-label="Diminuir">−</button><input type="number" id="cpMyLevel" min="1" max="100" aria-label="Nível do seu Pokémon"><button type="button" data-cp-step="myLevel" data-d="1" aria-label="Aumentar">+</button></span></div>
        </div>
        <div class="cp8-field"><span>Raridade</span><div class="cp8-rar">${RARITY.map(r=>`<button type="button" data-cp-set="rarity" data-v="${r.id}" class="r-${r.id}"><i>${"★".repeat(RAR_STARS[r.id])}</i><b>${r.label}</b><small>${signed(r.mod)}</small></button>`).join("")}</div></div>
      </section>
      <section class="cp8-card">
        <h4>${ico("heart")} Situação dele</h4>
        <div class="cp8-field"><span>Vida <b id="cpHpTxt"></b></span><input type="range" id="cpHp" class="cp8-hp" min="0" max="100" step="1" aria-label="Vida do selvagem em porcentagem">
          <div class="cp8-hpmarks"><button type="button" data-cp-hp="0">0 HP</button><button type="button" data-cp-hp="25">25% <small>+40</small></button><button type="button" data-cp-hp="50">50% <small>+20</small></button><button type="button" data-cp-hp="75">75% <small>+10</small></button><button type="button" data-cp-hp="100">Cheia</button></div></div>
        <div class="cp8-field"><span>Status</span><div class="cp8-status">${STATUS.map(s=>`<button type="button" data-cp-set="status" data-v="${s.id}" class="st-${s.id}">${s.label}${s.mod?` <small>${signed(s.mod)}</small>`:""}</button>`).join("")}</div></div>
      </section>
      <section class="cp8-card">
        <h4>${ico("compass")} Cena e dificuldade</h4>
        <div class="cp8-field"><span>Dificuldade do arremesso</span><div class="cp8-diff">${DIFF.map((d,i)=>`<button type="button" data-cp-set="diff" data-v="${d.id}" class="d${i}" title="${esc(d.hint)}"><i style="--k:${i}"></i><b>${d.label}</b><small>${signed(d.mod)}</small></button>`).join("")}</div><em id="cpDiffHint"></em></div>
        <div class="cp8-field"><span>Lugar</span><div class="cp8-scenes"><button type="button" data-cp-set="scene" data-v="auto" class="auto">Da batalha</button>${window.hhCatch.SCENES.map(([id,n])=>`<button type="button" data-cp-set="scene" data-v="${id}" style="background-image:url(${window.hhCatch.sceneImg(id)})"><b>${n}</b></button>`).join("")}</div></div>
      </section>
      <section class="cp8-card cp8-calc">
        <h4>${ico("eye")} Suas chances</h4>
        <div class="cp8-dials"><div><i id="cpThrowPct"></i><b>Arremesso</b><small id="cpThrowTxt"></small></div><div class="nac"><i id="cpNac"></i><b>Captura (NAC)</b><small id="cpNacTxt"></small></div></div>
        <ul class="cp8-parts" id="cpParts"></ul>
      </section>
    </div>
    <ol class="cp8-log" id="cpLog"></ol>
    <details class="cp8-rules">
      <summary>${ico("archive")} Como funciona a captura</summary>
      <div class="cp8-steps">${STEPS.map(([n,t,d])=>`<div><i>${n}</i><b>${t}</b><p>${d}</p></div>`).join("")}</div>
      <ul>
        <li><b>Do minigame para o dado:</b> a distância entre a bola e o centro do Pokémon vira o d100 do arremesso. Na borda do círculo verde é o seu limite; dentro do dourado é crítico (+10 no NAC).</li>
        <li><b>Arremesso:</b> d100 ≤ Corpo + dificuldade (+20 se ele estiver dormindo ou paralisado). Crítico ≤ ¼ do Corpo. Precisa da perícia Arremesso de Pokébola.</li>
        <li><b>Captura:</b> d100 ≤ NAC. NAC = 30 + Vida + Poké Ball + Nível + Raridade + Status, entre 5 e 95. Master Ball captura direto.</li>
        <li><b>Nível</b> (o dele menos o do seu): +5 dá −15, +10 dá −30, +15 dá −50, −5 dá +10, −10 dá +20.</li>
        <li><b>Desmaiado (0 HP):</b> Comum e Incomum são captura automática; Raro usa NAC 50; Muito Raro e Lendário, NAC 20. A bola soma metade do bônus dela.</li>
        <li><b>Status na cena:</b> Sleep, Freeze e desmaiado ficam parados; Paralysis trava no meio do caminho; com 25% de Vida ou menos ele fica mais lento.</li>
        <li><b>Teclado:</b> setas movem a mira; segure Espaço e solte.</li>
      </ul>
    </details>`;

  const $=id=>panel.querySelector("#"+id);

  /* ---------- Texto da caixa de batalha ---------- */
  let typing=0;
  function say(text){
    const el=box.querySelector("#btText");if(!el)return;
    clearInterval(typing);
    if(reduce()){el.textContent=text;return;}
    let i=0;el.textContent="";
    typing=setInterval(()=>{i++;el.textContent=text.slice(0,i);if(i%3===0)sfx("type");if(i>=text.length)clearInterval(typing);},18);
  }

  /* ---------- Cena ---------- */
  function can(){
    if(!S.ball||(!S.practice&&qty(S.ball)<=0))return "Você está sem Poké Ball";
    if(!hasThrowSkill()&&!S.gmOverride&&!S.practice)return "Falta a perícia Arremesso de Pokébola";
    if(pending==="miss")return "Antes, diga se a Poké Ball foi perdida";
    return true;
  }
  const spend=()=>{if(S.practice||typeof changeBagQuantity!=="function")return;changeBagQuantity(S.ball,-1,{render:false,save:false});try{updateDrawerPocketSummary();renderDrawerBag();renderCombatBag();saveState();}catch(e){}};
  const who=()=>S.name||"O Pokémon selvagem";
  const scene=window.hhCatch.create({
    can,
    onThrow(roll){
      const t=throwData(),bn=ballName(S.ball),hit=roll<=t.target,crit=hit&&roll<=t.crit;
      after("");
      const plan={hit,crit,target:t.target,roll,ball:S.ball,bn,cap:null};
      if(hit){
        const n=nacData(crit),capRoll=n.auto?null:d100();
        plan.cap={auto:n.auto,roll:capRoll,nac:n.value,ok:n.auto||capRoll<=n.value};spend();
        say(crit?`Arremesso crítico! (${roll} ≤ ${t.crit}) +10 no NAC!`:`Acertou! (${roll} ≤ ${t.target})`);
      }else say(`${roll} > ${t.target}. A ${bn} errou ${S.name||"o Pokémon selvagem"}!`);
      render();return plan;
    },
    onEnd(p){
      const c=p.cap;
      if(!p.hit){log("bad",p.ball,`Errou: ${p.roll} > ${p.target}`);if(!S.practice)after("miss");}
      else if(c.ok){
        say(`${who()} foi capturado!${c.roll!=null?` (${c.roll} ≤ ${c.nac})`:""}${p.ball==="heal-ball"?" A Heal Ball curou o Pokémon.":""}${p.ball==="luxury-ball"?" A Luxury Ball melhora a amizade inicial.":""}`);
        log("ok",p.ball,`${who()}: ${c.roll!=null?`${c.roll} ≤ ${c.nac}`:"captura certa"}`);
        lastCaught={pinap:!S.practice&&S.fruta?.k==="pinap"?S.fruta.v:0,name:S.name,level:S.level,ball:p.ball,ballName:p.bn,img:foeImg};after("caught");
      }else{
        say(`${who()} escapou! (${c.roll} > ${c.nac})`);log("bad",p.ball,`Escapou: ${c.roll} > ${c.nac}`);
        S.round=Math.min(99,S.round+1);persist();
      }
      render();
    }
  });
  $("cpStage").appendChild(scene.el);
  const sceneId=()=>S.scene!=="auto"?S.scene:document.querySelector(".combat-screen[data-arena]")?.dataset.arena||"standard";
  function after(kind){
    pending=kind;const el=$("cpAfter");el.hidden=!kind;el.className="cp8-after "+kind;
    if(kind==="miss")el.innerHTML=`<span><b>A Poké Ball foi perdida?</b><small>Quem decide é o Mestre.</small></span><button type="button" data-cp-after="lose">Perdida (−1)</button><button type="button" class="primary" data-cp-after="reset">Recuperada</button>`;
    else if(kind==="caught")el.innerHTML=`<span><b>${esc(who())} foi capturado!</b><small>Ele vai para o PC no nível ${S.level}.</small></span>${S.practice?"":`<button type="button" class="primary" data-cp-after="register">Mandar para o PC</button>`}<button type="button" data-cp-after="new">Nova captura</button>`;
  }

  /* ---------- Render ---------- */
  function render(){
    if(!S.ball||(!scene.busy&&!S.practice&&qty(S.ball)<=0)){const first=availableBalls()[0];S.ball=first?.slug||"";}
    const t=throwData(),n=nacData(false),info=ballInfo(S.ball),rar=RARITY.find(r=>r.id===S.rarity),busy=scene.busy;
    scene.set({scene:sceneId(),img:foeImg,name:S.name,level:S.level,rarity:S.rarity,rarityLabel:rar.label,hp:S.hp,status:S.status,statusLabel:t.st.label,
      ...(S.ball?{ball:S.ball}:{}),hasBall:!!S.ball,target:t.target,crit:t.crit,nac:n.auto?"Certa":n.value+"%",dice:S.mode==="dice"});

    if(document.activeElement!==$("cpName"))$("cpName").value=S.name;
    $("cpLevel").value=S.level;$("cpMyLevel").value=myLevel();
    $("cpMyName").textContent=current?.name?`${current.name} (seu)`:"Seu Pokémon";
    panel.querySelectorAll("[data-cp-set]").forEach(b=>{const on=String(S[b.dataset.cpSet])===b.dataset.v;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);});
    $("cpHp").value=S.hp;$("cpHp").style.setProperty("--h",S.hp+"%");$("cpHp").classList.toggle("low",S.hp<=25);$("cpHp").classList.toggle("mid",S.hp>25&&S.hp<=50);
    $("cpHpTxt").textContent=S.hp<=0?"desmaiado":`${S.hp}% · ${signed(lifeMod(S.hp))} no NAC`;
    $("cpDiffHint").textContent=t.diff.hint[0].toUpperCase()+t.diff.hint.slice(1);

    const skill=hasThrowSkill();
    $("cpSkill").hidden=skill||S.practice;
    $("cpSkill").innerHTML=skill?"":`<span>Seu treinador não tem a perícia <b>Arremesso de Pokébola</b>.</span><label class="cp8-check"><input type="checkbox" id="cpGm"${S.gmOverride?" checked":""}> O Mestre liberou</label>`;

    const balls=availableBalls();
    $("cpBalls").innerHTML=(balls.length?balls.map(b=>{const bi=ballInfo(b.slug);
      return `<button type="button" class="cp8-ball${b.slug===S.ball?" on":""}${bi.auto||bi.bonus>30?" vale":""}" role="radio" aria-checked="${b.slug===S.ball}" data-cp-ball="${esc(b.slug)}" title="${esc(b.name+": "+bi.text)}"><img src="${esc(itemSprite(b.slug))}" alt="" width="44" height="44">${S.practice?"":`<em>${b.qty}</em>`}<b>${esc(b.name)}</b><small>${bi.auto?"Certa":signed(S.hp<=0?hhBolas.metade(bi.bonus):Number(bi.bonus||0))}</small></button>`;}).join(""):`<p>Nenhuma Poké Ball na Bolsa.</p>`)
      +`<button type="button" class="cp8-ball train${S.practice?" on":""}" data-cp-practice aria-pressed="${!!S.practice}" title="Treino: libera todas as Poké Balls e não gasta nenhuma">${ico("dumbbell",36)}<b>Treino</b><small>não gasta</small></button>`;
    hhCatch.bolasVe($("cpBalls"),bolaVista!==S.ball&&!panel.hidden);if(!panel.hidden)bolaVista=S.ball;
    let extra="";
    if(info.alterna)extra=`<label class="cp8-check"><input type="checkbox" id="cpCond"${info.ativa?" checked":""}> A condição vale agora (+${info.max})</label>`;
    if(info.turno)extra=`<span class="cp8-round">Rodada <span class="cp8-num"><button type="button" data-cp-step="round" data-d="-1" aria-label="Diminuir">−</button><input type="number" id="cpRound" min="1" max="99" value="${S.round}" aria-label="Rodada do combate"><button type="button" data-cp-step="round" data-d="1" aria-label="Aumentar">+</button></span></span>`;
    $("cpBallRule").innerHTML=S.ball?`<span><b>${esc(ballName(S.ball))}</b> ${esc(info.text||"")}</span>${extra}`:`<span>Compre no Inventário de Viagem ou ligue o <b>Treino</b> para experimentar.</span>`;

    const FR=S.fruta?[]:window.hhItensUso?.frutas(S.practice)||[];$("cpFrutas").hidden=!S.fruta&&!FR.length;
    $("cpFrutas").innerHTML=S.fruta?`<span>${esc(who())} comeu ${esc(S.fruta.n)}</span>`:`<span>Dar uma fruta</span>${FR.map(f=>`<button type="button" data-cp-fruta="${f.s}" ${busy||scene.done?"disabled":""} title="${esc(hhItensUso.captura(f.s))}"><img src="${esc(itemSprite(f.s))}" alt="" width="28" height="28">${esc(f.n)}${S.practice?"":` <em>×${f.q}</em>`}</button>`).join("")}`;

    const pct=(el,v,txt)=>{el.style.setProperty("--p",v);el.textContent=txt;};
    pct($("cpThrowPct"),t.target,t.target);pct($("cpNac"),n.value,n.auto?"✓":n.value);
    $("cpThrowTxt").textContent=`Corpo ${t.body} ${t.diff.mod?signed(t.diff.mod):""}${t.st.throw?` +${t.st.throw} ${t.st.label}`:""}${t.bola?` ${signed(t.bola)} bola`:""}${t.calma?` ${signed(t.calma)} fruta`:""} · crítico até ${t.crit}`;
    $("cpNacTxt").textContent=n.note||`d100 até ${n.value}`;
    $("cpParts").innerHTML=n.parts.map(([l,v])=>`<li class="${v>0?"pos":v<0?"neg":""}"><span>${esc(l)}</span><b>${signed(v)}</b></li>`).join("")+(n.auto?"":`<li class="hint"><span>Se o arremesso for crítico</span><b>+10</b></li>`);
    $("cpThrow").hidden=S.mode!=="dice";$("cpThrow").disabled=busy||scene.done||can()!==true;
    $("cpLog").hidden=!history.length;
    $("cpLog").innerHTML=history.slice(0,8).map(h=>`<li class="${h.cls}"><img src="${esc(itemSprite(h.ball))}" alt="" width="24" height="24">${esc(h.text)}</li>`).join("");
  }
  function log(cls,ball,text){history.unshift({text,cls,ball});history=history.slice(0,8);}
  async function registerCaught(){
    if(!lastCaught||typeof createBlankPokemon!=="function")return;
    const back=current?.id;
    const drawerWas=!!document.getElementById("app")?.classList.contains("drawer-open");
    const c=lastCaught;lastCaught=null;
    pending="";$("cpAfter").innerHTML="<span>Registrando no PC…</span>";
    try{
      createBlankPokemon();
      const q=String(c.name||"").trim().toLowerCase().replace(/\s+/g,"-");
      let real=false;
      if(q&&typeof searchPokemonFromApi==="function"){
        real=await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(q)}`,{method:"GET"}).then(r=>r.ok).catch(()=>false);
        if(real)await searchPokemonFromApi(q);
      }
      const p=current;
      if(!real){p.name=c.name||"Pokémon capturado";if(c.img&&!p.imageUrl)p.imageUrl=c.img;}
      p.storageGroup="box";window.hhPorydex?.pegou(p);
      p.level=c.level;
      p.notes=[p.notes,`Capturado com ${c.ballName} (nível ${c.level}).`].filter(Boolean).join("\n");
      {const h=hhBolas.feliz(c.ball);if(h)p.happiness=Math.max(Number(p.happiness||0),h);}
      if(typeof syncLevelDependentData==="function")try{syncLevelDependentData(p);}catch(e){}
      const prev=(state.pokemon||[]).find(x=>x.id===back);
      if(prev){state.currentId=prev.id;current=prev;}
      renderAll();saveState();
      if(!drawerWas)try{setDrawerOpen(false);}catch(e){}
      say(`${(c.name||"O Pokémon").toUpperCase()} foi enviado para o PC!${real?"":" Complete a ficha dele no PC."}`);
      const G=[];for(let i=0;i<(c.pinap||0);i++){const l=window.hhLoot?.roll({source:"wild",types:dados?.types||[],ok:k=>BAG_CONSUMABLE_BY_SLUG.has(k)||POKEAPI_ITEM_BY_SLUG.has(k)});if(l&&hhItemsUI.addOfficial(l.slug,l.n))G.push(`${POKEAPI_ITEM_BY_SLUG.get(l.slug)?.name||l.slug} ×${l.n}`);}
      if(typeof showToast==="function")showToast(`${c.name||"Pokémon"} foi para o PC${G.length?`. A Pinap Berry rendeu ${G.join(", ")}`:""}`);
    }catch(e){say("Não consegui registrar automaticamente. Crie o Pokémon pelo PC.");}
    after("");S.name="";S.fruta=null;S.hp=100;S.status="none";S.round=1;foeImg="";persist();scene.reset();render();
  }

  /* ---------- Eventos ---------- */
  const set=(k,v)=>{S[k]=v;if(scene.done&&["name","level","rarity"].includes(k)){scene.reset();after("");}persist();render();};
  panel.addEventListener("click",e=>{
    const t=e.target,b=t.closest("button");if(!b||(scene.busy&&!b.closest(".cx")))return;
    const d=b.dataset;
    if(d.cpSet){set(d.cpSet,d.v);sfx("select");}
    else if(d.cpHp!=null){set("hp",Number(d.cpHp));sfx("select");}
    else if(d.cpStep){const k=d.cpStep,base=k==="myLevel"?myLevel():S[k];set(k,clamp(base+Number(d.d),1,k==="round"?99:100));sfx("select");}
    else if(d.cpBall){S.ball=d.cpBall;S.condM=null;persist();render();sfx("select");}
    else if(d.cpFruta){const f=hhItensUso.frutas(S.practice).find(x=>x.s===d.cpFruta);if(!f||S.fruta||scene.done||!S.practice&&!hhItensUso.gasta(f.s,1,"na captura"))return;S.fruta=f;S.frutaTreino=!!S.practice;persist();render();sfx("heal");say(`${who()} comeu a ${f.n}.`);try{saveState();}catch(e){}}
    else if(d.cpPractice!=null){S.practice=!S.practice;if(S.frutaTreino){S.fruta=null;S.frutaTreino=false;}S.ball="";if(pending==="miss")after("");persist();render();sfx("select");}
    else if(d.cpAfter){
      const a=d.cpAfter;sfx("select");
      if(a==="register"){registerCaught();return;}
      if(a==="lose")spend();
      if(a==="new"){S.round=1;S.fruta=null;S.hp=100;S.status="none";S.name="";lastCaught=null;persist();findImg();}
      after("");scene.reset();render();
    }
    else if(b.id==="cpThrow")scene.throwDice();
  });
  panel.addEventListener("change",e=>{
    const t=e.target;
    if(t.id==="cpLevel")set("level",clamp(Math.trunc(Number(t.value)||1),1,100));
    if(t.id==="cpMyLevel")set("myLevel",clamp(Math.trunc(Number(t.value)||1),1,100));
    if(t.id==="cpRound")set("round",clamp(Math.trunc(Number(t.value)||1),1,99));
    if(t.id==="cpCond")set("condM",t.checked);
    if(t.id==="cpGm")set("gmOverride",t.checked);
  });
  panel.addEventListener("input",e=>{
    if(e.target.id==="cpName"){if(scene.busy)return;set("name",e.target.value.slice(0,40));clearTimeout(lookTimer);lookTimer=setTimeout(findImg,350);}
    if(e.target.id==="cpHp"&&!scene.busy){S.hp=Number(e.target.value);persist();render();}
  });
  panel.addEventListener("focusin",e=>{if(e.target.id==="cpName")loadList();});
  // Seu Pokémon segue a ficha; se trocar de Pokémon, volta a ler o nível dela.
  let lastCurrent=current?.id;
  menuBtn.addEventListener("click",()=>setTimeout(()=>{findImg();render();say(S.name?`${S.name} está à espera. Escolha a Poké Ball!`:"Um Pokémon selvagem! Escolha a Poké Ball e mire.");},30));

  ["renderCombatPage","renderAll"].forEach(fn=>{
    const orig=window[fn];if(typeof orig!=="function")return;
    window[fn]=function(){const r=orig.apply(this,arguments);if(current?.id!==lastCurrent){lastCurrent=current?.id;S.myLevel=null;persist();}if(!panel.hidden&&!scene.busy)render();return r;};
  });
  /* "Usar" uma Poké Ball na Bolsa abre esta tela com ela na mão */
  window.openCaptureModal=function(slug){
    if(slug&&!scene.busy){S.ball=slug;S.condM=null;if(qty(slug)<=0)S.practice=true;persist();}
    document.querySelectorAll(".modal-backdrop.open").forEach(m=>m.classList.remove("open"));
    try{setDrawerOpen(false);}catch(e){}
    try{window.hhItemsUI?.close?.();}catch(e){}
    document.querySelector('.tab[data-page="page2"]')?.click();
    menuBtn.click();setTimeout(()=>panel.scrollIntoView({block:"start",behavior:reduce()?"auto":"smooth"}),120);
  };
  if(box.querySelector(".bt-cmd.active")==null&&store.get("hh_bt_menu","")==="capture")menuBtn.click();
  render();if(!panel.hidden)findImg();
  window.hhCapture={rules:{lifeMod,levelMod,RARITY,STATUS,DIFF},nacData,throwData,state:S,render,scene};
})();
