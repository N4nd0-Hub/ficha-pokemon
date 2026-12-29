/* ============================================================
   V8 — Arkadora viva: quem mora lá, as crianças correndo, os rebanhos, as lojas
   e as missões. sitio-v8.js chama hhCidade(ctx) e repassa conversa, toque e tempo.
   Números e textos das missões: cidade-dados-v8.js. Mapa: world-maps-arkadora.js.
   ============================================================ */
(function(){
  "use strict";
  const D=window.hhCidadeDados,MP=window.hhArkadora,BD=window.hhWorldBuilder;if(!D||!MP||!BD)return;
  window.hhCidade=X=>{
    const {W,A,S,ui,esc,toast,sfx,save,trainer,money,modal,closeModal,hud,ico,itemImg,change,dayN,today,h2,pick,nmOf,okItem,syncRes}=X,T=24,AT=window.hhWorldAtlas;
    const aqui=()=>W().cur?.id===MP.C,naCidade=()=>/^sitio-ark/.test(W().cur?.id||"");
    /* ---------- o que cada treinador já fez aqui ---------- */
    function eu(){const t=trainer(),q=t.arkadora=t.arkadora&&typeof t.arkadora==="object"?t.arkadora:{};q.e=Number(q.e)||0;q.m=q.m||{};if(q.d?.d!==today())q.d={d:today(),b:{},v:{},r:{}};return q;}
    const nv=()=>D.nivel(eu().e),MI=id=>D.MISSOES.find(q=>q.id===id),est=id=>eu().m[id]||null,feita=id=>est(id)?.s===2,ativa=id=>est(id)?.s===1;
    const nome=id=>MP.GENTE.find(q=>q[0]===id)?.[1]||MP.CRIANCAS.find(q=>q[0]===id)?.[1]||({callista:"Callista",irene:"Irene",orion:"Orion",orestes:"Orestes",melina:"Melina",eudora:"Eudora",clio:"Clio"})[id]||id;
    const pode=q=>!est(q.id)&&eu().e>=q.e&&(!q.pede||feita(q.pede));
    const tem=k=>k.startsWith("s:")?Number(S.store[k.slice(2)]||0):A().ownQ(k),nomeK=k=>k.startsWith("s:")?nmOf(k.slice(2)):A().itemName(k),arte=(k,z=34)=>k.startsWith("s:")?ico("ic_"+k.slice(2),z):`<img src="${esc(A().itemSprite(k))}" alt="" width="${z}" height="${z}">`;
    const custo=q=>[...Object.entries(q.casa||{}).map(([k,n])=>["s:"+k,n]),...(q.leva||[])];
    const RECADO=()=>D.diarias(dayN(),h2);
    /* quanto já andou: [feito, total] */
    function passo(q,p){if(q.fala)return [q.fala.filter(k=>p.includes(k)).length,q.fala.length];if(q.acha)return [p.length,q.acha.at.length];if(q.bicho)return [p.length,1];if(q.pega)return [Math.min(q.pega,p.length),q.pega];if(q.mimo)return [Math.min(q.mimo[1],p.length),q.mimo[1]];const c=custo(q);return [c.filter(([k,n])=>tem(k)>=n).length,c.length];}
    const pronta=(q,p)=>{const [a,b]=passo(q,p);return a>=b;};
    const recP=i=>eu().d.r[i]=eu().d.r[i]||{p:[]};
    const grava=()=>{save();hud();};
    function anda(id,k,txt){const m=est(id);if(!m||m.p.includes(k))return false;m.p.push(k);grava();const q=MI(id),[a,b]=passo(q,m.p);if(txt)W().call(`<b>${esc(q.n)}</b> ${a}/${b}${a>=b?`. Volte a falar com ${esc(nome(q.de))}.`:""}`,"",null,5000);return true;}
    function andaDia(tipo,k){RECADO().forEach(q=>{if(!q[tipo])return;const m=recP(q.i);if(m.s||m.p.includes(k)||tipo==="fala"&&!q.fala.includes(k)||tipo==="mimo"&&!String(k).startsWith("cid:"+q.mimo[0]))return;if(pronta(q,m.p))return;m.p.push(k);grava();const [a,b]=passo(q,m.p);W().call(`Recado do dia: ${a}/${b}${a>=b?". Receba no mural da praça.":""}`,"",null,4500);});}
    async function paga(L){const st={};for(const [k,n] of L){if(tem(k)<n){toast(`Falta ${nomeK(k)}: você tem ${tem(k)} de ${n}.`);return false;}if(k.startsWith("s:"))st[k.slice(2)]=-n;}
      if(Object.keys(st).length&&!await change({},st)){return false;}for(const [k,n] of L)if(!k.startsWith("s:"))A().spendItem(k,n);save();return true;}
    function estima(n){const q=eu(),a=nv();q.e+=n;const b=nv();grava();if(b>a)setTimeout(()=>{sfx("level");W().call(`Agora você é <b>${esc(D.NIVEL[b].n)}</b> em Arkadora: ${Math.round(D.NIVEL[b].d*100)}% de desconto nas lojas.`,"",null,9000);},900);}
    async function entrega(q){
      const m=est(q.id);if(!m||m.s!==1||!pronta(q,m.p)||ui.arkOc)return;ui.arkOc=1;const c=custo(q),ok=!c.length||await paga(c);ui.arkOc=0;if(!ok)return;
      m.s=2;m.p=[];trainer().money=money()+q.p.g;const I=q.p.i.filter(([k])=>okItem(k));for(const [k,n] of I)A().give(k,n);save();estima(q.p.e);
      W().say(nome(q.de),q.fim,()=>{sfx("level");W().emote("😄");W().got(I[0]?itemImg(I[0][0]):null,[`Você recebeu ₽ ${q.p.g.toLocaleString("pt-BR")}${I.map(([k,n])=>`, ${A().itemName(k)} ×${n}`).join("")}.`]);syncRes();});
    }
    function aceita(q){eu().m[q.id]={s:1,p:[]};grava();sfx("page");syncRes();W().call(`Nova missão: <b>${esc(q.n)}</b>. ${esc(q.on)}`,"",null,8000);if(q.pega)for(const n of W().people?.()||[])if(n.kid)n.pausa=0;}

    /* ---------- conversa ---------- */
    const PAPO={
      evander:["O relógio da torre atrasa sete minutos. Eu também.","O touro da praça se chama Aristo. Fundou a cidade, segundo ele.","Prefeito de cidade pequena também varre a praça."],damon:["Tauros não é bravo. Tauros é sincero.","Se um deles abaixar a cabeça, você sai da frente. Simples.","Dez Tauros, uma cerca. A cerca está perdendo."],
      dafne:["As Miltank só dão leite se eu cantar. E eu canto mal.","Chapéu eu perco todo dia. Por isso as tranças."],corin:["Pode atravessar o trigo. Só não pode dormir nele.","Vai chover. Meu joelho nunca erra. …Quase nunca."],silas:["Sento neste banco desde antes do banco.","No meu tempo a praça era um pasto. O pasto era melhor de sentar."],
      thalia:["Hoje a aula foi sobre tipos. Metade da turma escolheu Fire. A outra, dormir.","Se vir o Niko, diga que a lição não sumiu sozinha."],nikos:["Eu conserto, o Damon quebra. É um bom emprego.","Aquela caixa-d'água tem mais remendo do que caixa."],febe:["Tosquia é só na primavera. No inverno a lã é delas.","Mareep dorme contando gente."],linus:["Torchic cisca, Torchic corre, Torchic põe fogo no feno. Rotina.","Cuidado onde pisa. Sério."],
      ione:["Ponyta escolhe quem monta. Eu fui escolhida duas vezes.","O morro do moinho é o melhor lugar para ver o sol cair."],melina:["Prove o leite antes de falar do preço."],callista:["Cliente bom é o que volta com a carroça."],irene:["Fruta amassada eu dou para os Torchic. Eles não reclamam."],orion:["Meu pai fazia sela para Tauros. Nenhum Tauros aceitou."],orestes:["Aquele vaso? Não encoste. Não respire perto."],
      halia:["Os quartos têm vista para a praça. E para o touro. O touro vê você também."],clio:["O mural da praça tem três recados novos por dia.","O prefeito está lá fora. Ele está sempre lá fora."],
      leo:["Aposto que você não me alcança!"],mia:["O Theo trapaceia. Ele conta até sete e fala que é dez."],theo:["Dez! Já contei, juro!"],zoe:["Quando eu crescer, vou ser prefeita. Ou uma Ponyta."],niko:["Lição? Que lição?"],kira:["O recorde da volta na praça é meu. Doze segundos!"]};
    const vez={};
    function fala(n){const L=PAPO[n.ark];if(!L)return n.say;vez[n.ark]=((vez[n.ark]??-1)+1)%L.length;return [L[vez[n.ark]]];}
    const lojaDe=id=>Object.keys(D.LOJAS).find(k=>D.LOJAS[k].de===id);
    function talk(n){
      const id=n.ark;if(!id||!naCidade())return false;const nm=n.nm||nome(id),loja=lojaDe(id);
      if(n.kid)toca(n);andaDia("fala",id);
      // recado para esta pessoa
      const r=D.MISSOES.find(q=>ativa(q.id)&&q.fala?.includes(id)&&!est(q.id).p.includes(id));
      if(r){W().say(nm,r.alvo?.[id]||["O Evander mandou um abraço? Devolva em dobro.",pick(["Volte sempre que precisar.","Aqui você está em casa."])],()=>anda(r.id,id,1));return true;}
      const p=D.MISSOES.find(q=>q.de===id&&ativa(q.id)&&pronta(q,est(q.id).p));
      if(p){const c=custo(p);if(!c.length){entrega(p);return true;}W().say(nm,[`Você trouxe ${c.map(([k,q])=>`${q} de ${nomeK(k)}`).join(", ")}?`],v=>{if(v==="y")entrega(p);},[["y","Entregar"],["n","Agora não"]]);return true;}
      const nova=D.MISSOES.find(q=>q.de===id&&pode(q)),meio=D.MISSOES.find(q=>q.de===id&&ativa(q.id));
      const O=[];if(nova)O.push(["m","Posso ajudar?"]);if(meio)O.push(["q","Sobre a missão"]);if(loja)O.push(["l","Ver a loja"]);
      if(!O.length){W().say(nm,fala(n));return true;}
      W().say(nm,loja?[pick(D.LOJAS[loja].oi)]:nova?["Ei, você! Tem um minuto?"]:fala(n),v=>{
        if(v==="l")abre(loja);else if(v==="q")W().say(nm,[meio.on]);
        else if(v==="m")W().say(nm,nova.tx,z=>{if(z==="y")aceita(nova);},[["y","Pode deixar"],["n","Agora não"]]);},[...O,["n","Tchau"]]);
      return true;
    }
    /* o sinal em cima da cabeça */
    function sinal(id){if(D.MISSOES.some(q=>ativa(q.id)&&(q.de===id&&pronta(q,est(q.id).p)||q.fala?.includes(id)&&!est(q.id).p.includes(id))))return "?";return D.MISSOES.some(q=>q.de===id&&pode(q))?"!":"";}

    /* ---------- crianças ---------- */
    const pegando=()=>D.MISSOES.some(q=>q.pega&&ativa(q.id)&&!pronta(q,est(q.id).p))||RECADO().some(q=>q.pega&&!recP(q.i).s&&recP(q.i).p.length&&!pronta(q,recP(q.i).p));
    const presa=n=>n.solta>rel;
    let rel=0,vai_=0;
    function toca(n){if(presa(n))return;n.solta=rel+6;const m=D.MISSOES.find(q=>q.pega&&ativa(q.id)&&n.ark!==q.de&&!pronta(q,est(q.id).p));if(m&&anda(m.id,n.ark,1)){sfx("coin");W().emote("😄");}andaDia("pega",n.ark);}
    /* caminho a pé dentro da área da brincadeira, desviando de quem está parado */
    const AREA=[34,37,82,62];
    function rota(m,n,x,y,max=700){const w=m.w,k0=n.y*w+n.x,fim=y*w+x;if(k0===fim)return null;const P=W().pos,gente=new Set((W().people?.()||[]).filter(q=>q!==n&&!q.path&&!q.mv).map(q=>q.y*w+q.x));if(P)gente.add(P.y*w+P.x);const de=new Map([[k0,-1]]),F=[k0];
      for(let i=0;i<F.length&&i<max;i++){const k=F[i],a=k%w,b=k/w|0;for(const d of ["left","right","up","down"]){const q=BD.canGo(m,a,b,d);if(!q||q.warp||q.hop)continue;const z=q.y*w+q.x;if(de.has(z)||m.warps.has(z)||gente.has(z)||q.x<AREA[0]||q.y<AREA[1]||q.x>AREA[2]||q.y>AREA[3])continue;de.set(z,k);if(z===fim){const L=[];for(let c=z;c!==k0;c=de.get(c))L.unshift([c%w,c/w|0]);return L;}F.push(z);}}return null;}
    const lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    function criancas(dt,m){
      const L=(W().people?.()||[]).filter(n=>n.kid);if(!L.length||W().talking)return;const P=W().pos,cace=pegando();
      if(cace&&P)for(const n of L)if(!presa(n)&&Math.abs(n.px/T-P.x)+Math.abs(n.py/T-P.y)<1.35)toca(n);
      if(lite()&&!cace)return;
      vai_-=dt;for(const n of L){if(n.path||n.mv)continue;n.pausa=(n.pausa??Math.random()*2)-dt;if(n.pausa>0||presa(n)&&n.solta-rel>3.5||vai_>0)continue;
        const perto=P&&Math.abs(n.x-P.x)+Math.abs(n.y-P.y)<9,foge=cace&&perto;let alvo=null;
        if(!foge&&Math.random()<.4){const o=pick(L.filter(q=>q!==n));if(o&&Math.abs(o.x-n.x)+Math.abs(o.y-n.y)<22)alvo=[[o.x+1,o.y],[o.x-1,o.y],[o.x,o.y+1]].find(([x,y])=>!m.solid[y*m.w+x]);}   // corre atrás de alguém
        let r=alvo&&rota(m,n,...alvo);
        for(let i=0;i<(foge?10:6)&&!r;i++){const x=n.x+Math.round((Math.random()-.5)*22),y=n.y+Math.round((Math.random()-.5)*16);if(x<AREA[0]||y<AREA[1]||x>AREA[2]||y>AREA[3]||m.solid[y*m.w+x]||foge&&Math.abs(x-P.x)+Math.abs(y-P.y)<9)continue;r=rota(m,n,x,y);}
        vai_=.12;if(r){W().march(n,r.slice(0,foge?16:22),()=>{n.pausa=foge?.7+Math.random()*.9:.6+Math.random()*2.6;},true);}else n.pausa=1;}
    }

    /* ---------- rebanhos ---------- */
    const SP=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
    const REB=[["tauros",128,"Tauros",["Normal"],9,["Trovão","Barão","Relâmpago","Zeca","Fumaça","Dengo","Coice","Mocotó","Sereno"]],["tauros",626,"Bouffalant",["Normal"],1,["Penteado"]],["tauros",507,"Herdier",["Normal"],1,["Capitão"]],["miltank",241,"Miltank",["Normal"],5,["Mimosa","Estrela","Pintada","Rosinha","Condessa"]],["mareep",179,"Mareep",["Electric"],5,["Faísca","Algodão","Novelo","Nuvem","Pompom"]],["mareep",831,"Wooloo",["Normal"],2,["Rolinho","Bolinha"]],
      ["ponyta",77,"Ponyta",["Fire"],2,["Brasa","Cometa"]],["ponyta",749,"Mudbray",["Ground"],1,["Teimoso"]],["torchic",255,"Torchic",["Fire"],4,["Pinga","Cisco","Pimenta","Gema"]],["torchic",83,"Farfetch'd",["Normal"],1,["Doutor"]]];
    /* fora dos pastos: [id, espécie, tipos, nome, x, y, raio] */
    const SOLTOS=[[415,"Combee",["Bug"],"Zumbi",57,18,3],[415,"Combee",["Bug"],"Doce",60,17,3],[54,"Psyduck",["Water"],"Bento",50,29,2],[580,"Ducklett",["Water"],"Pato",64,28,2],[672,"Skiddo",["Grass"],"Folhinha",41,33,4],[133,"Eevee",["Normal"],"Biscoito",48,45,5]];
    function rebanho(){
      if(!aqui())return [];const o=[],n={};
      for(const [k,id,sp,types,q,nms] of REB)for(let i=0;i<q;i++){const [x0,y0,x1,y1]=MP.PASTO[k],j=n[k]=(n[k]||0)+1,x=Math.round(x0+1+h2(j,id,3)*(x1-x0-2)),y=Math.round(y0+1+h2(j,id,4)*(y1-y0-2));o.push({key:`cid:${k}:${id}:${i}`,name:nms[i],species:sp,types,img:SP(id),owner:"",cid:1,casa:[MP.C,x,y,6,"",[x0,y0,x1,y1]]});}
      SOLTOS.forEach(([id,sp,types,nm,x,y,r],i)=>o.push({key:`cid:solto:${id}:${i}`,name:nm,species:sp,types,img:SP(id),owner:"",cid:1,casa:[MP.C,x,y,r,"",[x-r,y-r,x+r,y+r]]}));
      const f=feita("touro")||est("touro")?.p.length;o.push(f||!ativa("touro")&&!feita("touro")?null:{key:"cid:fujao",name:"Bravo",species:"Tauros",types:["Normal"],img:SP(128),owner:"",cid:1,casa:[MP.C,...FUGA,1,"",[FUGA[0]-1,FUGA[1]-1,FUGA[0]+1,FUGA[1]]]});
      if(f)o.push({key:"cid:tauros:128:bravo",name:"Bravo",species:"Tauros",types:["Normal"],img:SP(128),owner:"",cid:1,casa:[MP.C,96,31,6,"",MP.PASTO.tauros]});
      return o.filter(Boolean);
    }
    const FUGA=[11,25];
    /* toque num Pokémon da cidade: o fujão tem conversa própria */
    function pet(q){if(q.key!=="cid:fujao")return false;W().say("Bravo",["Bravo está parado no alto do morro, de olho no moinho.","Ele bufa. Depois olha para o rancho. Depois para você."],v=>{if(v!=="y"){W().say("",["Bravo finge que não ouviu."]);return;}sfx("heal");X.faz(q,"feliz");X.emo(q,"nota");setTimeout(()=>{anda("touro","ok",1);syncRes();W().say("",["Bravo desceu o morro a galope, direto para o pasto!"]);},1100);},[["y","Vamos para casa?"],["n","Deixar quieto"]]);return true;}
    function carinho(q){if(!q.key?.startsWith("cid:"))return;const m=D.MISSOES.find(z=>z.mimo&&ativa(z.id)&&q.key.startsWith("cid:"+z.mimo[0])&&!pronta(z,est(z.id).p));if(m)anda(m.id,q.key,1);andaDia("mimo",q.key);}

    /* ---------- coisas perdidas no chão ---------- */
    const perdidos=()=>aqui()?D.MISSOES.filter(q=>q.acha&&ativa(q.id)).flatMap(q=>q.acha.at.map((p,i)=>({q,i,x:p[0],y:p[1],s:q.acha.s})).filter(o=>!est(q.id).p.includes("a"+o.i))):[];
    const perdido=(x,y)=>perdidos().find(o=>o.x===x&&o.y===y);
    function pega(x,y){const o=perdido(x,y);if(!o)return false;W().swing("mao",()=>{sfx("coin");W().got(null,[`Você achou ${o.q.acha.n}!`]);anda(o.q.id,"a"+o.i,1);});return true;}
    function act(a,x,y){
      const k=a.k,diz=(n,L)=>W().say(n,[].concat(L));
      if(k==="mural"){mural();return true;}
      if(k==="fonte")X.daily("arkfonte",ok=>{ok();X.noise("water");X.dust(x,y,X.DUST.water,10,40);A().feed(2);W().emote("😄");diz("",["Plim! A moeda fez três voltas antes de afundar. Felicidade +2 para o seu time."]);},"A moeda de hoje ainda brilha no fundo.");
      else if(k==="touro")diz("Aristo",["“A Aristo, que parou aqui para pastar e não quis mais sair.”","O focinho está gasto de tanto carinho."]);
      else if(k==="moinho")diz("",["As pás giram devagar. Dá para ver Arkadora inteira daqui."]);
      else if(k==="celeirao")diz("",[feita("telhado")?"Seco por dentro. O telhado novo brilha.":"Pinga água lá dentro, mesmo sem chuva."]);
      else if(k==="caixa")diz("",["Alguém pintou uma carinha do lado de trás."]);
      else if(k==="colmeia")X.daily("arkmel",ok=>{ok();change({},{mel:2}).then(z=>{if(z){X.noise("leaf");W().say("",["As Combee deixaram: Mel ×2 para a Despensa."]);hud();}});},"As Combee já deram o mel de hoje.");
      else if(k==="balanco"){W().emote("🥳");diz("",["Vai e vem, vai e vem."]);}
      else if(k==="espantalho")diz("Bento",[feita("espantalho")?"Os dois Bentos olham o trigo, lado a lado.":"Ele parece um pouco sozinho."]);
      else if(k==="registro")diz("Livro da cidade",["Arkadora: 1 prefeito, 5 lojas, 6 crianças, muito Pokémon de pasto e um relógio atrasado.",`Você é: ${D.NIVEL[nv()].n}.`]);
      return true;
    }
    const HN={mural:"Mural",fonte:"Jogar moeda",touro:"Ler",moinho:"Olhar",celeirao:"Olhar",caixa:"Olhar",colmeia:"Colher mel",balanco:"Brincar",espantalho:"Olhar",registro:"Ler"};
    const hint=a=>HN[a.k]||"Olhar";

    /* ---------- lojas: cada uma com a sua cara ---------- */
    const rosto=sp=>{const i=W().npcRow?.(sp)??-1;return i<0?"":`<i class="ark-rosto" style="background-image:url(assets/webp/world/npcs.webp?v=${W().version||""});background-position:0 ${-i*96}px"></i>`;};
    const CARA={armazem:"ark_callista",quitanda:"ark_irene",leiteria:"ark_melina",selaria:"ferreiro",antiq:"ark_orestes"};
    let LJ={k:"",aba:"c",q:{},oi:""};
    function abre(k){LJ={k,aba:"c",q:{},oi:pick(D.LOJAS[k].oi)};sfx("page");loja();}
    const lista=()=>LJ.aba==="c"?D.vitrine(LJ.k,dayN(),h2).filter(([k])=>k.startsWith("s:")||okItem(k)):D.LOJAS[LJ.k].v.filter(([k])=>k.startsWith("s:")||okItem(k));
    const resta=([k,,mx])=>Math.max(0,mx-Number(eu().d[LJ.aba==="c"?"b":"v"][LJ.k+"|"+k]||0));
    const valor=([k,v])=>LJ.aba==="c"?D.preco(v,eu().e):v;
    const maxQ=o=>LJ.aba==="c"?Math.min(resta(o),Math.floor(money()/valor(o))):Math.min(resta(o),tem(o[0]));
    function loja(){
      const L=D.LOJAS[LJ.k],c=LJ.aba==="c",d=D.NIVEL[nv()].d,Y=lista().map(o=>{const r=resta(o),mx=maxQ(o),q=Math.max(1,Math.min(mx||1,LJ.q[LJ.aba+o[0]]||1)),v=valor(o),t=tem(o[0]);return {o,r,mx,q,v,t};}).sort((a,b)=>c?0:(b.t>0)-(a.t>0));
      modal(L.n,`<div class="ark-loja"><section class="ark-dono">${rosto(CARA[LJ.k])}<p>${esc(LJ.oi)}</p><span class="ark-din">${window.hhIcons?.svg("coin",24)||"₽"}<b>${Math.floor(money()).toLocaleString("pt-BR")}</b></span></section>
        <nav role="tablist"><button type="button" role="tab" data-st="ark" data-v="aba:c" aria-selected="${c}">Comprar</button><button type="button" role="tab" data-st="ark" data-v="aba:v" aria-selected="${!c}">Vender</button>${d&&c?`<em>${Math.round(d*100)}% de desconto</em>`:""}</nav>
        <div class="ark-prat">${Y.map(({o,r,mx,q,v,t})=>`<article class="${mx?"":"off"}"><span class="ark-it">${arte(o[0],40)}${t?`<small title="Você tem">${t}</small>`:""}</span><div><b>${esc(nomeK(o[0]))}</b><small>${r?c?`Restam ${r} hoje`:`Compro mais ${r} hoje`:c?"Acabou por hoje":"Chega por hoje"}</small></div><strong>₽ ${(v*q).toLocaleString("pt-BR")}</strong><div class="ark-q"><button type="button" data-st="ark" data-v="q:${esc(o[0])}:-1" aria-label="Menos ${esc(nomeK(o[0]))}" ${q<2?"disabled":""}>−</button><b>${q}</b><button type="button" data-st="ark" data-v="q:${esc(o[0])}:1" aria-label="Mais ${esc(nomeK(o[0]))}" ${q>=mx?"disabled":""}>+</button><button type="button" class="go" data-st="ark" data-v="ok:${esc(o[0])}" ${mx?"":"disabled"}>${c?"Comprar":"Vender"}</button></div></article>`).join("")}</div></div>`,loja);
      document.querySelector(".st8-card").classList.add("ark","ark-"+LJ.k);
    }
    const refaz=f=>{const y=document.querySelector(".st8-card")?.scrollTop||0,v=document.activeElement?.dataset?.v;f();const c=document.querySelector(".st8-card");if(c){c.scrollTop=y;[...c.querySelectorAll("[data-v]")].find(b=>b.dataset.v===v&&!b.disabled)?.focus({preventScroll:true});}};
    async function negocia(k){
      const o=lista().find(q=>q[0]===k);if(!o||LJ.oc)return;const mx=maxQ(o),n=Math.max(1,Math.min(mx,LJ.q[LJ.aba+k]||1)),v=valor(o)*n,c=LJ.aba==="c",loj=LJ.k;if(!mx)return;LJ.oc=1;const conta=()=>{const g=eu().d[c?"b":"v"];g[loj+"|"+k]=Number(g[loj+"|"+k]||0)+n;};
      try{
        if(c){if(money()<v)return;trainer().money=money()-v;conta();save();   // paga antes: quem está sem conexão não leva de graça
          if(k.startsWith("s:")){if(!await change({},{[k.slice(2)]:n})){trainer().money=money()+v;const g=eu().d.b;g[loj+"|"+k]=Math.max(0,g[loj+"|"+k]-n);save();return;}}else A().give(k,n);}
        else{if(!await paga([[k,n]]))return;trainer().money=money()+v;conta();save();}
        sfx("coin");toast(c?`${nomeK(k)} ×${n}. Obrigado!`:`Vendido! +₽ ${v.toLocaleString("pt-BR")}.`);LJ.q[LJ.aba+k]=1;hud();
      }finally{LJ.oc=0;if(ui.modal===D.LOJAS[loj].n)refaz(loja);}
    }

    /* ---------- mural da praça ---------- */
    const PN={tauros:"do pasto dos Tauros",miltank:"do pasto das Miltank",mareep:"do cercado das Mareep",ponyta:"do cercado das Ponyta",torchic:"do galinheiro"};
    const txtRec=q=>q.leva||q.casa?`${nome(q.de)} precisa de ${custo(q).map(([k,n])=>`${n} de ${nomeK(k)}`).join(", ")}`:q.fala?`Leve um recado de ${nome(q.fala[0])} para ${nome(q.fala[1])}: fale com os dois`:q.mimo?`Faça carinho em ${q.mimo[1]} Pokémon ${PN[q.mimo[0]]}`:`Pegue ${q.pega} crianças no pega-pega`;
    function mural(){
      const e=eu(),i=nv(),N=D.NIVEL,pr=N[i+1],R_=RECADO(),AB=D.MISSOES.filter(q=>ativa(q.id)),FE=D.MISSOES.filter(q=>feita(q.id)).length,NO=D.MISSOES.filter(pode);
      R_.forEach(q=>{if(q.pega)recP(q.i).p.length||(recP(q.i).p=["_"]);});   // olhar o mural já começa o pega-pega do dia
      const barra=(a,b)=>`<i class="ark-bar"><i style="width:${Math.round(100*a/b)}%"></i></i>`;
      modal("Mural de Arkadora",`<div class="ark-mural"><section class="ark-est"><b>${esc(N[i].n)}</b>${pr?`${barra(e.e-N[i].e,pr.e-N[i].e)}<small>Faltam ${pr.e-e.e} de estima para ${esc(pr.n)} (${Math.round(pr.d*100)}% de desconto)</small>`:`<small>${Math.round(N[i].d*100)}% de desconto em todas as lojas</small>`}</section>
        <section><h4>Recados de hoje</h4>${R_.map(q=>{const m=recP(q.i),[a0,b]=passo(q,m.p.filter(z=>z!=="_")),a=Math.min(a0,b),ok=a>=b;return `<div class="ark-rec${m.s?" ok":""}"><span><b>${esc(txtRec(q))}</b><small>${m.s?"Feito":`${a}/${b} · ₽ ${q.g.toLocaleString("pt-BR")} e 1 de estima`}</small></span>${m.s?"":`<button type="button" class="go" data-st="ark" data-v="rec:${q.i}" ${ok?"":"disabled"}>${q.leva||q.casa?"Entregar":"Receber"}</button>`}</div>`;}).join("")}</section>
        <section><h4>Missões abertas</h4>${AB.length?AB.map(q=>{const [a,b]=passo(q,est(q.id).p);return `<div class="ark-rec"><span><b>${esc(q.n)}</b><small>${esc(a>=b?`Pronta! Fale com ${nome(q.de)}.`:q.on)}</small></span><em>${a}/${b}</em></div>`;}).join(""):`<p>${NO.length?`Procure quem está com um sinal em cima da cabeça: ${esc(NO.slice(0,3).map(q=>nome(q.de)).join(", "))}${NO.length>3?" e outros":""}.`:FE===D.MISSOES.length?"Todas feitas. Arkadora agradece!":"Ninguém precisa de nada agora. Ganhe mais estima com os recados do dia."}</p>`}<small class="ark-fe">${FE} de ${D.MISSOES.length} feitas</small></section></div>`,mural);
      document.querySelector(".st8-card").classList.add("ark","ark-mur");
    }
    async function recado(i){const q=RECADO()[i],m=recP(i);if(!q||m.s||ui.arkOc||!pronta(q,m.p.filter(z=>z!=="_")))return;ui.arkOc=1;const c=custo(q),ok=!c.length||await paga(c);ui.arkOc=0;if(!ok)return;m.s=1;trainer().money=money()+q.g;save();sfx("coin");toast(`+₽ ${q.g.toLocaleString("pt-BR")}`);estima(1);if(ui.modal==="Mural de Arkadora")refaz(mural);}
    function click(v){const [a,...r]=v.split(":");if(a==="aba"){LJ.aba=r[0]==="v"?"v":"c";sfx("select");loja();const c=document.querySelector(".st8-card");if(c)c.scrollTop=0;document.querySelector(`[data-v="aba:${LJ.aba}"]`)?.focus({preventScroll:true});}else if(a==="q"){const n=Number(r.pop()),k=r.join(":"),o=lista().find(q=>q[0]===k);if(o){LJ.q[LJ.aba+k]=Math.max(1,Math.min(maxQ(o)||1,(LJ.q[LJ.aba+k]||1)+n));sfx("select");refaz(loja);}}else if(a==="ok")negocia(r.join(":"));else if(a==="rec")recado(Number(r[0]));}

    /* ---------- desenho: sinais e coisas perdidas ---------- */
    function ents(E,q,m){
      if(!naCidade())return;const t=q.t;
      for(const o of perdidos()){const a=AT[o.s];if(a&&o.x>=q.x0-1&&o.x<=q.x1+1)E.push({z:(o.y+1)*T-2,fn(){const b=q.L?0:Math.round(Math.abs(Math.sin(t*2.4+o.x))*-4);q.shadow(o.x*T+12,(o.y+1)*T-3,7);q.spr(a,o.x*T+12-(a[2]>>1),(o.y+1)*T-a[3]-2+b);if(!q.L&&t%1.6<.3)q.star(o.x*T+18,o.y*T+2);}});}
      for(const n of W().people?.()||[]){if(!n.ark)continue;const s=sinal(n.ark);if(!s)continue;E.push({z:1e6,fn(){const x=Math.round(n.px+12),y=Math.round(n.py-(n.kid?26:35)-(q.L?0:Math.abs(Math.sin(t*3+n.i))*4)),c=s==="!"?"#ffcc2e":"#6cd4ff";
        const P_=s==="!"?[[-1,0,3,6],[-1,8,3,3]]:[[-3,0,6,2],[2,2,2,3],[-1,5,4,2],[-1,7,2,1],[-1,9,2,2]];for(const [a,b,w,h] of P_)q.px(x+a-1,y+b-1,w+2,h+2,"#1b1620");for(const [a,b,w,h] of P_){q.px(x+a,y+b,w,h,c);q.px(x+a,y+b,w,1,"#ffffff");}}});}
    }
    let onde="";
    function onMap(m){const era=onde;onde=m.id;if(m.id===MP.C||era===MP.C)syncRes();if(m.id===MP.C&&!eu().oi){eu().oi=1;save();setTimeout(()=>{if(aqui())W().call("<b>Arkadora</b>, a cidade das fazendas. O prefeito espera na praça.","",null,8000);},1200);}}
    function tick(dt,m){rel+=dt;if(m.id===MP.C)criancas(dt,m);}
    return {talk,act,hint,click,ents,onMap,tick,rebanho,pet,carinho,pega,perdido,mural,abre,_:{eu,est,passo,pronta,rota,FUGA,aceita,entrega,recado,RECADO,recP}};
  };
})();
