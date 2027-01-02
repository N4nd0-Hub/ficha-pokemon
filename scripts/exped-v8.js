/* ============================================================
   V8 — Missões de campo: a Guarda de Plantão de cada cidade entrega contratos de captura e de caçada, e a pessoa
   é levada para um mapa próprio (world-maps-exped.js) com vigias, Pokémon perigosos à vista, paredões para escalar,
   rios para saltar e mato para se esconder. Contas em exped-regras-v8.js e pericias-regras-v8.js.
   explore-v7.js chama hhExped(ctx). Andamento na ficha: world.expd
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhExpedRegras,X=window.hhWorldExped;if(!R||!X)return;
  window.hhExped=c=>{
    const {esc,toast,sfx,ui}=c,T=24,BD=window.hhWorldBuilder,W=()=>window.hhWorld,AT=window.hhWorldAtlas||{},PER=c.per,EQ=window.hhEquip,DIRS=BD.DIRS,OPO={up:"down",down:"up",left:"right",right:"left"},DN={up:"ao norte",down:"ao sul",left:"a oeste",right:"a leste"};
    const wait=ms=>new Promise(r=>setTimeout(r,ms)),lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,de=(L,v)=>L[Math.min(L.length-1,Math.floor(v*L.length))],br=n=>"₽ "+Number(n).toLocaleString("pt-BR");
    const dia=()=>{const d=new Date();return Math.floor((Date.now()-d.getTimezoneOffset()*6e4)/864e5);},aqui=()=>W()?.cur,campo=m=>!!(m||aqui())?.exped,BB=()=>aqui()?.bal&&c.bal?.()||null;   // BB: dentro da Equipe Balance, quem manda é balanca-v8.js
    /* {at:contrato, volta:{map,x,y}, feitas:{id:1}, visto, provas:[..], tent:{}, caixas:{}, cordas:{}, fora:{}, ok} */
    const est=()=>{const bb=BB();if(bb)return bb.estado(aqui());const w=c.wst(),q=w.expd=w.expd&&typeof w.expd==="object"?w.expd:{};q.feitas=q.feitas||{};for(const k in q.feitas)if(Number(k.split(":")[1])<dia()-1)delete q.feitas[k];for(const k of ["tent","caixas","cordas","fora","provas"])q[k]=q[k]&&typeof q[k]==="object"?q[k]:{};return q;};
    const at=()=>BB()?BB().contrato(aqui()):est().at||null,nProvas=()=>Object.keys(est().provas).length,cap=()=>at()?.k==="cap",vivos=()=>c.teamState().filter(q=>!q.fainted).length;

    /* ---------- quem entrega os contratos ---------- */
    const SEMGENTE={frostrine:1},posto={};
    function regiaoDe(m){if(m.id==="helikon"){const L=["sylphora","nerona","altamuralha"].filter(r=>c.known(r));return L.length?L[dia()%L.length]:"";}return W().home[m.region]===m.id&&R.F[m.region]?m.region:"";}
    function ponto(m){
      if(posto[m.id]?.m===m)return posto[m.id].p;const [sx,sy]=m.mural||m.spawn,w=m.w,K=(x,y)=>y*w+x;let b=null;
      const livre=(x,y)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=K(x+i,y+j);if(x+i<1||y+j<1||x+i>=w-1||y+j>=m.h-1||!m.reach[k]||m.solid[k]||m.warps.has(k)||m.acts.has(k)||m.stair[k]||m.ledge[k]||m.mat[k]===2)return false;}for(let j=1;j<3;j++)if(m.warps.has(K(x,y-j))||m.acts.has(K(x,y-j)))return false;return !m.npcs.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<3);};
      for(const teto of [4,12])if(!b)for(let y=sy-teto;y<=sy+teto;y++)for(let x=sx-teto;x<=sx+teto;x++){const d=Math.abs(x-sx)+Math.abs(y-sy)+(y<=sy?8:0);if(d>=2&&(!b||d<b[2])&&livre(x,y))b=[x,y,d];}
      posto[m.id]={m,p:b};return b;
    }
    const cartaz=(m,x,y)=>{if(!SEMGENTE[m.region]||!regiaoDe(m))return false;const p=ponto(m);return !!p&&p[0]===x&&p[1]===y;};
    const abertos=reg=>{const lv=c.regions[reg]?.lv||[10,20];return R.contratos(reg,dia(),lv).filter(q=>!est().feitas[q.id]);};
    function people(m){if(campo(m))return [];const reg=regiaoDe(m);if(!reg||SEMGENTE[m.region])return [];const p=ponto(m);return p?[{id:"guarda",x:p[0],y:p[1],face:"down",look:["down","left","right"],nm:"Guarda de Plantão",exg:reg,say:["…"]}]:[];}
    const name=n=>n.exg?n.nm:"",chama=n=>{W().say(n.exg?n.nm:"",["…"]);};
    function talk(n){if(!n.exg)return false;balcao(n.exg,n.nm);return true;}
    function balcao(reg,nm){
      const a=at(),g=!!nm,diz=(L,cb,o)=>W().say(nm||"",L,cb,o,g?{}:{tipo:"placa"});
      if(a?.reg===reg&&est().ok)return paga(nm);
      if(a){diz([a.reg===reg?`${g?"E então? ":""}${alvoTxt(a)}`:`Você ainda está com o contrato "${a.t}".`],v=>{if(v==="loja"){EQ.abre(c);return;}if(v==="vai"){if(a.reg===reg)entra();else diz([`Esse contrato é de ${c.regions[a.reg]?.name||"outra região"}. Volte ao posto de lá.`]);}else if(v==="larga"){limpa();c.save();sfx("page");diz([g?"Tudo bem. Outra pessoa assume.":"Contrato devolvido."]);}},[...(a.reg===reg?[["vai","Voltar para a missão"]]:[]),...loja1(g),["larga","Desistir do contrato"],["no","Agora não"]]);return;}
      const L=abertos(reg);if(!L.length){diz([g?"Por hoje é só. Amanhã chegam contratos novos.":"Os contratos de hoje já foram cumpridos."],v=>{if(v==="loja")EQ.abre(c);},g&&EQ?[...loja1(g),["no","Até amanhã"]]:null);return;}
      diz([g?de(["Precisamos de gente para trabalho de campo. Tem interesse?","Chegaram contratos hoje. Dá uma olhada.","A Guarda paga bem por quem sabe se esconder."],Math.random()):"CONTRATOS DO DIA. Pagamento ao voltar."],v=>{if(v==="loja"){EQ.abre(c);return;}const q=L.find(z=>z.id===v);if(!q)return;diz([...q.tx,`Paga ${br(q.g)}, mais ${q.i.map(([s,n])=>`${c.itemName(s)} ×${n}`).join(" e ")}. Se ninguém ver você, paga metade a mais.`],z=>{if(z==="sim")aceita(q,reg);else if(z==="outro")setTimeout(()=>balcao(reg,nm),30);},[["sim","Aceitar e ir"],["outro","Ver os outros"],["no","Agora não"]]);},[...L.map(q=>[q.id,q.t+(q.duro?" (perigoso)":"")]),...loja1(g),["no","Agora não"]]);
    }
    const loja1=g=>g&&EQ?[["loja","Ver equipamentos"]]:[];
    const alvoTxt=a=>est().ok?"Missão cumprida: volte para receber.":a.k==="cap"?`Capture ${a.n} em ${c.regions[a.reg]?.name||""}.`:`Prenda ${a.n}. Procure provas pelo caminho.`;
    function limpa(){const q=est();q.at=null;q.ok=0;q.visto=0;q.fugas=0;q.sabe=0;for(const k of ["tent","caixas","cordas","fora","provas"])q[k]={};G=null;}
    function aceita(q,reg){if(!vivos()){W().say("",["Seu time precisa descansar antes."]);return;}limpa();const e=est(),p=W().pos;e.at={...q};e.volta={map:p.map,x:p.x,y:p.y};c.log(`Contrato aceito: ${q.t}.`,"info");c.save();entra();}
    async function entra(){const a=at();if(!a||ui.busy)return;const p=W().pos;if(!campo())est().volta={map:p.map,x:p.x,y:p.y};ui.busy=true;sfx("page");await c.cover("tech");W().el.querySelector(".w8-calls")?.replaceChildren();await W().enter(`exp-${a.reg}-${a.k}`,null,null,"up",{now:1});ui.busy=false;await c.reveal();
      if(!est().ajuda){est().ajuda=1;c.save();W().say("",["Agachar deixa você mais difícil de ver. Dentro do mato alto, quase invisível.","Os quadrados amarelos mostram para onde cada um está olhando.","Paredões com marcas dá para escalar, e rios estreitos dá para saltar. Conta a sua ficha."]);}}
    async function volta(msg){if(BB())return BB().volta(msg);const v=est().volta;if(ui.busy)return;ui.busy=true;await c.cover("tech");if(v?.map&&W().maps().includes(v.map))await W().enter(v.map,v.x,v.y,"up",{now:1});else{const k=W().center[c.X().region]||W().center.sylphora;await W().enter(k[0],k[1],k[2],"up",{now:1});}ui.busy=false;await c.reveal();const m=aqui(),reg=regiaoDe(m);if(msg)W().say("",[msg]);else if(at()&&est().ok&&reg===at().reg)setTimeout(()=>{if(!c.blocked()&&!W().talking)paga(SEMGENTE[m.region]?"":"Guarda de Plantão");},350);}
    function sai(){if(BB()){BB().sai();return;}const ok=est().ok;W().say("",[ok?"Voltar para receber?":"Sair agora? O contrato continua com você, e o que você já abriu também."],v=>{if(v==="y")volta();},[["y","Sair"],["n","Ficar"]]);}
    function paga(nm){
      const e=est(),a=e.at;if(!a||!e.ok)return;const limpo=!e.visto,pr=nProvas(),v=R.paga(a,{limpo,provas:pr}),L=[{money:v,name:br(v)}],t=c.trainer();t.money=Number(t.money||0)+v;
      for(const [s,n] of a.i){c.giveItem(s,n);L.push({slug:s,n,name:c.itemName(s),tier:"r"});}if(EQ){const q=EQ.sorteia();EQ.da(q.key);L.push({slug:q.sprite,n:1,name:q.name});}e.feitas[a.id]=1;c.X().expTot=Number(c.X().expTot||0)+1;c.log(`Contrato "${a.t}" cumprido.`,"good");limpa();c.save();
      W().say(nm||"",[a.k==="cap"?`${a.n}, são e salvo. Bom trabalho.`:`${a.n}, finalmente. A cidade dorme melhor hoje.`,...(limpo?["E ninguém viu você. Isso vale metade a mais."]:[]),...(pr?[`${pr} ${a.k==="cap"?"rastro":"prova"}${pr>1?"s":""} no relatório: +${pr*10}%.`]:[])],()=>{sfx("level");c.showGot(L,"Você recebeu");},null,nm?{}:{tipo:"placa"});
    }

    /* ---------- quem está no mapa de missão ---------- */
    let G=null;   // {id, m, L:[...], alc}
    const IMV=["punk","motoqueiro"],IMC=["veterano","motoqueiro","punk","carateca","medium","dancarina"];
    const K=(m,x,y)=>y*m.w+x,noite=()=>c.cond().tk==="night";
    const ocupa=(x,y,eu)=>G?.L.some(q=>q!==eu&&q.st!=="fora"&&((q.x===x&&q.y===y)||(q.mv&&q.mv.x===x&&q.mv.y===y)));
    function caminho(m,a,b,q,perto=0,teto=2600){
      const k0=K(m,a[0],a[1]),de2=new Map([[k0,-1]]),F=[k0],p=W().pos;
      for(let i=0;i<F.length&&i<teto;i++){const k=F[i],x=k%m.w,y=k/m.w|0;if(Math.abs(x-b[0])+Math.abs(y-b[1])<=perto){const L=[];for(let z=k;z!==k0;z=de2.get(z))L.unshift([z%m.w,z/m.w|0]);return L;}
        for(const d in DIRS){const t=BD.canGo(m,x,y,d);if(!t||t.warp||t.hop)continue;const z=K(m,t.x,t.y);if(de2.has(z)||m.warps.has(z)||ocupa(t.x,t.y,q)||(p&&p.x===t.x&&p.y===t.y))continue;de2.set(z,k);F.push(z);}}return null;
    }
    function chao(m,x,y,alc,usado){for(let r=0;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const a=x+i,b=y+j,k=K(m,a,b);if(a<2||b<2||a>=m.w-2||b>=m.h-2||!alc[k]||m.solid[k]||m.tall[k]||m.warps.has(k)||usado.some(q=>Math.abs(q[0]-a)+Math.abs(q[1]-b)<3))continue;return [a,b];}return null;}
    function rota(m,x,y,s){/* até três pontos de ronda perto de casa */
      const k0=K(m,x,y),d=new Map([[k0,0]]),F=[k0],L=[];for(let i=0;i<F.length&&i<500;i++){const k=F[i],n=d.get(k);if(n>=4)L.push([k%m.w,k/m.w|0]);if(n>=8)continue;for(const q in DIRS){const t=BD.canGo(m,k%m.w,k/m.w|0,q);if(!t||t.warp||t.hop)continue;const z=K(m,t.x,t.y);if(d.has(z)||m.tall[z]||m.warps.has(z))continue;d.set(z,n+1);F.push(z);}}
      if(!L.length)return [[x,y]];const a=L[Math.floor(R.h(s,1)*L.length)],b=L.slice().sort((p,q)=>Math.hypot(q[0]-a[0],q[1]-a[1])-Math.hypot(p[0]-a[0],p[1]-a[1]))[Math.floor(R.h(s,2)*Math.min(12,L.length))];return [[x,y],a,b];
    }
    function montaBal(m){
      const a=at(),e=est(),reg=m.bal.reg,bb=BB(),livre=bb.livre(reg),F=R.F[reg],L=[],us=[m.spawn],alc=m.reach;
      m.membros.forEach((z,i)=>{const p=z.k==="chefe"?[z.x,z.y]:chao(m,z.x,z.y,alc,us)||[z.x,z.y];us.push(p);const mo=z.k==="mon"?F.p[i%F.p.length]:null,q={i,k:z.k==="oficial"?"vigia":z.k,of:z.k==="oficial",x:p[0],y:p[1],px:p[0]*T,py:p[1]*T,dir:"down",casa:p,rt:z.k==="chefe"?[p]:rota(m,p[0],p[1],a.id+i),ri:0,st:"ronda",at:0,esp:.4+R.h(a.id,i,3)*2,r:z.r||5,b:{j:null}};
        if(mo)Object.assign(q,{sl:mo[0],num:mo[1],nm:R.nome(mo[0])});else Object.assign(q,{sp:bb.pele(z,i,reg),nm:bb.nome(z)});if(livre||e.fora[i])q.st="fora";L.push(q);});
      G={id:m.id,m,L,alc,ct:a.id};
    }
    function monta(m){
      if(m.bal){montaBal(m);return;}
      const a=at(),e=est(),P=m.pontosX,alc=X.alcance(m),F=R.F[a.reg],L=[],us=[m.spawn],poe=(k,nos,x={})=>{const [n,dx,dy]=nos,p=chao(m,P[n][0]+dx,P[n][1]+dy,alc,us);if(!p)return;us.push(p);const i=L.length,s=a.id+i;L.push({i,k,x:p[0],y:p[1],px:p[0]*T,py:p[1]*T,dir:"down",casa:p,rt:k==="chefe"?[p]:rota(m,p[0],p[1],s),ri:0,st:"ronda",at:0,esp:.4+R.h(s,3)*2,r:5,no:n,b:{j:null},...x});};
      const mon=(nos,j)=>{const q=F.p[j%F.p.length];poe("mon",nos,{sl:q[0],num:q[1],r:4,nm:R.nome(q[0])});},vig=(nos,j)=>poe("vigia",nos,{sp:IMV[(j+(a.duro?1:0))%2],nm:de(["Vigia","Capanga","Sentinela"],R.h(a.id,"n",j))});
      if(a.k==="cap"){mon(["A",-5,2],0);mon(["C",4,0],1);mon(["D",2,0],2);mon(["E",-3,0],0);mon(["N",0,-1],1);const f=R.h(a.id,"onde")<.5?"F":"G";poe("alvo",[f,0,0],{sl:a.alvo,num:a.num,nm:a.n,r:6});mon([f==="F"?"G":"F",0,1],2);mon(["T",0,0],0);}
      else{vig(["A",4,0],0);vig(["B",0,0],1);vig(["C",2,0],2);vig(["D",0,0],3);mon(["E",3,0],0);vig(["F",0,0],4);vig(["N",-2,0],5);mon(["G",2,1],1);vig(["T",-12,3],6);vig(["T",11,3],7);if(a.duro){vig(["E",-3,0],8);vig(["G",-3,-1],9);}poe("chefe",["T",0,-1],{sp:de(IMC,R.h(a.id,"ch")),nm:a.bandido,r:6});}
      for(const q of L)if(e.fora[q.i]&&q.k!=="alvo")q.st="fora";if(e.ok)for(const q of L)if(q.k==="alvo"||q.k==="chefe")q.st="fora";
      G={id:m.id,m,L,alc,ct:a.id};
    }
    const dist=(q,p)=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y),oculto=m=>{const p=W().pos;return !!m.tall[K(m,p.x,p.y)];};
    const ve=(q,m,p)=>{const k=`${q.x},${q.y},${q.dir},${noite()?1:0}`;if(q.ck!==k){q.ck=k;q.cn=R.cone(m,q.x,q.y,q.dir,Math.max(2,q.r-(noite()?1:0)));}return q.cn.find(z=>z[0]===p.x&&z[1]===p.y)?.[2]||0;};
    const acordado=q=>["ronda","olha"].includes(q.st);
    /* ---------- o tempo passa ---------- */
    let trava=0,calma=0,hudT=0,camu=0;
    function tick(dt,m){
      if(!campo(m)){if(hudEl)hud();return;}if(!at()){if(!ui.busy&&!trava){trava=1;volta().finally(()=>trava=0);}return;}if(G?.m!==m||G.ct!==at().id)monta(m);
      if((hudT+=dt)>.3){hudT=0;hud();}if(c.blocked()||W().talking||trava||ui.fighting)return;if(calma>0)calma-=dt;if(camu>0&&(camu-=dt)<=0)toast("O Pó de Camuflagem acabou.");const p=W().pos,A=W().agachado,cor=W().correndo&&!EQ?.passivo("macio"),mato=oculto(m);
      for(const q of G.L){
        if(q.st==="fora")continue;if(q.st==="preso"){if((q.zt-=dt)<=0){q.st="ronda";q.at=0;}continue;}
        if(q.mv){const v=q.mv;v.t+=dt;const k=Math.min(1,v.t/v.d);q.px=(q.x+(v.x-q.x)*k)*T;q.py=(q.y+(v.y-q.y)*k)*T;if(k>=1){q.x=v.x;q.y=v.y;q.mv=null;}}
        const d=dist(q,p),mesmo=m.lvl[K(m,q.x,q.y)]===m.lvl[K(m,p.x,p.y)];
        if(q.st==="caca"){if(d<=1&&mesmo&&!q.mv){apanha(q,m);return;}const vis=mesmo&&d<=9&&!(mato&&A&&d>1)&&!(camu>0&&d>1);q.perde=vis?0:(q.perde||0)+dt;if(q.perde>3.2){q.st="olha";q.esp=1.6;q.at=0;q.cam=null;q.bal="?";q.bt=1.4;continue;}if(!q.mv&&((q.rp=(q.rp||0)-dt)<=0||!q.cam?.length)){q.rp=.35;if(vis)q.cam=caminho(m,[q.x,q.y],[p.x,p.y],q,1,900);}anda(q,.15);continue;}
        if(q.st==="foge"){if(!q.cam?.length&&!q.mv){q.st="ronda";q.casa=[q.x,q.y];q.rt=rota(m,q.x,q.y,at().id+"f"+(est().fugas||0));q.at=0;q.esp=2;}else anda(q,.1);continue;}
        // olhar
        if(acordado(q)&&calma<=0&&(camu<=0||mesmo&&d<=1)){const f=ve(q,m,p),perto=mesmo&&d<=1&&!A?1:0,v=f||perto?R.percebe({d:f||1,r:q.r,mato,agachado:A,correndo:cor,noite:noite()}):0;
          if(v>0){q.at=Math.min(1,q.at+v*dt);if(q.at>.35&&!q.mv&&q.k!=="alvo")q.dir=Math.abs(p.x-q.x)>Math.abs(p.y-q.y)?p.x>q.x?"right":"left":p.y>q.y?"down":"up";if(q.at>=1){nota1(q,m,f||1);return;}continue;}q.at=Math.max(0,q.at-dt*.45);}
        // ronda
        if(q.mv)continue;if(q.cam?.length){anda(q,q.k==="mon"?.42:.36);continue;}
        if((q.esp-=dt)<=0){if(q.k!=="chefe"&&Math.random()<.5&&q.rt.length>1){q.ri=(q.ri+1)%q.rt.length;q.cam=caminho(m,[q.x,q.y],q.rt[q.ri],q,0,700);q.esp=1.2+Math.random()*1.6;}else{q.dir=de(["up","down","left","right"],Math.random());q.esp=1.1+Math.random()*1.5;}if(q.st==="olha")q.st="ronda";}
      }
    }
    function anda(q,d){if(q.mv||!q.cam?.length)return;const n=q.cam[0],p=W().pos;if(ocupa(n[0],n[1],q)||(p.x===n[0]&&p.y===n[1])){q.cam=null;return;}q.cam.shift();q.dir=n[0]>q.x?"right":n[0]<q.x?"left":n[1]>q.y?"down":"up";q.mv={x:n[0],y:n[1],t:0,d};}
    /* quase visto: a ficha decide */
    async function nota1(q,m,f){
      trava=1;q.bal="?";q.bt=1.2;W().stop();sfx("select");const b=[];if(W().agachado)b.push(["Agachado",15]);if(oculto(m))b.push(["No mato alto",20]);if(noite())b.push(["Noite",10]);if(q.seg)b.push(["Já desconfia",-20]);
      const r=await PER.testa({p:"furtividade",dif:f<=2?"dificil":"normal",por:`${q.nm} ouviu alguma coisa`,bonus:b});trava=0;
      if(r.ok){q.at=0;q.seg=1;q.st="olha";q.esp=2.2;q.dir=OPO[q.dir];calma=r.r==="critico"?6:2.6;if(q.k!=="alvo")toast(q.k==="mon"?`${q.nm} se distraiu.`:de(["“Deve ter sido o vento.”","“Estou ouvindo coisas.”","“Rattata de novo…”"],Math.random()));return;}
      visto(q,m,r.r==="desastre");
    }
    function visto(q,m,pior){
      est().visto=1;c.save();sfx("encounter");q.at=0;q.bal="!";q.bt=1.2;if(q.k==="alvo"){foge(q,m);return;}if(q.k==="chefe"){trava=0;conversa(q,m);return;}
      W().agacha(false);q.st="caca";q.perde=0;q.cam=null;if(pior)for(const z of G.L)if(z!==q&&["vigia","mon"].includes(z.k)&&acordado(z)&&Math.abs(z.x-q.x)+Math.abs(z.y-q.y)<14){z.st="caca";z.perde=0;z.bal="!";z.bt=1.2;}hud();
    }
    function foge(q,m){
      const e=est();e.fugas=(e.fugas||0)+1;e.sabe=0;if(e.fugas>=4){q.r=3;toast(`${q.nm} está cansado demais para fugir.`);q.st="olha";q.esp=3;calma=3;c.save();return;}
      const P=m.pontosX,p=W().pos,L=["F","G","T"].map(n=>P[n]).sort((a,b)=>Math.hypot(b[0]-p.x,b[1]-p.y)-Math.hypot(a[0]-p.x,a[1]-p.y));for(const z of L){const k=chao(m,z[0],z[1],G.alc,[]),w=k&&caminho(m,[q.x,q.y],k,q,2,6000);if(w&&w.length>6){q.cam=w;q.st="foge";toast(`${q.nm} viu você e fugiu!`);c.save();hud();return;}}q.st="olha";q.esp=2;
    }
    /* ---------- confronto ---------- */
    const tira=q=>{q.st="fora";q.mv=q.cam=null;if(q.k!=="alvo")est().fora[q.i]=1;for(let i=0;i<10&&!lite();i++)W().at(q.px+12+Math.random()*16-8,q.py+16,{vx:Math.random()*40-20,vy:-10-Math.random()*26,g:30,l:0,life:.6,c:i%2?"#e8dcc0":"#ffffff",s:2});c.save();};
    async function apanha(q,m){
      q.mv=q.cam=null;if(!vivos()){trava=1;c.endExpedition("Sem time para se defender, você foi levado para fora.");trava=0;return;}
      q.dir=q.x<W().pos.x?"right":q.x>W().pos.x?"left":q.y<W().pos.y?"down":"up";W().face(OPO[q.dir]);if(q.k==="mon"){W().say("",[`${q.nm} avança na sua direção!`],v=>acao(q,m,v),[["luta","Batalhar"],["calma",PER.rot("Acalmar","adestramento")],["foge",PER.rot("Escapar","acrobacia",{corre:1})]]);return;}
      W().say(q.nm,[BB()?BB().fala({k:q.of?"oficial":"vigia"},"a"):de(["Ei! Quem deixou você entrar?","Parado aí!","O chefe não avisou de visita nenhuma."],Math.random())],v=>acao(q,m,v),[["luta","Batalhar"],["mente",PER.rot("Fingir que é do grupo","enganacao")],["ameaca",PER.rot("Ameaçar","intimidacao")]]);
    }
    async function acao(q,m,v){
      const T1={calma:["adestramento","Acalmar "+q.nm],foge:["acrobacia","Escapar de "+q.nm],mente:["enganacao","Convencer o vigia"],ameaca:["intimidacao","Assustar o vigia"]}[v];
      if(T1){trava=1;const r=await PER.testa({p:T1[0],por:T1[1],dif:at().duro?"dificil":"normal",corre:v==="foge"?1:0,uso:v==="calma"?"acalmar":v==="foge"?"":"passar"});trava=0;if(r.ok){if(v==="ameaca"){W().say(q.nm,[BB()?"…Eu nunca quis usar esta máscara. Vá.":"Tá bom, tá bom! Eu não vi nada!"],()=>{tira(q);BB()?.caiu({...q,k:q.of?"oficial":q.k},m);});return;}q.st="preso";q.calmo=1;q.zt=v==="foge"?8:r.r==="critico"?180:60;calma=2;if(v==="mente")W().say(q.nm,[BB()?"A máscara é sua? Então ponha. Circule.":de(["Ah, você é o novo. Circulando, então.","Senha certa? Acho que era essa mesmo. Passa."],Math.random())]);else if(v==="calma")toast(`${q.nm} se acalmou.`);return;}if(q.k!=="mon"){W().say(q.nm,[BB()?"Você pesa pouco para falar assim.":v==="mente"?"Conversa fiada. Vem cá!":"Você e mais quem?"],()=>luta(q,m));return;}}
      luta(q,m);
    }
    const nivel=()=>{const a=at(),lv=c.regions[a.reg].lv,n=c.teamAvg();return Math.max(lv[0],Math.min(lv[1]+3,n));};
    async function bicho(q,extra=0){const S=window.hhArenaSurvival,n=nivel()+extra;try{return await S.makeSpecies(q.sl,n,Math.round((n-c.regions[at().reg].lv[0])*1.5)+(extra?6:0));}catch(e){return null;}}
    async function luta(q,m){
      if(trava)return;trava=1;
      if(q.k==="mon"){ui.busy=true;const f=await bicho(q);ui.busy=false;trava=0;tira(q);if(!f){toast("O Pokémon perdeu o interesse (sem conexão com a PokéAPI).");return;}await c.encontra(f,"grass");return;}
      const ch=q.k==="chefe",a=at(),bb=BB();ui.busy=true;let F=[];try{F=bb?await bb.time({k:q.of?"oficial":q.k}):await c.life.makeFoes({types:[...new Set([...R.F[a.reg].t,"Dark"])],hard:ch?a.duro?5:3:a.duro?1:0},ch?a.duro?4:3:a.duro?2:1);}catch(e){}ui.busy=false;
      if(!F.length){trava=0;q.st="olha";q.esp=3;calma=3;toast("Sem conexão com a PokéAPI. Tente de novo.");return;}
      await c.life.fight({foe:F[0],foes:F,trainer:q.nm,look:bb?q.sp:"",...(bb&&ch?{ia:3}:{}),art:[W().npcArt(q.sp)].filter(Boolean)},ch?"boss":"versus",res=>{trava=0;if(res.won){c.fato({k:"treinador"});if(bb){if(ch)q.st="fora";else tira(q);c.render();bb.caiu({...q,k:q.of?"oficial":q.k},m,F);return;}if(ch){prende(q,m,0);return;}tira(q);c.render();return;}
        c.setHp(c.hpNow()-6);c.save();c.render();if(c.hpNow()<=0||!vivos()){c.endExpedition(`${q.nm} venceu. Largaram você na estrada, perto da cidade.`);return;}G=null;W().enter(m.id,null,null,"up").then(()=>W().say("",[bb?bb.perdeu(q):"Jogaram você para fora. O contrato continua de pé."]));});
      if(!ui.fighting)trava=0;
    }
    /* chefe do esconderijo */
    function conversa(q,m){
      if(BB()){BB().chefe(q,m);return;}
      if(!vivos()){c.endExpedition("Sem time para se defender, você foi levado para fora.");return;}const e=est(),n=nProvas(),b=[...(n?[[`${n} prova${n>1?"s":""}`,n*15]]:[]),...(e.visto?[]:[["Pegou de surpresa",15]])],dif=at().duro?"extrema":"dificil",O=[["luta","Batalhar"]];if(!q.tentou)O.push(["per",PER.rot("Convencer a se entregar","persuasao",{dif,bonus:b})],["int",PER.rot("Mostrar que acabou","intimidacao",{dif,bonus:b})]);
      q.dir="down";W().say(q.nm,[n>=3?"Como você conseguiu tudo isso contra mim?":"Você veio até aqui sozinho? Que coragem.",...(n?[]:["E sem prova nenhuma. Vai dizer o quê para a Guarda?"])],async v=>{if(v==="luta"||!v){luta(q,m);return;}trava=1;const r=await PER.testa({p:v==="per"?"persuasao":"intimidacao",dif,bonus:b,por:`${q.nm} escuta`});trava=0;q.tentou=1;if(r.ok)prende(q,m,1);else W().say(q.nm,["Não. Hoje não."],()=>luta(q,m));},O);
    }
    function prende(q,m,paz){est().ok=1;tira(q);c.save();c.render();sfx("level");W().say(q.nm,[paz?"Chega. Cansei de correr. Eu vou com você.":"Tá, tá! Eu me entrego."],()=>fim());}
    function fim(){hud();W().say("",["Missão cumprida."],v=>{if(v==="y")volta();},[["y","Voltar para a cidade"],["n","Ficar mais um pouco"]]);}
    /* alvo da captura */
    let caca=null;
    function chega(q,m){
      const e=est(),n=nProvas(),b=[...(n?[[`${n} rastro${n>1?"s":""}`,n*8]]:[]),...(W().agachado?[["Agachado",15]]:[]),...(oculto(m)?[["No mato alto",15]]:[])];
      W().say("",[`${q.nm} ainda não percebeu você.`],async v=>{
        if(!v||v==="no")return;if(v==="luta"){alvoLuta(q);return;}if(!c.temBola()){toast("Você está sem Poké Ball.");return;}const p=v==="bola"?"furtividade":"adestramento";trava=1;const r=await PER.testa({p,bonus:b,uso:v==="comida"?"acalmar":"",por:v==="bola"?"Preparar a Poké Ball em silêncio":"Oferecer comida com calma"});
        if(!r.ok){trava=0;if(r.r==="desastre"){alvoLuta(q);return;}visto(q,m);return;}ui.busy=true;const f=await bicho(q,2);ui.busy=false;trava=0;if(!f){toast("Sem conexão com a PokéAPI. Tente de novo.");return;}
        caca={f,q};c.openCapture({foe:f,info:{pct:1,surpresa:(v==="bola"?25:35)+(r.r==="critico"?15:0)}});
      },[["bola",PER.rot("Lançar a bola de surpresa","furtividade",{bonus:b})],["comida",PER.rot("Oferecer comida","adestramento",{bonus:b})],["luta","Batalhar"],["no","Esperar"]]);
    }
    async function alvoLuta(q){if(trava)return;trava=1;ui.busy=true;const f=await bicho(q,2);ui.busy=false;trava=0;if(!f){toast("Sem conexão com a PokéAPI. Tente de novo.");return;}est().visto=1;caca={f,q};await c.encontra(f,"grass");}
    function ev(x){if(x.k!=="capturar"||!caca||!campo()||!cap())return;if(x.foe&&x.foe!==caca.f&&x.foe.name!==caca.f.name)return;const q=caca.q;caca=null;est().ok=1;q.st="fora";c.save();const t0=Date.now(),z=()=>{if(c.blocked()||W().talking||ui.fighting){if(Date.now()-t0<6e5)setTimeout(z,500);return;}if(campo())fim();};setTimeout(z,900);}
    /* acabou o encontro sem captura: ele corre para outro canto */
    function solto(m){if(!caca||c.blocked()||ui.fighting)return;const q=caca.q;caca=null;if(est().ok||q.st==="fora")return;foge(q,m);}

    /* ---------- itens usados na hora ---------- */
    function usa1(k){
      const p=W().pos,m=aqui(),L=G?.L||[];if(k==="eq-tonico"){if(c.hpNow()>=c.maxHp()){toast("Sua Vida já está cheia.");return;}c.setHp(c.hpNow()+20);c.paintHp();sfx("heal");toast("+20 de Vida.");}
      else if(k==="eq-fumaca"){const P=L.filter(q=>q.st==="caca");for(const q of P){q.st="olha";q.esp=3;q.cam=null;q.at=0;q.bal="?";q.bt=1.6;}calma=3;for(let i=0;i<26&&!lite();i++)W().at(p.x*T+12+Math.random()*50-25,p.y*T+16-Math.random()*26,{vx:Math.random()*30-15,vy:-6-Math.random()*16,g:0,l:0,life:1.4,c:["#e8e8f0","#b8bccc","#8c92a8"][i%3],s:3+i%3});sfx("throw");}
      else if(k==="eq-camufla"){camu=20;for(const q of L)if(q.st!=="preso")q.at=0;for(let i=0;i<16&&!lite();i++)W().at(p.x*T+12+Math.random()*28-14,p.y*T-10+Math.random()*30,{vx:0,vy:10+Math.random()*14,g:0,l:0,life:.9,c:i%2?"#b4dc6c":"#e8f4c0",s:2});sfx("level");}
      else if(k==="eq-chocalho"){let n=0;for(const q of L)if(acordado(q)&&dist(q,p)<16&&q.k!=="alvo"){q.dir=Math.abs(p.x-q.x)>Math.abs(p.y-q.y)?p.x>q.x?"left":"right":p.y>q.y?"up":"down";q.st="olha";q.esp=7;q.cam=null;q.at=0;q.bal="?";q.bt=1.6;n++;}if(!n){toast("Não há vigia por perto para distrair.");return;}sfx("select");}
      else return;EQ.gasta(k);c.save();
    }
    /* ---------- escalar e saltar ---------- */
    const passagem=(m,p,d)=>{for(const [k,L] of [["esc",m.escaladas],["pul",m.saltos]])for(let i=0;i<L.length;i++){const [x,a,b]=L[i];if(Math.abs(p.x-x)>1)continue;if(p.y===b&&d==="up")return {k,i,sobe:1,de:[p.x,b],ate:[p.x,a]};if(p.y===a&&d==="down")return {k,i,sobe:0,de:[p.x,a],ate:[p.x,b]};}return null;};
    const lava=m=>m.mat[K(m,m.saltos[0][0],m.saltos[0][1]+1)]===window.hhWorldGround?.MAT?.lava;
    async function cruza(m,z){
      const e=est(),id=z.k+z.i,livre=e.cordas[id],esc1=z.k==="esc",[x0,y0]=z.de,[x1,y1]=z.ate,dir=z.sobe?"up":"down";W().agacha(false);
      if(esc1&&!z.sobe){W().roteiro([{x:x1*T,y:y1*T,dur:.9,act:"esc",dir:"up"}],()=>{W()._.F.hide=1;W().face("down");c.save();});return;}
      let r={ok:true,r:"sucesso"};if(!livre){trava=1;r=await PER.testa({p:esc1?"atletismo":"acrobacia",corre:esc1?0:1,uso:esc1?"escalar":"saltar",dif:at().duro?"dificil":"normal",por:esc1?"Escalar o paredão":"Saltar para o outro lado"});trava=0;}
      if(r.ok){if(!livre){e.cordas[id]=1;c.save();}if(esc1)W().roteiro([{x:x0*T,y:y0*T-6,dur:.12,act:"esc",dir:"up"},{x:x1*T,y:y1*T+4,dur:r.r==="critico"?.7:1.15,act:"esc",dir:"up"},{x:x1*T,y:y1*T,dur:.16,act:"pul",dir:"up",h:5}],()=>{W()._.F.hide=1;sfx("select");if(!livre)toast("Você prendeu uma corda. Agora dá para subir e descer sem teste.");});
        else W().roteiro([{x:x1*T,y:y1*T,dur:.5,h:30,act:"pul",dir,on:()=>sfx("select")}],()=>{poeira(x1,y1);if(!livre)toast("Salto marcado: daqui em diante é sem teste.");});return;}
      const dor=Math.ceil(((esc1?6:5)+(r.r==="desastre"?6:0)+(!esc1&&lava(m)?4:0))*(EQ?.passivo("queda")?.5:1)),fere=()=>{c.setHp(c.hpNow()-dor);c.paintHp();c.save();sfx("error");toast(`−${dor} de Vida.`);if(c.hpNow()<1)c.endExpedition("Você se machucou feio e foi levado de volta para a cidade.");};
      if(esc1)W().roteiro([{x:x0*T,y:y0*T-6,dur:.12,act:"esc",dir:"up"},{x:x0*T,y:y0*T-34,dur:.75,act:"esc",dir:"up"},{x:x0*T,y:y0*T,dur:.28,act:"cai",dir:"up",ease:1}],()=>{poeira(x0,y0);W().gesto("cansado");fere();});
      else{const ym=(y0+y1)/2;W().roteiro([{x:x0*T,y:ym*T,dur:.34,h:20,act:"pul",dir},{x:x0*T,y:ym*T+1,dur:.25,act:"cai",dir,on:()=>{const q=lava(m);for(let i=0;i<14&&!lite();i++)W().at(x0*T+12,ym*T+18,{vx:Math.random()*80-40,vy:-30-Math.random()*50,g:160,l:0,life:.6,c:q?i%2?"#ffc23c":"#ff7a28":i%2?"#ffffff":"#bfe8fb",s:2});sfx("select");}},{x:x0*T,y:y0*T,dur:.4,h:16,act:"cai",dir}],()=>{W().gesto("cansado");fere();});}
    }
    function poeira(x,y){W()._.F.hide=1;for(let i=0;i<8&&!lite();i++)W().at(x*T+12+Math.random()*12-6,y*T+22,{vx:Math.random()*40-20,vy:-8-Math.random()*14,g:20,l:0,life:.5,c:"#e8dcc0",s:2});}

    /* ---------- provas, rastros e caixas ---------- */
    const coisa=(m,x,y)=>{for(const [k,L] of [["p",m.pistas],["c",m.caixas]])for(let i=0;i<L.length;i++)if(L[i][0]===x&&L[i][1]===y&&!(k==="p"?est().provas[i]||est().tent[i]>=2:est().caixas[i]))return {k,i,x,y};return null;};
    const PROVA=["Um caderno de contas com nomes e valores.","Etiquetas arrancadas de Poké Balls roubadas.","Uma carta marcando a próxima entrega."],RASTRO=["Pegadas frescas, bem espaçadas: ele corre quando se assusta.","Restos de fruta. Ele come sempre a esta hora.","Pelo e folhas amassadas: aqui é onde ele dorme."];
    function olha(m,z){
      const e=est(),pc=cap();
      if(z.k==="p"){const a=pc?"sobrevivencia":"investigacao",dif=e.tent[z.i]?"dificil":"normal";W().say("",[pc?"Alguma coisa passou por aqui.":"Tem coisa escondida aqui."],async v=>{if(!R1[v])return;trava=1;const r=await PER.testa({p:R1[v],dif,uso:"achar",por:pc?"Ler o rastro":"Procurar provas"});trava=0;
          if(r.ok){e.provas[z.i]=1;c.save();sfx("coin");hud();const s=pc?[RASTRO[z.i%3],onde()]:[PROVA[z.i%3]];if(pc)e.sabe=1;W().say("",[...s,pc?"Ficou mais fácil chegar perto dele.":`Prova ${nProvas()} de 3.`]);}
          else{e.tent[z.i]=(e.tent[z.i]||0)+1;c.save();W().say("",[e.tent[z.i]>1?"Nada que sirva. Melhor seguir.":"Não fez sentido ainda. Dá para tentar mais uma vez."]);}},[["a",PER.rot(pc?"Seguir o rastro":"Examinar",a,{dif})],["b",PER.rot("Olhar em volta","percepcao",{dif})],["no","Deixar"]]);const R1={a,b:"percepcao"};return;}
      W().say("",["Uma caixa trancada."],async v=>{const p={f:"atletismo",t:"investigacao"}[v];if(!p)return;trava=1;const r=await PER.testa({p,uso:"abrir",por:v==="f"?"Arrombar a caixa":"Descobrir o segredo do trinco"});trava=0;
        if(r.ok){e.caixas[z.i]=1;const L=[];const g=(2+Math.floor(Math.random()*6))*100;c.trainer().money=Number(c.trainer().money||0)+g;L.push({money:g,name:br(g)});for(let i=0;i<(r.r==="critico"?3:2);i++){const l=c.rollLoot("chest");if(l.slug){c.giveItem(l.slug,l.n);L.push({...l,name:c.itemName(l.slug)});}}c.save();sfx("coin");c.showGot(L,"Dentro da caixa tinha");return;}
        if(v==="f"){e.caixas[z.i]=1;const q=G.L.filter(q=>["vigia","mon"].includes(q.k)&&acordado(q)).sort((a,b)=>dist(a,z)-dist(b,z))[0];c.save();if(q&&dist(q,z)<16){W().say("",["A madeira quebrou com um estrondo."],()=>visto(q,m));return;}W().say("",["A caixa quebrou, e o que tinha dentro também."]);}else W().say("",["O trinco nem se mexeu."]);},[["f",PER.rot("Arrombar","atletismo")],["t",PER.rot("Achar o segredo","investigacao")],["no","Deixar"]]);
    }
    function onde(){const q=G?.L.find(z=>z.k==="alvo"),p=W().pos;if(!q||q.st==="fora")return "";const dx=q.x-p.x,dy=q.y-p.y;return `Ele está ${Math.abs(dx)>Math.abs(dy)?DN[dx>0?"right":"left"]:DN[dy>0?"down":"up"]}, a uns ${Math.round(Math.hypot(dx,dy))} passos.`;}

    /* ---------- botão de ação ---------- */
    const quem=(x,y)=>G?.L.find(q=>q.st!=="fora"&&((q.x===x&&q.y===y)||(q.mv&&q.mv.x===x&&q.mv.y===y)))||null;
    function use(m,x,y){
      if(!campo(m)){if(cartaz(m,x,y)){balcao(regiaoDe(m),"");return true;}return false;}if(!G||trava)return true;
      const q=quem(x,y);if(q){toca(q,m);return true;}const z=coisa(m,x,y)||coisa(m,W().pos.x,W().pos.y);if(z){olha(m,z);return true;}const p=passagem(m,W().pos,W().pos.face);if(p){cruza(m,p);return true;}return false;
    }
    function toca(q,m){
      if(q.k==="chefe"){conversa(q,m);return;}if(q.k==="alvo"){if(q.st==="foge")return;chega(q,m);return;}if(q.st==="preso"&&!q.calmo)return;
      if(q.st==="caca"){apanha(q,m);return;}const b=[["Pelas costas",15]];
      if(q.k==="mon"){W().say("",[`${q.nm} não viu você.`],v=>{if(v==="no"||!v)return;acao(q,m,v);},[["calma",PER.rot("Acalmar","adestramento")],["luta","Batalhar"],["no","Sair de fininho"]]);return;}
      W().say("",["O vigia está de costas."],async v=>{if(v==="luta"){luta(q,m);return;}if(v!=="imob")return;trava=1;const r=await PER.testa({p:"furtividade",bonus:b,por:"Imobilizar o vigia"});trava=0;if(r.ok){q.st="preso";q.calmo=0;q.zt=1e9;q.mv=q.cam=null;est().fora[q.i]=1;c.save();sfx("coin");BB()?.caiu({...q,k:q.of?"oficial":q.k},m);return;}est().visto=1;W().say(q.nm,[BB()?"Passo errado.":"Opa! Achou que eu não ia ouvir?"],()=>luta(q,m));},[["imob",PER.rot("Imobilizar","furtividade",{bonus:b})],["luta","Batalhar"],["no","Sair de fininho"]]);
    }
    function hint(m,x,y){if(!campo(m))return cartaz(m,x,y)?"Ver contratos":"";if(!G)return "";const q=quem(x,y);if(q)return q.k==="chefe"?"Confrontar":q.k==="alvo"?"Chegar perto":q.st==="preso"&&!q.calmo?"":"Agir";const z=coisa(m,x,y)||coisa(m,W().pos.x,W().pos.y);if(z)return z.k==="c"?"Abrir":"Examinar";const p=passagem(m,W().pos,W().pos.face);if(!p)return "";const k=p.k==="esc"?"atletismo":"acrobacia",n=p.k==="esc"?p.sobe?"Escalar":"Descer":"Saltar";return est().cordas[p.k+p.i]||p.k==="esc"&&!p.sobe?n:PER.rot(n,k,{dif:at()?.duro?"dificil":"normal",corre:p.k==="pul"?1:0});}
    const pega=(m,x,y)=>campo(m)?quem(x,y)?[x,y]:quem(x,y+1)?[x,y+1]:coisa(m,x,y)?[x,y]:null:cartaz(m,x,y)||cartaz(m,x,y+1)?ponto(m).slice(0,2):null;
    const passa=(m,to)=>campo(m)?!quem(to.x,to.y):!cartaz(m,to.x,to.y);

    /* ---------- desenho ---------- */
    const DI={};function dither(cor,n){const k=cor+n;if(DI[k])return DI[k];const q=document.createElement("canvas");q.width=q.height=T;const g=q.getContext("2d");g.fillStyle=cor;for(let y=0;y<T;y+=2)for(let x=0;x<T;x+=2){const b=[[0,2],[3,1]][(y>>1)&1][(x>>1)&1];if(b<n)g.fillRect(x,y,2,2);}return DI[k]=q;}
    function flat(q,m){
      if(!campo(m)||!G||G.m!==m)return;const p=W().pos;q.g.globalAlpha=.8;
      for(const z of G.L){if(!acordado(z)||z.mv&&0||Math.abs(z.x-p.x)>16||Math.abs(z.y-p.y)>13)continue;ve(z,m,p);const cor=z.at>.55?"#ff5a3c":z.at>0?"#ff9c2c":z.k==="alvo"?"#8fe0ff":"#ffe04a";for(const [x,y,f] of z.cn)q.g.drawImage(dither(cor,f<=2?3:f<=4?2:1),Math.round(x*T-q.cam.x),Math.round(y*T-q.cam.y));}q.g.globalAlpha=1;
    }
    /* balão de atenção: o ponto de interrogação enche */
    const QM=["..####..",".######.","##....##","##....##",".....##.","....##..","...##...","...##...","........","...##...","...##..."],EX=["...##...","..####..","..####..","..####..","..####..","...##...","...##...","...##...","........","...##...","...##..."];
    function aviso(q,x,y,v,ex){const M=ex?EX:QM,X=x-4,Y=y-13;q.px(X-3,Y-3,14,17,"#181a24");q.px(X-2,Y-2,12,15,"#fffdf3");q.px(X+2,Y+14,4,2,"#181a24");M.forEach((l,j)=>[...l].forEach((z,i)=>{if(z==="#")q.px(X+i,Y+j,1,1,ex?"#e0405a":11-j<=v*11?v>.7?"#e0405a":"#f08a1c":"#c8bfa6");}));}
    const seta=(q,x,y)=>{const b=q.L?0:Math.round(Math.sin(q.t*5)*2);for(let i=0;i<4;i++)q.px(x-4+i,y+i+b,8-i*2,1,i?"#ffe04a":"#fff6b8");q.px(x-2,y-4+b,4,4,"#ffe04a");};
    function ents(E,q,m){
      if(!campo(m)){if(SEMGENTE[m.region]&&regiaoDe(m)){const p=ponto(m),a=AT.placa;if(p&&a)E.push({z:(p[1]+1)*T,fn(){q.spr(a,p[0]*T-a[4],(p[1]+1)*T-a[5]);}});}
        const reg=regiaoDe(m);if(reg&&!SEMGENTE[m.region]){const n=W().people().find(z=>z.exg);if(n&&!n.em&&(abertos(reg).length&&!at()||at()?.reg===reg&&est().ok))E.push({z:1e6,fn(){aviso(q,n.px+12,n.py-30-(q.L?0:Math.round(Math.abs(Math.sin(q.t*3))*2)),1,1);}});}return;}
      if(!G||G.m!==m)return;const p=W().pos,e=est(),perto=(x,y,n)=>Math.abs(x-p.x)+Math.abs(y-p.y)<n;
      const marca=(L,k)=>L.forEach(([x,a,b],i)=>{const on=e.cordas[k+i];if(k==="esc")E.push({z:b*T+2,fn(){if(on){for(let y=a*T+14;y<b*T+8;y+=3){const o=Math.round(Math.sin(y*.13)*1.2);q.px(x*T+11+o,y,3,3,y%6?"#e8c88c":"#a87840");}q.px(x*T+8,a*T+12,9,4,"#6a4422");}else for(let y=a*T+34,j=0;y<b*T;y+=11,j++){q.px(x*T+(j%2?4:14),y,6,3,"#fff2cc");q.px(x*T+(j%2?4:14),y+3,6,1,"#3a2c3a");}}});
        else if(on)E.push({z:b*T+2,fn(){for(const y of [a,b])q.px(x*T+8,y*T+12,8,3,"#ffe04a");}});
        if(!on)for(const y of k==="esc"?[b]:[a,b])if(perto(x,y,7)&&!perto(p.x===x-1||p.x===x+1||p.x===x?p.x:x,y,1))E.push({z:1e6,fn(){seta(q,x*T+12,y*T-6);}});});
      marca(m.escaladas,"esc");marca(m.saltos,"pul");
      m.pistas.forEach(([x,y],i)=>{if(e.provas[i]||e.tent[i]>=2)return;E.push({z:y*T+6,fn(){if(cap()){for(const [a,b] of [[4,15],[10,9],[16,14],[13,3]]){q.px(x*T+a,y*T+b,4,3,"#3c2c24");q.px(x*T+a,y*T+b-2,1,1,"#3c2c24");q.px(x*T+a+3,y*T+b-2,1,1,"#3c2c24");}}else{q.px(x*T+5,y*T+8,14,10,"#3a2c3a");q.px(x*T+6,y*T+9,12,8,"#f4e8c4");for(let j=0;j<3;j++)q.px(x*T+8,y*T+10+j*2,j===2?5:8,1,"#8c7050");q.px(x*T+14,y*T+14,3,3,"#c8433f");}if(!q.L&&(q.t*.6+i*.3)%1<.3)q.star(x*T+17,y*T+5);}});});
      m.caixas.forEach(([x,y],i)=>{const a=AT[e.caixas[i]?"bau1":"bau"]||AT.bau1;if(a)E.push({z:(y+1)*T,fn(){q.spr(a,x*T-a[4],(y+1)*T-a[5]);}});});
      for(const z of G.L){if(z.st==="fora"||z.px<q.cam.x-60||z.px>q.cam.x+(q.x1-q.x0+2)*T+60)continue;const mv=!!z.mv;
        E.push({z:z.py+T-1,q:z,fn(){
          if(z.k==="mon"||z.k==="alvo"){const im=W().mon(z.num,false,true);if(im){if(!z.b.j)z.b.j=window.hhBicho?.jeito?.(z.num)||null;z.b.i=z.i;if(z.st==="preso"&&z.calmo)z.b.fa="dorme",z.b.f0=z.b.f0||q.t;else z.b.fa="";q.bicho(z.b,im,z.px,z.py,z.dir==="right",mv,z.st==="caca"||z.st==="foge"?4:2.1);if(z.k==="alvo"&&!q.L&&(q.t*.8)%1<.35)q.star(z.px+20,z.py-10);}else{q.shadow(z.px+12,z.py+21,8);q.px(z.px+8,z.py+10,8,8,"#3a3a4c");}}
          else{const r=W().npcRow(z.sp),pr=z.st==="preso"&&!z.calmo;q.shadow(z.px+12,z.py+22);q.person("",pr?"down":z.dir,pr?3:mv?4+Math.floor(q.t*(z.st==="caca"?22:14))%8:0,z.px,z.py+(pr?3:0),r);if(pr){q.px(z.px+4,z.py+9,16,3,"#e8c88c");q.px(z.px+4,z.py+11,16,1,"#a87840");}}
          if(z.k==="chefe"||z.k==="alvo"||z.k==="mon"&&perto(z.x,z.y,6))q.tag(z.px,z.py-(z.k==="mon"||z.k==="alvo"?2:0),z.nm);}});
        if(z.st==="preso")continue;const ex=z.st==="caca"||z.bal==="!"&&z.bt>0;if(z.bt>0&&!c.blocked())z.bt-=1/60;if(ex||z.at>.04||z.bal==="?"&&z.bt>0)E.push({z:1e6,fn(){aviso(q,z.px+12,z.py-(z.k==="vigia"||z.k==="chefe"?34:24),z.bal==="?"&&z.bt>0?1:z.at,ex);}});}
    }

    /* ---------- painel do objetivo ---------- */
    let hudEl=null,sig="";
    function casca(){if(!hudEl?.isConnected){hudEl?.remove();hudEl=document.createElement("div");hudEl.className="xp8";hudEl.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;ev.stopPropagation();if(b.dataset.x==="aga")W().agacha();else if(b.dataset.x==="itens"){if(!c.blocked()&&!W().talking&&!trava)EQ?.abre(c,"itens",usa1);return;}else if(!c.blocked()&&!W().talking&&!trava){if(est().ok)volta();else sai();}W().focus();});(W().lat||W().el).prepend(hudEl);}}
    function hudBal(p){
      const ag=!!W().agachado,cac=G?.L.filter(q=>q.st==="caca").length||0,s=["b",p.sig,ag,cac].join();if(s===sig&&hudEl?.isConnected)return;sig=s;casca();
      hudEl.innerHTML=`<b>${esc(p.t)}</b><p>${cac?'<em class="p">Viram você: se esconda!</em>':esc(p.tx)}</p>${p.pi?`<div><span title="${esc(p.ti)}">${p.pi.map(v=>`<i class="${v?"on":""}"></i>`).join("")}</span><small>${esc(p.ti)}</small></div>`:""}<footer><button type="button" data-x="aga" aria-pressed="${ag}">Agachar</button><button type="button" data-x="itens">Itens</button><button type="button" data-x="sai">Sair</button></footer>`;
    }
    function hud(){
      const m=aqui(),on=campo(m)&&at()&&ui.view==="world";W()?.el.classList.toggle("expd",!!campo(m));if(!on){hudEl?.remove();hudEl=null;sig="";return;}
      const bb=BB();if(bb){hudBal(bb.painel(m));return;}const e=est(),a=at(),n=nProvas(),ag=!!W().agachado,d=e.sabe&&a.k==="cap"&&!e.ok?onde():"",cac=G?.L.filter(q=>q.st==="caca").length||0,s=[a.id,n,ag,e.ok,e.visto,d,cac].join();if(s===sig&&hudEl?.isConnected)return;sig=s;
      casca();
      hudEl.innerHTML=`<b>${esc(a.k==="cap"?`Capturar ${a.n}`:`Prender ${a.n}`)}</b><p>${e.ok?"Missão cumprida":cac?'<em class="p">Viram você: se esconda!</em>':d?esc(d):a.k==="cap"?"Siga os rastros":"Ache provas e chegue ao chefe"}</p><div><span title="${a.k==="cap"?"Rastros":"Provas"}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</span><small class="${e.visto?"v":""}">${e.visto?"Já viram você":"Ninguém viu você"}</small></div><footer><button type="button" data-x="aga" aria-pressed="${ag}">Agachar</button><button type="button" data-x="itens">Itens</button><button type="button" data-x="sai">${e.ok?"Voltar":"Sair"}</button></footer>`;
    }
    function onMap(m){if(!campo(m)){G=null;caca=null;hud();return;}if(at())monta(m);calma=1.5;camu=0;hud();}
    function leave(to){if(to!=="volta")return false;if(est().ok)volta();else sai();return true;}
    function tickFora(m){if(caca)solto(m);}
    const noMapa=m=>{if(!campo(m)||G?.m!==m||!at())return [];const e=est(),o=[];if(e.ok)return o;for(const q of G.L){if(q.st==="fora")continue;if(q.k==="chefe"&&nProvas()>=2)o.push({n:q.nm,x:q.x,y:q.y});if(q.k==="alvo"&&e.sabe)o.push({n:q.nm,x:q.x,y:q.y});}return o;};
    return {campo,noMapa,people,name,talk,use,hint,pega,passa,ents,flat,hud,ev,onMap,leave,tick(dt,m){tick(dt,m);if(campo(m))tickFora(m);},get on(){return false;},chama,luta:(q,m)=>luta(q,m),alerta(x,y){const q=G?.L.filter(q=>["vigia","mon"].includes(q.k)&&acordado(q)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(q)visto(q,aqui());},limpaMapa(){if(G)for(const q of G.L)q.st="fora";hud();},_:{est,get G(){return G;},entra,volta,aceita,abertos,ponto,visto,limpa,set calma(v){calma=v;}}};
  };
})();
