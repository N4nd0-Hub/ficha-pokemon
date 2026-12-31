/* ============================================================
   V8 — Cidades da Aventura vivas: moradores com nome, crianças correndo, mural da
   praça, missões e estima. O mesmo jeito de Arkadora, sem precisar de mesa: o
   andamento fica na ficha (world.cid). explore-v7.js chama hhCidades(ctx).
   ============================================================ */
(function(){
  "use strict";
  const D=window.hhCidadesDados;if(!D)return;
  window.hhCidades=c=>{
    const W=()=>window.hhWorld,AT=window.hhWorldAtlas||{},BD=window.hhWorldBuilder,{esc,toast,sfx}=c,T=24;
    const pick=L=>L[Math.floor(Math.random()*L.length)],br=n=>Number(n).toLocaleString("pt-BR");
    const h2=(a,b,s)=>{let n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(s|0,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;};
    const dayN=()=>{const d=new Date();return Math.floor((Date.now()-d.getTimezoneOffset()*6e4)/864e5);},aqui=()=>W()?.cur?.id,C=id=>D.CIDADES[id]||null;
    /* a cidade em que se está, também dentro das casas dela */
    const PRE={alta:"altamuralha",hel:"helikon",syl:"sylphora",ner:"nerona",ael:"aelora",let:"lethe",typ:"typhon",neo:"neoastra"},cidadeDe=id=>C(id)?id:PRE[String(id||"").split("-")[0]]||"";
    function eu(id){const w=c.wst(),q=w.cid=w.cid&&typeof w.cid==="object"?w.cid:{},r=q[id]=q[id]&&typeof q[id]==="object"?q[id]:{};r.e=Number(r.e)||0;r.m=r.m||{};if(r.d?.d!==dayN())r.d={d:dayN(),r:{}};return r;}
    const est=(id,m)=>eu(id).m[m]||null,ativa=(id,q)=>est(id,q.id)?.s===1,feita=(id,q)=>est(id,q.id)?.s===2,pode=(id,q)=>!est(id,q.id)&&eu(id).e>=q.e;
    const nome=(id,k)=>C(id).g.find(q=>q[0]===k)?.[1]||C(id).k.find(q=>q[0]===k)?.[1]||k;
    const recs=id=>D.diarias(id,dayN(),h2),recP=(id,i)=>{const r=eu(id).d.r;return r[i]=r[i]||{p:[],s:0};};
    const item=s=>c.itemName(s),tem=s=>c.tem(s),TP=t=>c.tipoNome?.[t]||t;
    const custo=q=>q.leva||[];
    function estima(id,n){const q=eu(id),a=D.nivel(q.e);q.e+=n;const b=D.nivel(q.e);c.save();if(b>a)setTimeout(()=>{sfx("level");W().call(`Em ${esc(C(id).n)}, agora você é <b>${esc(D.NIVEL[b].n)}</b>: ${Math.round(D.NIVEL[b].d*100)}% de desconto na Loja daqui.`,"",null,9000);},900);}
    const desc=()=>{const id=cidadeDe(aqui());return c.ui.view==="world"&&id&&/loja/.test(aqui()||"")?D.NIVEL[D.nivel(eu(id).e)].d:0;};
    function aviso(id,q,p,dia){const [a,b]=D.passo(q,p);W().call(dia?`Recado do dia: ${a}/${b}${a>=b?". Receba no mural da praça.":""}`:`<b>${esc(q.n)}</b> ${a}/${b}${a>=b?`. Volte a falar com ${esc(nome(id,q.de))}.`:""}`,"",null,5000);}
    function soma(id,q,k,dia){const m=dia?recP(id,q.i):est(id,q.id);if(!m||m.s===(dia?1:2)||m.p.includes(k)||D.pronta(q,m.p))return false;m.p.push(k);c.save();aviso(id,q,m.p,dia);return true;}
    const cada=(id,f)=>{for(const q of C(id).m)if(ativa(id,q))f(q,0);for(const q of recs(id))if(!recP(id,q.i).s)f(q,1);};
    /* vitória, captura e treinador valem na região da cidade */
    function ev(e){if(!["vencer","capturar","treinador"].includes(e.k))return;const id=Object.keys(D.CIDADES).find(k=>k===cidadeDe(aqui()))||"";if(!id)return;cada(id,(q,dia)=>{if(D.anda(q,e))soma(id,q,"v"+Date.now()+Math.random().toString(36).slice(2,5),dia);});}

    /* ---------- moradores: lugares livres perto da praça, sempre os mesmos ---------- */
    const lugar={};
    function lugares(m){
      if(lugar[m.id]?.m===m)return lugar[m.id];const Cc=C(m.id),w=m.w,K=(x,y)=>y*w+x,[sx,sy]=m.mural||m.spawn,L=[];
      const aberto=(x,y)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=K(x+i,y+j);if(x+i<1||y+j<1||x+i>=w-1||y+j>=m.h-1||!m.reach[k]||m.solid[k]||m.warps.has(k)||m.acts.has(k)||m.stair[k]||m.ledge[k]||m.mat[k]===2)return false;}for(let j=1;j<3;j++)if(m.warps.has(K(x,y-j))||m.acts.has(K(x,y-j)))return false;return !m.npcs.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<3);};
      for(let y=2;y<m.h-2;y++)for(let x=2;x<w-2;x++){const d=Math.abs(x-sx)+Math.abs(y-sy);if(d>3&&d<30&&aberto(x,y))L.push([x,y,d]);}
      const pega=(n,a,b,s)=>{const o=[],q=L.filter(z=>z[2]>=a&&z[2]<=b).map((z,i)=>[...z,h2(i,s,m.w)]).sort((x,y)=>x[3]-y[3]);for(const z of q){if(o.length>=n)break;if([...o,...(lugar.t||[])].every(p=>Math.abs(p[0]-z[0])+Math.abs(p[1]-z[1])>5)){o.push(z);}}lugar.t=[...(lugar.t||[]),...o];return o;};
      lugar.t=[];const r={m,g:pega(Cc.g.length,4,24,3),k:pega(3,3,16,5),a:pega(12,8,30,7)};return lugar[m.id]=r;
    }
    function people(m){const Cc=C(m.id);if(!Cc)return [];const L=lugares(m),o=[];Cc.g.forEach(([k,nm,sp],i)=>{const p=L.g[i];if(p)o.push({id:sp,x:p[0],y:p[1],face:"down",look:["down","left","right"],nm,cid:k,say:["…"]});});Cc.k.forEach(([k,nm,sp],i)=>{const p=L.k[i];if(p)o.push({id:sp,x:p[0],y:p[1],face:"down",nm,cid:k,kid:1,walk:4,say:["Oi!"]});});return o;}

    /* ---------- conversa ---------- */
    const vez={},KID=["Aposto que você não me alcança!","Não corre na fonte, senão a guarda briga.","Meu Pokémon imaginário é nível 100."];
    function talk(n){
      const id=aqui(),k=n.cid;if(!k||!C(id))return false;const nm=n.nm,M=C(id).m;if(n.kid)toca(n);
      cada(id,(q,dia)=>{if(dia&&q.fala?.includes(k))soma(id,q,k,1);});
      const r=M.find(q=>ativa(id,q)&&q.fala?.includes(k)&&!est(id,q.id).p.includes(k));
      if(r){W().say(nm,r.alvo?.[k]||[pick(["Ah, então é você! Já ouvi falar.","Prazer! Se precisar, é só chamar."]),falaDe(id,k)],()=>soma(id,r,k,0));return true;}
      const p=M.find(q=>q.de===k&&ativa(id,q)&&D.pronta(q,est(id,q.id).p));
      if(p){const L=custo(p);if(!L.length){entrega(id,p);return true;}W().say(nm,[`Você trouxe ${L.map(([s,q])=>`${q} ${item(s)}`).join(" e ")}?`],v=>{if(v==="y")entrega(id,p);},[["y","Entregar"],["n","Agora não"]]);return true;}
      const nova=M.find(q=>q.de===k&&pode(id,q)),meio=M.find(q=>q.de===k&&ativa(id,q)),O=[];if(nova)O.push(["m","Posso ajudar?"]);if(meio)O.push(["q","Sobre a missão"]);
      if(!O.length){W().say(nm,[n.kid?pick(KID):falaDe(id,k)]);return true;}
      W().say(nm,nova?[pick(["Ei, você! Tem um minuto?","Que bom que apareceu. Posso pedir uma coisa?"])]:[falaDe(id,k)],v=>{if(v==="q")W().say(nm,[meio.on]);else if(v==="m")W().say(nm,nova.tx,z=>{if(z==="y")aceita(id,nova);},[["y","Pode deixar"],["n","Agora não"]]);},[...O,["n","Tchau"]]);return true;
    }
    function falaDe(id,k){const L=C(id).g.find(q=>q[0]===k)?.[3]||KID;vez[k]=((vez[k]??-1)+1)%L.length;return L[vez[k]];}
    function aceita(id,q){eu(id).m[q.id]={s:1,p:[]};c.save();sfx("page");W().call(`Nova missão: <b>${esc(q.n)}</b>. ${esc(q.on)}`,"",null,8000);}
    function gasta(L){for(const [s,n] of L)if(tem(s)<n){toast(`Falta ${item(s)}: você tem ${tem(s)} de ${n}.`);return false;}for(const [s,n] of L)for(let i=0;i<n;i++)c.takeOne(s);return true;}
    function dinheiro(n){const t=c.trainer();t.money=Number(t.money||0)+n;}
    function entrega(id,q){const m=est(id,q.id);if(!m||m.s!==1||!D.pronta(q,m.p)||!gasta(custo(q)))return;m.s=2;m.p=[];dinheiro(q.p.g);const G=[{money:q.p.g,name:"₽ "+br(q.p.g)}];for(const [s,n] of q.p.i){c.giveItem(s,n);G.push({slug:s,n,name:item(s)});}c.log(`Missão "${q.n}" concluída em ${C(id).n}.`,"good");estima(id,q.p.e);c.save();W().say(nome(id,q.de),q.fim,()=>{sfx("level");c.showGot(G,`${q.n}: você ganhou`);});}
    const sinal=(id,k)=>{const M=C(id).m;if(M.some(q=>ativa(id,q)&&(q.de===k&&D.pronta(q,est(id,q.id).p)&&custo(q).every(([s,n])=>tem(s)>=n)||q.fala?.includes(k)&&!est(id,q.id).p.includes(k))))return "?";return M.some(q=>q.de===k&&pode(id,q))?"!":"";};

    /* ---------- pega-pega ---------- */
    let rel=0,trava=0;const presa=n=>n.solta>rel;
    const cacando=id=>{let r=0;cada(id,(q,dia)=>{if(q.pega&&(!dia||recP(id,q.i).on)&&!D.pronta(q,(dia?recP(id,q.i):est(id,q.id)).p))r=1;});return r;};
    function toca(n){if(presa(n))return;const id=aqui();let foi=0;cada(id,(q,dia)=>{if(q.pega&&(!dia||recP(id,q.i).on)&&soma(id,q,n.cid,dia))foi=1;});if(foi){n.solta=rel+6;sfx("coin");W().emote("😄");}}
    function rota(m,n,x,y){const w=m.w,k0=n.y*w+n.x,fim=y*w+x;if(k0===fim)return null;const P=W().pos,g=new Set((W().people()||[]).filter(q=>q!==n&&!q.path&&!q.mv).map(q=>q.y*w+q.x));if(P)g.add(P.y*w+P.x);const de=new Map([[k0,-1]]),F=[k0];
      for(let i=0;i<F.length&&i<420;i++){const k=F[i];for(const d in BD.DIRS){const q=BD.canGo(m,k%w,k/w|0,d);if(!q||q.warp||q.hop)continue;const z=q.y*w+q.x;if(de.has(z)||m.warps.has(z)||g.has(z))continue;de.set(z,k);if(z===fim){const L=[];for(let a=z;a!==k0;a=de.get(a))L.unshift([a%w,a/w|0]);return L;}F.push(z);}}return null;}
    const lite=()=>document.documentElement.classList.contains("hh-lite")||!!matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    function tick(dt,m){
      rel+=dt;if(!C(m.id)||W().talking)return;const L=(W().people()||[]).filter(n=>n.kid&&n.cid);if(!L.length)return;const P=W().pos,cace=cacando(m.id);
      if(cace&&P)for(const n of L)if(!presa(n)&&Math.abs(n.px/T-P.x)+Math.abs(n.py/T-P.y)<1.35)toca(n);
      if(lite()&&!cace)return;trava-=dt;
      for(const n of L){if(n.path||n.mv)continue;n.pausa=(n.pausa??Math.random()*3)-dt;if(n.pausa>0||trava>0)continue;const foge=cace&&P&&Math.abs(n.x-P.x)+Math.abs(n.y-P.y)<8;let r=null;
        for(let i=0;i<6&&!r;i++){const x=n.x+Math.round((Math.random()-.5)*16),y=n.y+Math.round((Math.random()-.5)*12);if(x<2||y<2||x>=m.w-2||y>=m.h-2||m.solid[y*m.w+x]||Math.abs(x-n.sx)+Math.abs(y-n.sy)>18||foge&&Math.abs(x-P.x)+Math.abs(y-P.y)<8)continue;r=rota(m,n,x,y);}
        trava=.15;if(r)W().march(n,r.slice(0,18),()=>{n.pausa=foge?.7+Math.random():1.2+Math.random()*4;},true);else n.pausa=1;}
    }

    /* ---------- coisas perdidas ---------- */
    function perdidos(m){if(!C(m.id))return [];const L=lugares(m).a;return C(m.id).m.filter(q=>q.acha&&ativa(m.id,q)).flatMap((q,j)=>Array.from({length:q.acha.q},(_,i)=>({q,i,p:L[(C(m.id).m.indexOf(q)*3+i)%Math.max(1,L.length)]}))).filter(o=>o.p&&!est(m.id,o.q.id).p.includes("a"+o.i));}
    const perdido=(m,x,y)=>perdidos(m).find(o=>o.p[0]===x&&o.p[1]===y);
    function pega(m,o){sfx("coin");W().emote("😄");W().say("",[`Você achou ${o.q.acha.n}!`],()=>soma(m.id,o.q,"a"+o.i,0));}
    function use(m,x,y,a){if(a?.t==="cmural"){mural();return true;}const o=C(m.id)&&perdido(m,x,y);if(o){pega(m,o);return true;}return false;}
    function onStep(m,x,y){const o=C(m.id)&&perdido(m,x,y);if(o){W().stop();pega(m,o);return "stop";}}
    const hint=(m,x,y,a)=>a?.t==="cmural"?"Mural":C(m.id)&&perdido(m,x,y)?"Pegar":"";

    /* ---------- mural ---------- */
    let box=null;
    const premio=q=>[`₽ ${br(q.g)}`,"1 de estima"].join(" e "),tipoTx=t=>t?` do tipo ${TP(t)}`:"";
    const txt=(id,q)=>q.leva?`${nome(id,q.de)} precisa de ${q.leva.map(([s,n])=>`${n} ${item(s)}`).join(" e ")}`:q.fala?`Leve um recado de ${nome(id,q.fala[0])} para ${nome(id,q.fala[1])}: fale com os dois`:q.vence?`${nome(id,q.de)} pede ${q.vence.n} vitórias contra selvagens${tipoTx(q.vence.tipo)}`:q.treina?`${nome(id,q.de)} quer ver você vencer ${q.treina===1?"um treinador":q.treina+" treinadores"}`:q.captura?`${nome(id,q.de)} quer conhecer um Pokémon recém-capturado${tipoTx(q.captura.tipo)}`:`Pegue ${q.pega} crianças no pega-pega`;
    function mural(){
      const id=cidadeDe(aqui());if(!id)return;const e=eu(id),i=D.nivel(e.e),N=D.NIVEL,pr=N[i+1],M=C(id).m,AB=M.filter(q=>ativa(id,q)),FE=M.filter(q=>feita(id,q)).length,NO=M.filter(q=>pode(id,q)),R=recs(id);for(const q of R)if(q.pega)recP(id,q.i).on=1;
      const barra=(a,b)=>`<i class="ark-bar"><i style="width:${Math.round(100*a/b)}%"></i></i>`;W().stop();sfx("page");
      const h=`<div class="st8-card ark ark-mur cid8" role="dialog" aria-modal="true" aria-label="Mural de ${esc(C(id).n)}"><header><b>Mural de ${esc(C(id).n)}</b><button type="button" data-cid="x" aria-label="Fechar">✕</button></header><div class="ark-mural">
        <section class="ark-est"><b>${esc(N[i].n)}</b>${pr?`${barra(e.e-N[i].e,pr.e-N[i].e)}<small>Faltam ${pr.e-e.e} de estima para ${esc(pr.n)} (${Math.round(pr.d*100)}% de desconto na Loja daqui)</small>`:`<small>${Math.round(N[i].d*100)}% de desconto na Loja daqui</small>`}</section>
        <section><h4>Recados de hoje</h4>${R.map(q=>{const m=recP(id,q.i),[a,b]=D.passo(q,m.p),ok=a>=b&&custo(q).every(([s,n])=>tem(s)>=n);return `<div class="ark-rec${m.s?" ok":""}"><span><b>${esc(txt(id,q))}</b><small>${m.s?"Feito":`${q.leva?`Você tem ${tem(q.leva[0][0])}`:`${a}/${b}`} · ${premio(q)}`}</small></span>${m.s?"":`<button type="button" class="go" data-cid="rec" data-v="${q.i}" ${ok?"":"disabled"}>${q.leva?"Entregar":"Receber"}</button>`}</div>`;}).join("")}</section>
        <section><h4>Missões abertas</h4>${AB.length?AB.map(q=>{const [a,b]=D.passo(q,est(id,q.id).p);return `<div class="ark-rec"><span><b>${esc(q.n)}</b><small>${esc(a>=b&&!q.leva?`Pronta! Fale com ${nome(id,q.de)}.`:q.on)}</small></span><em>${q.leva?"":`${a}/${b}`}</em></div>`;}).join(""):`<p>${NO.length?`Procure quem está com um sinal em cima da cabeça: ${esc(NO.slice(0,3).map(q=>nome(id,q.de)).join(", "))}${NO.length>3?" e outros":""}.`:FE===M.length?`Todas feitas. ${esc(C(id).n)} agradece!`:"Ninguém precisa de nada agora. Ganhe mais estima com os recados do dia."}</p>`}<small class="ark-fe">${FE} de ${M.length} feitas</small></section></div></div>`;
      if(!box){box=document.createElement("div");box.className="st8 cid8-bg";box.addEventListener("click",ev2=>{if(ev2.target===box)return fecha();const b=ev2.target.closest("[data-cid]");if(!b||b.disabled)return;if(b.dataset.cid==="x")fecha();else recado(id,Number(b.dataset.v));});for(const t of ["keyup","pointerdown"])box.addEventListener(t,q=>q.stopPropagation());box.addEventListener("keydown",q=>{q.stopPropagation();if(q.key==="Escape")fecha();});(document.fullscreenElement||document.body).append(box);}
      const y=box.firstElementChild?.scrollTop||0;box.innerHTML=h;box.firstElementChild.scrollTop=y;box.querySelector("[data-cid=x]").focus({preventScroll:true});
    }
    function fecha(){box?.remove();box=null;try{W().focus();}catch(e){}}
    function recado(id,i){const q=recs(id)[i],m=recP(id,i);if(!q||m.s||!D.pronta(q,m.p)||!gasta(custo(q)))return;m.s=1;dinheiro(q.g);estima(id,1);c.save();sfx("coin");toast(`+₽ ${br(q.g)}`);mural();}

    /* ---------- desenho ---------- */
    function ents(E,q,m){
      if(!C(m.id))return;const t=q.t;
      for(const o of perdidos(m)){const a=AT[o.q.acha.s],[x,y]=o.p;if(a&&x>=q.x0-1&&x<=q.x1+1)E.push({z:(y+1)*T-2,fn(){const b=q.L?0:Math.round(Math.abs(Math.sin(t*2.4+x))*-4);q.shadow(x*T+12,(y+1)*T-3,7);q.spr(a,x*T+12-(a[2]>>1),(y+1)*T-a[3]-2+b);if(!q.L&&t%1.6<.3)q.star(x*T+18,y*T+2);}});}
      for(const n of W().people()||[]){if(!n.cid)continue;const s=sinal(m.id,n.cid);if(!s)continue;E.push({z:1e6,fn(){const x=Math.round(n.px+12),y=Math.round(n.py-(n.kid?26:35)-(q.L?0:Math.abs(Math.sin(t*3+(n.i||0)))*4)),co=s==="!"?"#ffcc2e":"#6cd4ff",P_=s==="!"?[[-1,0,3,6],[-1,8,3,3]]:[[-3,0,6,2],[2,2,2,3],[-1,5,4,2],[-1,7,2,1],[-1,9,2,2]];for(const [a,b,w,h] of P_)q.px(x+a-1,y+b-1,w+2,h+2,"#1b1620");for(const [a,b,w,h] of P_){q.px(x+a,y+b,w,h,co);q.px(x+a,y+b,w,1,"#ffffff");}}});}
    }
    function onMap(m){const Cc=C(m.id);if(!Cc||eu(m.id).oi)return;eu(m.id).oi=1;c.save();setTimeout(()=>{if(aqui()===m.id)W().call(`<b>${esc(Cc.n)}</b>: o povo daqui tem pedidos. Procure ${esc(Cc.chefe)} ou o mural da praça.`,"",null,8000);},1600);}
    const self={talk,people,tick,ents,use,hint,onStep,onMap,ev,desc,mural,get on(){return !!box;},name:n=>n.cid?n.nm:"",_:{eu,recs,recP,aceita,entrega,recado,lugares,perdidos,sinal,soma}};window.hhCidades.api=self;return self;
  };
})();
