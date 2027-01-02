/* ============================================================
   V8 — Equipe Balance: pistas nas rotas, o marco escondido de cada região, a fortaleza (forjas de Dark Ball, jaulas,
   documentos, a grade) e o Fiel que comanda tudo. Vigias, visão e combate são os de exped-v8.js.
   Textos e contas em balanca-regras-v8.js. Andamento na ficha: world.bl[região]
   explore-v7.js chama hhBalanca(ctx).
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhBalancaRegras;if(!R)return;
  window.hhBalanca=c=>{
    const {esc,toast,sfx,ui}=c,T=24,W=()=>window.hhWorld,AT=window.hhWorldAtlas||{},PER=c.per,X=()=>c.exped?.(),de=L=>L[Math.floor(Math.random()*L.length)],br=n=>"₽ "+Number(n).toLocaleString("pt-BR"),lite=()=>document.documentElement.classList.contains("hh-lite");
    const B=R.B,tem=reg=>!!B[reg],aqui=()=>W()?.cur;
    const st=reg=>{const w=c.wst(),b=w.bl=w.bl&&typeof w.bl==="object"?w.bl:{};return b[reg]=R.normal(b[reg]);},livre=reg=>!!c.wst().bl?.[reg]?.ok,aberta=reg=>tem(reg)&&st(reg).p>=R.PISTAS;
    /* o que exped-v8.js lê no lugar do contrato */
    const estado=m=>{const q=st(m.bal.reg)[m.bal.k];for(const k of ["tent","caixas","cordas","fora","provas"])q[k]=q[k]&&typeof q[k]==="object"?q[k]:{};return q;};
    const contrato=m=>({id:`bal:${m.bal.reg}:${m.bal.k}`,reg:m.bal.reg,k:"bal",n:B[m.bal.reg].n,t:B[m.bal.reg].base,duro:0});
    const total={rota:6,base:8},membros=m=>m.membros.filter(q=>q.k!=="chefe"&&q.k!=="mon").length;
    const resta=reg=>total.base-Object.keys(st(reg).base.fora).length,fechada=m=>m.bal?.k==="base"&&!livre(m.bal.reg)&&resta(m.bal.reg)>0;

    /* ---------- marco escondido ---------- */
    const pt=new WeakMap();
    function ponto(m){if(!pt.has(m))pt.set(m,tem(m.region)&&B[m.region].onde===m.id?R.ponto(m):null);return pt.get(m);}
    const noMarco=(m,x,y)=>{if(m.bal||!tem(m.region)||!aberta(m.region))return false;const p=ponto(m);return !!p&&p[0]===x&&p[1]===y;};

    /* ---------- pistas: quem é vencido na rota entrega uma ---------- */
    function pegou(m){
      const reg=m.region;if(!tem(reg)||m.bal)return [];const q=st(reg);if(q.ok||q.p>=R.PISTAS)return [];const M=W().map(B[reg].onde),p=ponto(M)||[M.w>>1,M.h>>1],k=q.p++;c.save();sfx("level");
      setTimeout(()=>W().call(k<2?`Pista ${k+1} de ${R.PISTAS} sobre a base de <b>${esc(c.regions[reg].name)}</b>`:`A base da Equipe Balance em <b>${esc(c.regions[reg].name)}</b> foi localizada`,"Ver",()=>abre(),12000,{tipo:"Perigo",rotulo:"Equipe Balance"}),400);
      return [`${de(["Um papel caiu do bolso dele.","Ela deixou um mapa rasgado para trás.","Havia um recado dentro do casaco."])} ${R.pista(reg,k,M,p)}`];
    }
    /* quanto a equipe aparece nas áreas: some quando a região é libertada */
    const presenca=m=>!tem(m.region)?null:livre(m.region)?0:aberta(m.region)?.18:.6;

    /* ---------- entrar e sair ---------- */
    async function vai(id,x,y,f){ui.busy=true;sfx("page");await c.cover("tech");W().el.querySelector(".w8-calls")?.replaceChildren();await W().enter(id,x??null,y??null,f||"up",{now:1});ui.busy=false;await c.reveal();}
    async function entra(reg){if(ui.busy)return;if(!c.teamState().some(q=>!q.fainted)){W().say("",["Seu time precisa descansar antes."]);return;}const p=W().pos,q=st(reg);q.volta={map:p.map,x:p.x,y:p.y};c.save();await vai(`bal-${reg}-rota`);if(!q.viu){q.viu=1;c.save();W().say("",["O caminho se fecha atrás de você.","Há vigias adiante. Agachar e usar o mato alto ajuda a passar sem ser visto.","Quem cair aqui não volta. O que você fizer fica feito."]);}}
    async function volta(msg){const m=aqui(),v=m?.bal&&st(m.bal.reg).volta;if(ui.busy)return;if(v?.map&&W().maps().includes(v.map))await vai(v.map,v.x,v.y,"down");else{const k=W().center[c.X().region]||W().center.sylphora;await vai(k[0],k[1],k[2]);}if(msg)W().say("",[msg]);}
    function sai(){W().say("",["Voltar para a região? A base continua como você deixou."],v=>{if(v==="y")volta();},[["y","Sair"],["n","Ficar"]]);}

    /* ---------- a equipe lá dentro ---------- */
    const nome=q=>q.k==="chefe"?B[aqui().bal.reg].n:q.k==="oficial"?"Contrapeso":"Peso";
    const pele=(q,i,reg)=>q.k==="chefe"?`bal_${reg}`:q.k==="oficial"?i%2?"balancac":"balancax":i%2?"balancaf":"balancam";
    const fala=(q,k)=>de(R.FALA[q.k==="oficial"?"Contrapeso":"Peso"][k]);
    async function time(q){
      const reg=aqui().bal.reg,b=B[reg];if(q.k!=="chefe")return c.life.makeFoes({types:[...new Set([...b.tp,"Dark"])],hard:q.k==="oficial"?3:1},q.k==="oficial"?3:2);
      const lv=c.regions[reg].lv,n=R.nivelChefe(c.teamAvg(),lv,R.nn(st(reg).base.maq)),S=window.hhArenaSurvival,F=await Promise.all(b.esp.map(async(sp,i)=>{for(let k=0;k<2;k++)try{return await S.makeSpecies(sp,n+(i===b.esp.length-1?2:0),Math.round((n-lv[0])*1.5)+8);}catch(e){}return null;}));return F.every(Boolean)?F:[];
    }
    const solta=F=>F?.length?`A Dark Ball de ${F[F.length-1].name} se parte. Ele olha em volta, como quem acorda, e vai embora livre.`:"";
    /* alguém caiu (vencido ou amarrado) */
    function caiu(q,m,F){
      const reg=m.bal.reg;c.save();if(q.k==="chefe"){liberta(q,m,F);return;}if(q.k==="mon")return;const L=F?[fala(q,"w"),solta(F)].filter(Boolean):[];
      if(m.bal.k==="base"){const r=resta(reg);if(!r){L.push("Um estalo de ferro ecoa no fundo da base. A grade do Fiel se abriu.");sfx("level");}else if(q.k==="oficial")L.push(r>1?`Ainda restam ${r} na base.`:"Resta só 1 na base.");}
      if(L.length)W().say(q.nm,L);X()?.hud();
    }
    function liberta(q,m,F){
      const reg=m.bal.reg,s=st(reg),b=B[reg],p=R.premio(c.regions[reg].lv),t=c.trainer(),L=[{money:p.g,name:br(p.g)}];s.ok=Date.now();for(let i=0;i<14;i++){s.base.fora[i]=1;s.rota.fora[i]=1;}
      t.money=Number(t.money||0)+p.g;for(const [k,n] of p.i){c.giveItem(k,n);L.push({slug:k,n,name:c.itemName(k),tier:"e"});}for(let i=0;i<2;i++){const l=c.rollLoot("boss",b.tp);if(l.slug){c.giveItem(l.slug,l.n);L.push({...l,name:c.itemName(l.slug)});}}
      const w=c.wst(),rb=w.stolen;if(rb){if(rb.money)t.money+=rb.money;for(const k in rb.items||{})c.giveItem(k,rb.items[k]);delete w.stolen;}
      c.log(`${c.regions[reg].name} está livre da Equipe Balance.`,"good");c.fato?.({k:"treinador"});c.save();c.renderAll?.();c.render();X()?.limpaMapa?.();sfx("level");
      W().say(b.n,[...b.cai,solta(F)].filter(Boolean),()=>W().say("",["As máquinas param, uma por uma. Do lado de fora, os vigias largam as máscaras no chão e correm.",`${c.regions[reg].name} está livre.`],()=>{c.showGot(L,"Você encontrou no cofre");W().tell("bal",{r:reg});}));
    }
    function chefe(q,m){
      const b=B[m.bal.reg];if(!c.teamState().some(z=>!z.fainted)){c.endExpedition("Sem time para se defender, você foi levado para fora.");return;}q.dir="down";const n=R.nn(st(m.bal.reg).base.maq);
      W().say(b.n,[...b.oi,...(n?[n>2?"Você apagou as três forjas. Eles estão quase acordados… não importa.":"As forjas que você parou fazem falta. Mas não o bastante."]:[])],v=>{if(v==="luta")X()?.luta(q,m);},[["luta","Batalhar"],["no","Recuar"]]);
    }
    /* perdeu lá dentro: jogam para fora, e levam alguma coisa */
    const perdeu=q=>q.k==="chefe"?"O Fiel nem olhou para trás. Jogaram você na entrada.":"Arrastaram você até a entrada.";

    /* ---------- forjas, jaulas, documentos ---------- */
    const acha=(L,x,y,w)=>(L||[]).findIndex(([a,b])=>y===b&&x>=a&&x<a+w),em=(m,x,y)=>{if(!m.bal)return null;let i=acha(m.forjas,x,y,3);if(i>=0)return {k:"f",i};i=acha(m.jaulas,x,y,2);if(i>=0)return {k:"j",i};i=acha(m.papeis,x,y,2);if(i>=0)return {k:"d",i};i=acha(m.grade,x,y,1);if(i>=0&&fechada(m))return {k:"g",i};return null;};
    const preso=(reg,i)=>window.hhExpedRegras?.F[reg]?.a[i%3]||["eevee",133],nmP=s=>window.hhExpedRegras?.nome(s)||s;
    let trava=0;
    async function testa(p,dif,por,uso){trava=1;const r=await PER.testa({p,dif,por,uso});trava=0;return r;}
    function forja(m,i){
      const q=st(m.bal.reg).base;if(q.maq[i]){W().say("",["A forja está parada. O líquido não se mexe mais."]);return;}
      W().say("",["Uma forja de Dark Ball. O líquido roxo gira devagar dentro do vidro, e parece girar na sua direção.","Parar a forja enfraquece o time do Fiel."],async v=>{const P={a:["investigacao","Achar o registro certo"],b:["atletismo","Quebrar o vidro"],c:["ocultismo","Enfrentar o que há no líquido"]}[v];if(!P)return;const r=await testa(P[0],"normal",P[1]);
        if(r.ok){q.maq[i]=1;c.save();sfx("encounter");if(!lite())for(let k=0;k<26;k++)W().at((m.forjas[i][0]+1.5)*T+Math.random()*50-25,(m.forjas[i][1]-1)*T-Math.random()*40,{vx:Math.random()*70-35,vy:-20-Math.random()*50,g:90,l:0,life:.9,c:k%3?"#a866f4":"#e6bcff",s:2+k%2});W().say("",[v==="c"?"A coisa no vidro recua. A luz se apaga.":"O vidro escurece e a luz se apaga.",`Forja ${R.nn(q.maq)} de 3 parada.`]);X()?.hud();return;}
        if(v==="c"){c.setHp(c.hpNow()-8);c.paintHp();c.save();if(c.hpNow()<1){c.endExpedition("Você desmaiou diante da forja e acordou longe dali.");return;}W().say("",["Por um instante você quis o contrário de tudo o que quer. Custou 8 de Vida."]);return;}
        W().say("",["A forja apita. Alguém vem ver o que foi."],()=>X()?.alerta(m.forjas[i][0]+1,m.forjas[i][1]+1));},[["a",PER.rot("Desligar","investigacao")],["b",PER.rot("Quebrar","atletismo")],["c",PER.rot("Encarar o líquido","ocultismo")],["no","Deixar"]]);
    }
    function jaula(m,i){
      const q=st(m.bal.reg).base,[sl,num]=preso(m.bal.reg,i),n=nmP(sl);if(q.jau[i]){W().say("",["A jaula está vazia."]);return;}
      W().say("",[`Um ${n} encolhido no fundo da jaula. Ainda não foi marcado.`],async v=>{const P={a:["atletismo","Forçar as barras"],b:["adestramento","Acalmar para alcançar a tranca"]}[v];if(!P)return;const r=await testa(P[0],"normal",P[1],v==="b"?"acalmar":"abrir");if(!r.ok){W().say("",[v==="a"?"As barras nem entortaram.":`${n} se encolhe ainda mais. Melhor tentar de outro jeito.`]);return;}
        q.jau[i]=1;const l=c.rollLoot("chest");if(l.slug)c.giveItem(l.slug,l.n);c.save();sfx("heal");W().say("",[`${n} encosta a cabeça na sua mão e dispara para a saída.`,...(l.slug?[`No chão da jaula ficou ${c.itemName(l.slug)} ×${l.n}.`]:[])]);},[["a",PER.rot("Forçar as barras","atletismo")],["b",PER.rot("Acalmar e abrir","adestramento")],["no","Deixar"]]);
    }
    function papel(m,i){const q=st(m.bal.reg);q.docs[i]=1;c.save();sfx("page");W().say("",B[m.bal.reg].docs[i],null,null,{tipo:"placa"});}
    function use(m,x,y){
      if(trava)return true;if(noMarco(m,x,y)){const r=m.region;W().say("",livre(r)?["A agulha de pedra perdeu o brilho. O caminho está vazio."]:["Uma agulha de pedra preta. O prumo gravado nela aponta para um caminho que não estava ali.",`${B[r].rota}.`],v=>{if(v==="y")entra(r);},[["y","Seguir o caminho"],["n","Agora não"]]);return true;}
      const z=em(m,x,y);if(!z)return false;if(z.k==="g"){W().say("",[`A grade só abre quando não restar ninguém para defender o Fiel. ${resta(m.bal.reg)===1?"Resta 1":`Restam ${resta(m.bal.reg)}`} na base.`]);return true;}({f:forja,j:jaula,d:papel})[z.k](m,z.i);return true;
    }
    const hint=(m,x,y)=>{if(noMarco(m,x,y))return "Examinar";const z=em(m,x,y);if(!z)return "";const q=st(m.bal.reg).base;return z.k==="f"?q.maq[z.i]?"":"Parar a forja":z.k==="j"?q.jau[z.i]?"":"Abrir a jaula":z.k==="d"?"Ler":"Grade fechada";};
    const pega=(m,x,y)=>{for(const d of [0,1])if(noMarco(m,x,y+d)||em(m,x,y+d))return [x,y+d];return null;},passa=(m,to)=>!noMarco(m,to.x,to.y)&&!(fechada(m)&&acha(m.grade,to.x,to.y,1)>=0);

    /* ---------- desenho ---------- */
    const poe=(E,q,n,x,y)=>{const a=AT[n];if(a)E.push({z:(y+1)*T-1,fn(){q.spr(a,x*T-a[4],(y+1)*T-a[5]);}});};
    function ents(E,q,m){
      if(!m.bal){if(!tem(m.region)||!aberta(m.region))return;const p=ponto(m);if(!p)return;poe(E,q,"bal_marco",p[0],p[1]);if(!q.L&&!livre(m.region)&&(q.t*.6)%1<.3)E.push({z:1e6,fn(){q.star(p[0]*T+13,p[1]*T-50);}});return;}
      if(m.bal.k!=="base")return;const s=st(m.bal.reg).base,on=!livre(m.bal.reg);
      m.forjas.forEach(([x,y],i)=>{const para=s.maq[i]||!on;poe(E,q,para?"bal_forja1":"bal_forja",x,y);if(!para&&!q.L&&Math.random()<.10)q.parts.push({x:(x+1.5)*T+Math.random()*30-15,y:(y-1)*T,vx:Math.random()*6-3,vy:-14-Math.random()*10,g:0,l:0,life:1.4,c:Math.random()<.5?"#a866f4":"#e6bcff",s:1+(Math.random()<.3)});});
      m.jaulas.forEach(([x,y],i)=>{if(!s.jau[i]&&on){const [,num]=preso(m.bal.reg,i),im=W().mon(num,false,true);if(im)E.push({z:(y+1)*T-3,fn(){const g=q.g,k=Math.min(1,34/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k);g.drawImage(im,Math.round((x+1)*T-w/2-q.cam.x),Math.round((y+1)*T-8-h-q.cam.y),w,h);}});}poe(E,q,s.jau[i]||!on?"bal_jaula1":"bal_jaula",x,y);});
      m.papeis.forEach(([x,y],i)=>{E.push({z:(y+1)*T+1,fn(){q.px(x*T+12,y*T-2,13,9,"#3a2c3a");q.px(x*T+13,y*T-1,11,7,"#f4e8c4");for(let j=0;j<3;j++)q.px(x*T+15,y*T+j*2,j===2?4:7,1,"#8c7050");if(!st(m.bal.reg).docs[i]&&!q.L&&(q.t*.6+i*.3)%1<.3)q.star(x*T+24,y*T-5);}});});
      if(fechada(m))poe(E,q,"bal_grade",m.grade[0][0],m.grade[0][1]);
    }
    const noMapa=m=>{const o=[];if(!m.bal){const p=tem(m.region)&&aberta(m.region)&&!livre(m.region)&&ponto(m);if(p)o.push({i:"alvo",n:"Marco da Equipe Balance",x:p[0],y:p[1]});return o;}if(m.bal.k==="rota"){o.push({n:B[m.bal.reg].base,x:34,y:28});return o;}if(livre(m.bal.reg))return o;const s=st(m.bal.reg).base;m.forjas.forEach(([x,y],i)=>{if(!s.maq[i])o.push({n:"Forja de Dark Ball",x:x+1,y});});if(!fechada(m))o.push({n:B[m.bal.reg].n,x:22,y:6});return o;};
    /* painel da esquerda, lá dentro */
    function painel(m){const reg=m.bal.reg,s=st(reg),ba=m.bal.k==="base",v=Object.keys(s[m.bal.k].fora).filter(k=>m.membros[k]&&m.membros[k].k!=="mon"&&m.membros[k].k!=="chefe").length;return {ok:s.ok,t:m.name,tx:s.ok?"Região livre":ba?resta(reg)?`Restam ${resta(reg)} na base`:`Enfrente ${B[reg].n}`:"Chegue à fortaleza",pi:ba?[0,1,2].map(i=>!!s.base.maq[i]):null,ti:"Forjas paradas",sig:[reg,m.bal.k,v,R.nn(s.base.maq),s.ok].join()};}

    /* ---------- dossiê: o que já se sabe da equipe ---------- */
    let box=null;const fecha=()=>{if(!box)return;box.remove();box=null;document.removeEventListener("keydown",tecla,true);W()?.focus?.();},tecla=e=>{if(!box)return;e.stopPropagation();if(e.key==="Escape"){e.preventDefault();fecha();}};
    function abre(sel){
      fecha();const L=R.REGS.filter(r=>c.known(r));if(!L.length)return;const reg=L.includes(sel)?sel:L.includes(c.X().region)&&!sel?c.X().region:L[0],s=st(reg),b=B[reg],n=R.influencia(s,total),M=s.p?W().map(b.onde):null,p=M&&(ponto(M)||[M.w>>1,M.h>>1]),conhece=s.ok||aqui()?.bal?.reg===reg||s.viu;
      box=document.createElement("div");box.className="bq8";box.innerHTML=`<section role="dialog" aria-modal="true" aria-label="Equipe Balance"><header><h2>Equipe Balance</h2><button type="button" data-b="x" aria-label="Fechar">✕</button></header>
        <nav>${L.map(r=>{const k=R.influencia(st(r),total);return `<button type="button" data-b="r" data-v="${r}" aria-pressed="${r===reg}"><b>${esc(c.regions[r].name)}</b><span class="inf${k?"":" z"}"><i style="width:${k}%"></i></span><small>${k?`${k}%`:"Livre"}</small></button>`;}).join("")}</nav>
        <main><div class="ch"><figure class="${conhece?"":"vu"}"><i style="background-image:url(${window.hhTreinador.src(`bal_${reg}`,"frente")})"></i></figure><div><small>${esc(b.t)}</small><h3>${conhece?esc(b.n):"Comandante desconhecido"}</h3><p>${s.ok?`Derrotado em ${new Date(s.ok).toLocaleDateString("pt-BR")}. A região está livre.`:s.p>=R.PISTAS?`${esc(b.base)}. Membros na base: ${resta(reg)} de ${total.base}.`:"Vença membros da equipe nas rotas da região para achar a base."}</p></div></div>
        <h4>Pistas</h4><ol class="pi">${Array.from({length:R.PISTAS},(_,i)=>`<li class="${i<s.p?"on":""}">${i<s.p?esc(R.pista(reg,i,M,p)):"Ainda não encontrada"}</li>`).join("")}</ol>
        ${s.p>=R.PISTAS?`<h4>Forjas paradas: ${R.nn(s.base.maq)} de 3</h4>`:""}${R.nn(s.docs)?`<h4>Documentos</h4>${Object.keys(s.docs).map(i=>b.docs[i]?`<blockquote><b>${esc(b.docs[i][0])}</b>${b.docs[i].slice(1).map(z=>`<p>${esc(z)}</p>`).join("")}</blockquote>`:"").join("")}`:""}</main></section>`;
      box.addEventListener("click",e=>{e.stopPropagation();const k=e.target.closest("[data-b]");if(!k){if(e.target===box)fecha();return;}if(k.dataset.b==="x")fecha();else{sfx("select");abre(k.dataset.v);box.querySelector(`[data-v="${k.dataset.v}"]`)?.focus();}});for(const t of ["pointerdown","pointerup","wheel"])box.addEventListener(t,e=>e.stopPropagation(),{passive:true});
      document.addEventListener("keydown",tecla,true);(c.root||document.body).append(box);box.querySelector("[data-b=x]").focus();
    }
    return {st,tem,livre,aberta,estado,contrato,ponto,pegou,presenca,entra,volta,sai,nome,pele,time,fala,caiu,chefe,perdeu,use,hint,pega,passa,ents,noMapa,painel,abre,fecha,get on(){return !!box;},resta,peer(p,o){const r=String(p.r||"");if(tem(r)&&c.known(r))W().call(`<b>${esc(o.name)}</b> libertou ${esc(c.regions[r].name)} da Equipe Balance`,"",null,9000,{tipo:"Grupo"});}};
  };
})();
