/* ============================================================
   V8 — Missões do Mestre: modelos prontos, textos e prêmio sugerido. Sem tela.
   ============================================================ */
(function(root){
  "use strict";
  /* [id, nome, figura, etapas] */
  const MOD=[
    ["recado","Levar um recado","falar",[{k:"falar"}]],
    ["pedido","Pedido de item","entregar",[{k:"entregar",s:"oran-berry",n:3}]],
    ["encomenda","Encomenda","entregar",[{k:"entregar",s:"potion",n:2,outro:1}]],
    ["praga","Selvagens demais","vencer",[{k:"vencer",n:5}]],
    ["colecao","Coleção","capturar",[{k:"capturar",n:2}]],
    ["duelo","Duelo","batalhar",[{k:"batalhar",n:2,dif:1}]],
    ["circuito","Circuito de rua","treinador",[{k:"treinador",n:3},{k:"batalhar",n:3,dif:2}]],
    ["perdido","Objeto perdido","achar",[{k:"falar"},{k:"achar",oq:"Medalhão antigo"}]],
    ["misterio","Mistério","teste",[{k:"falar"},{k:"teste",per:"investigacao"},{k:"batalhar",n:2,dif:1,outro:1}]],
    ["resgate","Resgate","ir",[{k:"teste",per:"sobrevivencia"},{k:"teste",per:"medicina"}]],
    ["tesouro","Tesouro","achar",[{k:"ir"},{k:"teste",per:"percepcao"},{k:"achar",oq:"Baú enterrado"}]]];
  const TONS={gentil:"Gentil",bravo:"Bravo",misterio:"Misterioso",medo:"Assustado",brinca:"Brincalhão"};
  const AB={gentil:["Oi! Você parece alguém de confiança.","Com licença, você tem um minuto?"],bravo:["Você aí! É treinador, não é?","Até que enfim apareceu alguém que presta."],misterio:["Eu sabia que você viria.","Fale baixo. Tem gente ouvindo."],medo:["Por favor, me ajude!","Graças a Arceus, alguém!"],brinca:["Ei, ei, ei! Quer ganhar um dinheirinho?","Adivinha quem precisa de um herói hoje?"]};
  const FE={gentil:["Você é muito gentil. Isto é para você.","Nem sei como agradecer. Fique com isto."],bravo:["Hm. Nada mau. Tome.","Fez o que prometeu. Gostei. Toma aqui."],misterio:["Então era verdade. Pegue, e não conte a ninguém.","Está feito. Isto agora é seu."],medo:["Acabou? Acabou mesmo? Obrigado!","Eu já posso dormir de novo. Obrigado!"],brinca:["Sabia! Apostei em você e ganhei! Metade é sua.","Herói confirmado! Aqui está o prêmio."]};
  const ME={gentil:"Sem pressa. Eu espero.",bravo:"Ainda parado aí?",misterio:"Ainda não. Você vai saber quando for a hora.",medo:"Ainda não? Tome cuidado, por favor.",brinca:"O relógio está correndo! Brincadeira. Ou não."};
  const pega=(L,r)=>L[Math.floor(r()*L.length)%L.length];
  /* a frase de cada etapa no pedido. q: {item, lugar, tipo, perigo} nomes já prontos */
  function frase(o,q,i){
    const de=i?"Depois, ":"",M=s=>i?s:s[0].toUpperCase()+s.slice(1),em=o.em?` em ${q.lugar(o.em)}`:"",n=o.npc?.nome,t=o.tipo?` do tipo ${q.tipo(o.tipo)}`:"";
    return de+M({falar:()=>`preciso que você fale com ${n||"uma pessoa"}${em}.`,ir:()=>`vá até ${o.em?q.lugar(o.em):"o lugar que eu marquei"} e veja o que tem lá.`,entregar:()=>n?`leve ${o.n} ${q.item(o.s)} para ${n}${em}.`:`traga ${o.n} ${q.item(o.s)} para mim.`,vencer:()=>o.n>1?`vença ${o.n} Pokémon selvagens${t}. Eles estão assustando todo mundo.`:`vença um Pokémon selvagem${t}.`,capturar:()=>`capture ${o.n>1?o.n+" ":"um "}Pokémon${t}.`,treinador:()=>`vença ${o.n} treinador${o.n>1?"es":""} por aí, para eu ver do que você é capaz.`,batalhar:()=>n?`enfrente ${n}${em}.`:"me vença numa batalha.",achar:()=>`procure: ${o.oq||"o que eu perdi"}. Deve estar${em||" por perto"}.`,teste:()=>({medicina:`cuide de quem se machucou${em}.`,sobrevivencia:`siga os rastros${em}.`,investigacao:`procure pistas${em}.`,percepcao:`olhe bem ao redor${em}.`,ocultismo:`tente sentir o que ronda${em||" aquele lugar"}.`}[o.per]||`dê um jeito na situação${em}.`)}[o.k]());
  }
  const falaE=(o,r=Math.random)=>({falar:pega(["Ah, então foi você que mandaram. Pode dizer que eu entendi.","Recado recebido. Diga que eu agradeço."],r),entregar:"É para mim? Chegou bem na hora!",batalhar:"Quem mandou você vai se arrepender!",achar:"Tem alguma coisa escondida aqui.",teste:({medicina:"Tem alguém machucado aqui.",sobrevivencia:"Há marcas recentes no chão.",investigacao:"Alguém mexeu aqui há pouco tempo.",ocultismo:"O ar fica gelado de repente.",furtividade:"Tem gente vigiando a passagem."})[o.per]||"Isto não vai ser fácil."})[o.k]||"";
  const TIT={falar:o=>o.npc?.nome?`Recado para ${o.npc.nome}`:"Um recado urgente",ir:(o,q)=>o.em?`O que há em ${q.lugar(o.em)}?`:"Lugar marcado",entregar:(o,q)=>o.npc?.nome?`Encomenda para ${o.npc.nome}`:o.s?`Procura-se ${q.item(o.s)}`:"Um pedido",vencer:(o,q)=>o.tipo?`Invasão ${q.tipo(o.tipo)}`:"Selvagens demais",capturar:(o,q)=>o.tipo?`Coleção ${q.tipo(o.tipo)}`:"Coleção incompleta",treinador:()=>"Circuito de rua",batalhar:o=>o.npc?.nome?`O desafio de ${o.npc.nome}`:"Aceita um duelo?",achar:o=>o.oq?`Perdido: ${o.oq}`:"Perdido",teste:o=>({medicina:"Alguém se machucou",sobrevivencia:"Rastros na trilha",investigacao:"Um caso estranho",ocultismo:"Presença estranha"})[o.per]||"Trabalho difícil"};
  /* escreve título, pedido, espera, agradecimento e as falas das etapas. tudo=0 só preenche o que está vazio */
  function escreve(m,tom,q,tudo=1,r=Math.random){
    const E=[m.obj,...(m.mais||[])],T=TONS[tom]?tom:"gentil",p=(k,v)=>{if(tudo||!m[k])m[k]=v;},u=E[E.length-1];
    p("t",TIT[u.k](u,q).slice(0,40));p("fala",[pega(AB[T],r),...E.map((o,i)=>frase(o,q,i))].join("\n").slice(0,600));p("meio",ME[T]);p("fim",pega(FE[T],r));for(const o of E){const f=falaE(o,r);if(f&&(tudo||!o.fala)&&!(["entregar","batalhar"].includes(o.k)&&!o.outro))o.fala=f;}return m;
  }
  /* quanto vale: soma das etapas, em centenas */
  function preco(m){const V={falar:()=>300,ir:()=>300,achar:()=>400,teste:o=>({facil:300,normal:450,dificil:700,extrema:1000})[o.dif]||450,entregar:o=>300+60*(o.n||1),vencer:o=>120*(o.n||1),capturar:o=>300*(o.n||1),treinador:o=>400*(o.n||1),batalhar:o=>(300+250*(o.esp?.length||o.n||2))*[.8,1,1.5][o.dif??1]};const E=[m.obj,...(m.mais||[])],v=E.reduce((a,o)=>a+V[o.k](o),0);return Math.max(300,Math.round(v*(1+.1*(E.length-1))/100)*100);}
  function sugere(m){const v=preco(m);return {pm:v,pi:v>=3000?[{s:"ultra-ball",n:3},{s:"rare-candy",n:1}]:v>=1500?[{s:"great-ball",n:3},{s:"super-potion",n:2}]:v>=700?[{s:"super-potion",n:2}]:[{s:"potion",n:2}]};}
  const API={MOD,TONS,escreve,preco,sugere,frase};root.hhMissoesModelos=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
