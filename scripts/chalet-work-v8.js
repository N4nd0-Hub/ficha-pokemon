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
  const SERV={regar:{n:"Regar",ic:"ic_regador",types:["Water"],d:"Mantém o campo todo molhado."},colher:{n:"Colher",ic:"ic_mao",types:null,d:"Leva para a Despensa o que amadurecer e o que os Apiários e Currais dos lotes derem."},
    plantar:{n:"Plantar",ic:"ic_sementes",types:["Grass","Ground","Bug"],d:"Replanta o que foi colhido e semeia a terra vazia com o que há na Despensa."},cozinha:{n:"Cozinha",ic:"h_stove",types:["Fire"],d:"O fogão termina 30% mais rápido."}};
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
    const P=POSTS[k],q=seed(`${r.key}|${k}|${day}`),store={},items={},list=[],nat=native(r,k);q();q();
    const add=(o,s,n=1)=>{o[s]=(o[s]||0)+n;list.push([o===store?"store":"items",s,n]);},pick=L=>L[Math.floor(q()*L.length)];
    let n=base(r),unc=0,rr=0;
    if(overseer(r)){const z=q();if(z<1/20&&rare)rr++;else if(z<1/20+1/6)unc++;else n++;
      if(nat)n+=Math.min(base(r),cap(r));if(happy(r)>=100&&n>0){n--;unc++;}}
    if(k==="apiario"&&has(r,"Honey Gather"))n++;
    for(let i=0;i<n;i++){const s=nat&&nat!=="*"?nat:P.roll(q);add(store,s,(BULK[s]||1)*(banana&&k==="pomar"?2:1));}
    for(let i=0;i<unc;i++)add(items,pick(P.U),banana&&k==="pomar"?2:1);for(let i=0;i<rr;i++)add(items,pick(P.R));
    return {store,items,list,rare:rr>0};
  }
  /* a jornada de 24 h vira uma fila de entregas espaçadas por igual: [onde, o quê, quantos] */
  const DAY=864e5,BRT0=3*36e5,dayOf=t=>Math.floor((t-BRT0)/DAY);
  function shift(r,k,day,o){
    const c=cycle(r,k,day,o),q=seed(`fila|${r.key}|${k}|${day}`),L=c.list.slice();
    for(let i=L.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
    return {list:L,rare:c.rare};
  }
  /* começo de um trabalho. d fica no futuro para uma aba antiga do site não pagar de novo pela conta velha */
  const startWork=(k,now)=>({k,d:99999,t:now,i:0});
  /* a próxima entrega de quem está num posto: {at,from,o,s,n}; null se a fila ainda não foi montada */
  function next(r){
    const w=r?.trab;if(!POSTS[w?.k]||!Array.isArray(w.p)||!w.p.length||!(w.t>0))return null;const n=w.p.length,i=Number(w.i||0),q=w.p[i]||w.p[0];
    return i<n?{at:w.t+(i+1)*DAY/n,from:w.t+i*DAY/n,o:q[0],s:q[1],n:q[2]}:{at:w.t+DAY,from:w.t,o:"",s:"",n:0};
  }
  const due=(r,now)=>{if(!POSTS[r.trab?.k])return false;const q=next(r);return !q||q.at<=now;};
  /* entrega o que já ficou pronto (até 7 dias) e muda o estado da mesa. O comum é de todos; o que vai para a
     Bolsa sai só para o dono (own) e, até ele aparecer, espera em r.sac */
  function settle(s,own,now){
    const out=[];s.raro=s.raro&&typeof s.raro==="object"?s.raro:{};const pk=perks(s.residents);
    for(const r of s.residents){
      const g={key:r.key,name:r.name,k:r.trab?.k,mine:!!own(r),n:0,store:{},items:{}},w=r.trab;let made=0;
      if(POSTS[w?.k]&&due(r,now)){
        if(!(w.t>0)){w.t=Math.min(now,Number(w.d>0&&w.d<99999?w.d:dayOf(now))*DAY+BRT0);w.i=0;}w.d=99999;
        if(now-w.t>7*DAY){w.t=now-7*DAY;w.i=0;w.p=null;}
        for(let x=0;x<400;x++){
          if(!Array.isArray(w.p)||!w.p.length){const d=dayOf(w.t),L=Array.isArray(s.raro[w.k])?s.raro[w.k]:[],c=shift(r,w.k,d,{rare:!L.includes(d),banana:pk.banana});if(c.rare)s.raro[w.k]=[d,...L].slice(0,8);w.p=c.list;w.i=0;made=1;}
          const len=w.p.length,q=w.p[w.i];if(w.t+(w.i+1)*DAY/len>now)break;
          if(q[0]==="store")g.store[q[1]]=(g.store[q[1]]||0)+q[2];else{r.sac=r.sac&&typeof r.sac==="object"?r.sac:{};if(r.sac[q[1]]||Object.keys(r.sac).length<20)r.sac[q[1]]=Math.min(99,(r.sac[q[1]]||0)+q[2]);}
          g.n++;w.i++;if(w.i>=len){w.t+=DAY;w.i=0;w.p=null;}
        }
      }
      if(g.mine&&r.sac&&Object.keys(r.sac).length){g.items=r.sac;g.k=g.k||"";delete r.sac;made=1;}
      if(g.n||made)out.push(g);
    }
    return out;
  }
  /* quanto uma planta rende na mão. y = [mín, máx]; late = horas madura no pé */
  function yieldOf(y,{late=0,scare=false,banana=false,guard=false}={},rnd=Math.random){
    let n=y[1]>1?1+Math.floor(rnd()*2):1,stolen=false;if(late>=24&&!scare&&!guard&&n>1){n=1;stolen=true;}
    if(guard&&rnd()<.25)n++;if(banana)n*=2;return {n,stolen};
  }
  /* cozinha: "f" = qualquer fruta */
  const PANTRY=["leite","ovo","mel","banana"],PN={leite:"Leite",ovo:"Ovo",mel:"Mel",banana:"Banana",f:"Frutas"};
  /* plantas do Moinho: vão direto para a Despensa. lv = nível do Moinho */
  const GRAINS={"g:trigo":{k:"trigo",name:"Trigo",h:3,y:[2,4],cost:60,lv:1},"g:arroz":{k:"arroz",name:"Arroz",h:4,y:[2,4],cost:80,lv:1},"g:milho":{k:"milho",name:"Milho",h:5,y:[2,3],cost:110,lv:2},
    "g:ervaverde":{k:"ervaverde",name:"Erva Vital",h:8,y:[1,2],cost:220,lv:2},"g:ervarubra":{k:"ervarubra",name:"Erva Rubra",h:8,y:[1,2],cost:220,lv:2},"g:ervaceleste":{k:"ervaceleste",name:"Erva Celeste",h:8,y:[1,2],cost:220,lv:2}};
  const PANTRY2=["trigo","arroz","milho","ervaverde","ervarubra","ervaceleste","farinha","oleo","tempero","sal","coco","cristal"];
  Object.assign(PN,{trigo:"Trigo",arroz:"Arroz",milho:"Milho",ervaverde:"Erva Vital",ervarubra:"Erva Rubra",ervaceleste:"Erva Celeste",farinha:"Farinha",oleo:"Óleo",tempero:"Tempero",sal:"Sal",coco:"Coco",cristal:"Cristal"});
  /* o que o Moinho faz (por leva; dá para pôr até 5 levas de uma vez) */
  const MILL=[{id:"farinha",out:["farinha",2],c:{trigo:3},h:.4,lv:1},{id:"oleo",out:["oleo",1],c:{milho:3},h:.6,lv:2},{id:"tempero",out:["tempero",3],c:{ervaverde:1,ervarubra:1,ervaceleste:1},h:.8,lv:2}];
  /* pratos com efeito na exploração (food-v8.js). mill = nível do Moinho */
  const DISHES=[{id:"d_pao",n:"Pão do Vale",fx:"folego",vida:40,c:{farinha:2,leite:1},h:.75,mill:1},{id:"d_risoto",n:"Risoto da Colheita",fx:"sorte",vida:30,c:{arroz:3,leite:1,f:1},h:1,mill:1},{id:"d_mochi",n:"Mochi Trio",happy:6,vida:20,c:{arroz:3,mel:1,f:2},h:1,mill:1},
    {id:"d_cha",n:"Chá Celeste",fx:"escudo",vida:15,c:{ervaceleste:2,mel:1},h:.75,mill:2},{id:"d_curry",n:"Curry Rubro",fx:"forca",vida:30,c:{arroz:2,ervarubra:2,oleo:1},h:1.25,mill:2},{id:"d_ensopado",n:"Ensopado Vital",cura:1,vida:100,c:{ervaverde:2,milho:1,sal:1},h:1.25,mill:2},
    {id:"d_tempura",n:"Tempurá do Vento",fx:"veloz",vida:25,c:{farinha:1,oleo:1,ervaceleste:1},h:1,mill:2},{id:"d_torta",n:"Torta Dourada",fx:"ouro",vida:30,c:{farinha:2,ovo:2,f:2},h:1.25,mill:2},
    {id:"d_moqueca",n:"Moqueca da Enseada",fx:"captura",vida:50,c:{coco:1,sal:1,oleo:1,arroz:2},h:1.5,mill:3},{id:"d_banquete",n:"Banquete Real",fx:"tudo",vida:100,c:{farinha:2,arroz:2,tempero:2,oleo:1,ovo:2},h:2.5,mill:3}];
  /* Prestígio: caro, pago em vaquinha pela mesa. c = dinheiro, m = materiais do celeiro */
  const PREST={
    equip:{n:"Equipamentos Plus",ic:"ic_enxada",lv:[{c:60000,m:{madeira:150,pedra:200},d:"A Enxada ara 3 × 3 de uma vez. Machado e Picareta causam o dobro de dano."}]},
    heraldica:{n:"Conhecimento Heráldica",ic:"brasao",lv:[{c:45000,m:{fibra:120,pinha:20},d:"Todas as plantas crescem 15% mais rápido."},{c:90000,m:{fibra:200,cristal:6},d:"Todas as plantas crescem 30% mais rápido."},{c:160000,m:{fibra:300,cristal:15},d:"Todas as plantas crescem 45% mais rápido."}]},
    moinho:{n:"Moinho de Vento",ic:"moinho",lv:[{c:80000,m:{madeira:250,pedra:200},d:"No Vale dos Ventos. Libera trigo, arroz e farinha, e os primeiros pratos com efeito."},{c:120000,m:{madeira:300,cristal:6},d:"Libera milho e as três ervas fortes, óleo, tempero e mais pratos."},{c:180000,m:{pedra:400,cristal:15},d:"Mói duas vezes mais rápido e libera a Moqueca e o Banquete Real."}]},
    matriz:{n:"Matrix de Apricorn",ic:"matriz",need:["apricorn",3],lv:[{c:120000,m:{madeira:200,pinha:40,cristal:10},d:"No Bosque Encantado: leva para lá as árvores já plantadas, abre mais 7 lugares, dá frutos em metade do tempo e colhe tudo de uma vez."}]},
    regador:{n:"Regador de Cristal",ic:"ic_regador",lv:[{c:50000,m:{pedra:120,cristal:4},d:"Rega 3 × 3 de uma vez e carrega 90 de água."}]},
    luvas:{n:"Luvas da Colheita",ic:"ic_mao",lv:[{c:55000,m:{fibra:200},d:"Colhe de uma vez tudo o que estiver pronto em 3 × 3."}]},
    cozinha:{n:"Cozinha Gourmet",ic:"h_stove",lv:[{c:70000,m:{madeira:120,pedra:150},d:"Mais 2 bocas no fogão, e tudo cozinha 25% mais rápido."}]},
    hospedes:{n:"Ala de Hóspedes",ic:"cama",lv:[{c:90000,m:{madeira:300,fibra:150},d:"Mais 4 camas para moradores."}]},
    guilda:{n:"Guilda dos Trabalhadores",ic:"vagonete",lv:[{c:100000,m:{madeira:200,pedra:200},d:"Cada posto de trabalho recebe mais 1 Pokémon."}]},
    labtipo:{n:"Câmara de Tipagem",ic:"h_prisma",need:["lab",3],lv:[{c:1e9,m:{pedra:500,madeira:500,cristal:12},d:"Laboratório no nível 4: troca para sempre um dos tipos de um Pokémon."}]},
    labchoca:{n:"Chocadora de Ovos",ic:"h_chocadora",need:["lab",1],lv:[{c:150000,m:{pedra:150,madeira:80,cristal:4},d:"No Laboratório: cada treinador choca até 3 ovos ao mesmo tempo, sem precisar andar."}]},
    correio:{n:"Correio Dourado",ic:"correio",lv:[{c:40000,m:{madeira:60},d:"A carta do dia vem com dois presentes."}]},
    termas:{n:"Fonte Termal",ic:"termas",lv:[{c:75000,m:{pedra:300,madeira:60},d:"No Bosque Encantado. Uma vez por dia, um banho recupera sua Vida e o time da exploração."}]},
    farol:{n:"Farol da Enseada",ic:"farol",lv:[{c:85000,m:{pedra:350,madeira:100},d:"Na Enseada. A pesca do chalé traz achados melhores, ainda mais à noite."}]},
    mina:{n:"Mina Profunda",ic:"caverna",lv:[{c:110000,m:{madeira:300,pedra:100},d:"Na Pedreira. Abre uma mina com veios de gemas todo dia."}]},
    estatua:{n:"Estátua Dourada",ic:"estouro",lv:[{c:250000,m:{pedra:500,cristal:30},d:"Na frente da casa. Uma vez por dia, a bênção dela dá sorte e ouro por 2 horas."}]},
    /* Creche: mesma vaquinha, preço de melhoria média, mostradas na aba da Creche */
    crcasa:{cr:1,n:"Casinha da Creche",ic:"creche",lv:[{c:10000,m:{madeira:80,pedra:40},d:"Um ovo a cada 2 horas, em vez de 3."}]},
    crlago:{cr:1,n:"Lago e jardim",ic:"lagoinha",lv:[{c:12000,m:{madeira:20,pedra:100,fibra:60},d:"Lago, flores e brinquedos. Brincar lá uma vez por dia dá Felicidade +3 para o seu time."}]},
    crninho:{cr:1,n:"Segundo ninho",ic:"ninhocr",lv:[{c:18000,m:{madeira:120,fibra:60},d:"Mais um casal ao mesmo tempo."}]},
    crchoca:{cr:1,n:"Chocadeira",ic:"chocadeira",lv:[{c:20000,m:{madeira:60,pedra:80},d:"Os ovos daqui chocam com metade dos passos."}]},
    crsorte:{cr:1,n:"Berçário Estrelado",ic:"ic_ovo",lv:[{c:45000,m:{pinha:30,cristal:6},d:"Os ovos daqui têm o dobro da chance de nascer shiny."}]}};
  const HERA=[1,.85,.7,.55];
  const RECIPES=[{id:"suco",out:["berry-juice",2],c:{f:3},h:.5},{id:"limonada",out:["lemonade",1],c:{f:2,mel:1},h:.5},{id:"malasada",out:["big-malasada",1],c:{leite:1,ovo:1,mel:1},h:1.5},{id:"cookie",out:["lava-cookie",2],c:{ovo:1,mel:1,f:1},h:1},
    {id:"gateau",out:["old-gateau",1],c:{ovo:2,leite:1,f:1},h:1.5},{id:"casquinha",out:["casteliacone",1],c:{leite:2,mel:1},h:1},{id:"galette",out:["lumiose-galette",1],c:{ovo:1,leite:1,f:2},h:1},{id:"sable",out:["shalour-sable",1],c:{ovo:1,mel:2},h:1},
    {id:"split",n:"Banana Split",ic:"ic_banana",happy:4,out:["banana-split",1],c:{banana:1,leite:1,mel:1},h:1},
    {id:"banquete",n:"Banquete da mesa",ic:"h_dining",meal:1,c:{leite:2,ovo:2,mel:2,f:4},h:2}];
  const fruits=st=>FR.map(n=>[fk(n),Number(st[fk(n)]||0)]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]);
  /* troca "qualquer fruta" pelas frutas que mais sobram; null se faltar algo */
  function cost(c,st){const o={};for(const k in c){if(k!=="f"){if(Number(st[k]||0)<c[k])return null;o[k]=-c[k];continue;}let n=c.f;const L=fruits(st);if(L.reduce((a,q)=>a+q[1],0)<n)return null;while(n>0){L.sort((a,b)=>b[1]-a[1]);L[0][1]--;o[L[0][0]]=(o[L[0][0]]||0)-1;n--;}}return o;}
  /* lotes: o que dá para construir (e repetir) em cada terreno. c = dinheiro de quem constrói, m = materiais do celeiro */
  const LOTES={estufa:{n:"Estufa",ic:"estufa",c:15000,m:{madeira:80,pedra:60},d:"Terra sempre úmida, para plantar o que quiser. Mais 20 plantas no limite do sítio."},
    toca:{n:"Casa dos Pokémon",ic:"toca1",c:20000,m:{madeira:140,fibra:80},d:"Mais 3 camas para moradores."},
    forja:{n:"Forja",ic:"forja",c:15000,m:{madeira:40,pedra:140},d:"Mais 1 bancada na Forja.",need:"forge"},
    silo:{n:"Silo",ic:"silo",c:10000,m:{madeira:60,pedra:60},d:"Mais 15 plantas no limite do sítio."},
    apiario:{n:"Apiário",ic:"colmeia",c:8000,m:{madeira:50,fibra:60},d:"4 de mel por dia para a Despensa.",give:{mel:4}},
    curral:{n:"Curral",ic:"cocho",c:8000,m:{madeira:90,fibra:40},d:"3 de leite e 3 ovos por dia para a Despensa.",give:{leite:3,ovo:3}},
    praca:{n:"Praça",ic:"fonte",c:6000,m:{pedra:120,madeira:20,fibra:30},d:"Uma moeda na fonte por dia: Felicidade +2 para o seu time."}};
  /* Academia: cada aula vale um sucesso de treino. kind: tm/tm-illegal seguem a regra da mesa (1 e 3), natural 5, rare 10;
     ability da espécie 10, de fora 30. No telão (só TM) a aula é de 1 h; no tatame, 4 h (3 h com a Academia grande) */
  const ACAD={need:{natural:5,rare:10,tm:1,"tm-illegal":3,abil:10,abilx:30},pay:{natural:200,rare:300,tm:200,"tm-illegal":200,abil:400,abilx:500},max:[0,1,2],
    step:(lv,tv)=>tv?1:lv>1?3:4,done:(q,now)=>Math.max(0,Math.min(q.req-q.got,Math.floor((now-q.start)/q.step))),end:q=>q.start+(q.req-q.got)*q.step,
    next:(q,now)=>{const d=Math.min(q.req-q.got-1,Math.max(0,Math.floor((now-q.start)/q.step)));return {from:q.start+d*q.step,at:q.start+(d+1)*q.step,n:q.got+d+1};}};
  const LOTE_N=6,TOCA_BEDS=[0,4,8],lotN=(s,o)=>Object.values(s?.lots||{}).filter(q=>q?.o===o).length;
  /* Laboratório: h = horas, pay = dinheiro de quem usa, mat = material do celeiro, need = nível.
     Rare Candy e fóssil custam mais do que o Pory paga por eles, para não virarem fábrica de dinheiro */
  const LAB={need:{choca:1,candy:1,fossil:2,revive:2,clone:3,edit:3,type:4},n:{choca:"Chocadora de Ovos",candy:"Doceira",fossil:"Escavação",revive:"Câmara de fósseis",clone:"Tubos de clonagem",edit:"Editor",type:"Câmara de Tipagem"},max:3,
    h:{candy:6,fossil:3,revive:8,clone:24,edit:6,type:24},pay:{candy:6000,fossil:5000,revive:2000,clone:25000,type:50000},edit:{nature:5000,pts:10000,abil:15000,shiny:30000},
    mat:{candy:{mel:3},fossil:{pedra:40},clone:{cristal:2,ovo:1},type:{cristal:3}},
    FOSSIL:[["helix-fossil","omanyte"],["dome-fossil","kabuto"],["old-amber","aerodactyl"],["root-fossil","lileep"],["claw-fossil","anorith"],["skull-fossil","cranidos"],["armor-fossil","shieldon"],["cover-fossil","tirtouga"],["plume-fossil","archen"],["jaw-fossil","tyrunt"],["sail-fossil","amaura"],
      ["fossilized-bird fossilized-drake","dracozolt"],["fossilized-bird fossilized-dino","arctozolt"],["fossilized-fish fossilized-drake","dracovish"],["fossilized-fish fossilized-dino","arctovish"],["muzzle-fossil","pistolodactyl",1]].map(([i,p,gm])=>({i:i.split(" "),p,n:p[0].toUpperCase()+p.slice(1),...(gm?{gm:true}:{})})),
    /* ovo na Chocadora: 1 hora a cada 10 passos que faltam. Tirar antes devolve o ovo com o que já andou */
    EGGS:3,eggH(e){return Math.max(1,Math.ceil((Number(e.need||40)-Number(e.steps||0))/10));},
    eggBack(q,t){const e={...q.egg},k=Math.max(0,Math.min(1,(t-q.start)/(q.end-q.start)));e.steps=Math.min(e.need-1,Math.floor(e.steps+(e.need-e.steps)*k));return e;},
    dig(r){const L=[...new Set(LAB.FOSSIL.flatMap(q=>q.i))];return L[Math.floor(r()*L.length)];},
    /* tipos trocados: a = principal, b = secundário. Nunca repete o mesmo tipo dos dois lados */
    mark(T,L,slot,t){const o={...(L||{})};o[slot===1?"a":"b"]=t;if(o.a&&o.a===o.b)delete o[slot===1?"b":"a"];return o;},
    types([x,y],L){const a=L?.a||x||"",b=L?.b||y||"";if(a!==b)return [a,b];const o=L?.a?x:y;return [a,o&&o!==a?o:""];},
    /* cópia para o PC: o item segurado, os treinos e o que é só do original ficam de fora */
    clone(p,id){const c=JSON.parse(JSON.stringify(p));for(const k of ["evolutionHistory","_life","abilTrain","vessel"])delete c[k];return Object.assign(c,{id,heldItem:"",itemMemory:[],trainingMoves:[],favorite:false,storageGroup:"box",conditions:[],currentHp:Math.max(1,Number(c.maxHp||1)),clone:{of:p.id,name:String(p.name||"")}});}};
  root.hhChaletWork={LAB,ACAD,LOTES,LOTE_N,TOCA_BEDS,lotN,POSTS,SERV,FR,fk,abilOf,spOf,has,happy,perks,canDo,native,base,cap,overseer,cycle,shift,startWork,next,due,settle,yieldOf,PANTRY,PANTRY2,PN,RECIPES,GRAINS,MILL,DISHES,PREST,HERA,fruits,cost,seed};
  if(typeof module!=="undefined")module.exports=root.hhChaletWork;
})(typeof window!=="undefined"?window:globalThis);
