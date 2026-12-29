/* ============================================================
   V8 — Academia do sítio: golpes e abilities novas, aula por aula.
   • Cada aula vale um sucesso do treino que já existe na ficha (Arquivo ›
     Treinos), então dá para começar lá e terminar aqui, ou o contrário.
   • No telão o Pokémon assiste a um TM: a aula dele é bem mais curta.
   • O treino fica no estado da mesa (s.acad), para todo mundo ver; o que foi
     aprendido vai para a ficha do dono, quando ele abre o Chalé.
   As contas estão em chalet-work-v8.js (ACAD).
   ============================================================ */
(function(){
  "use strict";
  window.hhAcademia=function(X){
    const {C,ui,WK,esc,ic,item,btn,row,sec,bar,timer_,fmt,face,pl,rs,toast,sfx,say,mutate,me,myName,localMon,charge,money,pImg,smallArt}=X,A=WK.ACAD,H=36e5;
    const same=(a,b)=>String(a||"").trim().toLowerCase().replace(/[\s_-]+/g," ")===String(b||"").trim().toLowerCase().replace(/[\s_-]+/g," ");
    const lv=s=>Number(s?.build?.academia||0),all=s=>Object.entries(s?.acad||{}).map(([key,q])=>({key,...q})),mineL=s=>all(s).filter(q=>q.by===me()),tms=()=>window.hhTmForge?.tms?.()||[];
    const isTm=t=>/^tm/.test(t.trainingType||""),name=n=>{try{return prettyName(n);}catch(e){return String(n);}},color=t=>{try{return moveTypePalette(normalizeTypeName(t)||"Normal").main;}catch(e){return "#8a8a8a";}};
    const facts=m=>[({Physical:"Físico",Special:"Especial",Status:"Status"})[m.category]||"",Number(m.power)?`Power ${m.powerLabel||m.power}`:"",Number(m.accuracy)&&m.category!=="Status"?`Precisão ${m.accuracyLabel||m.accuracy+"%"}`:""].filter(Boolean).join(" · ");
    const chip=t=>t?`<span class="ac8-type" style="--t:${color(t)}">${esc(t)}</span>`:"";
    const HOW={natural:"A espécie aprende este golpe",rare:"Fora da lista da espécie",tm:"TM legal","tm-illegal":"TM ilegal",abil:"Ability da espécie",abilx:"Ability de fora da espécie"};
    /* abilities que se aprende treinando: nada de Domínio, de ability exclusiva nem das que mexem na economia */
    const bank=()=>{try{return CUSTOM_ABILITY_BANK.filter(a=>!/Domínio|exclusiv|Economia/i.test(`${a.section||""} ${a.sectionFull||""}`));}catch(e){return [];}};
    const knows=(p,n)=>same(p.abilityName,n)||(p.abilityMemory||[]).some(a=>same(a.name,n));
    const own=p=>{const L=(p.apiData?.abilities||[]).map(a=>a?.name||name(a?.apiName||"")).filter(Boolean);try{const sp=findIntegratedCustomSpecies(p.apiData?.integratedSpeciesId||p.apiData?.speciesName||p.name);for(const a of sp?.abilities||[])L.push(a?.name||a);}catch(e){}return [...new Set(L.map(String))];};

    /* ---------- o que rendeu até agora ---------- */
    async function sync(){
      const L=mineL(C.state).filter(q=>localMon(q)&&A.done(q,Date.now())>0||gone(q));if(sync.on||!L.length)return [];sync.on=1;const out=[];
      try{let got=[];const ok=await mutate(s=>{got=[];for(const [key,q] of Object.entries(s.acad||{})){if(q.by!==me())continue;const p=localMon(q);if(!p){continue;}if(gone(q)){delete s.acad[key];continue;}
          const n=A.done(q,Date.now());if(n<1)continue;q.got+=n;q.start+=n*q.step;const end=q.got>=q.req;got.push({key,...q,n,end});if(end){delete s.acad[key];say(s,`${q.name} aprendeu ${q.w} na Academia!`);}}
          if(!got.length&&!L.some(gone))return false;});if(ok!==true)return [];
        for(const q of got){const p=localMon(q);give(p,q,q.n);if(q.end)finish(p,q);out.push(q);}
        if(got.length){try{saveState();renderAll();}catch(e){}const F=got.filter(q=>q.end);if(F.length){ui.acOk={L:F,at:Date.now()};sfx("level");}}
      }finally{sync.on=0;}return out;
    }
    const entry=(p,q)=>(p?.trainingMoves||[]).find(t=>t.id===q.tid)||(p?.trainingMoves||[]).find(t=>same(t.name,q.w));
    /* já aprendeu por outro caminho (no Arquivo da ficha): a vaga fica livre */
    const gone=q=>{const p=localMon(q);return !!p&&(q.k==="abil"?knows(p,q.w):(p.moves||[]).some(m=>same(m.name,q.w)));};
    /* a ficha deste aparelho pode não ter o treino: o que o golpe faz vai junto com a vaga */
    const pack=m=>({category:m.category||"Status",power:Number(m.power||0),powerLabel:m.powerLabel||"",accuracy:Number(m.accuracy||0),accuracyLabel:m.accuracyLabel||"",alwaysHits:!!m.alwaysHits,effectChance:Number(m.effectChance||0),description:String(m.description||"").slice(0,700),source:m.source||"",...(m.tags?.length?{tags:m.tags.slice(0,12)}:{})});
    function give(p,q,n){if(q.k==="abil"){p.abilTrain=p.abilTrain&&typeof p.abilTrain==="object"?p.abilTrain:{};p.abilTrain[q.w]=q.got;return;}const t=entry(p,q);if(t)t.successes=Math.min(Number(t.required||5),Number(t.successes||0)+n);}
    function finish(p,q){
      if(q.k!=="abil"){p.trainingMoves=Array.isArray(p.trainingMoves)?p.trainingMoves:[];p.moves=Array.isArray(p.moves)?p.moves:[];const t=entry(p,q)||{id:q.tid,name:q.w,elementType:q.ty,...(q.m||{})};window.hhArchive.learn(p,t,1);}
      else{delete p.abilTrain?.[q.w];if(!knows(p,q.w)){const a=(()=>{try{return findCustomAbility(q.w);}catch(e){return null;}})();p.abilityMemory=Array.isArray(p.abilityMemory)?p.abilityMemory:[];
        p.abilityMemory.push({id:uid(),name:q.w,description:a?.description||q.d||"",hidden:false,custom:!q.sp,source:a?"Compêndio Principal":"Academia",section:a?.section||"",primary:!!a});try{renderAbilityMemory();}catch(e){}}}
      try{window.hhLife?.addEntry(p,{kind:"moment",title:"Treinou na Academia",text:`Aprendeu ${q.w} em ${pl(q.req,"aula","aulas")}.`});}catch(e){}
    }

    /* ---------- escolher ---------- */
    const S=()=>ui.ac=ui.ac&&typeof ui.ac==="object"?ui.ac:{k:""};
    const mon=()=>(state.pokemon||[]).find(p=>p.id===S().mon),busy=p=>!!C.state?.acad?.[`${me()}:${p.id}`];
    async function verdict(p,n){const V=window.hhTmForge?.verdict;if(!V)return false;for(let i=0;i<40;i++){const v=V(p,{name:n});if(!v.pending)return !!v.legal;await new Promise(r=>setTimeout(r,250));}return false;}
    const set=(d,err="")=>{const u=S();u.draft=d;u.err=err;};
    async function pickMove(n){
      const p=mon();if(!p||!n)return;if((p.moves||[]).some(m=>same(m.name,n))){set(null,`${p.name} já sabe ${n}.`);return;}
      const t=(p.trainingMoves||[]).find(m=>same(m.name,n));if(t){pickOld(t.id);return;}
      try{const mv=await fetchMoveCached(n),ok=await verdict(p,mv.name);set({k:"move",w:mv.name,mv,type:ok?"natural":"rare"});}catch(e){set(null,e.message||"Não achei esse golpe.");}
    }
    function pickOld(id){const p=mon(),t=(p?.trainingMoves||[]).find(m=>m.id===id);if(!t)return;set({k:S().k==="tv"&&isTm(t)?"tv":"move",w:t.name,mv:{...t,type:t.elementType},type:t.trainingType||"rare",tid:t.id,got:Number(t.successes||0),req:Number(t.required||5)});}
    async function pickTm(id){const p=mon(),it=tms().find(i=>i.id===id);if(!p||!it)return;const mv=it.tm.move;if((p.moves||[]).some(m=>same(m.name,mv.name))){set(null,`${p.name} já sabe ${mv.name}.`);return;}
      const t=(p.trainingMoves||[]).find(m=>same(m.name,mv.name));if(t&&isTm(t)){pickOld(t.id);return;}if(t){set(null,`${p.name} já está treinando ${mv.name} sem o TM.`);return;}
      set({k:"tv",w:mv.name,mv,type:await verdict(p,mv.name)?"tm":"tm-illegal",tm:id});}
    async function pickAbil(n){const p=mon();if(!p||!n)return;if(knows(p,n)){set(null,`${p.name} já tem ${n}.`);return;}const sp=own(p).some(a=>same(a,n)),a=bank().find(q=>same(q.name,n));
      if(!sp&&!a){let x=null;try{x=findCustomAbility(n);}catch(e){}set(null,x?`${x.name} não se ensina na Academia. Fale com o Mestre.`:"Não achei essa ability.");return;}
      let d=a?.description||"";if(!d)try{d=await fetchAbilityDescription(n);}catch(e){}const w=a?.name||own(p).find(q=>same(q,n))||n;set({k:"abil",w,d,type:sp?"abil":"abilx",sp,got:Math.min(Number(p.abilTrain?.[w]||0),A.need[sp?"abil":"abilx"]-1)});}
    const calc=(d,s)=>{const req=d.req||A.need[d.type]||10,got=d.got||0,step=A.step(lv(s),d.k==="tv");return {req,got,left:req-got,step,ms:(req-got)*step*H,cost:(req-got)*(A.pay[d.type]||300)};};

    async function start(){
      const u=S(),d=u.draft,p=mon(),s=C.state;if(!d||!p||!lv(s))return;const q=calc(d,s);if(q.left<1){toast("Este treino já está completo: aprenda no Arquivo da ficha.");return;}if(money()<q.cost){toast(`As aulas custam ${rs(q.cost)}.`);return;}
      if(d.tm&&!tms().some(i=>i.id===d.tm)){toast("Esse TM não está mais na Mochila.");set(null);return;}
      const img=await smallArt(pImg(p)),key=`${me()}:${p.id}`,tid=d.tid||(d.k==="abil"?"":uid()),types=[p.type1,p.type2].filter(Boolean).map(t=>{try{return normalizeTypeName(t);}catch(e){return t;}});
      const ok=await mutate(s=>{s.acad=s.acad&&typeof s.acad==="object"?s.acad:{};const L=mineL(s);if(s.acad[key]){toast(`${p.name} já está em aula.`);return false;}
        if(d.k==="tv"?L.some(z=>z.k==="tv"):L.filter(z=>z.k!=="tv").length>=A.max[lv(s)]){toast(d.k==="tv"?"Você já tem um Pokémon no telão.":"Seu lugar no tatame já está ocupado.");return false;}
        s.acad[key]={by:me(),byName:myName(),mon:p.id,name:String(p.name||"Pokémon").slice(0,30),img:img||"",types,k:d.k,w:String(d.w).slice(0,40),ty:d.mv?.type||"",tid,got:q.got,req:q.req,step:q.step*H,start:Date.now(),...(d.mv?{m:pack(d.mv)}:{}),...(d.k==="abil"?{sp:d.sp?1:0,...(d.d&&!bank().some(a=>same(a.name,d.w))?{d:d.d.slice(0,600)}:{})}:{})};
        say(s,`${p.name} (${myName()}) ${d.k==="tv"?`foi assistir ao TM de ${d.w}`:`começou a treinar ${d.w}`} na Academia.`);});
      if(ok!==true)return;
      if(d.tm)window.hhTmForge.teach(d.tm,p,{quiet:1,tid});
      else if(d.k!=="abil"&&!d.tid){const m=d.mv;p.trainingMoves=Array.isArray(p.trainingMoves)?p.trainingMoves:[];p.trainingMoves.push({id:tid,name:m.name,elementType:m.type,category:m.category,power:Number(m.power||0),powerLabel:m.powerLabel||"",accuracy:Number(m.accuracy||0),accuracyLabel:m.accuracyLabel||"",alwaysHits:!!m.alwaysHits,effectChance:Number(m.effectChance||0),description:m.description||"",source:m.source||"",tags:[...(m.tags||[])],learnableBy:[...(m.learnableBy||[])],learnRule:m.learnRule||"",trainingType:d.type,successes:0,required:q.req,active:false});}
      charge(q.cost);ui.ac={k:""};sfx("level");X.moved();
    }
    async function stop(key){
      const q0=C.state?.acad?.[key];if(!q0||!confirm(`Parar o treino de ${q0.name}? As aulas que já terminaram continuam valendo.`))return;await sync();if(!C.state?.acad?.[key])return;
      await mutate(s=>{if(!s.acad?.[key]||s.acad[key].by!==me())return false;delete s.acad[key];say(s,`${q0.name} saiu da Academia.`);});sfx("cancel");X.moved();
    }

    /* ---------- tela ---------- */
    const now=()=>Date.now(),what=q=>q.k==="tv"?"No telão":q.k==="abil"?"Ability":"Golpe";
    function card(q,mine){const n=A.next(q,now()),p=mine&&localMon(q);
      return `<article class="cm8-row ac8-run${mine?" mine":""}">${face(q)}<div><b>${esc(q.name)}: ${esc(q.w)}</b><small>${chip(q.ty)}${what(q)}${mine?"":` · de ${esc(q.byName||"alguém")}`} · aula ${n.n} de ${q.req}</small>${bar(q.start-q.got*q.step,A.end(q))}<small>Próxima aula em ${timer_(n.at,"instantes")} · aprende em ${timer_(A.end(q),"instantes")}</small>${mine&&!p?`<small class="warn">Este Pokémon não está mais na sua ficha.</small>`:""}</div>${mine?`<span class="cm8-acts">${btn("Parar","acstop",q.key,{cls:"mini"})}</span>`:""}</article>`;}
    function draftCard(s){const u=S(),d=u.draft;if(u.err)return `<p class="warn">${esc(u.err)}</p>`;if(!d)return "";const q=calc(d,s),t=ms=>fmt(ms).replace(/h00$/,"h");let desc=d.d||d.mv?.description||"";try{if(d.mv)desc=translateMoveEffectPt(desc);}catch(e){}
      return `<article class="ac8-draft"><header><b>${esc(d.w)}</b>${chip(d.mv?.type)}<small>${esc(d.mv?facts(d.mv):"")}</small></header>${desc?`<p>${esc(desc)}</p>`:""}<div class="cm8-tiles"><div class="cm8-tile"><b>${q.left}</b><small>${q.got?`aulas (já fez ${q.got})`:q.left===1?"aula":"aulas"}</small></div><div class="cm8-tile"><b>${q.step}h</b><small>cada aula</small></div><div class="cm8-tile"><b>${t(q.ms)}</b><small>no total</small></div><div class="cm8-tile"><b>${rs(q.cost)}</b><small>${esc(HOW[d.type]||"")}</small></div></div>${d.tm?"<p>Começar gasta o TM.</p>":""}${btn(d.k==="tv"?"Começar a assistir":"Começar o treino","acgo","",{cls:"gold big",off:money()<q.cost})}</article>`;}
    const cell=(a,v,b,sm,art="",cls="")=>`<button type="button" class="${cls}" data-ch="${a}" data-v="${esc(v)}" data-n="${esc(X.fold(b))}">${art}<b>${esc(b)}</b><small>${sm}</small></button>`;
    const grid=(L,ph,more="")=>`<div class="cm8-pick ac8-pick"><span class="ac8-q"><input type="search" data-filter value="${esc(S().q||"")}" placeholder="${ph}" aria-label="${ph}">${more}</span><div>${L.join("")}</div></div>`;
    function choose(s,p){
      const u=S();if(u.k==="move"){
        if(u.setOf!==p.id){u.setOf=p.id;u.set=null;Promise.resolve(window.hhTmForge?.moves?.(p)).then(x=>x,()=>null).then(x=>{if(S()===u&&u.setOf===p.id){u.set=x||new Set();X.render();}});}
        const known=n=>(p.moves||[]).some(m=>same(m.name,n)),old=(p.trainingMoves||[]).filter(t=>Number(t.successes||0)<Number(t.required||5)),L=[...(u.set||[])].map(name).filter(n=>!known(n)&&!old.some(t=>same(t.name,n))).sort((a,b)=>a.localeCompare(b));
        return `${old.length?`<div class="cm8-pick ac8-pick"><div>${old.map(t=>cell("acold",t.id,t.name,`Continuar: ${Number(t.successes||0)}/${Number(t.required||5)}`,"",u.draft?.tid===t.id?"on":"")).join("")}</div></div>`:""}${u.set?grid(L.map(n=>cell("acmove",n,n,"5 aulas","",same(u.draft?.w,n)?"on":"")),"Procurar golpe",btn("Buscar fora da lista","acfind","",{cls:"mini"})):"<p>Vendo o que a espécie aprende…</p>"}<p>Golpe da espécie: 5 aulas. De fora da lista: 10 aulas.</p>`;}
      if(u.k==="abil"){const o=own(p).filter(n=>!knows(p,n)),B=bank().map(a=>a.name).filter(n=>!knows(p,n)&&!o.some(q=>same(q,n))).sort((a,b)=>a.localeCompare(b));
        return `${grid([...o.map(n=>cell("acabil",n,n,"Da espécie · 10 aulas","",same(u.draft?.w,n)?"on":"")),...B.map(n=>cell("acabil",n,n,p.abilTrain?.[n]?`Continuar: ${p.abilTrain[n]}/30`:"30 aulas","",same(u.draft?.w,n)?"on":""))],"Procurar ability")}<p>Domínios e abilities exclusivas só com o Mestre.</p>`;}
      const T=tms(),old=(p.trainingMoves||[]).filter(t=>isTm(t)&&Number(t.successes||0)<Number(t.required||3));
      return T.length||old.length?`<div class="cm8-pick ac8-pick"><div>${old.map(t=>cell("acold",t.id,t.name,`Continuar: ${Number(t.successes||0)}/${Number(t.required||3)}`,ic("ic_tm",30),u.draft?.tid===t.id?"on":"")).join("")}${T.map(i=>cell("actm",i.id,i.tm.move.name,`${esc(i.tm.move.type)} · ×${Number(i.qty)}`,`<img src="${esc(X.itemSprite("tm-"+String(i.tm.type).toLowerCase()))}" alt="" width="30" height="30">`,u.draft?.tm===i.id?"on":"")).join("")}</div></div>`:`<p>Você não tem nenhum TM. Eles são gravados no Criador de TM, dentro da Mochila.</p>`;
    }
    function tab(s){
      const n=lv(s);if(!n)return X.gate("academia","academia1","Aqui seus Pokémon aprendem golpes e abilities novas com o tempo, mesmo com o jogo fechado.");
      const u=S(),mine=mineL(s),oth=all(s).filter(q=>q.by!==me()),tat=mine.filter(q=>q.k!=="tv").length,tv=mine.some(q=>q.k==="tv"),p=mon(),ok=ui.acOk&&now()-ui.acOk.at<12e4?ui.acOk.L:[];
      const full=u.k==="tv"?tv:tat>=A.max[n],K=[["move","Golpe","ic_haltere"],["abil","Ability","estouro"],["tv","Telão (TM)","ic_tm"]];
      const list=(state.pokemon||[]).filter(q=>!busy(q)).sort((a,b)=>((a.storageGroup||"team")==="team"?0:1)-((b.storageGroup||"team")==="team"?0:1));
      return `${ok.length?sec("Aprendeu!",`<div class="cm8-list">${ok.map(q=>row(face(q),`${esc(q.name)} aprendeu ${esc(q.w)}`,q.k==="abil"?"Está em Abilities, no Arquivo da ficha. Ative quando quiser.":"Está na Memória de Moves. Ative em Golpes & Habilidade.","","good")).join("")}</div>`):""}
        ${mine.length?sec("Em treino",`<div class="cm8-list">${mine.map(q=>card(q,1)).join("")}</div>`):""}
        ${sec("Novo treino",`<div class="ac8-kinds">${K.map(([k,t,i])=>`<button type="button" data-ch="ackind" data-v="${k}" aria-pressed="${u.k===k}">${ic(i,34)}<span><b>${t}</b><small>${k==="tv"?`${A.step(n,1)}h por aula`:`${A.step(n)}h por aula`}</small></span></button>`).join("")}</div>
          ${!u.k?"":full?`<p class="warn">${u.k==="tv"?"Seu Pokémon ainda está assistindo no telão.":`Seu${A.max[n]>1?"s lugares no tatame já estão ocupados":" lugar no tatame já está ocupado"}.${n<2?" A Academia maior dá mais um.":""}`}</p>`
            :!p?X.pickGrid(list.map(q=>({id:q.id,name:q.name,img:pImg(q),sub:`Nv. ${Number(q.level||1)}`})),"acmon",null,"Nenhum Pokémon livre.")
            :`<div class="cm8-list">${row(face({name:p.name,img:pImg(p),types:[p.type1]}),esc(p.name),`Nv. ${Number(p.level||1)}`,btn("Trocar","acmon","",{cls:"mini"}))}</div>${u.busy?"<p>Um momento…</p>":draftCard(s)}${choose(s,p)}`}`)}
        ${oth.length?sec("Colegas treinando",`<div class="cm8-list">${oth.map(q=>card(q,0)).join("")}</div>`):""}`;
    }
    async function act(a,v,root){
      const u=S();if(a==="ackind"){ui.ac={k:v,mon:u.mon};}else if(a==="acmon"){ui.ac={k:u.k,mon:v||null};}
      else if(a==="acmove")await pickMove(v);else if(a==="acold")pickOld(v);else if(a==="actm")await pickTm(v);else if(a==="acabil")await pickAbil(v);
      else if(a==="acfind"){const q=root.querySelector(".ac8-pick [data-filter]")?.value.trim();if(!q){toast("Escreva o nome do golpe.");return;}await pickMove(q);}
      else if(a==="acgo")await start();else if(a==="acstop")await stop(v);if(/^ac(move|old|tm|abil|find)$/.test(a))ui.acTop=1;
    }
    const clocks=s=>all(s).map(q=>({h:face(q),t:`${q.name}: ${q.w}`,sub:`${q.k==="tv"?"Telão":"Academia"}, aula ${A.next(q,now()).n} de ${q.req}`,at:A.end(q),from:q.start-q.got*q.step}));
    return {own,tab,act,sync,clocks,all:()=>all(C.state),lv:()=>lv(C.state),info:key=>{const q=C.state?.acad?.[key];return q?{...q,at:A.next(q,now()).at,n:A.next(q,now()).n,end:A.end(q)}:null;}};
  };
})();
