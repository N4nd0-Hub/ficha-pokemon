/* ============================================================
   V8 — Equipe Balance: chefes, pistas, documentos e contas. Sem tela (tests/balanca.test.cjs).
   Patentes: Peso (soldado) → Contrapeso (oficial) → Fiel (comanda uma região) → Fundador.
   Mapas em world-maps-balanca.js, jogo em balanca-v8.js.
   ============================================================ */
(function(root){
  "use strict";
  const s=t=>t.split(" ");
  /* onde: mapa da região em que fica o marco escondido. esp: time do chefe, o último é o mais forte */
  const B={
    sylphora:{n:"Thessa Morrow",t:"Fiel de Sylphora",onde:"syl-clareira",base:"Claustro das Raízes",rota:"Trilha Apagada",tp:s("Grass Poison"),esp:s("gloom roselia croagunk shroomish amoonguss"),
      oi:["Esta floresta obedece a Pokémon desde o primeiro dia. Ninguém nunca perguntou se as pessoas queriam.","Eu dei veneno às raízes. Devagar. Elas pararam de crescer para onde queriam e passaram a crescer para onde eu mando."],cai:["As raízes… soltaram.","O Fundador vai saber o seu nome antes do fim do dia."],
      docs:[["Registro do Claustro, primeira folha.","“A Dark Ball não prende o Pokémon. Ela vira o que há dentro dele. O que era carinho vira fome.”"],["Ordem de serviço.","“Comecem pelos Pokémon de companhia. Um treinador que tem medo do próprio Pokémon larga a bola sozinho.”"],["Bilhete dobrado, letra apressada.","“Meu Oddish não me reconhece. Pedi para desfazer. Disseram que não existe desfazer.”"]]},
    nerona:{n:"Corvane Drael",t:"Fiel de Nerona",onde:"ner-falesias",base:"Doca Cega",rota:"Costa sem Farol",tp:s("Water Dark"),esp:s("carvanha qwilfish corphish tentacool sharpedo"),
      oi:["Meu navio afundou com quarenta pessoas porque um Gyarados estava de mau humor.","Chamaram de natureza. Eu chamo de dívida. E vim cobrar."],cai:["Mais um naufrágio. Estou acostumado.","Você acha que isto era a frota? Isto era um bote."],
      docs:[["Manifesto de carga.","“Trinta e dois tambores do rio. Não abrir. Não tocar. Não ouvir.”"],["Diário de bordo.","“O líquido não reflete quem olha para ele. Reflete alguém parecido, e esse alguém sorri.”"],["Carta com o selo do prumo.","“Corvane: o mar é só o caminho. O rio que interessa não aparece em mapa nenhum. Ele corre por baixo do mundo.”"]]},
    altamuralha:{n:"Magnar Osk",t:"Fiel de Altamuralha",onde:"alta-vale",base:"Fundição do Peso Morto",rota:"Passo dos Trilhos",tp:s("Rock Steel Ground"),esp:s("graveler lairon krokorok pawniard excadrill"),
      oi:["Trinta anos quebrando pedra. Um Onix passa e derruba em um dia o que a gente ergueu em dez.","Aqui embaixo a conta é outra. Aqui eles carregam, e nós mandamos."],cai:["Pesado. Você bate pesado.","Some daqui antes que o teto lembre de cair."],
      docs:[["Quadro de produção.","“Meta: duzentas cascas por noite. As cascas saem daqui vazias. O resto é com os Fiéis do norte.”"],["Relatório de acidente.","“Um Machoke marcado parou no meio do turno e ficou olhando a saída. Não atacou ninguém. Foi recolhido mesmo assim.”"],["Discurso copiado à mão.","“Ajoelharam-nos diante de uma estátua e chamaram isso de fé. A balança só fica de pé se alguém puser a mão no prato.”"]]},
    frostrine:{n:"Isolde Varr",t:"Fiel de Frostrine",onde:"frost-floresta",base:"Ossuário Branco",rota:"Vala do Vento Morto",tp:s("Ice Ghost"),esp:s("dusclops glalie cryogonal sneasel mamoswine"),
      oi:["Uma cidade inteira morreu por rezar para quem não respondeu. Vim estudar o silêncio.","Não se mexa muito. O gelo aqui aprende."],cai:["Interessante. Você ainda está quente.","Anote: a dor também é um dado."],
      docs:[["Caderno de campo.","“As ruínas provam o que o Fundador diz. Pediram ajuda a Arceus durante três noites. Na quarta não havia mais quem pedisse.”"],["Tabela de ensaios.","“O rio congela, mas continua correndo por dentro. Um Pokémon marcado no frio esquece o dono na metade do tempo.”"],["Folha rasgada.","“O Fundador esteve aqui antes de haver Equipe. Ficou uma hora parado na capela. Saiu e disse: então ninguém está cuidando.”"]]},
    aelora:{n:"Seraphin Vane",t:"Fiel de Aelora",onde:"ael-escarpas",base:"Observatório Invertido",rota:"Cornija Proibida",tp:s("Dragon Flying Dark"),esp:s("skarmory honchkrow druddigon noivern salamence"),
      oi:["Daqui de cima dá para ver o tamanho da mentira.","Dragões no céu, gente no chão, e todos achando normal."],cai:["Então é assim que se vê de baixo.","Aproveite a altura. Ela não dura."],
      docs:[["Carta celeste com anotações.","“Cada estrela é um mundo. Cada mundo tem um festival. Cada festival termina com alguém de joelhos.”"],["Instrução reservada.","“Quem vence a coroa ganha um pedido. Ninguém nunca perguntou por que só um.”"],["Página solta.","“A arma não é a bola. A bola é o treino. O dia que importa tem um alvo só.”"]]},
    typhon:{n:"Ignar Kess",t:"Fiel de Typhon",onde:"typ-encostas",base:"Altar da Cinza",rota:"Caminho das Brasas Frias",tp:s("Fire Ghost Dark"),esp:s("houndoom torkoal chandelure magmortar volcarona"),
      oi:["Fui sacerdote. Acendi esta chama por vinte anos.","No dia em que a montanha desceu, rezei mais alto. Só isso. Rezei mais alto."],cai:["Ainda queima. Depois de tudo, ainda queima.","Apague a luz quando sair."],
      docs:[["Livro de orações riscado.","Em todas as páginas a mesma palavra foi trocada. Onde havia “obedecer”, agora está “pesar”."],["Receita da têmpera.","“A casca vai ao fogo, o rio vai à casca. Nunca o contrário. Perdemos uma ala inteira pelo contrário.”"],["Confissão sem assinatura.","“Ele me perguntou o que eu faria se pudesse devolver a pergunta a Deus. Entreguei o hábito naquela noite.”"]]},
    lethe:{n:"Zahra Nemes",t:"Fiel de Lethe",onde:"let-tempestades",base:"Casa das Areias Contadas",rota:"Leito Seco",tp:s("Ground Psychic Ghost"),esp:s("sigilyph cofagrigus drapion krookodile hippowdon"),
      oi:["Este deserto come nomes. Eu guardo uma lista.","Todos os que os Pokémon enterraram aqui. Quer ouvir? Temos tempo."],cai:["Ponha o seu na lista, então. Do lado dos que voltaram.","O rio tem a mesma água para todos."],
      docs:[["Inscrição traduzida.","“Há um rio que corre ao avesso. Quem bebe dele faz o contrário do que é.”"],["Nota de tradução.","“O guardião do avesso foi expulso pelo próprio pai. O Fundador riu quando leu. Foi a única vez.”"],["Inventário.","“Falta um tambor. Falta também o homem que o vigiava. A cama dele está feita, e as botas estão viradas ao contrário.”"]]},
    neoastra:{n:"Dr. Lucian Hale",t:"Fiel de Neo Astra",onde:"neo-porto",base:"Setor Zero",rota:"Linha Desativada",tp:s("Electric Steel Psychic"),esp:s("magnezone electivire porygon-z klinklang metagross"),
      oi:["Você derrubou amostras. Parabéns. Eu tenho os dados delas.","Medi a vontade de um Pokémon. É um número. Números a gente muda."],cai:["Resultado fora da curva. Isso é… você é um erro lindo.","Ele já está no lugar onde precisa estar. Vocês são o barulho."],
      docs:[["Ata de reunião.","“O Fundador veio como todos vieram: convidado, com um time e uma medalha. Foi o único que leu as letras miúdas.”"],["Projeto cancelado.","“Versão final da casca: aguenta qualquer alvo conhecido. Falta testar no desconhecido.”"],["Último despacho.","“Fiéis: segurem as regiões o tempo que puderem. Não esperem reforço. A balança vai cair de uma vez só.”"]]}
  };
  const REGS=Object.keys(B),PISTAS=3;
  /* de que lado do mapa está o marco */
  /* onde o marco fica: o canto mais longe das saídas, fora das trilhas e longe da borda, onde a câmera para.
     Nunca fecha passagem: as 8 casas em volta são chão livre no mesmo nível. Se o mapa for apertado, afrouxa aos poucos. */
  function ponto(m){
    const w=m.w,K=(x,y)=>y*w+x,ws=[...m.warps.keys()].map(k=>[k%w,k/w|0]),oc=[m.npcs,m.trs,m.stops,m.bals].flatMap(L=>(L||[]).map(n=>n.x!=null?[n.x,n.y]:n));if(m.boss)oc.push(m.boss);
    const n={};for(let k=0;k<m.mat.length;k++)if(m.reach[k])n[m.mat[k]]=(n[m.mat[k]]||0)+1;const comum=Object.keys(n).map(Number).sort((a,b)=>n[b]-n[a]);
    for(const [raio,borda,mats] of [[2,1,1],[1,1,1],[1,1,2],[1,1,99],[1,0,99]]){
      let b=null;const ok=comum.slice(0,mats);
      for(let y=borda?20:6;y<m.h-(borda?12:6);y++)for(let x=borda?12:5;x<w-(borda?12:5);x++){
        let bom=1;for(let j=-raio;j<=raio&&bom;j++)for(let i=-raio;i<=raio;i++){const k=K(x+i,y+j);if(m.solid[k]||!m.reach[k]||m.tall[k]||m.stair[k]||m.ledge[k]||m.acts.has(k)||m.warps.has(k)||m.lvl[k]!==m.lvl[K(x,y)]||!ok.includes(m.mat[k])){bom=0;break;}}
        if(!bom||oc.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<5))continue;const d=Math.min(...ws.map(q=>Math.hypot(q[0]-x,q[1]-y)));if(!b||d>b[2])b=[x,y,d];}
      if(b)return b.slice(0,2);}
    return null;
  }
  const lado=(m,[x,y])=>{const a=x/m.w,b=y/m.h,v=b<.38?"n":b>.62?"s":"",h=a<.38?"o":a>.62?"l":"";return {"":"no meio",n:"no norte",s:"no sul",o:"no oeste",l:"no leste",no:"no noroeste",nl:"no nordeste",so:"no sudoeste",sl:"no sudeste"}[v+h];};
  /* as três pistas, da mais vaga à exata */
  const pista=(reg,k,m,p)=>k===0?`A base fica em algum lugar de ${m.name}.`:k===1?`Procure ${lado(m,p)} de ${m.name}.`:`O marco tem a forma de uma agulha de pedra preta. Ele abre a ${B[reg].rota}.`;
  /* estado de uma região na ficha: world.bl[reg] */
  const novo=()=>({p:0,g:{},ok:0,docs:{},rota:{fora:{}},base:{fora:{},maq:{},jau:{}}});
  const normal=q=>{const n=novo();q=q&&typeof q==="object"?q:n;for(const k of ["g","docs","rota","base"])q[k]=q[k]&&typeof q[k]==="object"?q[k]:n[k];for(const [a,b] of [["rota","fora"],["base","fora"],["base","maq"],["base","jau"]])q[a][b]=q[a][b]&&typeof q[a][b]==="object"?q[a][b]:{};q.p=Math.max(0,Math.min(PISTAS,Number(q.p)||0));return q;};
  const nn=o=>Object.keys(o||{}).length;
  /* influência, de 100 a 0: pistas 24, membros 46, forjas 15, chefe 15. total: {rota, base} membros sem contar o chefe */
  function influencia(q,total={rota:6,base:8}){if(q.ok)return 0;const t=total.rota+total.base,f=Math.min(t,nn(q.rota.fora)+nn(q.base.fora));return Math.max(1,Math.round(100-q.p*8-46*f/t-5*Math.min(3,nn(q.base.maq))));}
  /* forja parada tira 1 de Level do time do chefe */
  const nivelChefe=(media,lv,maq)=>Math.max(lv[0]+1,Math.min(lv[1]+5,media+3))-Math.min(3,maq);
  const premio=(lv)=>({g:Math.round((2500+lv[1]*220)/500)*500,i:[["ultra-ball",10],["rare-candy",5],["max-revive",2]]});
  const FALA={Peso:{a:["Guarde a bola no chão e se afaste. Você não vai precisar mais dela.","A Equipe Balance agradece a sua entrega. Voluntária ou não.","Um treinador a menos. Um prato mais leve."],w:["A casca… rachou. Ele está olhando para mim.","Você não sabe o que acabou de soltar.","Recuar. Agora. Não deixem nada escrito."],l:["Anotado. Mais um que volta para casa a pé.","Você vai agradecer quando eles pararem de mandar."]},
    Contrapeso:{a:["Você chegou longe para alguém que ninguém convidou.","Eu não recuo. É para isso que existe um Contrapeso."],w:["Leve a chave. Não muda o que já foi pesado.","O Fiel vai corrigir isto pessoalmente."],l:["O prato desce.","Tirem daqui. Sem barulho."]}};
  const API={B,REGS,PISTAS,FALA,lado,ponto,pista,novo,normal,influencia,nivelChefe,premio,nn};root.hhBalancaRegras=API;if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
