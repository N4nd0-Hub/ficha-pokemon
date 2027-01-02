/* ============================================================
   V8 — Testes no caminho: todo dia, cada rota ganha seis pontos que pedem uma perícia da ficha: rastro, esconderijo,
   pedra pesada, Pokémon ferido, inscrição antiga, fruta no alto, armadilha, viajante e chama perdida. Iguais para todos no mesmo dia; cada um tenta uma vez.
   explore-v7.js chama hhTrilha(ctx). Andamento na ficha: world.tri
   ============================================================ */
(function(root){
  "use strict";
  const node=typeof module!=="undefined"&&typeof require==="function",KS=["rastro","monte","arvore","ferido","viajante","rocha","gaiola","pedra","chama"];
  const h=(...a)=>{let n=2166136261;for(const c of a.join("|"))n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822507);return((n^n>>>13)>>>0)/4294967296;};
  /* os pontos do dia num mapa: [{k,x,y,i}] */
  function pontos(m,dia,openAt,N=6){
    if(!m.area||m.region==="chale"||m.kind==="in"||m.fundo||m.exped)return [];const L=[],W=[...m.warps.keys()].map(k=>[k%m.w,k/m.w|0]),B=[...m.npcs.map(n=>[n.x,n.y]),...(m.trs||[]).map(n=>[n.x,n.y]),...(m.bals||[]).map(n=>[n.x,n.y]),...m.items.map(q=>[q[0],q[1]])];if(m.boss)B.push(m.boss);
    for(let y=Math.min(10,m.h>>3);y<m.h-5;y++)for(let x=5;x<m.w-5;x++){const k=y*m.w+x;if(m.keep[k]||m.tall[k]||!openAt(m,x,y))continue;L.push([x,y,h(m.id,dia,x,y)]);}
    L.sort((a,b)=>a[2]-b[2]);const o=[],ini=Math.floor(h(m.id,dia,"k")*KS.length);
    for(const [x,y] of L){if(o.length>=N)break;if(W.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<6)||B.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)<4)||o.some(q=>Math.hypot(q.x-x,q.y-y)<Math.min(14,m.w/5)))continue;o.push({k:KS[(ini+o.length)%KS.length],x,y,i:o.length});}
    return o;
  }
  const API={pontos,KS};if(node){module.exports=API;return;}root.hhTrilhaRegras=API;
  root.hhTrilha=c=>{
    const {sfx,toast,ui}=c,T=24,W=()=>root.hhWorld,AT=root.hhWorldAtlas||{},PER=c.per,EQ=root.hhEquip,R=c.life&&root.hhWorldLife,br=n=>"₽ "+Number(n).toLocaleString("pt-BR");if(!R)return null;
    const dia=()=>{const d=new Date();return Math.floor((Date.now()-d.getTimezoneOffset()*6e4)/864e5);},est=()=>{const w=c.wst();if(w.tri?.d!==dia())w.tri={d:dia(),f:{}};return w.tri;};
    let C=null;const lista=m=>{const d=dia();if(C?.m!==m||C.d!==d)C={m,d,L:pontos(m,d,R.openAt)};return C.L;},vivos=m=>lista(m).filter(q=>!est().f[`${m.id}:${q.i}`]),em=(m,x,y)=>vivos(m).find(q=>q.x===x&&q.y===y);
    const EX=root.hhExpedRegras,mon=(m,q)=>{const F=EX?.F[m.region];if(!F)return ["eevee",133];const L=[...F.p,...F.a];return L[Math.floor(h(m.id,dia(),q.i,"m")*L.length)];};
    /* cada um: fala, [resposta, perícia, dificuldade] */
    const Q={
      rastro:{tx:["Rastros frescos. Tem um Pokémon diferente por perto."],u:"achar",o:[["Seguir o rastro","sobrevivencia"],["Escutar o mato","percepcao","dificil"]],dica:"Examinar"},
      monte:{tx:["Terra remexida, coberta com folhas. Alguém escondeu algo aqui."],u:"achar",o:[["Procurar o jeito certo","investigacao"],["Cavar por instinto","percepcao"]],dica:"Examinar"},
      rocha:{tx:["Tem alguma coisa brilhando embaixo desta pedra."],o:[["Empurrar","atletismo"],["Achar o ponto de apoio","investigacao","dificil"]],dica:"Empurrar"},
      ferido:{tx:m=>[`Um ${m} machucado. Ele mostra os dentes quando você chega perto.`],u:"acalmar",o:[["Fazer um curativo","medicina"],["Ganhar a confiança dele","adestramento"]],dica:"Ajudar"},
      pedra:{tx:["Uma inscrição antiga. As letras parecem se mexer no canto do olho."],o:[["Sentir o que ela guarda","ocultismo"],["Decifrar as letras","investigacao","dificil"]],dica:"Ler"},
      arvore:{tx:["As melhores frutas ficaram lá no alto."],o:[["Subir na árvore","atletismo"],["Pular e agarrar","acrobacia"]],dica:"Colher"},
      gaiola:{tx:m=>[`Uma armadilha de caçador. Tem um ${m} preso lá dentro.`],u:"abrir",o:[["Desarmar a trava","investigacao"],["Entortar as grades","atletismo","dificil"]],dica:"Abrir"},
      viajante:{tx:["“Amuleto legítimo, direto das montanhas! Para você, só ₽ 2.000.”","Ele não para de olhar para os lados."],o:[["Pechinchar","persuasao"],["Dizer que é fiscal da cidade","enganacao"],["Encarar em silêncio","intimidacao"]],dica:"Falar"},
      chama:{tx:["Uma chama azul flutua sozinha. Ela se afasta quando você respira forte."],o:[["Chamar por ela","ocultismo"],["Falar com calma","persuasao","dificil"]],dica:"Chegar perto"}};
    function use(m,x,y){const p=W().pos,q=em(m,x,y)||em(m,p.x,p.y);if(!q)return false;const a=Q[q.k],nm=/^(ferido|gaiola)$/.test(q.k)?EX?.nome(mon(m,q)[0])||"Pokémon":"";
      W().say("",typeof a.tx==="function"?a.tx(nm):a.tx,async v=>{const o=a.o[Number(v)];if(v==="no"||!o)return;const r=await PER.testa({p:o[1],dif:o[2]||"normal",por:o[0],uso:a.u||""});est().f[`${m.id}:${q.i}`]=1;c.save();await fim(m,q,r,nm);},[...a.o.map((o,i)=>[String(i),PER.rot(o[0],o[1],{dif:o[2]||"normal"})]),["no","Deixar quieto"]]);return true;}
    function premio(tx,n,fonte,tipos,din){const L=[];if(din){const t=c.trainer();t.money=Number(t.money||0)+din;L.push({money:din,name:br(din)});}for(let i=0;i<n;i++){const l=c.rollLoot(fonte,tipos);if(l.slug){c.giveItem(l.slug,l.n);L.push({...l,name:c.itemName(l.slug)});}}c.save();if(L.length)c.showGot(L,tx);}
    const dor=n=>{n=Math.ceil(n*(EQ?.passivo("queda")?.5:1));c.setHp(c.hpNow()-n);c.paintHp();c.save();if(c.hpNow()<1)c.endExpedition("Você se machucou e foi levado de volta para a cidade.");};
    async function fim(m,q,r,nm){
      const cr=r.r==="critico";
      if(q.k==="rastro"){if(r.ok)await c.raro();else W().say("",["O rastro some nas pedras. Ele foi embora."]);return;}
      if(q.k==="monte"){if(r.ok)premio("Escondido ali tinha",cr?3:2,"chest");else W().say("",["Só terra e uma minhoca. Quem escondeu sabia esconder."]);return;}
      if(q.k==="rocha"){if(r.ok)premio("Embaixo da pedra tinha",cr?2:1,"chest",[],(3+Math.floor(Math.random()*6))*100*(cr?2:1));else{W().gesto("cansado");dor(4);toast("A pedra nem se mexeu. −4 de Vida.");}return;}
      if(q.k==="ferido"){if(r.ok){W().gesto("joelho");const L=c.team()[0];sfx("heal");if(L)L.happiness=Math.min(255,Number(L.happiness||0)+(cr?6:3));setTimeout(()=>premio(`${nm} ficou de pé, sumiu no mato e voltou com`,cr?3:2,"wild"),900);}else{if(r.r==="desastre"){dor(6);toast(`${nm} mordeu você. −6 de Vida.`);}W().say("",[`${nm} se assustou e fugiu mancando.`]);}return;}
      if(q.k==="arvore"){if(r.ok){const F=["oran-berry","pecha-berry","lum-berry","leppa-berry","razz-berry","pinap-berry","cheri-berry"],s=F[Math.floor(h(m.id,dia(),q.i,"f")*F.length)],n=cr?5:3;c.giveItem(s,n);c.save();c.showGot([{slug:s,n,name:c.itemName(s),tier:cr?"r":"u"}],"Você colheu");}else{W().gesto("susto");dor(4);W().say("",["O galho quebrou. Foi um tombo feio."]);}return;}
      if(q.k==="gaiola"){if(r.ok){const L=c.team()[0];sfx("heal");if(L)L.happiness=Math.min(255,Number(L.happiness||0)+(cr?8:4));premio(`${nm} saiu correndo, parou e deixou`,cr?3:2,"wild",[],300);}else{dor(4);W().say("",["A trava bateu na sua mão. A armadilha emperrou de vez."]);}return;}
      if(q.k==="viajante"){if(r.ok&&EQ){const L=[];for(let i=0;i<(cr?2:1);i++){const e=EQ.sorteia();EQ.da(e.key);L.push({slug:e.sprite,n:1,name:e.name,tier:"u"});}c.save();W().say("",["“Tá bom, tá bom! Leva, e a gente nunca se viu.”"],()=>c.showGot(L,"Ele largou com você"));}else W().say("",["“Ih, não caio nessa.” Ele guarda tudo e vai embora."]);return;}
      if(q.k==="chama"){if(r.ok){const e=EQ?.I[cr?"eq-talisma":"eq-vela"];c.setHp(c.hpNow()+10);c.paintHp();if(e)EQ.da(e.key);c.save();sfx("level");W().say("",["A chama roda em volta de você, leve, e se apaga."],()=>e&&c.showGot([{slug:e.sprite,n:1,name:e.name,tier:cr?"r":"u"}],"Ficou no chão"));}else{dor(5);W().gesto("medo");W().say("",["Ela passou através do seu peito. Gelou tudo."]);}return;}
      if(r.ok){const v=Math.ceil(c.maxHp()*(cr?.4:.2));c.setHp(c.hpNow()+v);c.paintHp();sfx("level");W().say("",["As letras se acalmam, e um calor bom sobe pelos seus braços.",`+${v} de Vida.`],()=>premio("A pedra se abriu. Lá dentro tinha",1,"chest",[],400));}else{dor(5);W().gesto("medo");W().say("",["Por um segundo, alguma coisa leu você de volta.","−5 de Vida."]);}
    }
    /* ---------- desenho ---------- */
    const px=(q,X,Y,L,P)=>L.forEach((l,j)=>{for(let i=0;i<l.length;){const a=l[i];let n=1;while(l[i+n]===a)n++;if(P[a])q.px(X+i,Y+j,n,1,P[a]);i+=n;}});
    const MONTE=["......................",".........kk...........","........kLk...........","........kGk..kk.......","......kkkGkkkGLk......","....kkbBkGBBkGkkk.....","...kbBBBbkBBbkbBBkk...","..kbBBGLkBBBBBBBBBbk..",".kdBBBkGkBbBBkLkBBBbk.",".kddbBBBBbBBkGGkbBBbk.","kdddddbbbbbbbkkbbbbbdk","kddddddddddddddddddddk",".kkkkkkkkkkkkkkkkkkkk."],PM={k:"#2c1c1c",B:"#a87446",b:"#8a5a34",d:"#64402a",L:"#b4dc6c",G:"#5c9440"};
    const LAJE=["...kkkkkkkk...","..kLLLLMMMMk..",".kLLMMMMMMMDk.",".kLMMMMMMMMDk.",".kLMaaMaMaMDk.",".kLMMMMMMMMDk.",".kLMaMaaMaMDk.",".kLMMMMMMMMDk.",".kLMaaMMaaMDk.",".kLMMMMMMMMDk.",".kLMMaMaaMMDk.",".kLMMMMMMMMDk.",".kLMaaaMMaMDk.",".kLMMMMMMMMDk.",".kGMMMMMMMDDk.","kGgGMMMMMDDGgk","kgGgggkkkkgGgk",".kkkkkkkkkkkk."],PL={k:"#1e2030",L:"#b8bccc",M:"#8c92a8",D:"#5c6280",G:"#7cb854",g:"#4a7c3c"};
    function ents(E,q,m){
      if(!m.area||m.exped)return;const p=W().pos;for(const z of vivos(m)){const X=z.x*T,Y=z.y*T;if(z.x<q.x0-2||z.x>q.x1+2||z.y<q.y0-2||z.y>q.y1+3)continue;const br2=!q.L&&(q.t*.55+z.i*.27)%1<.24;
        if(z.k==="rastro")E.push({z:Y+4,fn(){for(const [a,b] of [[-16,26],[-4,18],[2,7],[14,2]]){q.px(X+a,Y+b+2,6,4,"#4a3428");for(const i of [0,2,4])q.px(X+a+i,Y+b,1,1,"#4a3428");}if(br2)q.star(X+17,Y+2);}});
        else if(z.k==="monte")E.push({z:Y+T,fn(){px(q,X+1,Y+9,MONTE,PM);if(br2)q.star(X+18,Y+8);}});
        else if(z.k==="rocha"){const a=AT.rock0||AT.rock1;if(a)E.push({z:Y+T,fn(){q.spr(a,X-a[4],Y+T-a[5]);if(br2){q.star(X+20,Y+20);q.star(X+5,Y+21);}}});}
        else if(z.k==="pedra")E.push({z:Y+T,fn(){const g=q.L?.7:.5+.5*Math.sin(q.t*2+z.i);px(q,X+5,Y+4,LAJE,{...PL,a:g>.6?"#c8f4ff":g>.25?"#7cc8ec":"#4a86b8"});if(br2)q.star(X+20,Y+5);}});
        else if(z.k==="arvore"){const a=AT.o_tmacieira;if(a)E.push({z:Y+T,fn(){q.spr(a,X-T/2-a[4],Y+T-a[5]);if(br2){q.star(X+4,Y-26);q.star(X+20,Y-34);}}});}
        else if(z.k==="viajante")E.push({z:Y+T-1,q:{px:X,py:Y},fn(){q.shadow(X+12,Y+22);q.person("",["down","left","right"][Math.floor(q.t*.5+z.i)%3],0,X,Y,W().npcRow("vendedor"));}});
        else if(z.k==="chama")E.push({z:Y+T,fn(){const b=q.L?0:Math.round(Math.sin(q.t*2.6)*3),f=q.L?0:Math.floor(q.t*8)%3;q.g.globalAlpha=.22;for(let r=0;r<4;r++)q.px(X+1+r*2,Y-5+b+r*3,22-r*4,20-r*4,"#7cc8ff");q.g.globalAlpha=1;px(q,X+7,Y-3+b,[["....k.....","...kCk....","..kCCk.k..","..kCWCkCk.",".kCWWWCCk.",".kCWWWWCk.",".kCWWWWCk.","..kCWWCk..","...kkkk..."],["...k......","..kCk..k..","..kCCkkCk.",".kCCWCCCk.",".kCWWWCCk.",".kCWWWWCk.",".kCWWWWCk.","..kCWWCk..","...kkkk..."],[".....k....","....kCk...",".k.kCCk...",".kCkCWCk..",".kCCWWCCk.",".kCWWWWCk.",".kCWWWWCk.","..kCWWCk..","...kkkk..."]][f],{k:"#2a5ca8",C:"#5cb8f4",W:"#e4fbff"});}});
        else{z.b=z.b||{j:null,i:z.i};const M=mon(m,z),im=W().mon(M[1],false);E.push({z:Y+T-1,q:{px:X,py:Y},fn(){if(!im){q.shadow(X+12,Y+21,7);return;}z.b.j=z.b.j||root.hhBicho?.jeito?.(M[1])||null;z.b.fa="";q.bicho(z.b,im,X,Y,false,false);const v=q.L?0:Math.floor(q.t*2)%2;if(z.k==="gaiola"){for(let i=0;i<6;i++)q.px(X-1+i*5,Y-8,2,30,i%2?"#6a7088":"#8c92a8");q.px(X-3,Y-10,30,3,"#3a3e54");q.px(X-3,Y-10,30,1,"#a8aec4");q.px(X-3,Y+20,30,3,"#3a3e54");q.px(X+9,Y+3,6,6,"#d8a030");q.px(X+11,Y+5,2,3,"#3a2410");}else{q.px(X+17,Y+2+v,2,4,"#8fd8ff");q.px(X+18,Y+1+v,1,1,"#ffffff");}}});}
      }
    }
    const hint=(m,x,y)=>{if(!m.area||m.exped)return "";const p=W().pos,q=em(m,x,y)||em(m,p.x,p.y);return q?Q[q.k].dica:"";};
    return {use:(m,x,y)=>!!m.area&&!m.exped&&use(m,x,y),hint,ents,pega:(m,x,y)=>!m.area||m.exped?null:em(m,x,y)?[x,y]:em(m,x,y+1)?[x,y+1]:null,passa:(m,to)=>{if(!m.area||m.exped)return true;const q=em(m,to.x,to.y);return !q||q.k==="rastro";},_:{lista,vivos,est}};
  };
})(typeof window!=="undefined"?window:globalThis);
