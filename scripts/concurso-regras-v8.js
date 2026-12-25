/* ============================================================
   V8 — Concursos Pokémon: as regras, sem tela nem rede.
   Três partes: Entrada (condição do Pokémon e roupa), Apelos (5 rodadas de
   golpes) e o Público (perfeitos, shows e palmas). Categoria e papel dos golpes: concurso-dados-v8.js.
   ============================================================ */
(function(root){
  "use strict";
  const D=root.hhConcursoDados||(typeof require==="function"?require("./concurso-dados-v8.js"):{G:{},F:{}});
  const CAT={estilo:{n:"Estilo",k:"e",c:"#e8503c",d:"#8c2430",l:"#ffb09c",s:"spicy",st:"atk"},beleza:{n:"Beleza",k:"b",c:"#4a86e0",d:"#26428c",l:"#b0d4ff",s:"dry",st:"spa"},fofura:{n:"Fofura",k:"f",c:"#f078b0",d:"#983c74",l:"#ffd0e6",s:"sweet",st:"spe"},astucia:{n:"Astúcia",k:"a",c:"#4cb060",d:"#24643c",l:"#bcf0b8",s:"bitter",st:"spd"},forca:{n:"Força",k:"t",c:"#f0b030",d:"#94601c",l:"#ffe8a0",s:"sour",st:"def"}};
  const KS=Object.keys(CAT),byK=Object.fromEntries(KS.map(k=>[CAT[k].k,k]));
  /* vizinhas na roda: ajudam um pouco. As outras duas são opostas e esfriam a plateia */
  const viz=(a,b)=>{const d=Math.abs(KS.indexOf(a)-KS.indexOf(b));return d===0?2:d===1||d===4?1:0;};
  const TIPO={Normal:"fofura",Fire:"beleza",Water:"beleza",Ice:"beleza",Electric:"estilo",Flying:"estilo",Dragon:"estilo",Steel:"estilo",Fairy:"fofura",Grass:"astucia",Psychic:"astucia",Ghost:"astucia",Poison:"astucia",Dark:"astucia",Bug:"astucia",Fighting:"forca",Ground:"forca",Rock:"forca"};
  const PAPEL={g:{n:"Grandioso",d:"Muitos corações, mas cansa: −2 no próximo apelo",v:6},n:{n:"Seguro",d:"Bons corações, sem surpresa",v:4},r:{n:"Ligeiro",d:"+2 se for o primeiro ou o último da rodada",v:3},u:{n:"Anima",d:"Ganha uma estrela: +1 em todos os próximos apelos",v:2},x:{n:"Abala",d:"Tira 2 corações de quem já se apresentou na rodada",v:2},p:{n:"Protege",d:"Ninguém tira seus corações nesta rodada nem na próxima",v:2},c:{n:"Clima",d:"Esquenta a plateia em 2",v:2}};
  const slug=n=>String(n||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’.]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  /* golpe da ficha → categoria, papel e corações. Golpe criado pela mesa usa o tipo e o poder */
  function golpe(m){
    const q=D.G[slug(m.name)],tp=TIPO[m.type]?m.type:"Normal";let k=q&&byK[q[0]],e=q?.[1];
    if(!k)k=TIPO[tp];if(!e){const p=Number(m.power||0),st=/status/i.test(m.category||"")||!p;e=st?"x":p>=100?"g":p<60?"r":"n";}
    return {n:String(m.name||"Struggle").slice(0,30),t:tp,k,e,v:PAPEL[e].v,s:"unxpc".includes(e)&&e!=="n"?1:0};
  }
  const zero=()=>({estilo:0,beleza:0,fofura:0,astucia:0,forca:0,brilho:0});
  const cond=p=>{const o=zero(),c=p?.concurso?.cond||{};for(const k in o)o[k]=Math.max(0,Math.min(100,Math.round(Number(c[k])||0)));return o;};
  /* petiscos: frutas pelo sabor, pratos do Chalé pela receita. gosta/não gosta vem da Nature */
  const PRATO={d_curry:{forca:26},d_mochi:{fofura:26},d_tempura:{estilo:26},d_cha:{beleza:26},d_risoto:{astucia:26},d_torta:{fofura:14,beleza:14},d_moqueca:{estilo:14,forca:14},d_ensopado:{astucia:14,forca:14},d_pao:{estilo:7,beleza:7,fofura:7,astucia:7,forca:7},d_banquete:{estilo:18,beleza:18,fofura:18,astucia:18,forca:18}};
  function ganho(id,mais,menos){const o={},b=D.F[id],p=PRATO[id];if(!b&&!p)return null;KS.forEach((k,i)=>{let v=p?p[k]||0:b[i]?Math.round(b[i]*.4)+1:0;if(!v)return;v*=CAT[k].st===mais?1.25:CAT[k].st===menos?.75:1;o[k]=Math.max(1,Math.round(v));});return o;}
  function come(c,id,mais,menos){const g=ganho(id,mais,menos),o={...zero(),...c};if(!g||o.brilho>=100)return null;for(const k in g)o[k]=Math.min(100,o[k]+g[k]);o.brilho=Math.min(100,o.brilho+(PRATO[id]?3:4));return o;}
  /* Entrada: até 45. roupa = 0..5 */
  const entrada=(c,k,roupa=0)=>{const i=KS.indexOf(k),a=(c[KS[(i+1)%5]]+c[KS[(i+4)%5]])/2;return Math.round(c[k]*.28+a*.07+c.brilho*.05+Math.min(5,roupa));};
  const novo=(k,L)=>({k,r:0,pl:0,ord:L.map((_,i)=>i),P:L.map(q=>({c:{...zero(),...q.c},ent:entrada(q.c,k,q.roupa),h:0,est:0,cansa:0,prot:0,ult:"",pre:"",pub:0}))});
  /* uma rodada. J[i] = {g: golpe, q: 0 errou · 1 bom · 2 perfeito} */
  function rodada(s,J){
    const n=s.P.length,ev=[],feito=[],somas=Array(n).fill(0);
    s.ord.forEach((i,pos)=>{
      const p=s.P[i],{g,q=1}=J[i],a=viz(g.k,s.k),L=[];let h=g.v+q;if(q===2)L.push("Perfeito");
      if(p.cansa){h-=2;L.push("Cansado");p.cansa=0;}
      if(p.est){h+=p.est;}
      if(g.e==="r"&&(pos===0||pos===n-1)){h+=2;L.push(pos?"Fechou a rodada":"Abriu a rodada");}
      if(g.n===p.ult){h-=3;L.push("Repetiu");}
      else if(p.pre&&p.pre===g.t&&"gnr".includes(g.e)){h+=g.v;L.push("Combo");}
      let pl=a===2?1:a===1?0:-1;if(a===2)h+=1;if(g.n===p.ult)pl=-1;if(g.e==="c")pl+=2;
      if(g.e==="u"){p.est=Math.min(3,p.est+1);L.push("Estrela");}if(g.e==="p")p.prot=2;if(g.e==="g")p.cansa=1;
      const tira=[];if(g.e==="x")for(const j of feito)if(!s.P[j].prot){const d=Math.min(2,Math.max(0,somas[j]));if(d){somas[j]-=d;s.P[j].h-=d;tira.push([j,d]);}}
      h=Math.max(0,h);let show=0;s.pl=Math.max(0,Math.min(5,s.pl+pl));if(s.pl>=5&&a===2){show=1;h+=6;s.pl=0;L.push("Show ao vivo");}
      if(q===2)p.pub++;if(show)p.pub+=2;p.h+=h;somas[i]=h;p.pre="upc".includes(g.e)?g.t:"";p.ult=g.n;feito.push(i);ev.push({i,g,q,h,pl:s.pl,show,L,tira,est:p.est});
    });
    for(const p of s.P)if(p.prot)p.prot--;
    s.ord=s.ord.slice().sort((a,b)=>somas[b]-somas[a]||s.P[b].h-s.P[a].h);s.r++;return ev;
  }
  const RODADAS=5,total=p=>p.ent+p.h*2+Math.min(10,p.pub);
  const placar=s=>s.P.map((p,i)=>({i,t:total(p),ent:p.ent,ap:p.h*2,pub:Math.min(10,p.pub)})).sort((a,b)=>b.t-a.t||b.ap-a.ap||a.i-b.i);
  /* categorias de prova: o que os adversários da casa trazem, e o prêmio */
  const RANK=[{n:"Normal",c:[8,24],q:[.35,.12],ai:.25,din:600,m:"#c8885c"},{n:"Super",c:[34,50],q:[.45,.22],ai:.55,din:1400,m:"#c0ccdc"},{n:"Hyper",c:[58,74],q:[.42,.38],ai:.8,din:2800,m:"#f8c840"},{n:"Master",c:[84,100],q:[.32,.58],ai:1,din:6000,m:"#c078f0"}];
  /* adversário da casa: escolhe entre os 4 golpes; quanto mais alto o rank, melhor escolhe */
  function robo(s,i,L,rk,rnd=Math.random){
    const p=s.P[i],R=RANK[rk],u=rnd(),q=u<R.q[1]?2:u<R.q[1]+R.q[0]?1:0;if(rnd()>R.ai){const C=L.filter(g=>g.n!==p.ult);return {g:C[Math.floor(rnd()*C.length)]||L[0],q};}
    const v=g=>{let x=g.v+viz(g.k,s.k)*1.6;if(g.n===p.ult)x-=5;if(p.pre===g.t&&"gnr".includes(g.e))x+=g.v;if(g.e==="u")x+=(RODADAS-1-s.r)*1.1-p.est*1.5;if(g.e==="c")x+=s.pl>=2&&s.pl<=3?2.5:1;if(g.e==="x")x+=s.ord.indexOf(i)*1.1;if(g.e==="g"&&s.r===RODADAS-1)x+=2;return x+rnd()*1.2;};
    return {g:L.slice().sort((a,b)=>v(b)-v(a))[0],q};
  }
  /* rank que o Pokémon pode disputar numa categoria: um acima da fita que já tem */
  const fita=(p,k)=>Math.max(0,Math.min(4,Number(p?.concurso?.fitas?.[k])||0));
  const API={CAT,KS,viz,TIPO,PAPEL,slug,golpe,zero,cond,PRATO,ganho,come,entrada,novo,rodada,RODADAS,total,placar,RANK,robo,fita,frutas:Object.keys(D.F)};
  root.hhConcursoRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
