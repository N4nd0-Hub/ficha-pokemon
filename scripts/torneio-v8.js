/* ============================================================
   V8 — Torneio da quadra do Chalé: painel da chave, apostas e temporada.
   Contas em torneio-regras-v8.js. quadra-v8.js chama hhTorneio(ctx): a batalha,
   o convite e o resultado passam por lá.
   ============================================================ */
(function(){
  "use strict";
  window.hhTorneio=function(c){
    const R=window.hhTorneioRegras,W=()=>window.hhWorld,TS=()=>window.hhTrainerSprites,{esc,toast,sfx}=c;if(!R)return null;
    const FM=R.FMT,falta=f=>R.dupla(f)&&(window.hhArena?.conta?.()||0)<2&&(toast("Dupla precisa de pelo menos 2 Pokémon na Equipe."),true),estilo=(n,f)=>{const b=window.hhTorneioBots?.BOTS[n];return (R.dupla(f)&&b?.dp?.es)||b?.es||"";},br=n=>"₽ "+Math.round(n).toLocaleString("pt-BR"),MES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"],mesN=m=>`${MES[+m.slice(5)-1]||""} de ${m.slice(0,4)}`;
    const V="20261225g1",P=(n,k=2,alt="")=>`<img class="px" src="assets/paineis/${n}.png?v=${V}" alt="${alt}" style="--k:${k}">`;
    const st=()=>c.state()||{},T=()=>st().torneio,eu=()=>R.N(c.name()),mestre=()=>c.gm()||T()?.por===eu(),online=n=>c.peers().find(o=>R.N(c.nome(o))===n);
    let box=null,ocupado=false,ap=null;
    const BT=window.hhTorneioBots,dBot=n=>R.bot(T(),n),DIF=d=>BT?.DIF[d]||{n:""},vezes=x=>"×"+String(x).replace(".",",");
    const selo=n=>{const d=dBot(n);return d?P("dif"+d,1,DIF(d).n):"";};
    const rosto=n=>{const b=dBot(n)&&BT?.BOTS[n],u=b&&W().npcArt?.(b.px);if(u)return `<i class="tn8-r bt" style="background-image:url(${u})"></i>`;const id=TS()?.byName?.(n)?.id;return id?`<i class="tn8-r" style="background-image:url(${TS().strip(id,"down")})"></i>`:`<i class="tn8-r vz">${esc(n.slice(0,1))}</i>`;};
    const temCinto=n=>st().cinto?.n===n?`<img class="tn8-c" src="${W().art("cinturinho")}" alt="Campeão">`:"";
    async function muda(fn,aviso){if(ocupado)return false;ocupado=true;let r=false;try{await c.load();r=await c.mutate(fn);}catch(e){toast(e.message||"Sem conexão. Tente de novo.");}ocupado=false;if(r!==false){try{W().tell("home",{});W().tell("tn",{x:aviso||""});}catch(e){}}pinta();return r!==false;}
    /* dinheiro de aposta esperando: cada um pega o seu */
    let pegando=false;
    async function acerta(){const n=eu();if(pegando||!(st().credito?.[n]>0))return;pegando=true;let v=0;try{await c.load();const r=await c.mutate(s=>{v=Math.round(Number(s.credito?.[n]||0));if(!(v>0))return false;delete s.credito[n];});if(r!==false&&v>0){const t=c.trainer();t.money=Number(t.money||0)+v;c.save();sfx("coin");toast(`Apostas do torneio: +${br(v)}.`);}}catch(e){}pegando=false;}
    function abre(){if(box)return pinta();box=document.createElement("section");box.className="tn8";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Torneio da Quadra");box.addEventListener("click",clica);box.addEventListener("submit",e=>{e.preventDefault();cria();});
      for(const t of ["keyup","pointerdown"])box.addEventListener(t,e=>e.stopPropagation());box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")fecha();});W().stop();(document.fullscreenElement||document.body).append(box);pinta();box.querySelector("button")?.focus({preventScroll:true});sfx("page");c.load?.().then(()=>pinta()).catch(()=>{});acerta();}
    function fecha(){box?.remove();box=null;ap=null;try{W().focus();}catch(e){}}
    const nm=(g,k)=>{const n=g[k];return n?`<span class="${g.v?g.v===n?"v":"d":""}${n===eu()?" eu":""}">${rosto(n)}<b>${esc(n)}</b>${selo(n)}${temCinto(n)}</span>`:`<span class="vz">${g.wo&&!g.b?"passa direto":"a definir"}</span>`;};
    function jogo(t,g,r,j){
      const k=R.chave(r,j),A=t.ap[k]||{},m=A[eu()],ab=t.st==="on"&&g.a&&g.b&&!g.v,meuJ=g.a===eu()||g.b===eu(),bA=R.bot(t,g.a),bB=R.bot(t,g.b),soBots=!!(bA&&bB),emMim=meuJ&&!!(bA||bB),tot=n=>Object.values(A).filter(q=>q.em===n).reduce((x,q)=>x+q.val,0),rolando=ab&&c.rolando(g.a,g.b);
      return `<article class="${g.v?"fim":""}${ab?" ab":""}${meuJ&&ab?" meu":""}${rolando?" agora":""}">${nm(g,"a")}${g.b||!g.wo?P("vs",1.5):""}${nm(g,"b")}${rolando?"<em>Lutando agora</em>":""}${Object.keys(A).length?`<small>Apostas: ${esc(g.a)} ${br(tot(g.a))}, ${esc(g.b)} ${br(tot(g.b))}</small>`:""}${m?`<small>Você apostou ${br(m.val)} em ${m.em===eu()?"você":esc(m.em)}. Paga ${vezes(m.x||2)}.</small>`:""}
        ${ab&&(!meuJ||emMim)&&!m&&!rolando?ap===k?`<div class="tn8-ap"><p>${emMim?"Quanto você aposta em você?":"Quem ganha?"}</p>${["a","b"].filter(q=>!emMim||g[q]===eu()).map(q=>`<div><b>${esc(g[q])} <small>paga ${vezes(R.paga(t,g,g[q]))}</small></b>${R.fichas(t,g).map(v=>`<button type="button" data-tn="aposta" data-k="${k}" data-e="${q}" data-v="${v}" ${v>Number(c.trainer().money||0)?"disabled":""}>${P("moeda"+v,2)}${v.toLocaleString("pt-BR")}</button>`).join("")}</div>`).join("")}</div>`:`<button type="button" data-tn="abreap" data-k="${k}">${P("moeda250",1)}${emMim?"Apostar em mim":"Apostar"}</button>`:""}
        ${ab&&soBots&&(mestre()||t.ins.includes(eu()))?`<button type="button" class="ok" data-tn="rola" data-k="${k}">${P("espadas",1)}Começar a luta</button>`:""}
        ${ab&&mestre()&&!soBots?`<details><summary>Decidir sem lutar</summary>${["a","b"].map(q=>`<button type="button" data-tn="wo" data-k="${k}" data-e="${q}">${esc(g[q])} passa</button>`).join("")}</details>`:""}</article>`;
    }
    function pinta(){
      if(!box)return;const s=st(),t=T(),me=eu(),y=box.querySelector("main")?.scrollTop||0;let h="",pe="";
      if(!t||t.st==="fim"){
        if(t){const J=t.jogos[t.jogos.length-2]||[],g=J.find(q=>q.b&&(q.v===q.a?q.b:q.a)!==t.vice&&[t.camp,t.vice].includes(q.v)),ter=g?(g.v===g.a?g.b:g.a):"";h+=`<div class="tn8-camp"><h3 class="tn8-f"><span>${esc(t.camp)} venceu</span></h3><div class="pod">${P("confete",3)}${P("podio",3,"Pódio")}<div class="p1">${rosto(t.camp)}<img src="${W().art("cinturinho")}" alt="Cinturão"></div><div class="p2">${rosto(t.vice)}</div>${ter?`<div class="p3">${rosto(ter)}</div>`:""}</div><ul><li>${P("taca1")}<b>${esc(t.camp)}</b></li><li>${P("taca2")}<b>${esc(t.vice)}</b></li>${ter?`<li>${P("taca3")}<b>${esc(ter)}</b></li>`:""}</ul></div>${chaveH(t)}`;}
        h+=`<form><h3 class="tn8-f"><span>${t?"Próximo torneio":"Abrir um torneio"}</span></h3><label>Nome<input name="nome" maxlength="30" value="" placeholder="Torneio da Quadra" autocomplete="off"></label>${[["Simples",[1,3,6]],["Dupla: dois de cada lado ao mesmo tempo",[22,24,26]]].map(([g,L])=>`<fieldset><legend>${g}</legend>${L.map(f=>`<label><input type="radio" name="f" value="${f}" ${f===3?"checked":""}><span>${P("f"+f,2)}${FM[f]}</span></label>`).join("")}</fieldset>`).join("")}<button type="submit" class="ok">Abrir inscrições</button></form>`;
      }else if(t.st==="insc"){
        const d=t.ins.includes(me);h+=`<div class="tn8-in"><h3 class="tn8-f"><span>Inscritos <small>${t.ins.length} de ${R.MAX}</small></span></h3><ul>${t.ins.map(n=>`<li>${rosto(n)}<b>${esc(n)}</b>${selo(n)}${temCinto(n)}${R.bot(t,n)?`<small>${esc(estilo(n,t.f))}</small>${mestre()?`<button type="button" class="tira" data-tn="bsai" data-e="${esc(n)}" aria-label="Tirar ${esc(n)}">${P("x",1)}</button>`:""}`:""}</li>`).join("")}</ul>${mestre()&&t.ins.length<R.MAX?`<fieldset class="tn8-bots"><legend>Adicionar bot</legend>${[1,2,3,4].map(d=>`<button type="button" data-tn="bot" data-v="${d}" ${livres(t,d).length?"":"disabled"}>${P("dif"+d,2)}<span>${DIF(d).n}<small>até ${br(R.FICHAS[d].at(-1))}</small></span></button>`).join("")}</fieldset>`:""}<p>${mestre()?"Quando todos entrarem, sorteie a chave.":`Esperando ${esc(t.por)} sortear a chave.`}</p></div>`;
        pe=`${d?`<button type="button" data-tn="sai">Sair da lista</button>`:`<button type="button" class="ok" data-tn="entra" ${t.ins.length>=R.MAX?"disabled":""}>Quero lutar</button>`}${mestre()?`<button type="button" data-tn="cancela">Cancelar</button><button type="button" class="ok" data-tn="comeca" ${t.ins.length<R.MIN?"disabled":""}>Sortear a chave</button>`:""}`;
      }else{
        const g=R.meu(t,me),ad=g&&(g.a===me?g.b:g.a),o=ad&&online(ad),bt=ad&&R.bot(t,ad);h+=(g?`<div class="tn8-vez">${P("espadas",2)}<p><b>${R.FASE(t,g.r)}:</b> você contra ${esc(ad)}${bt?` (${DIF(bt).n}, ${esc(estilo(ad,t.f))})`:""}.</p>${bt?`<button type="button" class="ok" data-tn="lbot">Lutar agora</button>`:o?`<button type="button" class="ok" data-tn="luta">Chamar para a quadra</button>`:`<small>${esc(ad)} não está no Chalé agora.</small>`}</div>`:"")+chaveH(t);if(mestre())pe=`<button type="button" data-tn="cancela">Cancelar o torneio</button>`;
      }
      const S=s.temporada?.m===R.mes()?s.temporada:null,L=Object.entries(S?.pts||{}).sort((a,b)=>b[1]-a[1]);
      h=`<div class="tn8-e">${h}</div><aside><section class="tn8-ci"><h3 class="tn8-f"><span>Cinturão</span></h3><img src="${W().art("ic_cinturao")}" alt="">${s.cinto?`<p><b>${esc(s.cinto.n)}</b>${s.cinto.def?`<br>${s.cinto.def} ${s.cinto.def>1?"defesas":"defesa"}`:""}</p>`:"<p>Ainda sem dono. O primeiro campeão leva.</p>"}</section>
        <section><h3 class="tn8-f"><span>${MES[+R.mes().slice(5)-1]}</span></h3>${L.length?`<ol>${L.map(([n,p],i)=>`<li>${i<3?P("taca"+(i+1),1,(i+1)+"º"):`<i class="nn">${i+1}</i>`}${rosto(n)}<b>${esc(n)}</b><em>${p}</em></li>`).join("")}</ol>`:"<p>Ninguém pontuou na temporada deste mês.</p>"}<small>Campeão 10, vice 6, semifinal 3, participar 1.</small></section>
        ${s.hall?.length?`<section><h3 class="tn8-f"><span>Líderes de outros meses</span></h3><ul>${s.hall.slice(0,6).map(q=>`<li>${mesN(q.m)}: <b>${esc(q.n)}</b></li>`).join("")}</ul></section>`:""}</aside>`;
      box.innerHTML=`<div class="tn8-bg" aria-hidden="true"><img src="assets/arenas/quadra.png?v=${V}" alt=""></div><header><b>${t?esc(t.nome):"Torneio da Quadra"}</b>${t?`<span>${FM[t.f]}</span>`:""}<button type="button" data-tn="x" aria-label="Fechar">${P("x",2)}</button></header><main>${h}</main>${pe?`<footer>${pe}</footer>`:""}`;box.querySelector("main").scrollTop=y;
    }
    const livres=(t,d)=>(BT?.lista(d)||[]).filter(n=>!t.ins.includes(n)&&n!==eu()&&!c.peers().some(o=>R.N(c.nome(o))===n));
    const chaveH=t=>`<div class="tn8-ch" style="--n:${t.jogos.length}">${t.jogos.map((L,r)=>`<section><h3 class="tn8-f"><span>${R.FASE(t,r)}</span></h3><div>${L.map((g,j)=>jogo(t,g,r,j)).join("")}</div></section>`).join("")}</div>`;
    function cria(){const f=new FormData(box.querySelector("form")),t=R.cria(f.get("nome"),f.get("f"),c.name());muda(s=>{if(s.torneio&&s.torneio.st!=="fim")return false;s.torneio=t;},"abriu");}
    async function clica(e){
      if(e.target===box)return;const b=e.target.closest("[data-tn]");if(!b||b.disabled)return;const a=b.dataset.tn,k=b.dataset.k,[r,j]=(k||"").split("-").map(Number),n=eu();
      if(a==="x")return fecha();if(a==="abreap"){ap=ap===k?null:k;return pinta();}
      if(a==="entra")return falta(T().f)?undefined:muda(s=>R.inscreve(s.torneio,n)?undefined:false);if(a==="sai")return muda(s=>R.sai(s.torneio,n)?undefined:false);
      if(a==="comeca")return muda(s=>R.comeca(s.torneio)?undefined:false,"chave");
      if(a==="cancela"){if(confirm("Cancelar o torneio? As apostas em aberto voltam para cada um."))muda(s=>R.cancela(s)?undefined:false);return;}
      if(a==="wo"){const q=T().jogos[r][j][b.dataset.e];if(confirm(`${q} passa sem lutar? As apostas deste jogo voltam.`)&&await muda(s=>R.vence(s,r,j,q,true)?undefined:false))acerta();return;}
      if(a==="aposta"){const v=+b.dataset.v,q=T().jogos[r][j][b.dataset.e],t=c.trainer();if(Number(t.money||0)<v)return;ap=null;if(await muda(s=>R.aposta(s,r,j,n,q,v)?undefined:false)){t.money=Number(t.money||0)-v;c.save();sfx("coin");toast(`${br(v)} em ${q}.`);}return;}
      if(a==="bot"){const L=livres(T(),+b.dataset.v),q=L[Math.floor(Math.random()*L.length)];if(q)muda(s=>R.botEntra(s.torneio,q,+b.dataset.v)?undefined:false);return;}
      if(a==="bsai")return muda(s=>R.botSai(s.torneio,b.dataset.e)?undefined:false);
      if(a==="rola"){let q="";b.disabled=true;if(await muda(s=>(q=R.rola(s,r,j))?undefined:false)){sfx("level");toast(`${q} venceu!`);acerta();}return;}
      if(a==="lbot"){const t=T(),g=R.meu(t,n),q=g&&(g.a===n?g.b:g.a),id=t?.id;if(!q||!R.bot(t,q)||falta(t.f))return;fecha();
        const ok=await c.lutaBot(q,t.f,async ganhei=>{const v=ganhei?n:q;
          const certo=await muda(s=>{const g=s.torneio?.id===id&&R.meu(s.torneio,n);return g&&[g.a,g.b].includes(q)&&R.vence(s,g.r,g.j,v)?undefined:false;});
          toast(certo?`${v} venceu. Resultado na chave.`:"Não deu para salvar o resultado. O dono do torneio pode marcar na chave.");acerta();abre();});
        if(!ok)abre();return;}
      if(a==="luta"){const g=R.meu(T(),n),o=g&&online(g.a===n?g.b:g.a);if(!o){toast("Seu adversário saiu do Chalé.");return pinta();}if(falta(T().f))return;fecha();c.desafia(o,T().f);}
    }
    /* fim de um duelo na quadra: se os dois tinham jogo marcado neste formato, vale pelo torneio */
    function resultado(s,ganhou,perdeu,f){const t=s.torneio,g=t&&t.f===f&&R.par(t,ganhou,perdeu);if(!g)return false;return R.vence(s,g.r,g.j,ganhou);}
    const vale=(a,b,f)=>{const t=T();return !!t&&t.f===f&&!!R.par(t,a,b);};
    function aviso(p,o){const n=c.nome(o);c.load?.().then(()=>{pinta();acerta();}).catch(()=>{});if(!/^(abriu|chave)$/.test(p.x||"")||c.blocked()||box)return;W().call(p.x==="abriu"?`<b>${esc(n)}</b> abriu um torneio na quadra`:"A chave do torneio foi sorteada","Ver",abre,15000);}
    /* bandeirinhas enquanto há torneio e o cinturão em cima do campeão */
    function ents(E,q,m){
      const A=window.hhWorldAtlas?.cinturinho,cn=st().cinto?.n;
      if(cn&&A)for(const o of [{n:eu(),px:q.P?.px,py:q.P?.py,ok:!q.P?.hide},...c.peers().filter(z=>z.map===m.id).map(z=>({n:R.N(c.nome(z)),px:z.px,py:z.py,ok:!z.hide,pe:1}))])if(o.ok&&o.n===cn&&o.px!=null)E.push({z:1e7,fn(){q.spr(A,Math.round(o.px+12-A[2]/2),Math.round(o.py-(o.pe?46:34)-(q.L?0:Math.abs(Math.sin(q.t*2))*1.5)));}});
      const t=T(),z=m.quadra;if(!z||!t||t.st==="fim")return;
      E.push({z:(z.y+.2)*24,fn(){const x0=z.x*24-14,x1=(z.x+z.w)*24+14,y=z.y*24-44,C=["#e0393e","#ffd23f","#4f8de8","#3fae5a"];for(const x of [x0,x1]){q.px(x-1,y-4,3,48,"#6c4028");q.px(x-1,y-4,1,48,"#a06a3a");}for(let i=0;i<14;i++){const u=(i+.5)/14,x=x0+(x1-x0)*u,d=Math.sin(u*Math.PI)*10+(q.L?0:Math.sin(q.t*2+i)*1);q.px(x-9,y+Math.sin(i/14*Math.PI)*10,19,1,"#3c2816");for(let k=0;k<8;k++)q.px(x-4+k*.5,y+d+k,9-k,1,C[i%4]);}}});
    }
    return {abre,fecha,resultado,vale,aviso,ents,acerta,pinta,get on(){return !!box;},_:{get T(){return T();}}};
  };
})();
