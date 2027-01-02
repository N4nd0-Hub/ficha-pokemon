/* ============================================================
   V8 — Missões de campo: contratos, prêmios e o que cada vigia enxerga.
   Sem tela (tests/exped.test.cjs). Mapas em world-maps-exped.js, jogo em exped-v8.js.
   ============================================================ */
(function(root){
  "use strict";
  /* alvos raros e selvagens perigosos de cada região: [nome na PokéAPI, número] */
  const F={
    sylphora:{t:["Grass","Bug","Fairy"],a:[["leavanny",542],["whimsicott",547],["scyther",123]],p:[["beedrill",15],["breloom",286],["ursaring",217]]},
    nerona:{t:["Water","Flying"],a:[["azumarill",184],["lapras",131],["pelipper",279]],p:[["kingler",99],["crawdaunt",342],["golduck",55]]},
    altamuralha:{t:["Rock","Fighting","Ground"],a:[["aerodactyl",142],["excadrill",530],["lucario",448]],p:[["primeape",57],["rhydon",112],["graveler",75]]},
    frostrine:{t:["Ice","Ghost"],a:[["glaceon",471],["weavile",461],["mamoswine",473]],p:[["piloswine",221],["sneasel",215],["glalie",362]]},
    aelora:{t:["Dragon","Flying"],a:[["altaria",334],["dragonair",148],["noivern",715]],p:[["skarmory",227],["druddigon",621],["shelgon",372]]},
    typhon:{t:["Fire","Rock"],a:[["arcanine",59],["volcarona",637],["houndoom",229]],p:[["magmar",126],["torkoal",324],["turtonator",776]]},
    lethe:{t:["Ground","Psychic"],a:[["flygon",330],["krookodile",553],["sigilyph",561]],p:[["sandslash",28],["hippowdon",450],["drapion",452]]},
    neoastra:{t:["Electric","Steel"],a:[["magnezone",462],["rotom",479],["porygon2",233]],p:[["electabuzz",125],["klang",600],["luxray",405]]},
    hydralis:{t:["Poison","Water"],a:[["toxapex",748],["dragalge",691],["salazzle",758]],p:[["muk",89],["swalot",317],["toxicroak",454]]},
    erebos:{t:["Dark"],a:[["umbreon",197],["zoroark",571],["honchkrow",430]],p:[["mightyena",262],["liepard",510],["houndoom",229]]},
    asphodel:{t:["Ghost"],a:[["chandelure",609],["mimikyu-disguised",778],["gengar",94]],p:[["dusclops",356],["haunter",93],["banette",354]]},
    oneiros:{t:["Psychic","Fairy"],a:[["gardevoir",282],["hatterene",858],["musharna",518]],p:[["hypno",97],["grumpig",326],["bronzong",437]]},
    drakonthea:{t:["Dragon"],a:[["haxorus",612],["garchomp",445],["dragonite",149]],p:[["druddigon",621],["fraxure",611],["shelgon",372]]},
    charis:{t:["Fairy"],a:[["togekiss",468],["sylveon",700],["florges",671]],p:[["granbull",210],["mawile",303],["tinkatuff",958]]},
    chalybe:{t:["Steel"],a:[["corviknight",823],["metagross",376],["scizor",212]],p:[["bisharp",625],["klang",600],["steelix",208]]},
    agon:{t:["Fighting"],a:[["hawlucha",701],["conkeldurr",534],["lucario",448]],p:[["primeape",57],["hariyama",297],["machoke",67]]},
    pinaculo:{t:["Normal"],a:[["ditto",132],["staraptor",398],["snorlax",143]],p:[["tauros",128],["ursaring",217],["bouffalant",626]]},
    khrysalis:{t:["Bug"],a:[["scizor",212],["vikavolt",738],["volcarona",637]],p:[["scolipede",545],["pinsir",127],["escavalier",589]]}
  };
  const GANG=["Mão Leve","Zeca Ferrugem","Dona Cobra","Bira Meia-Noite","Tonho Gancho","Nina Sete Nós","Dedo Frio","Rosa Navalha","Cadu Cinzento","Velho Torto","Lena Pólvora","Jão Sem Sombra","Madame Trinco","Beto Corvo","Irmã Fuligem","Caolho Brito","Tati Fagulha","Mestre Nó"];
  const CRIME=["roubou a carga de três carroças e sumiu com os Pokémon dos viajantes","vende Poké Ball falsa para criança","levou o caixa da Loja e deixou um bilhete mal-educado","prende Pokémon selvagens para vender longe daqui","cobra pedágio numa estrada que não é de ninguém","trocou os remédios do Centro Pokémon por água com açúcar"];
  const PED=["Ele anda rondando a área e ninguém chega perto. Se você capturar, fica com ele.","Os pesquisadores querem saber se ele está bem. Capture com calma e pode ficar com ele.","Caçadores já perguntaram por ele duas vezes. Melhor que fique com você."];
  const h=(...a)=>{let n=2166136261;for(const c of a.join("|"))n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822507);return((n^n>>>13)>>>0)/4294967296;},de=(L,v)=>L[Math.min(L.length-1,Math.floor(v*L.length))];
  const nome=s=>String(s).replace(/-disguised$/,"").replace(/^./,c=>c.toUpperCase()).replace(/2$/,"2");
  /* os três contratos do dia numa cidade: um de captura e dois de caçada, iguais para todos */
  function contratos(reg,dia,lv=[10,20]){
    const f=F[reg];if(!f)return [];const base=Math.round((500+lv[1]*55)/100)*100,a=de(f.a,h(reg,dia,"alvo")),g1=Math.floor(h(reg,dia,"g")*GANG.length),o=[];
    o.push({id:`${reg}:${dia}:0`,k:"cap",reg,alvo:a[0],num:a[1],n:nome(a[0]),t:`Captura: ${nome(a[0])}`,tx:[`Viram um ${nome(a[0])} por aqui. ${de(PED,h(reg,dia,"p"))}`,"Ele se assusta fácil. Chegue por trás, pelo mato, e não corra."],g:base,i:[["ultra-ball",3],["rare-candy",1]]});
    for(let j=1;j<3;j++){const g=GANG[(g1+j*5)%GANG.length],c=de(CRIME,h(reg,dia,"c",j)),dur=j===2;o.push({id:`${reg}:${dia}:${j}`,k:"cov",reg,bandido:g,duro:dur?1:0,n:g,t:`Procura-se: ${g}`,tx:[`${g} ${c}. Achamos o esconderijo, mas está cheio de vigia.`,dur?"Este é perigoso: o time é forte e os vigias são muitos.":"Entre quieto, ache as provas e traga essa pessoa para nós."],g:Math.round(base*(dur?1.8:1.3)/100)*100,i:dur?[["rare-candy",2],["max-revive",1]]:[["rare-candy",1],["max-potion",1]]});}
    return o;
  }
  /* prêmio final: limpo = ninguém viu (+50%); cada prova soma 10% */
  const paga=(c,{limpo=false,provas=0}={})=>Math.round(c.g*(1+(limpo?.5:0)+Math.min(3,provas)*.1)/50)*50;
  const DX={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  /* quadrados que alguém em (x,y) virado para d enxerga: cone que abre, parado por parede, desnível e mato alto */
  function cone(m,x,y,d,r){
    const [dx,dy]=DX[d]||DX.down,w=m.w,nv=m.lvl[y*w+x],o=[],livre=(a,b)=>{if(a<0||b<0||a>=w||b>=m.h)return false;const i=b*w+a;return !(m.solid[i]&&!m.wet[i])&&m.lvl[i]===nv;};
    for(let f=1;f<=r;f++){const ab=Math.min(3,Math.floor((f+1)/2));for(let l=-ab;l<=ab;l++){const X=x+dx*f+(dy?l:0),Y=y+dy*f+(dx?l:0);if(!livre(X,Y))continue;let ok=true;for(let s=1;s<f&&ok;s++){const a=Math.round(x+(X-x)*s/f),b=Math.round(y+(Y-y)*s/f);if(!livre(a,b))ok=false;}if(ok)o.push([X,Y,f]);}}
    return o;
  }
  /* quanto a atenção de um vigia sobe por segundo. 0 = não percebe */
  function percebe({d,r,mato,agachado,correndo,noite}){
    if(mato&&(agachado||d>2))return 0;let v=.55+1.5*(1-d/(r+1));if(d<=1)v=3;if(agachado)v*=.45;if(correndo)v*=1.5;if(noite)v*=.7;if(mato)v*=.5;return v;
  }
  const API={F,GANG,contratos,paga,cone,percebe,h,nome};root.hhExpedRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
