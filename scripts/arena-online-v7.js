/* ============================================================
   V7 — Arena Online
   Lobby em tempo real para desafiar amigos e assistir batalhas,
   numa tela própria (botão ⚔ Arena no topo), sem ocupar a ficha.

   Rede: Supabase Realtime (presença + mensagens), canal por sala.
   Nada é gravado no banco e a batalha não altera a ficha: cada
   jogador leva uma cópia do time (até 6, na ordem da ficha) e
   começa com HP cheio. Quem desafia é o anfitrião: ele resolve os
   turnos com scripts/arena-engine-v7.js e manda o resultado a todos.
   ============================================================ */
(function(){
  "use strict";
  /* Botão Aventura no topo, criado antes de tudo: mesmo que algo abaixo falhe,
     a barra superior continua no lugar (as outras peças se posicionam atrás dele). */
  (function mountArenaBtn(){
    const brand=document.querySelector(".topbar .brand");
    if(!brand||document.getElementById("hhArenaBtn"))return;
    brand.insertAdjacentHTML("afterend",`<button type="button" id="hhArenaBtn" class="ar7-open-btn" aria-label="Aventura: Exploração e Arena" title="Aventura: Exploração, Arena e desafios">
      <span class="ar7-open-ico" aria-hidden="true">${window.hhArenaPix?window.hhArenaPix.svg("compass",20):"🧭"}</span><span class="ar7-open-txt">Aventura</span><i class="ar7-open-dot" hidden></i></button>`);
    const btn=document.getElementById("hhArenaBtn");
    btn.addEventListener("click",()=>{if(window.hhArena?.open)window.hhArena.open();else{try{showToast("A Aventura não carregou. Recarregando a página…");}catch(e){}setTimeout(()=>location.reload(),900);}});
    // No computador o botão fica junto das ferramentas; no celular, ao lado do ⋮.
    const mq=matchMedia("(min-width:901px)"),tools=document.getElementById("mobileToolsPanel");
    const place=()=>{if(mq.matches&&tools)tools.prepend(btn);else brand.after(btn);};
    place();mq.addEventListener?.("change",place);
  })();
  if(typeof state==="undefined"||!window.hhArenaEngine)return;

  const SB_URL="https://eoteckuikfmhfmkbbndc.supabase.co";
  const SB_KEY="sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8";
  const SB_JS="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
  const ls={get(k,d=""){try{return localStorage.getItem(k)??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const buzz=ms=>{try{navigator.vibrate?.(ms);}catch(e){}};
  const uidShort=()=>Math.random().toString(36).slice(2,10);
  const normRoom=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9-]/g,"").slice(0,24)||"geral";
  const typeColor=t=>{try{return moveTypePalette(t).main;}catch(e){return "#8a90a0";}};
  const typeDark=t=>{try{return moveTypePalette(t).dark;}catch(e){return "#4a5060";}};

  const me={id:(()=>{let v="";try{v=sessionStorage.getItem("hh_arena_id")||"";}catch(e){}if(!v){v="t"+uidShort();try{sessionStorage.setItem("hh_arena_id",v);}catch(e){}}return v;})(),
    /* O nome na arena é sempre o do personagem do Trainer Card */
    get name(){if(window.hhSim)return "Seu lado";let n="";try{n=String(ensureTrainerData().name||"").trim();}catch(e){}return (n||"Treinador").slice(0,24);}};
  const engine=window.hhArenaEngine.create({
    statDice:v=>statDice(v),powerToDice:p=>powerToDice(p),
    typeMultiplier:(t,defs)=>defensiveMultiplier(t,defs),normalizeType:t=>normalizeTypeName(t)
  });

  let sb=null,lobby=null,battleCh=null,room=normRoom(new URLSearchParams(location.search).get("arena")||ls.get("hh_arena_room","geral"));
  /* Cenários: os mesmos da Batalha da ficha (assets/arenas) */
  const SCENES=(()=>{try{return Object.entries(COMBAT_ARENAS).map(([v,o])=>({v,label:o.label}));}catch(e){return [{v:"standard",label:"Padrão"}];}})();
  const sceneOk=v=>SCENES.some(x=>x.v===v);
  let scene=(()=>{const v=ls.get("hh_arena_scene");if(v==="random"||sceneOk(v))return v;const c=typeof current!=="undefined"?current?.combatArena:"";return sceneOk(c)?c:"standard";})();
  const pickScene=v=>v==="random"||!sceneOk(v)?SCENES[Math.floor(Math.random()*SCENES.length)].v:v;
  const sceneLabel=v=>SCENES.find(x=>x.v===v)?.label||"Padrão";
  /* Dano: "classic" (regra da ficha) ou "matrix" (🧪 Dano experimental / QD) */
  // V7: o dano por Qualidade (QD) é o dano do sistema — vale em todas as batalhas
  let dmgMode="matrix";
  const DMG_LABEL={classic:"Dano antigo (d6)",matrix:"Dano por Qualidade (QD)"};
  /* Prévia do dano no botão do golpe: quantos dados e qual dado (QD),
     pela Qualidade do ATK/SP.ATK atual contra a DEF/SP.DEF do alvo. */
  const QD_STEPS=["d4","d6","d8","d10","d12","d12+d4","d12+d6","d20"];
  const qualityOf=v=>v<=49?0:v<=75?1:v<=100?2:v<=125?3:v<=150?4:v<=175?5:v<=200?6:v<=225?7:8;
  const pdiceOf=p=>p<=0?0:Math.max(1,Math.ceil(p/20));
  const stageMul=n=>n>=0?(2+n)/2:2/(2-n);
  function qdPreview(v,mine,move,power,target,gim={}){
    try{
      const foe=target&&v.sides[target]?target:(baseOf(mine)==="p1"?"p2":"p1");
      let A=B.teams[baseOf(mine)][v.sides[mine].active];const D=B.teams[baseOf(foe)][v.sides[foe].active];
      if(!A||!D||!power)return null;
      // Mega marcada para este turno: a conta já usa os tipos, os atributos e a Ability dela
      if(gim.mega)A={...A,types:gim.mega.types?.length?gim.mega.types:A.types,stats:{...A.stats,...gim.mega.stats},ability:gim.mega.ability||A.ability,abil:gim.mega.ability?window.hhArenaRules?.parseAbility?.(gim.mega.ability,gim.mega.abilityText||""):A.abil};
      const solta=/^knock[ -]off$/i.test(move.name||"")&&!gim.z&&!v.sides[foe].itemGone&&!!window.hhArenaRules?.tiravel(D.item);if(solta)power*=2;
      const pf=gim.z?0:window.hhArenaRules?.forcaPct?.(A.abil,move,normalizeTypeName(move.type))||0;if(pf)power=Math.round(power*(1+pf/100));
      const phys=String(move.category||"").toLowerCase()==="physical";
      const ak=phys?"atk":"spa",dk=phys?"def":"spd";
      const atk=Math.floor(Number(A.stats?.[ak]||0)*stageMul(v.sides[mine].stg?.[ak]||0));
      const def=Math.floor(Number(D.stats?.[dk]||0)*stageMul(v.sides[foe].stg?.[dk]||0));
      const hs=window.hhArenaRules?.highStat||(()=>0);
      const oq=qualityOf(atk),dq=qualityOf(def),gap=oq-dq;
      const dk0=v.domain?.kind||"",dn=baseOf(v.domain?.side)===baseOf(mine),DT=(D.types||[]).map(normalizeTypeName).filter(Boolean),dt=window.hhArenaRules?.domainTypes?.(dk0,normalizeTypeName(move.type),DT,dn)||DT;
      const t2=gim.z?"":window.hhArenaRules?.tipo2?.(move,A.abil?.name||A.ability)||"",cru=(DT.length&&!dt.length?1:defensiveMultiplier(normalizeTypeName(move.type),dt))*(t2&&DT.length?defensiveMultiplier(t2,DT):1),inteira=cru>0&&cru<1&&!!window.hhArenaRules?.semResist?.(A.abil,{...move,type:normalizeTypeName(move.type)}),lente=inteira||!!A.abil?.tinted&&cru>0&&cru<1,mult=inteira?1:lente?Math.min(1,cru*2):cru;
      if(mult===0)return {label:"imune",title:"O alvo é imune a esse tipo"};
      if(D.abil?.wonder&&!A.abil?.breakImmune&&mult<=1&&!/^struggle$/i.test(move.name||""))return {label:"imune",title:`${D.abil.name}: só golpe super efetivo causa dano`};
      // vários acertos: 2–5 vira 3 fixos (5 no crítico natural), Power somado
      let hits=1;try{const H=window.hhArenaRules?.parseMove?.(move)?.hits;if(H&&!gim.z)hits=H.min===H.max?H.max:(H.min===2&&H.max===5)?3:H.max===10?5:Math.round((H.min+H.max)/2);if(H?.perHit&&!gim.z)power=Math.round(H.perHit.slice(0,hits).reduce((x,y)=>x+y,0)/hits);}catch(e){}
      let qi=gap<0?0:Math.min(7,gap+1),n=gim.z?engine.zDice(power):pdiceOf(power);
      {const st=mult>=4?2:mult>=2?1:mult<=.25?-2:mult<1?-1:0;let q=qi+st,o=0;if(q>7){o=q-7;q=7;}else if(q<0){o=q;q=0;}qi=q;n=Math.max(1,n+st+o);}
      const qd=QD_STEPS[qi];
      // STAB = +1 dado da QD; Tera Type (já ativa ou marcada para este turno) = +2
      const mt=normalizeTypeName(move.type),tt=A.tera||gim.tera||"";
      const own=[...(A.types||[]),...(A.origTypes||[])].map(normalizeTypeName);
      const stab=dk0==="normal"&&mt!=="Normal"?0:tt===mt?2:own.includes(mt)?1:0;n+=stab;
      const st2=t2&&dk0!=="normal"?tt===t2?2:own.includes(t2)?1:0:0;n+=st2;
      const ag=(v.sides[mine].aegis||0)+(v.sides[mine].heroi?1:0);n+=ag;
      // Forge Belly / Kiln Shell: o dado a mais também aparece no botão
      if(A.abil?.shell&&!phys){const x=A.abil.dmgBoost.find(q=>q.cond.types.includes(mt)),h=v.sides[mine].team[v.sides[mine].active];if(x&&!(x.cond.overHalf&&h.hp*2<=h.maxHp))n+=x.dice;}
      const label=qd.split("+").map(x=>`${n}${x}`).join("+")+(hits>1?` ×${hits}`:"");
      return {label,qd,mult,title:`QD ${qd}: Q${oq} do seu ${phys?"ATK":"SP.ATK"} contra Q${dq} da ${phys?"DEF":"SP.DEF"} do alvo · ${n} dado${n>1?"s":""} de Poder${solta?" (alvo com item: Power ×2)":""}${pf?` (${A.abil.name}: +${pf}% de Power)`:""}${ag?` · ${A.abil.name} +${ag} dados`:""}${mult>=4?" (×4: +2 dados e +2 degraus)":mult>1?" (×2: +1 dado e +1 degrau)":mult<=.25?" (×¼: −2 dados e −2 degraus)":mult<1?" (×½: −1 dado e −1 degrau)":""}${lente?` · ${A.abil.name}: ignora ${inteira?"a resistência do alvo":"uma resistência"}`:""}${stab+st2?` · STAB +${stab+st2} dado${stab+st2>1?"s":""}`:""}${hs(atk)?` · atributo alto +${hs(atk)} fixo`:""}${hs(def)?` · defesa alta do alvo −${hs(def)} fixo`:""}${hits>1?` · ${hits} acertos, cada um rola o próprio dano (2–5 = 3 fixos, 5 no Crítico Natural)`:""}`};
    }catch(e){return null;}
  }
  let people={},chat=[],outgoing=null,incoming=null,myTeamCache=null;
  /* Formato escolhido ao entrar: "single" (1 em campo) ou "double" (2 em campo de cada lado) */
  let FMT=(()=>{try{return localStorage.getItem("hh_arena_fmt")==="double"?"double":"single";}catch(e){return "single";}})();
  const dblOn=()=>FMT==="double";
  /* posições em campo: na dupla cada treinador tem "pX" e "pXb" */
  const baseOf=s=>String(s||"").slice(0,2);
  const isDbl=()=>!!B?.view?.dbl;
  const posList=side=>isDbl()?B.view.horda&&side==="p2"?["p2","p2b","p2c","p2d"]:[side,side+"b"]:[side];
  const upPos=p=>{const s=B?.view?.sides?.[p];if(!s||s.empty)return false;const st=s.team?.[s.active];return !!st&&!st.fainted;};
  const posCls=s=>{const base=baseOf(s)===mySide()?"me":"foe";return isDbl()?`${base}.s${"bcd".indexOf(String(s)[2]||"-")+1}`:base;};
  // batalha atual: {id,role:'p1'|'p2'|'spec',host:bool,state,teams,format,opp,names,playing}
  let B=null;
  /* Desafio Sem Fim / Abismo: corrida atual (time, HP que sobra, andar) */
  let RUN=null,RANK={list:null,loading:false,error:"",mode:"endless"};
  const REG=id=>window.hhArenaSurvival?.REGIONS?.[id]||null;
  const regionBest=id=>Number(state.arenaRegionBest?.[id]||0);
  /* Tentativas: as suas ficam na ficha; as de todos vêm do banco */
  const myAttempts=mode=>Number(state.arenaAttempts?.[mode]||0);
  const triesTxt=n=>`${n} tentativa${n===1?"":"s"}`;
  const SURV=()=>window.hhArenaSurvival;
  const aiRules={typeMultiplier:(t,d)=>defensiveMultiplier(t,d),normalizeType:t=>normalizeTypeName(t)};
  function playerKey(){
    let k=state.arenaPlayerKey||ls.get("hh_arena_pkey");
    if(!k){k="k"+Math.random().toString(36).slice(2)+Date.now().toString(36);}
    if(state.arenaPlayerKey!==k){state.arenaPlayerKey=k;try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}}
    ls.set("hh_arena_pkey",k);return k;
  }

  /* ---------- Carregamento do Supabase ---------- */
  function loadSb(){
    if(window.supabase?.createClient)return Promise.resolve();
    return new Promise((ok,ko)=>{const s=document.createElement("script");s.src=SB_JS;s.onload=ok;s.onerror=()=>ko(new Error("sem conexão"));document.head.appendChild(s);});
  }

  /* ---------- Cópia do time ---------- */
  /* A mensagem que leva o time precisa ser leve, então foto enviada por arquivo vira
     miniatura. No campo aparece a arte grande: a deste aparelho sai do arquivo original
     e a do rival chega depois, uma foto por mensagem ("art"). */
  const HI=new Map(),ART=new Map(),lowOf=new Map(); // miniatura → arte grande / origem / cópia pronta
  const artKey=low=>low.length+":"+low.slice(-60);
  const hiImg=low=>{const u=String(low||"");if(ehVaga(u)){const k=chaveDe(u);return HI.get(k)||LOW.get(k)||u;}return u.startsWith("data:")?HI.get(artKey(u))||u:u;};
  async function loadImg(src){const img=new Image();img.decoding="async";await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=src;});return img;}
  function scaled(img,max){
    const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*s));c.height=Math.max(1,Math.round(img.naturalHeight*s));
    const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(img,0,0,c.width,c.height);return c;
  }
  async function compactImage(src,max=160){
    if(!src)return "";
    try{
      const abs=new URL(src,location.href).href;
      if(!abs.startsWith("data:"))return abs;
      const id=max+"|"+artKey(abs);if(lowOf.has(id))return lowOf.get(id);
      const img=await loadImg(abs),low=scaled(img,max).toDataURL("image/webp",.82);
      if(max>=160){
        const k=artKey(low),big=Math.max(img.naturalWidth,img.naturalHeight);
        // GIF e foto pequena ficam como vieram; as grandes, em até 1024 px (no campo chega a uns 450 px, o dobro em tela boa)
        const blob=big<=1024||/^data:image\/gif/i.test(abs)?await (await fetch(abs)).blob():await new Promise(ok=>scaled(img,1024).toBlob(ok,"image/webp",.92));
        if(blob){HI.set(k,URL.createObjectURL(blob));if(big>max)ART.set(k,abs);}
      }
      lowOf.set(id,low);return low;
    }catch(e){return "";}
  }
  /* Nenhuma arte própria viaja junto com o time: a mensagem passava do limite do servidor (uns 250 KB)
     e sumia inteira. No lugar vai uma Pokébola com a chave da arte no fim do endereço; a foto chega
     sozinha ("art": miniatura primeiro, depois a grande) e quem não recebeu pede de novo ("art-req"). */
  const LOW=new Map(),VAZIA="assets/ui/espera-arte.png#art=",ehVaga=u=>typeof u==="string"&&u.startsWith(VAZIA),chaveDe=u=>decodeURIComponent(u.slice(VAZIA.length));
  const empacota=o=>JSON.parse(JSON.stringify(o,(q,v)=>{if(typeof v!=="string"||!v.startsWith("data:image/"))return v;const k=artKey(v);LOW.set(k,v);return VAZIA+encodeURIComponent(k);}));
  /* troca no lugar as vagas que já têm arte; devolve as que ainda faltam */
  function desempacota(o,falta=new Set()){
    if(o&&typeof o==="object")for(const q of Object.keys(o)){const v=o[q];if(ehVaga(v)){const k=chaveDe(v),d=LOW.get(k);if(d)o[q]=d;else falta.add(k);}else if(v&&typeof v==="object")desempacota(v,falta);}
    return falta;
  }
  let pedeT=0;
  function pedeArte(n=0){clearTimeout(pedeT);const ch=battleCh,bt=B;pedeT=setTimeout(()=>{
    if(!bt||B!==bt||battleCh!==ch)return;const f=[...desempacota(bt.teams||{})];if(!f.length)return;send(ch,"art-req",{ks:f.slice(0,40)});if(n<14)pedeArte(n+1);
  },n?3500:4500);}
  const minhasArtes=()=>[...new Set((JSON.stringify(B?.teams?.[mySide()]||[]).match(/data:image\/[^"]+/g)||[]).map(u=>{const k=artKey(u);LOW.set(k,u);return k;}))];
  /* manda as minhas artes para o rival e para quem assiste (cabe no limite da mensagem) */
  let artTimer=0;
  function shareArt(so){clearTimeout(artTimer);artTimer=setTimeout(async()=>{
    const ch=battleCh,bt=B;if(!ch||!bt?.teams||bt.role==="spec")return;
    const keys=minhasArtes().filter(k=>!Array.isArray(so)||so.includes(k)),vivo=()=>battleCh===ch&&B===bt,espera=n=>new Promise(ok=>setTimeout(ok,n));
    for(const k of keys){if(!vivo())return;const d=LOW.get(k);if(d&&d.length<200000)send(ch,"art",{k,d,lo:1});await espera(120);}
    for(const k of keys){
      if(!vivo())return;if(!ART.has(k))continue;
      try{const img=await loadImg(ART.get(k));let d="";
        for(const m of [640,480,360,240]){d=scaled(img,m).toDataURL("image/webp",.86);if(d.length<150000)break;d="";}
        if(d)send(ch,"art",{k,d});}catch(e){}
      await espera(250);
    }
  },Array.isArray(so)?120:500);}
  function gotArt(p){
    const k=String(p?.k||""),d=String(p?.d||""),lo=!!p?.lo;
    if(!B||!k||k.length>90||(lo?LOW:HI).has(k)||HI.size+LOW.size>400||d.length>200000||!/^data:image\/(webp|png|jpeg|gif);base64,[\w+/=]+$/.test(d))return;
    if(lo&&artKey(d)!==k)return;(lo?LOW:HI).set(k,d);if(lo&&B.teams)desempacota(B.teams);
    const v=VAZIA+encodeURIComponent(k);root?.querySelectorAll("img").forEach(el=>{const u=el.getAttribute("src")||"";if(u===v||!lo&&u.startsWith("data:")&&artKey(u)===k)el.src=HI.get(k)||d;});
  }
  /* Time da arena: o jogador escolhe quais Pokémon levam (até 6) e a ordem;
     sem escolha, vai a Equipe da ficha. */
  const fichaTeam=()=>state.pokemon.filter(p=>(p.storageGroup||"team")==="team").slice(0,6);
  /* A escolha fica na memória, na própria ficha (vai junto no salvamento)
     e, se couber, no navegador. Antes ficava só no navegador: quando o
     armazenamento estava cheio (fichas com muitas artes), o clique não fazia nada. */
  let pickMem=null;
  /* A Equipe da ficha manda: uma escolha própria da Arena só vale enquanto a
     Equipe da ficha continuar a mesma de quando ela foi feita. Se alguém sai
     ou entra pela ficha/PC, a Arena volta a seguir a Equipe. */
  const teamSig=()=>fichaTeam().map(p=>String(p.id)).sort().join("|");
  function pickIds(){
    let ids=pickMem;
    if(!ids&&Array.isArray(state.arenaPick))ids=state.arenaPick;
    if(!ids){try{ids=JSON.parse(ls.get("hh_arena_pick","[]"))||[];}catch(e){ids=[];}}
    if(ids.length&&(state.arenaPickBase||"")!==teamSig()){pickMem=[];state.arenaPick=[];state.arenaPickBase="";try{ls.set("hh_arena_pick","[]");}catch(e){}return [];}
    const known=new Set(state.pokemon.map(p=>String(p.id)));
    return ids.map(String).filter(id=>known.has(id)).slice(0,6);
  }
  function savePick(ids){
    // escolher exatamente a Equipe da ficha não é uma escolha própria
    if(ids.length&&ids.slice().sort().join("|")===teamSig())ids=[];
    pickMem=ids.slice(0,6);
    state.arenaPick=pickMem.slice();
    state.arenaPickBase=pickMem.length?teamSig():"";
    try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}
    ls.set("hh_arena_pick",JSON.stringify(pickMem));
  }
  /* Quem vai é a escolha da arena; a ORDEM é sempre a da ficha (a mesma do
     Trainer Card, da faixa da equipe e do PC). Mudar a ordem aqui muda lá. */
  function teamSource(){
    const ids=pickIds();
    if(!ids.length)return fichaTeam();
    const set=new Set(ids);
    return state.pokemon.filter(p=>set.has(String(p.id))).slice(0,6);
  }
  function applyOrder(ids){
    const set=new Set(ids),by=new Map(state.pokemon.map(p=>[String(p.id),p]));
    const slots=[];state.pokemon.forEach((p,i)=>{if(set.has(String(p.id)))slots.push(i);});
    const next=state.pokemon.slice();
    ids.map(id=>by.get(id)).filter(Boolean).forEach((p,k)=>{if(slots[k]!=null)next[slots[k]]=p;});
    state.pokemon=next;
  }
  function editPick(fn){
    let ids=teamSource().map(p=>String(p.id));
    const before=ids.join("|");
    ids=fn(ids.slice())||ids;
    const sameSet=ids.length===before.split("|").filter(Boolean).length&&ids.every(id=>before.split("|").includes(id));
    if(sameSet&&ids.join("|")!==before){applyOrder(ids);ignoreRender=true;try{if(typeof renderAll==="function")renderAll();}catch(e){}ignoreRender=false;}
    savePick(ids);track();render();
  }
  function localImg(p){try{return displayPokemonImage(p)||"";}catch(e){return "";}}
  function teamPreview(){
    return teamSource().map(p=>{
      let img=displayPokemonImage(p)||"";
      try{img=new URL(img,location.href).href;}catch(e){}
      return {n:p.name,lv:Number(p.level||1),t:[p.type1,p.type2].filter(Boolean),img:img.startsWith("data:")?(thumbs.get(img.length+":"+img.slice(-40))||""):img};
    });
  }
  /* Miniaturas pequenas (56px) das artes enviadas na ficha, para a lista da sala */
  const thumbs=new Map();let thumbBusy=false;
  async function ensureThumbs(){
    if(thumbBusy)return;thumbBusy=true;let changed=false;
    for(const p of teamSource()){
      const img=displayPokemonImage(p)||"";if(!img.startsWith("data:"))continue;
      const k=img.length+":"+img.slice(-40);if(thumbs.has(k))continue;
      thumbs.set(k,await compactImage(img,56));changed=true;
    }
    thumbBusy=false;if(changed){track();render();}
  }
  /* ---------- Gimmicks do Pokémon da ficha ----------
     Mega: formas personalizadas/da Pokédex GM e Megas oficiais da PokéAPI
     (atributos = base da Mega + pontos investidos). Tera: Tera Type da ficha
     (ou o 1º tipo). Z: só com o Cristal Z preparado na ficha. */
  const megaCache=new Map();
  const g_=(name,...a)=>{try{return typeof window[name]==="function"?window[name](...a):undefined;}catch(e){return undefined;}};
  async function officialMegas(p){
    const sp=p.apiData?.speciesName||"";
    if(!sp||p.apiData?.source!=="PokeAPI")return [];
    /* forma regional não vira a Mega da forma comum (Slowbro Galar, Raichu Alola…) */
    if(/^(Alola|Galar|Hisui|Paldea)$/.test(window.hhFormas?.por.get(p.apiData?.pokemonName)?.rg||""))return [];
    const k=String(sp).toLowerCase();
    if(megaCache.has(k))return megaCache.get(k);
    const job=(async()=>{
      try{
        const r=await fetch(`https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(k)}/`);if(!r.ok)return [];
        const sd=await r.json();
        megaCache.get(k).ok=true;
        const vars=(sd.varieties||[]).filter(v=>!v.is_default&&/-mega(-[xyz])?$/.test(v.pokemon?.name||""));
        const out=[];
        for(const v of vars){
          try{
            const d=await (await fetch(v.pokemon.url)).json();
            const base={};(d.stats||[]).forEach(x=>{const m={hp:"hp",attack:"atk",defense:"def","special-attack":"spa","special-defense":"spd",speed:"spe"}[x.stat.name];if(m)base[m]=x.base_stat;});
            const ab=(d.abilities||[]).sort((a,b)=>Number(a.slot||0)-Number(b.slot||0)).find(x=>!x.is_hidden)||d.abilities?.[0];
            const abApi=ab?.ability?.name||"";
            out.push({name:g_("formatMegaDisplayName",d.name,sp)||d.name,types:(d.types||[]).map(x=>normalizeTypeName(x.type?.name||"")).filter(Boolean),base,
              ability:g_("officialAbilityEnglishName",abApi)||abApi,abilityText:String(await (g_("fetchAbilityDescription",abApi)||"")||"").slice(0,900),
              img:d.sprites?.other?.["official-artwork"]?.front_default||d.sprites?.front_default||""});
          }catch(e){}
        }
        return out;
      }catch(e){return [];}
    })();
    megaCache.set(k,job);
    job.then(()=>{if(!job.ok)megaCache.delete(k);}); // sem internet na hora: tenta de novo na próxima luta
    return job;
  }
  /* cristal Z do encaixe (ou segurado): tipo, golpe exclusivo e nome do Z-Move */
  function zOf(p,z){const c=window.hhZ?.sync(p);if(window.hhZ)return {zType:c?.type||"",zOnly:c?.move||"",zTitle:c?.z||""};return {zType:z.prepared?normalizeTypeName(z.type)||"":""};}
  async function gimmicksOf(p,cur){
    const g=p.gimmicks||{},mg=g.mega||{},tera=g.tera||{},z=g.zMove||{};
    const baseStats=cur.baseStats||{},stats=cur.stats||{};
    const invested=k=>Math.max(0,Number(stats[k]||0)-Number(baseStats[k]||0));
    const withPoints=b=>Object.fromEntries(["hp","atk","def","spa","spd","spe"].map(k=>[k,Number(b?.[k]||0)+invested(k)]));
    const forms=[];
    const stoneOk=!window.hhMegaStone||window.hhMegaStone.holds(p);
    // todas as Megas do Pokémon ficam à escolha: a que já está ligada na ficha, as da mesa e as oficiais
    if(cur.megaNow)forms.push(cur.megaNow);
    if(stoneOk){
      for(const f of (mg.customForms||[]).slice(0,3)){
        if(!f?.name||!f.baseStats||forms.some(x=>x.name===f.name))continue;
        const st=withPoints(f.baseStats);
        forms.push({name:f.name,types:[normalizeTypeName(f.type1),normalizeTypeName(f.type2)].filter(Boolean),stats:st,maxHp:Math.max(1,st.hp),ability:f.abilityName||"",abilityText:String(f.abilityText||"").slice(0,900),img:await compactImage(f.imageUrl||"")});
      }
      for(const f of (await officialMegas(p)).slice(0,3)){
        const st=withPoints(f.base),gemea=forms.find(x=>x.name===f.name);
        // mesmo nome: se for a mesma forma não repete; se for uma versão da mesa, a oficial entra com o próprio rótulo
        if(gemea&&gemea.ability===f.ability&&["hp","atk","def","spa","spd","spe"].every(k=>Number(gemea.stats[k]||0)===st[k]))continue;
        forms.push({name:f.name,...(gemea?{rotulo:f.name+" (oficial)"}:{}),types:f.types,stats:st,maxHp:Math.max(1,st.hp),ability:f.ability,abilityText:f.abilityText,img:f.img});
      }
    }
    return {megaForms:forms,teraType:normalizeTypeName(tera.type)||normalizeTypeName(tera.fixed)||normalizeTypeName(tera.choice)||normalizeTypeName(cur.type1)||"",crest:tera.crest||null,...zOf(p,z)};
  }
  /* texto da Ability pelo nome, para oponentes que chegam só com ele */
  function abilText(n){try{const k=String(n||"").toLowerCase();return String(CUSTOM_ABILITY_BANK.find(a=>a.name.toLowerCase()===k)?.description||"").slice(0,900);}catch(e){return "";}}
  /* Item segurado da ficha → nome, texto (sistema de QD) e automação */
  function heldItemOf(p){
    const name=String(p.heldItem||"").trim();if(!name)return null;
    try{const c=window.hhItemsUI?.recordOf?.(p,name);if(c&&(c.custom||c.fx))return {name,apiName:c.apiName||"",description:String(c.description||"").slice(0,600),automation:c.automation||null,...(c.fx?{fx:c.fx}:{})};}catch(e){}
    let rec=null;
    try{const key=normalizeItemSearch(name);rec=(p.itemMemory||[]).find(r=>normalizeItemSearch(r.name)===key||normalizeItemSearch(r.apiName)===key)||null;}catch(e){}
    let off=null;try{off=officialItemByQuery(name);}catch(e){}
    const full=off?.apiName&&typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG.get(off.apiName):null;
    return {name:rec?.name||full?.name||name,apiName:rec?.apiName||full?.apiName||"",description:String(full?.description||rec?.description||"").slice(0,600),automation:full?.automation||rec?.automation||null,...(full?.fx?{fx:full.fx}:{})};
  }
  // forma por gatilho (Pokédex GM): a Arena troca sozinha quando o gatilho acontece
  async function trigFormOf(p0){
    const f=(p0.triggerForms||[])[0];if(!f||f.delta)return null;
    let img="";try{img=await compactImage(f.image||"");}catch(e){img=f.image||"";}
    const T=f.trigger||{};
    return {name:f.name,img,types:(f.types||[]).map(normalizeTypeName).filter(Boolean),trigger:{weather:T.weather||[],items:T.items||[],ability:!!T.ability,hpBelow:T.hpBelow||null}};
  }
  /* "ativa sua outra forma" no texto da Ability: a primeira forma da espécie no Pokédex GM que não seja Mega */
  const especieGm=p0=>{const api=p0.apiData||{},id=api.gmCatalogId||String(api.integratedSpeciesId||"").replace(/^gm-/,"").split(":")[0];return id&&window.HH_GM_CATALOG_BRIDGE?.find?.("gm-"+id);};
  /* formas com gatilho próprio, escrito pelo Mestre nas regras da forma. Quem já é uma forma na ficha não tem outra */
  async function formasDe(p0){if(p0.apiData?.gmCatalogFormId)return [];const L=window.hhFormasGm?.(especieGm(p0))||[];return Promise.all(L.map(async f=>{let img=f.img;try{img=await compactImage(f.img);}catch(e){}return {...f,types:f.types.map(normalizeTypeName).filter(Boolean),img};}));}
  async function outraFormaDe(p0){
    if(!/forma/i.test(p0.abilityText||""))return null;const s=especieGm(p0),f=window.hhOutraForma?.(s);if(!f)return null;
    let img="";try{img=await compactImage(f.img);}catch(e){img=f.img;}return {...f,img};
  }
  async function buildTeam(limit){
    const list=teamSource().slice(0,limit);
    const out=[];
    for(const p0 of list){
      // Se a ficha estiver com Mega ou Tera ligada, a arena começa na forma normal
      // e a Mega/Tera vira o gimmick da batalha.
      let p=p0,megaNow=null;
      const mg=p0.gimmicks?.mega,tr=p0.gimmicks?.tera;
      if(mg?.active&&mg.snapshot){
        const sn=mg.snapshot;
        megaNow={name:p0.name,types:[normalizeTypeName(p0.type1),normalizeTypeName(p0.type2)].filter(Boolean),stats:{...p0.stats},maxHp:Math.max(1,Number(p0.maxHp||p0.stats?.hp||1)),
          ability:p0.abilityName||"",abilityText:String(p0.abilityText||"").slice(0,900),img:await compactImage(displayPokemonImage(p0))};
        p={...p0,name:sn.name,type1:sn.type1,type2:sn.type2,stats:sn.stats,baseStats:sn.baseStats,maxHp:sn.maxHp,abilityName:sn.abilityName,abilityText:sn.abilityText,imageUrl:sn.imageUrl||p0.imageUrl};
      }
      // Hero Form ligada na ficha: a luta começa na Zero Form e a Ability faz a troca
      if(p.formActive&&p.formDelta)p={...p,formActive:null,stats:window.hhTriggerForms.soma(p.stats,p.formDelta,-1),baseStats:window.hhTriggerForms.soma(p.baseStats,p.formDelta,-1)};
      if(tr?.active&&tr.snapshot)p={...p,type1:tr.snapshot.type1,type2:tr.snapshot.type2};
      let gimmick=null;try{gimmick=await gimmicksOf(p0,{...p,megaNow});}catch(e){}
      const moves=(p.moves||[]).filter(m=>m.active&&!(typeof isMoveLevelLocked==="function"&&isMoveLevelLocked(m,p0))).slice(0,5)
        .map(m=>({name:m.name,type:normalizeTypeName(m.type)||"Normal",category:m.category||"Status",power:Number(m.power||0),
          accuracy:m.alwaysHits||m.accuracy==null||m.accuracy===""?null:Number(m.accuracy),alwaysHits:!!m.alwaysHits,desc:String(m.description||"").slice(0,900),...(Number(m.effectChance)>0?{effectChance:Number(m.effectChance)}:{}),...(m.tags?.length?{tags:m.tags.slice(0,12).map(x=>String(x).slice(0,40))}:{}),...(m.mechanic?{mechanic:m.mechanic}:{}),...(Number(m.priority)?{priority:Number(m.priority)}:{})}));
      out.push({name:p.name||"Pokémon",level:Number(p.level||1),types:[normalizeTypeName(p.type1),normalizeTypeName(p.type2)].filter(Boolean),
        stats:{hp:Number(p.stats?.hp||0),atk:Number(p.stats?.atk||0),def:Number(p.stats?.def||0),spa:Number(p.stats?.spa||0),spd:Number(p.stats?.spd||0),spe:Number(p.stats?.spe||0)},
        maxHp:Math.max(1,Number(p.maxHp||p.stats?.hp||1)),ability:p.abilityName||"",abilityText:String(p.abilityText||"").slice(0,900),img:await compactImage(p===p0?displayPokemonImage(p,{form:false}):(p.imageUrl||displayPokemonImage(p0,{form:false}))),
        trigForm:await trigFormOf(p0),outraForma:await outraFormaDe(p),formas:await formasDe(p0),
        fid:String(p0.id),bond:Number(p0.happiness||0),natMinus:String(p0.natureMinus||""),gimmick,item:heldItemOf(p0),species:String(p0.apiData?.speciesName||p0.apiData?.pokemonName||""),dk:window.hhPorydex?.chave(p0)||"",
        moves:moves.length?moves:[{name:"Struggle",type:"Normal",category:"Physical",power:50,accuracy:null,desc:"Sem golpes ativos na ficha."}]});
    }
    return out;
  }

  /* ---------- Interface: casca ---------- */
  const root=document.createElement("section");
  root.id="hhArena";root.className="ar7";root.hidden=true;root.setAttribute("aria-label","Aventura: Exploração e Arena");
  document.body.appendChild(root);
  function open(){
    root.hidden=false;document.body.classList.add("ar7-open");sfx("page");
    document.getElementById("hhArenaBtn")?.classList.remove("ar9-running");
    connect();render(true);ensureThumbs();
  }
  function close(){
    if(RUN?.wild){
      if(RUN.over){wildFinish("back");return;}
      root.hidden=true;document.body.classList.remove("ar7-open");
      document.getElementById("hhArenaBtn")?.classList.add("ar9-running");
      if(typeof showToast==="function")showToast("A batalha selvagem continua pausada: volte pelo botão ⚔ Arena.");
      return;
    }
    // Desafio Sem Fim / Abismo: voltar para a ficha só pausa a corrida
    // (dá para comprar itens, mudar a ordem etc. e voltar)
    if(B?.solo&&RUN&&!RUN.over){
      root.hidden=true;document.body.classList.remove("ar7-open");
      document.getElementById("hhArenaBtn")?.classList.add("ar9-running");
      if(typeof showToast==="function")showToast(`${RUN.region?"A descida":"A corrida"} continua pausada: volte pelo botão ⚔ Arena.`);
      return;
    }
    if(B&&B.role!=="spec"&&B.state&&B.state.phase!=="end"&&!confirm("Sair da arena desiste da batalha atual. Sair mesmo?"))return;
    if(B)leaveBattle(true);
    root.hidden=true;document.body.classList.remove("ar7-open");
    disconnect();
  }
  /* A arena acompanha a ficha: ordem da equipe, Bolsa, nome, níveis… */
  let ignoreRender=false,syncT=0;
  const onFichaChange=()=>{
    if(ignoreRender)return;
    clearTimeout(syncT);
    syncT=setTimeout(()=>{
      if(lobby&&(!B||RUN))track();
      if(root.hidden)return;
      // não redesenha no meio de uma animação nem com campo de texto em uso
      if(B&&(B.playing||B.intro))return;
      const typing=document.activeElement&&root.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if(!typing)render(true);
    },120);
  };
  document.addEventListener("hh:render",onFichaChange);
  document.addEventListener("hh:pokemonchange",onFichaChange);
  window.hhArena={open,close,duel:o=>startDuel(o),wild:o=>startWild(o),item:n=>heldItemOf({heldItem:n}),abil:abilText,conta:()=>teamSource().length,media:n=>{const L=teamSource().slice(0,n||6);return L.length?L.reduce((a,p)=>a+Number(p.level||1),0)/L.length:0;},aid:(t,p)=>wildAid(t,p),bag:o=>bagList(o),get busy(){return !!B;},get battle(){return B;},
    /* resumo da luta para a música */
    get luta(){if(!B)return null;const w=RUN?.wild,fo=mySide()==="p1"?"p2":"p1",end=B.view?.phase==="end";return {id:B.id,fim:end&&(!B.solo||!!w||!!RUN?.done),selvagem:!!w,raid:!!w?.raid,trainer:w?.trainer||"",chefe:!!(w?.foe?.boss||w?.foes?.some(f=>f.boss)),regiao:RUN?.region?.id||"",andar:w?0:Number(RUN?.wave||0),eu:B.role==="spec"?trOf(mySide()):myTr()||window.hhTreinador?.who("",me.name)||"",rival:trOf(fo),nomeRival:sideName(fo)};},get rank(){return RANK;}};
  // só dentro do simulador do Pokédex GM
  if(window.hhSim)window.hhArena.sim={get B(){return B;},engine,ai:aiRules,act,pos:posList,falta:needsChoice,fim(){if(RUN?.wild)wildFinish("back");}};

  /* Botão ⚔ Arena no topo: já foi criado no começo do arquivo (mountArenaBtn) */

  /* ---------- Rede: lobby ---------- */
  let connecting=false,status="off",lastTrackedName="";
  async function connect(){
    if(lobby||connecting||window.hhSim)return;
    connecting=true;status="connecting";render();
    try{
      await loadSb();
      sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      lobby=sb.channel("hh-arena:"+room,{config:{presence:{key:me.id},broadcast:{self:false}}});
      lobby.on("presence",{event:"sync"},()=>{
        const st=lobby.presenceState();people={};
        Object.entries(st).forEach(([id,arr])=>{if(arr&&arr[0])people[id]=arr[arr.length-1];});
        if(outgoing&&!people[outgoing.to]){outgoing=null;toast("O treinador saiu do lobby.");}
        render();
      });
      lobby.on("broadcast",{event:"chat"},({payload})=>{chat.push(payload);chat=chat.slice(-60);if(tab!=="chat")unread++;render();if(!root.hidden)sfx("type");});
      lobby.on("broadcast",{event:"challenge"},({payload})=>onChallenge(payload));
      lobby.on("broadcast",{event:"challenge-cancel"},({payload})=>{if(incoming&&incoming.id===payload.id){incoming=null;render();}});
      lobby.on("broadcast",{event:"challenge-reply"},({payload})=>onReply(payload));
      lobby.on("broadcast",{event:"card-req"},({payload:p})=>{if(p?.to!==me.id||!window.hhPubCard)return;hhPubCard.mine().then(card=>send(lobby,"card",{to:p.from,from:me.id,card})).catch(()=>{});});
      lobby.on("broadcast",{event:"card"},({payload:p})=>{if(p?.to!==me.id||!CARDS.has(p.from))return;CARDS.set(p.from,{at:Date.now(),card:hhPubCard.clean(p.card)});if(incoming?.from===p.from||seeCard===p.from)render(true);});
      const sala=lobby;
      await new Promise((ok,ko)=>lobby.subscribe(st=>{if(st==="SUBSCRIBED"){ok();if(status==="on")naSala.ja();}
        else if(st==="CLOSED"&&lobby===sala&&status==="on"){lobby=null;status="off";naSala.zera();setTimeout(()=>{if(!lobby&&!root.hidden)connect();},4000);}
        else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT")ko(new Error(st));}));
      status="on";await naSala.ja();loadRank();
    }catch(e){status="error";lobby=null;}
    connecting=false;render();
  }
  function disconnect(){
    const ch=lobby;lobby=null;naSala.zera();try{ch&&sb?.removeChannel(ch);}catch(e){}
    people={};status="off";outgoing=null;incoming=null;
  }
  async function switchRoom(next){
    next=normRoom(next);if(next===room&&lobby)return;
    if(B){toast("Termine a batalha antes de trocar de sala.");return;}
    room=next;ls.set("hh_arena_room",room);disconnect();chat=[];await connect();
  }
  function myStatus(){
    if(RUN?.wild)return {status:"explore"};
    if(RUN)return {status:"survival",wave:RUN.wave,region:RUN.region?.id||"",battle:RUN.ch?RUN.id:""};
    if(!B)return {status:"idle"};
    if(B.role==="spec")return {status:"watch",battle:B.id};
    return {status:"battle",battle:B.id,vs:B.names?.[B.role==="p1"?"p2":"p1"]||""};
  }
  /* O servidor tira da sala quem manda mais de uns 5 estados em 30 s. Cada sala ganha um
     "conta-gotas": junta as mudanças seguidas, não repete o que já foi e manda no máximo 4 por 30 s. */
  function gotas(manda){
    let T=[],t=0,ult="";
    const vai=async()=>{t=0;const now=Date.now();T=T.filter(x=>now-x<30000);if(T.length>=4){t=setTimeout(vai,T[0]+30200-now);return;}
      const p=manda.monta();if(!p)return;const k=JSON.stringify(p);if(k===ult)return;ult=k;T.push(now);
      try{await manda.envia({...p,at:now});}catch(e){ult="";}};
    return {pede(){if(!t)t=setTimeout(vai,300);},ja(){ult="";clearTimeout(t);return vai();},zera(){clearTimeout(t);t=0;ult="";}};
  }
  const naSala=gotas({monta:()=>lobby?{id:me.id,name:me.name,team:teamPreview(),...myStatus(),names:B?.names||null,look:meuLook(),ver:window.hhBuild||""}:null,envia:p=>lobby.track(p)});
  const naLuta=gotas({monta:()=>B?.role==="spec"&&battleCh?{id:me.id,name:me.name,role:"spec",cheer:B.cheer||""}:null,envia:p=>battleCh.track(p)});
  /* treinadores com arte própria na abertura */
  const lookOk=k=>{k=String(k||"").slice(0,24);return window.hhTrainerSprites?.all?.some(q=>q.id===k)||window.hhTreinador?.FRENTE.includes(k)?k:"";};
  const meuLook=()=>{try{return lookOk(window.hhExplore?.look?.())||window.hhTrainerSprites?.byName?.(me.name)?.id||"ranger";}catch(e){return "ranger";}};
  /* o boneco de cada lado vem no começo da luta (B.looks). Sem ele: a sala, depois o nome, depois o boneco comum. Vazio só para rival sem boneco */
  function lookDe(s){if(!B)return "";if(B.role!=="spec"&&s===mySide())return meuLook();if(B.looks&&B.looks[s]!=null)return lookOk(B.looks[s]);if(RUN&&s!=="p1")return lookOk(RUN.wild?.look);
    const n=sideName(s),p=Object.values(people).find(q=>q.id!==me.id&&q.name===n);return lookOk(p?.look)||window.hhTrainerSprites?.byName?.(n)?.id||"ranger";}
  const myTr=()=>{try{return window.hhTreinador?.who(meuLook(),me.name)||"";}catch(e){return "";}};
  function trOf(s){const H=window.hhTreinador;if(!H||!B)return "";if(B.role!=="spec"&&s===mySide())return myTr();const k=lookDe(s);return k?H.who(k,""):"";}
  /* ---------- abertura: a cena é de abertura-batalha-v8.js. B.intro: "cena" (campo vazio), "entra" (os Pokémon saem) e false ---------- */
  let toqueT=0;
  function abreCena(s){
    const bt=B,on=()=>B===bt,w=RUN?.wild,fim=()=>{if(!on())return;B.cena=null;B.intro=false;if(!B.playing)render(true);const L=B.posIntro||[];B.posIntro=null;for(const f of L)f();};
    const entra=()=>{if(!on())return;B.intro="entra";render(true);};
    const A=window.hhAbertura,mine=mySide(),foe=mine==="p1"?"p2":"p1";
    // quem chega no meio da luta não vê a cena
    if(!A||s.turn>1||s.phase==="end"||root.hidden){B.intro="entra";setTimeout(fim,950);return;}
    B.intro="cena";const curta=!!w&&!w.trainer&&!w.raid||!w&&!!RUN&&RUN.wave>1,rede=!RUN&&B.role!=="spec"&&!!battleCh;
    const lado=k=>{const sd=s.sides[k]||{},T=B.teams?.[k]||[],m=T[sd.active]||T[0]||{};return {nome:sideName(k),look:lookDe(k),arte:k==="p2"&&w?.art||null,mon:{img:hiImg(m.img||""),tipo:m.types?.[0]||m.type1||"Normal"},bolas:k==="p2"&&curta?[]:(sd.team||[]).map(t=>t.fainted?0:1)};};
    try{B.cena=A.toca({eu:lado(mine),foe:lado(foe),curta,disputa:curta?"":B.role==="spec"?(RUN||B.run?"":"ver"):rede?"rede":"cpu",vivo:()=>on()&&!root.hidden,
      alvo:()=>{const q=c=>root.querySelector(".ar7-field .ar7-mon."+c)?.getBoundingClientRect();return {eu:q("me"),foe:q("foe")};},
      aoTocar:rede?n=>{if(toqueT)return;toqueT=setTimeout(()=>{toqueT=0;if(on()&&battleCh)send(battleCh,"aperta",{s:mine,n:B.cena?.placar[0]||n});},180);}:null,aoAbrir:entra,aoFim:fim});}
    catch(e){console.error("abertura",e);entra();setTimeout(fim,950);}
  }
  const depoisDaCena=f=>{if(B?.intro)(B.posIntro=B.posIntro||[]).push(f);else f();};
  async function track(){
    if(!lobby)return;
    lastTrackedName=me.name;naSala.pede();
  }
  const send=(ch,event,payload)=>ch?.send({type:"broadcast",event,payload:/^(team|start|state)$/.test(event)?empacota(payload):payload});

  /* ---------- Cartão dos outros treinadores ---------- */
  const CARDS=new Map();let seeCard="";
  function askCard(id){
    const c=CARDS.get(id);if(!id||!window.hhPubCard||c&&Date.now()-c.at<(c.card?6e4:6e3))return;
    CARDS.set(id,{at:Date.now(),card:c?.card||null});send(lobby,"card-req",{to:id,from:me.id});setTimeout(()=>{if(!CARDS.get(id)?.card&&(incoming?.from===id||seeCard===id))render(true);},6100);
  }
  function cardBox(id){const c=CARDS.get(id);if(c?.card)return hhPubCard.html(c.card);return `<p class="pc8-wait">${c&&Date.now()-c.at<6000?"Buscando o cartão…":"O cartão deste treinador não chegou."}</p>`;}
  function cardDialog(){
    const p=people[seeCard];if(!p)return "";const free=!B&&!outgoing&&!incoming&&(p.status||"idle")==="idle";
    return `<div class="ar7-modal" role="dialog" aria-modal="true" aria-label="Cartão de ${esc(p.name)}"><div class="ar7-modal-box pc8-box">${cardBox(p.id)}
      <div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="card-close">Fechar</button>${free?`<button type="button" class="ar7-btn primary" data-ar="challenge" data-to="${esc(p.id)}" data-format="6">Desafiar</button>`:""}</div></div></div>`;
  }

  /* ---------- Desafios ---------- */
  function challenge(to,format){
    seeCard="";
    const id="b"+uidShort();
    outgoing={id,to,format,at:Date.now(),dbl:dblOn()&&format!==1};
    outgoing.arena=pickScene(scene);outgoing.dmg=dmgMode;
    send(lobby,"challenge",{id,from:me.id,fromName:me.name,to,format,arena:outgoing.arena,dmg:outgoing.dmg,dbl:outgoing.dbl});
    sfx("select");render();
    setTimeout(()=>{if(outgoing&&outgoing.id===id){send(lobby,"challenge-cancel",{id});outgoing=null;toast("O desafio expirou.");render();}},45000);
  }
  function onChallenge(p){
    if(p.to!==me.id)return;
    if(B||incoming){send(lobby,"challenge-reply",{id:p.id,to:p.from,from:me.id,accept:false,busy:true});return;}
    incoming=p;seeCard="";askCard(p.from);sfx("select");buzz([60,40,60]);
    if(root.hidden)document.getElementById("hhArenaBtn")?.querySelector(".ar7-open-dot")?.removeAttribute("hidden");
    render();
  }
  function reply(accept){
    if(!incoming)return;
    const p=incoming;incoming=null;
    send(lobby,"challenge-reply",{id:p.id,to:p.from,from:me.id,accept});
    if(accept)joinBattle({id:p.id,role:"p2",format:p.format,arena:p.arena,dmg:p.dmg,dbl:!!p.dbl,names:{p1:p.fromName,p2:me.name}});
    render();
  }
  function onReply(p){
    if(p.to!==me.id||!outgoing||outgoing.id!==p.id)return;
    const o=outgoing;outgoing=null;
    if(!p.accept){toast(p.busy?"O treinador está ocupado.":"Desafio recusado.");render();return;}
    joinBattle({id:o.id,role:"p1",format:o.format,arena:o.arena,dmg:o.dmg,dbl:!!o.dbl,names:{p1:me.name,p2:people[o.to]?.name||"Rival"}});
  }

  /* ---------- Batalha: rede ---------- */
  /* Quem assiste não pode depender de uma mensagem só. "marca" resume onde a luta está;
     de tempos em tempos o espectador manda a sua, e quem luta só responde se estiver diferente. */
  const marca=s=>s?[s.id,s.turn,s.phase,s.sides?.p2?.name||"",s.phase==="switch"&&s.pausas||""].join("|"):"";
  let pulsoT=0;
  function pulso(ja){
    if(B?.role!=="spec"||!battleCh||B.runOver||B.playing||B.queue.length||B.espera?.length)return;
    if(!ja&&B.view&&B.view.phase!=="end"&&Date.now()-(B.heard||0)<12000)return;
    send(battleCh,"sync",{have:marca(B.view)});
  }
  const jaTem=p=>!!p?.have&&p.have===marca(B?.state);
  /* Começo da luta ou andar novo do Abismo. Se a animação do andar anterior ainda está
     tocando, o novo espera ela acabar: antes, a antiga terminava por cima dele. */
  function recebeInicio(p){
    if(!B||!p?.state)return;B.heard=Date.now();if(p.fresh)B.run=true;
    if(B.role==="spec"&&B.view&&marca(B.view)===marca(p.state)&&!B.playing)return;
    if(p.fresh&&B.view&&(B.playing||B.queue.length)){
      if(p.state.id===B.view.id)return; // a fila chega lá sozinha
      (B.espera=B.espera||[]).push({i:p});return;}
    if(p.fresh&&B.teams&&p.state.id!==B.view?.id){B.view=null;B.log=[];B.logN=0;B.luta=null;B.histOk=true;B.queue=[];B.teams=null;B.shownTurn=1;B.gone={};for(const k in lastHp)delete lastHp[k];}
    if(!B.teams||p.fresh){B.teams=p.teams;B.names=p.names;B.format=p.format;}
    if(p.looks)B.looks=p.looks;B.sub=p.sub||"";if(sceneOk(p.arena))B.arena=p.arena;if(p.dmg)B.dmg=p.dmg==="classic"?"classic":"matrix";const first=!B.view;applyState(p.state,true);if(first)shareArt();pedeArte();
  }
  function soltaEspera(){
    while(B?.espera?.length&&!B.playing){const q=B.espera.shift();if(q.i)recebeInicio(q.i);else if(q.e.id===B.view?.id)applyState(q.e,false);}
  }
  /* a mesma pessoa já começou outra corrida? */
  const outraCorrida=()=>{const n=B?.names?.p1;return n?Object.values(people).find(p=>p.name===n&&p.status==="survival"&&p.battle&&p.battle!==B.id):null;};
  async function joinBattle({id,role,format,names,arena,dmg,dbl}){
    B={id,role,dbl:!!dbl,done:new Set(),dmg:"matrix",arena:sceneOk(arena)?arena:"standard",host:role==="p1",format:Number(format)||3,names,state:null,teams:null,pendingTeams:{},specs:{},queue:[],playing:false,log:[],chosen:false};
    for(const k in lastHp)delete lastHp[k];
    sfx("page");render();
    battleCh=sb.channel("hh-arena-b:"+id,{config:{presence:{key:me.id},broadcast:{self:false}}});
    battleCh.on("presence",{event:"sync"},onBattlePresence);
    battleCh.on("broadcast",{event:"team"},({payload})=>{if(!B?.host)return;if(B.state){if(B.teams&&B.role==="p1"&&payload.id===B.pendingTeams.p2?.id)mandaInicio();return;}desempacota(payload);hostTeam(payload);});
    battleCh.on("broadcast",{event:"art-req"},({payload})=>{if(B&&B.role!=="spec"&&Array.isArray(payload?.ks))shareArt(payload.ks.map(String));});
    battleCh.on("broadcast",{event:"action"},({payload})=>{if(B?.host)hostAction(payload.side,payload.action,payload.turn);});
    battleCh.on("broadcast",{event:"sync"},({payload})=>{if(jaTem(payload))return;if(B?.host&&B.state){mandaInicio();if(!payload?.have)mandaHist(battleCh);}shareArt();});
    battleCh.on("broadcast",{event:"start"},({payload})=>{if(!B||B.host)return;desempacota(payload);recebeInicio(payload);});
    battleCh.on("broadcast",{event:"runend"},({payload})=>{if(!B||B.host)return;B.heard=Date.now();B.runOver=true;pushLog([{k:"info",text:payload.text||"A corrida acabou."}]);if(B.view&&!B.playing)B.view.phase="end";render(true);});
    battleCh.on("broadcast",{event:"state"},({payload})=>{if(!B||B.host)return;desempacota(payload);B.heard=Date.now();
      if(B.espera?.length){B.espera.push({e:payload});return;}
      // estado de um andar cujo começo se perdeu: pede de novo em vez de misturar com o anterior
      if(B.view&&payload.id!==B.view.id){pulso(true);return;}
      applyState(payload,false);});
    battleCh.on("broadcast",{event:"art"},({payload})=>gotArt(payload));
    battleCh.on("broadcast",{event:"emote"},({payload})=>showEmote(payload));
    battleCh.on("broadcast",{event:"aperta"},({payload})=>{if(B?.cena&&/^p[12]$/.test(payload?.s||""))B.cena.rival(payload.n,payload.s===mySide()?"eu":"foe");});
    battleCh.on("broadcast",{event:"say"},({payload})=>ouve(payload));
    battleCh.on("broadcast",{event:"hist"},({payload})=>{if(B?.role==="spec"&&B.view&&LUTA()?.recebe(B,payload))render(true);});
    const canal=battleCh;let volta=false;
    await new Promise(ok=>battleCh.subscribe(st=>{if(st!=="SUBSCRIBED")return;ok();
      // a conexão caiu e voltou: entra de novo na sala e pega o que perdeu
      if(volta&&B&&battleCh===canal){canal.track({id:me.id,name:me.name,role,...(B.cheer?{cheer:B.cheer}:{})});if(role==="spec")pulso(true);}volta=true;}));
    await battleCh.track({id:me.id,name:me.name,role});
    if(role==="spec"){send(battleCh,"sync",{});const bt=B;clearInterval(pulsoT);pulsoT=setInterval(()=>{if(B!==bt||battleCh!==canal){if(!B||B.role!=="spec")clearInterval(pulsoT);return;}pulso();},6000);}
    else{
      const team=await buildTeam(B.format);
      if(B.host)hostTeam({side:"p1",id:me.id,name:me.name,look:meuLook(),team});
      else{
        const sendTeam=()=>{if(B&&!B.teams)send(battleCh,"team",{side:"p2",id:me.id,name:me.name,look:meuLook(),team});};
        sendTeam();B.resend=setInterval(()=>{if(!B||B.teams)clearInterval(B?.resend);else sendTeam();},2500);
      }
    }
    await track();render();
  }
  /* duelo entre dois amigos na Aventura: mesma batalha da Arena, sem passar pelo lobby */
  async function startDuel({id,role,names,format,scene:sc,dbl=false,onEnd}){
    if(B){toast("Termine a batalha atual primeiro.");return false;}
    if(!engine){toast("A Arena ainda está carregando.");return false;}
    if(role!=="spec"&&!teamSource().length){toast("Coloque Pokémon na Equipe primeiro.");return false;}
    try{await loadSb();}catch(e){toast("Sem conexão com a Arena.");return false;}
    sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
    root.hidden=false;document.body.classList.add("ar7-open");
    const go=joinBattle({id,role,format,names,arena:sc||"coliseum",dmg:dmgMode,dbl:!!dbl});B.duel=onEnd||(()=>{});render(true);
    go.catch(()=>{toast("A conexão com seu amigo falhou.");leaveBattle();});return true;
  }
  function onBattlePresence(){
    if(!B||!battleCh)return;
    const list=Object.values(battleCh.presenceState()).map(a=>a[a.length-1]);
    leSala(list);
    B.seen=B.seen||{};
    const roles=new Set(list.map(x=>x.role));
    roles.forEach(r=>{B.seen[r]=true;});
    // Só conta como saída quem já esteve na sala e continua fora depois de 5 s
    // (a presença pode chegar depois das primeiras mensagens).
    for(const s of ["p1","p2"])if(B.seen[s]&&!roles.has(s)&&!B.gone?.[s]){
      B.gone=B.gone||{};B.gone[s]=setTimeout(()=>checkGone(s),5000);
    }else if(roles.has(s)&&B.gone?.[s]){clearTimeout(B.gone[s]);delete B.gone[s];}
    render();
  }
  function checkGone(s){
    if(!B||!battleCh)return;
    delete B.gone[s];
    const still=Object.values(battleCh.presenceState()).some(a=>a[a.length-1]?.role===s);
    if(still)return;
    if(B.host&&s==="p2"&&B.state&&B.state.phase!=="end"){engine.walkover(B.state,"p2");broadcastState();}
    else if(B.run&&s==="p1"&&B.view){if(!B.runOver){B.runOver=true;B.view.phase="end";pushLog([{k:"hostleft"}]);render(true);track();}}
    else if(!B.host&&s==="p1"&&B.view&&B.view.phase!=="end"){B.view.phase="end";B.view.winner=null;pushLog([{k:"hostleft"}]);render();track();}
  }
  function leaveBattle(silent){
    if(!B)return;
    if(B.solo){
      if(RUN&&B.state&&B.state.phase!=="end")endRun("desistiu");
      closeRunCh();B=null;RUN=null;track();if(!silent)render();return;
    }
    if(B.role!=="spec"&&B.state&&B.state.phase!=="end"){
      if(B.host){engine.walkover(B.state,"p1");broadcastState();}
      else send(battleCh,"action",{side:B.role,action:{kind:"forfeit"},turn:B.state.turn});
    }
    clearInterval(B.resend);
    const duel=B.duel,won=B.view?.phase==="end"&&B.view.winner===B.role,ended=B.view?.phase==="end",noGo=!B.view;
    const ch=battleCh;battleCh=null;B=null;
    if(duel){root.hidden=true;document.body.classList.remove("ar7-open");silent=true;setTimeout(()=>{try{duel({won,ended,noGo});}catch(e){console.error(e);}},0);}
    setTimeout(()=>{try{ch&&sb?.removeChannel(ch);}catch(e){}},600);
    track();if(!silent)render();
  }
  function spectate(id,names){
    if(B)return;
    joinBattle({id,role:"spec",format:3,names});
  }

  /* ---------- Batalha: anfitrião ---------- */
  /* quem ainda não recebeu o começo continua mandando o time: responde com o começo de novo */
  /* quem chega no meio recebe o que já aconteceu */
  const mandaHist=ch=>{try{if(LUTA())send(ch,"hist",LUTA().pacote(B));}catch(e){console.error("arena: histórico",e);}};
  const mandaInicio=()=>send(battleCh,"start",{teams:B.teams,state:pub(B.state),names:B.names,looks:B.looks||null,format:B.format,arena:B.arena,dmg:B.dmg});
  function hostTeam(p){
    if(!B?.host||B.state)return;
    B.pendingTeams[p.side]={id:p.id,name:p.name,team:p.team};if(p.look)B.looks={...B.looks,[p.side]:lookOk(p.look)};
    if(B.pendingTeams.p1&&B.pendingTeams.p2){
      const two=B.dbl&&B.pendingTeams.p1.team.length>=2&&B.pendingTeams.p2.team.length>=2;
      B.state=engine.newBattle({id:B.id,format:B.format,p1:B.pendingTeams.p1,p2:B.pendingTeams.p2,damage:B.dmg,slots:two?2:1});
      B.teams=B.state.teams;B.names={p1:B.pendingTeams.p1.name,p2:B.pendingTeams.p2.name};
      B.started=true;
      mandaInicio();
      applyState(pub(B.state),true);track();shareArt();pedeArte();
    }
  }
  function hostAction(side,action,turn){
    if(!B?.host||!B.state)return;
    if(turn!=null&&turn!==B.state.turn&&action.kind!=="forfeit")return;
    let ready=engine.submit(B.state,side,action);
    // jogada recusada pelas regras: devolve a escolha em vez de esperar para sempre
    if(!ready&&baseOf(side)===mySide()&&!B.state.sides[side]?.pending&&engine.canAct(B.state,side)){B.chosen=false;B.done?.delete(side);if(B.picked)delete B.picked[side];toast("Essa jogada não vale agora. Escolha outra.");return;}
    if(B.solo&&baseOf(side)==="p1"&&!ready)ready=aiAct();
    if(ready){resolveTurn();broadcastState();if(B.solo)soloFollowUp();}
    else{broadcastState(true);}
  }
  function resolveTurn(){try{engine.resolve(B.state);}catch(e){console.error("arena: turno",e);engine.recover(B.state);}}
  /* última saída do computador: a primeira jogada que as regras aceitarem */
  function aiAny(pos){
    const s=B.state.sides[pos],n=engine.activeMon(B.state,pos)?.moves?.length||0;
    const L=B.state.phase==="switch"?s.team.map((_,idx)=>({kind:"switch",idx})):[...Array.from({length:n},(_,idx)=>({kind:"move",idx})),{kind:"evade"}];
    for(const a of L){const r=engine.submit(B.state,pos,a);if(s.pending)return r;}
    return false;
  }
  function aiAct(){
    if(!B?.solo||!B.state||B.state.phase==="end")return false;
    let ready=false;
    for(const pos of (B.state.horda?["p2","p2b","p2c","p2d"]:B.state.dbl?["p2","p2b"]:["p2"])){
      if(!B.state.sides[pos]||!engine.canAct(B.state,pos))continue;
      let a=null;const le=RUN?.wild?.ia>=5&&!B.state.dbl&&window.hhLeitura;if(le)try{a=le.escolhe(B.state,engine,pos,aiRules,RUN.wild.bolsa,{max:RUN.wild.fundo||30});}catch(e){console.error("arena: leitura",e);}
      if(!a)try{a=SURV()?.choose(B.state,engine,pos,RUN?.wild?.ia?{...aiRules,nivel:Math.min(4,RUN.wild.ia)}:aiRules);}catch(e){console.error("arena: oponente",e);}
      if(B.state.dbl&&a?.kind==="switch"){const bench=engine.benchOf(B.state,pos);a=bench.length?{kind:"switch",idx:bench.includes(a.idx)?a.idx:bench[0]}:null;}
      if(B.state.dbl&&a?.kind==="move"&&!a.target){const foes=engine.foesOf(B.state,pos).filter(x=>{const sd=B.state.sides[x];return !sd.team[sd.active]?.fainted;});if(foes.length)a.target=foes[Math.floor(Math.random()*foes.length)];}
      if(a)ready=engine.submit(B.state,pos,a)||ready;
      if(a?.kind==="item"&&B.state.sides[pos].pending?.kind==="item"){const it=RUN?.wild?.bolsa?.find(q=>q.slug===a.slug);if(it)it.n--;}
      if(!B.state.sides[pos].pending)ready=aiAny(pos)||ready;
    }
    return ready;
  }
  function soloFollowUp(){
    // o oponente troca sozinho quando o Pokémon dele desmaia
    const p2need=()=>(B.state.dbl?["p2","p2b"]:["p2"]).some(x=>B.state.sides[x]&&B.state.sides[x].needSwitch&&!B.state.sides[x].pending);
    for(let k=0;k<6&&B?.state?.phase==="switch"&&p2need();k++){
      const ready=aiAct();
      if(ready){resolveTurn();broadcastState();}else break;
    }
  }
  function pub(s){
    // estado sem os times (que já foram enviados no início)
    return {id:s.id,format:s.format,turn:s.turn,phase:s.phase,pausas:s.pausas||0,meio:!!s.meio,winner:s.winner,reason:s.reason,events:s.events||[],dbl:!!s.dbl,horda:!!s.horda,
      sides:Object.fromEntries((s.horda?["p1","p1b","p2","p2b","p2c","p2d"]:s.dbl?["p1","p1b","p2","p2b"]:["p1","p2"]).map(k=>[k,{name:s.sides[k].name,active:s.sides[k].active,needSwitch:s.sides[k].needSwitch,ready:!!s.sides[k].pending,empty:!!s.sides[k].empty,
        team:s.sides[k].team.map(t=>({hp:t.hp,maxHp:t.maxHp,fainted:t.fainted,status:t.status||null})),...(engine.view?engine.view(s,k):{})}])),
      weather:s.weather?{...s.weather}:null,terrain:s.terrain?{...s.terrain}:null,domain:s.domain?{kind:s.domain.kind,side:s.domain.side,owner:s.domain.owner,name:s.domain.name}:null};
  }
  function broadcastState(waitingOnly){
    const p=pub(B.state);if(waitingOnly)p.events=[];
    send(battleCh,"state",p);applyState(p,false);
    if(!waitingOnly)B.state.events=[];
    if(B.state.phase==="end")track();
  }

  /* ---------- Batalha: ações do jogador ---------- */
  function act(action,pos){
    if(!B||B.role==="spec"||!B.view)return;
    pos=pos||B.cur||mySide();
    if(baseOf(pos)!==mySide())return;
    B.done=B.done||new Set();B.done.add(pos);
    if(action.kind==="switch")B.picked=Object.assign(B.picked||{},{[pos]:action.idx});
    // na dupla só espera quando os dois do time já escolheram
    const left=posList(mySide()).filter(p=>!B.done.has(p)&&needsChoice(p));
    B.chosen=!left.length;B.sel={};B.bagOpen=false;B.reviving=null;sfx("select");buzz(8);
    if(B.host)hostAction(pos,action,B.view.turn);
    else send(battleCh,"action",{side:pos,action,turn:B.view.turn});
    render();
  }
  const isRevival=m=>/^revival\s*blessing$/i.test(String(m?.name||"").replace(/[-_]/g," ").trim());
  /* desmaiados do time que não estão em campo (alvo do Revival Blessing) */
  function downOf(side){
    const v=B?.view;const sd=v?.sides?.[side];if(!sd?.team)return [];
    const on=new Set(posList(side).map(p=>v.sides[p]?.active).filter(x=>x!=null));
    return sd.team.map((st,i)=>st?.fainted&&!on.has(i)?i:-1).filter(i=>i>=0);
  }
  /* esta posição ainda precisa escolher algo nesta fase? */
  function needsChoice(p){
    const v=B?.view,s=v?.sides?.[p];if(!s||s.empty)return false;
    if(v.phase==="switch")return !!s.needSwitch&&!s.ready;
    if(v.phase!=="choose")return false;
    return !s.ready&&upPos(p);
  }

  /* ---------- Batalha: animação dos eventos ---------- */
  function applyState(s,initial){
    if(!B)return;
    const events=s.events||[];
    if(initial||!B.view){const nova=!B.view;B.view=JSON.parse(JSON.stringify(s));B.view.events=[];naDex(s);if(events.length)pushLog(events);if(nova)abreCena(s);render(nova);
      // Domínio invocado logo na entrada: a abertura toca depois do "VS"
      if(/sundella|skordragon|tyrant stinger/i.test(JSON.stringify(Object.values(B.teams||{}).map(t=>(t||[]).map(m=>[m?.name,...(m?.moves||[]).map(x=>x?.name)])))))window.hhAttackFx?.escape?.prepara?.();
      depoisDaCena(()=>{const f=root.querySelector(".ar7-field");if(B&&f)for(const k of posList("p1").concat(posList("p2")))if(upPos(k)&&/^(raikirin|sundella)/i.test(monName(k)))try{window.hhArenaFx?.play(f,{k:"switch",side:k,to:monName(k)},{pos:posCls});}catch(e){}});
      const dom=events.find(e=>e.k==="domain"&&!e.end);if(dom)depoisDaCena(()=>setTimeout(()=>{if(B)animate(dom);},300));
      return;}
    if(!events.length){
      // só mudou quem já escolheu
      for(const k of Object.keys(s.sides))if(B.view.sides[k])B.view.sides[k].ready=s.sides[k].ready;
      B.view.phase=s.phase;render();return;
    }
    B.queue.push(s);
    if(!B.playing)playQueue();
  }
  /* mostra um evento da luta e devolve quanto esperar por ele */
  function playEvent(ev,s){
    if(ev.k==="reinforce")newFoe(ev);
    if(ev.k==="muda"||ev.k==="stgs"){applyEventToView(ev);patch();return 0;}// mudança sem cena: a frase vem no evento seguinte
    if(ev.k==="move"&&ev.side==="p1"&&RUN?.wild?.raid)Object.assign(RUN.wild.raid,{mv:ev.move||ev.name||"",mt:ev.type||"Normal",mk:(RUN.wild.raid.mk||0)+1});
    pushLog([ev]);
    // Zero to Hero: o time já guarda a forma nova; na entrada ainda aparece a antiga, até o redemoinho estourar
    if(ev.k==="switch"){const h=(s.events||[]).find(q=>q.heroi&&q.side===ev.side);if(h)B.antes={...B.antes,[ev.side]:{name:h.mon,...(h.de?{img:h.de}:{})}};if(h){new Image().src=h.img;window.hhAttackFx?.heroi?.prepara?.();}}
    if(ev.heroi&&B.antes?.[ev.side]){const bt=B,k=ev.side;setTimeout(()=>{if(bt.antes)delete bt.antes[k];if(B!==bt)return;
      // troca só a imagem: redesenhar o campo agora apagaria a cena no meio
      const im=root.querySelector(`.ar7-mon.${posCls(k)} img`);if(im&&ev.img){im.src=ev.img;const nm=im.closest(".ar7-spot")?.querySelector(".ar7-hud-name b");if(nm)nm.textContent=ev.to;}setTimeout(()=>{if(B===bt)render(true);},930);},window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?0:1800);}
    const was=ev.k==="gimmick"&&ev.kind==="mega"?root.querySelector(`.ar7-mon.${posCls(ev.side)} img`)?.src:"";
    applyEventToView(ev);
    if(ev.k==="switch"){B.view.sides[ev.side].active=ev.idx??s.sides[ev.side].active;}
    if(ev.k==="faint"){B.view.sides[ev.side].team[B.view.sides[ev.side].active].fainted=true;}
    if(ev.k==="reinforce"||ev.k==="aid"||ev.k==="switch"||ev.k==="gimmick"||ev.k==="revive"||(ev.k==="item"&&ev.revived))render(true);else patch();
    let teraMs=0;
    if(ev.k==="gimmick"){const el=root.querySelector(`.ar7-mon.${posCls(ev.side)}`);
      if(ev.kind==="tera"&&window.hhTera)teraMs=teraScene(ev);
      else if(ev.kind==="mega"&&(teraMs=megaScene(ev,was))){}
      else{if(!ev.heroi)el?.classList.add("ar9-evolve",ev.kind);sfx("page");}
      buzz([20,30,60]);}
    if(ev.k==="evade"&&!ev.fail){const el=root.querySelector(`.ar7-mon.${posCls(ev.side)}`);el?.classList.remove("ar9-dodge");void el?.offsetWidth;el?.classList.add("ar9-dodge");}
    const wait=animate(ev);
    return Math.max(wait||0,ev.k==="move"?450:ev.k==="hit"?(ev.hitNo&&ev.hitNo<ev.of?480:850):ev.k==="faint"?1000:ev.k==="gimmick"?(teraMs||1400):500);
  }
  /* golpe que nunca erra não rola nada, a não ser que o d100 tenha dado crítico */
  function rolaDado(ev){
    if(ev.k!=="move"||ev.roll==null||ev.acc==null&&!ev.crit||!window.hhDado)return 0;
    const field=root.querySelector(".ar7-field");if(!field)return 0;
    const alvo=ev.target||(baseOf(ev.side)==="p1"?"p2":"p1"),msg=root.querySelector(".ar7-msg p");
    if(msg)msg.innerHTML=`<b>${esc(ev.mon||monName(ev.side))}</b> vai usar <b>${esc(ev.move||ev.name||"")}</b>…`;
    const r=window.hhDado.play(field,{roll:ev.roll,acc:ev.acc,miss:!!ev.miss,dodged:!!ev.dodged,crit:!!ev.crit&&!ev.miss,cor:typeColor(ev.type),lado:baseOf(alvo)===mySide()?"me":"foe"});
    return r?.ms||0;
  }
  async function playQueue(){
    if(!B)return;const bt=B;B.playing=true;
    while(B===bt&&B.queue.length){
      const s=B.queue.shift();
      for(const ev of s.events){
        if(B!==bt)return;
        // o dado de acerto rola antes, para o texto não entregar o resultado
        let dado=0;try{dado=rolaDado(ev);}catch(e){console.error("arena: dado",e);}
        if(dado){await new Promise(r=>setTimeout(r,dado));if(B!==bt)return;}
        let ms=500;try{ms=playEvent(ev,s);}catch(e){console.error("arena: animação",ev.k,e);}
        await new Promise(r=>setTimeout(r,ms));
      }
      if(B!==bt)return;
      B.view=JSON.parse(JSON.stringify(s));B.view.events=[];naDex(s);B.chosen=false;B.done=new Set();B.picked={};
      if(B.view.phase==="end"){sfx(B.view.winner===B.role?"page":"select");buzz([30,40,30]);}
      if(!B.queue.length)B.playing=false;
      const prevTurn=B.shownTurn||1;
      render(true);
      if(B.view.phase==="choose"&&B.view.turn!==prevTurn){
        B.shownTurn=B.view.turn;
        const f=root.querySelector(".ar7-field");
        if(f){const t=document.createElement("b");t.className="ar7-turnban";t.textContent="Turno "+B.view.turn;f.appendChild(t);setTimeout(()=>t.remove(),1500);}
      }
      if(B.view.phase==="clear"&&B.solo&&B.host&&RUN&&!RUN.done){onFloorClear();render(true);}
      if(B.view.phase==="end"&&B.solo&&RUN&&!RUN.done){onWaveEnd();render(true);}
      if(B.view.phase==="end"&&!RUN?.wild?.raid&&!B.espera?.length){const f=root.querySelector(".ar7-field");if(f){const t=document.createElement("b");t.className="ar7-turnban end";t.textContent=B.view.winner?`${sideName(B.view.winner)} venceu!`:"Fim";f.appendChild(t);}}
    }
    if(B===bt){B.playing=false;soltaEspera();}
  }
  /* Sem Fim: o oponente novo entra no mesmo campo */
  function newFoe(ev){
    if(!B.host){B.teams.p2=ev.mons;if(B.teams.p2b)B.teams.p2b=ev.mons;}
    B.names={...B.names,p2:ev.name};
    const v=B.view.sides,clean={stg:{},cnf:false,crit:0,swagger:false,sub:0,semi:null,perish:0,cursed:false,seeded:false,taunt:0,encore:null,disable:null,yawn:0,tar:null,efs:[],itemGone:false,needSwitch:false,gim:{mega:null,tera:null,z:false}};
    const team=()=>ev.team.map(t=>({...t}));
    Object.assign(v.p2,clean,{name:ev.name,active:0,team:team(),empty:false});if(v.p2b)Object.assign(v.p2b,clean,{name:ev.name,active:1,team:team(),empty:ev.team.length<2});
    for(const k in lastHp)delete lastHp[k];
  }
  /* cena da Terastalização no campo; devolve quanto dura (0 = sem cena) */
  function teraScene(ev){
    const field=root.querySelector(".ar7-field"),el=field?.querySelector(`.ar7-mon.${posCls(ev.side)}`),img=el?.querySelector("img");
    if(!img)return 0;
    try{return window.hhTera.play(field,{img,layer:el.querySelector(".tera8-layer"),type:ev.type});}catch(e){return 0;}
  }
  /* cena da Mega Evolução no campo, com a forma antiga virando a nova */
  function megaScene(ev,was){
    const field=root.querySelector(".ar7-field"),img=field?.querySelector(`.ar7-mon.${posCls(ev.side)} img`);if(!img||!window.hhMegaFx)return 0;
    try{const r=window.hhMegaFx.play(field,{img,from:was||img.src,type:ev.types?.[0]});if(!r)return 0;return r.go({to:img.src,type:ev.types?.[0],label:ev.to});}catch(e){return 0;}
  }
  /* Gimmicks que o meu ativo ainda pode usar (vale também para quem não é o anfitrião) */
  function gimmicksFor(side){
    const v=B.view.sides[side],mon=(B.teams[baseOf(side)]||B.teams[side])[v.active],g=mon?.gimmick||{},used=v.gim||{mega:null,tera:null,z:false};
    return {mega:used.mega==null&&used.tera!==v.active&&!mon.mega?(g.megaForms||[]):[],
      tera:used.tera==null&&used.mega!==v.active&&!mon.mega&&!mon.tera&&g.teraType?g.teraType:"",
      z:!used.z&&g.zType&&(mon.moves||[]).some(m=>engine.zMoveOk(mon,m,g.zType))?g.zType:""};
  }
  function sideName(s){return B?.names?.[baseOf(s)]||B?.names?.[s]||s;}
  function monName(side,idx){const t=B?.teams?.[baseOf(side)]||B?.teams?.[side];const i=idx??B?.view?.sides?.[side]?.active;return t?.[i]?.name||"Pokémon";}
  function effText(m){return m===0?"Não teve efeito…":m>=4?"Extremamente efetivo!":m>=2?"É super efetivo!":m<=.25?"Quase não teve efeito…":m<=.5?"Não é muito efetivo…":"";}
  /* Atualiza o que a tela mostra a cada evento (HP, status, estágios, clima) */
  function applyEventToView(ev){
    const v=B.view;if(!v)return;
    if(ev.hz)for(const k of Object.keys(v.sides))if(ev.hz[baseOf(k)])v.sides[k].hazards={...ev.hz[baseOf(k)]};
    if(ev.fl)for(const k of Object.keys(v.sides))if(ev.fl[baseOf(k)])v.sides[k].field={...ev.fl[baseOf(k)]};
    const sd=ev.side?v.sides[ev.side]:null,t=sd?sd.team[sd.active]:null;
    if((ev.k==="hit"||ev.k==="heal"||ev.k==="sdmg")&&t&&ev.hp!=null)t.hp=ev.hp;
    if(ev.k==="teamheal"&&sd)ev.list.forEach(q=>{if(sd.team[q.idx])sd.team[q.idx].hp=q.hp;});
    if(ev.k==="move"&&sd){if(ev.semiStart){sd.semi=ev.semiStart;sd.semiType=ev.type;}else if(ev.fromSemi){sd.semi=null;}}
    if(ev.k==="status"&&!ev.fail&&sd){if(ev.st==="cnf")sd.cnf=true;else if(t)t.status=ev.st;}
    if(ev.k==="statusEnd"&&sd){if(ev.st==="cnf")sd.cnf=false;else if(t)t.status=null;}
    if(ev.k==="stage"&&sd&&ev.applied){sd.stg=sd.stg||{};sd.stg[ev.stat]=ev.total;if(!ev.total)delete sd.stg[ev.stat];}
    if(ev.k==="stgs"&&sd)sd.stg={...ev.stg};
    if(ev.k==="muda"){const m=B.teams?.[ev.side]?.[ev.idx]||B.teams?.[baseOf(ev.side)]?.[ev.idx];if(m&&!B.host)Object.assign(m,ev.patch);}
    if(ev.k==="weather")v.weather=ev.end?null:{kind:ev.kind,turns:ev.turns};
    if(ev.k==="terrain")v.terrain=ev.end?null:{kind:ev.kind,turns:ev.turns};
    if(ev.k==="domain")v.domain=ev.end?null:{kind:ev.kind,side:ev.side,owner:ev.mon,name:ev.name};
    if(ev.k==="field"&&sd){sd.field=sd.field||{};sd.field[ev.kind]=ev.end?0:ev.turns;}
    if(ev.k==="aid")for(const k of ["p1","p1b"])if(v.sides[k])v.sides[k].team=ev.team.map(t=>({...t}));
    if(ev.sub&&v.sides[ev.sub.lado])Object.assign(v.sides[ev.sub.lado],{sub:ev.sub.hp,subMax:ev.sub.max});
    if((ev.k==="switch"||ev.k==="faint")&&sd)sd.sub=0;
    if(ev.k==="switch"&&sd){sd.stg={};sd.cnf=false;sd.efs=[];}
    if(ev.k==="faint"&&t){t.fainted=true;t.status=null;sd.stg={};sd.cnf=false;}
    if(ev.k==="gimmick"&&sd){
      sd.gim=sd.gim||{mega:null,tera:null,z:false};
      sd.gim[ev.kind]=ev.idx;
      const m=B.teams?.[ev.side]?.[ev.idx];
      if(m&&!B.host){if(ev.kind==="mega")Object.assign(m,{name:ev.to,img:ev.img||m.img,types:ev.types,ability:ev.ability,mega:true});else if(ev.kind==="form"||ev.kind==="unform")Object.assign(m,{name:ev.to,img:ev.img||m.img,types:ev.types,...(ev.stats?{stats:ev.stats}:{})});else Object.assign(m,{types:ev.types,tera:ev.type});}
      const st=sd.team[ev.idx];if(st&&ev.maxHp){st.maxHp=ev.maxHp;st.hp=ev.hp;}
    }
    if(ev.k==="move"&&ev.z&&sd){sd.gim=sd.gim||{};sd.gim.z=true;}
    if(ev.k==="held"&&sd&&/consumid|comid|estourou|ativou|aguentou com 1 HP|diminuiu|zerou|curou|deu Power|machucou o atacante/.test(ev.text||""))sd.itemGone=true;
    if(ev.k==="switch"&&sd)sd.itemGone=false;
    if(ev.k==="revive"&&sd){const st=sd.team[ev.idx];if(st){st.fainted=false;st.hp=ev.hp;st.status=null;}
      const bs=B.view.sides[baseOf(ev.side)];if(bs)bs.revivalUsed=true;if(B.view.sides[baseOf(ev.side)+"b"])B.view.sides[baseOf(ev.side)+"b"].revivalUsed=true;}
    if(ev.k==="item"&&sd&&ev.hp!=null){const st=sd.team[ev.idx];if(st){st.hp=ev.hp;if(ev.revived)st.fainted=false;st.status=ev.status||null;}if(ev.idx===sd.active)sd.cnf=!!ev.cnf;}
  }
  const ST_LABEL={psn:"Envenenado",tox:"gravemente envenenado (Toxic)",brn:"Queimado",dbrn:"com Deep Burn",par:"Paralisado",slp:"Dormindo",frz:"Congelado",cnf:"Confuso"};
  const ST_SHORT={psn:"PSN",tox:"TOX",brn:"BRN",dbrn:"BRN+",par:"PAR",slp:"SLP",frz:"FRZ",cnf:"CNF"};
  const STAT_PT={atk:"Attack",def:"Defense",spa:"Sp.Atk",spd:"Sp.Def",spe:"Speed",acc:"Precisão",eva:"Evasão"};
  const STAT_SHORT={atk:"ATK",def:"DEF",spa:"SPA",spd:"SPD",spe:"SPE",acc:"PRE",eva:"EVA"};
  const W_LABEL={rain:"Chuva",sun:"Sol forte",sand:"Tempestade de areia",hail:"Granizo",snow:"Neve"};
  const TER_UI={electric:{ico:"⚡",name:"Electric Terrain",sum:"Golpes Electric +1 QD e ninguém no chão dorme."},
    grassy:{ico:"🌿",name:"Grassy Terrain",sum:"Golpes Grass +1 QD, cura 1/16 no fim da rodada e Earthquake pela metade."},
    psychic:{ico:"🔮",name:"Psychic Terrain",sum:"Golpes Psychic +1 QD e prioridade não acerta quem está no chão."},
    misty:{ico:"🌸",name:"Misty Terrain",sum:"Ninguém no chão recebe status e golpes Dragon −1 QD."}};
  const DOM_UI={fire:{ico:"🔥",sum:"Golpes Fire +30%, Burn em quem entrar e 40% de Deep Burn."},
    wind:{ico:"🌀",sum:"Vento a favor (Speed ×2) para o time, golpes Flying +30% e prioridade bloqueada."},
    rock:{ico:"🪨",sum:"O campo vira tempestade de areia, os perigos ficam mais fortes e fragmentos cortam quem entra."},
    poison:{ico:"🧪",sum:"Golpes Poison +30%, veneno em quem entrar, Toxic escala em dobro e o veneno não pode ser curado enquanto durar."},
    water:{ico:"🌊",sum:"Golpes Water +30%, Fire/Ground/Rock −30%, perigos lavados e inimigos com −10 de Precisão."},
    bug:{ico:"🕸",sum:"Golpes Bug +30%, cura para aliados Bug, Speed e ataques do time não caem, e o inimigo que entra fica preso na teia por uma rodada."},
    electric:{ico:"⚡",sum:"Golpes Electric +30% e acertam todos, paralisia em quem entra, choque em quem perde a ação e Pokémon Electric imunes a Electric."},
    grass:{ico:"🌿",sum:"Golpes Grass +30%, todos em campo curam 1/8 por rodada (e o banco do dono), os inimigos não trocam e o roubo de vida cura o dobro para os dois lados."},
    ice:{ico:"❄",sum:"Granizo sem fim, golpes Ice +30%, Pokémon Ice com +50% de Defense e Sp. Def, e o Freeze dura mais, com chance de no máximo 40%."},
    dark:{ico:"🌑",sum:"Golpes Dark +30%, inimigos com −15 de Precisão, e quem errar leva crítico do próximo golpe Dark."},
    psychic:{ico:"🔮",sum:"Golpes Psychic +30%, Pokémon Psychic com +50% de Sp. Atk e Sp. Def, barreiras duram o dobro e inimigo confuso sempre se fere."},
    normal:{ico:"⚪",sum:"Golpes Normal +30% e acertam Ghost, só eles recebem STAB, e os estágios de todos voltam a zero."},
    fighting:{ico:"🥊",sum:"Golpes Fighting +30%. O dono e os aliados Fighting não hesitam, atravessam Protect e ganham Attack quando derrubam alguém."},
    ground:{ico:"⛰",sum:"Golpes Ground +30% e acertam até quem voa. O inimigo que trocar perde 1/8 do HP, e nenhum Terrain se forma."},
    ghost:{ico:"👻",sum:"Golpes Ghost +30% e acertam Normal, os inimigos não recuperam HP, e quem derrubar o dono paga caro."},
    dragon:{ico:"🐉",sum:"Golpes Dragon +30% e acertam Fairy, aliados Dragon com +30% de Attack e Sp. Atk, e o inimigo que entra perde 1 estágio dos dois."},
    steel:{ico:"⚙",sum:"Golpes Steel +30%. O dono e os aliados Steel não levam crítico, sofrem −1 QD e ferem quem encosta."},
    fairy:{ico:"🧚",sum:"Golpes Fairy +30%, Dragon −50%, o time do dono não pega condições, e o inimigo tem 30% de chance de perder a ação."}};
  const W_ICON={rain:"🌧",sun:"☀",sand:"🌪",hail:"🧊",snow:"❄"};
  const SRC_LABEL={evade:"o cansaço de tanto esquivar",psn:"o veneno",tox:"o veneno (Toxic)",brn:"a queimadura",dbrn:"a queimadura profunda",sand:"a tempestade de areia",hail:"o granizo",cnf:"a confusão",recoil:"o recuo"};
  const CANT={slp:"está dormindo.",frz:"está congelado!",par:"está paralisado e não conseguiu se mover!",flinch:"hesitou e não atacou!",cnf:"está confuso e se feriu!",powder:"é imune a golpes de pó.",recharge:"precisa recarregar!",web:"está preso nas teias e perdeu a rodada!",charm:"ficou encantado e perdeu a ação!"};
  function pushLog(events){
    for(const ev of events){
      try{LUTA()?.anota(B,ev,{mon:monName});}catch(e){console.error("arena: registro",e);}
      let line="",cls="";
      if(ev.k==="move"){
        line=ev.follow?`↳ <b class="ar7-mv" style="--t:${typeColor(ev.type)}">${esc(ev.move)}</b> também atinge <b>${esc(monName(ev.target))}</b>`
          :`<b>${esc(ev.mon)}</b> (${esc(sideName(ev.side))}) usou <b class="ar7-mv" style="--t:${typeColor(ev.type)}">${esc(ev.move)}</b>${ev.target&&!ev.spread&&String(ev.category).toLowerCase()!=="status"?` em <b>${esc(monName(ev.target))}</b>`:ev.spread?" <small>(acerta vários)</small>":""}!`;
        if(ev.roll!=null)line+=` <span class="ar7-dice"><u class="bt-px dado"></u>d100 ${ev.roll}${ev.acc!=null?` / ${ev.acc}%`:""}</span>`;
        if(ev.z)line=`<b class="ar9-zline">Z-MOVE! ${esc(ev.zTitle||window.hhZ?.title(null,ev.type)||"")}</b> `+line+` <small>Power ${ev.power}</small>`;
        if(ev.miss){line+=ev.dodged?" — <i>esquivou!</i>":" — <i>errou!</i>";cls="miss";}
        if(ev.protect){line+=" — se protegeu!";}
        if(ev.status&&ev.desc)line+=`<small>${esc(ev.desc)}</small>`;
        if(ev.noTarget)line+=" — sem alvo.";
        if(ev.fail)line+=` — <i>falhou${ev.why?` (${esc(ev.why)})`:""}.</i>`;
        if(ev.critKind==="boosted"&&ev.crit)line+=" <small>crítico pela margem aumentada</small>";
      }else if(ev.k==="hit"){
        if(ev.immune){line=ev.guard?`<b>${esc(ev.guard)}</b> bloqueou o golpe: só o que é super efetivo causa dano.`:`${effText(0)}`;cls="weak";}
        else{
          line=ev.mode==="matrix"
            ?`${ev.crit?"<b class='ar7-crit'>CRÍTICO!</b> ":""}${esc(monName(ev.side))} perdeu <b>${ev.amount}</b> HP <span class="ar7-dice"><u class="bt-px dado"></u>${esc(ev.expr)} [${(ev.rolls||[]).join(", ")}] · QD ${esc(ev.qd)} (Q${ev.offQ} vs Q${ev.defQ})${ev.stab?" · STAB":""}</span>`
            :`${ev.crit?"<b class='ar7-crit'>CRÍTICO!</b> ":""}${esc(monName(ev.side))} perdeu <b>${ev.amount}</b> HP <span class="ar7-dice">${ev.dice}d6 [${(ev.rolls||[]).join(", ")}]${ev.fixed?` ${ev.fixed>0?"+":""}${ev.fixed}`:""}${ev.stab?" · STAB":""}</span>`;
          const e=effText(ev.mult);if(e)line+=` <i>${e}</i>`;cls=ev.crit?"crit":ev.mult>=2?"super":ev.mult<1?"weak":"";
        }
        if(ev.notes?.length)line+=` <span class="ar7-dice">${ev.notes.map(esc).join(" · ")}</span>`;
        if(ev.hits>1)line+=` <i>(${ev.hits} acertos)</i>`;
        if(ev.hitNo)line=`<i class="ar9-hitno">${ev.hitNo}º acerto</i> `+line;
      }else if(ev.k==="gimmick"){
        line=ev.kind==="form"?`✦ <b>${esc(ev.mon)}</b> mudou de forma: <b class="ar9-mega">${esc(ev.to)}</b>!`:ev.kind==="unform"?`↺ <b>${esc(ev.mon)}</b> voltou para <b>${esc(ev.to)}</b>.`:ev.kind==="mega"?`◆ <b>${esc(ev.mon)}</b> Mega Evoluiu para <b class="ar9-mega">${esc(ev.to)}</b>!`:`✦ <b>${esc(ev.mon)}</b> Terastalizou: agora é <b class="ar7-mv" style="--t:${typeColor(ev.type)}">${esc(ev.type)}</b> (STAB +2 dados)!`;cls="gimmick";
      }else if(ev.k==="evade"){
        if(ev.fail)line=`${esc(ev.mon)} não consegue esquivar (${ev.why==="frz"?"congelado":"dormindo"}).`;
        else line=`↯ <b>${esc(ev.mon)}</b> ${ev.kind==="active"?"se concentra em esquivar":"fica pronto para esquivar"} <span class="ar7-dice">Precisão do rival −${ev.pen} · ${ev.streak}ª seguida${ev.tired?" · cansado!":""}</span>`;
        cls="evade";
      }else if(ev.k==="held"){
        line=`🎒 <b>${esc(ev.mon)}</b>: <b class="ar9-held">${esc(ev.item)}</b> ${esc(ev.text||"")}.`;cls="heal";
      }else if(ev.k==="item"&&ev.ball){
        line=`◓ ${esc(sideName(ev.side))} lançou a <b>${esc(ev.item)}</b>, mas o Pokémon selvagem escapou!`;cls="weak";
      }else if(ev.k==="revive"){
        line=`✨ <b>${esc(ev.src||"Revival Blessing")}</b>: ${esc(ev.mon)} voltou ao time com ${ev.hp}/${ev.maxHp} HP!`;
      }else if(ev.k==="item"){
        line=ev.fail?`${esc(sideName(ev.side))} usou ${esc(ev.item)}, mas não teve efeito.`:`🎒 ${esc(sideName(ev.side))} usou <b>${esc(ev.item)}</b> em ${esc(ev.mon)}${ev.revived?": voltou à luta!":ev.healed?`: +${ev.healed} HP`:""}${ev.cured?" (status curado)":""}.`;cls="heal";
      }else if(ev.k==="teamheal")line=`${ev.list.map(q=>`${esc(monName(ev.side,q.idx))} +${q.amount}`).join(", ")} HP <small class="ar7-src">${esc(ev.src)}</small>`;
      else if(ev.k==="heal")line=`${esc(monName(ev.side))} recuperou <b>${ev.amount}</b> HP${ev.src?` <small class="ar7-src">${esc(ev.src)}</small>`:""}.`;
      else if(ev.k==="sdmg"){line=`${esc(ev.mon)} perdeu <b>${ev.amount}</b> HP por ${SRC_LABEL[ev.src]||esc(ev.src)}.`;cls="weak";}
      else if(ev.k==="stage"){
        const lab=STAT_PT[ev.stat]||ev.stat;
        if(ev.blocked)line=`${esc(ev.mon)} não perdeu ${lab} <small class="ar7-src">${esc(ev.src||"")}</small>.`;
        else if(!ev.applied)line=`${lab} de ${esc(ev.mon)} não ${ev.n>0?"sobe":"desce"} mais.`;
        else{const a=Math.abs(ev.applied);line=`${ev.applied>0?"⬆":"⬇"} ${lab} de <b>${esc(ev.mon)}</b> ${ev.applied>0?(a>=2?"subiu muito":"subiu"):(a>=2?"caiu muito":"caiu")} (${ev.total>0?"+":""}${ev.total})${ev.src?` <small class="ar7-src">${esc(ev.src)}</small>`:""}`;cls=ev.applied>0?"up":"down";}
      }
      else if(ev.k==="status"){
        if(ev.fail)line=`${esc(ev.mon)} não pode ficar ${ST_LABEL[ev.st]||ev.st}${ev.src?` (${esc(ev.src)})`:" (tipo)"}.`;
        else{line=`<b>${esc(ev.mon)}</b> ficou <b class="ar7-st ${ev.st}">${ST_LABEL[ev.st]||ev.st}</b>!${ev.src?` <small class="ar7-src">${esc(ev.src)}</small>`:""}`;cls="status";}
      }
      else if(ev.k==="statusEnd")line=`${esc(ev.mon)} ${ev.st==="slp"?"acordou!":ev.st==="frz"?"descongelou!":ev.st==="cnf"?"saiu da confusão.":"se recuperou."}`;
      else if(ev.k==="cant"){line=`${esc(ev.mon)} ${CANT[ev.reason]||"não conseguiu agir."}${ev.src&&ev.reason==="powder"?` <small class="ar7-src">${esc(ev.src)}</small>`:""}`;cls="miss";}
      else if(ev.k==="weather")line=ev.end?`${W_ICON[ev.kind]||""} ${W_LABEL[ev.kind]||ev.kind} acabou.`:`${W_ICON[ev.kind]||""} <b>${W_LABEL[ev.kind]||ev.kind}</b> ${ev.turns>90?"sem fim":`por ${ev.turns} turnos`}!${ev.src?` <small class="ar7-src">${esc(ev.src)}</small>`:""}`;
      else if(ev.k==="terrain"){const U=TER_UI[ev.kind]||{ico:"✨",name:ev.kind,sum:""};line=ev.end?`${U.ico} O <b>${U.name}</b> se desfez.`:`${U.ico} <b>${U.name}</b> por ${ev.turns} turnos! ${U.sum}${ev.src?` <small class="ar7-src">${esc(ev.src)}</small>`:""}`;}
      else if(ev.k==="domain"){const U=DOM_UI[ev.kind]||DOM_UI.fire;line=ev.end?`${U.ico} O <b>${esc(ev.name)}</b> se desfez: ${esc(ev.mon)} ${esc(ev.why||"saiu de campo")}.`:`${U.ico} ${esc(ev.mon)} invocou o <b>${esc(ev.name)}</b>! ${U.sum}`;}
      else if(ev.k==="field")line=ev.end?`👑 O Campo Real de ${esc(sideName(ev.side))} acabou.`:`👑 <b>Campo Real</b> ${ev.extended?"estendido":"ativo"}: ${ev.turns} turnos.`;
      else if(ev.k==="ability"){line=`✦ <b>${esc(ev.mon)}</b>: <b class="ar7-ab">${esc(ev.name)}</b>${ev.text?` ${esc(ev.text)}`:""}`;cls="ability";}
      else if(ev.k==="hazard")line=ev.cleared?`${esc(ev.mon)} absorveu os Toxic Spikes.`:`Toxic Spikes no lado de ${esc(sideName(ev.side))} (${ev.layers} camada${ev.layers>1?"s":""}).`;
      else if(ev.k==="reinforce"){line=`<b class="ar11-floor">${esc(ev.name)}</b> ${ev.mons.map(m=>`<b>${esc(m.name)}</b> Lv. ${Number(m.level||1)}`).join(" e ")} ${ev.mons.length>1?"chegaram":"chegou"}!`;cls="faint";}
      else if(ev.k==="aid"){line=`✚ ${esc(ev.text)}`;cls="heal";}
      else if(ev.k==="info")line=esc(ev.text);
      else if(ev.k==="blocked")line=`${esc(monName(ev.side))} se protegeu do ataque!`;
      else if(ev.k==="faint"){line=`<b>${esc(ev.mon)}</b> desmaiou!`;cls="faint";}
      else if(ev.k==="switch")line=`${esc(sideName(ev.side))} trocou ${esc(ev.from)} por <b>${esc(ev.to)}</b>!`;
      else if(ev.k==="forfeit")line=`${esc(sideName(ev.side))} desistiu.`;
      else if(ev.k==="left")line=`${esc(sideName(ev.side))} saiu da arena.`;
      else if(ev.k==="hostleft")line=`O anfitrião saiu: a batalha foi encerrada.`;
      else if(ev.k==="end")line=`🏆 <b>${esc(sideName(ev.winner))}</b> venceu a batalha!`;
      if(line)B.log.push({line,cls,k:ev.k,s:ev.side?baseOf(ev.side):"",t:B.view?.turn||1,n:B.logN=(B.logN||0)+1});
    }
    if(B.log.length>320)B.log=B.log.slice(-240);
  }
  function animate(ev){
    const pos=s=>posCls(s);
    const field=root.querySelector(".ar7-field");if(!field)return 0;
    let wait=0;
    // Substitute: surge, apanha ou quebra
    if(ev.sub&&window.hhSub)return window.hhSub.cena(field.querySelector(`.ar7-spot.${pos(ev.sub.lado)}`),ev.sub,pos(ev.sub.lado).replace("."," "),sfx);
    // Z-Move: cena própria, do Pokémon que ataca até o alvo
    if(ev.k==="move"&&ev.z&&!ev.miss&&window.hhZFx)try{
      const at=p=>field.querySelector(`.ar7-mon.${pos(p)} img`),foe=ev.target||(baseOf(ev.side)==="p1"?"p2":"p1"),z=window.hhZFx.play(field,{user:at(ev.side),target:at(foe),type:ev.type,title:ev.zTitle||window.hhZ?.title(null,ev.type)});
      if(z){buzz([20,40,60,40,90]);return z.hit;}}catch(e){console.warn(e);}
    try{wait=window.hhArenaFx?.play(field,ev,{pos})||0;}catch(e){}
    if(ev.k==="move"&&!window.hhArenaFx){const el=field.querySelector(`.ar7-mon.${pos(ev.side)}`);el?.classList.remove("lunge");void el?.offsetWidth;el?.classList.add("lunge");}
    if(ev.k==="reinforce"){
      field.querySelectorAll(".ar7-mon.foe").forEach(el=>{el.classList.remove("enter");void el.offsetWidth;el.classList.add("enter");});
      const t=document.createElement("b");t.className="ar7-turnban";t.textContent=ev.name;field.appendChild(t);setTimeout(()=>t.remove(),1500);sfx("page");return 1100;}
    if(ev.k==="switch"){const el=field.querySelector(`.ar7-mon.${pos(ev.side)}`);el?.classList.remove("enter");void el?.offsetWidth;el?.classList.add("enter");sfx("page");}
    if(ev.k==="hit"&&!ev.immune){
      const el=field.querySelector(`.ar7-mon.${pos(ev.side)}`);
      el?.classList.remove("hurt");void el?.offsetWidth;el?.classList.add("hurt");
      const n=document.createElement("b");n.className="ar7-dmg"+(ev.crit?" crit":ev.mult>=2?" super":"");n.textContent="-"+ev.amount;
      field.querySelector(`.ar7-spot.${pos(ev.side)}`)?.appendChild(n);setTimeout(()=>n.remove(),1300);
      sfx(ev.crit?"page":"type");buzz(ev.crit?[20,30,40]:15);
    }
    return wait;
  }
  /* Atualiza só HP, Pokébolas, desmaio e textos, sem redesenhar o campo
     (assim os efeitos dos golpes não são cortados no meio). */
  function patch(){
    const field=root.querySelector(".ar7-field");
    if(!B?.view||!field){render(true);return;}
    const mine=mySide(),foe=mine==="p1"?"p2":"p1";
    for(const side of [...posList(foe),...posList(mine)]){
      const pos=posCls(side);
      const sp=field.querySelector(`.ar7-spot.${pos}`);if(!sp)continue;
      const s=B.view.sides[side];if(!s||s.empty)continue;const st=s.team[s.active],pct=hpPct(st);
      const hp=sp.querySelector(".ar7-hp");if(hp)hp.className="ar7-hp "+hpClass(pct);
      const bar=sp.querySelector(".ar7-hp i");if(bar){bar.dataset.to=pct;bar.style.setProperty("--w",pct+"%");}
      lastHp[side]=pct;
      const pl=sp.querySelector(".ar13-plate");if(pl)pl.textContent=pl.textContent.replace(/· .*/,`· ${st.hp.toLocaleString("pt-BR")} HP`);
      const num=sp.querySelector(".ar7-hp-num");if(num)num.textContent=num.closest(".dz")&&pos.startsWith("foe")?`${pct}%`:`${st.hp} / ${st.maxHp}`;
      {const nm=sp.querySelector(".dz .ar7-hud-name");if(nm){nm.querySelector(".ar7-st")?.remove();if(st.status)nm.querySelector("small")?.insertAdjacentHTML("beforebegin",`<em class="ar7-st ${st.status}">${ST_SHORT[st.status]||st.status}</em>`);}}
      sp.querySelectorAll(".ar7-balls i").forEach((b,i)=>b.classList.toggle("out",!!s.team[i]?.fainted));
      sp.querySelector(".ar7-mon")?.classList.toggle("fainted",!!st.fainted);
      const bd=sp.querySelector(".ar7-badges");if(bd)bd.innerHTML=hudBadges(s);
      window.hhSub?.acerta(sp,st.fainted?{sub:0}:s,pos.replace("."," "));
    }
    field.dataset.weather=B.view.weather?.kind||"";field.dataset.fx=fxData();
    const ch=field.querySelector(".ar7-chips");if(ch)ch.innerHTML=fieldChips();
    const msg=root.querySelector(".ar7-msg p"),fim=falaAtual();if(msg&&fim)msg.innerHTML=fim;
    try{pintaUltimo();LUTA()?.atualiza(B,root.querySelector(".ar7-log"),lutaCtx());const tm=root.querySelector(".lr-times");if(tm)morph(tm,LUTA().times(B,lutaCtx()));}catch(e){console.error("arena: registro",e);}
  }
  function mySide(){return B?.role==="p2"||B?.role==="spec"&&B.flip?"p2":"p1";}
  /* registro, último golpe, espectador e reações: scripts/luta-registro-v8.js */
  function LUTA(){return window.hhLuta;}
  const falaAtual=()=>{for(let i=B.log.length-1;i>=0;i--)if(B.log[i].k!=="plateia")return B.log[i].line;return "";};
  const plateia=()=>!!B&&(!B.solo||Object.keys(B.specs||{}).length>0);
  const lutaCtx=()=>({eu:mySide(),lado:sideName,cor:typeColor,gente:plateia(),quantos:Object.keys(B.specs||{}).length,mudo:semReac()});
  const semReac=()=>{try{return localStorage.getItem("hh_sem_reacoes")==="1";}catch(e){return false;}};
  /* Quem está na sala da luta: espectadores e torcida. Avisa quem chegou. */
  function leSala(list){
    const old=B.specs||{},sp=list.filter(x=>x.role==="spec");B.specs=Object.fromEntries(sp.map(x=>[x.id,x.name]));
    B.torcida={p1:[],p2:[]};sp.forEach(x=>{if(x.cheer==="p1"||x.cheer==="p2")B.torcida[x.cheer].push(String(x.name||"").slice(0,24));});
    if(B.view)for(const id in B.specs)if(!old[id]&&id!==me.id)B.log.push({line:`<b>${esc(B.specs[id])}</b> chegou para assistir.`,cls:"plateia",k:"plateia",s:"",t:B.view.turn||1,n:B.logN=(B.logN||0)+1});
  }
  function torce(s){if(!B||B.role!=="spec"||!battleCh)return;B.cheer=B.cheer===s?"":s;naLuta.pede();render(true);}
  /* balão de quem luta sai do lado dele; o da plateia, do meio */
  const ladoDe=p=>{if(!B||p.role==="spec"||B.specs?.[p.id])return "";if(p.role==="p1"||p.role==="p2")return p.role===mySide()?"eu":"ele";return B.role==="spec"?"":p.id===me.id?"eu":"ele";};
  let ditoEm=0;
  function diz(){
    const el=document.getElementById("lrDiz"),txt=String(el?.value||"").replace(/\s+/g," ").trim().slice(0,80);if(!txt||!B||!battleCh||Date.now()-ditoEm<700)return;
    ditoEm=Date.now();el.value="";const p={txt,name:me.name,id:me.id,role:B.role||"p1"};send(battleCh,"say",p);ouve(p,true);el.focus();
  }
  function ouve(p,meu){
    const txt=String(p?.txt||"").trim().slice(0,80);if(!B||!txt||!LUTA())return;const L=LUTA().de(B),nome=String(p.name||"?").slice(0,24);
    L.falas.push({nome,txt,papel:p.role==="spec"?"spec":"p"});if(L.falas.length>40)L.falas.shift();if(!meu&&B.logAba!=="falas")L.novas++;
    if(!semReac())LUTA().solta(root.querySelector(".ar7-field"),{txt,nome,id:p.id,lado:ladoDe(p)});
    const reg=root.querySelector(".lr-reg");if(reg){const t=document.createElement("template");t.innerHTML=LUTA().registro(B,lutaCtx());if(B.logAba==="falas"){const a=reg.querySelector(".ar7-log");a.innerHTML=t.content.querySelector(".ar7-log").innerHTML;a.scrollTop=a.scrollHeight;}else reg.querySelector(".lr-abas").replaceWith(t.content.querySelector(".lr-abas"));}
  }
  /* o último golpe só troca quando muda, para a animação tocar uma vez */
  function pintaUltimo(){
    const el=root.querySelector(".lr-ult");if(!el||!LUTA())return;const t=document.createElement("template");t.innerHTML=LUTA().ultimo(B,typeColor,mySide()).trim();const q=t.content.firstElementChild;
    if(q.dataset.n!==el.dataset.n)el.replaceWith(q);
  }

  /* ---------- Emotes ---------- */
  let reagiu=0;
  function emote(e){if(!B||!battleCh||Date.now()-reagiu<140)return;reagiu=Date.now();const p={e,name:me.name,id:me.id,role:B.role||"p1"};send(battleCh,"emote",p);showEmote(p);}
  function showEmote(p){if(B&&p&&!semReac())LUTA()?.solta(root.querySelector(".ar7-field"),{e:p.e,nome:String(p.name||"?").slice(0,24),id:String(p.id||""),lado:ladoDe(p)});}

  /* ---------- Render ---------- */
  let toastT;
  function toast(t){const el=root.querySelector(".ar7-toast");if(!el){if(typeof showToast==="function")showToast(t);return;}el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true;},2600);}
  function hpPct(m){return Math.max(0,Math.min(100,Math.round(100*m.hp/Math.max(1,m.maxHp))));}
  function hpClass(p){return p>50?"":p>20?"mid":"low";}

  /* a Pokédex registra quem está em campo; o simulador não conta */
  function naDex(s){try{if(!RUN?.wild?.sim)window.hhPorydex?.campo({...s,teams:s.teams||B.teams||B.state?.teams},B.role==="spec"?"":B.role||"p1");}catch(e){console.warn("Pokédex:",e);}}
  function render(force){
    if(root.hidden)return;
    if(!force&&(B?.playing||B?.intro)&&root.querySelector(".ar7-field")){patch();return;}
    const focus=document.activeElement?.id;
    root.classList.toggle("em-luta",!!B);
    const keptScroll=root.querySelector(".ar7-scenes")?.scrollLeft;
    const kept={};["ar7Chat","ar7Room","ar7Name"].forEach(id=>{const el=document.getElementById(id);if(el)kept[id]=el.value;});
    morph(root,`<div class="ar7-shell">
      <header class="ar7-top">
        <button type="button" class="ar7-back" data-ar="close" aria-label="Voltar para a ficha">← Ficha</button>
        <div class="ar7-title"><b>${PX("compass",18)} Aventura</b><small>${B?(B.role==="spec"?"Assistindo batalha":"Batalha"):`Sala <code>${esc(room)}</code> · ${statusText()}`}</small></div>
        ${B?"":`<button type="button" class="ar7-share" data-ar="share" title="Copiar convite para esta sala">${PX("link",14)} Convidar</button>`}
      </header>
      <div class="ar7-body">${B?battleView():lobbyView()}</div>
      <p class="ar7-toast" role="status" hidden></p>
      ${incoming?challengeDialog():""}
      ${seeCard&&!incoming&&!B?cardDialog():""}
      ${orderAsk&&!B?orderDialog():""}
    </div>`);
    if(keptScroll){const n=root.querySelector(".ar7-scenes");if(n)n.scrollLeft=keptScroll;}
    Object.entries(kept).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.value=v;});
    if(focus){const el=document.getElementById(focus);if(el&&el.tagName==="INPUT"){el.focus();try{el.setSelectionRange(el.value.length,el.value.length);}catch(e){}}}
    const bars=[...root.querySelectorAll(".ar7-hp i[data-to]")];
    if(bars.length){requestAnimationFrame(()=>requestAnimationFrame(()=>bars.forEach(i=>i.style.setProperty("--w",i.dataset.to+"%"))));
      root.querySelectorAll(".ar7-spot").forEach(sp=>{const i=sp.querySelector(".ar7-hp i[data-to]");if(i)lastHp[sp.classList.contains("me")?"me":"foe"]=Number(i.dataset.to);});}
    const log=root.querySelector(".ar7-log");if(log&&!B?.logSolto&&log.dataset.aba!=="placar")log.scrollTop=log.scrollHeight;
    const chatBox=root.querySelector(".ar7-chat-list");if(chatBox)chatBox.scrollTop=chatBox.scrollHeight;
  }
  /* Redesenho sem piscar: em vez de trocar o HTML inteiro, compara com o
     novo e muda só o que mudou. Imagens, animações e efeitos em andamento
     continuam no lugar (antes tudo era recriado a cada mensagem/presença). */
  const TRANSIENT=/(?:^|\s)(?:dado8|ar7-emote|ar7-dmg|ar7-turnban|ar7-fxl|ar7-p|tera8-cv|tera8-chip)(?:\s|$)/;
  const isTransient=n=>n.nodeType===1&&TRANSIENT.test(n.getAttribute("class")||"");
  function morph(parent,html){
    const tpl=document.createElement("template");tpl.innerHTML=html;
    syncChildren(parent,tpl.content);
  }
  function sameKind(a,b){
    if(a.nodeType!==b.nodeType)return false;
    if(a.nodeType!==1)return true;
    if(a.tagName!==b.tagName)return false;
    // outro Pokémon no lugar: imagem nova, para não mostrar a antiga enquanto a nova carrega
    if(a.tagName==="IMG"&&a.getAttribute("src")!==b.getAttribute("src")&&a.closest(".ar7-mon"))return false;
    // cartas diferentes (outro Pokémon/outra pessoa) são trocadas inteiras
    const ka=a.getAttribute("data-id")||a.getAttribute("data-idx")||"",kb=b.getAttribute("data-id")||b.getAttribute("data-idx")||"";
    return ka===kb;
  }
  function syncChildren(a,b){
    const an=[...a.childNodes].filter(n=>!isTransient(n)),bn=[...b.childNodes];
    for(let i=0;i<bn.length;i++){
      const x=an[i],y=bn[i];
      if(!x){a.appendChild(y);continue;}
      if(sameKind(x,y))syncNode(x,y);else a.replaceChild(y,x);
    }
    for(let i=an.length-1;i>=bn.length;i--)an[i].remove();
  }
  function syncNode(x,y){
    if(x.nodeType===3||x.nodeType===8){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;return;}
    if(x.nodeType!==1)return;
    // a mensagem flutuante (toast) é controlada por toast(); não mexe
    if(x.classList.contains("ar7-toast"))return;
    for(const at of [...x.attributes])if(!y.hasAttribute(at.name))x.removeAttribute(at.name);
    for(const at of [...y.attributes])if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);
    const tag=x.tagName;
    if(tag==="INPUT"||tag==="TEXTAREA"){
      if(document.activeElement!==x&&y.hasAttribute("value")&&x.value!==y.getAttribute("value"))x.value=y.getAttribute("value");
      if(tag==="TEXTAREA")return;
    }
    if(tag==="DETAILS"&&!y.hasAttribute("open")&&x.open&&!x.hasAttribute("open")){}
    syncChildren(x,y);
    if(tag==="SELECT"){const sel=[...y.options].find(o=>o.selected);if(sel&&document.activeElement!==x)x.value=sel.value;}
  }
  function statusText(){return status==="on"?`${Object.keys(people).length} online`:status==="connecting"?"conectando…":status==="error"?"sem conexão":"desconectado";}

  function teamMinis(team,size=28){
    return (team||[]).map(m=>`<span class="ar7-mini" title="${esc(m.n)} Lv${m.lv}" style="--t:${typeColor(m.t?.[0])}">${m.img?`<img src="${esc(m.img)}" alt="" loading="lazy" width="${size}" height="${size}">`:`<i>${esc((m.n||"?").slice(0,1))}</i>`}</span>`).join("");
  }
  /* ---------- Lobby (repaginado): herói, modos, abas ---------- */
  const PX=(n,sz)=>window.hhArenaPix?window.hhArenaPix.svg(n,sz):"";
  let tab=(()=>{const t=ls.get("hh_arena_tab","sala");return ["sala","time","ranking","chat","ajustes"].includes(t)?t:"sala";})();
  let unread=0;
  const TABS=[["sala","people","Sala","Desafiar e assistir","#e0393e"],["time","ball","Meu time","Escalação","#e39a12"],["ranking","trophy","Ranking","Desafio Sem Fim","#c9961a"],["chat","chat","Chat","Conversa","#2f74d4"],["ajustes","gear","Ajustes","Sala e regras","#7a5ad0"]];
  const wideMq=matchMedia("(min-width:1100px)");
  wideMq.addEventListener?.("change",()=>{if(!B)render();});
  /* ---------- Aventura: Explorar e Chalé ---------- */
  function exploreCard(){
    const X=window.hhExplore;if(!X)return "";
    let st={},r=null,hp=0,mx=1;
    try{st=X.state;r=X.REGIONS[st.region];hp=Math.floor(X.hpNow());mx=X.maxHp();}catch(e){return "";}
    const pc=Math.round(100*hp/mx),inExp=st.exp&&st.exp.region===st.region;
    const area=inExp?r.areas.find(a=>a.id===st.exp.area):null;
    return `<article class="ar10-card ar10-explore ar8-frame" style="--c:${r?.color||"#3f9e57"}">
      <div class="ar10-cart" aria-hidden="true"><i class="ar9-ex-map"></i></div>
      <div class="ar10-ctxt"><small>${PX("compass",14)} Exploração · Elysius</small><h3>${esc(r?.name||"")}</h3>
        <p>${esc(r?.biome||"")} · Lv. ${r?.lv?.[0]}–${r?.lv?.[1]}</p>
        <p class="ar10-cnote">${area?`Expedição em andamento: <b>${esc(area.name)}</b>`:`${r?.areas?.length||0} áreas, chefes, clima e capturas`}</p>
        <span class="ar10-life" title="Vida do treinador para andar"><i style="width:${pc}%"></i><b>❤ ${hp}/${mx}</b></span></div>
      <button type="button" class="ar10-cta" data-ar="explore">${area?"Continuar":"Explorar"} ›</button>
    </article>`;
  }
  let chaletAsked=false;
  function chaletCard(){
    const H=window.hhChalet;if(!H)return "";
    const C=H.data||{},joined=!!window.hhMesa?.joined?.();
    if(joined&&!C.loaded&&!chaletAsked){chaletAsked=true;H.load().then(()=>render(true)).catch(()=>{});}
    const open_=joined&&C.unlocked&&C.state;
    const n=open_?C.state.residents.length:0;
    const ready=open_?C.state.plots.filter(p=>p&&Date.now()>=p.end).length:0;
    /* céu ao vivo de Brasília atrás da arte do chalé */
    let sky="";try{const A=H.api,k=A.skyAt(A.BRT().hf);sky=`--sky1:${k.top};--sky2:${k.bot};--dim:${k.dim.toFixed(2)};--glow:${Math.max(0,Math.min(1,(.86-k.dim)/.26)).toFixed(2)}`;}catch(e){}
    const S=open_?C.state:null,lvl=S?(["Chalé simples","Chalé reformado","Casa de campo"][S.level]||""):"";
    const trees=S?(S.trees||[]).filter(t=>t&&Date.now()>=t.next).length:0,free=S?S.plots.filter(p=>!p).length:0;
    const chips=open_?[[PX("bed",14),`${n} morador${n===1?"":"es"}`],ready?[PX("sprout",14),`${ready} pronto${ready>1?"s":""}`,"hot"]:[PX("sprout",14),`${free} canteiro${free===1?"":"s"} livre${free===1?"":"s"}`],trees?[PX("basket",14),`${trees} árvore${trees>1?"s":""} com fruto`,"hot"]:null].filter(Boolean)
      .map(([ic,t,h])=>`<span class="ar10-chip${h?" hot":""}">${ic}${t}</span>`).join(""):"";
    return `<article class="ar10-card ar10-chalet v2 ar8-frame" style="${sky}">
      <div class="ar10-cart" aria-hidden="true"><i class="ar10-chglow"></i></div>
      <div class="ar10-ctxt"><small>${PX("house",14)} Do grupo${lvl?` · ${lvl}`:""}</small><h3>Chalé</h3>
        <p>${open_?"Sítio, casa, horta e creche":!joined?"Entre na Mesa para ver o chalé do grupo":"Sítio, casa, horta e creche"}</p>
        ${open_?`<span class="ar10-chips">${chips}</span>`:""}</div>
      <button type="button" class="ar10-cta ${open_?"":"ghost"}" data-ar="chalet">${open_?"Entrar ›":!joined?"Ver ›":"Entrar ›"}</button>
    </article>`;
  }
  function fmtToggle(){
    const d=dblOn();
    return `<div class="ar10-fmt" role="group" aria-label="Formato das batalhas">
      <button type="button" class="${d?"":"on"}" data-ar="fmt" data-v="single" aria-pressed="${!d}"><span class="ar10-fico">${PX("single",54)}</span><span><b>Simples</b><small>1 Pokémon em campo</small></span>${d?"":`<i class="ar10-check">✓</i>`}</button>
      <button type="button" class="${d?"on":""}" data-ar="fmt" data-v="double" aria-pressed="${d}"><span class="ar10-fico">${PX("double",46)}</span><span><b>Dupla</b><small>2 em campo · área ×0,75</small></span>${d?`<i class="ar10-check">✓</i>`:""}</button>
    </div>`;
  }
  const secHead=(ico,title,hint,extra="")=>`<header class="ar10-head"><span class="ar10-hico">${PX(ico,22)}</span><div><h2>${title}</h2>${hint?`<small>${hint}</small>`:""}</div>${extra}</header>`;
  function lobbyView(){
    if(status==="error")return `<div class="ar10-grid2">${exploreCard()}${chaletCard()}</div><div class="ar7-card ar7-empty"><b>Não foi possível conectar à arena.</b><p>Confira a internet e tente de novo.</p><button type="button" class="ar7-btn primary" data-ar="retry">Tentar de novo</button></div>`;
    const list=Object.values(people).sort((a,b)=>(a.id===me.id?-1:b.id===me.id?1:a.name.localeCompare(b.name)));
    const others=list.filter(p=>p.id!==me.id);
    const battles={};
    const oldRuns=list.filter(p=>p.status==="survival"&&!p.battle&&p.id!==me.id);
    list.filter(p=>(p.status==="battle"||p.status==="survival")&&p.battle&&p.id!==me.id).forEach(p=>{battles[p.battle]=battles[p.battle]||{id:p.battle,players:[],names:p.names,solo:p.status==="survival",region:p.region,wave:p.wave};battles[p.battle].players.push(p.name);});
    const myTeam=teamPreview();
    const lead=myTeam[0];const leadMon=teamSource()[0];const leadImg=leadMon?localImg(leadMon):"";
    const bg=scene==="random"?"standard":scene;
    const best=Number(state.arenaSurvivalBest||0);
    const top=RANK.list?.[0];
    const nBattles=Object.keys(battles).length;
    const wide=wideMq.matches;
    const curTab=wide&&tab==="chat"?"sala":tab;
    if(curTab==="chat"||wide)unread=0;
    const counts={sala:others.length,chat:unread};
    const slots=teamSource();
    return `<div class="ar8"><div class="ar8-main">
    <section class="ar8-hero ar8-frame" style="background-image:linear-gradient(100deg,rgba(14,16,30,.82) 0%,rgba(14,16,30,.45) 50%,rgba(14,16,30,.08) 100%),url('assets/arenas/${esc(bg)}.png?v=20261214g2')">
      <div class="ar8-hero-me">
        <span class="ar8-avatar" style="--t:${typeColor(lead?.t?.[0])}">${leadImg?`<img src="${esc(leadImg)}" alt="">`:PX("ball",40)}</span>
        <div class="ar8-hero-txt">
          <small>Treinador</small>
          <b>${esc(me.name)}</b>
          <span class="ar8-pills"><span class="ar8-pill ${status==="on"?"on":""}"><i></i>${statusText()}</span><span class="ar8-pill">Sala <code>${esc(room)}</code></span><span class="ar8-pill gold">${PX("trophy",14)} Recorde ${best}</span></span>
        </div>
      </div>
      <div class="ar8-party" aria-label="Seu time">${Array.from({length:6},(_,i)=>{const p=slots[i];if(!p)return `<span class="ar8-slot empty">${PX("ball",22)}</span>`;const im=localImg(p);return `<span class="ar8-slot${i===0?" lead":""}" title="${esc(p.name)} • Lv. ${Number(p.level||1)}" style="--t:${typeColor(p.type1)}">${im?`<img src="${esc(im)}" alt="${esc(p.name)}">`:`<i>${esc((p.name||"?").slice(0,1))}</i>`}<small>Lv${Number(p.level||1)}</small></span>`;}).join("")}</div>
    </section>
    <nav class="ar10-jump" aria-label="Ir para">${[["ar10Aventura","compass","Aventura"],["ar10Batalhas","swords","Batalhas"],["ar10Cidades","city","Cidades"],["ar10Sala","people","Sala"],["ar10Rank","trophy","Ranking"]].map(([id,i,l])=>`<button type="button" data-ar="jump" data-v="${id}">${PX(i,16)}<span>${l}</span></button>`).join("")}</nav>
    ${outgoing?`<section class="ar7-card ar7-wait"><b>Desafio enviado para ${esc(people[outgoing.to]?.name||"…")}</b><small>${outgoing.dbl?"Dupla · ":""}${outgoing.format>=6?"time todo":`${outgoing.format} vs ${outgoing.format}`} · aguardando resposta</small><button type="button" class="ar7-btn" data-ar="cancel">Cancelar</button></section>`:""}
    <section class="ar10-sec" id="ar10Aventura">${secHead("compass","Aventura","Sair pelo mundo e cuidar dos Pokémon")}
      <div class="ar10-grid2">${exploreCard()}${chaletCard()}</div></section>
    <section class="ar10-sec" id="ar10Batalhas">${secHead("swords","Batalhas",`O formato vale para amigos, Desafio Sem Fim e cidades`)}
      ${fmtToggle()}
      <div class="ar10-grid2">
      <article class="ar10-mode friends ar8-frame">
        <span class="ar10-mico">${PX("swords",64)}</span>
        <div class="ar10-ctxt"><small>Multijogador</small><h3>Batalha entre amigos</h3>
          <p>${others.length?`<b>${others.length}</b> treinador${others.length>1?"es":""} na sala`:"Ninguém na sala ainda"}${nBattles?` · <b>${nBattles}</b> ao vivo`:""}</p></div>
        <div class="ar10-acts">${others.length?`<button type="button" class="ar7-btn primary" data-ar="jump" data-v="ar10Sala" data-tab="sala">⚔ Desafiar</button>`:`<button type="button" class="ar7-btn primary" data-ar="share">${PX("link",14)} Convidar</button>`}</div>
      </article>
      <article class="ar10-mode endless ar8-frame">
        <span class="ar10-mico">${PX("tower",56)}</span>
        <div class="ar10-ctxt"><small>Solo, sem parar: o campo continua de um andar para o outro</small><h3>Desafio Sem Fim</h3>
          <p>Recorde <b>${best}</b> · ${PX("refresh",14)} ${myAttempts("endless")}${top?` · líder <b>${esc(top.player)}</b> (${top.waves})`:""}</p>
          <p class="ar11-goal">${PX("trophy",14)} Prêmio na primeira vez no andar <b>${nextMile()}</b>: ₽ 2.000 e 1 Ultra Ball</p></div>
        <div class="ar10-acts"><button type="button" class="ar7-btn primary" data-ar="surv-start" ${myTeam.length?"":"disabled"}>▶ Começar</button><button type="button" class="ar7-btn" data-ar="rank-jump" data-v="endless" title="Ranking">${PX("trophy",18)}</button></div>
      </article></div>
    </section>
    ${citiesView(myTeam)}
    <section class="ar10-sec" id="ar10Sala">${secHead("people","Sala, time e ranking",`Sala <code>${esc(room)}</code> · ${statusText()}`,`<button type="button" class="ar10-share" data-ar="share">${PX("link",14)} Convidar</button>`)}
    <nav class="ar8-tabs" role="tablist" aria-label="Seções da arena">${TABS.filter(([k])=>!(wide&&k==="chat")).map(([k,ico,label,sub,col])=>`<button type="button" role="tab" aria-selected="${curTab===k}" class="ar8-tab${curTab===k?" on":""}" data-ar="tab" data-v="${k}" style="--nb:${col}"><span class="ar8-tab-ico">${PX(ico,22)}</span><span class="ar8-tab-txt"><b>${label}</b><small>${sub}</small></span>${counts[k]?`<i class="ar8-count">${counts[k]}</i>`:""}</button>`).join("")}</nav>
    <section class="ar8-panel" role="tabpanel" id="ar10Rank">${curTab==="sala"?roomTab(others,battles,myTeam,oldRuns):curTab==="time"?`<div class="ar8-sec"><h3>${PX("ball",22)} Seu time na arena</h3><p class="ar8-sub">Quem vai para as batalhas e para o Desafio Sem Fim. O primeiro começa a luta.</p>${teamEditor()}</div>`:curTab==="ranking"?rankTab():curTab==="chat"?chatTab():settingsTab()}</section>
    </section>
    </div>
    ${wide?`<aside class="ar8-side">${sideOnline(others)}${chatTab()}</aside>`:""}
    </div>`;
  }
  /* Desafios das cidades: cartões compactos, um por cidade */
  function citiesView(myTeam){
    const regions=Object.values(window.hhArenaSurvival?.REGIONS||{});
    if(!regions.length)return "";
    return `<section class="ar10-sec" id="ar10Cidades">${secHead("city","Desafios das cidades","Desafio Sem Fim de um tipo só, andar por andar")}
      <p class="ar10-rules"><span>${PX("star",14)} Rende PPg</span><span>${PX("bag",14)} Cura só com itens da sua Bolsa</span><span>${PX("heartbreak",14)} Golpes de cura rendem metade</span></p>
      <div class="ar10-cities">${regions.map(r=>{const best=regionBest(r.id),pct=Math.min(100,Math.round(100*best/Math.max(1,r.floors)));return `<article class="ar10-city ar8-frame" style="--t:${typeColor(r.type)};--td:${typeDark(r.type)};background-image:linear-gradient(180deg,rgba(14,10,8,.35),rgba(14,10,8,.92) 62%),url('assets/arenas/${esc(r.scene)}.png?v=20261214g2')">
        <div class="ar10-ctop"><span class="ar10-cico">${PX(r.icon,44)}</span><div><small>${esc(r.city)} · ${esc(r.typePt)}</small><h3>${esc(r.area)}</h3></div></div>
        <p>Lv ${r.minLv} → ${r.maxLv} · Guardião no andar ${r.floors}</p>
        <div class="ar10-depth" title="Seu recorde"><i style="width:${pct}%"></i><b>${best?`andar ${best}${best>=r.floors?" · 👑":""}`:"ainda não desceu"}</b></div>
        <div class="ar10-acts"><button type="button" class="ar7-btn primary" data-ar="region-start" data-v="${esc(r.id)}" ${myTeam.length?"":"disabled"}>⬇ Descer</button><button type="button" class="ar7-btn" data-ar="rank-jump" data-v="${esc(r.id)}" title="Ranking de ${esc(r.city)}">${PX("trophy",18)}</button><small>${PX("refresh",14)} ${myAttempts(r.id)}</small></div>
      </article>`;}).join("")}</div>
    </section>`;
  }
  function sideOnline(others){
    return `<div class="ar8-sec ar8-online"><h3>${PX("people",22)} Online agora <small>${others.length+1}</small></h3>
      <ul>${[{name:me.name,status:"me",team:teamPreview()},...others].map(p=>{const l=(p.team||[])[0];return `<li><span class="ar8-avatar xs" style="--t:${typeColor(l?.t?.[0])}">${l?.img?`<img src="${esc(l.img)}" alt="">`:PX("ball",18)}</span><b>${esc(p.name)}${p.status==="me"?" <small>(você)</small>":""}</b><i class="ar8-dot ${esc(p.status)}" title="${esc(p.status)}"></i></li>`;}).join("")}</ul></div>`;
  }
  function roomTab(others,battles,myTeam,oldRuns=[]){
    const watchers={};Object.values(people).filter(p=>p.status==="watch").forEach(p=>{watchers[p.battle]=(watchers[p.battle]||0)+1;});
    const badge=p=>p.status==="battle"?`${PX("swords",14)} em batalha${p.vs?` com ${esc(p.vs)}`:""}`:p.status==="watch"?`${PX("eye",14)} assistindo`:p.status==="explore"?`${PX("compass",14)} explorando`:p.status==="survival"?(p.region&&REG(p.region)?`${PX("abyss",14)} ${esc(REG(p.region).area)} · andar ${Number(p.wave)||1}`:`${PX("tower",14)} Desafio Sem Fim · andar ${Number(p.wave)||1}`):"● disponível";
    return `<div class="ar8-sec">
      <h3>${PX("people",24)} Treinadores na sala <small>${others.length}</small></h3>
      ${others.length?`<ul class="ar8-people">${others.map(p=>{const l=(p.team||[])[0];return `<li class="ar8-person ${esc(p.status)}">
        <span class="ar8-avatar sm" style="--t:${typeColor(l?.t?.[0])}">${l?.img?`<img src="${esc(l.img)}" alt="">`:PX("ball",28)}</span>
        <div class="ar8-person-txt"><b>${esc(p.name)}</b><span class="ar7-badge ${esc(p.status)}">${badge(p)}</span><span class="ar7-minis">${teamMinis(p.team,26)}</span></div>
        ${p.status==="idle"&&!outgoing&&myTeam.length?`<div class="ar7-formats" role="group" aria-label="Desafiar ${esc(p.name)}">
          <button type="button" class="ar7-btn primary ar7-ch-main" data-ar="challenge" data-to="${esc(p.id)}" data-format="6">⚔ Desafiar <small>time todo</small></button>
          <button type="button" class="ar7-btn" data-ar="challenge" data-to="${esc(p.id)}" data-format="3">3 vs 3</button>
          ${dblOn()?`<button type="button" class="ar7-btn" data-ar="challenge" data-to="${esc(p.id)}" data-format="2">2 vs 2</button>`:`<button type="button" class="ar7-btn" data-ar="challenge" data-to="${esc(p.id)}" data-format="1">1 vs 1</button>`}<button type="button" class="ar7-btn" data-ar="card" data-v="${esc(p.id)}">Ver cartão</button></div>`:`<div class="ar7-ch-acts"><button type="button" class="ar7-btn" data-ar="card" data-v="${esc(p.id)}">Ver cartão</button></div>`}
      </li>`;}).join("")}</ul>`:`<div class="ar8-empty">${PX("people",48)}<p>${status==="on"?"Ninguém mais nesta sala ainda.":"Conectando…"}</p>${status==="on"?`<button type="button" class="ar7-btn primary" data-ar="share">${PX("link",14)} Mandar convite</button>`:""}</div>`}
    </div>
    <div class="ar8-sec">
      <h3>${PX("eye",24)} Batalhas ao vivo <small>${Object.keys(battles).length}</small></h3>
      ${Object.keys(battles).length?`<ul class="ar7-battles">${Object.values(battles).map(b=>`<li><span>${b.solo?`${b.region&&REG(b.region)?PX("abyss",14):PX("tower",14)} <b>${esc(b.players[0]||"?")}</b> <small>${b.region&&REG(b.region)?`${esc(REG(b.region).area)} · andar ${Number(b.wave)||1}`:`Desafio Sem Fim · andar ${Number(b.wave)||1}`}</small>`:`<b>${esc(b.names?.p1||b.players[0]||"?")}</b> <i class="ar8-vs">VS</i> <b>${esc(b.names?.p2||b.players[1]||"?")}</b>`}${watchers[b.id]?` <small>👁 ${watchers[b.id]}</small>`:""}</span>
        <button type="button" class="ar7-btn" data-ar="watch" data-id="${esc(b.id)}" data-p1="${esc(b.names?.p1||"")}" data-p2="${esc(b.names?.p2||"")}">👁 Assistir</button></li>`).join("")}</ul>`:oldRuns.length?"":`<p class="ar7-empty-text">Nenhuma batalha agora. Quando alguém lutar, aparece aqui para assistir.</p>`}
      ${oldRuns.length?`<ul class="ar7-battles ar9-oldruns">${oldRuns.map(p=>`<li><span>${p.region&&REG(p.region)?PX("abyss",14):PX("tower",14)} <b>${esc(p.name)}</b> <small>${p.region&&REG(p.region)?`${esc(REG(p.region).area)} · andar ${Number(p.wave)||1}`:`Desafio Sem Fim · andar ${Number(p.wave)||1}`}</small></span>
        <small class="ar9-oldtag">versão antiga da ficha: peça para atualizar a página (depois da corrida) para poder assistir</small></li>`).join("")}</ul>`:""}
    </div>`;
  }
  function rankTab(){
    const list=RANK.list,reg=RANK.mode!=="endless"?REG(RANK.mode):null;
    const best=reg?regionBest(reg.id):Number(state.arenaSurvivalBest||0);
    const unit=n=>reg?`andar${n===1?"":"es"}`:`andar${n===1?"":"es"}`;
    const me_=playerKey();
    const regions=Object.values(window.hhArenaSurvival?.REGIONS||{});
    const lead=list?.[0]?.waves||1;
    const myIdx=list?list.findIndex(r=>r.player_key===me_):-1;
    const above=myIdx>0?list[myIdx-1]:null;
    const medal=i=>i===0?"🥇":i===1?"🥈":i===2?"🥉":"";
    const face=r=>{const im=(r.team||[]).find(t=>t.img)?.img;return im?`<img src="${esc(im)}" alt="">`:PX("ball",26);};
    const mine=myIdx>=0?`<div class="ar10-mine"><span class="ar10-pos">#${myIdx+1}</span><div><b>Sua posição</b><small>${myIdx===0?"Você lidera! 👑":`Faltam <b>${(above.waves-list[myIdx].waves)+1}</b> ${unit(2)} para passar ${esc(above.player)}`}</small></div><strong>${list[myIdx].waves}<small> ${unit(list[myIdx].waves)}</small></strong></div>`
      :`<div class="ar10-mine none"><span class="ar10-pos">—</span><div><b>Você ainda não está no ranking</b><small>Seu recorde aqui: ${best} ${unit(best)}. Termine uma ${reg?"descida":"corrida"} para entrar.</small></div></div>`;
    return `<div class="ar8-sec ar8-rank ar10-rank">
      <div class="ar8-rank-top"><h3>${PX("trophy",24)} Ranking</h3><button type="button" class="ar7-link" data-ar="rank-reload">atualizar</button></div>
      <div class="ar10-rmodes" role="tablist" aria-label="Modo do ranking"><button type="button" role="tab" aria-selected="${!reg}" class="${!reg?"on":""}" data-ar="rank-mode" data-v="endless">${PX("tower",20)}<span>Sem Fim</span></button>${regions.map(x=>`<button type="button" role="tab" aria-selected="${reg?.id===x.id}" class="${reg?.id===x.id?"on":""}" data-ar="rank-mode" data-v="${esc(x.id)}" style="--t:${typeColor(x.type)}">${PX(x.icon,20)}<span>${esc(x.city)}</span></button>`).join("")}</div>
      <p class="ar8-sub">${reg?`<b>${esc(reg.area)}</b>: quem desceu mais fundo.`:"<b>Desafio Sem Fim</b>: quem venceu mais andares seguidos."} Conta a melhor ${reg?"descida":"corrida"} de cada treinador.</p>
      ${RANK.loading&&!list?`<p class="ar7-empty-text">Carregando…</p>`:RANK.error&&!list?`<p class="ar7-empty-text">${esc(RANK.error)}</p>`:!list||!list.length?`<div class="ar8-empty">${PX("tower",40)}<p>Ninguém no ranking ainda. Seja o primeiro!</p></div>`:`
      ${mine}
      <ol class="ar10-board">${list.map((r,i)=>`<li class="${r.player_key===me_?"me":""} ${i<3?"top t"+(i+1):""}">
        <span class="ar10-rpos">${medal(i)||i+1}</span>
        <span class="ar10-rface">${face(r)}</span>
        <span class="ar10-rname"><b>${esc(r.player)}${r.player_key===me_?" <em>você</em>":""}</b><small>${(r.team||[]).slice(0,6).map(t=>esc(t.n)).join(" · ")}${r.last_foe?` · caiu para ${esc(r.last_foe)}`:""}</small>
          <i class="ar10-rbar"><em style="width:${Math.max(4,Math.round(100*r.waves/lead))}%"></em></i></span>
        <span class="ar10-rscore"><b>${r.waves}</b><small>${unit(r.waves)}</small>${RANK.tries?.get(r.player_key)?`<small>${PX("refresh",12)} ${RANK.tries.get(r.player_key)}</small>`:""}</span></li>`).join("")}</ol>`}
    </div>`;
  }
  function chatTab(){
    return `<div class="ar8-sec ar7-chat">
      <h3>${PX("chat",24)} Chat da sala</h3>
      <div class="ar7-chat-list" aria-live="polite">${chat.length?chat.map(c=>`<p class="${c.name===me.name?"mine":""}"><b>${esc(c.name)}</b><span>${esc(c.text)}</span></p>`).join(""):`<p class="ar7-empty-text">Diga oi! 👋</p>`}</div>
      <form class="ar7-chat-form" data-ar-form="chat"><input id="ar7Chat" maxlength="160" placeholder="Mensagem…" autocomplete="off"><button type="submit" class="ar7-btn primary">Enviar</button></form>
    </div>`;
  }
  function settingsTab(){
    return `<div class="ar8-sec">
      <h3>${PX("gear",24)} Ajustes</h3>
      <div class="ar7-me-row">
        <label class="ar7-field-label">Nome do treinador <small>(o mesmo do Trainer Card)</small><input id="ar7Name" maxlength="24" value="${esc(me.name)}" autocomplete="off"></label>
        <label class="ar7-field-label">Sala<span class="ar7-room"><input id="ar7Room" maxlength="24" value="${esc(room)}" autocomplete="off" spellcheck="false"><button type="button" class="ar7-btn" data-ar="room">Entrar</button></span></label>
      </div>
      <p class="ar7-hint">Use uma sala com nome próprio (ex.: <code>mesa-do-nando</code>) para jogar só com seus amigos, e mande o <button type="button" class="ar7-link" data-ar="share">convite 🔗</button>. A batalha não altera a ficha: todos começam com HP cheio.</p>
      <div class="ar7-dmg-pick"><small>⚔ Dano por Qualidade (QD): o Poder do golpe define quantos dados; a Qualidade do seu ATK/SP.ATK contra a DEF/SP.DEF do alvo define o dado (d4 a d20). ×2 dá +1 dado e +1 degrau, ×4 dá +2 e +2 (resistências tiram do mesmo jeito); STAB +1 dado da QD; nível÷5 fixo. O botão de cada golpe já mostra os dados contra o rival atual.</small></div>
      <div class="ar7-scenes-head"><small>Ambiente das suas batalhas:</small><b>${scene==="random"?"Aleatório":esc(sceneLabel(scene))}</b></div>
      <div class="ar7-scenes" role="radiogroup" aria-label="Ambiente da batalha">
        <button type="button" role="radio" aria-checked="${scene==="random"}" class="ar7-scene rnd${scene==="random"?" on":""}" data-ar="scene" data-v="random"><i>🎲</i><b>Aleatório</b></button>
        ${SCENES.map(x=>`<button type="button" role="radio" aria-checked="${x.v===scene}" class="ar7-scene${x.v===scene?" on":""}" data-ar="scene" data-v="${esc(x.v)}"><i style="background-image:url('assets/arenas/${esc(x.v)}.png?v=20261214g2')"></i><b>${esc(x.label)}</b></button>`).join("")}
      </div>
    </div>`;
  }
  let pickOpen=false;
  function teamEditor(){
    const team=teamSource(),custom=pickIds().length>0;
    const ids=new Set(team.map(p=>String(p.id)));
    const rest=state.pokemon.filter(p=>!ids.has(String(p.id)));
    const face=p=>{const img=localImg(p);return img?`<img src="${esc(img)}" alt="" width="44" height="44" loading="lazy">`:`<i>${esc((p.name||"?").slice(0,1))}</i>`;};
    return `<div class="ar7-pick">
      <div class="ar7-pick-head"><small>Seu time na arena <b>${team.length}/6</b> ${custom?"· escolhido por você":"· Equipe da ficha"}</small>
        ${custom?`<button type="button" class="ar7-link" data-ar="pick-reset">Usar a Equipe da ficha</button>`:""}</div>
      ${team.length?`<ol class="ar7-pick-list">${team.map((p,i)=>`<li class="${i===0?"lead":""}" style="--t:${typeColor(p.type1)}">
        <span class="ar7-pick-face">${face(p)}</span>
        <span class="ar7-pick-name"><b>${esc(p.name)}</b><small>${i===0?"Começa a luta":`#${i+1}`} · Lv${Number(p.level||1)}</small></span>
        <span class="ar7-pick-acts">
          ${i>0?`<button type="button" data-ar="pick-lead" data-id="${esc(String(p.id))}" title="Começar com ${esc(p.name)}" aria-label="Começar com ${esc(p.name)}">★</button><button type="button" data-ar="pick-left" data-id="${esc(String(p.id))}" title="Subir na ordem" aria-label="Subir ${esc(p.name)} na ordem">▲</button>`:""}
          <button type="button" data-ar="pick-del" data-id="${esc(String(p.id))}" title="Tirar do time" aria-label="Tirar ${esc(p.name)} do time">✕</button>
        </span></li>`).join("")}</ol>`:`<p class="ar7-empty-text">Nenhum Pokémon no time. Adicione abaixo.</p>`}
      ${rest.length?`<button type="button" class="ar7-btn ar7-pick-more" data-ar="pick-more" aria-expanded="${pickOpen}">${pickOpen?"Fechar lista":"＋ Adicionar Pokémon da ficha"}</button>
      ${pickOpen?`<div class="ar7-pick-pool">${rest.map(p=>`<button type="button" data-ar="pick-add" data-id="${esc(String(p.id))}" ${team.length>=6?"disabled":""} title="Adicionar ${esc(p.name)}">${face(p)}<span>${esc(p.name)}</span><small>${p.storageGroup==="team"?"Equipe":"Caixa"}</small></button>`).join("")}</div>`:""}`:""}
    </div>`;
  }
  /* ---------- Desafio Sem Fim ---------- */
  async function loadRank(force){
    if(RANK.loading||(!force&&RANK.list&&Date.now()-(RANK.at||0)<60000))return;
    RANK.loading=true;RANK.error="";render();
    try{
      await loadSb();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      const mode=RANK.mode;
      const [{data,error},stats]=await Promise.all([
        sb.from("arena_survival_ranking").select("player,player_key,waves,team,damage_mode,last_foe,created_at,mode").eq("mode",mode).gt("waves",0).order("waves",{ascending:false}).order("created_at",{ascending:true}).limit(300),
        sb.from("arena_survival_stats").select("player_key,attempts").eq("mode",mode).limit(1000)]);
      if(error)throw error;
      if(mode!==RANK.mode){RANK.loading=false;return;}
      RANK.tries=new Map((stats?.data||[]).map(x=>[x.player_key,Number(x.attempts||0)]));
      const seen=new Set(),out=[];
      for(const r of data||[]){if(seen.has(r.player_key))continue;seen.add(r.player_key);out.push(r);if(out.length>=20)break;}
      RANK.list=out;RANK.at=Date.now();
    }catch(e){RANK.error="Não consegui carregar o ranking agora.";}
    RANK.loading=false;render();
  }
  async function startRun(regionId){
    if(B||!SURV())return;
    const region=regionId?REG(regionId):null;
    if(regionId&&!region)return;
    toast(region?`Descendo para o ${region.area}…`:"Preparando o Desafio Sem Fim…");
    const team=await buildTeam(6);
    if(!team.length){toast("Monte um time primeiro.");return;}
    RUN={wave:0,team,hp:team.map(m=>({hp:Math.max(1,Number(m.maxHp||1)),maxHp:Math.max(1,Number(m.maxHp||1)),fainted:false})),train:0,dmg:dmgMode,cleared:0,done:false,
      region,mode:region?region.id:"endless",ppg:{},lastGains:[],dbl:dblOn()};
    RUN.id="run-"+uidShort();openRunCh();
    state.arenaAttempts=state.arenaAttempts||{};
    state.arenaAttempts[RUN.mode]=myAttempts(RUN.mode)+1;RUN.attempt=state.arenaAttempts[RUN.mode];
    try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}
    nextWave();
  }
  /* ---------- Corrida ao vivo: quem está na sala pode assistir ---------- */
  function runSubtitle(){
    if(!RUN)return "";
    return RUN.region?`⛰ ${RUN.region.area} · Andar ${RUN.wave} · ${RUN.waveInfo?.depth||RUN.wave*40} m${RUN.waveInfo?.boss?" · GUARDIÃO":RUN.waveInfo?.elite?" · Montanhista":""} · ${RUN.attempt||1}ª tentativa`
      :`🗼 Desafio Sem Fim · Andar ${RUN.wave} · ${RUN.attempt||1}ª tentativa`;
  }
  function runStartPayload(){
    return {teams:B.teams,state:pub(B.state),names:B.names,looks:{p1:meuLook(),p2:lookOk(RUN.wild?.look)},format:6,arena:B.arena,dmg:B.dmg,fresh:!RUN.wild,sub:RUN.wild?"":runSubtitle()};
  }
  function openRunCh(){
    if(!sb||!RUN)return;
    try{
      const ch=sb.channel("hh-arena-b:"+RUN.id,{config:{presence:{key:me.id},broadcast:{self:false}}});
      ch.on("broadcast",{event:"sync"},({payload})=>{if(jaTem(payload))return;if(B?.solo&&B.state&&RUN?.ch===ch){send(ch,"start",runStartPayload());if(!payload?.have)mandaHist(ch);shareArt();}});
      ch.on("broadcast",{event:"emote"},({payload})=>showEmote(payload));
      ch.on("broadcast",{event:"say"},({payload})=>ouve(payload));
      ch.on("presence",{event:"sync"},()=>{if(B?.solo){leSala(Object.values(ch.presenceState()).map(a=>a[a.length-1]));render();}});
      ch.subscribe(st=>{if(st==="SUBSCRIBED"){ch.track({id:me.id,name:me.name,role:"p1"});track();}});
      RUN.ch=ch;battleCh=ch;
    }catch(e){}
  }
  function closeRunCh(){
    const ch=RUN?.ch;if(!ch)return;
    RUN.ch=null;if(battleCh===ch)battleCh=null;
    setTimeout(()=>{try{sb?.removeChannel(ch);}catch(e){}},800);
  }
  /* Desafio Sem Fim: a batalha é uma só. A cada andar só o oponente muda. */
  const PRIZE_EVERY=3,MILE_EVERY=10,MILE_MONEY=2000;
  const refLevel=()=>Math.round(RUN.team.reduce((x,m)=>x+Number(m.level||1),0)/RUN.team.length);
  const FLOOR_WAIT=25000;
  /* o andar chega ou avisa que não veio: nunca fica carregando para sempre */
  const inTime=p=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error("tempo")),FLOOR_WAIT);})]).finally(()=>clearTimeout(t));};
  const makeFloor=n=>RUN.region?SURV().makeRegionWave(RUN.region.id,n,{min:RUN.dbl?2:1}):SURV().makeWave(n,refLevel(),{min:RUN.dbl?2:1});
  const fetchFloor=n=>{const a=RUN.ahead?.n===n?RUN.ahead.p:null;return inTime(a?a.catch(()=>makeFloor(n)):makeFloor(n));};
  const floorName=(w,n)=>`${w.boss?"Chefe do andar":w.elite?"Elite do andar":"Andar"} ${n}`;
  // já busca o próximo oponente durante a luta, para ele chegar sem espera
  function prepareNext(){if(!RUN||RUN.wild)return;const n=RUN.wave+1,p=makeFloor(n);p.catch(()=>{});RUN.ahead={n,p};}
  /* Marco: a primeira vez que o jogador chega nos andares 10, 20, 30… */
  const milesOf=()=>state.arenaMilestones=state.arenaMilestones&&typeof state.arenaMilestones==="object"?state.arenaMilestones:{};
  const nextMile=()=>{let n=MILE_EVERY;const M=milesOf();while(M[n])n+=MILE_EVERY;return n;};
  function milestone(n){
    if(!RUN||RUN.region||n%MILE_EVERY||milesOf()[n])return;
    milesOf()[n]=Date.now();
    const t=ensureTrainerData();t.money=Math.max(0,Number(t.money||0)+MILE_MONEY);
    try{if(!window.hhItemsUI.addOfficial("ultra-ball",1))throw 0;}catch(e){state.combatBag=state.combatBag||{};state.combatBag["ultra-ball"]=Number(state.combatBag["ultra-ball"]||0)+1;}
    try{saveState();}catch(e){}
    setTimeout(()=>{try{renderAll();}catch(e){}},60);
    const el=document.createElement("div");el.className="ar11-mile";el.setAttribute("role","status");
    el.innerHTML=`<div><span>${PX("trophy",64)}</span><small>Primeira vez aqui</small><b>Andar ${n}</b><p><span>₽ ${MILE_MONEY.toLocaleString("pt-BR")}</span><span><img src="${esc(itemImg("ultra-ball"))}" alt="" width="34" height="34">1 Ultra Ball</span></p><em>Já está na sua Mochila. Próximo prêmio no andar ${nextMile()}.</em></div>`;
    document.body.appendChild(el);sfx("level");buzz([30,50,30,50,80]);
    const bye=()=>{el.classList.add("out");setTimeout(()=>el.remove(),300);};el.addEventListener("click",bye);setTimeout(bye,5200);
  }
  async function nextFloor(){
    if(!RUN||RUN.over||RUN.loading||!B?.state||B.state.phase!=="clear")return;
    const run=RUN,bt=B,n=RUN.wave+1;RUN.loading=true;RUN.prize=false;RUN.error="";render(true);
    let wave;
    try{wave=await fetchFloor(n);}
    catch(e){if(RUN===run){RUN.loading=false;RUN.ahead=null;RUN.error="A PokéAPI não respondeu.";render(true);}return;}
    if(RUN!==run||B!==bt||RUN.over)return;
    RUN.wave=n;RUN.waveInfo=wave;RUN.loading=false;RUN.done=false;RUN.ahead=null;
    milestone(n);
    engine.reinforce(B.state,{team:wave.team,name:floorName(wave,n)});
    B.names={p1:me.name,p2:B.state.sides.p2.name};
    broadcastState();track();prepareNext();
  }
  /* oponente caiu: guarda o andar e segue; prêmio a cada 3 */
  function onFloorClear(){
    RUN.done=true;RUN.cleared=RUN.wave;
    RUN.hp=B.state.sides.p1.team.map(t=>({hp:t.hp,maxHp:t.maxHp,fainted:t.fainted}));
    if(RUN.cleared>Number(state.arenaSurvivalBest||0)){state.arenaSurvivalBest=RUN.cleared;saveNow();}
    if(RUN.cleared%PRIZE_EVERY===0){RUN.prize=true;sfx("page");}
    else setTimeout(nextFloor,700);
  }
  async function nextWave(){
    RUN.wave++;RUN.done=false;RUN.error="";RUN.lastGains=[];
    const region=RUN.region;
    B={id:"solo-"+uidShort(),role:"p1",host:true,solo:true,arena:region?region.scene:pickScene(scene),dmg:RUN.dmg,format:6,names:{p1:me.name,p2:"Andar "+RUN.wave},state:null,teams:null,pendingTeams:{},specs:{},queue:[],playing:false,log:[],chosen:false,sel:{}};
    for(const k in lastHp)delete lastHp[k];
    sfx("page");render();track();
    let wave;
    const run=RUN,bt=B;
    try{wave=await fetchFloor(RUN.wave);}
    catch(e){if(RUN===run&&B===bt){RUN.ahead=null;RUN.error="A PokéAPI não respondeu.";render();}return;}
    if(RUN!==run||B!==bt)return;
    RUN.ahead=null;
    RUN.waveInfo=wave;
    const alive=RUN.team.map((m,i)=>i).filter(i=>!RUN.hp[i].fainted);
    RUN.alive=alive;
    const foeName=region?`${wave.label} · Andar ${RUN.wave}`:floorName(wave,RUN.wave);
    B.done=new Set();
    B.state=engine.newBattle({id:B.id,format:6,damage:RUN.dmg,endless:!region,slots:RUN.dbl&&alive.length>=2&&wave.team.length>=2?2:1,
      // no desafio da cidade, golpes e abilities curam só metade
      p1:{id:me.id,name:me.name,team:alive.map(i=>RUN.team[i]),items:true,healMult:region?.5:1},
      p2:{id:"cpu",name:foeName,team:wave.team}});
    // HP que sobrou dos andares anteriores
    alive.forEach((ri,j)=>{const st=B.state.sides.p1.team[j];st.hp=Math.min(st.maxHp,RUN.hp[ri].hp);});
    B.teams=B.state.teams;B.names={p1:me.name,p2:B.state.sides.p2.name};B.started=true;
    applyState(pub(B.state),true);
    if(RUN.ch){battleCh=RUN.ch;send(RUN.ch,"start",runStartPayload());}
    B.state.events=[];track();prepareNext();
  }
  const saveNow=()=>{try{(typeof debouncedSave==="function"?debouncedSave:saveState)();}catch(e){}};
  /* PPg (regra 17): quem lutou no andar ganha 1 (selvagem), 2 (Montanhista)
     ou 3 (Guardião). Nada se o Pokémon está 10+ níveis acima do rival. */
  function awardPpg(){
    const info=RUN.waveInfo,st=B.state;if(!info||!st)return;
    const gains=[],shareGains=new Map();
    RUN.alive.forEach((ri,j)=>{
      const t=st.sides.p1.team[j];if(!t?.part)return;
      const m=RUN.team[ri];
      const p=state.pokemon.find(x=>String(x.id)===String(m.fid));
      if(Number(m.level||1)-info.level>=10){
        // não ganha PPg, mas sempre passa 1 PPg inteiro para quem segura o Exp. Share
        let passed=0;
        try{for(const h of (state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team"&&String(x.id)!==String(m.fid)&&/^exp\.?\s*share$/i.test(String(x.heldItem||"").trim()))){
          const before=Math.max(0,Number(h.currentPpg||0));h.currentPpg=Math.min(15,before+1);const add=h.currentPpg-before;passed+=add;
          const g=shareGains.get(h.id)||{m:{name:h.name,img:(typeof displayPokemonImage==="function"?displayPokemonImage(h):"")||""},n:0,share:true};
          g.n+=add;g.total=h.currentPpg;g.max=h.currentPpg>=15;g.half=!!h.ppgShareHalf;shareGains.set(h.id,g);RUN.ppg[h.id]=(RUN.ppg[h.id]||0)+add;
        }}catch(e){console.error(e);}
        gains.push({ri,m:{name:m.name,img:m.img},n:0,total:Number(p?.currentPpg||0),why:passed?`nível bem acima · passou 1 PPg pelo Exp. Share`:"nível bem acima do rival"});return;
      }
      if(!p)return;
      const before=Math.max(0,Number(p.currentPpg||0)),after=Math.min(15,before+info.ppg+(window.hhItensUso?.sorte(p,info.ppg)||0));
      p.currentPpg=after;RUN.ppg[m.fid]=(RUN.ppg[m.fid]||0)+(after-before);
      gains.push({ri,m:{name:m.name,img:m.img},n:after-before,total:after,max:after>=15});
      // Exp. Share: quem segura (na Equipe) recebe metade do que a luta vale, mesmo se a reserva de quem lutou já está cheia
      try{for(const x of (window.hhPpg?.expShareList?.(p,info.ppg)||[])){
        const g=shareGains.get(x.p.id)||{m:{name:x.p.name,img:(typeof displayPokemonImage==="function"?displayPokemonImage(x.p):"")||""},n:0,share:true};
        g.n+=x.add;g.total=x.total;g.max=x.total>=15;g.half=x.half;shareGains.set(x.p.id,g);
        RUN.ppg[x.p.id]=(RUN.ppg[x.p.id]||0)+x.add;
      }}catch(e){console.error(e);}
    });
    shareGains.forEach(g=>gains.push(g));
    RUN.lastGains=gains;
    saveNow();
    try{if(typeof renderAll==="function")setTimeout(()=>{try{renderAll();}catch(e){}},50);}catch(e){}
  }
  function onWaveEnd(){
    if(RUN.wild){wildEnd();return;}
    RUN.done=true;
    const st=B.state||null;
    if(B.view.winner==="p1"){
      RUN.cleared=RUN.wave;
      // guarda o HP que sobrou
      if(st)RUN.alive.forEach((ri,j)=>{const t=st.sides.p1.team[j];RUN.hp[ri]={hp:t.hp,maxHp:t.maxHp,fainted:t.fainted};});
      if(RUN.region){
        awardPpg();
        const id=RUN.region.id;state.arenaRegionBest=state.arenaRegionBest||{};
        if(RUN.cleared>regionBest(id)){state.arenaRegionBest[id]=RUN.cleared;saveNow();}
      }else{
        if(RUN.cleared>Number(state.arenaSurvivalBest||0)){state.arenaSurvivalBest=RUN.cleared;saveNow();}
      }
      if(RUN.hp.every(h=>h.fainted))endRun();
    }else{
      // os dois últimos caíram juntos: o andar conta
      if(!RUN.region&&st?.sides.p2.team.every(t=>t.fainted))RUN.cleared=RUN.wave;
      endRun();
    }
  }
  function endRun(reason){
    if(!RUN||RUN.recorded)return;
    RUN.recorded=true;RUN.over=true;
    if(RUN.ch)send(RUN.ch,"runend",{text:`${me.name} terminou a corrida: ${RUN.cleared} andar(es) vencido(s).`});
    const foe=B?.teams?.p2?.[B?.state?.sides?.p2?.active||0]?.name||"";
    if(!RUN.region&&RUN.cleared>Number(state.arenaSurvivalBest||0)){state.arenaSurvivalBest=RUN.cleared;}
    saveNow();
    // toda corrida conta como tentativa no banco (as de 0 não aparecem no pódio)
    saveRank({waves:RUN.cleared,foe:reason?"":foe,quiet:RUN.cleared<1});
  }
  async function saveRank({waves,foe,quiet}){
    const run=RUN;if(!run)return;
    // artes enviadas na ficha (imagem embutida) viram uma miniatura de 56px
    const team=[];
    for(const m of run.team.slice(0,6)){
      let img=String(m.img||"");
      if(/^https?:/.test(img)&&img.length<300){}
      else if(img.startsWith("data:")){img=await compactImage(img,56);if(img.length>12000)img="";}
      else img="";
      team.push({n:String(m.name).slice(0,30),lv:Number(m.level||1),img});
    }
    const dmg=run.dmg==="matrix"?"matrix":"classic";
    try{
      await loadSb();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      const row={player:String(me.name||"Treinador").slice(0,24)||"Treinador",player_key:playerKey().slice(0,64),waves:Math.max(0,Math.min(999,Number(waves)||0)),team,damage_mode:dmg,last_foe:String(foe||"").slice(0,40)||null,mode:run.mode||"endless"};
      let {error}=await sb.from("arena_survival_ranking").insert(row);
      // se o banco recusar (ex.: fotos grandes demais), tenta de novo só com os links
      if(error){row.team=team.map(t=>({...t,img:/^https?:/.test(t.img||"")?t.img:""}));({error}=await sb.from("arena_survival_ranking").insert(row));}
      if(error)throw error;
      if(!quiet)toast("Corrida registrada no ranking!");RANK.at=0;if(RANK.mode===(run.mode||"endless"))loadRank(true);
    }catch(e){if(!quiet)toast("Não consegui salvar no ranking.");}
  }
  /* ---------- Modo Exploração: batalha contra um Pokémon selvagem ----------
     O Modo Exploração chama hhArena.wild({foe,scene,area,teamHp,onBall,onEnd}).
     O time é a Equipe da ficha com o HP que sobrou da expedição. Vencer dá
     1 PPg (regra 17, com Exp. Share); a Poké Ball gasta a ação e abre a
     captura da exploração com o HP e o status atuais do selvagem. */
  async function startWild(opt){
    if(opt.vivo)try{await loadSb();sb=sb||window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false,autoRefreshToken:false}});}catch(e){}
    if(B){toast("Termine a batalha da Arena antes de explorar.");return false;}
    if(!engine){toast("A Arena ainda está carregando.");return false;}
    const team=opt.time||await buildTeam(opt.max>=1&&opt.max<6?opt.max:6);
    if(!team.length){toast("Coloque Pokémon na Equipe primeiro.");return false;}
    opt.fromHub=!root.hidden;
    const th=opt.teamHp||{};
    // quem foi escolhido no encontro entra primeiro
    {const k=opt.primeiro?team.findIndex(m=>m.fid===String(opt.primeiro)):-1;if(k>0&&!th[team[k].fid]?.fainted)team.unshift(...team.splice(k,1));}
    RUN={wild:opt,wave:1,team,hp:team.map(m=>{const mx=Math.max(1,Number(m.maxHp||1));const h=th[m.fid];return h?{hp:Math.max(0,Math.min(mx,Math.round(mx*h.pct))),maxHp:mx,fainted:!!h.fainted||h.pct<=0}:{hp:mx,maxHp:mx,fainted:false};}),
      train:0,dmg:dmgMode,cleared:0,done:false,region:null,mode:"wild",ppg:{},lastGains:[],attempt:0};
    const alive=RUN.team.map((m,i)=>i).filter(i=>!RUN.hp[i].fainted);
    if(!alive.length){RUN=null;toast("Todo o time está desmaiado.");return false;}
    RUN.alive=alive;const foes=opt.foes?.length?opt.foes:[opt.foe],rival=opt.trainer||(opt.raid?`${opt.foe.name} da raid`:`${opt.foe.name} selvagem`);RUN.waveInfo={level:Math.max(...foes.map(f=>Number(f.level||1))),ppg:opt.trainer||opt.raid?2:1};
    root.hidden=false;document.body.classList.add("ar7-open");
    B={id:"wild-"+uidShort(),role:"p1",host:true,solo:true,arena:sceneOk(opt.scene)?opt.scene:"standard",dmg:RUN.dmg,format:6,names:{p1:me.name,p2:rival},state:null,teams:null,pendingTeams:{},specs:{},queue:[],playing:false,log:[],chosen:false,sel:{}};
    root.querySelectorAll(".ar7-turnban").forEach(q=>q.remove());for(const k in lastHp)delete lastHp[k];
    B.state=engine.newBattle({id:B.id,format:6,damage:RUN.dmg,deep:B.arena==="ocean",horda:!!opt.horda&&foes.length>1,slots:opt.dbl&&alive.length>1&&foes.length>1?2:1,
      p1:{id:me.id,name:me.name,team:alive.map(i=>RUN.team[i]),items:true},
      p2:{id:"cpu",name:rival,team:foes,items:!!opt.bolsa}});
    alive.forEach((ri,j)=>{const st=B.state.sides.p1.team[j];st.hp=Math.min(st.maxHp,RUN.hp[ri].hp);for(const k in opt.boost||{})st.persist[k]=(st.persist[k]||0)+1;});
    if(opt.weather&&["rain","sun","snow","sand"].includes(opt.weather)&&!B.state.domain?.blockWeather?.includes(opt.weather))B.state.weather={kind:opt.weather,turns:8};
    B.teams=B.state.teams;B.names={p1:me.name,p2:B.state.sides.p2.name};B.started=true;
    applyState(pub(B.state),true);B.state.events=[];
    // luta de torneio contra bot: a mesa pode assistir
    if(opt.vivo){RUN.id=opt.vivo;openRunCh();}
    sfx("page");track();render(true);if(opt.raid){clearInterval(raidT);raidT=setInterval(raidTick,900);}
    return true;
  }
  /* dano que chega de fora: do grupo na raid, ou de um amigo que veio ajudar */
  const quiet=()=>B&&B.state&&!B.playing&&!B.queue.length&&!B.intro;
  function wildAid(text,pct=.35,k=0){
    if(!RUN?.wild||RUN.over||RUN.done)return false;
    if(!quiet()){if(k<40)setTimeout(()=>wildAid(text,pct,k+1),700);return true;}
    const t=B.state.sides.p2.team[B.state.sides.p2.active];if(engine.allied(B.state,t.maxHp*pct,text,false))broadcastState();return true;
  }
  /* Raid: a Vida do chefe é do grupo. O que os outros tiraram entra aqui entre os turnos */
  let raidT=0;
  /* o que os amigos veem de mim: quem está em campo, a Vida dele e o último golpe */
  /* arte própria na raid: vai uma miniatura sozinha (três vezes, para quem perder a primeira) e depois só a chave */
  function raidArte(R,u){
    const k="#"+[...artKey(u)].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,7).toString(36),q=(R.artes=R.artes||{})[k]=R.artes[k]||{n:0,at:0};
    if(q.n<3&&Date.now()-q.at>7000){q.n++;q.at=Date.now();compactImage(u,120).then(d=>{if(d&&d.length<60000)R.arte?.(k,d);}).catch(()=>{});}return k;
  }
  function raidMe(){const R=RUN.wild.raid,v=B?.view?.sides?.p1,m=B?.teams?.p1?.[v?.active],st=v?.team?.[v.active];if(!m||!st)return null;const i=String(m.img||"");return {n:m.name,i:/^https:/.test(i)&&i.length<280?i:i.startsWith("data:")?raidArte(R,i):"",h:st.fainted?0:Math.max(1,Math.round(100*st.hp/st.maxHp)),lv:Number(m.level||1),up:v.team.filter(q=>!q.fainted).length,mv:R.mv||"",t:R.mt||"Normal",k:R.mk||0};}
  const BACK=25e3;
  function raidTick(){
    const R=RUN?.wild?.raid;if(!R){clearInterval(raidT);return;}
    const f=B?.state?.sides.p2.team[0];if(!f)return;R.took=R.took||0;R.tk=R.tk||{};
    if(!RUN.done){R.mine=Math.max(0,f.maxHp-f.hp-R.took);if(!B.playing&&!B.queue.length)R.sent=R.mine;R.report?.(R.sent||0,"f",raidMe());   // só conta para o grupo depois que o golpe aparece aqui
      if(Date.now()>R.end){wildFinish("timeout");return;}
      if(quiet()){
        if(R.isWon?.()){if(engine.allied(B.state,f.hp,"ataque do grupo")){R.took+=f.hp;broadcastState();return;}}
        // um amigo por vez: o golpe dele aparece no campo e a Vida desce para todos
        const q=R.party().filter(q=>q.d>(R.tk[q.id]||0)).sort((a,b)=>(b.d-(R.tk[b.id]||0))-(a.d-(R.tk[a.id]||0)))[0];
        if(q){const n=Math.min(Math.floor(q.d-(R.tk[q.id]||0)),f.hp);if(n>0&&engine.allied(B.state,n,q.a?.mv?`${q.name}: ${q.a.n} usou ${q.a.mv}`:`ataque de ${q.name}`)){R.tk[q.id]=(R.tk[q.id]||0)+n;R.took+=n;broadcastState();mateHit(q,n);return;}}
        if(!R.raged&&f.hp<=f.maxHp/2&&engine.rage(B.state)){R.raged=1;broadcastState();}
      }
      paintRaid();return;}
    if(RUN.result==="won"){R.onWon?.();clearInterval(raidT);return;}
    // meu time caiu: acompanha o grupo e pode voltar
    R.fell=R.fell||Date.now();R.report?.(R.mine||0,"o",raidMe());
    if(R.isWon?.()||(R.mine||0)+R.others()>=f.maxHp){RUN.result="won";R.onWon?.();try{awardPpg();}catch(e){}render(true);clearInterval(raidT);}
    else if(Date.now()>R.end||(R.solo?R.backs>0:!R.alive())){R.dead=1;render(true);clearInterval(raidT);}
    else{for(const q of R.party())if(q.d>(R.tk[q.id]||0)){mateHit(q,Math.floor(q.d-(R.tk[q.id]||0)));}paintRaid();}
  }
  /* volta à luta com metade da Vida: em grupo, depois de um tempo e com alguém de pé; sozinho, uma vez */
  const backIn=()=>{const R=RUN.wild.raid;return R.solo?0:Math.max(0,Math.ceil(((R.fell||Date.now())+BACK-Date.now())/1000));};
  function raidBack(){
    const R=RUN?.wild?.raid;if(!R||!RUN.done||RUN.result==="won"||R.dead||backIn()>0||(R.solo?R.backs>0:!R.alive()))return;
    const max=B.state.sides.p2.team[0].maxHp,oth=Math.floor(R.others()),hp=max-(R.mine||0)-oth;if(hp<1)return;
    B.state=engine.newBattle({id:B.id,format:6,damage:RUN.dmg,deep:B.arena==="ocean",p1:{id:me.id,name:me.name,team:RUN.alive.map(i=>RUN.team[i]),items:true},p2:{id:"cpu",name:B.names.p2,team:[RUN.wild.foe]}});
    B.state.sides.p1.team.forEach(t=>{t.hp=Math.max(1,Math.ceil(t.maxHp/2));});B.state.sides.p2.team[0].hp=hp;
    R.took=oth;R.tk=Object.fromEntries(R.party().map(q=>[q.id,Math.floor(q.d)]));R.took=Object.values(R.tk).reduce((a,b)=>a+b,0);B.state.sides.p2.team[0].hp=Math.max(1,max-(R.mine||0)-R.took);R.backs=(R.backs||0)+1;R.fell=0;R.raged=0;
    Object.assign(RUN,{done:false,over:false,result:null,snap:null,foeEnd:null});B.queue=[];B.playing=false;B.chosen=false;B.sel={};B.bagOpen=false;B.shownTurn=1;B.teams=B.state.teams;for(const k in lastHp)delete lastHp[k];
    applyState(pub(B.state),true);B.state.events=[];B.log=[];B.luta=null;sfx("level");render(true);
  }
  const raidLeft=()=>{const s=Math.max(0,Math.ceil((RUN.wild.raid.end-Date.now())/1000));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;};
  function raidBar(){
    const R=RUN?.wild?.raid;if(!R||!B?.state)return "";const f=B.state.sides.p2.team[0],hp=Math.max(0,f.maxHp-(R.mine||0)-Math.max(R.took||0,R.others()));
    return `<div class="ar12-raid"><b>${"★".repeat(R.stars)}</b><time>${raidLeft()}</time>${R.mates().map(q=>`<span class="${q.st}"><em>${esc(q.name)}</em> ${Math.round(100*q.d/f.maxHp)}%</span>`).join("")}${RUN.done&&RUN.result!=="won"?`<i style="--v:${100*hp/f.maxHp}%"></i>`:""}</div>`;
  }
  const backBtn=()=>{const R=RUN.wild.raid,s=backIn();return `<button type="button" class="ar7-btn primary ar13-back" data-ar="raid-back" ${s?"disabled":""}>${s?`Voltar à luta em ${s}s`:R.solo?"Voltar à luta (só uma vez)":"Voltar à luta"}</button>`;};
  /* ---------- os amigos no campo ---------- */
  const mateKey=q=>`${q.a?.i||""}|${q.a?.n||""}`;
  function mateHtml(q,i){const a=q.a,out=q.st==="o"||!q.on||a?.h===0;return `<div class="ar13-mate m${i}${out?" out":""}" data-mate="${esc(q.id)}" data-k="${esc(mateKey(q))}"><div class="ar13-tag"><img src="${esc(q.look)}" alt=""><span><b>${esc(q.name)}</b><small>${a?.n?esc(a.n):"Entrando…"}</small></span><i><u style="width:${out?0:a?.h??100}%"></u></i></div><div class="ar13-mon">${a?.i?`<img src="${esc(hiImg(a.i))}" alt="${esc(a.n)}">`:`<b aria-hidden="true">◓</b>`}</div></div>`;}
  const matesHtml=()=>{const R=RUN?.wild?.raid;return R?`<div class="ar13-mates">${R.party().slice(0,3).map(mateHtml).join("")}</div>`:"";};
  function paintMates(){
    const R=RUN?.wild?.raid,box=root.querySelector(".ar13-mates");if(!R||!box)return;
    R.party().slice(0,3).forEach((q,i)=>{const el=box.children[i],out=q.st==="o"||!q.on||q.a?.h===0;if(!el||el.dataset.mate!==q.id||el.dataset.k!==mateKey(q)){const t=document.createElement("template");t.innerHTML=mateHtml(q,i);const n=t.content.firstChild;n.classList.add("enter");el?el.replaceWith(n):box.append(n);return;}
      el.classList.toggle("out",out);const u=el.querySelector("u"),w=out?0:q.a?.h??100,was=parseFloat(u.style.width);if(w<was&&!out){el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit");}u.style.width=w+"%";});
  }
  /* o golpe de um amigo: ele avança, a energia do tipo voa até o chefe e o dano aparece */
  function mateHit(q,n){
    R_mark(q);const field=root.querySelector(".ar7-field"),el=field?.querySelector(`.ar13-mate[data-mate="${CSS.escape(q.id)}"]`),foe=field?.querySelector(".ar7-mon.foe");if(!el||!foe)return;
    el.classList.remove("go");void el.offsetWidth;el.classList.add("go");if(q.a?.mv){const t=document.createElement("em");t.className="ar13-mv";t.style.setProperty("--t",typeColor(q.a.t));t.textContent=q.a.mv;el.append(t);setTimeout(()=>t.remove(),1500);}
    const F=field.getBoundingClientRect(),a=el.querySelector(".ar13-mon").getBoundingClientRect(),b=foe.getBoundingClientRect(),still=matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||document.documentElement.classList.contains("hh-lite");
    if(!still)for(let i=0;i<5;i++){const o=document.createElement("i");o.className="ar13-orb";o.style.cssText=`left:${a.left+a.width/2-F.left}px;top:${a.top+a.height*.4-F.top}px;--c:${typeColor(q.a?.t||"Normal")};--x:${b.left+b.width/2-a.left-a.width/2+(i-2)*9}px;--y:${b.top+b.height*.5-a.top-a.height*.4+(i%2?10:-8)}px;animation-delay:${i*55}ms`;field.append(o);setTimeout(()=>o.remove(),900);}
    setTimeout(()=>{if(!foe.isConnected)return;const d=document.createElement("b");d.className="ar7-dmg ar13-dmg";d.textContent="-"+n;field.querySelector(".ar7-spot.foe")?.append(d);setTimeout(()=>d.remove(),1300);},still?0:480);
  }
  const R_mark=q=>{const R=RUN?.wild?.raid;if(R&&RUN.done)R.tk[q.id]=q.d;};
  function paintRaid(){root.querySelectorAll(".ar12-raid").forEach(q=>{q.outerHTML=raidBar();});root.querySelectorAll(".ar13-back").forEach(q=>{if(RUN?.done)q.outerHTML=backBtn();});paintMates();}
  function wildSnapshot(){
    const st=B?.state;const out={};
    if(!st||!RUN)return out;
    RUN.alive.forEach((ri,j)=>{const t=st.sides.p1.team[j];const m=RUN.team[ri];out[m.fid]={pct:t.fainted?0:t.hp/Math.max(1,t.maxHp),fainted:!!t.fainted};});
    return out;
  }
  function wildFoe(){
    const st=B?.state;if(!st)return null;
    const t=st.sides.p2.team[0];const my=st.sides.p1.team[st.sides.p1.active];const myMon=st.teams.p1[st.sides.p1.active];
    return {hp:t.hp,maxHp:t.maxHp,pct:t.fainted?0:t.hp/Math.max(1,t.maxHp),fainted:!!t.fainted,status:t.status||"",cnf:t.cnf>0,turn:Number(st.turn||1),
      myLevel:Number(myMon?.level||1),myName:myMon?.name||"",myAlive:!!(my&&!my.fainted)};
  }
  function wildEnd(){
    RUN.done=true;
    if(B.view.winner==="p1"&&!RUN.wild.semPpg){try{awardPpg();}catch(e){console.error(e);}}
    RUN.result=B.view.winner==="p1"?"won":"lost";
    RUN.snap=wildSnapshot();RUN.foeEnd=wildFoe();
    RUN.over=true;
  }
  function wildPanel(v){
    const foe=RUN.wild.foe,won=RUN.result==="won",W=RUN.wild;
    const gains=(RUN.lastGains||[]).filter(g=>g.n>0),L_=RUN.lastGains||[],pp=gains.length?`PPg: ${gains.map(g=>`${esc(g.m.name)} +${g.n}`).join(" · ")}.`:L_.some(g=>/^nível bem acima/.test(g.why||""))?`Sem PPg: rival Lv. ${RUN.waveInfo?.level||"?"}, 10 ou mais níveis abaixo de quem lutou.`:L_.length?"Sem PPg: a reserva já está cheia (15).":"";
    if(W.sim)return `<div class="ar7-result ${won?"win":"lose"} ar9-wild-end"><b>${won?"Seu lado venceu!":"O rival venceu."}</b><small>${B.view.turn} turnos.</small><div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="wild-back" data-v="back">Fechar</button><button type="button" class="ar7-btn primary" data-ar="sim-novo">↻ Lutar de novo</button></div></div>`;
    if(W.horda)return `<div class="ar7-result ${won?"win":"lose"} ar9-wild-end"><b>${won?"Você espantou a horda!":"A horda derrubou seu time…"}</b><small>${won?pp:""}</small><div class="ar7-modal-actions"><button type="button" class="ar7-btn primary" data-ar="wild-back" data-v="${won?"won":"lost"}">Continuar</button></div></div>`;
    if(W.trainer)return `<div class="ar7-result ${won?"win":"lose"} ar9-wild-end"><b>${won?`Você venceu ${esc(W.trainer)}!`:"Seu time foi derrotado…"}</b><small>${won?pp:""}</small><div class="ar7-modal-actions"><button type="button" class="ar7-btn primary" data-ar="wild-back" data-v="${won?"won":"lost"}">Continuar</button></div></div>`;
    if(W.raid&&!won)return `<div class="ar7-result lose ar9-wild-end"><b>Seu time caiu.</b><small>${W.raid.dead?`${esc(foe.name)} venceu desta vez.`:W.raid.solo?"Dá para voltar uma vez, com metade da Vida.":"Você volta com metade da Vida enquanto alguém do grupo estiver de pé."}</small>${raidBar()}<div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="wild-back" data-v="lost">Sair da raid</button>${W.raid.dead?"":backBtn()}</div></div>`;
    return `<div class="ar7-result ${won?"win":"lose"} ar9-wild-end"><b>${won?W.raid?`🏆 Vocês venceram ${esc(foe.name)}!`:`🏆 ${esc(foe.name)} selvagem desmaiou!`:"Seu time foi derrotado…"}</b>
      <small>${won?`Um Pokémon desmaiado pode ser capturado. ${pp}`:`Você volta para a exploração e perde Vida carregando o time.`}</small>
      <div class="ar7-modal-actions">${won?`<button type="button" class="ar7-btn" data-ar="wild-back" data-v="leave">Deixar ir</button><button type="button" class="ar7-btn primary" data-ar="wild-back" data-v="catch">◓ Capturar ${esc(foe.name)}</button>`:`<button type="button" class="ar7-btn primary" data-ar="wild-back" data-v="lost">Voltar à exploração</button>`}</div></div>`;
  }
  function wildFinish(kind){
    if(!RUN?.wild)return;
    const W=RUN.wild;clearInterval(raidT);
    if(kind==="caught"&&!RUN.done){try{awardPpg();}catch(e){console.error(e);}}
    const res={outcome:kind==="back"?(RUN.result||"lost"):kind,teamHp:RUN.snap||wildSnapshot(),foe:RUN.foeEnd||wildFoe(),gains:(RUN.lastGains||[]).filter(g=>g.n>0),won:RUN.result==="won"};
    if(RUN.ch){if(!RUN.over&&B?.state&&B.state.phase!=="end"){engine.walkover(B.state,"p1");broadcastState();}closeRunCh();}
    B=null;RUN=null;track();
    if(W.fromHub)render(true);
    else{root.hidden=true;document.body.classList.remove("ar7-open");}
    document.getElementById("hhArenaBtn")?.classList.remove("ar9-running");
    try{W.onEnd?.(res);}catch(e){console.error(e);}
  }
  function wildBall(){
    if(!RUN?.wild||!B?.state)return;
    const info=wildFoe();
    root.hidden=true;document.body.classList.remove("ar7-open");
    RUN.wild.onBall?.(info,result=>{
      if(!RUN?.wild)return;
      if(result==="caught"){RUN.snap=wildSnapshot();RUN.foeEnd=wildFoe();wildFinish("caught");return;}
      root.hidden=false;document.body.classList.add("ar7-open");
      if(result&&result.ball)act({kind:"item",target:B.view.sides.p1.active,name:result.ball,slug:"",effect:{kind:"ball"}});
      else render(true);
    });
  }
  function applyReward(kind,idx){
    if(!RUN||RUN.over)return;
    if(RUN.region){B=null;nextWave();return;}
    // Sem Fim: o prêmio entra direto na batalha que continua
    if(!RUN.prize||RUN.loading)return;
    // "skip": sobe sem prêmio. Precisa existir sempre: com HP cheio, ninguém caído e treino no máximo, os três prêmios ficam desligados
    const skip=kind==="skip";
    if(!skip&&!engine.aid(B.state,kind,{idx:Number.isInteger(idx)?idx:-1}))return;
    RUN.prize=false;RUN.reviving=false;RUN.train=B.state.trained||0;sfx(skip?"page":"level");
    if(!skip)broadcastState();
    const go=()=>{if(!B||!RUN)return;if(B.playing)setTimeout(go,120);else nextFloor();};setTimeout(go,150);
  }

  /* ---------- Mochila (itens reais da Bolsa da ficha) ---------- */
  const ITEM_KINDS=new Set(["healFlat","healFraction","healFull","fullRestore","reviveFraction","reviveFull","cureCondition","cureAll","stage","usos","nevoa","crit","stageAll","zera","amor","randomStage","mira","antes"]);
  const EM_CAMPO=/^(stage|crit|stageAll|zera|randomStage|mira|antes)$/,deArena=s=>window.hhItensUso?.arena(s)||null;
  function bagList({between=false}={}){
    const out=[];
    try{
      initializeUnifiedBagInventory();
      for(const [slug,q] of Object.entries(state.combatBag||{})){
        const qty=Math.floor(Number(q||0));if(qty<=0)continue;
        const item=BAG_CONSUMABLE_BY_SLUG.get(slug);if(!item)continue;
        const spec=deArena(slug)||bagItemUseSpec(item);if(!spec||!ITEM_KINDS.has(spec.kind))continue;
        if(between&&!/^(heal|full|revive)/.test(spec.kind))continue;
        out.push({slug,name:item.name,qty,spec,desc:String(item.description||"").slice(0,140),revive:/^revive/.test(spec.kind),src:"Bolsa"});
      }
    }catch(e){}
    // itens comprados na Loja do Treinador (inventário do treinador)
    try{
      const items=ensureTrainerData().inventory?.items||[];
      for(const i of items){
        let of=null;try{of=officialItemByQuery(i.name);}catch(e){}const ar=of&&String(of.name).toLowerCase()===String(i.name).toLowerCase()?deArena(of.apiName):null;
        if(!(Number(i.qty)>0)||!(ar||i.usable||i.category==="consumables"))continue;
        const spec=ar||invItemSpec(i);if(!spec||!ITEM_KINDS.has(spec.kind))continue;
        if(between&&!/^(heal|full|revive)/.test(spec.kind))continue;
        let hit=null;try{hit=officialItemByQuery(i.name);}catch(e){}
        out.push({slug:"inv:"+i.id,name:i.name,qty:Number(i.qty),spec,desc:String(i.desc||"").slice(0,140),revive:/^revive/.test(spec.kind),src:"Inventário",
          img:hit?.apiName?itemImg(hit.apiName):"",icon:i.icon||"🧪"});
      }
    }catch(e){}
    const order={reviveFull:0,reviveFraction:1,fullRestore:2,healFull:3,healFraction:4,healFlat:5};
    return out.sort((a,b)=>(order[a.spec.kind]??9)-(order[b.spec.kind]??9)||a.name.localeCompare(b.name));
  }
  /* Efeito de um item do inventário do treinador: o texto da loja manda
     ("Cura 50 HP", "Cura totalmente"); senão, o item oficial de mesmo nome. */
  function invItemSpec(i){
    const d=String(i.desc||"");
    let m=/(?:cura|restaura|recupera)\s+(\d+)\s*(?:de\s+)?HP/i.exec(d);
    if(/revive|reviver|reanima/i.test(i.name+" "+d)){
      if(/totalmente|todo o HP|max/i.test(i.name+" "+d))return {kind:"reviveFull"};
      return {kind:"reviveFraction",num:1,den:2};
    }
    if(m)return {kind:"healFlat",amount:Number(m[1])};
    if(/cura totalmente|restaura todo|HP (?:total|cheio)|todo o HP/i.test(d))return /status|condi/i.test(d)?{kind:"fullRestore"}:{kind:"healFull"};
    try{const hit=officialItemByQuery(i.name);const item=hit&&BAG_CONSUMABLE_BY_SLUG.get(hit.apiName);if(item)return bagItemUseSpec(item);}catch(e){}
    if(/cura (?:todos os )?status|cura todas as condi/i.test(d))return {kind:"cureAll"};
    return null;
  }
  function spendItem(slug){
    try{
      if(String(slug).startsWith("inv:")){
        const it=(ensureTrainerData().inventory?.items||[]).find(x=>"inv:"+x.id===slug);
        if(!it||!(it.qty>0))return false;
        it.qty-=1;saveNow();try{document.dispatchEvent(new CustomEvent("hh:render"));}catch(e){}return true;
      }
      const q=bagQuantity(slug);if(q<=0)return false;setBagQuantity(slug,q-1,{render:false,save:true});saveNow();return true;
    }catch(e){return false;}
  }
  const itemImg=slug=>{try{return pokeApiItemSpriteUrl(slug);}catch(e){return "";}};
  /* Entre andares: a cura vem só da Mochila */
  function useItemBetween(slug,ri){
    const it=bagList({between:true}).find(x=>x.slug===slug);const h=RUN?.hp?.[ri];
    if(!it||!h)return;
    const e=it.spec;
    if(it.revive!==!!h.fainted){toast(it.revive?"Esse item é para quem desmaiou.":"Quem desmaiou precisa de um Revive.");return;}
    if(!it.revive&&h.hp>=h.maxHp){toast("O HP já está cheio.");return;}
    if(!spendItem(slug))return;
    if(it.revive){h.fainted=false;h.hp=e.kind==="reviveFull"?h.maxHp:Math.max(1,Math.floor(h.maxHp*(e.num||1)/(e.den||2)));}
    else{const add=e.kind==="healFlat"?(e.amount||20):e.kind==="healFraction"?Math.floor(h.maxHp*(e.num||1)/(e.den||4)):h.maxHp;h.hp=Math.min(h.maxHp,h.hp+Math.max(1,add));}
    B.betweenItem="";sfx("select");toast(`${it.name} em ${RUN.team[ri].name}.`);render();
  }
  function bagPanel(between){
    const list=bagList({between});
    const sel=B.bagItem||B.betweenItem||"";
    const it=list.find(x=>x.slug===sel);
    const team=between?RUN.team:B.teams[mySide()];
    const hpOf=i=>between?RUN.hp[i]:B.view.sides[mySide()].team[i];
    return `<div class="ar9-bag">
      <p class="ar9-bag-title">🎒 Mochila <small>itens reais da Bolsa da ficha · cada uso gasta 1</small></p>
      ${list.length?`<div class="ar9-bag-items">${list.map(x=>`<button type="button" class="ar9-item${x.slug===sel?" on":""}" data-ar="${between?"bag-between":"bag-pick"}" data-slug="${esc(x.slug)}" title="${esc(x.desc)}">${x.img||!x.slug.startsWith("inv:")?`<img src="${esc(x.img||itemImg(x.slug))}" alt="" width="30" height="30" loading="lazy">`:`<i class="ar9-item-ico">${esc(x.icon||"🧪")}</i>`}<b>${esc(x.name)}</b><small>×${x.qty}</small></button>`).join("")}</div>`
        :`<p class="ar7-empty-text">Nenhum item de cura na Bolsa. Compre ou ganhe itens na ficha (aba Bolsa).</p>`}
      ${it?`<p class="ar9-bag-title">Usar <b>${esc(it.name)}</b> em:</p><div class="ar7-party">${team.map((m,i)=>{const st=hpOf(i);const dis=it.revive!==!!st.fainted;return `<button type="button" class="ar7-switch" data-ar="${between?"bag-use-between":"bag-use"}" data-slug="${esc(it.slug)}" data-idx="${i}" ${dis?"disabled":""}>
        ${m.img?`<img src="${esc(m.img)}" alt="" width="34" height="34">`:`<i>${esc(m.name.slice(0,1))}</i>`}<span><b>${esc(m.name.replace(/\s*\([^)]*\)$/,"")||m.name)}</b><small class="${hpClass(hpPct(st))}">${st.fainted?"desmaiado":`${st.hp}/${st.maxHp}`}</small></span></button>`;}).join("")}</div>`:""}
    </div>`;
  }
  function regionPanel(v){
    const R0=RUN.region,won=v.winner==="p1"&&!RUN.over;
    const totalPpg=Object.values(RUN.ppg||{}).reduce((a,b)=>a+b,0);
    if(won)return floorPanel(R0);
    const best=regionBest(R0.id);
    return `<div class="ar7-result lose"><b>${RUN.cleared>=R0.floors?"🏔 Você voltou do Coração do Abismo!":"O abismo venceu desta vez…"}</b>
      <small>Andares vencidos: <b>${RUN.cleared}</b> (${RUN.cleared*40} m). Recorde em ${esc(R0.city)}: <b>${best}</b>. PPg ganhos nesta descida: <b>${totalPpg}</b>. Esta foi a sua <b>${RUN.attempt||myAttempts(R0.id)}ª tentativa</b>.${RUN.cleared>=1?" A descida foi para o ranking.":""}</small>
      <div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="leave">Voltar ao lobby</button><button type="button" class="ar7-btn primary" data-ar="region-again">Descer de novo</button></div></div>`;
  }
  /* Andar vencido no Abismo: prêmios de PPg, próximo andar, time (ordem e
     HP) e Mochila — tudo num painel só, com o tema de caverna. */
  function floorPanel(R0){
    const info=RUN.waveInfo||{},next=SURV()?.regionInfo(R0.id,RUN.wave+1);
    const gains=RUN.lastGains||[];
    const floors=R0.floors||16,pct=Math.min(100,Math.round(100*RUN.wave/floors));
    const list=bagList({between:true});
    const sel=B.betweenItem||"",it=list.find(x=>x.slug===sel);
    const mon=(m)=>m.img?`<img src="${esc(m.img)}" alt="" loading="lazy">`:`<i>${esc(String(m.name||"?").slice(0,1))}</i>`;
    const kind=next?.boss?["boss","👑 Guardião"]:next?.elite?["elite","🧗 Montanhista"]:["wild","🪨 Selvagem"];
    const gainCard=g=>{
      const m=g.m||RUN.team[g.ri]||{};const tot=Number(g.total||0);
      const status=g.share?`🔗 Exp. Share${g.half?" · +½ guardado":""}`:g.n?(g.max?"Reserva cheia":"Ganhou neste andar"):(g.why||"Reserva cheia (15)");
      return `<li class="ab9-gain${g.n?"":" none"}${g.share?" share":""}"><span class="ab9-mon">${mon(m)}</span>
        <span class="ab9-gain-txt"><b>${esc(m.name)}</b><small>${esc(status)}</small>
          <span class="ab9-meter" title="${tot}/15 PPg"><i style="width:${Math.round(100*tot/15)}%"></i></span></span>
        <em class="ab9-plus">${g.n?`+${g.n}`:"—"}<small>${g.n?"PPg":tot>=15?"15/15":""}</small></em></li>`;
    };
    const teamCard=(m,i)=>{
      const h=RUN.hp[i];const pc=h.fainted?0:Math.round(100*h.hp/h.maxHp);
      const can=it&&(it.revive===!!h.fainted)&&(it.revive||h.hp<h.maxHp);
      return `<li class="ab9-member${h.fainted?" out":""}${it?(can?" target":" dim"):""}">
        <span class="ab9-pos">${i+1}º</span><span class="ab9-mon">${mon(m)}</span>
        <span class="ab9-member-txt"><b>${esc(m.name)}</b>
          <span class="ab9-hp ${pc<=25?"low":pc<=50?"mid":""}"><i style="width:${pc}%"></i></span>
          <small>${h.fainted?"desmaiado":`${h.hp}/${h.maxHp} HP`}</small></span>
        <span class="ab9-member-acts">${it?`<button type="button" class="ab9-use" data-ar="bag-use-between" data-slug="${esc(it.slug)}" data-idx="${i}" ${can?"":"disabled"}>${can?"Usar":"—"}</button>`
          :i>0?`<button type="button" data-ar="run-lead" data-i="${i}" title="Começar com ${esc(m.name)}" aria-label="Começar com ${esc(m.name)}">★</button><button type="button" data-ar="run-up" data-i="${i}" title="Subir na ordem" aria-label="Subir ${esc(m.name)}">▲</button>`:`<em title="Começa o próximo andar">LÍDER</em>`}</span></li>`;
    };
    return `<section class="ab9">
      <header class="ab9-head">
        <span class="ab9-badge ab9-e">🏔️</span>
        <div class="ab9-title"><small>Abismo Rochoso · ${esc(R0.city||"")}</small><b>Andar ${RUN.wave} vencido!</b><span>${info.depth||RUN.wave*40} m · ${esc(info.zone||"")}</span></div>
        <div class="ab9-depth" title="${RUN.wave}/${floors} andares até o Coração do Abismo"><span>${RUN.wave}<small>/${floors}</small></span><i><em style="height:${pct}%;--w:${pct}%"></em></i></div>
      </header>
      <div class="ab9-grid">
        <div class="ab9-col">
          <article class="ab9-card"><h4><i class="ab9-e">⭐</i> PPg do andar <small>${gains.reduce((a,g)=>a+(g.n||0),0)} no total</small></h4>
            ${gains.length?`<ul class="ab9-gains">${gains.map(gainCard).join("")}</ul>`:`<p class="ab9-empty">Ninguém ganhou PPg neste andar.</p>`}</article>
          ${next?`<article class="ab9-card ab9-next ${kind[0]}"><h4><i class="ab9-e">⬇️</i> Próximo: Andar ${next.n}</h4>
            <div class="ab9-next-row"><span class="ab9-kind">${kind[1]}</span><span><b>Lv. ${next.level}</b><small>nível</small></span><span><b>${next.depth} m</b><small>profundidade</small></span><span><b>+${next.ppg}</b><small>PPg por Pokémon</small></span></div>
            <p>${esc(next.zone||"")}${next.count>1?` · ${next.count} rivais`:""}</p></article>`:""}
        </div>
        <div class="ab9-col">
          <article class="ab9-card"><h4><i class="ab9-e">🔀</i> Seu time <small>${it?`toque em <b>Usar</b> para dar ${esc(it.name)}`:"o 1º de pé começa · ★ lidera · ▲ sobe"}</small></h4>
            <ol class="ab9-team">${RUN.team.map(teamCard).join("")}</ol></article>
          <article class="ab9-card ab9-bag"><h4><i class="ab9-e">🎒</i> Mochila <small>sem cura grátis no abismo · cada uso gasta 1</small></h4>
            ${list.length?`<div class="ab9-items">${list.map(x=>`<button type="button" class="ab9-item${x.slug===sel?" on":""}" data-ar="bag-between" data-slug="${esc(x.slug)}" title="${esc(x.desc)}" aria-pressed="${x.slug===sel}">${x.img||!x.slug.startsWith("inv:")?`<img src="${esc(x.img||itemImg(x.slug))}" alt="" loading="lazy">`:`<i>${esc(x.icon||"🧪")}</i>`}<b>${esc(x.name)}</b><small>×${x.qty}</small></button>`).join("")}</div>
              ${it?`<p class="ab9-hint">Escolha quem recebe <b>${esc(it.name)}</b> no time acima, ou toque no item de novo para cancelar.</p>`:`<p class="ab9-hint">Toque num item e depois em <b>Usar</b> no Pokémon.</p>`}`
              :`<p class="ab9-empty">Nenhum item de cura na Bolsa. Compre na Mochila da ficha.</p>`}</article>
        </div>
      </div>
      <footer class="ab9-actions"><button type="button" class="ab9-btn" data-ar="region-stop"><i class="ab9-e">⬆️</i> Subir e encerrar</button><button type="button" class="ab9-btn go" data-ar="surv-reward" data-v="next"><i class="ab9-e">⬇️</i> Descer ao andar ${RUN.wave+1}</button></footer>
    </section>`;
  }
  function survivalPanel(v){
    if(RUN?.wild)return wildPanel(v);
    if(RUN?.region)return regionPanel(v);
    if(v.phase==="clear"&&RUN&&!RUN.over){
      const n=RUN.wave,left=PRIZE_EVERY-n%PRIZE_EVERY,next=SURV()?.waveInfo(n+1,refLevel()),what=next?`Lv. ${next.level}${next.boss?", chefe":next.elite?", elite":""}`:"";
      if(RUN.error)return `<div class="ar7-result ar11-next"><b>O próximo oponente não chegou</b><small>${esc(RUN.error)} A corrida está guardada.</small><button type="button" class="ar7-btn primary" data-ar="surv-retry">Tentar de novo</button></div>`;
      if(!RUN.prize)return `<div class="ar7-result ar11-next" aria-live="polite"><b>Andar ${n} vencido!</b><small>${left===PRIZE_EVERY?`Subindo para o andar ${n+1}…`:`Prêmio em ${left} ${left===1?"andar":"andares"}. Subindo para o ${n+1} (${what})…`}</small></div>`;
      const T=B.state.sides.p1.team,down=T.map((t,i)=>t.fainted?i:-1).filter(i=>i>=0),hurt=T.some(t=>!t.fainted&&t.hp<t.maxHp),tr=B.state.trained||0,nada=!hurt&&!down.length&&tr>=3;
      const sobe=`<button type="button" class="ar7-btn ar11-skip${nada?" primary":""}" data-ar="surv-reward" data-v="skip">${nada?`Subir para o andar ${n+1}`:"Subir sem prêmio"}</button>`;
      return `<div class="ar7-result win ar11-prize"><b>Andar ${n} vencido!</b>
        <small>${nada?"Seu time está no máximo: nenhum prêmio serve agora.":"Escolha um prêmio."} O próximo só vem no andar ${n+PRIZE_EVERY}. Depois sobe para o ${n+1} (${what}).</small>
        ${nada?sobe:""}
        <div class="ar7-rewards">
          <button type="button" class="ar7-reward" data-ar="surv-reward" data-v="heal" ${hurt?"":"disabled"}><span>${PX("heart",34)||"💚"}</span><b>Curar</b><small>${hurt?"35% do HP para todos de pé":"Todos estão com o HP cheio"}</small></button>
          <button type="button" class="ar7-reward" ${down.length>1?`data-ar="surv-revive" aria-expanded="${!!RUN.reviving}"`:`data-ar="surv-reward" data-v="revive" ${down.length?`data-i="${down[0]}"`:"disabled"}`}><span>${PX("star",34)||"✨"}</span><b>Reviver</b><small>${down.length>1?"Escolha quem volta com 50%":down.length?`${esc(B.teams.p1[down[0]].name)} volta com 50%`:"Ninguém desmaiou"}</small></button>
          <button type="button" class="ar7-reward" data-ar="surv-reward" data-v="train" ${tr>=3?"disabled":""}><span>${PX("swords",34)||"💪"}</span><b>Treinar</b><small>${tr>=3?"Já treinou 3 vezes":`+1 Attack e Sp.Atk para o time (${tr} de 3)`}</small></button>
        </div>
        ${nada?"":sobe}
        ${RUN.reviving&&down.length>1?`<div class="ar11-rev">${down.map(i=>`<button type="button" class="ar7-switch" data-ar="surv-reward" data-v="revive" data-i="${i}">${B.teams.p1[i].img?`<img src="${esc(B.teams.p1[i].img)}" alt="" width="34" height="34">`:""}<span><b>${esc(B.teams.p1[i].name)}</b><small>volta com 50%</small></span></button>`).join("")}</div>`:""}
        <div class="ar7-surv-hp">${B.teams.p1.map((m,i)=>{const h=T[i],pc=Math.round(100*h.hp/h.maxHp);return `<span class="${h.fainted?"out":""}" title="${esc(m.name)}: ${h.fainted?"desmaiado":`${h.hp}/${h.maxHp}`}">${m.img?`<img src="${esc(m.img)}" alt="" width="28" height="28">`:""}<i style="--p:${h.fainted?0:pc}%"></i></span>`;}).join("")}</div>
      </div>`;
    }
    const best=Number(state.arenaSurvivalBest||0);
    return `<div class="ar7-result lose"><b>Fim da corrida!</b>
      <small>Você venceu <b>${RUN?.cleared||0}</b> ${(RUN?.cleared||0)===1?"andar":"andares"}. Seu recorde: <b>${best}</b>. Esta foi a sua <b>${RUN?.attempt||myAttempts("endless")}ª tentativa</b>.${(RUN?.cleared||0)>=1?" A corrida foi para o ranking.":""}</small>
      <div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="leave">Voltar ao lobby</button><button type="button" class="ar7-btn primary" data-ar="surv-again">Jogar de novo</button></div></div>`;
  }
  /* ---------- Ordem do time antes de começar ---------- */
  let orderAsk=null;
  function askOrder(id){if(B)return;if(!teamSource().length){toast("Monte um time primeiro.");return;}orderAsk={id};sfx("select");render();}
  function orderDialog(){
    const team=teamSource(),R0=orderAsk.id?REG(orderAsk.id):null;
    const face=p=>{const img=localImg(p);return img?`<img src="${esc(img)}" alt="" width="44" height="44">`:`<i>${esc((p.name||"?").slice(0,1))}</i>`;};
    return `<div class="ar7-modal" role="dialog" aria-modal="true" aria-labelledby="ar9OrdTitle"><div class="ar7-modal-box ar9-order">
      <span class="ar7-modal-ico" aria-hidden="true">${R0?PX("abyss",44):PX("tower",44)}</span>
      <h3 id="ar9OrdTitle">${R0?`Descer no ${esc(R0.area)}`:"Desafio Sem Fim"}</h3>
      <p>Escolha a ordem: o 1º começa a luta e os outros entram nessa ordem quando alguém desmaia.</p>
      <ol class="ar7-pick-list">${team.map((p,i)=>`<li class="${i===0?"lead":""}" style="--t:${typeColor(p.type1)}">
        <span class="ar7-pick-face">${face(p)}</span>
        <span class="ar7-pick-name"><b>${esc(p.name)}</b><small>${i===0?"Começa a luta":`${i+1}º`} · Lv${Number(p.level||1)}</small></span>
        <span class="ar7-pick-acts">
          ${i>0?`<button type="button" data-ar="pick-lead" data-id="${esc(String(p.id))}" title="Começar com ${esc(p.name)}" aria-label="Começar com ${esc(p.name)}">★</button><button type="button" data-ar="pick-left" data-id="${esc(String(p.id))}" aria-label="Subir ${esc(p.name)}">▲</button>`:""}
          ${i<team.length-1?`<button type="button" data-ar="pick-down" data-id="${esc(String(p.id))}" aria-label="Descer ${esc(p.name)}">▼</button>`:""}
        </span></li>`).join("")}</ol>
      <p class="ar7-hint">É a mesma ordem do Trainer Card e da Equipe da ficha: mudando aqui, muda lá. Para trocar quem vai, use a aba <b>Meu time</b>.</p>
      <div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="order-cancel">Cancelar</button><button type="button" class="ar7-btn primary" data-ar="order-go">${R0?"⬇ Descer":"▶ Começar"}</button></div>
    </div></div>`;
  }
  /* Entre andares: muda quem começa o próximo */
  function runMove(i,lead){
    if(!RUN||RUN.over)return;
    const j=lead?0:i-1;if(i<=0||j<0||i>=RUN.team.length)return;
    const mv=(arr)=>{const x=arr.splice(i,1)[0];arr.splice(j,0,x);};
    mv(RUN.team);mv(RUN.hp);
    sfx("select");render(true);
  }
  function runOrderRow(){
    return `<div class="ar9-runorder"><p class="ar9-bag-title">🔀 Ordem para o próximo andar <small>o 1º de pé começa</small></p>
      <ol>${RUN.team.map((m,i)=>{const h=RUN.hp[i];return `<li class="${h.fainted?"out":""}">${m.img?`<img src="${esc(m.img)}" alt="" width="30" height="30">`:""}<b>${esc(m.name)}</b><small>${h.fainted?"desmaiado":`${h.hp}/${h.maxHp}`}</small>
        ${i>0?`<span><button type="button" data-ar="run-lead" data-i="${i}" title="Começar com ${esc(m.name)}" aria-label="Começar com ${esc(m.name)}">★</button><button type="button" data-ar="run-up" data-i="${i}" aria-label="Subir ${esc(m.name)}">▲</button></span>`:"<em>1º</em>"}</li>`;}).join("")}</ol></div>`;
  }
  function challengeDialog(){
    const p=incoming;
    return `<div class="ar7-modal" role="alertdialog" aria-modal="true" aria-labelledby="ar7ChTitle">
      <div class="ar7-modal-box pc8-box">
        <h3 id="ar7ChTitle">${esc(p.fromName)} te desafiou!</h3>
        <p>Formato: <b>${p.dbl?"⚔⚔ Dupla · ":""}${p.format===1?"1 vs 1":p.format>=6?"time todo (até 6)":`${p.format} vs ${p.format}`}</b>${sceneOk(p.arena)?` · Ambiente: <b>${esc(sceneLabel(p.arena))}</b>`:""} · <b>${DMG_LABEL[p.dmg==="matrix"?"matrix":"classic"]}</b>. Vai o time que você montou na arena (o primeiro começa).</p>${cardBox(p.from)}
        <div class="ar7-modal-actions"><button type="button" class="ar7-btn" data-ar="decline">Recusar</button><button type="button" class="ar7-btn primary" data-ar="accept">Aceitar</button></div>
      </div></div>`;
  }

  function hudBadges(s){
    const st=s.team[s.active]||{};let h="";
    if(st.status)h+=`<b class="ar7-st ${st.status}" title="${esc(ST_LABEL[st.status]||"")}">${ST_SHORT[st.status]||st.status}</b>`;
    if(s.cnf)h+=`<b class="ar7-st cnf" title="Confuso">CNF</b>`;
    for(const [k,v] of Object.entries(s.stg||{}))if(v)h+=`<i class="ar7-stg ${v>0?"up":"down"}" title="${STAT_PT[k]} ${v>0?"+":""}${v}">${STAT_SHORT[k]} ${v>0?"+":""}${v}</i>`;
    if(s.crit)h+=`<i class="ar7-stg up" title="Crítico aumentado">CRIT +${s.crit}</i>`;
    if(s.aegis)h+=`<i class="ar7-stg up" title="Aegis Sovereign: dados a mais no próximo ataque">AEGIS +${s.aegis}</i>`;
    if(s.swagger)h+=`<i class="ar7-stg swag" title="Swagger Mode">SWAGGER</i>`;
    if(s.semi)h+=`<i class="ar7-stg semi" title="Invulnerável neste turno">${{fly:"🪽 NO AR",dig:"⛏ SUBTERRÂNEO",dive:"🌊 SUBMERSO",phantom:"👻 SUMIDO"}[s.semi]||"OCULTO"}</i>`;
    if(s.eclipse)h+=`<i class="ar7-stg down" title="Errou no escuro: o próximo golpe Dark contra ele é crítico">EXPOSTO</i>`;
    if(s.forced==="web")h+=`<i class="ar7-stg down" title="Preso nas teias: perde a próxima ação">NA TEIA</i>`;
    if(s.forced==="recharge")h+=`<i class="ar7-stg down" title="Precisa recarregar">RECARGA</i>`;
    if(s.perish)h+=`<i class="ar7-stg down" title="Perish Song">💀 ${s.perish}</i>`;
    if(s.cursed)h+=`<i class="ar7-stg down" title="Amaldiçoado: perde 1/4 do HP por turno">MALDIÇÃO</i>`;
    if(s.seeded)h+=`<i class="ar7-stg down" title="Leech Seed: perde 1/8 do HP por turno">🌱 SEMENTE</i>`;
    if(s.tar)h+=`<i class="ar7-stg down" title="Preso em Piche: ${s.tar.dmg?"−1 dado nos golpes físicos e ":""}não pode trocar">PICHE ${Math.max(s.tar.dmg,s.tar.trap)}</i>`;
    if(s.taunt)h+=`<i class="ar7-stg down" title="Taunt: só pode atacar">TAUNT ${s.taunt}</i>`;
    if(s.encore!=null)h+=`<i class="ar7-stg down" title="Encore: repete o mesmo golpe">ENCORE</i>`;
    if(s.disable!=null)h+=`<i class="ar7-stg down" title="Um golpe está bloqueado">DISABLE</i>`;
    if(s.yawn)h+=`<i class="ar7-stg down" title="Vai dormir no fim do próximo turno">😪 SONO</i>`;
    for(const e of s.efs||[])h+=`<i class="ar7-stg ${/^(Aqua Ring|Ingrain|Flutuando|Stockpile|Charged|Lock-On|Steadfast)/.test(e)?"up":"down"}" title="${esc(e)}">${esc(e.toUpperCase())}</i>`;
    return h;
  }
  /* estado do campo para os efeitos em pixel art (field-fx-v8.js) */
  function fxData(){try{const v=B.view,mine=mySide(),foe=mine==="p1"?"p2":"p1";
    const S=k=>{const f=v.sides[k]?.field||{},h=v.sides[k]?.hazards||{};return {reflect:f.reflect>0,light:f.light>0,veil:f.veil>0,tailwind:f.tailwind>0,royal:f.royal>0,rocks:!!h.rocks,spikes:h.spikes||0,web:!!h.web,tspikes:h.tspikes||0};};
    const dm=B.intro?null:v.domain;/* o cenário só se abre depois do "VS" */return JSON.stringify({me:S(mine),foe:S(foe),trick:(v.sides.p1?.trick||0)>0,terrain:v.terrain?.kind||"",domain:dm?{kind:dm.kind,side:String(dm.side||"").startsWith(mine)?"me":"foe"}:null});}catch(e){return "{}";}}
  function fieldChips(){
    const v=B.view;let h="";
    if(v.terrain){const U=TER_UI[v.terrain.kind];if(U)h+=`<b class="ar7-chip ter-${esc(v.terrain.kind)}">${U.ico} ${U.name} <small>${v.terrain.turns}</small></b>`;}
    if(v.domain)h+=`<b class="ar7-chip dom-${esc(v.domain.kind)}">${(DOM_UI[v.domain.kind]||DOM_UI.fire).ico} ${esc(v.domain.name)} · ${esc(v.domain.owner||"")}</b>`;
    if(v.weather)h+=`<b class="ar7-chip w-${v.weather.kind}">${W_ICON[v.weather.kind]||""} ${W_LABEL[v.weather.kind]||""} <small>${v.domain?.kind==="ice"&&v.weather.kind==="hail"?"∞":v.weather.turns}</small></b>`;
    for(const c of v.sides.p1?.campo||[])h+=`<b class="ar7-chip scr">✦ ${esc(c.n)}${c.s?` · ${esc(sideName(c.s))}`:""} <small>${c.t}</small></b>`;
    for(const k of ["p1","p2"]){const f=v.sides[k].field||{},hz=v.sides[k].hazards||{},nm=esc(sideName(k));
      if(f.royal>0)h+=`<b class="ar7-chip royal">👑 Campo Real · ${nm} <small>${f.royal}</small></b>`;
      if(f.reflect>0)h+=`<b class="ar7-chip scr">🛡 Reflect · ${nm} <small>${f.reflect}</small></b>`;
      if(f.light>0)h+=`<b class="ar7-chip scr">✨ Light Screen · ${nm} <small>${f.light}</small></b>`;
      if(f.veil>0)h+=`<b class="ar7-chip scr">🌌 Aurora Veil · ${nm} <small>${f.veil}</small></b>`;
      if(f.tailwind>0)h+=`<b class="ar7-chip tw">🍃 Tailwind · ${nm} <small>${f.tailwind}</small></b>`;
      if(hz.rocks)h+=`<b class="ar7-chip hz">${hzIco("rocks")} Stealth Rock · ${nm}${hz.fixo?.rocks?" <small>fixo</small>":""}</b>`;
      if(hz.spikes)h+=`<b class="ar7-chip hz">${hzIco("spikes")} Spikes ×${hz.spikes} · ${nm}${hz.fixo?.spikes?" <small>fixo</small>":""}</b>`;
      if(hz.web)h+=`<b class="ar7-chip hz">${hzIco("web")} Sticky Web · ${nm}${hz.fixo?.web?" <small>fixo</small>":""}</b>`;
      if(hz.tspikes)h+=`<b class="ar7-chip hz">${hzIco("tspikes")} Toxic Spikes ×${hz.tspikes} · ${nm}${hz.fixo?.tspikes?" <small>fixo</small>":""}</b>`;}
    if(v.sides.p1.trick>0)h+=`<b class="ar7-chip trick">🌀 Trick Room <small>${v.sides.p1.trick}</small></b>`;
    return h;
  }
  function hzIco(k){const u=window.hhFieldFx?.icone?.(k);return u?`<img class="hz-ico" src="${u}" alt="">`:"";}
  const SHINY=`<i class="ar7-shiny" role="img" aria-label="Shiny" title="Shiny"></i>`;
  function monCard(side){
    const v=B.view,s=v.sides[side];if(!s||s.empty)return "";
    const t=B.teams[baseOf(side)]||B.teams[side],m=B.antes?.[side]?{...t[s.active],...B.antes[side]}:t[s.active],st=s.team[s.active];
    if(!m||!st)return "";
    const pc=posCls(side),cls=pc.replace("."," "),pos=pc.split(".")[0];
    const pct=hpPct(st);
    const tgt=isDbl()&&B.sel?.target===side&&pos==="foe"&&!B.playing;
    // o motor já resolveu o turno inteiro: a Tera só aparece quando a vez dela chega na tela
    const teraOn=!!m.tera&&s.gim?.tera===s.active,types=m.tera&&!teraOn&&m.origTypes?.length?m.origTypes:m.types||[];
    const balls=`<div class="ar7-balls">${s.team.map(x=>`<i class="${x.fainted?"out":""}"></i>`).join("")}</div>`;
    // dupla: placa fina, com tipos e efeitos soltos ao lado dela em vez de uma caixa alta
    const slim=isDbl()?`<div class="ar7-hud dz" style="--t1:${typeColor(types[0]||"Normal")};--t2:${typeColor(types[1]||types[0]||"Normal")}">
        <div class="dz-plate"><div class="ar7-hud-name"><b title="${esc(m.name)}">${esc(m.name)}</b>${m.shiny?SHINY:""}${st.status?`<em class="ar7-st ${st.status}">${ST_SHORT[st.status]||st.status}</em>`:""}<small>${m.level}</small></div>
          <div class="ar7-hp ${hpClass(pct)}"><div><i data-to="${pct}" style="--w:${lastHp[side]??pct}%"></i></div><small class="ar7-hp-num">${pos==="me"?`${st.hp} / ${st.maxHp}`:`${pct}%`}</small></div></div>
        <div class="dz-tags">${String(side).length===2?balls:""}<div class="ar7-hud-types">${types.map(x=>`<i style="--t:${typeColor(x)};--td:${typeDark(x)}">${esc(x)}</i>`).join("")}</div>${m.item?.name&&!s.itemGone?`<small class="ar9-hud-item" title="Item segurado">${esc(m.item.name)}</small>`:""}<div class="ar7-badges">${hudBadges(s)}</div></div>
      </div>`:"";
    return `<div class="ar7-spot ${cls}${tgt?" tgt":""}">
      ${slim||`<div class="ar7-hud"><div class="ar7-hud-name"><b>${esc(m.name)}${m.shiny?SHINY:""}</b><small>Lv. ${m.level}</small></div>
        ${m.build&&pos==="foe"?`<small class="ar7-build">${esc(m.build)}${m.ability?` · ${esc(m.ability)}`:""}</small>`:""}
        ${m.item?.name&&!s.itemGone?`<small class="ar9-hud-item" title="Item segurado">🎒 ${esc(m.item.name)}</small>`:""}
        <div class="ar7-hud-types">${types.map(x=>`<i style="--t:${typeColor(x)};--td:${typeDark(x)}">${esc(x)}</i>`).join("")}</div>
        <div class="ar7-hp ${hpClass(pct)}"><span>HP</span><div><i data-to="${pct}" style="--w:${lastHp[side]??pct}%"></i></div>${pos==="me"?`<small class="ar7-hp-num">${st.hp} / ${st.maxHp}</small>`:""}</div>
        ${balls}
        ${m.raid?`<small class="ar13-plate" title="Todo golpe causa menos dano neste chefe">🛡 Couraça ${Math.round(100*m.raid.dr)}% · ${st.hp.toLocaleString("pt-BR")} HP</small>`:""}
        <div class="ar7-badges">${hudBadges(s)}</div>
      </div>`}
      <div class="ar7-mon ${cls}${st.fainted?" fainted":""}${B.intro==="entra"?" intro":""}${s.semi&&!st.fainted?` semi semi-${s.semi}`:""}" ${s.semi?`style="--semi:${esc(window.hhArenaFx?.look(s.semiType||m.moves?.[s.forcedIdx]?.type||"Normal")?.glow||"#fff")}"`:""}>${m.img?`<img src="${esc(hiImg(m.img))}" alt="${esc(m.name)}">`:`<i>${esc(m.name.slice(0,1))}</i>`}${teraOn&&m.img&&!st.fainted&&window.hhTera?window.hhTera.html(m.tera,hiImg(m.img),{flip:pos==="me",crest:m.gimmick?.crest,onReady:()=>{if(B)render(true);}}):""}${m.shiny&&!st.fainted&&B.intro!=="aguarda"?`<u class="ar7-brilho" aria-hidden="true"><s></s><s></s><s></s><s></s><s></s></u>`:""}</div>${st.fainted?"":window.hhSub?.html(s,cls)||""}
    </div>`;
  }
  const lastHp={};
  function battleView(){
    if(B.solo&&(!B.view||!B.teams))return `<div class="ar7-card ar7-empty ar7-surv-load${RUN?.region?" ar9-abyss-load":""}"><span class="ar7-surv-ico">${RUN?.region?PX("abyss",56):PX("tower",56)}</span><b>${RUN?.error?esc(RUN.error):RUN?.region?`Andar ${RUN.wave} · ${RUN.wave*40} m: algo se mexe nas pedras…`:`Andar ${RUN?.wave||1}: chamando um Pokémon selvagem…`}</b><p>${RUN?.error?"Confira a internet e tente de novo.":RUN?.region?`Só Pokémon do tipo ${esc(RUN.region.typePt)} vivem no ${esc(RUN.region.area)}.`:"Buscando na PokéAPI e distribuindo os atributos."}</p>${RUN?.error?`<button type="button" class="ar7-btn primary" data-ar="surv-retry">Tentar de novo</button>`:""}<button type="button" class="ar7-btn" data-ar="leave">Voltar ao lobby</button></div>`;
    if(!B.view||!B.teams)return `<div class="ar7-card ar7-empty"><b>${B.role==="spec"?"Entrando para assistir…":"Preparando a batalha…"}</b><p>${B.role==="spec"?"Buscando o estado da batalha.":"Esperando os dois times chegarem."}</p><button type="button" class="ar7-btn" data-ar="leave">${B.duel?"Voltar ao mapa":"Voltar ao lobby"}</button></div>`;
    const v=B.view,mine=mySide(),foe=mine==="p1"?"p2":"p1";
    const specs=Object.values(B.specs||{});
    const ended=v.phase==="end";
    let panel="";
    if((ended||v.phase==="clear")&&B.solo&&B.host)panel=survivalPanel(v);
    else if(ended&&B.role==="spec"&&B.run){
      const nx=B.runOver?outraCorrida():null,quem=esc(sideName("p1")),venceu=v.winner==="p1";
      panel=`<div class="ar7-result ${B.runOver?"":venceu?"win":"lose"}"><b>${B.runOver?"A corrida acabou":venceu?`${quem} venceu o andar!`:`O time de ${quem} caiu`}</b>${B.runOver?"":`<small class="lr-espera">Esperando ${quem} continuar</small>`}
        ${LUTA()?.destaques(B,lutaCtx())||""}
        <div class="ar7-modal-actions"><button type="button" class="ar7-btn${nx?"":" primary"}" data-ar="leave">Voltar ao lobby</button>${nx?`<button type="button" class="ar7-btn primary" data-ar="watch-next" data-id="${esc(nx.battle)}">Assistir à nova corrida</button>`:""}</div></div>`;
    }else if(ended){
      const win=v.winner;
      panel=`<div class="ar7-result ${win===B.role||win&&B.role==="spec"?"win":win?"lose":""}"><b>${win?(B.role===win?"Você venceu!":B.role==="spec"?`${esc(sideName(win))} venceu!`:"Você perdeu…"):"Batalha encerrada"}</b>
        ${LUTA()?.destaques(B,lutaCtx())||""}
        <button type="button" class="ar7-btn primary" data-ar="leave">${B.duel?"Voltar ao mapa":"Voltar ao lobby"}</button></div>`;
    }else if(B.role==="spec"){
      panel=LUTA()?.espectador(B,lutaCtx())||"";
    }else{
      const D=isDbl();
      const myPos=posList(mine).filter(p=>v.sides[p]&&!v.sides[p].empty);
      const cur=D?myPos.find(p=>needsChoice(p)&&!B.done?.has(p)):mine;
      B.cur=cur||mine;
      const s=v.sides[B.cur],team=B.teams[mine];
      const mustSwitch=v.phase==="switch"&&s.needSwitch;
      const waitingSwitch=v.phase==="switch"&&(D?!cur:!s.needSwitch);
      const step=D?`<small class="ar9-step">${myPos.indexOf(B.cur)+1}/${myPos.length}</small>`:"";
      // alvo (dupla): oponentes de pé; padrão é o que está à frente
      const foesUp=D?posList(foe).filter(upPos):[];
      const sameSlot=foesUp.find(p=>(p.length>2)===(String(B.cur).length>2));
      if(D&&!(B.sel?.target&&foesUp.includes(B.sel.target)))B.defTarget=sameSlot||foesUp[0]||"";
      const tgt=D?(foesUp.includes(B.sel?.target)?B.sel.target:B.defTarget):"";
      const partnerIdx=D?myPos.filter(p=>p!==B.cur).flatMap(p=>[v.sides[p].active,B.picked?.[p]]).filter(x=>x!=null):[];
      if(B.playing)panel=`<div class="ar7-waiting ar7-dots">Resolvendo o turno</div>`;
      else if(waitingSwitch)panel=`<div class="ar7-waiting">Esperando ${esc(sideName(foe))} escolher o próximo Pokémon…</div>`;
      else if((s.ready&&!D)||B.chosen||(D&&!cur))panel=`<div class="ar7-waiting">✓ ${D?"Ações escolhidas":"Ação escolhida"}. Esperando ${esc(sideName(foe))}…</div>`;
      else if(!mustSwitch&&B.reviving&&!s.forced){
        const down=downOf(mine);
        panel=`<p class="ar7-ask">✨ <b>Revival Blessing</b>: quem volta com metade do HP? <small>(uma vez por batalha)</small></p>
          <div class="ar7-party ar9-revive">${down.map(i=>{const m=team[i],st=v.sides[mine].team[i];return `<button type="button" class="ar7-switch" data-ar="revive-pick" data-v="${i}" title="Reviver ${esc(m.name)}">${m.img?`<img src="${esc(m.img)}" alt="" width="34" height="34">`:`<i>${esc(m.name.slice(0,1))}</i>`}<span><b>${esc(m.name)}</b><small class="hp-mid">volta com ${Math.max(1,Math.floor((st?.maxHp||1)/2))} HP</small></span></button>`;}).join("")}</div>
          <button type="button" class="ar7-btn" data-ar="revive-cancel">← Voltar aos golpes</button>`;
      }
      else if(!mustSwitch&&B.bagOpen&&s.items)panel=`<p class="ar7-ask">🎒 Usar um item gasta a ação de <b>${esc(team[s.active].name)}</b>.</p>${bagPanel(false)}<button type="button" class="ar7-btn" data-ar="bag-close">← Voltar aos golpes</button>`;
      else{
        const mon=team[s.active];
        const sel=B.sel||(B.sel={});
        const g=gimmicksFor(B.cur);
        const zOn=!!(sel.z&&g.z);
        const streak=s.evadeStreak||0;
        const px=k=>`<u class="bt-px ${k}"></u>`,tipoF=B.teams[foe]?.[v.sides[foe]?.active]?.types||[],normT=t=>normalizeTypeName(t);
        const golpes=mustSwitch||s.forced?[]:mon.moves.map((m0,i)=>{const m=zOn&&engine.zMoveOk(mon,m0,g.z)?m0:(window.hhArenaRules?.convertMove?.(m0,mon.abil,normT(m0.type))||m0),zOk=zOn&&engine.zMoveOk(mon,m,g.z),st=String(m.category).toLowerCase()==="status";
          const rb=isRevival(m),rbOff=rb&&(s.revivalUsed||!downOf(mine).length),cu=s.curas?.[i],preso=(s.lock!=null&&s.lock!==i)||(s.encore!=null&&s.encore!==i)||s.disable===i||(s.taunt>0&&st),semCura=cu===0&&s.lock==null&&s.encore==null,locked=preso||rbOff||semCura;
          const zp=zOk?engine.zPower(m.power):0;let pv=0;if(B.state&&!zOk&&!st)try{pv=engine.previa(B.state,B.cur,tgt||"",m).power;}catch(e){}
          const pw=pv||Number(m.power)||0,q=pw?qdPreview(v,B.cur,m,zOk?zp:Math.round(pw*(1+(m.convPct||0)/100)),tgt||undefined,{z:zOk,tera:sel.gimmick==="tera"?g.tera:"",mega:sel.gimmick==="mega"?g.mega[sel.form||0]||null:null}):null,sp=D?engine.spreadKind?.(m.name,m,v.domain):"";
          return {i,marcas:zOk?[]:window.hhMarcas?.nomes(m)||[],nome:m.name,tipo:normT(m.type),cat:m.category||"Status",desc:m.desc,q,acc:m.accuracy,poder:zOk?zp:pw?Math.round(pw):0,z:zOk,cor:typeColor(m.type),esc:typeDark(m.type),conv:m.conv==="pixilate"?"Pixilate":"",stab:!!q&&/STAB/.test(q.title||""),
            off:(zOn&&!zOk)||locked,porque:rbOff?(s.revivalUsed?"Revival Blessing já foi usado nesta batalha.":"Ninguém do time desmaiou."):semCura?"Os usos deste golpe de cura acabaram nesta batalha.":preso?"Bloqueado (Choice, Encore, Disable ou Taunt).":zOn&&!zOk?`Só golpes ${g.z} viram Z-Move.`:"",
            cura:cu!=null?[cu,window.hhArenaRules.curaUsos(m)]:null,selo:sp?sp==="all"?"TODOS":foesUp.length>2?`${foesUp.length} ALVOS`:"2 ALVOS":""};});
        const P=window.hhPainel,junto=[],gasta=[],livre=!mustSwitch&&!s.forced;
        if(livre){g.mega.forEach((f,i)=>junto.push({k:"mega",ar:"gim",v:"mega",form:i,vi:"mega"+i,on:sel.gimmick==="mega"&&(sel.form||0)===i,nome:g.mega.length>1?f.rotulo||f.name:"Mega Evoluir",ic:`<img src="${window.hhMegaStone?.icon||"assets/items/mega-stone.png?v=2"}" alt="">`,texto:`Mega Evolui antes de atacar: ${f.name} (${(f.types||[]).join("/")}).`}));
          if(g.tera)junto.push({k:"tera",ar:"gim",v:"tera",vi:"tera",on:sel.gimmick==="tera",cor:typeColor(g.tera),nome:"Tera "+g.tera,ic:P.gema(g.tera,22),texto:`Terastaliza antes de atacar: vira ${g.tera}, e o STAB de ${g.tera} passa a somar 2 dados.`});
          if(g.z)junto.push({k:"z",ar:"gim",v:"z",vi:"z",on:zOn,cor:typeColor(g.z),nome:mon.gimmick?.zTitle||"Z-Move "+g.z,ic:`<img src="${window.hhZ?.icon(g.z)||""}" alt="">`,texto:`Um golpe ${g.z} com Power turbinado que não erra. Uma vez por batalha; pode ir junto com Tera ou Mega.`});
          junto.push({k:"esq",ar:"react",vi:"react",on:!!sel.react,nome:"Esquiva",sub:"−25 Precisão",ic:px("esquiva"),texto:"Evasão Reativa: você ataca e a Precisão do rival cai 25 neste turno."});
          gasta.push({k:"eva",ar:"evade",vi:"evade",nome:"Evasão",sub:"−50 Precisão",ic:px("escudo"),texto:"Evasão Ativa: você não ataca, e a Precisão do rival cai 50 neste turno."});
          if(s.items)gasta.push({k:"bag",ar:"bag-open",vi:"bag",nome:"Mochila",ic:px("bolsa"),texto:"Usa um item no lugar de atacar."});
          if(RUN?.wild&&!RUN.wild.trainer&&!RUN.wild.raid)gasta.push({k:"ball",ar:"wild-ball",vi:"ball",nome:"Poké Ball",ic:px("ball"),texto:"Tenta capturar. Com menos HP e com status, a chance é maior."});}
        if(!mustSwitch){const w=RUN?.wild,sai=w&&(!w.trainer||w.horda);gasta.push({k:"sai",ar:w?"wild-flee":"forfeit",vi:"sai",nome:w?.raid?"Sair da raid":sai?"Fugir":"Desistir",ic:`<u class="p8-${sai?"foge":"bandeira"}"></u>`,texto:w?.raid?"Sai da raid. O dano que você causou continua valendo para o grupo.":sai?"Sai da batalha. O Pokémon selvagem vai embora.":"Encerra a batalha e conta como derrota."});}
        const held=!mustSwitch&&!!s.trapped,time=team.map((m,i)=>{const st=s.team[i],ts=(m.types||[]).map(normT).filter(Boolean);let contra=null;try{const p=Math.max(...tipoF.map(t=>defensiveMultiplier(normT(t),ts)));contra=p>1?["ne",`Fraco contra ${tipoF.filter(t=>defensiveMultiplier(normT(t),ts)>1).join(" e ")}`]:p<1?["se",`Resiste a ${tipoF.join(" e ")}`]:null;}catch(e){}
          return {i,nome:m.name.replace(/\s*\([^)]*\)$/,"")||m.name,img:m.img,hp:st.hp,max:st.maxHp,fora:!!st.fainted,ativo:i===s.active,tipos:ts,contra:tipoF.length?contra:null,off:held||st.fainted||i===s.active||partnerIdx.includes(i),porque:st.fainted?"Desmaiou nesta batalha.":i===s.active?"Está em campo.":partnerIdx.includes(i)?"Já está em campo ou foi escolhido.":held?(s.tar?.trap?"Preso em Piche: não dá para trocar.":v.domain?.kind==="grass"?"As raízes do Domínio não deixam trocar.":"Preso em campo: não dá para trocar."):""};});
        panel=P.monta({escolhe:mustSwitch,golpes,junto,gasta,time,
          pergunta:mustSwitch?`<p class="ar7-ask">${esc(mon.name)} ${s.team?.[s.active]&&!s.team[s.active].fainted?v.meio?"vai sair agora!":"saiu de campo!":"desmaiou!"} Quem entra?</p>`:`<p class="ar7-ask">O que <b>${esc(mon.name)}</b> vai fazer? ${step}</p>`,
          alvos:D&&livre&&foesUp.length>1?`<div class="ar9-targets${foesUp.length>2?" muitos":""}" role="group" aria-label="Escolha o alvo"><span>Alvo</span>${foesUp.map(p=>{const fm=B.teams[foe][v.sides[p].active];return `<button type="button" class="${tgt===p?"on":""}" data-ar="target" data-v="${esc(p)}" aria-pressed="${tgt===p}">${fm?.img?`<img src="${esc(fm.img)}" alt="" width="28" height="28">`:""}${esc(fm?.name||"?")}</button>`;}).join("")}</div>`:"",
          forcado:!mustSwitch&&s.forced?`<div class="ar9-forced"><p>${s.forced==="web"?`<b>${esc(mon.name)}</b> está preso nas teias e perde esta rodada.`:s.forced==="recharge"?`<b>${esc(mon.name)}</b> precisa recarregar depois do golpe forte.`:`<b>${esc(mon.name)}</b> continua o <b>${esc(s.forced)}</b>${s.semi?" (ainda invulnerável)":""}.`}</p><button type="button" class="ar7-btn primary" data-ar="move" data-idx="${s.forcedIdx??0}">▶ Continuar</button></div>`:"",
          aviso:livre&&streak>=2?streak>=3?"Cansado: a próxima evasão custa 1/16 do HP.":"Mais uma evasão seguida e o cansaço começa.":"",
          titulo:mustSwitch?"Equipe":held?"Trocar <small>preso em campo</small>":"Trocar <small>gasta o turno</small>"},P.visto());
        P.alvo=()=>D&&tgt?[posCls(tgt)]:["foe"];
      }
    }
    return `<section class="ar7-battle"><div class="lr-esq">
      <div class="ar7-vs"><b>${esc(sideName(foe))}</b><span>VS</span><b>${esc(sideName(mine))}</b><button type="button" class="ar7-som" data-musica="painel" title="Som" aria-label="Som">${window.hhIcons?.svg("note",16)||"♪"}</button><small>${B.role==="spec"&&B.sub?`${esc(B.sub)} · `:""}${B.solo&&RUN?.attempt?`🔁 ${RUN.attempt}ª tentativa · `:""}${B.solo&&RUN?.region?`⛰ ${esc(RUN.region.area)} · Andar ${RUN.wave} · ${RUN.waveInfo?.depth||RUN.wave*40} m${RUN.waveInfo?.boss?" · GUARDIÃO":RUN.waveInfo?.elite?" · Montanhista":""} · `:B.solo&&!RUN?.wild?`🗼 Andar ${RUN?.wave||1}${RUN?.waveInfo?.boss?" · CHEFE":RUN?.waveInfo?.elite?" · Elite":""} · `:""}Turno ${v.turn}${specs.length?` · ${LUTA()?.ic("olho")||""} ${specs.length}`:""}${B.dmg==="matrix"?"":" · Dano antigo (d6)"}</small>${RUN?.wild?.raid?raidBar():""}</div>
      <div class="ar7-field${isDbl()?" dbl":""}${v.horda?" horda":""}${B.intro?` ${B.intro==="entra"?"entra":"aguarda"}`:""}${RUN?.wild?.raid?" raid":""}" data-scene="${esc(B.arena||"standard")}" data-weather="${esc(B.view.weather?.kind||"")}" data-fx="${esc(fxData())}" style="--ar7-t:-${(performance.now()/1000).toFixed(2)}s">
        <div class="ar7-fx" aria-hidden="true"></div><i class="ar7-plat foe" aria-hidden="true"></i><i class="ar7-plat me" aria-hidden="true"></i>
        ${posList(foe).map(p=>monCard(p)).join("")}${matesHtml()}${posList(mine).map(p=>monCard(p)).join("")}
        <div class="ar7-wx" aria-hidden="true"></div>
        <div class="ar7-chips">${fieldChips()}</div>
        <span class="ar7-scene-tag">${esc(sceneLabel(B.arena))}</span>
      </div>
      <div class="lr-fala"><div class="ar7-msg" aria-hidden="true"><p>${falaAtual()||`${esc(sideName(foe))} quer batalhar!`}</p></div>
        ${LUTA()?.ultimo(B,typeColor,mySide())||""}</div>
      </div><div class="lr-dir">
      <div class="ar7-panel">${panel}</div>
      ${plateia()?`<div class="lr-plateia">${LUTA()?.torcida(B,lutaCtx())||""}${LUTA()?.reacoes(B,lutaCtx())||""}${specs.length?`<p class="ar7-specs">${LUTA()?.ic("olho")||""}${specs.map(esc).join(", ")}</p>`:""}</div>`:""}
      ${LUTA()?.registro(B,lutaCtx())||""}
      ${!ended?`<button type="button" class="ar7-btn ar7-leave" data-ar="leave">${B.role==="spec"?"Parar de assistir":"Sair da batalha"}</button>`:""}
    </div></section>`;
  }

  /* ---------- Eventos ---------- */
  root.addEventListener("scroll",e=>{const l=e.target;if(!B||!l.classList?.contains("ar7-log"))return;const solto=l.dataset.aba!=="placar"&&l.scrollHeight-l.scrollTop-l.clientHeight>40;if(solto===!!B.logSolto)return;B.logSolto=solto;const n=root.querySelector(".lr-novas");if(n)n.hidden=!solto;},true);
  root.addEventListener("keydown",e=>{if(e.target.id==="lrDiz"){e.stopPropagation();if(e.key==="Enter"){e.preventDefault();diz();}}});
  root.addEventListener("click",async e=>{
    const b=e.target.closest("[data-ar]");if(!b)return;
    const a=b.dataset.ar;
    if(a==="card"){seeCard=b.dataset.v;askCard(seeCard);sfx("page");render(true);}
    else if(a==="card-close"){seeCard="";render(true);}
    else if(a==="close")close();
    else if(a==="fmt"){FMT=b.dataset.v==="double"?"double":"single";try{localStorage.setItem("hh_arena_fmt",FMT);}catch(err){}sfx("select");render(true);}
    else if(a==="explore"){window.hhExplore?.open({from:"arena"});}
    else if(a==="chalet"){window.hhChalet?.open();}
    else if(a==="jump"){if(b.dataset.tab){tab=b.dataset.tab;ls.set?.("hh_arena_tab",tab);render(true);}root.querySelector("#"+b.dataset.v)?.scrollIntoView({behavior:"smooth",block:"start"});}
    else if(a==="rank-jump"){tab="ranking";try{ls.set?.("hh_arena_tab","ranking");}catch(err){}RANK.mode=b.dataset.v||"endless";RANK.list=null;RANK.at=0;render(true);loadRank(true);setTimeout(()=>root.querySelector("#ar10Rank")?.scrollIntoView({behavior:"smooth",block:"start"}),60);}
    else if(a==="retry"){status="off";connect();}
    else if(a==="room")switchRoom(document.getElementById("ar7Room")?.value);
    else if(a==="share"){
      const url=`${location.origin}${location.pathname}?arena=${encodeURIComponent(room)}`;
      try{if(navigator.share)await navigator.share({title:"Arena Pokémon",text:`Vem lutar na sala ${room}!`,url});else{await navigator.clipboard.writeText(url);toast("Convite copiado!");}}catch(err){try{await navigator.clipboard.writeText(url);toast("Convite copiado!");}catch(e2){prompt("Copie o convite:",url);}}
    }
    else if(a==="challenge")challenge(b.dataset.to,Number(b.dataset.format));
    else if(a==="cancel"){if(outgoing){send(lobby,"challenge-cancel",{id:outgoing.id});outgoing=null;render();}}
    else if(a==="accept")reply(true);
    else if(a==="decline")reply(false);
    else if(a==="watch-next"){const n=B?.names;leaveBattle(true);spectate(b.dataset.id,n);}
    else if(a==="watch")spectate(b.dataset.id,{p1:b.dataset.p1,p2:b.dataset.p2});
    else if(a==="leave"&&RUN?.wild){if(RUN.over)wildFinish("back");else if(confirm(RUN.wild.trainer?"Sair agora conta como derrota. Sair?":"Sair agora conta como fuga. Sair?"))wildFinish("fled");}
    else if(a==="leave"){if(B&&B.role!=="spec"&&B.view&&B.view.phase!=="end"&&!confirm("Sair agora conta como desistência. Sair?"))return;leaveBattle();render();}
    else if(a==="move"){const sel=B?.sel||{};const i=Number(b.dataset.idx);
      const mv=B?.teams?.[mySide()]?.[B.view?.sides?.[B.cur||mySide()]?.active]?.moves?.[i];
      if(mv&&isRevival(mv)&&!B.view.sides[B.cur||mySide()]?.forced){const down=downOf(mySide());
        if(down.length>1){B.reviving={idx:i};render();return;}
        act({kind:"move",idx:i,react:!!sel.react,gimmick:sel.gimmick||"",z:!!sel.z,form:sel.form||0,target:"",revive:down[0]??-1});return;}
      act({kind:"move",idx:i,react:!!sel.react,gimmick:sel.gimmick||"",z:!!sel.z,form:sel.form||0,target:isDbl()?(sel.target||B.defTarget||""):""});}
    else if(a==="revive-pick"&&B?.reviving){const sel=B.sel||{};const i=B.reviving.idx;B.reviving=null;act({kind:"move",idx:i,react:!!sel.react,gimmick:sel.gimmick||"",z:!!sel.z,form:sel.form||0,target:"",revive:Number(b.dataset.v)});}
    else if(a==="revive-cancel"){B.reviving=null;render();}
    else if(a==="target"){const sel=B.sel=B.sel||{};sel.target=b.dataset.v;sfx("select");render(true);}
    else if(a==="gim"){const sel=B.sel=B.sel||{};const v=b.dataset.v,f=Number(b.dataset.form||0);if(v==="z")sel.z=!sel.z;else if(sel.gimmick===v&&(sel.form||0)===f)sel.gimmick="";else{sel.gimmick=v;sel.form=f;}sfx("select");render(true);}
    else if(a==="react"){const sel=B.sel=B.sel||{};sel.react=!sel.react;sfx("select");render(true);}
    else if(a==="evade")act({kind:"evade"});
    else if(a==="bag-open"){B.bagOpen=true;B.bagItem="";render(true);}
    else if(a==="bag-close"){B.bagOpen=false;B.bagItem="";render(true);}
    else if(a==="bag-pick"){B.bagItem=B.bagItem===b.dataset.slug?"":b.dataset.slug;render(true);}
    else if(a==="bag-use"){
      const it=bagList().find(x=>x.slug===b.dataset.slug);if(!it)return;
      const idx=Number(b.dataset.idx);
      if(EM_CAMPO.test(it.spec.kind)&&!posList(mySide()).some(p=>B.view.sides[p]?.active===idx)){toast("Esse item só funciona no Pokémon em campo.");return;}
      if(!it.spec.reusa&&!spendItem(it.slug))return;
      B.bagOpen=false;B.bagItem="";
      act({kind:"item",target:idx,slug:it.slug,name:it.name,effect:it.spec});
    }
    else if(a==="bag-between"){B.betweenItem=B.betweenItem===b.dataset.slug?"":b.dataset.slug;render(true);}
    else if(a==="bag-use-between")useItemBetween(b.dataset.slug,Number(b.dataset.idx));
    else if(a==="region-start")askOrder(b.dataset.v||"altamuralha");
    else if(a==="order-go"){const id=orderAsk?.id||"";orderAsk=null;startRun(id||undefined);}
    else if(a==="order-cancel"){orderAsk=null;render();}
    else if(a==="pick-down")editPick(ids=>{const i=ids.indexOf(b.dataset.id);if(i>=0&&i<ids.length-1)[ids[i+1],ids[i]]=[ids[i],ids[i+1]];return ids;});
    else if(a==="run-up"||a==="run-lead"){runMove(Number(b.dataset.i),a==="run-lead");}
    else if(a==="region-stop"){if(confirm("Subir agora encerra a descida e guarda o resultado no ranking. Encerrar?")){endRun("subiu");render();closeRunCh();B=null;RUN=null;track();render();}}
    else if(a==="region-again"){const id=RUN?.region?.id||"altamuralha";closeRunCh();B=null;RUN=null;askOrder(id);}
    else if(a==="rank-mode-open"){tab="ranking";ls.set("hh_arena_tab",tab);RANK.mode=b.dataset.v;RANK.list=null;RANK.at=0;render();loadRank(true);root.querySelector(".ar8-tabs")?.scrollIntoView({block:"nearest",behavior:"smooth"});}
    else if(a==="rank-mode"){RANK.mode=b.dataset.v;RANK.list=null;RANK.at=0;render();loadRank(true);}
    else if(a==="switch")act({kind:"switch",idx:Number(b.dataset.idx)});
    else if(a==="wild-ball"){wildBall();}
    else if(a==="raid-back")raidBack();
    else if(a==="wild-flee"){if(confirm(RUN.wild.trainer&&!RUN.wild.horda?"Desistir conta como derrota. Desistir?":RUN.wild.raid?"Sair da raid? O dano que você causou continua valendo para o grupo.":RUN.wild.horda?"Fugir da horda?":"Fugir da batalha? O Pokémon selvagem vai embora."))wildFinish("fled");}
    else if(a==="sim-novo"){window.hhSim?.denovo();}
    else if(a==="wild-back"){wildFinish(b.dataset.v||"back");}
    else if(a==="forfeit"){if(confirm("Desistir da batalha?"))act({kind:"forfeit"});}
    else if(a==="emote")emote(b.dataset.e);
    else if(a==="ult"&&B){B.ultAberto=!B.ultAberto;b.classList.toggle("aberto",B.ultAberto);b.setAttribute("aria-expanded",B.ultAberto);}
    else if(a==="log-aba"&&B){B.logAba=b.dataset.v;B.logSolto=false;sfx("select");const t=document.createElement("template");t.innerHTML=LUTA().registro(B,lutaCtx()).trim();const q=t.content.firstElementChild;b.closest(".lr-reg").replaceWith(q);const l=q.querySelector(".ar7-log");if(B.logAba!=="placar")l.scrollTop=l.scrollHeight;q.querySelector(`[data-v="${B.logAba}"]`)?.focus({preventScroll:true});}
    else if(a==="log-fim"&&B){B.logSolto=false;const l=root.querySelector(".ar7-log");l.scrollTop=l.scrollHeight;b.hidden=true;}
    else if(a==="diz")diz();
    else if(a==="flip"&&B?.role==="spec"){B.flip=!B.flip;for(const k in lastHp)delete lastHp[k];sfx("page");const f=root.querySelector(".ar7-field");if(!B.playing)f?.remove();render(true);}
    else if(a==="torce"){torce(b.dataset.v);sfx("select");}
    else if(a==="mudo"){try{localStorage.setItem("hh_sem_reacoes",semReac()?"0":"1");}catch(err){}LUTA()?.limpaReac?.();root.querySelectorAll(".lr-reac").forEach(n=>n.remove());render(true);}
    else if(a==="tab"){tab=b.dataset.v;ls.set("hh_arena_tab",tab);if(tab==="ranking")loadRank();sfx("select");render();root.querySelector(".ar8-tabs")?.scrollIntoView({block:"nearest",behavior:"smooth"});}
    else if(a==="surv-start")askOrder("");
    else if(a==="surv-retry"){if(RUN){RUN.error="";if(B?.state?.phase==="clear")nextFloor();else{RUN.wave--;nextWave();}}}
    else if(a==="surv-revive"){RUN.reviving=!RUN.reviving;render(true);}
    else if(a==="surv-reward")applyReward(b.dataset.v,b.dataset.i==null?undefined:Number(b.dataset.i));
    else if(a==="surv-again"){closeRunCh();B=null;RUN=null;askOrder("");}
    else if(a==="rank-reload")loadRank(true);
    else if(a==="pick-add")editPick(ids=>ids.length<6&&!ids.includes(b.dataset.id)?[...ids,b.dataset.id]:ids);
    else if(a==="pick-del")editPick(ids=>ids.filter(x=>x!==b.dataset.id));
    else if(a==="pick-lead")editPick(ids=>[b.dataset.id,...ids.filter(x=>x!==b.dataset.id)]);
    else if(a==="pick-left")editPick(ids=>{const i=ids.indexOf(b.dataset.id);if(i>0)[ids[i-1],ids[i]]=[ids[i],ids[i-1]];return ids;});
    else if(a==="pick-reset"){savePick([]);track();render();}
    else if(a==="pick-more"){pickOpen=!pickOpen;render();}
    else if(a==="scene"){scene=b.dataset.v;ls.set("hh_arena_scene",scene);sfx("select");render();}
  });
  root.addEventListener("submit",e=>{
    const f=e.target.closest("[data-ar-form]");if(!f)return;e.preventDefault();
    const input=document.getElementById("ar7Chat");const text=String(input?.value||"").trim();
    if(!text||!lobby)return;
    const msg={name:me.name,text,at:Date.now()};chat.push(msg);chat=chat.slice(-60);send(lobby,"chat",msg);input.value="";render();
  });
  root.addEventListener("change",e=>{
    if(e.target.id==="ar7Name"){
      const n=String(e.target.value||"").trim().slice(0,24);
      if(n){try{ensureTrainerData().name=n;(typeof debouncedSave==="function"?debouncedSave:saveState)();if(typeof renderAll==="function")renderAll();}catch(err){}}
      track();render();
    }
  });
  root.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&e.target.id==="ar7Room"){e.preventDefault();switchRoom(e.target.value);}
    if(e.key==="Escape"&&seeCard&&!incoming){seeCard="";render(true);return;}
    if(e.key==="Escape"&&orderAsk){orderAsk=null;render();return;}
    if(e.key==="Escape"&&!incoming&&!B&&!document.body.classList.contains("ex7-open"))close();
  });
  window.addEventListener("beforeunload",()=>{if(B)leaveBattle(true);});

  // Convite: ?arena=sala abre direto na arena
  if(new URLSearchParams(location.search).has("arena"))setTimeout(open,600);
})();
