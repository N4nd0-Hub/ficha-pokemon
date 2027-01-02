/* ============================================================
   V8 — Vida nas áreas: treinadores que desafiam, Pokéstops, tocas de raid e a
   Equipe Balance. Aqui ficam só os lugares e os sorteios (iguais para todo
   mundo no mesmo dia e na mesma hora); batalhas, prêmios e rede estão em
   explore-v7.js. Também roda no Node (tests/world-life.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function",DEF=root.hhWorldDefs,BD=root.hhWorldBuilder,A=root.hhWorldAtlas||(node?require("./world-atlas-data.js"):null);
  if(!DEF||!BD)return;
  const s=x=>x.split(" ");
  /* sprite: nome da classe, tipos preferidos, quantos Pokémon, falas (desafio, derrota, depois) */
  const C={
    campista:{n:"Campista",f:1,t:s("Normal Grass Fire"),c:[1,2],a:["Achei o melhor lugar para acampar! Quer batalhar por ele?","Você fez barulho demais. Agora vai ter que lutar!"],w:"Tá bom, pode ficar com o lugar.",z:"Hoje tem marshmallow. Fica para a próxima batalha!"},
    montanhista:{n:"Montanhista",t:s("Rock Ground Fighting"),c:[2,3],a:["Subi tudo isso a pé. Uma batalha não me cansa!","Meus Pokémon são duros que nem pedra. Quer ver?"],w:"Rolei montanha abaixo…",z:"Cuidado com as pedras soltas aí na frente."},
    pescador:{n:"Pescador",t:s("Water"),c:[2,3],a:["Não mordeu nada o dia inteiro. Preciso de ação!","Shhh… Ah, agora já espantou. Vamos batalhar!"],w:"O peixe era maior que o anzol.",z:"Se puxar cedo demais, ele escapa."},
    nadadora:{n:"Nadadora",f:1,t:s("Water Ice"),c:[1,2],a:["A água está ótima! E a batalha também vai estar.","Dez voltas nadando e nem suei. Vem!"],w:"Fui levada pela onda.",z:"Vou dar mais umas braçadas."},
    insetos:{n:"Caçador de Insetos",t:s("Bug Grass"),c:[2,3],a:["Olha o que eu peguei hoje cedo!","Você pisou bem em cima da minha armadilha!"],w:"Meus insetos… Voltem aqui!",z:"De noite aparecem uns diferentes, sabia?"},
    carateca:{n:"Carateca",t:s("Fighting"),c:[2,2],a:["HAAA! Mostre seu espírito!","Treino aqui todos os dias. Hoje, treino com você!"],w:"Ainda me falta disciplina.",z:"Vou meditar sobre esta derrota."},
    medium:{n:"Médium",f:1,t:s("Ghost Psychic"),c:[2,3],a:["Eu já sabia que você viria.","Tem alguém atrás de você… Brincadeira. Ou não."],w:"Isso eu não previ.",z:"Os espíritos daqui gostaram de você."},
    dragoes:{n:"Domadora de Dragões",f:1,t:s("Dragon Flying"),c:[2,3],a:["Dragão não obedece qualquer um. Você obedece?","Vim de Dragons Peak atrás de gente forte!"],w:"Você tem alma de dragão.",z:"Um dia eu subo o pico mais alto."},
    esquiadora:{n:"Esquiadora",f:1,t:s("Ice"),c:[1,2],a:["Sai da frente! Ah, já que parou, vamos batalhar!","O frio me deixa mais rápida!"],w:"Escorreguei feio.",z:"Chocolate quente, por favor…"},
    cientista:{n:"Cientista",t:s("Electric Poison Steel Psychic"),c:[2,3],a:["Preciso de dados. Você serve.","Minha hipótese: eu ganho em cinco turnos."],w:"Resultado inesperado. Anotado.",z:"Fascinante. Vou precisar de mais amostras."},
    punk:{n:"Punk",t:s("Electric Poison Dark"),c:[2,2],a:["Aumenta o som! Hora do show!","Tá olhando o quê?"],w:"Quebrou minha corda.",z:"O bis fica para amanhã."},
    motoqueiro:{n:"Motoqueiro",t:s("Poison Fire Dark"),c:[2,3],a:["Esta estrada é minha!","Minha moto quebrou e eu estou de mau humor."],w:"Fiquei sem gasolina.",z:"Viu alguma oficina por aí?"},
    jardineira:{n:"Jardineira",f:1,t:s("Grass Fairy Bug"),c:[1,3],a:["Não pise nas flores! Agora vai ter que se explicar.","Minhas plantas também sabem brigar."],w:"Murchei…",z:"Regue sempre de manhã."},
    corredor:{n:"Corredor",t:s("Normal Flying Electric"),c:[1,2],a:["Uma batalha rápida! Meu recorde é três minutos!","Não posso parar, vamos logo!"],w:"Perdi o fôlego.",z:"Mais uma volta e eu descanso."},
    veterano:{n:"Veterano",t:s("Dragon Steel Fighting Psychic"),c:[3,4],hard:3,a:["Batalho desde antes de você nascer.","Mostre o que a nova geração sabe fazer."],w:"O futuro está em boas mãos.",z:"Lembrou o meu primeiro torneio."},
    dancarina:{n:"Dançarina",f:1,t:s("Fairy Fire Psychic"),c:[2,2],a:["Dança comigo? Quem errar o passo, perde!","Cinco, seis, sete, oito!"],w:"Pisei no meu próprio pé.",z:"Você tem ritmo!"},
    arqueologa:{n:"Arqueóloga",f:1,t:s("Rock Ghost Ground"),c:[2,3],a:["Não encoste nisso! Tem três mil anos!","Achei um fóssil. Ele ainda sabe lutar."],w:"Virei peça de museu.",z:"Tem alguma coisa enterrada aqui perto."},
    mergulhadora:{n:"Mergulhadora",f:1,t:s("Water"),c:[2,2],a:["Blub! Blub blub!","Aqui embaixo ninguém escuta você pedir ajuda. Brincadeira! Batalha?"],w:"Blub…",z:"Cuidado com a correnteza."}};
  /* patentes: Peso (soldado) e Contrapeso (oficial). Os Fiéis, que mandam em cada região, ficam em balanca-regras-v8.js */
  const BAL={balancam:{n:"Peso da Balance"},balancaf:{n:"Peso da Balance",f:1},balancax:{n:"Contrapeso da Balance",f:1},balancac:{n:"Contrapeso da Balance"}};
  const BT=s("Dark Poison Steel Psychic Ghost");
  const BSAY={a:["Guarde a bola no chão e se afaste. Você não vai precisar mais dela.","Você anda com eles como se fossem amigos. A Equipe Balance corrige isso.","Todo treinador acha que manda. Pese direito: quem obedece a quem?"],
    x:["Esta região já foi pesada. Falta pesar você.","Eu não discuto com treinador. Eu recolho."],w:["A casca… rachou. Ele está olhando para mim.","Recuar. Não deixem nada escrito.","Você não sabe o que acabou de soltar."],l:["Anotado. Mais um que volta para casa a pé.","O prato desce. Está feito."]};
  const NM=s("Caio Davi Enzo Hugo Igor Joca Levi Mauro Nilo Otto Pedro Raul Saulo Téo Vito Bento Ciro Fausto"),NF=s("Alice Bia Clara Dora Elis Flora Gabi Helena Iara Júlia Lia Maya Nina Olga Paula Rita Sofia Tina");
  /* raids: fortes e já evoluídos, de cada região. O número é a dificuldade em estrelas */
  const RAID={sylphora:["exeggutor 3","leafeon 3","scizor 4","tsareena 4","sceptile 4","gardevoir 4","decidueye 5","tangrowth 4","heracross 4"],
    nerona:["starmie 3","cloyster 3","kingler 3","vaporeon 4","kingdra 4","feraligatr 4","blastoise 4","empoleon 5","primarina 5"],
    altamuralha:["machamp 3","golem 3","rhyperior 5","tyranitar 5","lucario 4","excadrill 4","gigalith 4","steelix 4","hawlucha 3"],
    frostrine:["froslass 3","mamoswine 4","glaceon 4","weavile 4","gengar 4","chandelure 5","baxcalibur 5","avalugg 4","mismagius 3"],
    aelora:["altaria 3","staraptor 4","dragonite 5","noivern 4","togekiss 4","haxorus 5","skarmory 3","hydreigon 5"],
    typhon:["magmortar 4","turtonator 4","houndoom 4","charizard 5","camerupt 3","infernape 4","dragapult 5","coalossal 4"],
    lethe:["krookodile 4","garchomp 5","claydol 3","flygon 4","alakazam 4","cofagrigus 3","hippowdon 4","dusknoir 4"],
    neoastra:["ampharos 4","electivire 4","metagross 5","rotom 3","porygon-z 4","magnezone 4","toxtricity 4","aegislash 5"],
    hydralis:["weezing 4", "nidoking 4", "nidoqueen 4", "crobat 4", "clodsire 3", "overqwil 5"],
    erebos:["umbreon 4", "honchkrow 4", "hydreigon 5", "absol 3", "grimmsnarl 4", "bisharp 4"],
    asphodel:["gengar 4", "trevenant 5", "cofagrigus 3", "chandelure 5", "mismagius 3", "banette 3"],
    oneiros:["alakazam 4", "espeon 4", "gothitelle 4", "bronzong 3", "metagross 5", "slowking 4"],
    drakonthea:["garchomp 5", "haxorus 5", "salamence 5", "dragonite 5", "flygon 4", "tyrantrum 4"],
    charis:["sylveon 4", "togekiss 5", "gardevoir 5", "florges 4", "clefable 4", "granbull 3"],
    chalybe:["steelix 4", "aggron 5", "excadrill 4", "magnezone 4", "lucario 5", "klinklang 3"],
    agon:["machamp 4", "conkeldurr 5", "gallade 5", "breloom 4", "hariyama 3", "mienshao 4"],
    pinaculo:["snorlax 5", "porygon-z 5", "staraptor 4", "ursaring 4", "zangoose 3", "kangaskhan 4"],
    khrysalis:["scizor 5", "heracross 5", "volcarona 5", "pinsir 4", "yanmega 4", "galvantula 3"]};
  const HOUR=36e5,SLOT=2*HOUR,MUL={3:4,4:5.5,5:7},PLATE={3:.2,4:.25,5:.3};
  const hash=(...a)=>{let h=2166136261;for(const c of a.join("|")){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  const at=(L,q)=>L[Math.min(L.length-1,Math.floor(q*L.length))];

  /* ---------- lugares: sorteados uma vez por mapa, sempre em chão aberto ---------- */
  const wild=m=>m.region!=="chale"&&m.kind!=="in";
  /* o quadrado e os 8 em volta são chão livre no mesmo nível: ocupar o do meio nunca fecha a passagem */
  function openAt(m,x,y,w=1){for(let j=-1;j<2;j++)for(let i=-1;i<=w;i++){const a=x+i,b=y+j,k=b*m.w+a;if(a<2||b<3||a>=m.w-2||b>=m.h-2||m.solid[k]||!m.reach[k]||m.stair[k]||m.ledge[k]||m.warps.has(k)||m.acts.has(k)||m.lvl[k]!==m.lvl[y*m.w+x]||m.mat[k]===2)return false;}return true;}
  function decorate(m){
    m.trs=[];m.bals=[];m.stops=[];m.den=null;if(!wild(m))return m;
    const L=[],r=BD.reach,K=(x,y)=>y*m.w+x,far=(P,x,y,d)=>P.every(q=>Math.hypot(q[0]-x,q[1]-y)>=d);
    for(let y=3;y<m.h-2;y++)for(let x=2;x<m.w-2;x++)if(m.reach[K(x,y)]&&openAt(m,x,y))L.push([x,y,hash(m.id,x,y)]);
    L.sort((a,b)=>a[2]-b[2]);
    const W=[...m.warps.keys()].map(k=>[k%m.w,k/m.w|0]),N=m.npcs.map(n=>[n.x,n.y]),I=m.items.map(q=>[q[0],q[1]]),busy=[...N,...I];if(m.boss)busy.push(m.boss);const nearW=(x,y,d)=>W.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<d);
    const road=(x,y)=>{for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)if(m.keep[K(x+i,y+j)]&&m.reach[K(x+i,y+j)])return true;return false;};
    const put=(n,x,y,w,act)=>{m.objs.push({n,x,y});for(let i=0;i<w;i++){const k=K(x+i,y);m.solid[k]=1;m.tall[k]=0;m.reach[k]=0;m.acts.set(k,{...act,x,y});}for(let j=-1;j<2;j++)for(let i=-1;i<=w;i++)m.tall[K(x+i,y+j)]=0;};
    const place=(w,gap,test,ok)=>{const q=L.find(([x,y])=>!m.keep[K(x,y)]&&!m.keep[K(x+w-1,y)]&&m.reach[K(x,y)]&&openAt(m,x,y,w)&&!nearW(x,y,6)&&far(busy,x,y,gap)&&test(x,y));if(q){busy.push([q[0],q[1]]);ok(q[0],q[1]);}return q;};
    // Pokéstops: perto do caminho (cidades têm mais)
    for(let i=0,n=/^(syl|ner)-ginasio$/.test(m.id)?0:m.area?(L.length>1800?2:1):3;i<n;i++)place(1,i?20:7,road,(x,y)=>{put("parada",x,y,1,{t:"stop"});m.stops.push([x,y]);})||place(1,9,()=>true,(x,y)=>{put("parada",x,y,1,{t:"stop"});m.stops.push([x,y]);});
    // toca de raid: uma por área, num canto aberto
    if(m.area&&m.area!=="fundo"&&m.area!=="naufragio")place(3,8,(x,y)=>openAt(m,x,y-1,3)&&openAt(m,x,y-2,3),(x,y)=>{put("covil0",x,y,3,{t:"raid"});m.den=[x,y];});
    // treinadores: longe das portas, olhando para onde alguém passa
    if(m.area){const n=Math.max(2,Math.min(10,Math.round(m.reach.reduce((a,b)=>a+b,0)/430)));
      const faces=(x,y)=>Object.entries(BD.DIRS).map(([d,[a,b]])=>{let c=0,k=0;for(let i=1;i<6;i++){const X=x+a*i,Y=y+b*i;if(!m.reach[K(X,Y)]||m.lvl[K(X,Y)]!==m.lvl[K(x,y)]||m.warps.has(K(X,Y)))break;c++;if(m.keep[K(X,Y)])k++;}return [d,c,k];}).filter(q=>q[1]>=3).sort((a,b)=>b[2]-a[2]||b[1]-a[1]);
      const pick=(P,n,gap,min)=>{for(const [x,y] of L){if(P.length>=n)break;if(m.mat[K(x,y)]===1||!m.reach[K(x,y)]||nearW(x,y,min)||!far(busy,x,y,gap)||!openAt(m,x,y))continue;const F=faces(x,y);if(!F.length)continue;busy.push([x,y]);P.push({x,y,face:F[0][0],look:F.slice(0,3).map(q=>q[0])});}};
      pick(m.trs,n,8,7);if(m.area!=="fundo"&&m.area!=="naufragio")pick(m.bals,3,8,9);}
    return m;
  }
  for(const id of Object.keys(DEF)){const f=DEF[id];if(f.life||id.startsWith("sitio"))continue;DEF[id]=()=>decorate(f());DEF[id].life=1;}

  /* ---------- quem está no mapa agora ---------- */
  const AREA_T={};                     // tipos da área, preenchidos por quem usa
  function classFor(types,q,sea,used={}){if(sea)return "mergulhadora";const E=Object.entries(C).filter(([k,c])=>k!=="mergulhadora"&&(k==="nadadora"||k==="pescador"?types.includes("Water"):k==="esquiadora"?types.includes("Ice"):true)).map(([k,c])=>[k,c.t.some(t=>types.includes(t))?(c.hard?1:4):k==="corredor"||k==="campista"||k==="veterano"?1:.25]).map(([k,w])=>[k,w/(1+3*(used[k]||0))]);let r=q*E.reduce((a,e)=>a+e[1],0);for(const [k,w] of E){r-=w;if(r<=0)return k;}return "campista";}
  /* treinadores do dia (mudam à meia-noite) e capangas da hora (mais à noite) */
  function people(m,{day=0,hour=0,night=false,types=["Normal"],bp=null}={}){
    const o=[],used={};if(!m.trs)return o;const sea=m.mood==="sea";
    m.trs.forEach((p,i)=>{const h=k=>hash(m.id,i,day,k);if(h("on")<.15)return;const k=classFor(types,h("cls"),sea,used),c=C[k],nm=at(c.f?NF:NM,h("nm"));used[k]=(used[k]||0)+1;
      o.push({id:k,x:p.x,y:p.y,face:p.look[Math.floor(h("f")*p.look.length)],look:p.look,say:[c.z],tr:{key:`${m.id}#${i}`,cls:k,name:`${c.n} ${nm}`,types:c.t.filter(t=>types.includes(t)).length?[...new Set([...c.t.filter(t=>types.includes(t)),c.t[0]])]:c.t,n:c.c[0]+Math.floor(h("n")*(c.c[1]-c.c[0]+1)),hard:c.hard||0,say:at(c.a,h("a")),win:c.w,after:c.z}});});
    m.bals.forEach((p,i)=>{const h=k=>hash(m.id,"b"+i,day,hour,k);if(h("on")>(bp==null?night?.7:.12:night?Math.min(.9,bp*1.4):bp))return;const k=h("cls")<.5?"balancam":"balancaf";
      o.push({id:k,x:p.x,y:p.y,face:p.look[0],look:p.look,say:["…"],tr:grunt(k,h,`${m.id}#b${i}`)});});
    return o;
  }
  function grunt(k,h,key){const x=k==="balancax"||k==="balancac";return {key,cls:k,bal:x?2:1,name:BAL[k].n,types:BT,n:x?4:2+(h("n")<.4?1:0),hard:x?3:0,say:at(x?BSAY.x:BSAY.a,h("a")),win:at(BSAY.w,h("w")),after:"…"};}
  /* chance por passo de um Pokéassalto nas áreas */
  const robOdds=tk=>tk==="night"?.004:tk==="dusk"?.0016:.0008;
  /* raid desta hora: mesma para todos. 70% das janelas de 2 horas têm uma */
  function raidOf(m,now=Date.now(),force=false){if(!m?.den||!RAID[m.region])return null;const slot=Math.floor(now/SLOT);if(!force&&hash(m.id,"raid",slot)>.7)return null;const [sp,st]=at(RAID[m.region],hash(m.id,"sp",slot)).split(" ");return {key:`${m.id}:${slot}`,map:m.id,sp,stars:+st,end:(slot+1)*SLOT};}
  const raidHp=(base,stars,n)=>Math.round(base*MUL[stars]*(1+.95*(Math.max(1,Math.min(4,n))-1)));
  /* o treinador enxerga (x,y)? até 5 quadrados em linha reta, sem nada no meio */
  function sees(m,n,x,y,block=()=>false,range=5){const [dx,dy]=BD.DIRS[n.dir||n.face];for(let i=1;i<=range;i++){const X=n.x+dx*i,Y=n.y+dy*i,k=Y*m.w+X;if(X===x&&Y===y)return m.lvl[k]===m.lvl[n.y*m.w+n.x]?i:0;if(X<0||Y<0||X>=m.w||Y>=m.h||m.solid[k]||m.ledge[k]||m.stair[k]||m.lvl[k]!==m.lvl[n.y*m.w+n.x]||block(X,Y))return 0;}return 0;}
  /* cerco: quadrados a 3–5 passos de onde os capangas saem, com o caminho até a vítima */
  function ambush(m,x,y,n=2,block=()=>false,rnd=Math.random){
    const K=(a,b)=>b*m.w+a,prev=new Map([[K(x,y),null]]),q=[[x,y,0]],far=[];
    for(let i=0;i<q.length;i++){const [a,b,d]=q[i];if(d>=3)far.push([a,b,d]);if(d>=5)continue;for(const [i2,j2] of [[0,1],[0,-1],[1,0],[-1,0]]){const u=a+i2,v=b+j2,k=K(u,v);if(prev.has(k)||u<1||v<1||u>=m.w-1||v>=m.h-1||m.solid[k]||m.wet?.[k]||m.ledge[k]||m.stair[k]||m.warps.has(k)||m.lvl[k]!==m.lvl[K(x,y)]||block(u,v))continue;prev.set(k,[a,b]);q.push([u,v,d+1]);}}
    const out=[],ends=new Set();far.sort((a,b)=>b[2]-a[2]||rnd()-.5);
    for(const [a,b] of far){if(out.length>=n)break;const path=[];let c=[a,b];while(c&&!(c[0]===x&&c[1]===y)){path.push(c);c=prev.get(K(c[0],c[1]));}const e=path[path.length-1],k=K(e[0],e[1]);if(ends.has(k)||out.some(o=>o.path[0][0]===a&&o.path[0][1]===b))continue;ends.add(k);out.push({path});}
    return out;
  }
  root.hhWorldLife={CLASSES:C,BAL,BSAY,RAID,SLOT,decorate,people,grunt,robOdds,raidOf,raidHp,PLATE,sees,ambush,hash,openAt};
  if(typeof module!=="undefined")module.exports=root.hhWorldLife;
})(typeof window!=="undefined"?window:globalThis);
