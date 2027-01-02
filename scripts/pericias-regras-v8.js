/* ============================================================
   V8 — Perícias no mundo: as contas, sem tela (tests/pericias.test.cjs).
   A rolagem é a da ficha: d100 contra o atributo; o grau diz quantos dados
   (S 5 … D 1; E rola 3 e vale o pior); crítico é até um quarto do alvo.
   Quem não tem a perícia rola o atributo puro, com um dado.
   ============================================================ */
(function(root){
  "use strict";
  /* n: nome · a: atributo de quem não treinou · s: como ela pode aparecer escrita na ficha · t: tipos de Pokémon que ajudam */
  const P={
    atletismo:{n:"Atletismo",a:"body",s:["atlet","escala","alpin","forca fis","natacao","folego"],t:["Fighting","Rock","Ground"],v:"escalar, empurrar, aguentar"},
    acrobacia:{n:"Acrobacia",a:"body",s:["acrob","salt","pular","pulo","equilib","parkour","agilid","reflex","esquiv","destreza"],t:["Flying","Bug","Electric"],v:"saltar, se equilibrar"},
    furtividade:{n:"Furtividade",a:"body",s:["furtiv","esconde","stealth","sigilo","ladin","sorrat","camufl"],t:["Dark","Ghost"],v:"passar sem ser visto"},
    percepcao:{n:"Percepção",a:"mind",s:["percep","observ","atenc","visao","audicao","sentidos","intuic"],t:["Psychic","Electric","Normal"],v:"notar o que está escondido"},
    investigacao:{n:"Investigação",a:"mind",s:["investig","pesquis","deduc","analis","historia","arqueo"],t:["Psychic","Steel"],v:"ler pistas e lugares"},
    sobrevivencia:{n:"Sobrevivência",a:"mind",s:["sobreviv","rastre","natureza","cacad","orientac","explorac","campismo"],t:["Grass","Ground","Bug","Water"],v:"seguir rastros, se virar no mato"},
    medicina:{n:"Medicina",a:"mind",s:["medicin","socorro","curand","enferm","veterin"],t:["Fairy","Normal","Grass"],v:"tratar ferimentos"},
    adestramento:{n:"Adestramento",a:"presence",s:["adestr","cuidado","cuidar","criac","criador","domar","doma","empatia","pokemon"],t:["Normal","Fairy"],v:"acalmar Pokémon"},
    persuasao:{n:"Persuasão",a:"presence",s:["persua","diplom","labia","carism","negoci","barganh","charme","oratoria"],t:["Fairy","Psychic"],v:"convencer pela conversa"},
    intimidacao:{n:"Intimidação",a:"presence",s:["intimid","ameac","impor"],t:["Dark","Dragon","Fighting"],v:"convencer pelo medo"},
    enganacao:{n:"Enganação",a:"presence",s:["engan","mentir","mentira","blefe","blefar","disfar","atuac"],t:["Dark","Ghost"],v:"mentir sem piscar"},
    ocultismo:{n:"Ocultismo",a:"spirit",s:["ocult","espirit","mistic","paranorm","sensitiv","ritual","mediun"],t:["Ghost","Psychic"],v:"sentir o que não é deste mundo"}
  };
  const DADOS={S:5,A:4,B:3,C:2,D:1,E:3},ORD="EDCBAS",DIF={facil:20,normal:0,dificil:-15,extrema:-30},DN={facil:"Fácil",normal:"",dificil:"Difícil",extrema:"Muito difícil"},AT={life:"Vida",body:"Corpo",mind:"Mente",presence:"Presença",spirit:"Espírito"};
  const nor=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
  const attr=(t,k)=>Math.max(0,Math.trunc(Number(t?.attributes?.[k]||0)));
  /* a perícia da ficha que serve, ou null. "Arremesso de Pokébola" não é Adestramento */
  function acha(t,k){
    const p=P[k];if(!p)return null;const L=(t?.skills||[]).filter(s=>{const n=nor(s?.name);return n&&!(k==="adestramento"&&/arremess|bola|batalha|captur/.test(n))&&(n.includes(nor(p.n))||p.s.some(q=>n.includes(q)));});
    return L.sort((a,b)=>ORD.indexOf(b.grade)-ORD.indexOf(a.grade)||attr(t,b.attribute)-attr(t,a.attribute))[0]||null;
  }
  /* tudo que entra na conta. time: [{nome,tipos,fora}] · bonus: [[texto, valor]] */
  function conta(t,k,{dif="normal",time=[],bonus=[]}={}){
    const p=P[k],s=acha(t,k),grau=s?(DADOS[s.grade]?s.grade:"D"):"",at=s?s.attribute:p.a,base=attr(t,at),partes=[[AT[at]||"Corpo",base]];
    if(DIF[dif])partes.push([DN[dif],DIF[dif]]);const aj=time.find(q=>!q.fora&&(q.tipos||[]).some(x=>p.t.includes(x)));if(aj)partes.push([aj.nome,10]);for(const [n,v] of bonus)if(v)partes.push([n,v]);
    const alvo=Math.max(5,Math.min(95,partes.reduce((a,q)=>a+q[1],0))),dados=grau?DADOS[grau]:1,pior=grau==="E",q=alvo/100;
    return {k,n:p.n,pericia:s?String(s.name):"",grau,dados,pior,alvo,critico:Math.floor(alvo/4),partes,ajuda:aj?.nome||"",chance:Math.round(100*(pior?q**3:1-(1-q)**dados))};
  }
  function rola(c,rnd=Math.random){
    const L=Array.from({length:c.dados},()=>1+Math.floor(rnd()*100)),v=c.pior?Math.max(...L):Math.min(...L);
    return {dados:L,vale:v,r:v<=c.critico?"critico":v<=c.alvo?"sucesso":L.every(x=>x>=96)?"desastre":"falha",ok:v<=c.alvo};
  }
  const API={P,DIF,AT,acha,conta,rola,nor};root.hhPericiasRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
