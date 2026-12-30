/* ============================================================
   V8 — Laboratório do sítio. Uma máquina por nível:
   1 faz Rare Candy; 2 faz e revive fósseis; 3 clona e altera Pokémon;
   4 (Prestígio) troca para sempre um tipo do Pokémon.
   • O que está em andamento fica no estado da mesa (s.lab), para todo mundo
     ver; o resultado vai para a ficha do dono, quando ele abre o Chalé.
   • Cada treinador usa cada máquina uma vez de cada vez.
   Preços e tempos: chalet-work-v8.js (LAB).
   ============================================================ */
(function(){
  "use strict";
  const nt=t=>{try{return normalizeTypeName(t)||"";}catch(e){return String(t||"");}};
  /* tipos trocados no Laboratório valem também depois de evoluir */
  function keep(p){const L=p?.labType;if(!L)return false;const n=window.hhChaletWork.LAB.types([nt(p.type1),nt(p.type2)],L);p.type1=n[0];p.type2=n[1]||"";return true;}
  window.hhLab={keep};
  window.hhLaboratorio=function(X){
    const {C,ui,WK,esc,ic,item,btn,row,sec,bar,timer_,fmt,face,pl,rs,toast,sfx,say,mutate,me,myName,localMon,charge,money,pImg,smallArt,give,spendItem,ownQ,itemName,pr,ST,AC}=X,B=WK.LAB,H=36e5,now=()=>Date.now();
    const same=(a,b)=>String(a||"").trim().toLowerCase().replace(/[\s_-]+/g," ")===String(b||"").trim().toLowerCase().replace(/[\s_-]+/g," ");
    const lv=s=>{const n=Number(s?.build?.lab||0);return n>=3&&pr(s,"labtipo")?4:n;},all=s=>Object.entries(s?.lab||{}).map(([key,q])=>({key,...q})),mineL=s=>all(s).filter(q=>q.by===me());
    const plain=p=>!p.formActive&&!p.vessel&&!Object.values(p.gimmicks||{}).some(g=>g&&typeof g==="object"&&g.active);
    const color=t=>{try{return moveTypePalette(t).main;}catch(e){return "#8a8a8a";}},chip=t=>`<span class="ac8-type" style="--t:${color(t)}">${esc(t)}</span>`;
    const TYPES="Normal Fire Water Electric Grass Ice Fighting Poison Ground Flying Psychic Bug Rock Ghost Dragon Dark Steel Fairy".split(" "),ST_=[["hp","HP"],["atk","ATK"],["def","DEF"],["spa","SP.ATK"],["spd","SP.DEF"],["spe","SPE"]],sn=k=>ST_.find(q=>q[0]===k)?.[1]||k;
    const diary=(p,title,text)=>{try{window.hhLife?.addEntry(p,{kind:"moment",title,text});}catch(e){}};
    const redo=()=>{try{saveState();renderAll();}catch(e){}};
    const MN=k=>({madeira:"Madeira",pedra:"Pedra",fibra:"Fibra",pinha:"Pinha"})[k]||WK.PN[k]||k;

    /* ---------- receber o que ficou pronto ---------- */
    async function done(q){
      const drop=()=>mutate(s=>{if(!s.lab?.[q.key]||s.lab[q.key].start!==q.start)return false;delete s.lab[q.key];say(s,q.log);});
      if(q.k==="candy"||q.k==="fossil"){const sl=q.k==="candy"?"rare-candy":q.w,n=q.n||1;q.log=`${myName()} fez ${itemName(sl)}${n>1?` ×${n}`:""} no Laboratório.`;if(await drop()!==true)return null;give(sl,n);redo();return {t:`${itemName(sl)} ×${n}`,sub:"Está na sua Mochila.",art:item(sl,40)};}
      if(q.k==="revive"){
        const p=await window.hhLife.birth(q.w,{gm:!!B.FOSSIL.find(f=>f.p===q.w)?.gm,official:true,strict:true,note:"Revivido de um fóssil no Laboratório.",title:"De volta à vida!",text:"Acordou no Laboratório do Chalé, depois de milhões de anos."});if(!p)return null;
        q.log=`${myName()} reviveu um ${p.name}!`;let ok=false;try{ok=await drop();}catch(e){}if(ok!==true){state.pokemon=state.pokemon.filter(x=>x!==p);redo();return null;}return {t:`${p.name} voltou à vida!`,sub:"Está no seu PC, no Lv. 1.",art:face({name:p.name,img:pImg(p),types:[nt(p.type1)]})};}
      if(q.k==="choca"){
        const e=q.egg,from=e.from?.length?e.from.join(" e "):"",p=await window.hhLife.birth(e.species,{gm:e.gm,lucky:e.lucky,strict:!e.gm,note:`Nasceu de um ovo${from?` (pais: ${from})`:""}, na Chocadora do Chalé.`,title:"Nasceu!",text:`Saiu do ovo na Chocadora do Laboratório${from?`. Pais: ${from}`:""}.`});if(!p)return null;
        q.log=`O ovo de ${myName()} chocou no Laboratório: ${p.name}!`;let ok=false;try{ok=await drop();}catch(x){}if(ok!==true){state.pokemon=state.pokemon.filter(x=>x!==p);redo();return null;}return {t:`Nasceu ${p.name}!`,sub:p.shiny?"É shiny! Está no seu PC, no Lv. 1.":"Está no seu PC, no Lv. 1.",art:face({name:p.name,img:pImg(p),types:[nt(p.type1)]})};}
      if(q.k==="clone"){
        const T=ensureTrainerData(),src=T.labClone?.id===q.mon&&T.labClone?.start===q.start?T.labClone.p:localMon(q);if(!src)return null;q.log=`O clone de ${q.name} (${myName()}) ficou pronto!`;if(await drop()!==true)return null;
        const p=B.clone(src,uid());state.pokemon.push(p);delete T.labClone;diary(p,"Nasceu em um tubo",`É um clone de ${src.name}, feito no Laboratório do Chalé.`);redo();return {t:`Clone de ${q.name}`,sub:"Está no seu PC.",art:face({name:p.name,img:pImg(p),types:[nt(p.type1)]})};}
      const p=localMon(q);if(!p||!plain(p))return null;q.log=`${q.name} (${myName()}) saiu do Laboratório: ${q.d}.`;if(await drop()!==true)return null;
      if(q.k==="type"){p.labType=B.mark([nt(p.type1),nt(p.type2)],p.labType,q.slot,q.w);keep(p);diary(p,"Mudou de tipo",`Agora é ${[p.type1,p.type2].filter(Boolean).join(" / ")}, para sempre.`);}
      else{const G=window.hhGmPatch;
        if(q.e==="nature"){const n=findPokemonNature(q.w);if(n){p.natureName=n.name;p.naturePlus=n.plus;p.natureMinus=n.minus;syncNatureBonus(p);}}
        else if(q.e==="shiny")p.shiny=q.w==="1";
        else if(q.e==="pts"){const [a,b]=q.w.split(":"),i=G.investOf(p);G.setStats(p,G.totals(p,p.baseStats,{...i,[a]:i[b],[b]:i[a]}));}
        else if(q.e==="abil"){const M=p.abilityMemory=Array.isArray(p.abilityMemory)?p.abilityMemory:[],add=(n,d)=>{if(n&&!M.some(a=>same(a.name,n)))M.push({id:uid(),name:n,description:d||"",hidden:false,custom:false,source:"Laboratório",section:"",primary:false});};add(p.abilityName,p.abilityText);add(q.w,q.tx);p.abilityName=q.w;p.abilityText=M.find(a=>same(a.name,q.w))?.description||q.tx||"";p.abilityFromSpecies="";}
        diary(p,"Passou pelo Laboratório",`${q.d}.`);}
      redo();return {t:`${p.name}: ${q.d}`,sub:"Pronto!",art:face({name:p.name,img:pImg(p),types:[nt(p.type1)]})};
    }
    async function sync(){
      if(sync.on)return [];const L=mineL(C.state).filter(q=>now()>=q.end);if(!L.length)return [];sync.on=1;const out=[];
      try{for(const q of L){try{const r=await done(q);if(r)out.push(r);}catch(e){console.error("lab",e);}}if(out.length){ui.lbOk={L:out,at:now()};sfx("level");X.moved();}}finally{sync.on=0;}return out;
    }

    /* ---------- começar ---------- */
    const S=()=>ui.lb=ui.lb&&typeof ui.lb==="object"?ui.lb:{k:""},mon=()=>(state.pokemon||[]).find(p=>p.id===S().mon),using=k=>C.state?.lab?.[`${me()}:${k}`];
    const store=k=>Number(ST()?.store?.[k]||0),afford=(c,m,n=1)=>money()>=c*n&&Object.entries(m||{}).every(([k,q])=>store(k)>=q*n);
    async function start(k,o,cost,mats,n=1){
      if(!ST()||lv(C.state)<B.need[k])return false;if(using(k)){toast("Esta máquina já está trabalhando para você.");return false;}if(!afford(cost,mats,n)){toast("Falta dinheiro ou material.");return false;}
      const key=`${me()}:${k}`,i=Object.fromEntries(Object.entries(mats||{}).map(([q,v])=>[q,-v*n])),back=Object.fromEntries(Object.entries(i).map(([q,v])=>[q,-v]));if(Object.keys(i).length&&!await ST().stock({...i})){toast("O celeiro mudou. Confira os materiais.");return false;}
      const t=now();let ok=false;try{ok=await mutate(s=>{s.lab=s.lab&&typeof s.lab==="object"?s.lab:{};if(s.lab[key]||lv(s)<B.need[k])return false;s.lab[key]={by:me(),byName:myName(),k,...o,start:t,end:t+B.h[k]*n*H};say(s,`${myName()} ligou uma máquina do Laboratório: ${o.d||B.n[k]}.`);});}catch(e){if(Object.keys(back).length)await ST().stock(back);throw e;}
      if(ok!==true){if(Object.keys(back).length)await ST().stock(back);toast("Não deu para começar. Tente de novo.");return false;}
      charge(cost*n);ui.lb={k:""};sfx("level");X.moved();return t;
    }
    /* Chocadora: os ovos do treinador saem da Mochila e ficam na máquina */
    const eggsOf=()=>{const T=ensureTrainerData();return T.eggs=Array.isArray(T.eggs)?T.eggs:[];},inside=()=>mineL(C.state).filter(q=>q.k==="choca");
    async function putEgg(id){
      const e=eggsOf().find(q=>q.id===id);if(!e||!pr(C.state,"labchoca")||putEgg.on)return;if(inside().length>=B.EGGS){toast(`Cabem ${B.EGGS} ovos seus de cada vez.`);return;}putEgg.on=1;
      const t=now(),key=`${me()}:choca:${id}`,egg={id:e.id,species:e.species,gm:!!e.gm,need:Number(e.need||40),steps:Math.floor(Number(e.steps||0)),at:e.at||t,from:(e.from||[]).slice(0,2),...(e.lucky?{lucky:1}:{})};
      try{const ok=await mutate(s=>{s.lab=s.lab&&typeof s.lab==="object"?s.lab:{};if(s.lab[key]||!pr(s,"labchoca")||Object.values(s.lab).filter(q=>q.by===me()&&q.k==="choca").length>=B.EGGS)return false;s.lab[key]={by:me(),byName:myName(),k:"choca",egg,d:`Ovo${egg.from[0]?` de ${egg.from[0]}`:""}`,start:t,end:t+B.eggH(egg)*H};say(s,`${myName()} pôs um ovo na Chocadora.`);});
        if(ok!==true){toast("Não deu para começar. Tente de novo.");return;}ensureTrainerData().eggs=eggsOf().filter(q=>q.id!==id);redo();sfx("level");X.moved();}finally{putEgg.on=0;}}
    const pack=async p=>({mon:p.id,name:String(p.name||"Pokémon").slice(0,30),img:await smallArt(pImg(p))||"",types:[nt(p.type1),nt(p.type2)].filter(Boolean)});
    const free=()=>{const p=mon();if(!p)return null;if(!plain(p)){toast(`Volte ${p.name} à forma normal antes (sem Mega, Tera ou outra forma).`);return null;}return p;};
    async function go(v,w){
      const u=S(),[k,a]=v.split(":");
      if(k==="choca")await putEgg(v.slice(6));
      else if(k==="candy"){const n=Math.max(1,Math.min(B.max,Number(a)||1));await start("candy",{n,d:`Rare Candy${n>1?` ×${n}`:""}`},B.pay.candy,B.mat.candy,n);}
      else if(k==="fossil")await start("fossil",{w:B.dig(Math.random),d:"escavar um fóssil"},B.pay.fossil,B.mat.fossil);
      else if(k==="revive"){const f=B.FOSSIL.find(q=>q.p===a);if(!f||f.i.some(q=>ownQ(q)<1)||using("revive"))return;const t=await start("revive",{w:f.p,d:`reviver um ${f.n}`,it:f.i},B.pay.revive,{});if(t){for(const q of f.i)spendItem(q,1);redo();}}
      else if(k==="clone"){const p=free();if(!p)return;if(p.clone){toast("Um clone não pode ser clonado.");return;}const o=await pack(p),t=await start("clone",{...o,d:`clonar ${o.name}`},B.pay.clone,B.mat.clone);if(t){ensureTrainerData().labClone={id:p.id,start:t,p:JSON.parse(JSON.stringify(p))};redo();}}
      else if(k==="edit"){const p=free();if(!p||!u.w)return;const o={e:u.e,w:u.w};
        if(u.e==="nature")o.d=`Nature ${u.w}`;else if(u.e==="shiny")o.d=u.w==="1"?"cor shiny":"cor normal";else if(u.e==="pts")o.d=`pontos de ${u.w.split(":").map(sn).join(" e ")} trocados`;
        else{let d="";try{d=findCustomAbility(u.w)?.description||"";}catch(e){}if(!d)try{d=await fetchAbilityDescription(u.w);}catch(e){}o.tx=String(d||"").slice(0,900);o.d=`Ability ${u.w}`;}
        await start("edit",{...await pack(p),...o},B.edit[u.e],{});}
      else if(k==="type"){const p=free();if(!p||!u.w||!u.slot)return;if(!confirm(`Trocar para sempre o tipo ${u.slot===1?"principal":"secundário"} de ${p.name} para ${u.w}?`))return;await start("type",{...await pack(p),slot:u.slot,w:u.w,d:`tipo ${u.slot===1?"principal":"secundário"} ${u.w}`},B.pay.type,B.mat.type);}
    }
    async function stop(key){const q=C.state?.lab?.[key];if(!q||q.by!==me()||!confirm(q.k==="choca"?"Tirar o ovo da Chocadora? Ele volta com o que já andou.":"Desligar a máquina? O dinheiro e os materiais não voltam."))return;
      if(await mutate(s=>{if(!s.lab?.[key])return false;delete s.lab[key];})!==true)return;if(q.it){for(const i of q.it)give(i,1);toast("O fóssil voltou para a Mochila.");}if(q.k==="clone")delete ensureTrainerData().labClone;if(q.k==="choca")eggsOf().push(B.eggBack(q,now()));redo();sfx("cancel");X.moved();}

    /* ---------- tela ---------- */
    const M=[["choca","Ovos","h_chocadora"],["candy","Rare Candy","h_doceira"],["fossil","Fósseis","h_fossilmaq"],["clone","Clonar","h_clonador"],["edit","Alterar","h_editorgen"],["type","Tipagem","h_prisma"]];
    const art=q=>q.k==="choca"?ic("ic_ovo",40):q.mon?face(q):q.k==="candy"?item("rare-candy",40):q.k==="revive"?item(q.it?.[0]||"old-amber",40):ic("h_fossilmaq",40);
    const title=q=>q.mon?`${q.name}: ${q.k==="clone"?"clone":q.d}`:q.k==="revive"?q.d.replace(/^reviver um/,"Revivendo"):q.k==="fossil"?"Fóssil surpresa":q.d;
    function run(q){const mine=q.by===me(),p=mine&&q.mon&&localMon(q),rdy=now()>=q.end,w=!rdy||!mine?"":q.k==="revive"?"Precisa de internet para acordar.":q.mon&&q.k!=="clone"?(!p?"Este Pokémon não está mais na sua ficha.":!plain(p)?`Volte ${p.name} à forma normal para receber.`:""):"";
      return `<article class="cm8-row ac8-run${mine?" mine":""}">${art(q)}<div><b>${esc(title(q))}</b><small>${esc(mine?B.n[q.k]:`${B.n[q.k]} · de ${q.byName||"alguém"}`)}</small>${bar(q.start,q.end)}<small>${timer_(q.end)}</small>${w?`<small class="warn">${esc(w)}</small>`:""}</div>${mine?`<span class="cm8-acts">${rdy?btn("Receber","lbget","",{cls:"gold"}):btn("Parar","lbstop",q.key,{cls:"mini"})}</span>`:""}</article>`;}
    const mats=(m,n=1)=>Object.keys(m||{}).length?`<span class="mats">${Object.entries(m).map(([k,q])=>`<i class="${store(k)>=q*n?"ok":""}" title="${esc(MN(k))}">${ic("ic_"+k,22)}${store(k)}/${q*n}</i>`).join("")}</span>`:"";
    const order=(h,c,m,label,act,ok=true)=>`<article class="ac8-draft lb8"><div class="cm8-tiles"><div class="cm8-tile"><b>${h}h</b><small>de espera</small></div><div class="cm8-tile"><b>${rs(c)}</b><small>do seu dinheiro</small></div></div>${mats(m)}${btn(label,"lbgo",act,{cls:"gold big",off:!ok||!afford(c,m)})}</article>`;
    const busy_=k=>`<p class="warn">${({candy:"A doceira já está trabalhando para você.",fossil:"Já tem um fóssil sendo escavado para você.",revive:"A câmara já está revivendo um fóssil seu.",clone:"Os tubos já estão fazendo um clone para você.",edit:"O editor já está cuidando de um Pokémon seu.",type:"A Câmara de Tipagem já está em uso por você."})[k]}</p>`;
    const cell=(a,v,b,sm,on,x="")=>`<button type="button" class="${on?"on":""}" data-ch="${a}" data-v="${esc(v)}" data-n="${esc(X.fold(b))}">${x}<b>${esc(b)}</b>${sm?`<small>${esc(sm)}</small>`:""}</button>`;
    const grid=L=>`<div class="cm8-pick ac8-pick"><div>${L.join("")}</div></div>`;
    function choose(){const p=mon(),k=S().k;if(p)return `<div class="cm8-list">${row(face({name:p.name,img:pImg(p),types:[nt(p.type1)]}),esc(p.name),`Nv. ${Number(p.level||1)} · ${esc([p.type1,p.type2].filter(Boolean).join(" / "))}`,btn("Trocar","lbmon","",{cls:"mini"}))}</div>`;
      const L=(state.pokemon||[]).filter(q=>k!=="clone"||!q.clone).sort((a,b)=>((a.storageGroup||"team")==="team"?0:1)-((b.storageGroup||"team")==="team"?0:1));return X.pickGrid(L.map(q=>({id:q.id,name:q.name,img:pImg(q),sub:`Nv. ${Number(q.level||1)}`})),"lbmon",null,"Nenhum Pokémon.");}
    function panel(){
      const u=S(),k=u.k,p=mon();
      if(k==="choca"){if(!pr(C.state,"labchoca"))return `<div class="cm8-list">${X.prCard(C.state,"labchoca")}</div>`;const E=eggsOf(),f=B.EGGS-inside().length;
        return sec(`Seus ovos (${pl(Math.max(0,f),"lugar livre","lugares livres")})`,E.length?`<div class="cm8-list">${E.map(e=>row(ic("ic_ovo",40),`Ovo${e.from?.length?` de ${esc(e.from[0])}`:""}`,`${Math.floor(e.steps||0)}/${e.need} passos · ${B.eggH(e)}h na Chocadora`,btn("Chocar","lbgo",`choca:${e.id}`,{cls:"gold",off:f<1}))).join("")}</div>`:"<p>Você não carrega nenhum ovo. Pegue um na creche.</p>");}
      if(k==="candy")return using("candy")?busy_("candy"):`<div class="lb8-row">${[1,2,3].map(n=>`<article class="cm8-row">${item("rare-candy",40)}<div><b>Rare Candy ×${n}</b><small>${B.h.candy*n}h · ${rs(B.pay.candy*n)}</small>${mats(B.mat.candy,n)}</div><span class="cm8-acts">${btn("Fazer","lbgo",`candy:${n}`,{cls:"gold",off:!afford(B.pay.candy,B.mat.candy,n)})}</span></article>`).join("")}</div>`;
      if(k==="fossil"){const own=B.FOSSIL.filter(f=>f.i.every(q=>ownQ(q)>0));
        return `${sec("Fazer um fóssil",using("fossil")?busy_("fossil"):`<p>Sai um fóssil sorteado, que vai para a sua Mochila.</p>${order(B.h.fossil,B.pay.fossil,B.mat.fossil,"Escavar","fossil")}`)}${sec("Reviver",using("revive")?busy_("revive"):own.length?`<div class="cm8-list">${own.map(f=>row(f.i.map(q=>item(q,36)).join(""),esc(f.n),`${esc(f.i.map(itemName).join(" + "))} · ${B.h.revive}h · ${rs(B.pay.revive)}`,btn("Reviver","lbgo",`revive:${f.p}`,{cls:"gold",off:money()<B.pay.revive}))).join("")}</div>`:"<p>Você não tem nenhum fóssil. Os fossilizados de Galar precisam de um par.</p>")}`;}
      if(using(k))return busy_(k);
      if(k==="clone")return `${choose()}${p?`<p>O clone nasce igual a ${esc(p.name)}: nível, pontos e golpes. O item segurado não é copiado.</p>${order(B.h.clone,B.pay.clone,B.mat.clone,`Clonar ${esc(p.name)}`,"clone")}`:""}`;
      if(k==="edit"){
        if(!p)return choose();const E=[["nature","Nature"],["abil","Ability"],["pts","Pontos"],["shiny","Cor"]];let L="";
        if(u.e==="nature")L=grid(POKEMON_NATURES.filter(n=>!same(n.name,p.natureName)).map(n=>cell("lbw",n.name,n.name,n.plus?`+${sn(n.plus)} −${sn(n.minus)}`:"Neutra",u.w===n.name)));
        else if(u.e==="abil"){const o=AC.own(p).filter(n=>!same(n,p.abilityName));L=o.length?grid(o.map(n=>cell("lbw",n,n,"Da espécie",u.w===n))):"<p>A espécie não tem outra ability.</p>";}
        else if(u.e==="pts"){const i=window.hhGmPatch.investOf(p),[a,b]=(u.w||":").split(":");L=`<p>${a?b?`Os pontos de ${sn(a)} e ${sn(b)} trocam de lugar.`:`${sn(a)} troca com qual?`:"Escolha dois atributos para trocar os pontos investidos."}</p>${grid(ST_.map(([q,n])=>cell("lbpt",q,n,pl(i[q],"ponto","pontos"),q===a||q===b)))}`;}
        else if(u.e==="shiny")L=`<p>${p.shiny?"Voltar para a cor normal da espécie.":`${esc(p.name)} passa a ter a cor shiny.`}</p>`;
        const ok=u.w&&(u.e!=="pts"||/^\w+:\w+$/.test(u.w));
        return `${choose()}<div class="ac8-kinds lb8-e">${E.map(([q,n])=>`<button type="button" data-ch="lbe" data-v="${q}" aria-pressed="${u.e===q}"><span><b>${n}</b><small>${rs(B.edit[q])}</small></span></button>`).join("")}</div>${ok?order(B.h.edit,B.edit[u.e],{},"Alterar","edit"):""}${L}`;}
      if(!p)return choose();const T=[nt(p.type1),nt(p.type2)];
      return `${choose()}<div class="ac8-kinds lb8-2">${[1,2].map(n=>`<button type="button" data-ch="lbslot" data-v="${n}" aria-pressed="${u.slot===n}"><span><b>${n===1?"Tipo principal":"Tipo secundário"}</b><small>${esc(T[n-1]||"Nenhum")}</small></span></button>`).join("")}</div>${u.slot?`${u.w?`<p class="lb8-res">${T.filter(Boolean).map(chip).join("")} → ${B.types(T,B.mark(T,p.labType,u.slot,u.w)).filter(Boolean).map(chip).join("")}</p>${order(B.h.type,B.pay.type,B.mat.type,"Mudar para sempre","type")}`:""}<div class="lb8-types">${TYPES.filter(t=>!T.includes(t)).map(t=>`<button type="button" data-ch="lbw" data-v="${t}" class="${u.w===t?"on":""}" style="--t:${color(t)}">${t}</button>`).join("")}</div>`:""}<p>O tipo novo continua depois de evoluir. Uma Mega usa os tipos dela.</p>`;
    }
    function tab(s){
      const n=lv(s);if(!n)return X.gate("lab","lab1","Rare Candy, fósseis, clones e, no Prestígio, a troca de tipo de um Pokémon.");
      const u=S(),mine=mineL(s),oth=all(s).filter(q=>q.by!==me()),ok=ui.lbOk&&now()-ui.lbOk.at<12e4?ui.lbOk.L:[];
      return `${ok.length?sec("Ficou pronto!",`<div class="cm8-list">${ok.map(q=>row(q.art,esc(q.t),esc(q.sub),"","good")).join("")}</div>`):""}
        ${mine.length?sec("Trabalhando para você",`<div class="cm8-list">${mine.map(run).join("")}</div>`):""}
        ${sec("Máquinas",`<div class="ac8-kinds lb8-m">${M.map(([k,t,i])=>{const no=n<B.need[k],nc=k==="choca"&&!pr(s,"labchoca");return `<button type="button" data-ch="lbkind" data-v="${k}" aria-pressed="${u.k===k}" ${no?"disabled":""}>${ic(no||nc?"h_lona":i,44)}<span><b>${t}</b><small>${no?B.need[k]>3?"Nível 4, no Prestígio":`Nível ${B.need[k]}`:nc?"Por construir":k==="choca"?`${inside().length} de ${B.EGGS}`:using(k)?"Trabalhando":"Livre"}</small></span></button>`;}).join("")}</div>`)}
        ${u.k&&n>=B.need[u.k]?`<section class="lb8-panel">${panel()}</section>`:""}
        ${n<3?btn("Ver obras","tab","obras",{cls:"mini"}):n<4?btn("Ver o Prestígio","tab","prestigio",{cls:"mini"}):""}
        ${oth.length?sec("Dos colegas",`<div class="cm8-list">${oth.map(run).join("")}</div>`):""}`;
    }
    async function act(a,v,w){
      const u=S();if(a==="lbkind")ui.lb={k:v};else if(a==="lbmon")ui.lb={k:u.k,mon:v||null};else if(a==="lbe")ui.lb={...u,e:v,w:v==="shiny"?(mon()?.shiny?"0":"1"):""};
      else if(a==="lbw")u.w=v;else if(a==="lbslot"){u.slot=Number(v);}
      else if(a==="lbpt"){const [x,y]=(u.w||":").split(":");u.w=!x||y?`${v}:`:x===v?"":`${x}:${v}`;}
      else if(a==="lbgo")await go(v,w);else if(a==="lbstop")await stop(v);else if(a==="lbget"){const r=await sync();if(!r.length)toast("Ainda não deu para receber. Confira o aviso na máquina.");}
      if(/^lb(kind|mon|e|slot|w|pt)$/.test(a))ui.lbTop=1;
    }
    const clocks=s=>all(s).map(q=>({h:art(q),t:title(q),sub:`Laboratório, por ${q.byName||"alguém"}`,at:q.end,from:q.start}));
    /* quem está dentro das máquinas aparece andando no Laboratório */
    const mons=()=>all(C.state).filter(q=>q.mon).map(q=>({...q,key:`${q.by}:${q.mon}`,at:q.start}));
    return {tab,act,sync,clocks,mons,lv:()=>lv(C.state),all:()=>all(C.state)};
  };
})();
