/* ============================================================
   V8 — Concursos Pokémon: Teatro de Helikon. Regras em concurso-regras-v8.js,
   arte em assets/concurso. explore-v7.js chama hhConcurso(ctx).
   Em grupo quem abre a sala manda: junta as escolhas de todos e devolve a rodada;
   cada tela refaz a mesma conta. Quem só assiste bate palmas (até 10 pontos).
   Fica no Pokémon: p.concurso = {cond:{…}, fitas:{estilo:1..4}}.
   ============================================================ */
(function(){
  "use strict";
  window.hhConcurso=function(c){
    const R=window.hhConcursoRegras,AT=window.hhConcursoArte||{},V="20261225d1",W=()=>window.hhWorld,TS=()=>window.hhTrainerSprites,{esc,sfx,toast}=c;if(!R)return null;
    const {CAT,KS,PAPEL,RANK}=R,TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pick=L=>L[Math.floor(Math.random()*L.length)],br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR");
    const lite=()=>document.documentElement.classList.contains("hh-lite")||document.body.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion:reduce)").matches;
    const S_="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
    const ROUPA={estilo:["banho","Banho"],beleza:["natal","Natal"],fofura:["natal","Natal"],astucia:["frio","Frio"],forca:["","do dia a dia"]};
    /* adversários da casa: nome, boneco, Pokémon e golpes (nome/tipo/poder) */
    const RIV={estilo:[["Téo","motoqueiro",135,"Jolteon","Thunderbolt/Electric/90,Thunder/Electric/110,Charge/Electric/0,Agility/Psychic/0"],["Ícaro","gr_raio",398,"Staraptor","Brave Bird/Flying/120,Aerial Ace/Flying/60,Agility/Psychic/0,Close Combat/Fighting/120"],["Drica","punk",373,"Salamence","Dragon Claw/Dragon/80,Dragon Dance/Dragon/0,Fly/Flying/90,Roar/Normal/0"],["Cassandra","dragoes",212,"Scizor","Metal Claw/Steel/50,Swords Dance/Normal/0,X-Scissor/Bug/80,Double Hit/Normal/35"]],
      beleza:[["Marina","nadadora",350,"Milotic","Surf/Water/90,Aqua Ring/Water/0,Ice Beam/Ice/90,Hydro Pump/Water/110"],["Selene","gr_mar",134,"Vaporeon","Water Pulse/Water/60,Rain Dance/Water/0,Aurora Beam/Ice/65,Acid Armor/Poison/0"],["Aurélio","gr_fogo",38,"Ninetales","Flamethrower/Fire/90,Sunny Day/Fire/0,Will-O-Wisp/Fire/0,Fire Blast/Fire/110"],["Neide","esquiadora",471,"Glaceon","Icy Wind/Ice/55,Hail/Ice/0,Blizzard/Ice/110,Mirror Coat/Psychic/0"]],
      fofura:[["Mimi","moca",35,"Clefairy","Sweet Kiss/Fairy/0,Moonlight/Fairy/0,Sing/Normal/0,Disarming Voice/Fairy/40"],["Bento","menino",300,"Skitty","Attract/Normal/0,Tail Whip/Normal/0,Double Slap/Normal/15,Charm/Fairy/0"],["Flora","jardineira",417,"Pachirisu","Sweet Kiss/Fairy/0,Charm/Fairy/0,Spark/Electric/65,Discharge/Electric/80"],["Dona Nina","senhora",39,"Jigglypuff","Sing/Normal/0,Defense Curl/Normal/0,Rollout/Rock/30,Play Rough/Fairy/90"]],
      astucia:[["Otto","cientista",65,"Alakazam","Psychic/Psychic/90,Calm Mind/Psychic/0,Trick/Psychic/0,Future Sight/Psychic/120"],["Lívia","medium",429,"Mismagius","Shadow Ball/Ghost/80,Confuse Ray/Ghost/0,Nasty Plot/Dark/0,Hex/Ghost/65"],["Abel","anciao",164,"Noctowl","Hypnosis/Psychic/0,Extrasensory/Psychic/80,Reflect/Psychic/0,Dream Eater/Psychic/100"],["Ivy","gr_mata",3,"Venusaur","Sleep Powder/Grass/0,Petal Blizzard/Grass/90,Growth/Normal/0,Solar Beam/Grass/120"]],
      forca:[["Bruno","carateca",68,"Machamp","Bulk Up/Fighting/0,Cross Chop/Fighting/100,Brick Break/Fighting/75,Rock Slide/Rock/75"],["Petra","arqueologa",248,"Tyranitar","Crunch/Dark/80,Sandstorm/Rock/0,Stone Edge/Rock/100,Earthquake/Ground/100"],["Rui","montanhista",143,"Snorlax","Body Slam/Normal/85,Stockpile/Normal/0,Belly Drum/Normal/0,Heavy Slam/Steel/80"],["Zeca","minerador",76,"Golem","Rollout/Rock/30,Defense Curl/Normal/0,Explosion/Normal/250,Earthquake/Ground/100"]]};
    const golpeTxt=s=>{const [name,type,power]=s.split("/");return R.golpe({name,type,power:+power,category:+power?"Special":"Status"});};
    const rnd=(a,b)=>a+Math.random()*(b-a);
    function rival(k,rk,fora){const Q=RIV[k].filter(q=>!fora.includes(q[0])),[n,art,id,pn,mv]=pick(Q.length?Q:RIV[k]),[a,b]=RANK[rk].c,v=()=>Math.round(rnd(a,b));const o={brilho:v()};for(const q of KS)o[q]=Math.round(v()*(q===k?1:.6));return {id:"npc:"+n,n,art,npc:1,pn,dex:id,sh:0,img:"",c:o,roupa:rk+1,G:mv.split(",").map(golpeTxt)};}
    const rivais=(k,rk,n,L=[])=>{while(L.length<n)L.push(rival(k,rk,L.map(q=>q.n)));return L;};

    /* ---------- o que é do jogador ---------- */
    const est=()=>{const t=c.trainer();t.concurso=t.concurso&&typeof t.concurso==="object"?t.concurso:{};return t.concurso;};
    const guarda=()=>{c.save();try{c.renderAll();}catch(e){}};
    const dexOf=p=>{try{return Number(officialPokedexId(p))||0;}catch(e){return 0;}};
    const golpes=p=>(p.moves||[]).filter(m=>m?.name&&!(typeof isMoveLevelLocked==="function"&&isMoveLevelLocked(m,p))).map(m=>({...R.golpe(m),on:!!m.active}));
    const roupaDe=()=>String(window.hhRoupa?.dress(c.myLook())||c.myLook()||"").split(":")[1]||"";
    const roupaPts=k=>roupaDe()===ROUPA[k][0]?5:2;
    const imgDe=p=>{let u="";try{u=displayPokemonImage(p)||p.imageUrl||"";}catch(e){}return u;};
    /* o que vai pela rede: nada de imagem embutida */
    function meu(){const p=ui.p,u=imgDe(p),id=dexOf(p),L=golpes(p).filter(g=>ui.G.includes(g.n)).slice(0,4);while(L.length<1)L.push(R.golpe({name:"Struggle",type:"Normal",power:50}));
      return {id:"eu",n:c.myName(),art:window.hhRoupa?.dress(c.myLook())||c.myLook(),pn:String(p.name||"").slice(0,24),dex:id<1300?id:0,sh:p.shiny?1:0,img:/^https:\/\/.{8,240}$/.test(u)&&!/PokeAPI\/sprites/.test(u)?u:"",mimg:u,c:R.cond(p),roupa:roupaPts(ui.k)+(Object.values(window.hhItensUso?.LENCO||{}).some(([k,l],i)=>k===ui.k&&["red scarf","blue scarf","pink scarf","green scarf","yellow scarf"][i]===String(p.heldItem||"").trim().toLowerCase())?4:0),G:L.map(({n,t,k,e,v,s})=>({n,t,k,e,v,s}))};}
    const txt=(v,n)=>String(v??"").slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(Number(v)||0)));
    function limpa(q,id){if(!q||!Array.isArray(q.G))return null;const o={id:txt(id||q.id,60),n:txt(q.n,18)||"Amigo",art:txt(q.art,24),npc:q.npc?1:0,pn:txt(q.pn,24)||"Pokémon",dex:num(q.dex,0,1300),sh:q.sh?1:0,img:/^https:\/\/[^"'<>\s]{8,240}$/.test(q.img||"")?q.img:"",c:R.cond({concurso:{cond:q.c}}),roupa:num(q.roupa,0,9),G:[]};
      for(const g of q.G.slice(0,4)){if(!CAT[g?.k]||!PAPEL[g?.e])continue;o.G.push({n:txt(g.n,30),t:R.TIPO[g.t]?g.t:"Normal",k:g.k,e:g.e,v:PAPEL[g.e].v,s:g.s?1:0});}return o.G.length?o:null;}

    /* ---------- tela ---------- */
    let box=null,ui=null,sheet=null,bg=null,carga=null,cv=null,g=null,raf=0;
    const im=(u,cors)=>new Promise((ok,no)=>{const i=new Image();if(cors)i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=no;i.src=u;});
    const carrega=()=>carga=carga||Promise.all([im("assets/webp/concurso/pecas.webp?v="+V),im("assets/webp/concurso/palco.webp?v="+V)]).then(([a,b])=>{sheet=a;bg=b;}).catch(e=>{carga=null;throw e;});
    const TH={},th=(n,z=2,al="")=>{const a=AT[n];if(!a||!sheet)return "";if(!TH[n]){const q=document.createElement("canvas");q.width=a[2];q.height=a[3];q.getContext("2d").drawImage(sheet,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);TH[n]=q.toDataURL();}return `<img src="${TH[n]}" width="${a[2]*z}" height="${a[3]*z}" alt="${al}">`;};
    const cat=(k,z=1.5)=>th("cat_"+k,z,CAT[k].n),fita=(k,n,z=1.5)=>th(`fita_${k}${n-1}`,z,`Fita ${CAT[k].n} ${RANK[n-1].n}`);
    function monta(){if(box)return;box=document.createElement("section");box.className="cc8";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Concurso Pokémon");box.addEventListener("click",clica);for(const t of ["keyup","pointerdown","wheel","touchstart"])box.addEventListener(t,e=>e.stopPropagation(),{passive:true});
      box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();sair();}else if(ui?.toque&&/^( |Enter)$/.test(e.key)){e.preventDefault();ui.toque();}else if(/^[1-4]$/.test(e.key)&&ui?.pede)box.querySelector(`[data-cc=joga][data-v="${+e.key-1}"]`)?.click();});W().stop();(document.fullscreenElement||document.body).append(box);}
    function fecha(){cancelAnimationFrame(raf);clearTimeout(ui?.tm);clearInterval(ui?.iv);musica(0);box?.remove();box=null;cv=null;ui=null;try{W().focus();}catch(e){}}
    function sair(){if(!ui)return;if(ui.show&&!ui.show.fim&&!ui.plateia&&!confirm("Sair agora abandona o concurso. Sair?"))return;if(ui.sala)tell(ui.sala.dono?"fim":"sai",{});fecha();}
    async function abre(aba="prova",op={}){
      if(ui)return;const T=c.team();if(!T.length&&!op.plateia){toast("Coloque um Pokémon na equipe primeiro.");return;}
      ui={aba,p:T[0],k:"estilo",rk:0,G:[],sala:null,show:null};monta();box.innerHTML=`<div class="cc8-load">Abrindo as cortinas…</div>`;box.tabIndex=-1;box.focus({preventScroll:true});sfx("page");
      try{await carrega();}catch(e){toast("O teatro não carregou. Confira a conexão.");fecha();return;}if(!ui)return;Object.assign(ui,op);escolheMon(ui.p);if(op.pronto)op.pronto();else menu();
    }
    function escolheMon(p){if(!p)return;ui.p=p;const L=golpes(p),on=L.filter(q=>q.on);ui.G=(on.length?on:L).slice(0,4).map(q=>q.n);ui.rk=Math.min(ui.rk,R.fita(p,ui.k),3);}
    /* pentágono da condição */
    function radar(cd){const P=(f)=>KS.map((k,i)=>{const a=-Math.PI/2+i*TAU/5,r=typeof f==="number"?f:8+44*cd[k]/100;return `${(70+Math.cos(a)*r).toFixed(1)},${(64+Math.sin(a)*r).toFixed(1)}`;}).join(" ");return `<svg viewBox="0 0 140 128" role="img" aria-label="${KS.map(k=>`${CAT[k].n} ${cd[k]}`).join(", ")}"><polygon points="${P(52)}" class="f"/><polygon points="${P(30)}" class="g"/><polygon points="${P(cd)}" class="v"/>${KS.map((k,i)=>{const a=-Math.PI/2+i*TAU/5;return `<circle cx="${70+Math.cos(a)*52}" cy="${64+Math.sin(a)*52}" r="5" fill="${CAT[k].c}" stroke="#241822" stroke-width="2"/>`;}).join("")}</svg>`;}
    const monBtn=(p)=>`<button type="button" class="cc8-mon${ui.p===p?" on":""}" data-cc="mon" data-v="${esc(p.id)}" aria-pressed="${ui.p===p}"><img src="${esc(imgDe(p))}" alt=""><b>${esc(p.name)}</b><span>${KS.map(k=>{const f=R.fita(p,k);return f?`<i style="background:${CAT[k].c}" title="${CAT[k].n} ${RANK[f-1].n}"></i>`:"";}).join("")}</span></button>`;
    const ABAS=[["prova","Participar"],["petisco","Petiscos"],["fitas","Fitas"],["ajuda","Como funciona"]];
    function menu(){
      ui.show=null;const p=ui.p,cd=R.cond(p),T=c.team(),D=est(),ganhos=[];
      const topo=`<header class="cc8-top"><b>Teatro de Helikon</b><nav>${ABAS.map(([k,n])=>`<button type="button" data-cc="aba" data-v="${k}" class="${ui.aba===k?"on":""}" ${ui.aba===k?'aria-current="page"':""}>${n}</button>`).join("")}</nav><button type="button" data-cc="x" aria-label="Fechar">✕</button></header>`;
      const time=`<div class="cc8-time">${T.map(monBtn).join("")}</div>`,barras=`<div class="cc8-cond">${radar(cd)}<ul>${KS.map(k=>`<li style="--c:${CAT[k].c}">${cat(k,1.2)}<span>${CAT[k].n}</span><i><u style="width:${cd[k]}%"></u></i><b>${cd[k]}</b></li>`).join("")}<li style="--c:#c8b060" title="Cada petisco aumenta o brilho. Com 100, o Pokémon não come mais.">${th("est",1.4)}<span>Brilho</span><i><u style="width:${cd.brilho}%"></u></i><b>${cd.brilho}</b></li></ul></div>`;
      let h="";
      if(ui.aba==="prova"){
        const L=golpes(p),mx=Math.min(3,R.fita(p,ui.k)),rp=ROUPA[ui.k],tem=roupaPts(ui.k)===5;
        h=`<div class="cc8-duas"><section><h3>Quem sobe ao palco</h3>${time}${barras}</section><section><h3>Categoria</h3><div class="cc8-cats">${KS.map(k=>`<button type="button" data-cc="cat" data-v="${k}" class="${ui.k===k?"on":""}" style="--c:${CAT[k].c};--l:${CAT[k].l}" aria-pressed="${ui.k===k}">${cat(k,1.8)}<b>${CAT[k].n}</b></button>`).join("")}</div>
          <h3>Prova</h3><div class="cc8-ranks">${RANK.map((r,i)=>`<button type="button" data-cc="rank" data-v="${i}" class="${ui.rk===i?"on":""}" ${i>mx?"disabled":""} aria-pressed="${ui.rk===i}">${th(`fita_${ui.k}${i}`,1.1)}<b>${r.n}</b><small>${i>mx?"Precisa da fita anterior":D.dia?.[ui.k+i]===day()?`${br(r.din*.25)} (já venceu hoje)`:br(r.din)}</small></button>`).join("")}</div>
          <h3>Golpes <small>${ui.G.length} de 4</small></h3><div class="cc8-gs">${L.length?L.map(q=>gBtn(q,"golpe",ui.G.includes(q.n))).join(""):"<p>Este Pokémon não tem golpes na ficha.</p>"}</div>
          <p class="cc8-dica">${tem?`Sua roupa combina com ${CAT[ui.k].n}: +5 pontos.`:`Roupa que combina com ${CAT[ui.k].n}: <b>${rp[1]}</b> (+5 pontos em vez de +2). Troque em Boneco.`}</p></section></div>
          <footer><button type="button" class="ok" data-cc="solo" ${L.length&&ui.G.length?"":"disabled"}>Entrar no concurso</button><button type="button" data-cc="chamar" ${L.length&&ui.G.length?"":"disabled"}>Chamar a mesa</button></footer>`;
      }else if(ui.aba==="petisco"){
        const Q=despensa(),bl=p.naturePlus||"",mn=p.natureMinus||"";
        h=`<div class="cc8-duas"><section><h3>Quem vai comer</h3>${time}${barras}</section><section><h3>Frutas e pratos</h3><p class="cc8-dica">Cada fruta melhora a condição do seu sabor. Pratos do Chalé rendem mais. ${bl?"A Nature dele muda um pouco o gosto.":""}</p><div class="cc8-pet">${Q.length?Q.map(q=>{const gn=R.ganho(q.id,bl,mn);return `<button type="button" data-cc="come" data-v="${esc(q.id)}" ${cd.brilho>=100?"disabled":""}>${q.ic}<span><b>${esc(q.n)} ×${q.q}</b><small>${KS.filter(k=>gn[k]).map(k=>`<em style="--c:${CAT[k].d}">${CAT[k].n} +${gn[k]}</em>`).join(" ")}</small></span></button>`;}).join(""):"<p>Você não tem frutas nem pratos. Colha na Horta do Chalé ou procure na exploração.</p>"}</div>${cd.brilho>=100?"<p class='cc8-dica'><b>Ele está satisfeito.</b> A condição de agora é a definitiva.</p>":""}</section></div>`;
      }else if(ui.aba==="fitas"){
        const A=(state.pokemon||[]).filter(q=>KS.some(k=>R.fita(q,k)));
        h=`<section class="cc8-fitas"><p class="cc8-dica">Vitórias: <b>${Number(D.v||0)}</b>. Fitas são do Pokémon que ganhou.</p>${A.length?A.map(q=>`<article><img src="${esc(imgDe(q))}" alt=""><b>${esc(q.name)}</b><div>${KS.map(k=>{const f=R.fita(q,k);return f?fita(k,f,1.3):"";}).join("")}</div></article>`).join(""):"<p>Nenhuma fita ainda. A primeira é sempre a mais bonita.</p>"}</section>`;
      }else h=`<section class="cc8-ajuda"><ol><li><b>Entrada.</b> Vale a condição do Pokémon na categoria, um pouco das vizinhas, o brilho e a sua roupa.</li><li><b>Cinco rodadas.</b> Escolha um golpe e toque quando o anel fechar. Cada coração vale 2 pontos.</li><li><b>A plateia.</b> Golpe da categoria enche a barra. Quando ela completa, o próximo a encher faz um <b>Show ao vivo</b>: +6 corações.</li><li><b>Combo.</b> Um golpe de Anima, Protege ou Clima e, na rodada seguinte, um golpe de dano do mesmo tipo: corações em dobro.</li><li><b>Não repita.</b> O mesmo golpe duas vezes seguidas perde 3 corações.</li></ol><h3>A roda das categorias</h3><div class="cc8-roda">${KS.map(k=>`<span style="--c:${CAT[k].c}">${cat(k,1.6)}${CAT[k].n}</span>`).join("<i>·</i>")}</div><p class="cc8-dica">As vizinhas na roda não atrapalham. As outras duas esfriam a plateia. Estilo e Força também são vizinhas.</p><h3>Papel de cada golpe</h3><dl>${Object.values(PAPEL).map(q=>`<div><dt>${q.n} <span>${th("cor1",1.2).repeat(q.v)}</span></dt><dd>${q.d}</dd></div>`).join("")}</dl></section>`;
      const [corpo,pe]=h.split("<footer>");box.className="cc8 menu";box.innerHTML=topo+`<main>${corpo}</main>`+(pe?`<footer>${pe}`:"");
    }
    const gBtn=(q,a,on,v=q.n,ex="")=>`<button type="button" class="cc8-g${on?" on":""}" data-cc="${a}" data-v="${esc(v)}" style="--c:${CAT[q.k].c};--l:${CAT[q.k].l};--d:${CAT[q.k].d}" ${a==="golpe"?`aria-pressed="${!!on}"`:""} title="${esc(PAPEL[q.e].d)}" ${ex}>${cat(q.k,1.4)}<span><b>${esc(q.n)}</b><small>${PAPEL[q.e].n} · ${PAPEL[q.e].v} corações</small></span></button>`;
    function despensa(){const o=[];for(const s of R.frutas){let n=0;try{n=bagQuantity(s);}catch(e){}if(!n)n=c.giftable().find(q=>q.slug===s)?.q||0;if(n>0)o.push({id:s,n:c.itemName(s),q:n,ic:`<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${s}.png" width="40" height="40" alt="">`});}
      for(const {q,n} of window.hhFood?.list()||[])if(R.PRATO[q.id])o.unshift({id:q.id,n:q.n,q:n,ic:`<img src="${W().art("ic_"+q.id)}" width="40" height="40" alt="">`});return o;}
    function come(id){
      const p=ui.p,nc=R.come(R.cond(p),id,p.naturePlus||"",p.natureMinus||"");if(!nc)return;let ok=false;
      if(R.PRATO[id])ok=!!window.hhFood?.gasta?.(id);else ok=c.takeOne(id);if(!ok){toast("Não achei mais este petisco.");return;}
      p.concurso={...(p.concurso||{}),cond:nc};try{window.hhLife?.addHappy(p,1);}catch(e){}guarda();sfx("heal");const y=box.querySelector("main").scrollTop,foco=id;menu();box.querySelector("main").scrollTop=y;(box.querySelector(`[data-cc=come][data-v="${foco}"]`)||box).focus({preventScroll:true});toast(`${p.name} adorou!`);
    }

    /* ---------- sala com a mesa ---------- */
    const tell=(op,d={},to="")=>W().tell("cc",{op,rid:ui?.sala?.rid,...d},to);
    function chama(){const rid="s"+Math.random().toString(36).slice(2,9);ui.sala={rid,dono:1,k:ui.k,rk:ui.rk,L:[meu()],por:c.myName()};if(W().tell("cc",{op:"abre",rid,ct:ui.k,rk:ui.rk})===false){ui.sala=null;toast("Você está sem conexão com a mesa. Entre numa sessão da Aventura.");return;}
      ui.iv=setInterval(()=>{if(ui?.sala&&!ui.show)tell("abre",{ct:ui.sala.k,rk:ui.sala.rk});},9000);sala();sfx("select");}
    function sala(){const s=ui.sala,eu=s.L.find(q=>q.id==="eu"||q.id===s.meuId);box.className="cc8 menu";
      box.innerHTML=`<header class="cc8-top"><b>${cat(s.k,1.2)} ${CAT[s.k].n} · ${RANK[s.rk].n}</b><span></span><button type="button" data-cc="x" aria-label="Sair">✕</button></header><main class="cc8-sala"><h3>Bastidores</h3><p class="cc8-dica">${s.dono?"Quem estiver na Aventura recebeu o convite. Vagas vazias são da casa.":`Esperando ${esc(s.por)} começar.`}</p><div class="cc8-vagas">${[0,1,2,3].map(i=>{const q=s.L[i];return q?`<article><img src="${esc(fotoDe(q))}" alt=""><b>${esc(q.pn)}</b><small>${esc(q.n)}</small></article>`:`<article class="vaga"><b>Vaga livre</b></article>`;}).join("")}</div>${s.pub?`<p class="cc8-dica">Na plateia: ${s.pub}</p>`:""}</main><footer>${s.dono?`<button type="button" class="ok" data-cc="comeca">Começar${s.L.length<4?" com a casa":""}</button>`:eu?"":`<button type="button" class="ok" data-cc="vem">Participar com ${esc(ui.p?.name||"")}</button>`}</footer>`;}
    const fotoDe=q=>q.mimg||q.img||(q.dex?`${S_}${q.sh?"shiny/":""}${q.dex}.png`:"");
    const envia=()=>{const s=ui.sala;tell("sala",{ct:s.k,rk:s.rk,L:s.L.map(({mimg,...q})=>q.id==="eu"?{...q,id:"dono"}:q),pub:s.pub||0});};
    let convite=null;
    function peer(p,o){
      const id=String(o?.id||""),rid=/^s[a-z0-9]{4,9}$/.test(p.rid||"")?p.rid:"";if(!rid||!id)return;
      if(p.op==="abre"){if(!CAT[p.ct]||!RANK[p.rk]||ui)return;if(c.blocked()||W().talking||convite?.rid===rid&&Date.now()-convite.at<60000)return;convite={rid,at:Date.now()};const nm=String(o.name||"Um amigo").replace(/^♛ /,"");
        W().call(`<b>${esc(nm)}</b> abriu um concurso de <b>${CAT[p.ct].n}</b> (${RANK[p.rk].n})`,"Ir ao teatro",()=>vai(rid,p.ct,+p.rk,id,nm),30000);return;}
      const s=ui?.sala;if(!s||s.rid!==rid)return;
      if(s.dono){
        if(p.op==="entra"&&!ui.show){const q=limpa(p.e,id);if(!q||s.L.length>=4||s.L.some(z=>z.id===id))return;s.L.push(q);s.vis?.delete(id);s.pub=s.vis?.size||0;envia();sala();sfx("select");}
        if(p.op==="olha"){(s.vis=s.vis||new Set()).add(id);s.pub=s.vis.size;envia();if(!ui.show)sala();}
        if(p.op==="sai"){s.vis?.delete(id);if(!ui.show){s.L=s.L.filter(q=>q.id!==id);envia();sala();}else{const i=s.E.findIndex(q=>q.id===id);if(i>=0){s.fora=s.fora||new Set();s.fora.add(i);tentaRodada();}}}
        if(p.op==="joga"&&ui.show){const i=s.E.findIndex(q=>q.id===id);if(i>=0&&+p.r===ui.show.s.r&&s.E[i].G[p.g]){s.J[i]=[+p.g,num(p.q,0,2)];tentaRodada();}}
        if(p.op==="palma"&&ui.show&&!s.E.some(q=>q.id===id)){const i=num(p.i,0,3),kk=id+":"+ui.show.s.r+":"+i;if(!(s.pk=s.pk||new Set()).has(kk)&&s.pk.size<400){s.pk.add(kk);s.palmas[i]++;}}
        return;}
      if(id!==s.donoId)return;
      if(p.op==="sala"&&!ui.show){s.L=(p.L||[]).slice(0,4).map(q=>limpa(q)).filter(Boolean);s.pub=num(p.pub,0,30);s.meuId=W2id();for(const q of s.L)if(q.id===s.meuId&&ui.p)q.mimg=imgDe(ui.p);sala();}
      if(p.op==="comeca"&&!ui.show){const E=(p.E||[]).slice(0,4).map(q=>limpa(q)).filter(Boolean);if(E.length<2)return;const i=E.findIndex(q=>q.id===W2id());if(i>=0)E[i].mimg=imgDe(ui.p);ui.plateia=i<0;s.E=E;inicia(E,i,s.k,s.rk);}
      if(p.op==="rodada"&&ui.show&&+p.r===ui.show.s.r&&!ui.show.ev){const J=(p.J||[]).map((q,i)=>({g:s.E[i]?.G[q[0]]||s.E[i]?.G[0],q:num(q[1],0,2)}));if(J.length===s.E.length)toca(J,p.pub);}
      if(p.op==="fim"&&ui.show&&!ui.show.fim||p.op==="fim"&&!ui.show){toast("A sala foi fechada por quem abriu.");fecha();}
    }
    const W2id=()=>window.hhParty?.id?.()||window.hhMesa?.state?.player||"";
    function vai(rid,k,rk,donoId,por){if(ui){toast("Você já está no teatro.");return;}abre("prova",{pronto(){ui.k=k;ui.rk=rk;ui.sala={rid,k,rk,donoId,por,L:[]};if(R.fita(ui.p,k)<rk){const q=c.team().find(p=>R.fita(p,k)>=rk);if(q)escolheMon(q);}ui.k=k;ui.rk=rk;tell("olha",{},donoId);sala();}});}
    function comeca(){const s=ui.sala;clearInterval(ui.iv);s.E=rivais(s.k,s.rk,4,s.L.slice()).map((q,i)=>i?q:{...q});tell("comeca",{E:s.E.map(({mimg,...q})=>q.id==="eu"?{...q,id:"dono"}:q)});s.J=[];s.palmas=[0,0,0,0];inicia(s.E,0,s.k,s.rk);}
    function tentaRodada(forca){const s=ui?.sala,sh=ui?.show;if(!s?.dono||!sh||sh.ev||sh.fim)return;const L=s.E.map((q,i)=>s.J[i]||(q.npc||s.fora?.has(i)||forca?robo(sh.s,i,q.G,s.rk):null));if(L.includes(null))return;const pub=s.palmas.map(v=>Math.min(3,v));s.palmas=[0,0,0,0];s.J=[];tell("rodada",{r:sh.s.r,J:L,pub});toca(L.map((q,i)=>({g:s.E[i].G[q[0]],q:q[1]})),pub);}
    const robo=(s,i,G,rk)=>{const q=R.robo(s,i,G,rk);return [Math.max(0,G.indexOf(q.g)),q.q];};

    /* ---------- o show ---------- */
    const TP={Normal:["#8c8468","#d8d0b0","#ffffff"],Fire:["#d83818","#ff9a2c","#ffe88c"],Water:["#2468d0","#5cb4ff","#e0f6ff"],Electric:["#d8a010","#ffe04c","#ffffff"],Grass:["#2c8c3c","#7cd858","#e0ffb8"],Ice:["#4ca4d8","#a8ecff","#ffffff"],Fighting:["#a82c24","#ff7a4c","#ffe0c0"],Poison:["#7c349c","#c878e8","#f4d0ff"],Ground:["#94642c","#dcac60","#fff0c0"],Flying:["#7068d0","#b8b0ff","#ffffff"],Psychic:["#d03878","#ff84b8","#ffe4f0"],Bug:["#74881c","#c4dc48","#f8ffc0"],Rock:["#786434","#bca458","#f0e4a8"],Ghost:["#50387c","#9c78dc","#e8dcff"],Dragon:["#4824c0","#8c6cff","#dcd0ff"],Dark:["#382c44","#7c6880","#d8c8d8"],Steel:["#6c7890","#b8c4d8","#ffffff"],Fairy:["#d85c98","#ffa8d0","#fff0f8"]};
    const X0=240,CH=206;let FX=[],TX=[];
    const px=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    function A(n,x,y,o={}){const a=AT[n];if(!a)return;g.save();if(o.al!=null)g.globalAlpha*=o.al;g.translate(Math.round(x),Math.round(y));if(o.a)g.rotate(o.a);if(o.z)g.scale(o.z,o.z);g.drawImage(sheet,a[0],a[1],a[2],a[3],-a[4],-a[5],a[2],a[3]);g.restore();}
    function part(o){if(FX.length<320)FX.push({l:0,g:0,z:2,vx:0,vy:0,life:.8,...o});}
    const rr=(a,b)=>a+Math.random()*(b-a);
    /* efeito do golpe por tipo; k = 0..1 ao longo da apresentação */
    function efeito(t,k,d,e,x,y,show){const [a,b,l]=TP[t]||TP.Normal,n=(lite()?.35:1)*(show?1.8:1),q=d*60*n,go=m=>Math.random()<m*q,cor=()=>pick([a,b,b,l]);
      if(e==="u"||e==="p"||e==="c"){if(go(1.1)){const an=rr(0,TAU);part({x:x+Math.cos(an)*34,y:y+Math.sin(an)*8,vy:-rr(40,110),vx:-Math.cos(an)*10,c:cor(),z:rr(2,4),life:1});}if(e==="p")for(let i=0;i<20;i++){const an=i/20*TAU+k*5;g.globalAlpha=.7;px(x+Math.cos(an)*46-1,y-42+Math.sin(an)*50-1,3,3,l);g.globalAlpha=1;}if(e==="c"&&go(1.4))part({x:rr(90,390),y:rr(20,50),vy:rr(60,130),vx:rr(-20,20),c:cor(),z:rr(2,4),life:1.6});}
      if(/Fire|Dragon/.test(t)){if(go(1.8)){const an=k*16+rr(-.5,.5),r=20+k*50;part({x:x+Math.cos(an)*r,y:y-10+Math.sin(an)*r*.3,vy:-rr(50,130),vx:rr(-14,14),c:cor(),z:rr(3,6),life:.9});}}
      else if(/Water|Poison/.test(t)){if(go(2))for(const s of [-1,1])part({x:x+s*rr(6,16),y:y-20,vx:s*rr(30,110),vy:-rr(110,190),g:260,c:cor(),z:rr(2,4),life:1.3});if(t==="Poison"&&go(.6))part({x:x+rr(-50,50),y,vy:-rr(30,70),c:b,z:rr(4,7),anel:1,life:1.1});}
      else if(t==="Electric"){if(go(.5)){let bx=x+rr(-80,80),by=20;for(let i=0;i<11;i++){const nx=bx+rr(-13,13),ny=by+16;TX.push({ln:[bx,by,nx,ny],c:pick([b,l]),l:0,life:.16,w:i%3?2:3});bx=nx;by=ny;}}if(go(.8))part({x:x+rr(-50,50),y:y-rr(0,90),c:cor(),vx:rr(-60,60),vy:rr(-60,60),life:.35,z:3});}
      else if(/Grass|Bug|Flying/.test(t)){if(go(1.6)){const an=k*11+rr(0,TAU);part({x:x+Math.cos(an)*rr(30,90),y:y-45+Math.sin(an)*rr(12,46),vx:-Math.sin(an)*90,vy:Math.cos(an)*44,c:cor(),z:t==="Flying"?6:4,ch:1,life:.8});}}
      else if(/Ice|Steel|Rock|Ground/.test(t)){if(go(1.3))part(/Rock|Ground/.test(t)?{x:x+rr(-80,80),y:y+6,vy:-rr(120,220),vx:rr(-30,30),g:330,c:cor(),z:rr(4,8),life:1.3}:{x:x+rr(-14,14),y:y-46,vx:rr(-120,120),vy:rr(-110,40),c:cor(),z:rr(2,5),dia:1,life:.9});}
      else if(/Psychic|Ghost|Dark/.test(t)){for(let j=0;j<3;j++){const r=((k*2.4+j/3)%1)*86;g.globalAlpha=(1-r/86)*.8;for(let i=0;i<34;i++){const an=i/34*TAU;px(x+Math.cos(an)*r-1,y-44+Math.sin(an)*r*.62-1,3,3,j%2?b:l);}g.globalAlpha=1;}if(go(.7)){const an=k*9+rr(0,TAU);part({x:x+Math.cos(an)*52,y:y-44+Math.sin(an)*30,c:cor(),z:5,life:.6,vy:-20});}}
      else if(go(1.3))part({x:x+rr(-60,60),y:y-rr(0,90),vy:-rr(10,50),c:cor(),z:rr(2,4),est:1,life:.8});}
    const EST=(x,y,r,k)=>{px(x-r,y-.5,r*2+1,2,k);px(x-.5,y-r,2,r*2+1,k);px(x-r*.4,y-r*.4,r*.8+1,r*.8+1,k);};
    async function sprite(q){const cv2=document.createElement("canvas");cv2.width=cv2.height=112;const G=cv2.getContext("2d");let i=null;for(const u of [fotoDe(q),q.dex?`${S_}${q.dex}.png`:""])if(u)try{i=await im(u,1).catch(()=>im(u));break;}catch(e){}if(i){let bx=[0,0,i.width,i.height];try{const m=Math.min(1,200/i.width),t=document.createElement("canvas");t.width=Math.ceil(i.width*m);t.height=Math.ceil(i.height*m);const z=t.getContext("2d");z.drawImage(i,0,0,t.width,t.height);const D=z.getImageData(0,0,t.width,t.height).data;let x0=t.width,y0=t.height,x1=0,y1=0;for(let y=0;y<t.height;y++)for(let x=0;x<t.width;x++)if(D[(y*t.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}if(x1>x0)bx=[x0/m,y0/m,(x1-x0+1)/m,(y1-y0+1)/m];}catch(e){}
        const k=Math.min(112/bx[2],108/bx[3],i.width<=100?1.25:9),w=bx[2]*k,h=bx[3]*k;G.imageSmoothingEnabled=i.width>112;G.imageSmoothingQuality="high";
        G.drawImage(i,...bx,(112-w)/2,112-h,w,h);}return cv2;}
    const boneco=q=>{try{if(q.npc){const u=W().npcArt(q.art);if(!u)return null;const i=new Image();i.src=u;return i;}return TS().canvas(q.art,"down",0);}catch(e){return null;}};
    async function inicia(E,eu,k,rk){
      clearTimeout(ui.tm);const s=R.novo(k,E.map(q=>({c:q.c,roupa:q.roupa})));ui.show={E,eu,k,rk,s,t:0,fase:"abre",ev:null,cena:null,fim:null,vis:E.map(()=>0),ent:E.map(()=>false),log:""};const sh=ui.show;
      box.className="cc8 show";box.innerHTML=`<header class="cc8-top"><b>${cat(k,1.2)} ${CAT[k].n} · ${RANK[rk].n}</b><span class="cc8-rod"></span><button type="button" data-cc="x" aria-label="Sair">✕</button></header><div class="cc8-palco"><canvas aria-label="Palco"></canvas><div class="cc8-pl" title="Plateia"><span>Plateia</span>${"<i></i>".repeat(5)}</div><div class="cc8-fala" aria-live="polite"></div></div><aside><ol class="cc8-pts"></ol><div class="cc8-maos"></div></aside>`;
      cv=box.querySelector("canvas");cv.addEventListener("pointerdown",e=>{e.preventDefault();if(ui?.toque)ui.toque();else if(ui?.show?.cena)ui.show.vel=3;});box.focus({preventScroll:true});tam();const obs=new ResizeObserver(tam);obs.observe(cv.parentElement);sh.obs=obs;
      FX=[];TX=[];sh.last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);/* aba escondida: o navegador para o desenho, mas a conta segue para ninguém ficar esperando */sh.seg=setInterval(()=>{if(ui?.show!==sh)return clearInterval(sh.seg);const n=performance.now(),q=(n-sh.last)/1000;if(q>.4){sh.last=n;passo(Math.min(1.5,q)*(sh.vel||1));}},250);musica(1);pontos();sh.spr=await Promise.all(E.map(sprite));sh.bon=E.map(boneco);if(ui?.show!==sh)return;
      await fala(`Bem-vindos ao concurso de ${CAT[k].n}!`,1500);
      for(let i=0;i<E.length;i++){if(ui?.show!==sh)return;sh.cena={i,tp:"entra",t:0,d:2.1};sh.ent[i]=true;fala(`${E[i].pn}, com ${E[i].n}`,0);sfx("select");await cena(sh);sh.vis[i]=s.P[i].ent;pontos();}
      if(ui?.show===sh)escolhe();
    }
    /* espera a cena acabar no relógio do palco */
    const cena=sh=>new Promise(ok=>{sh.cena.ok=ok;});
    function fala(t,ms){const e=box?.querySelector(".cc8-fala");if(e){e.textContent=t;e.classList.remove("in");void e.offsetWidth;e.classList.add("in");}return ms?new Promise(r=>setTimeout(r,ui?.show?.vel>1?ms/3:ms)):null;}
    function pontos(){const sh=ui?.show;if(!sh)return;const L=sh.vis.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v||a.i-b.i);
      box.querySelector(".cc8-pts").innerHTML=L.map(({i,v},p)=>{const q=sh.E[i],P=sh.s.P[i];return `<li class="${i===sh.eu?"eu":""}${sh.cena?.i===i?" vez":""}"><b>${p+1}º</b><img src="${esc(fotoDe(q))}" alt=""><span><strong>${esc(q.pn)}</strong><small>${esc(q.n)}</small></span><u>${P.est?th("est",1).repeat(P.est):""}</u><em>${v}</em></li>`;}).join("");
      box.querySelector(".cc8-rod").innerHTML=Array.from({length:R.RODADAS},(_,i)=>`<i class="${i<sh.s.r?"ok":i===sh.s.r&&sh.fase!=="abre"?"on":""}"></i>`).join("");const n=sh.plv??sh.s.pl;box.querySelectorAll(".cc8-pl i").forEach((e,i)=>e.classList.toggle("on",i<n));}
    function escolhe(){
      const sh=ui.show,s=ui.sala,m=box.querySelector(".cc8-maos");sh.fase="escolhe";sh.ev=null;sh.vel=1;sh.cena=null;pontos();fala(`Rodada ${sh.s.r+1} de ${R.RODADAS}`,0);
      if(sh.eu<0){m.innerHTML=`<p>Você está na plateia. Bata palmas para quem gostar durante a apresentação!</p>`;return;}
      const P=sh.s.P[sh.eu],q=sh.E[sh.eu];ui.pede=true;m.innerHTML=`<h3>Escolha o golpe</h3>${q.G.map((x,i)=>{const cb=P.pre===x.t&&"gnr".includes(x.e),rp=P.ult===x.n;return gBtn(x,"joga",0,i).replace("</small>",`${rp?" · <strong class='r'>repete</strong>":cb?" · <strong class='k'>combo!</strong>":""}</small>`);}).join("")}`;m.querySelector("button")?.focus({preventScroll:true});
      if(s){let n=35;clearInterval(ui.iv);ui.iv=setInterval(()=>{if(!ui||ui.show!==sh)return clearInterval(ui?.iv);n--;const h=m.querySelector("h3");if(h&&ui.pede&&n<=15)h.textContent=`Escolha o golpe (${Math.max(0,n)}s)`;if(n===0&&ui.pede)m.querySelector("[data-cc=joga]")?.click();if(n<-9&&s.dono)tentaRodada(true);},1000);}
    }
    function joga(i){
      const sh=ui.show;if(!ui.pede)return;ui.pede=false;sh.fase="anel";const x=sh.E[sh.eu].G[i],m=box.querySelector(".cc8-maos");m.innerHTML=`<p class="cc8-ag"><b>${esc(x.n)}</b><br>Toque quando o anel fechar no círculo!</p>`;fala("No ritmo!",0);
      sh.anel={t:0,d:1.35,p:sh.s.P[sh.eu]};let feito=false;const fim=q=>{if(feito||ui?.show!==sh)return;feito=true;ui.toque=null;sh.anel=null;sh.fase="espera";fala(["Escapou!","No ritmo!","Perfeito!"][q],0);if(q===2)sfx("level");else sfx("select");
        const s=ui.sala;if(!s){const J=sh.E.map((e,j)=>j===sh.eu?{g:x,q}:(r=>({g:e.G[r[0]],q:r[1]}))(robo(sh.s,j,e.G,sh.rk)));setTimeout(()=>{if(ui?.show===sh)toca(J);},500);}
        else{m.innerHTML="<p>Esperando os outros…</p>";if(s.dono){s.J[sh.eu]=[i,q];setTimeout(tentaRodada,300);}else tell("joga",{r:sh.s.r,g:i,q},s.donoId);}};
      ui.toque=()=>{const e=Math.abs(sh.anel.t-sh.anel.d);fim(e<.075?2:e<.2?1:0);};sh.anel.fim=fim;
    }
    async function toca(J,pub){
      const sh=ui.show;if(!sh||sh.ev)return;ui.pede=false;ui.toque=null;sh.anel=null;clearInterval(ui.iv);sh.fase="show";const antes=sh.s.P.map(p=>p.h);sh.plv=sh.s.pl;const ev=R.rodada(sh.s,J);sh.ev=ev;if(pub)pub.forEach((v,i)=>{if(sh.s.P[i])sh.s.P[i].pub+=num(v,0,3);});const m=box.querySelector(".cc8-maos"),par=antes.slice();
      m.innerHTML=sh.eu<0?`<button type="button" class="cc8-palma" data-cc="palma">${th("palma",2.4)}<b>Bater palmas</b></button>`:`<p class="cc8-ag">Toque no palco para acelerar.</p>`;
      for(const e of ev){if(ui?.show!==sh)return;const q=sh.E[e.i];sh.cena={i:e.i,tp:"apelo",t:0,d:e.show?4.3:3.1,e,cor:0};if(sh.eu<0){const b=m.querySelector("button");if(b)b.disabled=false;}pontos();fala(`${q.pn} usou ${e.g.n}!`,0);await cena(sh);if(ui?.show!==sh)return;
        par[e.i]+=e.h;for(const [j,d] of e.tira)par[j]-=d;sh.plv=e.pl;sh.vis=sh.s.P.map((p,i)=>p.ent+par[i]*2+(e===ev[ev.length-1]?Math.min(10,p.pub):0));pontos();}
      if(ui?.show!==sh)return;sh.plv=null;sh.cena=null;if(sh.s.r>=R.RODADAS)resultado();else escolhe();
    }
    /* fim: pódio, prêmio e fita */
    function resultado(){
      const sh=ui.show,L=R.placar(sh.s),pos=L.findIndex(q=>q.i===sh.eu),m=box.querySelector(".cc8-maos");sh.fim=L;sh.fase="fim";sh.vis=sh.s.P.map(p=>R.total(p));pontos();for(let i=0;i<(lite()?20:90);i++)part({x:rr(90,390),y:rr(-60,10),vy:rr(30,80),vx:rr(-20,20),c:pick(["#ffd84c","#ff7a9c","#6cc4f4","#8ee07c","#ffffff"]),z:rr(3,5),life:rr(2.4,4),ch:1});sfx("level");
      let h="";if(pos>=0){const D=est(),p=ui.p,r=RANK[sh.rk],kk=sh.k+sh.rk,ja=D.dia?.[kk]===day();let din=pos===0?r.din*(ja?.25:1):pos===1?r.din*(ja?.1:.4):r.din*.05;din=Math.round(din/10)*10;const t=c.trainer();t.money=Number(t.money||0)+din;let ganhou="";
        if(pos===0){D.dia={...(D.dia||{}),[kk]:day()};for(const q in D.dia)if(D.dia[q]!==day())delete D.dia[q];D.v=Number(D.v||0)+1;const f=R.fita(p,sh.k);if(sh.rk+1>f){p.concurso={...(p.concurso||{}),fitas:{...(p.concurso?.fitas||{}),[sh.k]:sh.rk+1}};ganhou=`<div class="cc8-nova">${fita(sh.k,sh.rk+1,3)}<b>Fita ${CAT[sh.k].n} ${r.n}</b><small>${sh.rk<3?`${esc(p.name)} já pode disputar a prova ${RANK[sh.rk+1].n}.`:`${esc(p.name)} chegou ao topo da categoria!`}</small></div>`;}
          if(sh.rk&&!ja){const l=c.rollLoot("chest");if(l.slug){c.giveItem(l.slug,l.n);ganhou+=`<p>Presente do júri: <b>${esc(c.itemName(l.slug))} ×${l.n}</b></p>`;}}try{window.hhLife?.addHappy(p,3);}catch(e){}c.log?.(`${p.name} venceu o concurso de ${CAT[sh.k].n} (${r.n}).`,"good");}
        guarda();h=`<h3>${pos===0?"Vocês venceram!":`${pos+1}º lugar`}</h3>${ganhou}<p>Prêmio: <b>${br(din)}</b></p>`;}else h=`<h3>${esc(sh.E[L[0].i].pn)} venceu!</h3>`;
      fala(`${sh.E[L[0].i].pn} vence o concurso de ${CAT[sh.k].n}!`,0);
      m.innerHTML=`${h}<table><thead><tr><th></th><th>Entrada</th><th>Apelos</th><th>Público</th></tr></thead><tbody>${L.map(q=>`<tr class="${q.i===sh.eu?"eu":""}"><th>${esc(sh.E[q.i].pn)}</th><td>${q.ent}</td><td>${q.ap}</td><td>${q.pub}</td></tr>`).join("")}</tbody></table><footer>${ui.sala||sh.eu<0?"":`<button type="button" data-cc="volta">Outro concurso</button>`}<button type="button" class="ok" data-cc="x">Sair</button></footer>`;m.querySelector(".ok").focus({preventScroll:true});
    }
    /* ---------- desenho ---------- */
    let VW=480,VX=0,VH=270;
    function tam(){if(!cv)return;const r=cv.parentElement.getBoundingClientRect(),q=r.width/Math.max(1,r.height);VH=270;VW=Math.round(cl(270*q,250,480));VX=Math.round(X0-VW/2);if(270*q<250)VH=Math.min(330,Math.round(250/q));if(270*q>480)VH=Math.round(480/q);cv.width=VW;cv.height=VH;g=cv.getContext("2d");g.imageSmoothingEnabled=false;}
    const POS=[[116,186],[178,176],[302,176],[364,186]];
    function loop(now){const sh=ui?.show;if(!sh||!cv)return;const dt=Math.min(.05,(now-sh.last)/1000);sh.last=now;passo(dt*(sh.vel||1));if(ui?.show===sh){quadro(dt*(sh.vel||1));raf=requestAnimationFrame(loop);}}
    function passo(d){const sh=ui.show;sh.t+=d;const C=sh.cena;if(C&&C.t<C.d){C.t+=d;if(C.t>=C.d){const ok=C.ok;C.fimd=1;setTimeout(()=>ok?.(),0);}}if(sh.anel){sh.anel.t+=d;if(sh.anel.t>sh.anel.d+.3)sh.anel.fim(0);}
      for(const p of FX){p.l+=d;p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;}FX=FX.filter(p=>p.l<p.life);for(const q of TX)q.l+=d;TX=TX.filter(q=>q.l<q.life);}
    function quadro(d){
      const sh=ui.show,t=sh.t,C=sh.cena,L=lite(),oy=VH>270?Math.round((VH-270)*.35):VH<270?-(270-VH)/2:0;g.setTransform(1,0,0,1,0,0);g.fillStyle="#2c1438";g.fillRect(0,0,VW,VH);g.translate(-VX,oy);g.drawImage(bg,0,0);
      /* luzes do fundo */if(!L)for(let i=0;i<5;i++){const a=Math.sin(t*.7+i*1.3)*.35;g.save();g.translate(80+i*80,18);g.rotate(a);g.globalAlpha=C?.e?.show?.20:.09;g.fillStyle=["#ff9ac4","#8cd0ff","#fff0a0","#a8ffb0","#d0a8ff"][i];g.beginPath();g.moveTo(-4,0);g.lineTo(-30,190);g.lineTo(30,190);g.lineTo(4,0);g.fill();g.restore();}
      /* quem espera, atrás do tablado */
      const venc=sh.fim?sh.fim[0].i:-1,ap=C?C.i:venc;sh.E.forEach((q,i)=>{if(i===ap||!sh.ent[i])return;const [x,y]=POS[i];mon(i,x,y,.62,1,Math.abs(Math.sin(t*2+i))*1.5);});
      /* mesa do júri */if(VW>410){sh.jur=sh.jur||["anciao","cc_juri","gr_oraculo"].map(n=>{const j=new Image();j.src=W().npcArt(n);return j;});sh.jur.forEach((j,i)=>{try{if(j.width)g.drawImage(j,354+i*34,176-(!L&&(C?.tp==="apelo"&&C.t/C.d>.7||sh.fim)&&Math.sin(t*9+i*2)>0?3:0),32,48);}catch(e){}});A("mesa",404,240);}
      if(ap>=0&&sh.spr){const [sx,sy]=POS[ap],k=C?C.t/C.d:1;let u=1,al=1;if(C?.tp==="entra")u=cl(k/.3);else if(C)u=k<.16?k/.16:k>.9?1-(k-.9)/.1:1;u=u*u*(3-2*u);const x=sx+(X0-sx)*u,y=sy+(CH+4-sy)*u,z=.62+.38*u;
        /* canhão de luz */g.save();g.globalAlpha=.24*u;g.fillStyle="#fff6c8";g.beginPath();g.moveTo(X0-14,-4);g.lineTo(X0-74,CH+6);g.lineTo(X0+74,CH+6);g.lineTo(X0+14,-4);g.fill();g.globalAlpha=.35*u;g.beginPath();g.ellipse(X0,CH+4,74,15,0,0,TAU);g.fill();g.restore();
        const b=sh.bon?.[ap];if(b&&u>.4){g.globalAlpha=cl((u-.4)*3);try{g.drawImage(b,Math.round(x-92),Math.round(CH-46-Math.abs(Math.sin(t*(C?.tp==="apelo"?6:2)))*2),b.width>40?32:b.width,48);}catch(e){}g.globalAlpha=1;}
        let pulo=Math.abs(Math.sin(t*3))*2,gi=0;if(C?.tp==="apelo"&&k>.22&&k<.7){const w=(k-.22)/.48;pulo=Math.abs(Math.sin(w*Math.PI*(C.e.show?5:3)))*(C.e.g.e==="g"||C.e.show?26:15);if("ur".includes(C.e.g.e))gi=w;}
        if(sh.fim)pulo=Math.abs(Math.sin(t*5))*14;mon(ap,x,y,z,1,pulo,gi);
        if(C?.tp==="apelo"&&k>.2&&k<.74)efeito(C.e.g.t,(k-.2)/.54,d,C.e.g.e,X0,CH,C.e.show);
        if(C?.tp==="entra"&&k>.3&&k<.6&&!L&&Math.random()<.5)part({x:X0+rr(-60,60),y:CH-rr(0,90),c:pick(["#ffffff","#ffe88c"]),est:1,life:.6});
        /* corações, um por um */
        if(C?.tp==="apelo"&&k>.7){const e=C.e,n=Math.min(e.h,14),m=Math.ceil(cl((k-.7)/.2)*n);if(m>C.cor){C.cor=m;try{if(!sh.vel||sh.vel<2)tom(520+m*36,.06,.03);}catch(x){}}for(let i=0;i<Math.max(1,n);i++){const l=n>7?i%7:i,cx=X0-(Math.min(7,Math.max(1,n))-1)*6+l*12;A(i<m?"cor1":"cor0",cx,84+(n>7&&i>6?12:0)-(i===m-1?2:0));}
          e.L.forEach((s,i)=>txtP(s,X0,66-i*11,/Repetiu|Cansado/.test(s)?"#ff9c8c":"#ffe45c"));for(const [j,dv] of e.tira)if(j!==ap)txtP("−"+dv,POS[j][0],POS[j][1]-66,"#ff8c7c");}
        if(C?.e?.show&&k>.18&&k<.72){for(let i=0;i<9;i++){const a=i/9*TAU+t*1.6,r=40+((t*70+i*13)%80);EST(X0+Math.cos(a)*r,130+Math.sin(a)*r*.6,5,i%2?"#ffe45c":"#ffffff");}txtP("SHOW AO VIVO!",X0,48,"#ffe45c",12);}}
      if(sh.anel){const a=sh.anel,k=cl(1-a.t/a.d,-.2,1),r=15+k*52,cy=128,o=(R_,cc,w)=>{for(let i=0;i<90;i++){const q=i/90*TAU;px(X0+Math.cos(q)*R_-w/2,cy+Math.sin(q)*R_-w/2,w,w,cc);}};g.fillStyle="#241822";g.beginPath();g.arc(X0,cy,17,0,TAU);g.fill();g.fillStyle=Math.abs(a.t-a.d)<.075?"#ffe45c":CAT[sh.k].c;g.beginPath();g.arc(X0,cy,14,0,TAU);g.fill();A("cat_"+sh.k,X0,cy);o(Math.max(2,r)+1,"#241822",4);o(Math.max(2,r),"#ffffff",3);}
      for(const p of FX){g.globalAlpha=cl((p.life-p.l)*3);const z=p.z;if(p.est)EST(p.x,p.y,z,p.c);else if(p.anel){px(p.x-z,p.y-1,1,3,p.c);px(p.x+z,p.y-1,1,3,p.c);px(p.x-1,p.y-z,3,1,p.c);px(p.x-1,p.y+z,3,1,p.c);}else if(p.ch){const f=Math.sin(p.l*12+p.x)>0;px(p.x,p.y,f?z:z*.5,f?z*.5:z,p.c);}else if(p.dia){px(p.x-z/2,p.y,z+1,1,p.c);px(p.x,p.y-z/2,1,z+1,p.c);px(p.x-1,p.y-1,2,2,p.c);}else px(p.x,p.y,z,z,p.c);}g.globalAlpha=1;
      for(const q of TX)if(q.ln){const [a,b2,c2,d2]=q.ln,n=8;for(let i=0;i<=n;i++)px(a+(c2-a)*i/n,b2+(d2-b2)*i/n,q.w,q.w,q.c);}
      /* plateia: quanto mais cheia a barra, mais ela pula */
      const an=(sh.plv??sh.s.pl)+(C?.tp==="apelo"&&C.t/C.d>.65?2:0)+(sh.fim?5:0),base=VH>270?270+(VH-270)*.65:270+(VH<270?(270-VH)/2*-1+0:0),yb=VH-oy+10;for(let i=0;i<11;i++){const x=X0-270+i*54+((i%2)*6),j=!L&&an>1&&Math.sin(t*(3+an*.7)+i*1.7)>.35?1:0;A(`pub${(i*3+1)%4}${j}`,x,yb-(j?2:0));}
      if(!L&&(an>=5)&&Math.random()<d*14)part({x:X0+rr(-VW/2,VW/2),y:yb-34,vy:-rr(40,80),c:pick(["#ff7a9c","#ffd84c","#ffffff"]),z:3,est:1,life:.9});
    }
    function mon(i,x,y,z,al,pulo=0,gi=0){const s=ui.show.spr?.[i];if(!s)return;g.save();g.globalAlpha=.3*al;g.fillStyle="#241018";g.beginPath();g.ellipse(x,y,34*z*(1-pulo/90),7*z,0,0,TAU);g.fill();g.globalAlpha=al;g.translate(Math.round(x),Math.round(y+3-pulo));const sx=gi?Math.cos(gi*TAU*2):1;g.scale(Math.abs(sx)<.1?.1:sx,1);const w=112*z;g.drawImage(s,-w/2,-w,w,w);g.restore();}
    function txtP(s,x,y,cor,z=8){g.font=`${z}px Silkscreen,monospace`;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#241822";for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]])g.fillText(s,Math.round(x)+a,Math.round(y)+b);g.fillStyle=cor;g.fillText(s,Math.round(x),Math.round(y));}
    /* ---------- som ---------- */
    let ac=null,ms=0,mp=0,mt=0;const mudo=()=>{try{return localStorage.getItem("hh_classic_sound")==="off";}catch(e){return true;}};
    function tom(f,d,v,tp="triangle",at=0){if(mudo())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.();const o=ac.createOscillator(),G=ac.createGain(),t=(at||ac.currentTime)+.01;o.type=tp;o.frequency.value=f;G.gain.setValueAtTime(v,t);G.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(G).connect(ac.destination);o.start(t);o.stop(t+d+.02);}catch(e){}}
    const hz=n=>440*2**((n-69)/12),AC=[[60,64,67,72],[65,69,72,77],[62,65,69,74],[67,71,74,79]];
    function musica(on){clearInterval(ms);ms=0;if(!on)return;mp=0;mt=0;ms=setInterval(()=>{if(mudo()||!ui?.show||document.hidden){mt=0;return;}try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(!mt)mt=ac.currentTime+.05;while(mt<ac.currentTime+.5){const c4=AC[(mp>>4)%4],i=mp%16;if(i%4===0)tom(hz(c4[0]-24+(i%8?7:0)),.22,.05,"triangle",mt);if(i%4===2)for(const n of c4.slice(0,3))tom(hz(n),.09,.012,"square",mt);if([0,3,6,8,11,14].includes(i))tom(hz(c4[(mp*7+i)%4]+12),.16,.022,"triangle",mt);mt+=.14;mp++;}}catch(e){}},180);}
    /* ---------- cliques ---------- */
    function clica(e){
      const b=e.target.closest("[data-cc]");if(!b||b.disabled||!ui)return;const a=b.dataset.cc,v=b.dataset.v;
      if(a==="x"){sair();return;}if(a==="aba"){ui.aba=v;sfx("select");menu();return;}
      if(a==="mon"){const p=c.team().find(q=>String(q.id)===v);if(p)escolheMon(p);sfx("select");ui.sala?sala():menu();return;}
      if(a==="cat"){ui.k=v;ui.rk=Math.min(ui.rk,R.fita(ui.p,v),3);sfx("select");menu();return;}if(a==="rank"){ui.rk=+v;sfx("select");menu();return;}
      if(a==="golpe"){const i=ui.G.indexOf(v);if(i>=0)ui.G.splice(i,1);else if(ui.G.length<4)ui.G.push(v);else{toast("São quatro golpes. Tire um antes.");return;}sfx("select");const y=box.querySelector("main").scrollTop;menu();box.querySelector("main").scrollTop=y;return;}
      if(a==="come")return come(v);if(a==="solo"){sfx("encounter");inicia(rivais(ui.k,ui.rk,4,[meu()]),0,ui.k,ui.rk);return;}
      if(a==="chamar")return chama();if(a==="comeca"){sfx("encounter");return comeca();}
      if(a==="vem"){const s=ui.sala;if(R.fita(ui.p,s.k)<s.rk){toast(`${ui.p.name} precisa da fita ${CAT[s.k].n} ${RANK[s.rk-1].n}.`);return;}ui.k=s.k;const {mimg,...q}=meu();tell("entra",{e:q},s.donoId);b.disabled=true;b.textContent="Entrando…";return;}
      if(a==="joga")return joga(+v);if(a==="palma"){b.disabled=true;const C=ui.show?.cena;if(C){tell("palma",{r:ui.show.s.r,i:C.i},ui.sala.donoId);for(let i=0;i<8;i++)part({x:X0+rr(-90,90),y:240,vy:-rr(60,120),c:"#ffd84c",z:4,est:1,life:.9});tom(900,.05,.05,"square");tom(1100,.05,.05,"square",ac?ac.currentTime+.09:0);}return;}
      if(a==="volta"){ui.show?.obs?.disconnect();cancelAnimationFrame(raf);musica(0);cv=null;escolheMon(ui.p);menu();}
    }
    const NPC_={cc_apre:"Celeste",cc_rec:"Bilheteira",cc_juri:"Jurado"};
    return {peer,abre,name:n=>NPC_[n.id]||"",hint:a=>a?.t==="concurso"?"Concurso":a?.t==="petiscos"?"Petiscos":"",
      act(t){if(t==="concurso"){abre("prova");return true;}if(t==="petiscos"){abre("petisco");return true;}return false;},
      talk(n){if(n.id==="cc_apre"){W().say("Celeste",[pick(["Luzes, cortina, coração! Quem brilha hoje?","O palco é de quem tem coragem de subir. E você tem cara de quem sobe."])],v=>{if(v==="s")abre("prova");else if(v==="a")abre("ajuda");},[["s","Quero participar"],["a","Como funciona?"],["n","Só olhando"]]);return true;}
        if(n.id==="cc_rec"){W().say("Bilheteira",["Trouxe frutas ou pratos? Pokémon bem alimentado brilha mais."],v=>{if(v==="s")abre("petisco");else if(v==="f")abre("fitas");},[["s","Dar petiscos"],["f","Ver minhas fitas"],["n","Agora não"]]);return true;}return false;},
      get on(){return !!ui;},_:{get ui(){return ui;},passo,quadro,R,limpa,vai,get FX(){return FX;}}};
  };
})();
