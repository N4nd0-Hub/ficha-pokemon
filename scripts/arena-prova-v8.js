/* ============================================================
   V8 — Prova de Abilities e golpes escritos no GM
   Luta duas vezes, com os mesmos dados: uma com o texto e outra sem.
   O que muda entre as duas é o que o texto fez de verdade.
   hhProva.testa("ability"|"golpe", {name,text,type,category,power}, {regra}) → {ok, cena, com:[…], sem:[…]}
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&module.exports;
  const ENG=node?require("./arena-engine-v7.js"):root.hhArenaEngine,LE=node?require("./arena-leitor-v8.js"):root.hhLeitor;
  const TT={Normal:{Rock:.5,Ghost:0,Steel:.5},Fire:{Fire:.5,Water:.5,Grass:2,Ice:2,Bug:2,Rock:.5,Dragon:.5,Steel:2},Water:{Fire:2,Water:.5,Grass:.5,Ground:2,Rock:2,Dragon:.5},Electric:{Water:2,Electric:.5,Grass:.5,Ground:0,Flying:2,Dragon:.5},Grass:{Fire:.5,Water:2,Grass:.5,Poison:.5,Ground:2,Flying:.5,Bug:.5,Rock:2,Dragon:.5,Steel:.5},Ice:{Fire:.5,Water:.5,Grass:2,Ice:.5,Ground:2,Flying:2,Dragon:2,Steel:.5},Fighting:{Normal:2,Ice:2,Poison:.5,Flying:.5,Psychic:.5,Bug:.5,Rock:2,Ghost:0,Dark:2,Steel:2,Fairy:.5},Poison:{Grass:2,Poison:.5,Ground:.5,Rock:.5,Ghost:.5,Steel:0,Fairy:2},Ground:{Fire:2,Electric:2,Grass:.5,Poison:2,Flying:0,Bug:.5,Rock:2,Steel:2},Flying:{Electric:.5,Grass:2,Fighting:2,Bug:2,Rock:.5,Steel:.5},Psychic:{Fighting:2,Poison:2,Psychic:.5,Dark:0,Steel:.5},Bug:{Fire:.5,Grass:2,Fighting:.5,Poison:.5,Flying:.5,Psychic:2,Ghost:.5,Dark:2,Steel:.5,Fairy:.5},Rock:{Fire:2,Ice:2,Fighting:.5,Ground:.5,Flying:2,Bug:2,Steel:.5},Ghost:{Normal:0,Psychic:2,Ghost:2,Dark:.5},Dragon:{Dragon:2,Steel:.5,Fairy:0},Dark:{Fighting:.5,Psychic:2,Ghost:2,Dark:.5,Fairy:.5},Steel:{Fire:.5,Water:.5,Electric:.5,Ice:2,Rock:2,Steel:.5,Fairy:2},Fairy:{Fire:.5,Fighting:2,Poison:.5,Dragon:2,Dark:2,Steel:.5}};
  const mult=(t,d)=>d.reduce((m,x)=>m*(TT[t]?.[x]??1),1);
  const ST={brn:["Will-O-Wisp","Fire"],dbrn:["Will-O-Wisp","Fire"],psn:["Poison Powder","Poison"],tox:["Toxic","Poison"],par:["Thunder Wave","Electric"],slp:["Hypnosis","Psychic"],frz:["Sopro de Gelo","Ice"],cnf:["Confuse Ray","Ghost"]};
  const SN={brn:"Burn",dbrn:"Deep Burn",psn:"Poison",tox:"Toxic",par:"Paralysis",slp:"Sleep",frz:"Freeze",cnf:"Confusion"},LB={atk:"Attack",def:"Defense",spa:"Sp. Atk",spd:"Sp. Def",spe:"Speed",acc:"Accuracy",eva:"Evasion"};
  const WX={rain:"Chuva",sun:"Sol forte",sand:"Tempestade de areia",hail:"Granizo",snow:"Neve"},HZ={rocks:"Stealth Rock",spikes:"Spikes",tspikes:"Toxic Spikes",web:"Sticky Web",all:"perigos"},CA={slp:"está dormindo",frz:"está congelado",par:"está paralisado e não agiu",flinch:"hesitou e não atacou",cnf:"se feriu na confusão",recharge:"precisa recarregar",powder:"é imune a pó"},SR={brn:"queimadura",dbrn:"queimadura",psn:"veneno",tox:"Toxic",sand:"areia",hail:"granizo",recoil:"recuo",cnf:"confusão"};
  /* evento da luta em uma linha */
  function linha(e){switch(e.k){
    case "move":return `${e.mon} usou ${e.move}${e.type?` (${e.type})`:""}${e.miss?" e errou":e.fail?`, mas falhou${e.why?`: ${e.why}`:""}`:""}.`;
    case "hit":return e.immune?`Não teve efeito em ${e._n}.`:`${e._n} perdeu ${e.amount} de HP${e.crit?" (crítico)":""}${e.mult>=2?" · super efetivo":e.mult>0&&e.mult<1?" · pouco efetivo":""}${e.notes?.length?` · ${e.notes.join(" · ")}`:""}.`;
    case "stage":return e.applied?`${e.mon}: ${LB[e.stat]} ${e.applied>0?"+":"−"}${Math.abs(e.applied)}.`:e.blocked?`${e.mon} não deixou ${LB[e.stat]} cair.`:"";
    case "status":return e.fail?`${e.mon} é imune a ${SN[e.st]}.`:`${e.mon} ficou com ${SN[e.st]}.`;case "statusEnd":return `${e.mon} se curou de ${SN[e.st]||e.st}.`;
    case "heal":return `${e.mon} recuperou ${e.amount} de HP.`;case "sdmg":return `${e.mon} perdeu ${e.amount} de HP (${SR[e.src]||e.src||"efeito"}).`;case "teamheal":return "O time recuperou HP.";
    case "weather":return e.end?`${WX[e.kind]||"O clima"} acabou.`:`Começou: ${WX[e.kind]}.`;case "terrain":return e.end?"O Terrain acabou.":`Terrain: ${({electric:"Electric",grassy:"Grassy",psychic:"Psychic",misty:"Misty"})[e.kind]} Terrain.`;case "hazard":return e.cleared?`${HZ[e.kind]} removidos.`:`${HZ[e.kind]} no campo.`;
    case "faint":return `${e.mon} desmaiou.`;case "ability":return `Ability ${e.name}${e.text?`: ${e.text}`:" ativou."}`;case "info":return e.text;case "held":return `${e.mon}: ${e.item} ${e.text}.`;case "cant":return `${e.mon} ${CA[e.reason]||"não agiu"}.`;case "switch":return `${e.to} entrou no lugar de ${e.from}.`;case "blocked":return "Protect bloqueou o golpe.";case "gimmick":return `${e.mon} mudou: ${e.to||e.type}.`;}return "";}
  const mv=(name,type,category,power,x={})=>({name,type,category,power,accuracy:100,desc:"",...x});
  const ESPLA=mv("Splash","Normal","Status",0,{accuracy:null,alwaysHits:true});
  /* um golpe que passa no filtro da regra */
  function golpe(f={},pw=60,tp){
    f=f||{};const t=f.tipos?.[0]||tp||"Normal",N=f.som?["Hyper Voice","Special"]:f.soco?["Mega Punch","Physical"]:f.mordida?["Bite","Physical"]:f.corte?["Slash","Physical"]:f.bola?["Shadow Ball","Special"]:f.pulso?["Water Pulse","Special"]:f.vento?["Gust","Special"]:f.danca?["Dragon Dance","Status"]:f.po?["Sleep Powder","Status"]:f.recuo?["Take Down","Physical"]:f.multi?["Double Slap","Physical"]:f.prio?["Quick Attack","Physical"]:["Golpe de teste","Physical"];
    const c=f.cat==="st"?"Status":f.cat==="fis"||f.contato?"Physical":f.cat==="esp"?"Special":N[1];
    if(c==="Status"&&N[0]==="Golpe de teste")return mv("Growl",t,"Status",0);return mv(N[0],t,c,c==="Status"?0:pw);
  }
  const contra=t=>LE.TIPOS.find(x=>mult(t,[x])>=2)||"Normal";
  function cenas(r,tipo,d,eu){
    const L=[],f=r?.f||null,se=r?.se||{},E=r?.ef||[],q=r?.q||"",add=(n,o)=>L.push({n,...o});
    const pre=S=>{const a=S.S("p1"),z=S.S("p2");if(se.hpMax)a.hp=Math.max(1,Math.floor(a.maxHp*se.hpMax*.98));if(se.ahpMax)z.hp=Math.max(1,Math.floor(z.maxHp*se.ahpMax*.95));if(se.clima)S.b.weather={kind:se.clima[0],turns:5};if(se.terr)S.b.terrain={kind:se.terr,turns:5};const pst=(x,l)=>{const s=l[0]==="*"?"psn":l[0];if(s==="cnf")x.cnf=9;else{x.status=s;if(s==="slp")x.slp=x===z?9:3;if(s==="tox")x.tox=1;}};if(se.alvoSt)pst(z,se.alvoSt);if(se.meuSt)pst(a,se.meuSt);if(se.levou)a.hurt.any=true;if(se.semItem)a.itemGone=true;};
    const alvoT=se.alvoTipo?[se.alvoTipo[0]]:null,meu=golpe(tipo==="golpe"?{}:f),dele=golpe(f,60,f?.se?null:null);if(tipo==="golpe")meu.eu=1;
    // tipos que fazem o golpe ser super efetivo ou resistido
    const tAlvo=x=>alvoT||(f?.se?[contra(x)]:f?.nve?[LE.TIPOS.find(t=>{const m=mult(x,[t]);return m>0&&m<1;})||"Steel"]:f?.neutro||mult(x,["Normal"])>0?["Normal"]:[LE.TIPOS.find(t=>mult(x,[t])===1)||"Water"]);
    if(f?.se){const w=LE.TIPOS.find(t=>mult(t,eu)>=2);if(w&&!f.tipos)dele.type=w;}
    const O={pre,rand:f?.crit||E.some(e=>/^(crit|critCerto|semCrit|proxCrit)$/.test(e.k))?(E.some(e=>e.k==="crit")?.08:E.some(e=>/critCerto|proxCrit/.test(e.k))?.5:.02):r?.ch?.06:.5,lento:se.depois||0};
    const atk=(n,x={})=>add(n,{a:[meu],z:[ESPLA],tz:tAlvo(meu.type),...O,...x}),def=(n,x={})=>add(n,{a:[ESPLA],z:[dele],...O,...x});
    const itm={name:"Sitrus Berry",apiName:"sitrus-berry",automation:{trigger:"hp",kind:"healThresholdFraction",thresholdDen:2,num:1,den:4}};
    if(tipo==="golpe"){
      if(q==="ko")atk("O golpe derrota o alvo",{pre:S=>{pre(S);S.S("p2").hp=1;}});if(q==="erro")atk("O golpe erra",{rand:.97,prec:50});
      if(E.some(e=>/prio/.test(e.k)))atk("O rival é mais rápido",{z:[golpe()],vz:200});if(E.some(e=>e.k==="furaProt"))atk("O rival usa Protect",{z:[mv("Protect","Normal","Status",0,{accuracy:null,alwaysHits:true})]});if(E.some(e=>e.k==="certeiro"))atk("Precisão ruim no dado",{rand:.97,prec:50});
      if(E.some(e=>e.k==="semEst"))atk("O rival subiu a defesa",{pre:S=>{pre(S);for(const st of ["def","spd"])S.S("p2").stages.push({stat:st,n:4,rounds:null});}});if(E.some(e=>e.k==="cresce"))atk("Usado três vezes",{t:3,pre:S=>{pre(S);S.S("p1").stages.push({stat:"spe",n:2,rounds:null});S.S("p1").levou=2;S.b.sides.p1.team[1].fainted=true;}});
      if(E.some(e=>/rouba|tiraItem/.test(e.k)))atk("O rival segura um item",{iz:itm});if(E.some(e=>/limpa|cura/.test(e.k)))atk("Usuário ferido e com Burn",{pre:S=>{pre(S);S.S("p1").hp=60;S.S("p1").status="brn";}});if(E.some(e=>/zera|copia/.test(e.k)))atk("O rival tem aumentos",{pre:S=>{pre(S);S.S("p2").stages.push({stat:"atk",n:2,rounds:null});S.S("p1").stages.push({stat:"def",n:-1,rounds:null});}});
      if(E.some(e=>e.k==="limpaHz"))atk("Há Stealth Rock no campo",{pre:S=>{pre(S);S.b.sides.p1.hazards.rocks=true;}});if(E.some(e=>e.k==="tela"&&e.x==="salva"))atk("O rival usa Toxic",{z:[mv("Toxic","Poison","Status",0)]});if(E.some(e=>e.k==="prox"))atk("O golpe seguinte",{a:[meu,golpe(E.find(e=>e.k==="prox").f)],seq:[0,1]});if(E.some(e=>e.k==="imTipo"||e.k==="usaStat"))atk("Atributos bem diferentes",{sa:{def:220,spe:20,spd:180}});
      atk("Luta comum");atk("Três turnos",{t:3});atk("Rival atacando",{z:[golpe()],t:2});return L;
    }
    if(q==="ko")atk("Derrotando o rival",{pre:S=>{pre(S);S.S("p2").hp=1;},t:2});if(q==="hit"||q==="usa")atk("Atacando");if(q==="lev"||q==="absorve")def("Levando o golpe",{t:1});
    if(q==="morreu")def("Sendo derrotado",{pre:S=>{pre(S);S.S("p1").hp=1;}});if(q==="erro")atk("Errando o golpe",{rand:.97,prec:50});if(q==="esquiva")def("O rival erra",{rand:.97,prec:50});
    if(q==="vida")def("O HP cai no limite",{pre:S=>{const a=S.S("p1");a.hp=Math.floor(a.maxHp*(se.caiHp||.5))+4;}});if(q==="fim")add("Fim do turno",{a:[ESPLA],z:[ESPLA],...O,pre:S=>{pre(S);if(!se.hpMax&&!se.cheio)S.S("p1").hp=Math.min(S.S("p1").hp,150);}});
    if(q==="sai")add("Saindo de campo",{a:[ESPLA],z:[ESPLA],...O,troca:"p1",pre:S=>{pre(S);S.S("p1").hp=100;}});if(q==="entrouInim")add("O rival troca",{a:[ESPLA],z:[ESPLA],...O,troca:"p2"});
    if(q==="cond"){const s=ST[(r.st||["psn"])[0]];def("O rival causa status",{z:[mv(s[0],s[1],"Status",0)]});}if(q==="condF"){const s=ST[(r.st||["psn"])[0]];add("Causando status",{a:[mv(s[0],s[1],"Status",0)],z:[ESPLA],...O});}
    if(q==="caiu")def("O rival usa Growl",{z:[mv("Growl","Normal","Status",0)]});if(q==="subiuInim")def("O rival usa Swords Dance",{z:[mv("Swords Dance","Normal","Status",0,{accuracy:null,alwaysHits:true})]});if(q==="item")add("Comendo a Berry",{a:[ESPLA],z:[ESPLA],...O,ia:itm,pre:S=>{pre(S);S.S("p1").hp=80;}});if(q==="acordou")add("Acordando",{a:[ESPLA],z:[ESPLA],...O,pre:S=>{S.S("p1").status="slp";S.S("p1").slp=0;}});
    if(q==="aliMorreu")add("O parceiro cai (dupla)",{a:[ESPLA],z:[golpe()],...O,dupla:1,pre:S=>{pre(S);S.S("p1b").hp=1;}});if(q==="entra")add("Entrando em campo",{a:[meu],z:[golpe()],...O,t:1});
    for(const e of E){
      if(e.k==="imStatus"){for(const s of e.st){const m=ST[s];if(m)def(`O rival usa ${m[0]}`,{z:[s==="frz"?mv("Sopro de teste","Ice","Status",0,{desc:"Causa Freeze no alvo."}):mv(m[0],m[1],"Status",0)],...(e.w==="time"||e.w==="ali"?{dupla:1}:{})});}}
      if(e.k==="imTipo")def(`Levando golpe ${e.t[0]}`,{z:[mv("Golpe de teste",e.t[0],"Special",60)]});if(e.k==="barra")def("Levando esse golpe",{z:[golpe(e.f)]});if(e.k==="semQueda")for(const [s,m] of [["atk","Growl"],["def","Leer"],["spe","Scary Face"],["acc","Sand Attack"],["spd","Fake Tears"],["spa","Confide"]])if(e.st[0]==="*"||e.st.includes(s))def(`O rival usa ${m}`,{z:[mv(m,"Normal","Status",0,s==="spd"?{desc:"Reduz a Defesa Especial do alvo em 2 estágios."}:s==="spa"?{desc:"Reduz o Ataque Especial do alvo em 1 estágio."}:{})]});
      if(e.k==="semPerigo")add("Entrando com perigos no campo",{a:[ESPLA],z:[ESPLA],...O,troca:"p1",banco:1,pre:S=>{const H=S.b.sides.p1.hazards;for(const x of e.x)H[x]=x==="spikes"?3:x==="tspikes"?2:true;}});if(e.k==="semClima")add("Sob o clima",{a:[ESPLA],z:[ESPLA],...O,pre:S=>{S.b.weather={kind:e.x[0]==="snow"?"hail":e.x[0],turns:5};}});
      if(e.k==="prende")add("O rival tenta trocar",{a:[ESPLA],z:[ESPLA],...O,troca:"p2"});if(e.k==="prio")atk("O rival é mais rápido",{z:[golpe()],vz:200});if(e.k==="furaAb"||e.k==="semImune"||e.k==="semResist")atk("Contra defesas de tipo",{tz:[e.k==="semImune"?LE.TIPOS.find(t=>mult(meu.type,[t])===0)||"Ghost":LE.TIPOS.find(t=>{const m=mult(meu.type,[t]);return m>0&&m<1;})||"Steel"],abz:e.k==="furaAb"?"Sturdy":""});
      if(e.k==="furaAb")add("Ground contra Levitate",{a:[mv("Earthquake","Ground","Physical",100)],z:[ESPLA],...O,abz:"Levitate"});if(e.k==="furaProt")atk("O rival usa Protect",{z:[mv("Protect","Normal","Status",0,{accuracy:null,alwaysHits:true})]});if(e.k==="semEst")atk("O rival subiu a defesa",{pre:S=>{pre(S);for(const st of ["def","spd"])S.S("p2").stages.push({stat:st,n:4,rounds:null});}});
      if(e.k==="semRecuo"||e.k==="semIndireto")add("Usando golpe com recuo",{a:[mv("Take Down","Normal","Physical",90,{desc:""})],z:[ESPLA],...O});if(e.k==="semDreno")def("O rival drena",{z:[mv("Giga Drain","Grass","Special",75)]});if(e.k==="imFlinch")def("O rival usa Fake Out",{a:[meu],z:[mv("Fake Out","Normal","Physical",40)]});if(e.k==="firme")def("O rival usa Whirlwind",{z:[mv("Whirlwind","Normal","Status",0,{accuracy:null,alwaysHits:true})]});if(e.k==="semCrit")def("O dado daria crítico",{z:[golpe()],rand:.01});
      if(e.k==="segura")def("Levando um golpe fatal",{z:[golpe({},250)],pre:S=>{pre(S);S.S("p1").hp=se.cheio?S.S("p1").maxHp=30:20;}});if(e.k==="eva"||e.k==="prec"&&/foe/.test(e.w||""))def("Precisão no limite",{z:[{...golpe(),accuracy:80}],rand:Math.min(.9,(80-Math.min(70,Math.abs(e.n)))/100+.005)});else if(e.k==="prec"||e.k==="certeiro")atk("Precisão no limite",{prec:60,rand:e.k==="certeiro"?.97:.605+Math.max(0,Math.min(.2,e.n/200))});
      if(e.k==="mult"){if(e.st.some(x=>/def|spd/.test(x)))def("Defendendo",{z:[golpe({cat:e.st.includes("def")?"fis":"esp"})]});if(e.st.some(x=>/atk|spa/.test(x)))atk("Atacando",{a:[golpe({cat:e.st.includes("atk")?"fis":"esp"})]});if(e.st.includes("spe"))atk("Quem age primeiro",{z:[golpe()],vz:110});}if(e.k==="multInim"){def("Contra o rival",{a:[golpe({cat:"fis"})],z:[golpe({cat:"fis"})]});def("Contra o rival",{a:[golpe({cat:"esp"})],z:[golpe({cat:"esp"})]});}
      if(e.k==="travaCura")def("O rival usa Recover",{z:[mv("Recover","Normal","Status",0,{accuracy:null,alwaysHits:true})],pre:S=>{S.S("p2").hp=50;}});if(e.k==="usaStat")atk("Atributos bem diferentes",{sa:{def:220,spe:20,spd:180}});if(e.k==="converte"){const de=e.de?.[0]||"Normal";add("Usando esse golpe",{a:[mv("Golpe de teste",de,"Physical",60)],z:[ESPLA],...O,tz:["Water"]});}
      if(e.def)def("Levando o golpe");if(e.k==="limpa")add("Com Burn",{a:[meu],z:[golpe()],...O,troca:q==="sai"?"p1":"",pre:S=>{pre(S);S.S("p1").status="brn";if(q==="ko")S.S("p2").hp=1;}});if(/rouba|tiraItem/.test(e.k)){atk("O rival segura um item",{iz:itm});def("O rival segura um item",{iz:itm});}if(/zera|copia/.test(e.k))atk("O rival tem aumentos",{z:[golpe()],pre:S=>{pre(S);S.S("p2").stages.push({stat:"atk",n:2,rounds:null});}});
      if(e.k==="limpaHz")atk("Há Stealth Rock no campo",{troca:q==="entra"||q==="sai"?"p1":"",banco:q==="entra"?1:0,pre:S=>{pre(S);S.b.sides.p1.hazards.rocks=true;S.b.sides.p1.hazards.spikes=1;}});if(e.k==="tiraClima"||e.k==="copia"||e.k==="zera"||e.k==="anulaAb"||e.k==="copiaAb"||e.k==="cura")add("Entrando no meio da luta",{a:[meu],z:[golpe()],...O,troca:"p1",banco:1,abz:"Levitate",pre:S=>{S.b.weather={kind:"rain",turns:5};S.b.terrain={kind:"grassy",turns:5};S.S("p2").stages.push({stat:"atk",n:2,rounds:null});S.b.sides.p1.team[1].hp=90;}});
      if(e.k==="tela")def("O rival ataca",{z:[e.x==="salva"?mv("Toxic","Poison","Status",0):golpe({cat:e.x==="light"?"esp":"fis"})]});if(e.w==="ali"||e.w==="time"||e.w==="foes"||se.aliado||se.aliTipo)add("Em dupla",{a:[meu],z:[golpe()],...O,dupla:1,aliTipo:se.aliTipo,pre:S=>{pre(S);for(const x of ["p1","p1b"])if(S.S(x))S.S(x).hp=Math.min(S.S(x).hp,150);}});
    }
    atk("Atacando");def("Levando golpe físico",{z:[golpe({cat:"fis"})]});def("Levando golpe especial",{z:[golpe({cat:"esp"})]});add("Luta de três turnos",{a:[meu],z:[golpe()],...O,t:3,pre:S=>{pre(S);}});return L;
  }
  function roda(c,ab,eu,comTexto,d,tipo){
    let g=0;const rnd=()=>c.rand,e=ENG.create({statDice:v=>({dice:1,fixed:0}),powerToDice:p=>Math.ceil(p/20)+"d6",typeMultiplier:mult,normalizeType:x=>x&&TT[x]?x:"",rand:rnd});
    const S0={hp:300,atk:100,def:100,spa:100,spd:100},mon=(n,t,m,x={})=>({name:n,species:"teste",types:t,level:50,stats:{...S0,spe:80},maxHp:300,moves:m.map(q=>({...q})),...x});
    const meus=c.a.map(m=>m.eu?{...m,name:d.name||"Golpe novo",type:d.type||"Normal",category:d.category||"Physical",power:Number(d.power)||(/status/i.test(d.category||"")?0:60),desc:comTexto?d.text||"":"",...(c.prec?{accuracy:c.prec}:{})}:{...m,...(c.prec&&c.a!==0?{accuracy:c.prec}:{})}),nome=d.quem||"Seu Pokémon";
    const A=comTexto&&tipo==="ability"?{ability:d.name||"Ability nova",abilityText:d.text||""}:{},u=mon(nome,eu,meus,{...A,item:c.ia||null});u.stats={...u.stats,...(c.sa||{}),spe:c.sa?.spe??(c.lento?10:100)};
    const p=mon("Parceiro",c.aliTipo||["Normal"],[ESPLA]),z=mon("Rival",c.tz||["Normal"],c.z.map(m=>({...m,...(c.prec&&c.a[0]===ESPLA?{accuracy:c.prec}:{})})),{item:c.iz||null,...(c.abz?{ability:c.abz,abilityText:""}:{})});z.stats.spe=c.vz||60;
    const t1=c.banco?[p,u]:[u,p],b=e.newBattle({id:"prova",format:6,damage:"matrix",slots:c.dupla?2:1,p1:{id:"A",name:"A",team:t1},p2:{id:"B",name:"B",team:[z,mon("Rival 2",["Normal"],c.z)]}});
    const S={b,S:x=>e.activeState(b,x)},ev=[...b.events];if(c.pre)c.pre(S);let mudo=[];
    for(let t=0;t<(c.t||1)&&b.phase==="choose";t++){for(const x of e.posOf(b)){const sw=c.troca===x&&t===0;const a=sw&&!e.view(b,x).trapped?{kind:"switch",idx:1}:{kind:"move",idx:x==="p1"&&c.seq?c.seq[t]||0:0,target:c.dupla&&x[1]==="2"?(c.alvo||"p1"+(x.length>2?"b":"")):""};if(sw&&a.kind==="move")ev.push({k:"info",text:`${x==="p1"?nome:"Rival"} não consegue trocar!`});if(!e.submit(b,x,a))e.submit(b,x,{kind:"move",idx:0});}
      if(c.seq&&t<c.seq.length-1)c={...c,t:c.seq.length};const nomes={};for(const x of e.posOf(b))nomes[x]=e.activeMon(b,x).name;for(const q of e.resolve(b)){if(q.k==="switch")nomes[q.side]=q.to;ev.push(q.k==="hit"?{...q,_n:nomes[q.side]}:q);}}
    void g;void mudo;return ev.map(linha).filter(Boolean);
  }
  function testa(tipo,d,o={}){
    const eu=(o.tipos||[]).filter(Boolean).length?o.tipos.filter(Boolean):["Normal"],r=o.regra||null;let ult=null;
    // texto lido pela forma antiga ou Ability com regra pronta: tenta as cenas comuns
    const lista=r?cenas(r,tipo,d,eu):[...cenas({q:"entra",ef:[]},tipo,d,eu),...cenas({q:"lev",ef:[],f:{contato:1}},tipo,d,eu),...cenas({q:"ko",ef:[]},tipo,d,eu),...cenas({q:"fim",ef:[]},tipo,d,eu),...cenas({q:"",ef:[],se:{hpMax:1/3}},tipo,d,eu)];
    if(!r)for(const c of [...lista])if(c.rand===.5)lista.push({...c,rand:.06});
    for(const c of lista){try{const com=roda(c,null,eu,true,d,tipo),sem=roda(c,null,eu,false,d,tipo);if(JSON.stringify(com)!==JSON.stringify(sem))return {ok:true,cena:c.n,com,sem,novas:com.filter(x=>!sem.includes(x))};ult=ult||{ok:false,cena:c.n,com,sem,novas:[]};}catch(e){ult={ok:false,erro:String(e.message||e),pilha:String(e.stack||""),cena:c.n,com:[],sem:[],novas:[]};if(o.estrito)return ult;}}
    return ult;
  }
  const api={testa,linha};
  if(node)module.exports=api;else root.hhProva=api;
})(typeof window!=="undefined"?window:globalThis);
