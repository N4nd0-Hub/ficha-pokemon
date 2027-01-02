/* Mundo — Kyklos, a última região: dez ilhas em espiral, do porto de Hydralis até a cidade de Khrysalis.
   Cada ilha tem a cidade com o ginásio no marco dela e duas áreas. Tudo sai do gerador de rotas (world-rotas-v8.js);
   as peças próprias estão na folha atlas-k. As passagens são declaradas em `lados` e a chegada é calculada. */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function";
  if(node){require("./world-atlas-k.js");if(!root.hhWorldCasa)require("./world-maps-helikon.js");if(!root.hhWorldDefs?.["neo-porto"])require("./world-maps-rotas.js");}
  const {Rota,ESTILOS}=root.hhWorldRota||require("./world-rotas-v8.js"),A=root.hhWorldAtlas,DEF=root.hhWorldDefs,inn=root.hhWorldInn;
  const LIDER=["O ginásio está aberto, mas o Líder saiu.","O desafio é marcado com o Mestre."],FECHADA=["A porta está trancada. Dá para ouvir gente conversando lá dentro.","Ninguém atende.","Um bilhete na porta: “Volto logo.”","Cheiro de comida no fogo. A porta está fechada.","Alguém espia pela cortina e fecha de novo."];
  const pil=k=>[`kpil${k}1`,`kpil${k}0`,`kpil${k}2`],ped=k=>[`kped${k}1`,`kped${k}0`];
  /* ============================================================ jeito de cada ilha */
  Object.assign(ESTILOS,{
    hydralis:{biome:"hydralis",base:"grass",via:"dirt",mato:"tb",mood:"mist",selo:3,parede:0,margem:"dirt",
      gig:[[["kpilh1","kpilh0","kpilh2","ksec0"],2.6,11,8,.5]],arv:[[["kahy0","kahy1","kahy0","ksec0","sec0"],2.4,13,3,.72]],ped:[[ped("h"),1.6,8,6,.4]],arb:[[["kmhy0","kmbr0","kmhy1","kmbr1","kmbr0"],1,6,2,.74]],chao:[[["kuhy0","kubr","kuhy0"],.09],[["kflz2"],.03]],dentro:[[["kmbr1","kmhy1","kpedh0"],3,5,.34]],luz:[1.02,.24,.12,.30],sombra:[.20,.28,.24],moldura:"mata"},
    erebos:{biome:"erebos",base:"grass",via:"pave",mato:"te",mood:"mist",selo:3,parede:0,margem:"dirt",
      gig:[[["kver","kpile1","kver"],3.2,11,10,.55]],arv:[[["kaer0","kpin0","kpin1","kaer1","kpin0","ksec1"],2.4,13,3,.78]],ped:[[ped("e"),1.6,8,6,.4]],arb:[[["kmer0","kmbr0","kmer1","kmer0"],1,6,2,.72]],chao:[[["kuer0","kubr"],.07],[["kflz1"],.06]],dentro:[[["kmer1","kpede0","ksec1"],3,6,.28]],luz:[1.14,.34,.12,.30],sombra:[.24,.16,.34],moldura:"mata"},
    asphodel:{biome:"asphodel",base:"grass",via:"pave",mato:"ts",mood:"mist",selo:2.6,parede:0,margem:"sand",
      gig:[[["kvas","kpild1","kvas"],3,11,11,.5]],arv:[[["kpin2","kpin3","kaas0","kpin2","kaas1","ksec2"],2.2,13,3,.70]],ped:[[ped("d"),1.6,8,6,.42]],arb:[[["kmas0","kmas1","kmas0"],1,6,2,.62]],chao:[[["kflz0"],.15],[["kuas0"],.07]],dentro:[[["lapide0","lapide1","lapide2","lapide3","kmas1"],2.6,3,.40]],luz:[.94,.46,.07,.16],sombra:[.34,.44,.54],moldura:"neve"},
    oneiros:{biome:"oneiros",base:"grass",via:"slab",mato:"to",mood:"spore",selo:2.6,parede:2,penhasco:1,margem:"sand",
      gig:[[["kGema5","kpilo1","kGema4","kpilo0"],1.8,11,6,.7]],arv:[[["kaon0","kGema3","kaon1","cer1","kGema2"],2.2,13,4,.68]],ped:[[[...ped("o"),"kGema1"],1,8,5,.46]],arb:[[["kmon0","kmon1","moia","cryr1","cryv1"],1,7,3,.56]],chao:[[["flz4","flz2"],.06],[["kuon0"],.05]],dentro:[[["cryr0","cryv0","kpedo0","kmon1"],3,4,.34]],luz:[.78,.44,.055,.14],sombra:[.44,.32,.60],moldura:"flor"},
    drakonthea:{biome:"drakonthea",base:"grass",via:"pave",mato:"ts",mood:"wind",selo:2.2,parede:3,penhasco:1,margem:"dirt",manchas:[["snow",8,.58]],
      gig:[[["pilf1","pilf0","pilf2","kPico4"],1.8,11,7,.72]],arv:[[["pin3","pin4","pin3","pin2"],2.2,13,3,.62]],ped:[[["pedf1","pedf0"],.6,7,4,.44]],arb:[[["moif","moif","sec1"],1,7,4,.4]],chao:[[["tuf1"],.05],[["flz1"],.03]],dentro:[[["pedf0","moif"],3.4,6,.28]],luz:[.84,.34,.08,.18],sombra:[.28,.36,.54],moldura:"neve"},
    charis:{biome:"charis",base:"grass",via:"dirt",mato:"tv",mood:"spore",selo:3,parede:0,margem:"sand",manchas:[["meadow",9,.56]],
      gig:[[["ancc","kvvd","ancc"],2.8,11,10,.62]],arv:[[["kavd0","cer0","kavd1","cer1","kaon1"],2.4,13,3,.72]],ped:[[ped("p"),1.6,8,8,.34]],arb:[[["kmvd0","moia","moi5","kmvd1","moia"],1,6,2,.78]],chao:[[P5("flz"),.13],[["kuvd0","tuf2"],.07]],dentro:[[["moia","kmvd1","mush1","mush0"],3,5,.34]],luz:[.84,.34,.08,.26],sombra:[.28,.42,.44],moldura:"mata"},
    chalybe:{biome:"chalybe",base:"grass",via:"slab",mato:"tg",mood:"wind",selo:2.6,parede:2,penhasco:1,margem:"dirt",manchas:[["meadow",9,.58]],
      gig:[[pil("c"),1.8,11,7,.62]],arv:[[["kacy0","kpin4","kacy1","pin2","kpin4"],2.2,13,3,.66]],ped:[[ped("c"),.8,7,5,.42]],arb:[[["kmcy0","kmcy1","kmcy0"],1,6,3,.56]],chao:[[["kucy0","tuf0"],.07],[["flz1","flz0"],.05]],dentro:[[["kVeio1","kVeio3","kpedc0"],3.4,7,.3]],luz:[.86,.36,.075,.20],sombra:[.28,.38,.46],moldura:"serra"},
    agon:{biome:"agon",base:"sand",via:"dirt",mato:"td",mood:"sandy",selo:2.4,parede:3,penhasco:1,margem:"sand",manchas:[["grass",9,.58]],
      gig:[[pil("g"),1.8,11,7,.72]],arv:[[["kaag0","kaag1","bao1","kaag0"],2.2,13,4,.52]],ped:[[ped("g"),.6,8,4,.46]],arb:[[["kmag0","kmag1","moil"],1,7,4,.46]],chao:[[["kuag0","tuf3"],.06]],dentro:[[["kpedg0","kmag1"],3.4,7,.26]],luz:[.90,.42,.08,.18],sombra:[.48,.34,.38],moldura:"pedra"},
    pinaculo:{biome:"pinaculo",base:"grass",via:"slab",mato:"tg",mood:"wind",selo:2.4,parede:3,penhasco:1,margem:"sand",
      gig:[[["kpilp1","kpilp0","kpilp2","kvvd"],1.9,11,7,.66]],arv:[[["kavd0","oliveira0","kavd1","cer0","oliveira1"],2.2,13,3,.66]],ped:[[ped("p"),.7,7,4,.44]],arb:[[["kmvd0","moi5","kmvd1","kmvd0"],1,6,3,.62]],chao:[[["flz0","flz4","flz1"],.10],[["kuvd0"],.06]],dentro:[[["pilarA","kmvd1","kpedp0"],3.4,7,.26]],luz:[.84,.40,.07,.18],sombra:[.34,.42,.52],moldura:"flor"},
    khrysalis:{biome:"khrysalis",base:"grass",via:"pave",mato:"tf",mood:"",selo:3,parede:0,margem:"dirt",
      gig:[[["cer0","ancc"],2.6,11,10,.4]],arv:[[["cer0","cer1","kavd0","cer0","kavd1"],2.2,12,3,.72]],ped:[[["kpedp0","kpedp1"],1.6,8,8,.3]],arb:[[["moia","kmvd0","moia","kmvd1"],.9,6,2,.76]],chao:[[["flz4","flz0"],.13],[["kuvd0"],.05]],dentro:[[["moia","kmvd1"],3,6,.28]],luz:[1.0,.44,.08,.18],sombra:[.28,.34,.48],moldura:"flor"}
  });
  function P5(p){return [0,1,2,3,4].map(i=>p+i);}
  /* ============================================================ passagens: o lado, a posição, o nó de onde sai o caminho e o destino */
  const SP={},porta=(m,nm,to)=>{const S=SP[m]();for(const [n,x,y,t] of S.casas||[])if(n===nm&&Array.isArray(t)&&t[0]===to){const d=A[n][8]||{};return [m,x+d.door,y-Math.max(0,(d.perf||[])[d.door]||0)+1];}throw new Error(`${m}: sem porta ${nm}`);};
  const chega=(id,de)=>{const S=SP[id](),L=S.lados.find(q=>q[3]===de);if(!L)throw new Error(`${id} não volta para ${de}`);const [l,p]=L;return l==="n"?[p-1,2,"down"]:l==="s"?[p-1,S.h-3,"up"]:l==="o"?[2,p-1,"right"]:[S.w-3,p-1,"left"];};
  const borda=(l,p,w,h)=>l==="n"?[p,0]:l==="s"?[p,h-1]:l==="o"?[0,p]:[w-1,p];
  function ilha(id,f){SP[id]=f;DEF[id]=()=>{const S=f(),{w,h}=S,[l0,p0,,d0]=S.lados[0]||[],c=d0&&chega(id,d0);
    return Rota(id,{...S,spawn:S.spawn||[c[0]+(l0==="n"||l0==="s"?1:0),c[1]+(l0==="n"||l0==="s"?0:1)],vias:[...S.lados.map(([l,p,no,,ex={}])=>[borda(l,p,w,h),no,{w:3,...ex}]),...S.vias]},(b,N)=>{
      for(const [l,p,,to,ex={}] of S.lados){const v=l==="n"||l==="s",[x,y]=borda(l,p,w,h);let q;if(to==="neo-porto")q=[NEO[0],NEO[1],"left"];else q=chega(to,id);const op={...(ex.need?{need:ex.need}:{}),...(to==="neo-porto"?{same:1}:{}),...(v?{}:{slide:"y"})};b.warp(v?x-1:x,v?y:y-1,v?3:1,v?1:3,to,q[0],q[1],q[2],op);}
      S.faz?.(b,N);});};}
  const NEO=[105,90];
  /* cidade: o marco no alto da praça, ruas com casas dos dois lados. Cada rua: [y, x0, x1, [[casa, x, destino]]] */
  function cidade(id,p,o){
    const {marco,cx=56,my=46,gin,ruas}=o,d=A[marco][8]||{};
    ilha(id,()=>{const casas=[[marco,cx-d.door,my,[gin,o.ginX??15,o.ginY??24,"up"],11]],q=my+10;let k=0;
      for(const [y,,,L] of ruas)for(const [n,x,to] of L)casas.push([n==="c"?"kcen"+p:n==="l"?"kloj"+p:typeof n==="number"?`kc${p}${n}`:n,x,y-3,to?[to,n==="c"?6:5,8,"up"]:FECHADA[k++%FECHADA.length]]);
      const nos={P:[cx,q+1,o.pr?.[0]||17,o.pr?.[1]||7],...o.nos};
      return {w:112,h:112,items:8,matos:0,...o.mapa,nos,lados:o.lados,casas,vias:[...ruas.map(([y,x0,x1])=>[[x0,y],[x1,y],{w:2.6,c:[[(x0*2+x1)/3,y+.6],[(x0+x1*2)/3,y-.4]]}]),[[cx,q],[cx,ruas[ruas.length-1][0]],{w:4}],...(o.vias||[])],luz:[[cx,q,22,.22],...(o.luz||[])],faz:(b,N)=>{o.faz?.(b,N);}};});
    const pre=o.pre;root.hhWorldCentroDe(pre+"-centro",id,[id,0,0]);root.hhWorldLojaDe(pre+"-loja",id,o.loja,[id,0,0]);
    for(const [suf,nm] of [["-centro","kcen"+p],["-loja","kloj"+p]]){const f=DEF[pre+suf];DEF[pre+suf]=()=>volta(f(),porta(id,nm,pre+suf));}
    (o.casas||[]).forEach(([suf,nm,v,who,fala,nome])=>{root.hhWorldCasa(pre+suf,id,[id,0,0],v,who,fala,nome?{nome}:{});const f=DEF[pre+suf];DEF[pre+suf]=()=>volta(f(),porta(id,nm,pre+suf));});
  }
  const volta=(m,[id,x,y])=>{for(const w of m.warps.values())if(w.to===id){w.x=x;w.y=y;}return m;};
  /* ginásio: salão 32 × 26 com o tema da ilha */
  function ginasio(id,region,marco,nome,{biome,floor="slab",tapete="carpet",faz}){DEF[id]=()=>{const r=porta(region,marco,id),b=inn(id,nome,32,26,{sx:15,dw:2,ret:r,floor,region:region==="pin-topo"?"pinaculo":region,biome});b.fill(14,5,4,20,tapete,1).fill(8,6,16,9,tapete,1);faz(b);b.npc("guarda",12,22,LIDER,{face:"right"});return volta(b.done(),r);};}
  const S=(...a)=>a;

  /* ============================================================ 1 · Hydralis (Poison) */
  ilha("hyd-cais",()=>({name:"Cais da Hidra",region:"hydralis",area:"cais",estilo:"hydralis",mood:"",w:112,h:104,seed:1101,items:12,
    nos:{pier:[56,80,9,5],vila:[56,62,16,7],o:[24,62,11,8],farol:[92,58,10,8],N:[56,30,12,7],ne:[88,24,10,7],no:[22,26,10,7]},
    lados:[S("s",56,"pier","neo-porto"),S("n",56,"N","hydralis")],casas:[["kchy0",38,56],["kchy2",66,56],["kchy3",50,52]],
    vias:[["pier","vila",{w:3}],["vila","N",{w:3,c:[[62,46]]}],["vila","o",{c:[[38,65]]}],["vila","farol",{c:[[76,66]]}],["o","no",{c:[[14,44]]}],["farol","ne",{c:[[100,42]]}],["no","N",{c:[[40,22]]}],["N","ne",{c:[[72,32]]}]],
    mar:(x,y)=>y>84+Math.sin(x/9)*2.2,lagos:[[40,42,5,3],[74,44,5,3]],
    faz(b){b.obj("kNavio",62,97).obj("kFarol",92,52).obj("barco1",34,94,{}).obj("barco0",22,98,{});b.chefe(88,22).acha("nest",18,24).acha("chest",104,64).acha("spring",16,68).acha("chest",28,20);b.luzes("lampiao",[[50,78],[62,78],[44,62],[68,62],[52,34]]);for(const [n,x,y] of [["caixa",46,80],["barril",48,82],["caixa",66,80],["barril",36,66]])b.bota(n,x,y);
      b.placa(60,38,"Norte: Hydralis. Leve um lenço para o nariz.");b.gente("pescador",46,74,["O peixe daqui já vem temperado. Não recomendo."]).gente("guarda",62,74,["Bem-vindo a Kyklos. Dez ilhas, uma dentro da outra.","A volta toda leva uma vida. Ou um barco bom."]).gente("menino",52,64,["Eu contei as ilhas. Deu nove. Aí a de aço passou andando."],{walk:2});}}));
  cidade("hydralis","hy",{pre:"hyd",marco:"kHydralis",gin:"hyd-ginasio",loja:"Loja do Brejo",
    mapa:{name:"Hydralis",region:"hydralis",estilo:"hydralis",seed:1111,lagos:[[18,42,8,5],[94,40,8,5],[92,98,8,4],[18,98,7,4]],title:"Hydralis"},
    ruas:[[68,20,92,[[0,24],["c",32,"hyd-centro"],[1,42],[2,64],["l",72,"hyd-loja"],[3,81]]],[84,16,94,[[3,20],[2,28],[1,37,"hyd-casa-a"],[0,62],[1,71],[2,80]]]],
    nos:{s:[56,98,12,6],o:[16,64,8,7],l:[96,64,8,7]},vias:[["s",[56,84],{w:3}]],
    lados:[S("s",56,"s","hyd-cais"),S("o",64,"o","hyd-pantano")],
    casas:[["-casa-a","kchy1",1,"senhora",["Três gerações morando em cima do brejo. A gente acostuma com o cheiro.","Mentira. Ninguém acostuma."]]],
    faz(b){b.luzes("lampiao",[[44,58],[68,58],[46,70],[66,70],[46,86],[66,86],[30,70],[84,70]]);for(const [n,x,y] of [["fonte",54,60],["barril",40,70],["caixa",70,71],["barril",26,86],["anfora",78,86],["banca0",48,74]])b.bota(n,x,y);b.placa(20,60,"Oeste: Pântano Ácido");b.placa(60,94,"Sul: Cais da Hidra");
      b.gente("cientista",60,64,["Os tanques do templo filtram o ácido da ilha inteira.","Se um dia pararem… bom, leve bota."]).gente("moca",38,74,["Meu guarda-chuva derreteu. Era o terceiro."],{walk:3}).gente("anciao",74,76,["A Hidra perdeu uma cabeça aqui. Dizem que nasceram duas ilhas."]).gente("menino",50,90,["Quem pisa na poça verde perde o sapato!"],{walk:3});}});
  ilha("hyd-pantano",()=>({name:"Pântano Ácido",region:"hydralis",area:"pantano",estilo:"hydralis",w:116,h:108,seed:1121,items:14,
    nos:{L:[104,54,7,6],c1:[80,50,12,8],c2:[50,58,13,9],sl:[86,86,11,8],s:[46,90,12,7],o:[20,74,11,9],no:[22,34,12,9],N:[22,14,8,5],n2:[58,24,13,8],ne:[92,22,10,7]},
    lados:[S("l",54,"L","hydralis"),S("n",22,"N","ere-mata")],
    vias:[["L","c1"],["c1","c2",{c:[[66,46]]}],["c1","ne",{c:[[92,36]]}],["ne","n2",{c:[[76,16]]}],["n2","no",{c:[[40,30]]}],["no","N",{w:3}],["c2","no",{c:[[36,46]]}],["c2","o",{c:[[34,70]]}],["o","s",{c:[[30,88]]}],["s","sl",{c:[[66,94]]}],["sl","L",{c:[[100,72]]}]],
    lagos:[[66,66,9,5],[38,72,6,4],[74,34,7,4],[40,20,7,4],[100,88,6,4],[64,80,7,4],[12,52,6,4]],rios:[{p:[[34,8],[38,26],[52,40],[64,56],[70,72],[62,88],[70,104]],w:3.4}],
    faz(b){b.chefe(58,22).acha("nest",92,20).acha("chest",14,80).acha("spring",48,92).acha("chest",90,90).acha("chest",62,28);b.luzes("lampP",[[84,46],[54,54],[26,38],[22,70],[50,86],[84,82]]);b.placa(26,18,"Norte: Mata Rubra. Daqui em diante, cuidado com a sombra.");
      b.gente("encapuzado",46,54,["O ácido abre caminho sozinho. Todo ano o mapa muda."]).gente("arqueologa",86,54,["Achei uma coluna inteira no fundo. O fundo não gostou."],{walk:2});}}));
  ginasio("hyd-ginasio","hydralis","kHydralis","Ginásio Venenoso",{biome:"fornalha",tapete:"cave",faz(b){b.fill(1,4,4,16,"water").fill(27,4,4,16,"water");for(const [x,y] of [[6,7],[24,7],[6,14],[24,14]])b.obj("tanque"+(x>10?1:0),x,y);b.lamps("braseiro",[[11,4],[20,4],[9,18],[22,18]]);}});

  /* ============================================================ 2 · Erebos (Dark) */
  ilha("ere-mata",()=>({name:"Mata Rubra",region:"erebos",area:"mata",estilo:"erebos",w:112,h:112,seed:1201,items:14,
    nos:{S:[56,100,8,6],s1:[56,82,13,8],o:[22,78,11,8],l:[92,78,11,8],c:[56,54,14,9],no:[22,40,11,9],ne:[92,42,11,9],N:[56,18,12,7]},
    lados:[S("s",56,"S","hyd-pantano"),S("n",56,"N","erebos")],
    vias:[["S","s1",{w:3}],["s1","o",{c:[[40,86]]}],["s1","l",{c:[[72,88]]}],["s1","c",{w:3,c:[[62,68]]}],["o","no",{c:[[12,58]]}],["l","ne",{c:[[102,60]]}],["no","c",{c:[[38,44]]}],["ne","c",{c:[[76,46]]}],["c","N",{w:3,c:[[50,36]]}],["no","N",{c:[[34,20]]}],["ne","N",{c:[[80,22]]}]],
    rios:[{p:[[0,64],[20,60],[34,64],[46,70],[70,70],[84,62],[112,58]],w:3}],
    faz(b){b.chefe(56,50).acha("nest",18,38).acha("chest",98,80).acha("spring",16,82).acha("chest",98,38);b.luzes("braseiro",[[48,80],[64,80],[46,52],[66,52],[50,20],[62,20]]);b.bota("kFsangue",90,74);b.bota("ksec1",30,74);b.placa(61,26,"Norte: Erebos. Os sinos tocam sozinhos.");
      b.gente("medium",60,86,["As folhas não caem. Elas pulam."]).gente("encapuzado",50,44,["A luz aqui vem de baixo. Não pergunte."],{walk:2});}}));
  cidade("erebos","er",{pre:"ere",marco:"kErebos",gin:"ere-ginasio",loja:"Loja da Penumbra",my:52,
    mapa:{name:"Erebos",region:"erebos",estilo:"erebos",seed:1211,h:116,title:"Erebos",lagos:[[16,50,7,4],[98,52,7,4]]},
    ruas:[[75,18,94,[[3,22],["c",31,"ere-centro"],[1,42],[0,65],["l",73,"ere-loja"],[3,82]]],[91,16,96,[[1,20],[0,28,"ere-casa-a"],[3,37],[2,63],[1,72],[3,81]]]],
    nos:{s:[56,104,12,6],l:[97,74,8,7]},vias:[["s",[56,91],{w:3}]],
    lados:[S("s",56,"s","ere-mata"),S("l",74,"l","ere-veias")],
    casas:[["-casa-a","kcer0",0,"viuva",["Meu marido virou morcego. Não, sério. Ele vem jantar às oito."]]],
    faz(b){b.luzes("braseiro",[[44,65],[68,65],[46,77],[66,77],[46,93],[66,93],[28,78],[86,78]]);b.bota("kFsangue",55,68);for(const [n,x,y] of [["anjo",40,66],["anjo",71,66],["lapide1",26,96],["lapide2",29,97],["barril",78,78]])b.bota(n,x,y);b.placa(92,70,"Leste: Veias da Noite");b.placa(60,100,"Sul: Mata Rubra");
      b.gente("guarda",62,71,["A catedral não tem porta dos fundos. Quem entra, sai pela frente. Ou não."]).gente("senhora",38,81,["Estendo a roupa à noite. Nunca seca, mas fica elegante."],{walk:2}).gente("crianca",76,82,["Meu amigo mora no poço. Ele manda oi."],{walk:3}).gente("anciao",50,98,["Já tivemos sol. Foi numa quinta."]);}});
  ilha("ere-veias",()=>({name:"Veias da Noite",region:"erebos",area:"veias",estilo:"erebos",w:112,h:112,seed:1221,items:14,ajuste:{gig:[[["kpile1","kpile2","kver","kpile0"],2.4,11,7,.6]],arv:[[["ksec1","ksec0","kpin0","kaer1","ksec1"],2.2,13,3,.7]]},
    nos:{O:[12,58,8,6],c1:[34,56,12,8],s:[38,88,13,8],sl:[78,90,13,8],c2:[70,58,14,10],no:[28,24,12,8],N:[60,18,10,7],ne:[92,30,11,9],l:[98,66,9,8]},
    lados:[S("o",58,"O","erebos"),S("n",60,"N","asp-campos")],
    vias:[["O","c1",{w:3}],["c1","no",{c:[[24,40]]}],["c1","s",{c:[[30,72]]}],["s","sl",{c:[[58,94]]}],["sl","l",{c:[[94,82]]}],["l","ne",{c:[[104,48]]}],["c1","c2",{w:3,c:[[52,50]]}],["c2","l"],["c2","N",{w:3,c:[[70,36]]}],["no","N",{c:[[44,16]]}],["ne","N",{c:[[78,20]]}]],
    rios:[{p:[[46,0],[44,22],[52,38],[50,58],[56,74],[60,112]],w:3.6},{p:[[112,46],[92,48],[82,44],[62,42],[50,46]],w:2.8},{p:[[0,76],[20,74],[34,74],[54,74]],w:2.8}],
    faz(b){b.chefe(72,56).acha("nest",94,28).acha("chest",24,22).acha("spring",34,90).acha("chest",82,94).acha("chest",104,68);b.luzes("braseiro",[[30,52],[40,52],[64,52],[78,52],[56,22],[66,22]]);b.placa(66,26,"Norte: Campos de Asphodel");b.gente("arqueologa",40,60,["Não é sangue. É ferro na água. Foi o que me disseram para eu parar de correr."]).gente("viuva",64,62,["Dá para ouvir o coração da ilha, se você prender a respiração."]);}}));
  ginasio("ere-ginasio","erebos","kErebos","Ginásio Sombrio",{biome:"castelo",faz(b){for(const y of [8,13,18])for(const x of [6,10,20,24])b.obj("seb_coluna" in A&&0?"seb_coluna":"pilarQ",x,y);b.lamps("braseiro",[[12,4],[19,4],[3,8],[28,8],[3,16],[28,16]]);b.obj("trono",14,7);for(const [x,y] of [[4,21],[26,21]])b.obj("anjo",x,y);}});

  /* ============================================================ 3 · Asphodel (Ghost) */
  ilha("asp-campos",()=>({name:"Campos de Asphodel",region:"asphodel",area:"campos",estilo:"asphodel",w:116,h:108,seed:1301,items:14,
    nos:{S:[30,96,8,6],s1:[32,76,14,9],o:[16,46,9,9],c:[58,54,18,11],n:[42,20,14,8],ne:[86,22,13,8],L:[106,54,7,6],sl:[82,84,15,9]},
    lados:[S("s",30,"S","ere-veias"),S("l",54,"L","asphodel")],
    vias:[["S","s1",{w:3}],["s1","o",{c:[[18,62]]}],["s1","c",{w:3,c:[[44,62]]}],["o","n",{c:[[22,28]]}],["n","ne",{c:[[64,16]]}],["ne","L",{c:[[102,36]]}],["c","L",{w:3,c:[[82,50]]}],["c","n",{c:[[48,36]]}],["s1","sl",{c:[[56,86]]}],["sl","L",{c:[[102,70]]}]],
    lagos:[[70,68,8,4],[24,58,5,3],[72,36,8,4],[100,90,6,4]],
    faz(b){b.chefe(58,50).acha("nest",42,18).acha("chest",90,88).acha("spring",12,44).acha("chest",90,20);b.bota("kMaus0",36,70);b.bota("kMaus2",78,80);b.bota("anjo",50,58);b.bota("anjo",66,58);b.bota("kRotunda",84,18);b.luzes("flampiao",[[26,92],[46,64],[72,48],[92,52],[48,24]]);b.placa(98,50,"Leste: Asphodel, a cidade quieta");
      b.gente("coveiro",38,80,["Aqui ninguém cava. As flores aparecem e a gente respeita."]).gente("crianca",62,60,["As flores brancas sabem seu nome. Se chamarem, não responda."],{walk:3});}}));
  cidade("asphodel","as",{pre:"asp",marco:"kAsphodel",gin:"asp-ginasio",loja:"Loja das Lembranças",
    mapa:{name:"Asphodel",region:"asphodel",estilo:"asphodel",seed:1311,title:"Asphodel",lagos:[[20,44,8,4],[92,44,8,4]]},
    ruas:[[68,18,94,[[1,22],["c",30,"asp-centro"],[3,41],[0,63],["l",72,"asp-loja"],[1,82]]],[84,18,94,[[0,22],[3,31],[1,39,"asp-casa-a"],[2,62],[3,71],[0,80]]]],
    nos:{s:[56,98,14,7],o:[14,67,8,6],l:[98,67,8,6]},vias:[["s",[56,84],{w:3}]],
    lados:[S("o",67,"o","asp-campos"),S("l",67,"l","asp-mausoleus")],
    casas:[["-casa-a","kcas1",1,"viuva",["Ponho dois pratos na mesa. Um é sempre devolvido limpo."]]],
    faz(b){b.luzes("flampiao",[[44,58],[68,58],[46,70],[66,70],[46,86],[66,86],[26,70],[86,70]]);b.bota("ffonte",54,61);b.bota("kMaus1",42,100);b.bota("kMaus1",66,100);for(const [n,x,y] of [["anjo",40,60],["anjo",71,60],["lapide0",36,102],["lapide3",62,102]])b.bota(n,x,y);b.placa(18,63,"Oeste: Campos de Asphodel");b.placa(92,63,"Leste: Mausoléus do Norte");
      b.gente("medium",62,64,["Metade da cidade está viva. A outra metade paga imposto em dia."]).gente("anciao",36,73,["Eu morri? Que pergunta. Hoje é terça."],{walk:2}).gente("moca",76,73,["Meu vizinho atravessa a parede para pedir açúcar."],{walk:2}).gente("coveiro",56,92,["O templo fica frio à noite. De dia também."]);}});
  ilha("asp-mausoleus",()=>({name:"Mausoléus do Norte",region:"asphodel",area:"mausoleus",estilo:"asphodel",w:116,h:106,seed:1321,items:14,
    nos:{O:[12,56,8,6],c1:[32,54,13,9,"r"],n1:[32,22,13,8,"r"],c2:[66,54,15,10,"r"],n2:[68,20,14,8,"r"],s1:[36,86,14,8,"r"],s2:[78,88,13,8],L:[104,62,8,7],ne:[100,26,9,8]},
    lados:[S("o",56,"O","asphodel"),S("l",62,"L","one-dunas")],
    vias:[["O","c1",{w:3}],["c1","c2",{w:3}],["c2","L",{w:3,c:[[88,58]]}],["c1","n1"],["n1","n2"],["n2","c2"],["c1","s1"],["s1","s2",{c:[[58,90]]}],["s2","L",{c:[[98,78]]}],["n2","ne",{c:[[84,20]]}],["ne","L",{c:[[108,44]]}]],
    lagos:[[50,38,6,3],[90,40,6,3],[58,72,7,3]],
    casas:[["kMaus1",26,51,"Trancado. Alguém bateu de dentro. Duas vezes."],["kMaus1",35,51,"O nome na porta é o seu. Não, era só parecido."],["kMaus0",62,50,"Trancado por fora. Com três cadeados."],["kMaus0",70,50,"Flores frescas na porta. Hoje."],["kMaus2",28,20,"Vazio. A placa diz “reservado”."],["kMaus1",34,20,"Trancado."],["kMaus1",62,18,"Trancado. Tem música lá dentro."],["kMaus2",72,18,"Trancado."],["kMaus1",30,84,"Trancado."],["kMaus0",38,84,"Trancado."]],
    faz(b){b.chefe(68,58).acha("nest",102,22).acha("chest",40,92).acha("spring",80,92).acha("chest",78,24);b.bota("kRotunda",80,84);for(const [x,y] of [[24,58],[42,58],[56,60],[78,60]])b.bota("anjo",x,y);b.luzes("flampiao",[[22,62],[44,62],[54,64],[80,64],[24,28],[44,28],[58,26],[80,26]]);b.placa(98,58,"Leste: Oneiros. Não durma no caminho.");
      b.gente("coveiro",34,60,["Cada um desses custou uma fortuna. Os donos nem aproveitaram."]).gente("arqueologa",72,64,["O terceiro da direita muda de lugar. Anotei em caneta, e a caneta também mudou."]);}}));
  ginasio("asp-ginasio","asphodel","kAsphodel","Ginásio Fantasma",{biome:"castelo",faz(b){for(const y of [8,13,18])for(const x of [7,23])b.obj("fpilar",x,y);b.lamps("candelabro",[[12,4],[19,4],[9,18],[22,18]]);for(const [x,y] of [[3,8],[5,8],[3,12],[5,12],[26,8],[28,8],[26,12],[28,12]])b.obj("lapide"+(x+y)%4,x,y);b.obj("anjo",3,20).obj("anjo",26,20);}});

  /* ============================================================ 4 · Oneiros (Psychic) */
  ilha("one-dunas",()=>({name:"Dunas do Sonho",region:"oneiros",area:"dunas",estilo:"oneiros",ajuste:{base:"sand",luz:[.66,.42,.045,.14]},w:116,h:108,seed:1401,items:14,terraco:[36,72],
    nos:{O:[10,56,7,6],c1:[30,54,11,8],n1:[40,20,13,8],c2:[64,54,15,9],n2:[84,22,13,8],s1:[32,90,13,8],s2:[74,92,14,7],L:[106,56,7,6]},
    lados:[S("o",56,"O","asp-mausoleus"),S("l",56,"L","oneiros")],
    vias:[["O","c1",{w:3}],["c1","c2",{w:3,c:[[46,50]]}],["c2","L",{w:3,c:[[86,60]]}],["c1","n1",{c:[[28,36]]}],["n1","n2",{c:[[62,14]]}],["n2","L",{c:[[104,38]]}],["c1","s1",{c:[[22,74]]}],["s1","s2",{c:[[52,96]]}],["s2","L",{c:[[100,78]]}]],
    lagos:[[60,76,8,4],[62,34,7,3]],
    faz(b){b.chefe(64,50).acha("nest",86,20).acha("chest",36,94).acha("spring",36,18).acha("chest",82,94);b.bota("kIlha1",50,58);b.bota("kIlha2",80,52);b.bota("kIlha2",44,92);b.luzes("lampP",[[26,50],[56,48],[72,48],[96,56]]);b.placa(99,52,"Leste: Oneiros");b.gente("dancarina",36,58,["Sonhei que você vinha. No sonho você era mais alto."]).gente("menino",70,58,["As ilhas lá em cima roncam. Encosta o ouvido!"],{walk:3});}}));
  cidade("oneiros","on",{pre:"one",marco:"kOneiros",gin:"one-ginasio",loja:"Loja do Travesseiro",my:50,
    mapa:{name:"Oneiros",region:"oneiros",estilo:"oneiros",seed:1411,h:114,title:"Oneiros",lagos:[[20,48,8,4],[94,48,8,4]]},
    ruas:[[73,18,94,[[3,22],["c",30,"one-centro"],[1,41],[0,63],["l",72,"one-loja"],[3,81]]],[89,18,94,[[0,20],[1,29,"one-casa-a"],[3,38],[1,62],[2,70],[3,80]]]],
    nos:{s:[56,102,14,6],o:[14,72,8,6]},vias:[["s",[56,89],{w:3}]],
    lados:[S("o",72,"o","one-dunas"),S("s",56,"s","one-cristais")],
    casas:[["-casa-a","kcon1",1,"moca",["Alugo sonhos por hora. O de voar está na manutenção."]]],
    faz(b){b.luzes("lampP",[[44,63],[68,63],[46,75],[66,75],[46,91],[66,91]]);b.bota("fonte",54,65);b.bota("kIlha0",30,104);b.bota("kIlha1",82,104);for(const [n,x,y] of [["cryr1",42,66],["cryv1",70,66],["banco",50,70],["banco",60,70]])b.bota(n,x,y);b.placa(60,98,"Sul: Floresta de Cristal");b.placa(18,68,"Oeste: Dunas do Sonho");
      b.gente("medium",61,69,["Os cristais guardam o que a gente sonha. Por isso alguns são tão tortos."]).gente("anciao",38,78,["Estou acordado desde 1998. Ou dormindo. Varia."],{walk:2}).gente("moca",74,78,["Beliscar não adianta. Aqui o beliscão também é sonho."],{walk:2}).gente("crianca",52,94,["Eu sonhei este diálogo!"],{walk:3});}});
  ilha("one-cristais",()=>({name:"Floresta de Cristal",region:"oneiros",area:"cristais",estilo:"oneiros",ajuste:{gig:[[["kGema5","kGema4","kGema5","kpilo1"],1.8,12,4,.85]],arv:[[["kGema3","kGema2","kGema4","kGema1"],1.8,13,3,.8]]},w:112,h:112,seed:1421,items:14,
    nos:{N:[56,12,8,6],n1:[56,32,13,8],o1:[20,36,10,8],l1:[92,34,11,8],c:[56,60,15,9],o2:[20,76,11,9],l2:[92,74,11,9],S:[40,98,10,6],s2:[80,98,10,6]},
    lados:[S("n",56,"N","oneiros"),S("s",40,"S","dra-picos")],
    vias:[["N","n1",{w:3}],["n1","o1",{c:[[38,38]]}],["n1","l1",{c:[[74,28]]}],["n1","c",{w:3,c:[[50,46]]}],["o1","o2",{c:[[10,56]]}],["l1","l2",{c:[[102,54]]}],["o2","S",{c:[[24,92]]}],["c","S",{w:3,c:[[44,80]]}],["l2","s2",{c:[[92,90]]}],["s2","S",{c:[[60,102]]}],["c","l2",{c:[[74,64]]}]],
    lagos:[[34,58,6,4],[76,48,6,3]],
    faz(b){b.chefe(56,56).acha("nest",94,32).acha("chest",16,80).acha("spring",16,34).acha("chest",86,100).acha("chest",98,76);b.bota("kIlha2",64,62);b.luzes("lampP",[[50,28],[62,28],[48,58],[36,94]]);b.placa(45,92,"Sul: Picos de Drakonthea. Leve casaco.");b.gente("cientista",50,64,["Encoste num cristal e pense num número. Acertou? Ele também."]).gente("dragoes",44,98,["Meus dragões não entram aqui. Dizem que o reflexo encara de volta."]);}}));
  ginasio("one-ginasio","oneiros","kOneiros","Ginásio Psíquico",{biome:"palacio",faz(b){for(const y of [9,18])for(const x of [7,23])b.obj("pilarA",x,y);for(const [n,x,y] of [["cryr1",3,8],["cryv1",27,8],["cryv1",3,14],["cryr1",27,14],["cryr0",4,20],["cryv0",27,20]])b.obj(n,x,y);b.lamps("candelabro",[[12,4],[19,4]]);}});

  /* ============================================================ 5 · Drakonthea (Dragon) */
  ilha("dra-picos",()=>({name:"Picos Gêmeos",region:"drakonthea",area:"picos",estilo:"drakonthea",w:116,h:112,seed:1501,items:14,terraco:[30,58,84],
    nos:{N:[74,10,9,5],n1:[72,24,13,6],o1:[26,26,13,7],c:[56,46,15,7],l1:[96,46,10,8],o2:[22,68,11,8],c2:[58,72,13,7],l2:[94,76,11,8],S:[56,100,12,6]},
    lados:[S("n",74,"N","one-cristais"),S("s",56,"S","drakonthea")],
    vias:[["N","n1",{w:3}],["n1","o1",{c:[[48,20]]}],["n1","c",{w:3,c:[[64,36]]}],["n1","l1",{c:[[92,30]]}],["o1","o2",{c:[[14,48]]}],["c","c2",{w:3}],["l1","l2",{c:[[106,62]]}],["o2","c2",{c:[[40,76]]}],["c2","l2",{c:[[76,70]]}],["c2","S",{w:3}],["o2","S",{c:[[30,94]]}]],
    faz(b){b.chefe(56,42).acha("nest",98,42).acha("chest",20,24).acha("spring",18,70).acha("chest",98,78);b.bota("costelas",32,68);b.luzes("lampiao",[[66,24],[48,46],[66,46],[50,72],[48,98],[66,98]]);b.placa(62,92,"Sul: Drakonthea");b.gente("montanhista",64,48,["Subi os dois picos no mesmo dia. Desci num só tombo."]).gente("dragoes",52,76,["O vento daqui é bafo de dragão. Literalmente. Tape o nariz."]);}}));
  cidade("drakonthea","dr",{pre:"dra",marco:"kDrako",gin:"dra-ginasio",loja:"Loja da Escama",
    mapa:{name:"Drakonthea",region:"drakonthea",estilo:"drakonthea",seed:1511,title:"Drakonthea",ajuste:{gig:[[["kPico1","kPico5","kPico3","pilf1"],3.2,16,11,.8]]}},
    ruas:[[68,18,94,[[3,22],["c",30,"dra-centro"],[1,41],[0,63],["l",72,"dra-loja"],[3,82]]],[84,18,94,[[1,21],[0,29],[3,38,"dra-casa-a"],[3,62],[1,71],[2,80]]]],
    nos:{s:[56,98,14,7],o:[14,84,8,6],n:[92,18,10,6]},vias:[["s",[56,84],{w:3}],["n",[98,44],{w:3,c:[[100,30]]}],[[98,44],[92,68],{w:3}]],
    lados:[S("n",92,"n","dra-picos"),S("o",84,"o","dra-ossada")],
    casas:[["-casa-a","kcdr3",2,"ferreiro",["Faço armadura para dragão. A parte difícil é a prova de roupa."]]],
    faz(b){b.luzes("lampiao",[[44,58],[68,58],[46,70],[66,70],[46,86],[66,86]]);b.bota("dragao",42,61);b.bota("dragao",68,61);b.bota("fonte",54,61);b.bota("costelas",64,100);b.bota("cranio",46,100);b.placa(96,24,"Norte: Picos Gêmeos");b.placa(18,80,"Oeste: Vale da Ossada");
      b.gente("dragoes",62,65,["As presas do templo caíram sozinhas. O dono passou para buscar uma vez só."]).gente("veterano",36,73,["Aqui se aprende a voar caindo."]).gente("menino",76,73,["Quando eu crescer, quero ser grande. Tipo, MUITO grande."],{walk:3}).gente("senhora",50,90,["Meu aquecedor é um Dragonair enrolado no pé da cama."],{walk:2});}});
  ilha("dra-ossada",()=>({name:"Vale da Ossada",region:"drakonthea",area:"ossada",estilo:"drakonthea",w:116,h:106,seed:1521,items:14,terraco:[34,70],
    nos:{L:[104,56,8,6],c1:[82,54,12,8],n1:[86,20,13,7],c:[50,52,16,10],n2:[46,18,13,7],s1:[80,88,13,8],s2:[42,88,13,8],O:[12,56,8,7]},
    lados:[S("l",56,"L","drakonthea"),S("o",56,"O","cha-lago")],
    vias:[["L","c1",{w:3}],["c1","c",{w:3,c:[[66,58]]}],["c","O",{w:3,c:[[30,52]]}],["c1","n1",{c:[[92,36]]}],["n1","n2",{c:[[66,14]]}],["n2","O",{c:[[18,34]]}],["c1","s1",{c:[[90,72]]}],["s1","s2",{c:[[62,94]]}],["s2","O",{c:[[20,78]]}]],
    faz(b){b.bota("kOssada",48,44);b.bota("costelas",58,60);b.bota("cranio",38,58);b.bota("costelas",82,90);b.bota("cranio",46,16);b.chefe(50,52).acha("nest",90,18).acha("chest",46,92).acha("spring",76,92).acha("chest",40,16);b.luzes("lampiao",[[76,50],[58,48],[34,50],[20,52]]);b.placa(18,62,"Oeste: Lago de Charis");b.gente("arqueologa",62,56,["Este dragão tinha quarenta metros. E uma pata quebrada, coitado."]).gente("crianca",44,62,["Dormi dentro da costela! Cabe a turma toda."],{walk:2});}}));
  ginasio("dra-ginasio","drakonthea","kDrako","Ginásio Dracônico",{biome:"castelo",faz(b){for(const y of [9,14,19])for(const x of [7,23])b.obj("fpilar",x,y);b.obj("dragao",3,9).obj("dragao",25,9);b.lamps("braseiro",[[12,4],[19,4],[10,18],[21,18]]);b.obj("cranio",3,20).obj("cranio",25,20);}});

  /* ============================================================ 6 · Charis (Fairy) */
  ilha("cha-lago",()=>({name:"Lago das Graças",region:"charis",area:"lago",estilo:"charis",w:116,h:108,seed:1601,items:14,
    nos:{L:[104,54,8,6],n:[84,22,14,8],n2:[44,18,14,7],o:[14,50,9,8],s:[40,90,15,7],s2:[84,88,13,8],ilhota:[56,54,8,5]},
    lados:[S("l",54,"L","dra-ossada"),S("o",50,"o","charis")],
    vias:[["L","n",{c:[[104,34]]}],["n","n2",{c:[[64,12]]}],["n2","o",{c:[[20,28]]}],["o","s",{c:[[16,76]]}],["s","s2",{c:[[62,96]]}],["s2","L",{c:[[104,72]]}],["ilhota",[56,20],{w:3,reta:1}],["ilhota",[56,92],{w:3,reta:1}]],
    lagos:[[56,54,31,24]],ilhas:[[56,54,11,7]],
    faz(b){b.chefe(56,52).acha("nest",88,20).acha("chest",36,92).acha("spring",42,16).acha("chest",90,92);b.bota("kGiga3",84,84);b.bota("kGiga2",40,14);b.luzes("lampP",[[52,58],[61,58],[98,50],[20,46],[50,92],[64,18]]);b.placa(20,56,"Oeste: Charis");b.gente("jardineira",46,92,["O lago só reflete quem está de bom humor."]).gente("menino",80,26,["Vi uma fada! Era um Cutiefly. Mas vale."],{walk:3}).gente("nadadora",60,56,["Água morna o ano todo. Ninguém sabe por quê. Ninguém reclama."]);}}));
  cidade("charis","ch",{pre:"cha",marco:"kCharis",gin:"cha-ginasio",loja:"Loja das Fitas",my:50,
    mapa:{name:"Charis",region:"charis",estilo:"charis",seed:1611,h:114,title:"Charis",lagos:[[18,50,8,5],[94,48,9,5]]},
    ruas:[[73,18,94,[[3,22],["c",30,"cha-centro"],[1,41],[0,63],["l",72,"cha-loja"],[3,81]]],[89,18,94,[[0,20],[3,29],[1,38,"cha-casa-a"],[2,62],[1,71],[0,79]]]],
    nos:{s:[56,102,15,6],l:[98,72,8,6],o:[14,72,8,6]},vias:[["s",[56,89],{w:3}]],
    lados:[S("l",72,"l","cha-lago"),S("o",72,"o","cha-gigantes")],
    casas:[["-casa-a","kcch1",1,"senhora",["Entra, entra! Quer bolo? Tem de morango, de rosa e de morango com rosa."]]],
    faz(b){b.luzes("lampP",[[44,63],[68,63],[46,75],[66,75],[46,91],[66,91]]);b.bota("fonte",54,65);for(const [n,x,y] of [["jard0",41,66],["jard1",69,66],["banco",50,70],["banco",60,70],["banca1",48,94],["cogu0",30,102],["cogu1",80,102]])b.bota(n,x,y);b.placa(94,68,"Leste: Lago das Graças");b.placa(18,68,"Oeste: Bosque dos Gigantes");
      b.gente("dancarina",61,69,["Aqui a gente dança para atravessar a rua. É lei. Uma lei fofa."],{walk:2}).gente("anciao",38,78,["Construí esta casa de doce. A chuva discordou."]).gente("menino",74,78,["O castelo tem trinta torres. Eu caí de duas."],{walk:3}).gente("moca",56,97,["Perdi uma fita rosa num jardim rosa. Deseje-me sorte."],{walk:2});}});
  ilha("cha-gigantes",()=>({name:"Bosque dos Gigantes",region:"charis",area:"gigantes",estilo:"charis",w:116,h:114,seed:1621,items:14,ajuste:{gig:[[["kGiga1","kGiga2","kGiga4","kGiga3","kGiga0"],4,18,13,.8],[["ancc","kvvd"],2.8,8,10,.6]]},
    nos:{L:[104,70,8,6],c1:[78,68,13,9],s:[62,98,16,7],c:[46,58,15,10],n1:[80,34,13,8],o:[16,78,9,9],N:[40,16,11,7],ne:[98,20,9,7]},
    lados:[S("l",70,"L","charis"),S("n",40,"N","chalybe")],
    vias:[["L","c1",{w:3}],["c1","c",{w:3,c:[[62,62]]}],["c1","n1",{c:[[86,50]]}],["n1","ne",{c:[[94,32]]}],["n1","N",{c:[[58,20]]}],["c","N",{w:3,c:[[36,36]]}],["c","o",{c:[[28,66]]}],["o","s",{c:[[32,98]]}],["s","c1",{c:[[82,88]]}]],
    rios:[{p:[[116,48],[96,50],[70,48],[62,36],[60,0]],w:3}],
    faz(b){b.bota("kGiga4",42,52);b.bota("kGiga2",82,62);b.chefe(50,62).acha("nest",100,18).acha("chest",12,82).acha("spring",66,100).acha("chest",84,32);b.luzes("lampP",[[84,72],[56,56],[38,62],[36,20],[60,94]]);b.placa(46,22,"Norte: Campina de Chalybe");b.gente("jardineira",54,66,["Tem uma portinha em cada tronco. Bata antes, são educados."]).gente("insetos",74,74,["A copa fica tão alta que os Pokémon de cima nunca viram o chão."],{walk:2});}}));
  ginasio("cha-ginasio","charis","kCharis","Ginásio das Fadas",{biome:"palacio",faz(b){for(const y of [9,14,19])for(const x of [7,23])b.obj("pilarA",x,y);for(const [x,y] of [[3,8],[27,8],[3,15],[27,15],[4,21],[26,21]])b.obj("vaso",x,y);b.obj("fonte",3,12).obj("fonte",25,12);b.lamps("candelabro",[[12,4],[19,4]]);}});

  /* ============================================================ 7 · Chalybe (Steel): a Cidadela Errante. Cada dia ela pousa em um dos três ancoradouros */
  const DIA=root.hhChalybeDia??Math.floor((Date.now()-108e5)/864e5)%3,ANC=[[60,46],[30,44],[92,48]];
  {const dr=A.kChalybe[8].door,[ax,ay]=ANC[DIA],casas=()=>[["kChalybe",ax-dr,ay,["cly-ginasio",15,24,"up"],9],["kcency",36,79,["cly-centro",6,8,"up"]],["klojcy",72,79,["cly-loja",5,8,"up"]],["kccy3",26,79,FECHADA[1]],["kccy1",82,79,["cly-casa-a",5,8,"up"]],["kForja",50,79],["kccy2",62,96,FECHADA[2]],["kccy0",42,96,FECHADA[3]]];
  ilha("chalybe",()=>({name:"Chalybe",title:"Chalybe",region:"chalybe",estilo:"chalybe",w:120,h:114,seed:1711,items:10,matos:0,casas:casas(),
    nos:{a0:[60,54,15,7],a1:[28,52,14,7],a2:[92,56,14,7],v:[60,86,24,6],S:[60,106,9,5],o:[12,70,8,7],vl:[108,86,7,5]},
    lados:[S("s",60,"S","cha-gigantes"),S("o",70,"o","cly-minas"),S("l",86,"vl","cly-vigia")],
    vias:[["S","v",{w:3}],["v","a0",{w:3.4}],["a1","a0",{w:3,c:[[44,58]]}],["a0","a2",{w:3,c:[[76,60]]}],["a1","o",{c:[[14,58]]}],["o",[36,82],{c:[[22,80]]}],[[22,82],[94,82],{w:3}],[[40,99],[72,99],{w:2.6}],["a2",[94,82],{c:[[102,70]]}],["vl",[94,82],{w:3}]],luz:[[ax,ay+10,20,.25]],
    faz(b){ANC.forEach(([x,y],i)=>{if(i!==DIA)b.fala("placa",x+4,y+8,["ANCORADOURO "+["I","II","III"][i],"O chão está amassado e morno. Ela esteve aqui."]);});b.luzes("lampiao",[[52,86],[68,86],[36,86],[84,86],[56,102],[64,102],[48,58],[74,58]]);b.bota("bigorna",56,84);b.bota("caixa",46,84);b.bota("barril",66,84);b.placa(64,102,"Sul: Bosque dos Gigantes");b.placa(18,66,"Oeste: Minas de Estige");b.placa(100,82,"Leste: Colinas do Vigia");
      b.gente("guarda",62,60,["A Cidadela pousa num ancoradouro diferente a cada dia.","Ninguém sabe quem dirige."]).gente("ferreiro",50,84,["Conserto o casco quando ela passa. Mando a conta quando ela volta."]).gente("menino",74,88,["Ontem acordei com um castelo na janela. Anteontem era campo!"],{walk:3}).gente("anciao",34,58,["Construíram um castelo tão orgulhoso que ele foi embora."]);}}));}
  root.hhWorldCentroDe("cly-centro","chalybe",["chalybe",0,0]);root.hhWorldLojaDe("cly-loja","chalybe","Loja da Engrenagem",["chalybe",0,0]);root.hhWorldCasa("cly-casa-a","chalybe",["chalybe",0,0],2,"minerador",["Guardo um parafuso da Cidadela. Ela já voltou duas vezes para procurar."]);
  for(const [k,nm] of [["cly-centro","kcency"],["cly-loja","klojcy"],["cly-casa-a","kccy1"]]){const f=DEF[k];DEF[k]=()=>volta(f(),porta("chalybe",nm,k));}
  ilha("cly-vigia",()=>({name:"Colinas do Vigia",region:"chalybe",area:"vigia",estilo:"chalybe",w:116,h:108,seed:1721,items:14,terraco:[36,70],
    nos:{O:[12,82,8,6],s1:[36,86,13,8],s2:[78,90,14,8],c:[58,54,16,9],o:[20,44,11,8],l:[98,58,10,9],n1:[40,18,13,7],N:[84,18,11,7]},
    lados:[S("o",82,"O","chalybe"),S("n",84,"N","agon")],
    vias:[["O","s1",{w:3}],["s1","s2",{c:[[56,92]]}],["s1","c",{w:3,c:[[44,68]]}],["s2","l",{c:[[98,78]]}],["c","l",{c:[[78,52]]}],["c","o",{c:[[38,48]]}],["o","n1",{c:[[22,26]]}],["n1","N",{c:[[62,14]]}],["c","N",{w:3,c:[[72,36]]}],["l","N",{c:[[102,34]]}]],
    faz(b){b.chefe(58,50).acha("nest",36,16).acha("chest",104,60).acha("spring",16,42).acha("chest",82,94);for(const [i,x,y] of [[0,30,86],[1,64,58],[2,94,54],[3,74,88],[1,44,20]])b.bota("kVeio"+i,x,y);b.luzes("lampiao",[[42,80],[52,52],[66,52],[80,22]]);b.placa(90,24,"Norte: Agon");b.gente("cavaleira",62,58,["Daqui dá para ver a Cidadela chegar. Ela avisa com um apito e um susto."]).gente("montanhista",40,88,["Cristal azul, metal. Cristal amarelo, também metal. Estou começando a desconfiar."],{walk:2});}}));
  ilha("cly-minas",()=>({name:"Minas de Estige",region:"chalybe",area:"minas",estilo:"caverna",biome:"chalybe",w:112,h:104,seed:1731,items:14,mood:"",
    ajuste:{dentro:[[["kVeio0","kVeio1","kVeio2","kVeio3","stal1"],2,5,.55],[["kpedc0","stal0","qrock0"],1.6,3,.34]]},
    nos:{L:[102,58,7,5],c1:[80,56,13,8],n1:[84,24,13,8],c:[46,54,16,10],n2:[44,20,14,8],o:[14,50,8,9],s:[36,86,15,7],s2:[82,86,14,7]},
    lados:[S("l",58,"L","chalybe")],
    vias:[["L","c1",{w:3}],["c1","n1"],["n1","n2",{c:[[64,18]]}],["n2","o",{c:[[20,28]]}],["c1","c",{w:3,c:[[64,60]]}],["c","o"],["c","s",{c:[[40,72]]}],["s","s2",{c:[[60,92]]}],["s2","c1",{c:[[90,72]]}],["c","n2"]],lagos:[[60,38,6,3],[62,76,6,3]],
    faz(b){b.chefe(46,50).acha("nest",88,22).acha("chest",10,52).acha("spring",86,90).acha("chest",30,88);b.luzes("lampiao",[[96,54],[74,52],[54,50],[38,50],[40,24],[78,28],[30,82],[78,82]]);b.bota("carroca",70,60);b.bota("caixa",52,58);b.gente("minerador",76,62,["Cavo há vinte anos. Achei o outro lado da ilha. Era igual."]).gente("ferreiro",42,58,["O minério daqui canta quando esfria. Desafina um pouco."]);}}));
  ginasio("cly-ginasio","chalybe","kChalybe","Ginásio de Aço",{biome:"salao",tapete:"neon",faz(b){for(const y of [9,14,19])for(const x of [7,23])b.obj("pilar",x,y);b.obj("maquina",3,8).obj("maquina",26,8).obj("bobina",4,14).obj("bobina",26,14).obj("armadura",3,20).obj("armadura",28,20);b.lamps("braseiro",[[12,4],[19,4]]);}});

  /* ============================================================ 8 · Agon (Fighting) */
  cidade("agon","ag",{pre:"ago",marco:"kAgon",gin:"ago-ginasio",loja:"Loja do Lutador",my:46,cx:58,
    mapa:{name:"Agon",region:"agon",estilo:"agon",w:116,seed:1811,title:"Agon"},
    ruas:[[68,18,98,[[3,22],["c",30,"ago-centro"],[1,42],[0,65],["l",74,"ago-loja"],[3,84]]],[84,18,98,[[1,20],[0,28,"ago-casa-a"],[3,38],[3,64],[2,72],[1,82]]]],
    nos:{s:[58,98,15,7],l:[102,68,8,6],o:[14,68,8,6]},vias:[["s",[58,84],{w:3}]],
    lados:[S("s",58,"s","cly-vigia"),S("l",68,"l","ago-arenas"),S("o",68,"o","ago-canion")],
    casas:[["-casa-a","kcag0",0,"carateca",["Durmo em pé. Como em pé. Sento só para dar sorte."]]],
    faz(b){b.luzes("braseiro",[[46,58],[70,58],[48,70],[68,70],[48,86],[68,86]]);b.bota("kColosso0",41,60);b.bota("kColosso1",74,60);b.bota("kRing0",36,103);b.bota("kTorii1",80,98);for(const [n,x,y] of [["tenda1",70,100],["barril",54,72],["banca2",62,74]])b.bota(n,x,y);b.placa(96,64,"Leste: Arenas dos Mil Duelos");b.placa(18,64,"Oeste: Cânion do Eco");
      b.gente("carateca",64,64,["O coliseu aguenta cinquenta mil pessoas. E uma goteira."]).gente("veterano",52,64,["Perdi aqui em todas as categorias. Um recorde!"]).gente("menino",38,76,["Eu luto com a minha sombra. Está empatado."],{walk:3}).gente("vendedor",66,76,["Ataduras! Gelo! Desculpas prontas para o seu treinador!"]);}});
  ilha("ago-arenas",()=>({name:"Arenas dos Mil Duelos",region:"agon",area:"arenas",estilo:"agon",w:116,h:108,seed:1821,items:12,terraco:[34],
    nos:{O:[10,56,7,6],c1:[32,56,14,9],n1:[34,20,14,8],c2:[70,56,16,10],n2:[78,20,14,8],s1:[32,90,14,8],s2:[76,90,15,8],l:[104,54,8,9]},
    lados:[S("o",56,"O","agon")],
    vias:[["O","c1",{w:3}],["c1","c2",{w:3}],["c2","l",{w:3}],["c1","n1"],["n1","n2",{c:[[56,16]]}],["n2","l",{c:[[102,34]]}],["c1","s1"],["s1","s2",{c:[[54,94]]}],["s2","l",{c:[[102,76]]}],["c2","s2"]],
    faz(b){b.bota("kRing0",29,53);b.bota("kRing1",66,52);b.bota("kRing2",74,87);b.bota("kRing3",31,18);b.bota("kPostes",34,88);b.bota("kDesafio",102,50);b.bota("kColosso0",56,58);b.bota("kColosso1",82,58);b.chefe(70,60).acha("nest",82,18).acha("chest",36,94).acha("spring",108,58).acha("chest",82,94);b.luzes("braseiro",[[24,58],[42,58],[60,62],[80,62],[26,24],[88,22]]);
      b.gente("carateca",40,60,["Mil duelos. Fiz novecentos e noventa e nove. Estou nervoso."]).gente("dancarina",76,62,["Luta também tem ritmo. O juiz só não percebeu ainda."]).gente("campista",78,92,["Acampei aqui pelo silêncio. Foi um erro."],{walk:2});}}));
  ilha("ago-canion",()=>({name:"Cânion do Eco",region:"agon",area:"canion",estilo:"agon",w:116,h:112,seed:1831,items:14,terraco:[32,60,86],
    nos:{L:[104,70,8,6],c1:[80,72,12,7],s:[58,100,15,6],o:[18,74,11,8],c:[50,46,15,8],l:[94,44,10,7],N:[30,16,11,6],n2:[74,18,13,7]},
    lados:[S("l",70,"L","agon"),S("n",30,"N","pin-jardins")],
    vias:[["L","c1",{w:3}],["c1","s",{c:[[76,90]]}],["s","o",{c:[[30,94]]}],["c1","c",{w:3,c:[[66,60]]}],["c1","l",{c:[[92,58]]}],["l","n2",{c:[[92,28]]}],["n2","N",{c:[[52,12]]}],["c","N",{w:3,c:[[36,32]]}],["o","c",{c:[[28,56]]}]],rios:[{p:[[116,88],[92,86],[72,80],[44,72],[36,60],[14,52],[0,54]],w:3}],
    faz(b){b.bota("kArco",52,54);b.chefe(50,42).acha("nest",78,16).acha("chest",14,78).acha("spring",98,42).acha("chest",62,102);b.luzes("braseiro",[[74,72],[42,46],[60,46],[26,20]]);b.placa(36,22,"Norte: Jardins do Pináculo");b.gente("montanhista",56,48,["EI! …ei …ei …quem é? …Esse último não fui eu."]).gente("corredor",84,76,["Corro o cânion inteiro todo dia. O eco sempre chega antes."],{walk:3});}}));
  ginasio("ago-ginasio","agon","kAgon","Ginásio de Luta",{biome:"salao",tapete:"sand",faz(b){for(const y of [9,14,19])for(const x of [4,27])b.obj("pilarL",x,y);b.lamps("braseiro",[[12,4],[19,4],[7,6],[24,6],[7,17],[24,17]]);b.obj("armas",2,5).obj("armas",27,5).obj("boneco",6,20).obj("boneco",25,20);}});

  /* ============================================================ 9 · Pináculo de Arceus (Normal) */
  ilha("pin-jardins",()=>({name:"Jardins do Pináculo",region:"pinaculo",area:"jardins",estilo:"pinaculo",w:116,h:108,seed:1901,items:14,terraco:[38,72],
    nos:{S:[58,96,10,6],s1:[58,82,15,7],o:[20,82,12,8],l:[96,82,12,8],c:[58,54,17,9],o2:[20,48,11,8],l2:[96,48,11,8],N:[58,18,12,7]},
    lados:[S("s",58,"S","ago-canion"),S("n",58,"N","pinaculo")],
    vias:[["S","s1",{w:4,reta:1}],["s1","c",{w:4,reta:1}],["c","N",{w:4,reta:1}],["s1","o",{c:[[40,86]]}],["s1","l",{c:[[76,86]]}],["o","o2",{c:[[10,64]]}],["l","l2",{c:[[106,64]]}],["o2","c",{c:[[38,52]]}],["c","l2",{c:[[78,52]]}],["o2","N",{c:[[30,24]]}],["l2","N",{c:[[86,24]]}]],lagos:[[36,68,6,3],[80,68,6,3]],
    faz(b){b.bota("fonte",52,52);b.bota("fonte",62,52);for(const [x,y] of [[46,82],[70,82],[46,56],[70,56],[50,22],[66,22]])b.bota("pilarA",x,y);b.chefe(58,48).acha("nest",16,46).acha("chest",100,86).acha("spring",16,86).acha("chest",100,46);b.luzes("lampiao",[[52,90],[64,90],[52,62],[64,62],[52,26],[64,26]]);b.placa(63,28,"Norte: o Pináculo. São novecentos degraus.");
      b.gente("jardineira",48,86,["Podo estas roseiras desde o começo do mundo. Nas quintas, folgo."]).gente("anciao",66,58,["Mil braços moldaram o céu. Um deles deixou cair esta ilha."],{walk:2});}}));
  cidade("pinaculo","pi",{pre:"pin",marco:"kPinaculo",gin:"pin-topo",ginX:56,ginY:96,loja:"Loja do Peregrino",my:52,
    mapa:{name:"Pináculo de Arceus",region:"pinaculo",estilo:"pinaculo",seed:1911,h:114,title:"Pináculo de Arceus",lagos:[[20,52,8,5],[92,52,8,5]]},
    ruas:[[75,18,94,[[3,22],["c",30,"pin-centro"],[1,41],[0,63],["l",72,"pin-loja"],[3,81]]],[90,20,92,[[1,24],[3,33,"pin-casa-a"],[2,62],[1,72]]]],
    nos:{s:[56,102,14,6],l:[98,74,8,6]},vias:[["s",[56,90],{w:3}]],
    lados:[S("s",56,"s","pin-jardins"),S("l",74,"l","kry-cerejeiras")],
    casas:[["-casa-a","kcpi3",1,"senhora",["Subo todo domingo. Já decorei os degraus pelo nome."]]],
    faz(b){b.luzes("lampiao",[[44,65],[68,65],[46,77],[66,77],[46,92],[66,92]]);for(const [x,y] of [[42,66],[70,66]])b.bota("pilarA",x,y);b.bota("fonte",54,69);b.placa(94,70,"Leste: Khrysalis");b.placa(60,98,"Sul: Jardins do Pináculo");
      b.gente("guarda",60,64,["A escada é logo ali. Não olhe para cima. Nem para baixo."]).gente("veterano",38,80,["Subi jovem. Desci assim."]).gente("menino",74,80,["Meu recorde é doze degraus! Aí eu lembrei do lanche."],{walk:3}).gente("medium",52,95,["Lá em cima, dá para ouvir a primeira respiração do mundo."]);}});
  ilha("pin-topo",()=>({name:"Topo do Pináculo",region:"pinaculo",area:"topo",estilo:"nuvem",biome:"pinaculo",w:112,h:104,seed:1921,items:10,spawn:[57,96],
    ajuste:{luz:[.68,.44,.04,.10],arv:[[["cer0","nuvem0","nuvem1","kavd0"],1.8,12,4,.5]],gig:[[["kpilp1","kpilp0","nuvem2"],2,10,7,.5]]},bocas:{},
    casas:[["kTemplo",56-A.kTemplo[8].door,38,["pin-ginasio",15,24,"up"],5]],lados:[],nos:{P:[56,48,18,7],o:[22,52,12,8],l:[90,52,12,8],no:[20,22,10,7],ne:[92,22,10,7],s:[56,78,14,8],S:[56,95,8,5]},
    vias:[["S","s",{w:4,reta:1}],["s","P",{w:4,reta:1}],["P","o",{w:3}],["P","l",{w:3}],["o","no",{c:[[12,36]]}],["l","ne",{c:[[102,36]]}],["o","s",{c:[[30,72]]}],["l","s",{c:[[84,72]]}]],luz:[[56,46,20,.10]],
    faz(b){const r=porta("pinaculo","kPinaculo","pin-topo");b.warp(55,99,3,1,...r,"down",{same:1});for(const [x,y] of [[46,52],[66,52],[46,80],[66,80],[40,46],[72,46]])b.bota("pilarA",x,y);b.chefe(56,76).acha("nest",92,20).acha("chest",18,20).acha("spring",94,54).acha("chest",18,54);b.luzes("lampiao",[[50,90],[62,90],[50,58],[62,58]]);
      b.gente("anciao",50,54,["Daqui se vê o anel inteiro. Repare: a espiral não termina. Ela aponta."]).gente("crianca",60,82,["Subi no colo. Mas subi!"]);}}));
  ginasio("pin-ginasio","pin-topo","kTemplo","Ginásio Normal",{biome:"palacio",faz(b){for(const y of [9,14,19])for(const x of [7,23])b.obj("pilarA",x,y);b.obj("fonte",3,9).obj("fonte",25,9);b.lamps("candelabro",[[12,4],[19,4]]);for(const [x,y] of [[3,16],[28,16],[3,21],[28,21]])b.obj("vaso",x,y);
    /* o trono do sumo sacerdote agora é do fundador da Equipe Balance */
    b.npc("encapuzado",15,8,["…"],{nm:"Aureon Vellkar",gin:"vellkar",fig:"vellkar",face:"down",look:["down"]});b.obj("fmesa",7,7).act(7,7,{t:"say",say:["O manto branco do sumo sacerdote, dobrado com cuidado. Há um corte no meio dele.","Ao lado, uma Dark Ball vazia e um bilhete: “Ele também teve a chance de responder.”"]}).act(8,7,{t:"say",say:["O manto branco do sumo sacerdote, dobrado com cuidado. Há um corte no meio dele."]});}});

  /* ============================================================ 10 · Khrysalis (Bug): a metrópole. Ginásio de Ryo Sento */
  ilha("kry-cerejeiras",()=>({name:"Alameda das Cerejeiras",region:"khrysalis",area:"cerejeiras",estilo:"khrysalis",w:116,h:106,seed:2001,items:14,
    nos:{O:[10,54,7,6],c1:[34,54,14,8],n1:[38,20,14,8],c2:[74,54,16,9],n2:[84,20,13,8],s1:[34,88,14,8],s2:[80,88,15,8],L:[106,54,7,6]},
    lados:[S("o",54,"O","pinaculo"),S("l",54,"L","khrysalis")],
    vias:[["O","c1",{w:4}],["c1","c2",{w:4,c:[[54,56]]}],["c2","L",{w:4}],["c1","n1",{c:[[28,36]]}],["n1","n2",{c:[[62,14]]}],["n2","L",{c:[[104,36]]}],["c1","s1",{c:[[26,72]]}],["s1","s2",{c:[[58,94]]}],["s2","L",{c:[[104,74]]}]],rios:[{p:[[58,0],[54,24],[58,44],[52,64],[60,84],[56,106]],w:4.4}],
    faz(b){b.bota("kTorii",22,54);b.bota("kPagode",84,86);b.bota("kGiga1",76,48);b.chefe(74,56).acha("nest",88,18).acha("chest",30,92).acha("spring",34,18).acha("chest",90,92);b.luzes("lampP",[[28,50],[44,50],[66,50],[94,50],[80,92],[40,24]]);b.bota("banco",40,58);b.bota("banco",70,60);b.placa(99,50,"Leste: Khrysalis, a cidade que nunca sai do casulo");
      b.gente("insetos",42,58,["As pétalas caem para cima nesta rua. Não, espera. São Cutiefly."]).gente("moca",80,58,["Piquenique é aqui. As formigas vêm de crachá."],{walk:2});}}));
  ilha("khrysalis",()=>{const c=["predio0","predio1","predio2","predio3","predio4"],V=[];
    /* quarteirões: prédios altos ao norte das ruas, casas baixas perto da praça */
    const poe=(y,L)=>L.forEach(([n,x,to])=>V.push([typeof n==="number"?c[n]:n,x,y,to||["Só com crachá.","O interfone toca uma musiquinha. Ninguém atende.","Uma placa: “Elevador em metamorfose”."][(x+y)%3]]));
    poe(42,[[0,8],[2,14],[1,20],[3,27],[4,34],[0,40],[2,46],[1,72],[3,79],[4,86],[0,92],[2,98],[1,104],[4,112]]);poe(62,[[4,8],[1,14],["kcenkh",22,["kry-centro",6,8,"up"]],[3,32],[0,39],["kckh3",45],[2,52],[4,67],["kckh1",73],[1,79],["klojkh",86,["kry-loja",5,8,"up"]],[2,95],[0,102],[1,109]]);poe(84,[[2,8],[0,15],["kckh0",22,["kry-casa-a",5,8,"up"]],["kckh2",31],["kckh3",38],[4,44],[1,51],["kckh1",74],[0,80],["kckh0",86],[3,95],[4,103],[2,110]]);poe(104,[[1,10],[4,18],[3,26],["kckh2",36],["kckh3",43],[0,50],[3,67],["kckh0",75],[0,84],[2,92],[1,100],[3,108]]);
    return {name:"Khrysalis",title:"Khrysalis",region:"khrysalis",estilo:"khrysalis",w:124,h:118,seed:2011,items:8,matos:0,casas:[["kRyo",62-A.kRyo[8].door,40,["kry-ginasio",15,24,"up"],6],...V],
      ajuste:{gig:[],arv:[[["cer0","cer1","cer0"],1,12,2,.8]],ped:[],arb:[[["moia","kmvd1","moia"],.5,6,2,.7]],dentro:[[["cer0","moia","vasoN","banco"],2.4,5,.30]],manchas:[["slab",10,.52]],selo:2.4},
      nos:{P:[62,52,20,8],q1:[22,52,18,7,"r"],q2:[102,52,18,7,"r"],q3:[22,74,18,6,"r"],q4:[102,74,18,6,"r"],q5:[62,76,18,7],q6:[24,94,18,6,"r"],q7:[100,94,18,6,"r"],S:[62,102,10,8],oo:[8,66,5,3]},
      lados:[S("o",66,"oo","kry-cerejeiras"),S("s",62,"S","kry-neon")],
      vias:[["oo",[120,66],{w:4,reta:1}],[[4,46],[120,46],{w:4,reta:1}],[[4,88],[120,88],{w:4,reta:1}],[[6,108],[118,108],{w:3,reta:1}],[[62,46],"S",{w:5,reta:1}],[[6,46],[6,108],{w:3,reta:1}],[[118,46],[118,108],{w:3,reta:1}]],luz:[[62,50,20,.25]],
      faz(b){b.bota("kTrelica",66,106);b.bota("kPagode",52,76);b.luzes("nlamp",[[50,50],[74,50],[50,70],[76,70],[50,92],[76,92],[12,50],[36,50],[90,50],[112,50],[12,92],[110,92]]);for(const [n,x,y] of [["maquinaR",46,68],["maquinaB",48,68],["holo0",78,52],["holo2",46,54],["banca0",66,92],["banco",66,70]])b.bota(n,x,y);b.obj("aerocarro0",30,66,{ghost:1}).obj("aerocarro1",96,88,{ghost:1});b.placa(66,98,"Sul: Bairro do Néctar");b.placa(10,61,"Oeste: Alameda das Cerejeiras");
        b.gente("guarda",66,48,["O ginásio de Ryo Sento fica dentro do ovo. Sim, tem gente que mora no ovo."]).gente("punk",50,56,["Meu cabelo? Seda natural. Do meu Ariados."],{walk:2}).gente("cientista",76,72,["A cidade inteira troca de casca a cada cem anos. Estamos no nonagésimo nono."]).gente("menino",48,90,["Mamãe diz que quando eu crescer, viro borboleta. Ou contador."],{walk:3}).gente("moca",80,92,["O trem passa de três em três minutos. Hoje ele voou."],{walk:3});}};});
  root.hhWorldCentroDe("kry-centro","khrysalis",["khrysalis",0,0]);root.hhWorldLojaDe("kry-loja","khrysalis","Loja do Casulo",["khrysalis",0,0]);root.hhWorldCasa("kry-casa-a","khrysalis",["khrysalis",0,0],1,"insetos",["Cento e doze Pokémon Inseto e nenhum aluguel atrasado."]);
  for(const [k,nm] of [["kry-centro","kcenkh"],["kry-loja","klojkh"],["kry-casa-a","kckh0"]]){const f=DEF[k];DEF[k]=()=>volta(f(),porta("khrysalis",nm,k));}
  ilha("kry-neon",()=>({name:"Bairro do Néctar",region:"khrysalis",area:"nectar",estilo:"khrysalis",w:116,h:106,seed:2021,items:14,ajuste:{gig:[[["predio0","predio1","predio2","predio4","cer0"],2.4,16,6,.6]],ped:[[["vasoN","holo1","container1"],.8,6,6,.3]]},
    nos:{N:[58,12,10,6],n1:[58,30,16,8],o1:[20,34,12,8],l1:[96,34,12,8],c:[58,60,17,10],o2:[18,68,10,9],l2:[98,68,10,9],s:[36,92,15,7],s2:[82,92,14,7]},
    lados:[S("n",58,"N","khrysalis")],
    vias:[["N","n1",{w:4}],["n1","o1",{w:3}],["n1","l1",{w:3}],["n1","c",{w:4}],["o1","o2",{c:[[12,50]]}],["l1","l2",{c:[[106,50]]}],["c","o2",{w:3}],["c","l2",{w:3}],["o2","s",{c:[[22,86]]}],["s","s2",{w:3}],["s2","l2",{c:[[98,86]]}],["c","s2",{c:[[72,78]]}]],lagos:[[36,50,6,3],[80,48,6,3]],
    faz(b){b.bota("kPagode",56,56);b.bota("kTorii",56,24);b.chefe(60,64).acha("nest",98,32).acha("chest",14,70).acha("spring",34,94).acha("chest",88,94);b.luzes("nlamp",[[50,28],[66,28],[48,60],[70,60],[28,36],[88,36],[30,90],[76,90]]);for(const [n,x,y] of [["holo0",46,64],["holo1",72,64],["maquinaR",64,32],["banca1",42,94]])b.bota(n,x,y);
      b.gente("dancarina",52,66,["Aqui a noite começa às quatro da tarde e termina no mês que vem."]).gente("insetos",80,94,["Néctar gelado! O gelo é por conta da casa. A casa é uma colmeia."]).gente("motoqueiro",92,38,["Estacionei a moto e ela criou asas. Tenho que parar de estacionar aqui."]);}}));
  ginasio("kry-ginasio","khrysalis","kRyo","Ginásio Inseto",{biome:"salao",tapete:"grass",faz(b){for(const [n,x,y] of [["kavd1",3,9],["kavd1",26,9],["moia",4,14],["moia",26,14],["kmvd0",3,19],["kmvd0",26,19]])b.obj(n,x,y);b.lamps("nlamp",[[12,5],[19,5],[10,18],[21,18]]);}});

  /* a porta de entrada: um navio no Porto do Campo de Força, só para quem já pode ir */
  {const f=DEF["neo-porto"];if(f&&!f.ky){DEF["neo-porto"]=()=>{const m=f(),q=chega("hyd-cais","neo-porto");for(let y=89;y<92;y++){const k=y*m.w+108;m.warps.set(k,{to:"hyd-cais",x:q[0]+1,y:q[1],face:q[2],need:"hydralis"});m.solid[k]=0;m.tall[k]=0;}return m;};DEF["neo-porto"].ky=1;}}
  root.hhKyklos={SP,ANC,DIA};
  if(typeof module!=="undefined")module.exports=DEF;
})(typeof window!=="undefined"?window:globalThis);
