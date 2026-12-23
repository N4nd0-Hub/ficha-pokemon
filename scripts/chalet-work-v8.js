/* ============================================================
   V8 — Trabalho dos Pokémon no Chalé: só as contas, sem tela (também roda no
   Node, tests/chalet-work.test.cjs). As abilities de fazenda seguem o texto do
   sistema: Harvest Overseer, Banana Lands, Harvest Guardian, Pickup, Honey Gather.
   ============================================================ */
(function(root){
  "use strict";
  const S=s=>new Set(s.split(" "));
  const MILK=S("miltank skiddo gogoat"),EGG=S("happiny chansey blissey torchic combusken blaziken exeggcute togepi"),WOOL=S("mareep flaaffy ampharos wooloo dubwool swablu altaria spinda minccino cinccino");
  const BANANA=S("tropius"),FRUIT=S("cherubi cherrim applin flapple appletun dipplin hydrapple bounsweet steenee tsareena exeggcute exeggutor shuckle smoliv dolliv arboliva munchlax snorlax greedent skwovet grookey trevenant phantump aipom ambipom farfetchd sirfetchd");
  const BEE=S("combee vespiquen teddiursa ursaring ursaluna cutiefly ribombee"),ORE=S("geodude graveler golem onix steelix rhyhorn rhydon rhyperior aron lairon aggron nosepass probopass sableye carbink roggenrola boldore gigalith drilbur excadrill rolycoly carkol coalossal nacli naclstack garganacl diglett dugtrio larvitar glimmet glimmora orthworm");
  const WOOD=S("timburr gurdurr conkeldurr scyther scizor kleavor heracross pinsir bidoof bibarel sudowoodo bonsly pansage simisage treecko grovyle sceptile kricketot kricketune sewaddle leavanny axew fraxure haxorus grapploct");
  const FR=["oran","pecha","cheri","chesto","rawst","aspear","leppa","sitrus","lum"],fk=n=>"f"+n;
  /* o que cada posto dá: comum (vai para a Despensa ou para o celeiro), incomum e raro (vão para a Bolsa do dono) */
  const POSTS={
    rancho:{n:"Rancho",ic:"balde",slots:2,U:["super-potion","energy-powder","sweet-heart"],R:["rare-candy","whipped-dream","oval-stone"],native:(s)=>MILK.has(s)?"leite":EGG.has(s)?"ovo":WOOL.has(s)?"fibra":"",roll:r=>r()<.6?"leite":"ovo",give:"leite e ovos"},
    pomar:{n:"Pomar",ic:"tree4",slots:2,U:["sitrus-berry","leppa-berry","big-root"],R:["lum-berry","leaf-stone","miracle-seed"],native:(s)=>BANANA.has(s)?"banana":FRUIT.has(s)?"*":"",roll:r=>fk(FR[Math.floor(r()*6)]),give:"frutas"},
    apiario:{n:"Apiário",ic:"colmeia",slots:2,U:["energy-root","silver-powder","heal-powder"],R:["shiny-stone","pp-up","revival-herb"],native:(s)=>BEE.has(s)?"mel":"",roll:()=>"mel",give:"mel"},
    mina:{n:"Mina",ic:"vagonete",slots:2,U:["hard-stone","stardust","everstone"],R:["star-piece","nugget","fire-stone","thunder-stone","moon-stone"],native:(s)=>ORE.has(s)?"pedra":"",roll:()=>"pedra",give:"pedra e minério"},
    mata:{n:"Mata",ic:"tronco",slots:2,U:["tiny-mushroom","honey","stick"],R:["big-mushroom","leaf-stone","sun-stone"],native:(s)=>WOOD.has(s)?"madeira":"",roll:r=>r()<.55?"madeira":r()<.8?"fibra":"pinha",give:"madeira, fibra e pinhas"}};
  const BULK={pedra:3,madeira:3,fibra:3};
  /* serviços contínuos: um Pokémon em cada, do tipo certo */
  const SERV={regar:{n:"Regar",ic:"ic_regador",types:["Water"],d:"Mantém o campo todo molhado."},colher:{n:"Colher",ic:"ic_mao",types:null,d:"Leva o que amadurecer para a Despensa."},
    plantar:{n:"Plantar",ic:"ic_sementes",types:["Grass","Ground","Bug"],d:"Replanta o que foi colhido e semeia a terra vazia com frutas da Despensa."},cozinha:{n:"Cozinha",ic:"h_stove",types:["Fire"],d:"O fogão termina 30% mais rápido."}};
  const ABIL={"Harvest Overseer":"Harvest Overseer","Banana Lands":"Banana Lands","Harvest Guardian":"Harvest Guardian","Pickup":"Pickup","Honey Gather":"Honey Gather"};
  const fold=s=>String(s||"").toLowerCase().replace(/[^a-z]/g,"");
  /* abilities de fazenda que a ficha do Pokémon tem */
  function abilOf(p){const L=[p?.abilityName,typeof p?.ability==="string"?p.ability:p?.ability?.name,...(Array.isArray(p?.abilityMemory)?p.abilityMemory:[]).map(a=>a?.name)].map(fold);return Object.keys(ABIL).filter(a=>L.includes(fold(a)));}
  const spOf=r=>{const f=String(r?.sp||"").toLowerCase().normalize("NFD").replace(/[^a-z-]/g,"");const all=[f,...f.split("-")].map(q=>q.replace(/-/g,""));for(const L of [MILK,EGG,WOOL,BANANA,FRUIT,BEE,ORE,WOOD])for(const q of all)if(L.has(q))return q;return all[0];};
  const has=(r,a)=>(r?.ab||[]).includes(a),happy=r=>Number(r?.hp||0);
  /* quem está ajudando só por morar no chalé */
  const perks=L=>({banana:(L||[]).some(r=>has(r,"Banana Lands")&&happy(r)>80),guard:(L||[]).some(r=>has(r,"Harvest Guardian"))});
  const canDo=(r,k)=>!!POSTS[k]||!!SERV[k]&&(!SERV[k].types||(r.types||[]).some(t=>SERV[k].types.includes(t)));
  const native=(r,k)=>POSTS[k]?.native(spOf(r))||"";
  function seed(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296;};}
  const base=r=>2+Math.floor(Math.max(1,Number(r.level||1))/15),cap=r=>3+Math.floor(Math.max(1,Number(r.level||1))/20);
  const overseer=r=>has(r,"Harvest Overseer")&&happy(r)>=70;
  /* o fim de um dia no posto. rare = ainda pode sair raro nesse posto hoje */
  function cycle(r,k,day,{rare=true,banana=false}={}){
    const P=POSTS[k],q=seed(`${r.key}|${k}|${day}`),store={},items={},nat=native(r,k);q();q();
    const add=(o,s,n=1)=>{o[s]=(o[s]||0)+n;},pick=L=>L[Math.floor(q()*L.length)];
    let n=base(r),unc=0,rr=0;
    if(overseer(r)){const z=q();if(z<1/20&&rare)rr++;else if(z<1/20+1/6)unc++;else n++;
      if(nat)n+=Math.min(base(r),cap(r));if(happy(r)>=100&&n>0){n--;unc++;}}
    if(k==="apiario"&&has(r,"Honey Gather"))n++;
    for(let i=0;i<n;i++){const s=nat&&nat!=="*"?nat:P.roll(q);add(store,s,(BULK[s]||1)*(banana&&k==="pomar"?2:1));}
    for(let i=0;i<unc;i++)add(items,pick(P.U),banana&&k==="pomar"?2:1);for(let i=0;i<rr;i++)add(items,pick(P.R));
    return {store,items,rare:rr>0};
  }
  /* fecha os dias que passaram (até 7) de todos os moradores deste dono; muda o estado da mesa */
  function settle(s,own,today){
    const out=[];s.raro=s.raro&&typeof s.raro==="object"?s.raro:{};const pk=perks(s.residents);
    for(const r of s.residents){if(!own(r)||!POSTS[r.trab?.k])continue;const k=r.trab.k,from=Math.max(Number(r.trab.d||today),today-7);if(from>=today)continue;const g={key:r.key,name:r.name,k,days:today-from,store:{},items:{}};
      for(let d=from;d<today;d++){const L=Array.isArray(s.raro[k])?s.raro[k]:[],c=cycle(r,k,d,{rare:!L.includes(d),banana:pk.banana});if(c.rare)s.raro[k]=[d,...L].slice(0,8);for(const o of ["store","items"])for(const q in c[o])g[o][q]=(g[o][q]||0)+c[o][q];}
      r.trab.d=today;out.push(g);}
    return out;
  }
  /* quanto uma planta rende na mão. y = [mín, máx]; late = horas madura no pé */
  function yieldOf(y,{late=0,scare=false,banana=false,guard=false}={},rnd=Math.random){
    let n=y[1]>1?1+Math.floor(rnd()*2):1,stolen=false;if(late>=24&&!scare&&!guard&&n>1){n=1;stolen=true;}
    if(guard&&rnd()<.25)n++;if(banana)n*=2;return {n,stolen};
  }
  /* cozinha: "f" = qualquer fruta */
  const PANTRY=["leite","ovo","mel","banana"],PN={leite:"Leite",ovo:"Ovo",mel:"Mel",banana:"Banana",f:"Frutas"};
  const RECIPES=[{id:"suco",out:["berry-juice",2],c:{f:3},h:.5},{id:"limonada",out:["lemonade",1],c:{f:2,mel:1},h:.5},{id:"malasada",out:["big-malasada",1],c:{leite:1,ovo:1,mel:1},h:1.5},{id:"cookie",out:["lava-cookie",2],c:{ovo:1,mel:1,f:1},h:1},
    {id:"gateau",out:["old-gateau",1],c:{ovo:2,leite:1,f:1},h:1.5},{id:"casquinha",out:["casteliacone",1],c:{leite:2,mel:1},h:1},{id:"galette",out:["lumiose-galette",1],c:{ovo:1,leite:1,f:2},h:1},{id:"sable",out:["shalour-sable",1],c:{ovo:1,mel:2},h:1},
    {id:"split",n:"Banana Split",ic:"ic_banana",happy:4,out:["banana-split",1],c:{banana:1,leite:1,mel:1},h:1},
    {id:"banquete",n:"Banquete da mesa",ic:"h_dining",meal:1,c:{leite:2,ovo:2,mel:2,f:4},h:2}];
  const fruits=st=>FR.map(n=>[fk(n),Number(st[fk(n)]||0)]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]);
  /* troca "qualquer fruta" pelas frutas que mais sobram; null se faltar algo */
  function cost(c,st){const o={};for(const k in c){if(k!=="f"){if(Number(st[k]||0)<c[k])return null;o[k]=-c[k];continue;}let n=c.f;const L=fruits(st);if(L.reduce((a,q)=>a+q[1],0)<n)return null;while(n>0){L.sort((a,b)=>b[1]-a[1]);L[0][1]--;o[L[0][0]]=(o[L[0][0]]||0)-1;n--;}}return o;}
  root.hhChaletWork={POSTS,SERV,FR,fk,abilOf,spOf,has,happy,perks,canDo,native,base,cap,overseer,cycle,settle,yieldOf,PANTRY,PN,RECIPES,fruits,cost,seed};
  if(typeof module!=="undefined")module.exports=root.hhChaletWork;
})(typeof window!=="undefined"?window:globalThis);
