/* ============================================================
   V8 — Missões do Mestre: quadro de avisos, criador e a parte do mapa.
   explore-v7.js chama hhMissoes(ctx) e passa as conversas, os passos e as
   vitórias para cá. Contas em missoes-regras-v8.js, arte em assets/paineis.
   ============================================================ */
(function(){
  "use strict";
  window.hhMissoes=function(c){
    const R=window.hhMissoesRegras,V="20261225f1",W=()=>window.hhWorld,TS=()=>window.hhTrainerSprites,A=()=>window.hhChalet?.api,MS=()=>window.hhMesa,{esc,toast,sfx}=c;if(!R)return null;
    const src=n=>`assets/paineis/${n}.png?v=${V}`,P=(n,k=2,alt="")=>`<img class="px" src="${src(n)}" alt="${alt}" style="--k:${k}">`,br=n=>"₽ "+Number(n).toLocaleString("pt-BR"),TP=t=>c.tipoNome[t]||t;
    const mestre=()=>c.gm.on||(!!MS()?.isGm?.()&&!MS()?.joined?.()),naMesa=()=>!!MS()?.joined?.()||!!MS()?.isGm?.(),eu=()=>A()?.me()||"",todas=()=>A()?.state?.missoes||[],meu=()=>{const x=c.X();return x.miss=x.miss&&typeof x.miss==="object"?x.miss:{};},est=m=>R.estado(m,eu(),meu(),todas());
    let box=null,ui={tela:"lista"},d=null,mar=null,busy=false;const fotos={},IM={};
    const img=n=>{if(!IM[n]){IM[n]=new Image();IM[n].src=src(n);}return IM[n];};
    /* ---------- gente ---------- */
    const pele=id=>id.startsWith("t:")?id.slice(2):"",arte={};
    const rosto=(id,cls="")=>{if(!id)return `<i class="ms8-r vz ${cls}">?</i>`;let u=arte[id];if(!u){try{u=pele(id)?TS()?.canvas(pele(id),"down",0)?.toDataURL():W()?.npcArt(id);}catch(e){}if(u)arte[id]=u;}return `<i class="ms8-r ${cls}" style="background-image:url(${u||""})"></i>`;};
    const gente=()=>[...(W()?.npcs?.()||[]),...(TS()?.all||[]).filter(q=>!q.outfit).map(q=>"t:"+q.id)];
    const nomeDe=id=>pele(id)?(TS()?.all||[]).find(q=>q.id===pele(id))?.n||"":"";
    /* lugares: região que o jogador não conhece não tem o nome mostrado */
    const lugar=p=>{if(!p)return "";let m=null;try{m=W()?.map(p.map);}catch(e){}if(!m)return "um lugar distante";return mestre()||c.known(m.region)?m.name:"um lugar que você ainda não conhece";};
    const item=s=>c.itemName(s),spr=s=>`<img class="it" src="${esc(c.itemSprite(s))}" alt="" width="36" height="36" loading="lazy">`;
    function alvo(m){const o=m.obj,t=o.tipo?` do tipo ${TP(o.tipo)}`:"";return {falar:()=>`Fale com ${o.npc?.nome||"a pessoa certa"} em ${lugar(o.em)}`,ir:()=>`Vá até ${lugar(o.em)}`,entregar:()=>`Leve ${o.n} ${item(o.s||"")}`,vencer:()=>`Vença ${o.n} selvage${o.n>1?"ns":"m"}${t}`,capturar:()=>`Capture ${o.n} Pokémon${t}`,treinador:()=>`Vença ${o.n} treinador${o.n>1?"es":""}`,batalhar:()=>`Vença ${m.npc.nome||"quem pediu"} numa batalha`}[o.k]();}
    const premio=m=>`<div class="ms8-pr">${m.pm?`<span>${P(m.pm>=5000?"moeda2000":m.pm>=1000?"moeda500":"moeda100",1.5)}${br(m.pm)}</span>`:""}${m.pi.map(i=>`<span>${spr(i.s)}${esc(item(i.s))} ×${i.n}</span>`).join("")}</div>`;
    /* ---------- estado da mesa ---------- */
    async function muda(fn,av){if(busy)return false;busy=true;let r=false;try{await A().load();r=await A().mutate(s=>{s.missoes=Array.isArray(s.missoes)?s.missoes:[];return fn(s.missoes,s);});}catch(e){toast(e.message||"Sem conexão. Tente de novo.");}busy=false;if(r!==false){try{W().tell("ms",{x:av||""});}catch(e){}sig="";}pinta();return r!==false;}
    let lido=0,carr=false,visto=null;
    async function le(){if(carr||!naMesa()||!A())return;carr=true;lido=Date.now();try{await A().load();}catch(e){}carr=false;selo();pinta(1);avisa();}
    /* missão nova desde a última olhada: avisa em cima do mapa */
    function avisa(){const L=todas().filter(m=>est(m)==="nova");if(visto&&!mestre()&&!box&&c.ui.view==="world"&&!c.root.hidden)for(const m of L)if(!visto.has(m.id)){W().call(`Missão nova no quadro: <b>${esc(m.t)}</b>`,"Ver",abre,15000);break;}if(naMesa()&&A()?.state)visto=new Set(todas().map(m=>m.id).filter(id=>visto?.has(id)||L.some(q=>q.id===id)));}
    const novas=()=>naMesa()?todas().filter(m=>["nova","pronta"].includes(est(m))).length:0;
    function selo(){const b=c.root.querySelector("[data-ex=wmiss]");if(!b)return;const n=novas();let e=b.querySelector("em");if(!n)e?.remove();else{if(!e){e=document.createElement("em");e.className="py-dot";b.append(e);}e.textContent=n;}}
    /* ---------- no mapa ---------- */
    const npc=(q,em,x)=>({id:pele(q.id)?"moca":q.id,...(pele(q.id)?{skin:pele(q.id)}:{}),x:em.x,y:em.y,face:em.d||"down",look:[em.d||"down"],nm:q.nome,say:["…"],...x});
    function people(m){
      if(!naMesa())return [];const o=[],por={};const P1=(k,n,f)=>{if(!por[k]||f>por[k].f)por[k]={n,f};};
      for(const q of todas()){const s=est(q);if(!s)continue;if(q.em?.map===m.id)P1(q.em.x+","+q.em.y,npc(q.npc,q.em,{miss:q.id}),({pronta:4,meio:3,nova:2,feita:1})[s]);if(q.obj.k==="falar"&&q.obj.em?.map===m.id&&s!=="nova")P1(q.obj.em.x+","+q.obj.em.y,npc(q.obj.npc,q.obj.em,{alvo:q.id}),s==="meio"?5:1);}
      for(const k in por)o.push(por[k].n);return o;
    }
    let sig="",tt=0;const assina=m=>JSON.stringify(people(m));
    function sinc(m){
      const s=m.id+assina(m);if(s===sig||W().moving||W().talking||c.ui.busy||c.ui.fighting)return;const p=W().pos,L=people(m),oc=L.some(n=>n.x===p.x&&n.y===p.y);
      for(const n of [...W().people()])if(n.miss||n.alvo)W().despawn(n);for(const n of L)if(!(n.x===p.x&&n.y===p.y))W().spawn(n);sig=oc?"":s;
    }
    function tick(dt,m){tt+=dt;if(tt<.7)return;tt=0;if(Date.now()-lido>30000)le();if(naMesa())sinc(m);const p=W().pos;if(p)ev({k:"passo",map:m.id,x:p.x,y:p.y});if(mar&&W().pos)W().redraw?.();}
    function ev(e){if(!naMesa())return;const L=R.anda(todas(),eu(),meu(),e);if(!L.length)return;c.save();for(const m of L){const p=meu()[m.id];if(p.ok){sfx("level");W().call(`<b>${esc(m.t)}</b>: feito! Volte até ${esc(m.npc.nome||"quem pediu")} em ${esc(lugar(m.em))}`);}else W().call(`<b>${esc(m.t)}</b>: ${p.p} de ${R.total(m)}`,"",null,3500);}selo();pinta();}
    function ents(E,q,m){
      const bob=q.L?0:Math.round(Math.abs(Math.sin(q.t*3))*3),de=(n,x,y,z)=>{const i=img(n);if(i.complete&&i.naturalWidth)E.push({z,fn(){q.g.drawImage(i,Math.round(x-i.naturalWidth/2-q.cam.x),Math.round(y-q.cam.y));}});};
      if(naMesa())for(const n of W().people()){const k=n.miss||n.alvo;if(!k)continue;const g=todas().find(z=>z.id===k);if(!g)continue;const s=est(g),i=n.alvo?(s==="meio"?"marca-fala":""):({nova:"marca-nova",meio:g.obj.k==="batalhar"?"marca-nova":"marca-meio",pronta:"marca-pronta"})[s];if(i)de(i,n.px+12,n.py-46-bob,1e7);}
      if(naMesa())for(const g of todas())if(g.obj.k==="ir"&&g.obj.em?.map===m.id&&est(g)==="meio"){const e=g.obj.em;de("alvo",e.x*24+12,e.y*24+6,e.y*24-1);de("marca-fala",e.x*24+12,e.y*24-18-bob,1e7);}
      if(mar){const e=ponto();if(e)de("alvo",e.x*24+12,e.y*24+6,e.y*24-1);}
    }
    /* ---------- conversa ---------- */
    const diz=(m,t,cb,o)=>{const L=R.paginas(t);W().say(m.npc?.nome||m.nome||"",L.length?L:["…"],cb,o);};
    function talk(n){
      const id=n.miss||n.alvo;if(!id)return false;const m=todas().find(q=>q.id===id);if(!m)return true;const s=est(m),p=meu()[id];
      if(n.alvo){const f=m.obj.fala||"Ah, então foi você que mandaram.";W().say(m.obj.npc.nome,R.paginas(f),()=>{if(s==="meio"&&p){p.ok=1;c.save();sfx("level");W().call(`<b>${esc(m.t)}</b>: agora volte até ${esc(m.npc.nome||"quem pediu")}`);selo();}});return true;}
      if(s==="feita"){const L=R.paginas(m.fim);W().say(m.npc.nome,[L[L.length-1]||"Obrigado por tudo!"]);return true;}
      if(s==="nova"){const luta=m.obj.k==="batalhar";diz(m,m.fala,v=>{if(v!=="sim")return;meu()[id]={p:0,at:Date.now()};c.save();sfx("page");selo();if(luta)setTimeout(()=>batalha(m),60);else W().call(`<b>${esc(m.t)}</b>: ${esc(alvo(m))}`);},[["sim",luta?"Batalhar":"Aceitar"],["no","Agora não"]]);return true;}
      if(s==="pronta"){fecha1(m);return true;}
      if(m.obj.k==="entregar"){const q=c.tem(m.obj.s);if(q>=m.obj.n)W().say(m.npc.nome,[`Você trouxe ${m.obj.n} ${item(m.obj.s)}?`],v=>{if(v==="sim")fecha1(m);},[["sim","Entregar"],["no","Ainda não"]]);else diz(m,m.meio||`Ainda preciso de ${m.obj.n} ${item(m.obj.s)}. Você tem ${q}.`);return true;}
      if(m.obj.k==="batalhar"){diz(m,m.meio||"Quer tentar de novo?",v=>{if(v==="sim")setTimeout(()=>batalha(m),60);},[["sim","Batalhar"],["no","Agora não"]]);return true;}
      diz(m,`${m.meio?m.meio+"\n":""}${alvo(m)}.${R.total(m)>1?` Até agora: ${p?.p||0} de ${R.total(m)}.`:""}`);return true;
    }
    async function fecha1(m){
      if(busy)return;const ent=m.obj.k==="entregar";if(ent&&c.tem(m.obj.s)<m.obj.n)return;const id=eu(),nome=A().myName(),t=Date.now();
      const ok=await muda(L=>{const q=L.find(z=>z.id===m.id);if(!q||!q.on)return false;if(q.feito?.[id]&&(!q.rep||R.dia(q.feito[id].at)===R.dia(t)))return false;q.feito=q.feito||{};q.feito[id]={n:String(nome).slice(0,24),at:t};});
      if(!ok){W().say("",["Não deu para entregar agora. Tente de novo daqui a pouco."]);return;}
      if(ent)for(let i=0;i<m.obj.n;i++)c.takeOne(m.obj.s);delete meu()[m.id];const G=[];if(m.pm){const tr=c.trainer();tr.money=Number(tr.money||0)+m.pm;G.push({money:m.pm,name:br(m.pm)});}for(const i of m.pi){c.giveItem(i.s,i.n);G.push({slug:i.s,n:i.n,name:item(i.s)});}
      c.log(`Missão "${m.t}" concluída.`,"good");c.save();selo();diz(m,m.fim||"Muito obrigado! Isto é para você.",()=>{sfx("level");if(G.length)c.showGot(G,`${m.t}: você ganhou`);});
    }
    async function batalha(m){
      const o=m.obj,S=window.hhArenaSurvival;if(!c.teamState().some(q=>!q.fainted)){W().say(m.npc.nome,["Seu time precisa descansar. Volte depois!"]);return;}
      c.ui.busy=true;W().stop();let F=[];try{
        if(o.esp?.length){const lv=Math.max(1,Math.min(100,c.teamAvg()+[-3,0,4][o.dif]));F=(await Promise.all(o.esp.map((e,i)=>S.makeSpecies(e,lv+(i===o.esp.length-1?1:0),[0,6,14][o.dif]).catch(()=>null)))).filter(Boolean);}
        else F=await c.life.makeFoes({types:o.tipo?[o.tipo]:["Normal","Flying"],n:o.n,hard:[0,2,5][o.dif]},o.n);
      }catch(e){}c.ui.busy=false;
      if(!F.length){W().say(m.npc.nome,["Meu time não está pronto. Volte daqui a pouco."]);return;}
      const u=pele(m.npc.id)?TS()?.canvas(pele(m.npc.id),"down",0)?.toDataURL():W().npcArt(m.npc.id);
      await c.life.fight({foe:F[0],foes:F,trainer:m.npc.nome||"Treinador",art:[u].filter(Boolean)},"versus",res=>{
        if(res.won){const p=meu()[m.id]=meu()[m.id]||{p:0,at:Date.now()};p.p=1;p.ok=1;c.save();c.render();fecha1(m);return;}
        c.setHp(c.hpNow()-6);c.save();c.render();if(c.hpNow()<=0||!c.teamState().some(q=>!q.fainted)){c.endExpedition(`Você perdeu para ${m.npc.nome}. O time foi curado no Centro Pokémon.`);return;}W().say(m.npc.nome,["Não foi desta vez. Descanse e volte!"]);
      });
    }
    /* ---------- painel ---------- */
    function abre(){
      if(box)return pinta();if(!naMesa()){toast("As missões ficam na mesa. Entre na sua mesa primeiro.");return;}
      W()?.stop();box=document.createElement("section");box.className="tn8 ms8";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Missões");
      box.innerHTML=`<div class="tn8-bg" aria-hidden="true"><img src="${src("sala")}" alt=""><img src="${src("sala-2")}" alt=""></div><header></header><main></main><footer></footer>`;
      box.addEventListener("click",clica);box.addEventListener("input",digita);box.addEventListener("change",digita);for(const t of ["keyup","pointerdown"])box.addEventListener(t,e=>e.stopPropagation());box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape"){if(ui.tela==="edit")volta();else fecha();}});
      (document.fullscreenElement||document.body).append(box);pinta();sfx("page");box.querySelector("header button")?.focus({preventScroll:true});le();
    }
    function fecha(){box?.remove();box=null;selo();try{W().focus();}catch(e){}}
    function volta(){if(d&&!confirm("Sair sem salvar esta missão?"))return;d=null;ui={tela:"lista"};pinta();}
    const cartao=(m,s)=>{const p=meu()[m.id],n=R.total(m),x=Math.min(n,m.obj.k==="entregar"&&s==="meio"?c.tem(m.obj.s):p?.p||0),G=mestre();
      return `<article class="${s}${G&&!m.on?" off":""}">${P("alfinete",2)}<div class="top">${rosto(m.npc.id)}<div><h4>${esc(m.t)}</h4><small>${esc(m.npc.nome)}, em ${esc(lugar(m.em))}</small></div>${s==="feita"&&!G?P("carimbo",2,"Feito"):""}</div>
        <p class="ob">${P("ob-"+m.obj.k,2)}<span>${esc(alvo(m))}</span></p>${n>1&&s!=="nova"&&s!=="feita"&&!G?`<div class="bar" role="img" aria-label="${x} de ${n}"><i style="width:${x/n*100}%"></i><b>${x}/${n}</b></div>`:""}${s==="pronta"&&!G?`<p class="ok2">Feito! Volte até ${esc(m.npc.nome)}.</p>`:""}${premio(m)}
        ${G?`<p class="quem">${m.para.length?`Para ${esc(m.para.map(k=>jog().find(q=>q.k===k)?.n||"alguém").join(", "))}. `:""}${Object.values(m.feito).length?`Já fizeram: ${esc(Object.values(m.feito).map(q=>q.n).join(", "))}.`:"Ninguém fez ainda."}</p><div class="bt"><button type="button" data-ms="edita" data-v="${m.id}">Editar</button><button type="button" data-ms="liga" data-v="${m.id}">${m.on?"Esconder":"Mostrar"}</button><button type="button" data-ms="copia" data-v="${m.id}">Copiar</button><button type="button" data-ms="apaga" data-v="${m.id}" aria-label="Apagar ${esc(m.t)}">${P("x",1.5)}</button></div>`:s==="meio"||s==="pronta"?`<div class="bt"><button type="button" data-ms="larga" data-v="${m.id}">Desistir</button></div>`:""}</article>`;};
    const jog=()=>Object.entries(A()?.state?.avatars||{}).filter(([k])=>!k.startsWith("gm:")).map(([k,v])=>({k,n:v?.name||k,id:v?.id}));
    function lista(){
      const L=todas();if(mestre())return `<div class="ms8-l">${L.map(m=>cartao(m,"")).join("")||`<div class="ms8-vz">${P("pergaminho",3)}<h3>Nenhuma missão no quadro</h3><p>Crie a primeira: escolha quem pede, o lugar, o objetivo e o prêmio.</p></div>`}</div>`;
      const G=[["pronta","Prontas para entregar"],["meio","Em andamento"],["nova","Novas"],["feita","Terminadas"]].map(([k,t])=>[t,L.filter(m=>est(m)===k),k]).filter(q=>q[1].length);
      return G.map(([t,q,k])=>`<section class="ms8-g"><h3 class="tn8-f"><span>${t}</span></h3><div class="ms8-l">${q.map(m=>cartao(m,k)).join("")}</div></section>`).join("")||`<div class="ms8-vz">${P("pergaminho",3)}<h3>Quadro vazio</h3><p>Quando o Mestre pendurar uma missão, ela aparece aqui e no mapa.</p></div>`;
    }
    const PAS=[["Quem pede","ob-falar"],["Onde fica","ob-ir"],["Objetivo","ob-batalhar"],["Falas","pergaminho"],["Prêmio","ob-entregar"]];
    const campo=(l,n,v,o="")=>`<label>${l}<input data-c="${n}" value="${esc(v??"")}" autocomplete="off" ${o}></label>`,area=(l,n,v,q,ph="")=>`<label>${l}<textarea data-c="${n}" maxlength="${q}" rows="3" placeholder="${esc(ph)}">${esc(v||"")}</textarea></label>`,qt=(l,n,v,a,b)=>`<div class="qt"><span>${l}</span><button type="button" data-ms="mais" data-c="${n}" data-v="-1" data-a="${a}" data-b="${b}" aria-label="Menos">-</button><b>${v}</b><button type="button" data-ms="mais" data-c="${n}" data-v="1" data-a="${a}" data-b="${b}" aria-label="Mais">+</button></div>`;
    const tipos=v=>`<div class="tp"><button type="button" data-ms="tipo" data-v="" aria-pressed="${!v}">Qualquer tipo</button>${R.TIPOS.map(t=>`<button type="button" data-ms="tipo" data-v="${t}" aria-pressed="${v===t}">${TP(t)}</button>`).join("")}</div>`;
    const rostos=(c1,v)=>`<div class="gt">${gente().map(id=>`<button type="button" data-ms="gente" data-c="${c1}" data-v="${esc(id)}" aria-pressed="${v===id}" aria-label="${esc(nomeDe(id)||id)}">${rosto(id)}</button>`).join("")}</div>`;
    const onde=(c1,em)=>{const f=em&&fotos[`${em.map}|${em.x}|${em.y}`];return `<div class="lg">${f?`<img class="ft" src="${f}" alt="Foto do lugar marcado">`:`<div class="ft vz">${P("ob-ir",3)}</div>`}<div><p>${em?`<b>${esc(lugar(em))}</b>`:"Nenhum lugar marcado."}</p><button type="button" class="ok" data-ms="marca" data-c="${c1}">${em?"Mudar o lugar":"Marcar no mapa"}</button></div></div>`;};
    const acha=(c1,s,n)=>`<div class="ac">${s?`<div class="es">${spr(s)}<b>${esc(item(s))}</b><button type="button" data-ms="semitem" data-c="${c1}" aria-label="Tirar">${P("x",1.5)}</button></div>`:`<label>Item<input data-b="${c1}" value="${esc(ui.b?.[c1]||"")}" placeholder="Digite o nome" autocomplete="off"></label><div class="rs" data-r="${c1}">${acha2(c1)}</div>`}${n?qt("Quantos",n[0],n[1],1,99):""}</div>`;
    const nor=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
    function acha2(c1){const q=nor(ui.b?.[c1]||"").trim();if(q.length<2)return "";const o=[];for(const [s,n] of c.itens()){if(nor(n).includes(q)||s.includes(q.replace(/ /g,"-"))){o.push([s,n]);if(o.length>150)break;}}o.sort((a,b)=>nor(b[1]).startsWith(q)-nor(a[1]).startsWith(q)||a[1].length-b[1].length);return o.slice(0,8).map(([s,n])=>`<button type="button" data-ms="item" data-c="${c1}" data-v="${esc(s)}">${spr(s)}${esc(n)}</button>`).join("")||"<p>Nenhum item com esse nome.</p>";}
    function passo(){
      const o=d.obj,k=ui.p;if(k===0)return `${campo("Nome de quem pede","npc.nome",d.npc.nome,'maxlength="20" placeholder="Ex.: Dona Marta"')}${rostos("npc",d.npc.id)}`;
      if(k===1)return `<p>Ande até o lugar e marque o quadrado à sua frente. A pessoa vai ficar ali, virada para você.</p>${onde("em",d.em)}`;
      if(k===2)return `<div class="ob7">${Object.entries(R.OBJ).map(([q,t])=>`<button type="button" data-ms="obj" data-v="${q}" aria-pressed="${o.k===q}">${P("ob-"+q,2)}${t}</button>`).join("")}</div>
        ${o.k==="falar"?`${campo("Nome da outra pessoa","obj.npc.nome",o.npc?.nome,'maxlength="20"')}${rostos("obj.npc",o.npc?.id)}${onde("obj.em",o.em)}${area("O que ela diz","obj.fala",o.fala,400)}`:""}${o.k==="ir"?`<p>Fique em cima do lugar certo e marque. Vale chegar a dois passos dele.</p>${onde("obj.em",o.em)}`:""}${o.k==="entregar"?acha("obj.s",o.s,["obj.n",o.n||1]):""}
        ${["vencer","capturar","treinador"].includes(o.k)?qt("Quantos","obj.n",o.n||1,1,50):""}${["vencer","capturar"].includes(o.k)?tipos(o.tipo):""}
        ${o.k==="batalhar"?`${campo("Pokémon dela, separados por vírgula","obj.esp",Array.isArray(o.esp)?o.esp.join(", "):o.esp,'placeholder="Ex.: Lucario, Gengar"')}<p>Deixe vazio para sortear pelo tipo:</p>${tipos(o.tipo)}${qt("Quantos Pokémon","obj.n",o.n||2,1,6)}<div class="tp">${["Fácil","Normal","Difícil"].map((t,i)=>`<button type="button" data-ms="dif" data-v="${i}" aria-pressed="${(o.dif??1)===i}">${t}</button>`).join("")}</div>`:""}`;
      if(k===3)return `${campo("Título da missão","t",d.t,'maxlength="40"')}${area("O pedido","fala",d.fala,600,"Cada linha vira uma caixa de fala.")}${area("Se voltarem antes da hora (opcional)","meio",d.meio,200)}${area("O agradecimento","fim",d.fim,400)}`;
      const J=jog(),D=todas().filter(q=>q.id!==d.id);return `${campo("Dinheiro (₽)","pm",d.pm||"",'type="number" min="0" max="100000" step="100" inputmode="numeric"')}${d.pi.map((i,j)=>acha(`pi.${j}.s`,i.s,[`pi.${j}.n`,i.n])).join("")}${d.pi.length<3?`<button type="button" data-ms="maisitem">Pôr um item</button>`:""}
        ${J.length?`<h4>Quem recebe</h4><div class="jg"><button type="button" data-ms="para" data-v="" aria-pressed="${!d.para.length}">Todos</button>${J.map(q=>`<button type="button" data-ms="para" data-v="${esc(q.k)}" aria-pressed="${d.para.includes(q.k)}">${q.id?rosto("t:"+q.id,"mi"):""}${esc(q.n)}</button>`).join("")}</div>`:""}
        ${D.length?`<label>Só aparece depois de<select data-c="dep"><option value="">Aparece logo</option>${D.map(q=>`<option value="${q.id}" ${d.dep===q.id?"selected":""}>${esc(q.t)}</option>`).join("")}</select></label>`:""}<div class="tp"><button type="button" data-ms="rep" data-v="0" aria-pressed="${!d.rep}">Uma vez</button><button type="button" data-ms="rep" data-v="1" aria-pressed="${!!d.rep}">Todo dia</button></div>`;
    }
    function previa(){const m=R.limpa(d);return `<div class="ms8-l">${cartaoP(m)}</div>`;}
    const cartaoP=m=>`<article>${P("alfinete",2)}<div class="top">${rosto(m.npc.id)}<div><h4>${esc(m.t||"Sem título")}</h4><small>${esc(m.npc.nome||"Alguém")}${m.em?`, em ${esc(lugar(m.em))}`:""}</small></div></div><p class="ob">${P("ob-"+m.obj.k,2)}<span>${esc(alvo(m))}</span></p>${m.fala?`<p class="fl">${esc(R.paginas(m.fala)[0])}</p>`:""}${premio(m)}</article>`;
    function pinta(leve){
      if(!box||leve&&ui.tela==="edit")return;const h=box.querySelector("header"),m=box.querySelector("main"),f=box.querySelector("footer"),y=m.scrollTop,ge=m.querySelector(".gt")?.scrollTop||0;
      h.innerHTML=`<b>${ui.tela==="edit"?(ui.velha?"Editar missão":"Missão nova"):"Missões"}</b><button type="button" data-ms="x" aria-label="Fechar">${P("x",2)}</button>`;m.className=ui.tela;
      if(ui.tela==="edit"){const F=R.falta(R.limpa(d)),cheio=[!!d.npc.id,!!d.em,!F.some(q=>/com quem|lugar do|o item/.test(q)),!!d.t&&!!d.fala,!!(Number(d.pm)||d.pi.some(i=>i.s))];
        m.innerHTML=`<nav>${PAS.map(([t,i],j)=>`<button type="button" data-ms="passo" data-v="${j}" aria-pressed="${ui.p===j}" class="${cheio[j]?"ch":""}">${P(i,1.5)}<span>${t}</span></button>`).join("")}</nav><section class="tn8-in">${passo()}</section><aside>${previa()}</aside>`;
        f.innerHTML=`<p>${F.length?`Falta ${F.join(", ")}.`:"Tudo pronto."}</p><button type="button" data-ms="sair">Voltar</button>${ui.p<4?`<button type="button" data-ms="passo" data-v="${ui.p+1}">Próximo</button>`:""}<button type="button" class="ok" data-ms="publica" ${F.length?"disabled":""}>Pendurar no quadro</button>`;
      }else{m.innerHTML=lista();f.innerHTML=mestre()?`<button type="button" class="ok" data-ms="nova" ${todas().length>=R.MAX?"disabled":""}>Criar missão</button>`:"";}
      f.hidden=!f.innerHTML;m.scrollTop=ui.sobe?0:y;ui.sobe=0;const g=m.querySelector(".gt");if(g)g.scrollTop=ge;
    }
    const poe=(cam,v)=>{const K=cam.split(".");let o=d;for(const k of K.slice(0,-1))o=o[k]=o[k]||{};o[K[K.length-1]]=v;},pega=cam=>cam.split(".").reduce((o,k)=>o?.[k],d);
    function digita(e){const t=e.target;if(t.dataset.b){if(e.type==="change")return;ui.b=ui.b||{};ui.b[t.dataset.b]=t.value;const r=box.querySelector(`[data-r="${t.dataset.b}"]`);if(r)r.innerHTML=acha2(t.dataset.b);return;}
      if(!t.dataset.c||!d)return;poe(t.dataset.c,t.value);const a=box.querySelector("aside");if(a)a.innerHTML=previa();const F=R.falta(R.limpa(d)),b=box.querySelector("[data-ms=publica]");if(b)b.disabled=!!F.length;const p=box.querySelector("footer p");if(p)p.textContent=F.length?`Falta ${F.join(", ")}.`:"Tudo pronto.";}
    const edita=(m,velha)=>{d=JSON.parse(JSON.stringify(m));ui={tela:"edit",p:0,velha,sobe:1,b:{}};pinta();};
    async function clica(e){
      const b=e.target.closest("[data-ms]");if(!b||b.disabled)return;const a=b.dataset.ms,v=b.dataset.v,k=b.dataset.c,m=todas().find(q=>q.id===v);
      if(a==="x"){if(ui.tela==="edit"){volta();return;}return fecha();}if(a==="sair")return volta();
      if(a==="nova")return edita(R.limpa({id:Date.now().toString(36),obj:{k:"falar"},fim:"Muito obrigado! Isto é para você."}),false);
      if(a==="edita"&&m)return edita(m,true);
      if(a==="liga")return muda(L=>{const q=L.find(z=>z.id===v);if(!q)return false;q.on=q.on?0:1;});
      if(a==="copia"&&m)return edita({...m,id:Date.now().toString(36),t:(m.t+" 2").slice(0,40),feito:{},at:Date.now()},false);
      if(a==="apaga"&&m){if(confirm(`Apagar a missão "${m.t}"?`))muda(L=>{const i=L.findIndex(z=>z.id===v);if(i<0)return false;L.splice(i,1);});return;}
      if(a==="larga"&&m){if(confirm(`Desistir de "${m.t}"? Você pode aceitar de novo depois.`)){delete meu()[v];c.save();sig="";pinta();}return;}
      if(!d)return;sfx("select");
      if(a==="passo"){ui.p=+v;ui.sobe=1;return pinta();}
      if(a==="gente"){poe(k+".id",v);const n=pega(k+".nome");if(!n&&nomeDe(v))poe(k+".nome",nomeDe(v));return pinta();}
      if(a==="obj"){d.obj={k:v,n:v==="batalhar"?2:v==="falar"||v==="ir"?undefined:3,dif:1};return pinta();}
      if(a==="tipo"){d.obj.tipo=v;return pinta();}if(a==="dif"){d.obj.dif=+v;return pinta();}if(a==="rep"){d.rep=+v;return pinta();}
      if(a==="mais"){poe(k,Math.max(+b.dataset.a,Math.min(+b.dataset.b,Number(pega(k)||1)+ +v)));return pinta();}
      if(a==="item"){poe(k,v);return pinta();}if(a==="semitem"){if(k.startsWith("pi."))d.pi.splice(+k.split(".")[1],1);else poe(k,"");return pinta();}
      if(a==="maisitem"){d.pi.push({s:"",n:1});pinta();[...box.querySelectorAll("[data-b]")].pop()?.focus();return;}
      if(a==="para"){d.para=v?d.para.includes(v)?d.para.filter(q=>q!==v):[...d.para,v]:[];return pinta();}
      if(a==="marca")return marca(k);
      if(a==="publica"){const q=R.limpa({...d,on:1});if(R.falta(q).length)return;const nv=!ui.velha;if(await muda(L=>{const i=L.findIndex(z=>z.id===q.id);if(i>=0)L[i]={...q,feito:L[i].feito||{}};else if(L.length>=R.MAX)return false;else L.unshift(q);},nv?q.t:"")){d=null;ui={tela:"lista"};pinta();sfx("level");toast(nv?"Missão no quadro. Ela já está no mapa dos jogadores.":"Missão atualizada.");}}
    }
    /* ---------- marcar o lugar andando ---------- */
    const DD={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OP={up:"down",down:"up",left:"right",right:"left"};
    const ponto=()=>{const p=W()?.pos;if(!p||!mar)return null;const q=mar.c==="obj.em"&&d?.obj.k==="ir",[x,y]=q?[0,0]:DD[p.face];return {map:p.map,x:p.x+x,y:p.y+y,d:OP[p.face]};};
    function marca(k){
      if(c.ui.view!=="world"||!W()?.pos){toast("Entre no mapa da Aventura para marcar o lugar.");return;}
      box.remove();box=null;mar={c:k};const b=document.createElement("div");b.className="ms8-marca";b.innerHTML=`<p>Ande até o lugar${d.obj.k==="ir"&&k==="obj.em"?"":" e olhe para o quadrado certo"}.</p><button type="button" class="ok" data-y>Marcar aqui</button><button type="button" data-n>Cancelar</button>`;
      for(const t of ["pointerdown","keydown"])b.addEventListener(t,e=>e.stopPropagation());
      b.addEventListener("click",e=>{e.stopPropagation();const y=e.target.closest("[data-y]");if(!y&&!e.target.closest("[data-n]"))return;
        if(y){const p=ponto(),m=W().cur,i=p.y*m.w+p.x;if(p.x<0||p.y<0||p.x>=m.w||p.y>=m.h||m.solid[i]||m.warps.has(i)||W().people().some(n=>n.x===p.x&&n.y===p.y&&!(n.miss===d.id||n.alvo===d.id))){toast("Esse quadrado está ocupado. Escolha outro.");W().focus();return;}
          poe(k,p);try{const f=mar;mar=null;const cv=W().foto(168,108,p.x,p.y,72);mar=f;if(cv)fotos[`${p.map}|${p.x}|${p.y}`]=cv.toDataURL();}catch(err){}}
        b.remove();mar=null;abre();});
      (document.fullscreenElement||document.body).append(b);W().focus();
    }
    function peer(){le();}
    return {abre,fecha,people,talk,tick,ents,ev,peer,le,novas,name:n=>n.miss||n.alvo?n.nm:"",hint:()=>"",get on(){return !!box;},_:{get d(){return d;},le,est,meu,sinc,todas}};
  };
})();
