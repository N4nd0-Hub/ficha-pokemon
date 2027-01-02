/* ============================================================
   V8 — Missões do Mestre: quadro de avisos, criador e a parte do mapa.
   explore-v7.js chama hhMissoes(ctx) e passa as conversas, os passos e as
   vitórias para cá. Contas em missoes-regras-v8.js, arte em assets/paineis.
   ============================================================ */
(function(){
  "use strict";
  window.hhMissoes=function(c){
    const R=window.hhMissoesRegras,MO=window.hhMissoesModelos,V="20270101b4",W=()=>window.hhWorld,TS=()=>window.hhTrainerSprites,A=()=>window.hhChalet?.api,MS=()=>window.hhMesa,{esc,toast,sfx}=c;if(!R)return null;
    const src=n=>`assets/paineis/${n}.png?v=${V}`,P=(n,k=2,alt="")=>`<img class="px" src="${src(n)}" alt="${alt}" style="--k:${k}">`,br=n=>"₽ "+Number(n).toLocaleString("pt-BR"),TP=t=>c.tipoNome[t]||t;
    const mestre=()=>c.gm.on||(!!MS()?.isGm?.()&&!MS()?.joined?.()),naMesa=()=>!!MS()?.joined?.()||!!MS()?.isGm?.(),eu=()=>A()?.me()||"",todas=()=>A()?.state?.missoes||[],meu=()=>{const x=c.X();return x.miss=x.miss&&typeof x.miss==="object"?x.miss:{};},est=m=>R.estado(m,eu(),meu(),todas());
    let box=null,ui={tela:"lista"},d=null,mar=null,busy=false;const fotos={},IM={};
    const img=n=>{if(!IM[n]){IM[n]=new Image();IM[n].src=src(n);}return IM[n];};
    const P_=k=>window.hhPericiasRegras?.P?.[k]?.n||({})[k]||"Teste",per=()=>c.per?.();
    /* ---------- gente ---------- */
    const pele=id=>id.startsWith("t:")?id.slice(2):"",arte={};
    const rosto=(id,cls="")=>{if(!id)return `<i class="ms8-r vz ${cls}">?</i>`;let u=arte[id];if(!u){try{u=pele(id)?TS()?.canvas(pele(id),"down",0)?.toDataURL():W()?.npcArt(id);}catch(e){}if(u)arte[id]=u;}return `<i class="ms8-r ${cls}" style="background-image:url(${u||""})"></i>`;};
    const gente=()=>[...(W()?.npcs?.()||[]),...(TS()?.all||[]).filter(q=>!q.outfit).map(q=>"t:"+q.id)];
    const nomeDe=id=>pele(id)?(TS()?.all||[]).find(q=>q.id===pele(id))?.n||"":"";
    /* lugares: região que o jogador não conhece não tem o nome mostrado */
    const lugar=p=>{if(!p)return "";let m=null;try{m=W()?.map(p.map);}catch(e){}if(!m)return "um lugar distante";return mestre()||c.known(m.region)?m.name:"um lugar que você ainda não conhece";};
    const item=s=>c.itemName(s),spr=s=>`<img class="it" src="${esc(c.itemSprite(s))}" alt="" width="36" height="36" loading="lazy">`;
    function alvo(m,o=R.agora(m,meu()[m.id])){const t_=o.em?` em ${lugar(o.em)}`:"",t=o.tipo?` do tipo ${TP(o.tipo)}`:"";return {falar:()=>`Fale com ${o.npc?.nome||"a pessoa certa"}${t_}`,ir:()=>`Vá até ${o.em?lugar(o.em):"um lugar"}`,entregar:()=>`Leve ${o.n} ${o.s?item(o.s):"itens"}${o.outro?` para ${o.npc?.nome||"outra pessoa"}${t_}`:""}`,vencer:()=>`Vença ${o.n} selvage${o.n>1?"ns":"m"}${t}`,capturar:()=>`Capture ${o.n} Pokémon${t}`,treinador:()=>`Vença ${o.n} treinador${o.n>1?"es":""}`,batalhar:()=>`Vença ${o.outro?o.npc?.nome||"outra pessoa":m.npc.nome||"quem pediu"} numa batalha${o.outro?t_:""}`,achar:()=>`Ache: ${o.oq||"alguma coisa"}${t_&&","+t_}`,teste:()=>`Passe num teste de ${P_(o.per)}${t_}`}[o.k]();}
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
    const comGente=o=>o.k==="falar"||!!o.outro,aqui=o=>["ir","achar","teste"].includes(o.k);
    function people(m){
      if(!naMesa())return [];const o=[],por={};const P1=(k,n,f)=>{if(!por[k]||f>por[k].f)por[k]={n,f};};
      for(const q of todas()){const s=est(q);if(!s)continue;if(q.em?.map===m.id)P1(q.em.x+","+q.em.y,npc(q.npc,q.em,{miss:q.id}),({pronta:4,meio:3,nova:2,feita:1})[s]);if(s==="nova")continue;const at=s==="meio"?Number(meu()[q.id]?.e||0):99;R.etapas(q).forEach((o,i)=>{if(i<=at&&comGente(o)&&o.em?.map===m.id)P1(o.em.x+","+o.em.y,npc(o.npc,o.em,{alvo:q.id,et:i}),i===at?5:1);});}
      for(const k in por)o.push(por[k].n);return o;
    }
    let sig="",tt=0;const assina=m=>JSON.stringify(people(m));
    function sinc(m){
      const s=m.id+assina(m);if(s===sig||W().moving||W().talking||c.ui.busy||c.ui.fighting)return;const p=W().pos,L=people(m),oc=L.some(n=>n.x===p.x&&n.y===p.y);
      for(const n of [...W().people()])if(n.miss||n.alvo)W().despawn(n);for(const n of L)if(!(n.x===p.x&&n.y===p.y))W().spawn(n);sig=oc?"":s;
    }
    function tick(dt,m){tt+=dt;if(tt<.7)return;tt=0;if(Date.now()-lido>30000)le();if(naMesa())sinc(m);const p=W().pos;if(p)ev({k:"passo",map:m.id,x:p.x,y:p.y});if(mar&&W().pos)W().redraw?.();}
    function ev(e){if(!naMesa())return;const L=R.anda(todas(),eu(),meu(),e);if(!L.length)return;c.save();for(const m of L){const p=meu()[m.id];if(L.fez[m.id])conta(m);else W().call(`<b>${esc(m.t)}</b>: ${p.p} de ${R.total(m,p)}`,"",null,3500);}selo();pinta();}
    /* fim de uma etapa: diz o que vem agora */
    function conta(m){const p=meu()[m.id];sfx("level");if(p.ok)W().call(`<b>${esc(m.t)}</b>: feito! Volte até ${esc(m.npc.nome||"quem pediu")} em ${esc(lugar(m.em))}`,"",null,9000,{tipo:"Missão"});else W().call(`<b>${esc(m.t)}</b>: ${esc(alvo(m))}`,"",null,10000,{tipo:"Missão",rotulo:`Etapa ${Number(p.e||0)+1} de ${R.etapas(m).length}`});}
    function avanca(m){const p=meu()[m.id];if(!p||p.ok)return;R.passa(m,p);c.save();sig="";conta(m);selo();}
    /* coisas para achar e testes: marcados no chão */
    const noChao=m=>{if(!naMesa())return [];const o=[];for(const g of todas()){if(est(g)!=="meio")continue;const q=R.agora(g,meu()[g.id]);if(aqui(q)&&q.em?.map===m.id)o.push([g,q]);}return o;};
    const perto=(m,x,y)=>{const p=W().pos;return noChao(m).find(([,q])=>q.k!=="ir"&&(q.em.x===x&&q.em.y===y||Math.abs(q.em.x-p.x)+Math.abs(q.em.y-p.y)<=1));};
    const hint=(m,x,y)=>{if(!naMesa())return "";const a=perto(m,x,y);return a?a[1].k==="achar"?"Procurar":P_(a[1].per):"";};
    function use(m,x,y){
      const a=naMesa()&&perto(m,x,y);if(!a||c.ui.busy)return false;const [g,q]=a;
      if(q.k==="achar"){W().say("",[...R.paginas(q.fala),`Você encontrou: ${q.oq}!`],()=>{W().emote("❗");avanca(g);});return true;}
      const PE=per(),pp=q.per;if(!PE){avanca(g);return true;}
      W().say("",R.paginas(q.fala||"Isto não vai ser fácil."),async v=>{if(v!=="a")return;const r=await PE.testa({p:pp,dif:q.dif,por:g.t});if(r.ok){W().say("",[r.r==="critico"?"Você fez parecer fácil!":"Você conseguiu!"],()=>avanca(g));return;}
        c.setHp(c.hpNow()-5);c.paintHp();c.save();if(c.hpNow()<1){c.endExpedition("Você se machucou e foi levado de volta para a cidade.");return;}W().say("",["Não deu certo, e custou 5 de Vida. Dá para tentar de novo."]);},[["a",PE.rot("Tentar",pp,{dif:q.dif})],["no","Agora não"]]);return true;
    }
    /* para o mapa da área */
    function noMapa(m){if(!naMesa())return [];const o=[];for(const g of todas()){const s=est(g);if(!s||s==="feita")continue;const q=s==="meio"?R.agora(g,meu()[g.id]):null;if(q?.em){if(q.em.map===m.id)o.push({n:g.t,x:q.em.x,y:q.em.y});}else if(g.em?.map===m.id)o.push({n:s==="nova"?`Nova: ${g.t}`:g.t,x:g.em.x,y:g.em.y});}return o;}
    function ents(E,q,m){
      const bob=q.L?0:Math.round(Math.abs(Math.sin(q.t*3))*3),de=(n,x,y,z)=>{const i=img(n);if(i.complete&&i.naturalWidth)E.push({z,fn(){q.g.drawImage(i,Math.round(x-i.naturalWidth/2-q.cam.x),Math.round(y-q.cam.y));}});};
      if(naMesa())for(const n of W().people()){const k=n.miss||n.alvo;if(!k)continue;const g=todas().find(z=>z.id===k);if(!g)continue;const s=est(g),ag=s==="meio"?R.agora(g,meu()[k]):null,i=n.alvo?(s==="meio"&&n.et===Number(meu()[k]?.e||0)?"marca-fala":""):({nova:"marca-nova",meio:ag?.k==="batalhar"&&!ag.outro?"marca-nova":"marca-meio",pronta:"marca-pronta"})[s];if(i)de(i,n.px+12,n.py-46-bob,1e6);}
      if(naMesa())for(const [,q1] of noChao(m)){const e=q1.em;de("alvo",e.x*24+12,e.y*24+6,e.y*24-1);de("marca-fala",e.x*24+12,e.y*24-18-bob,1e6);}
      if(mar){const e=ponto();if(e)de("alvo",e.x*24+12,e.y*24+6,e.y*24-1);}
    }
    /* ---------- conversa ---------- */
    const diz=(m,t,cb,o)=>{const L=R.paginas(t);W().say(m.npc?.nome||m.nome||"",L.length?L:["…"],cb,o);};
    function talk(n){
      const id=n.miss||n.alvo;if(!id)return false;const m=todas().find(q=>q.id===id);if(!m)return true;const s=est(m),p=meu()[id];
      if(n.alvo){
        const o=R.etapas(m)[n.et||0],vez=s==="meio"&&p&&Number(p.e||0)===(n.et||0),nm=o.npc.nome,F=R.paginas(o.fala||(o.k==="batalhar"?"Quem mandou você vai se arrepender!":o.k==="entregar"?"É para mim?":"Ah, então foi você que mandaram."));
        if(!vez){W().say(nm,[o.k==="batalhar"?"Já chega. Você venceu.":F[F.length-1]]);return true;}
        if(o.k==="batalhar"){W().say(nm,F,v=>{if(v==="sim")setTimeout(()=>batalha(m),60);},[["sim","Batalhar"],["no","Agora não"]]);return true;}
        if(o.k==="entregar"){const q=c.tem(o.s);if(q<o.n){W().say(nm,[...F,`Estão faltando ${o.n-q} ${item(o.s)}.`]);return true;}W().say(nm,F,v=>{if(v!=="sim")return;tira(o);avanca(m);},[["sim",`Entregar ${o.n} ${item(o.s)}`],["no","Ainda não"]]);return true;}
        W().say(nm,F,()=>avanca(m));return true;}
      if(s==="feita"){const L=R.paginas(m.fim);W().say(m.npc.nome,[L[L.length-1]||"Obrigado por tudo!"]);return true;}
      if(s==="nova"){const luta=m.obj.k==="batalhar"&&!m.obj.outro;diz(m,m.fala,v=>{if(v!=="sim")return;meu()[id]={p:0,e:0,at:Date.now()};c.save();sfx("page");sig="";selo();if(luta)setTimeout(()=>batalha(m),60);else W().call(`<b>${esc(m.t)}</b>: ${esc(alvo(m))}`,"",null,10000,{tipo:"Missão",rotulo:R.etapas(m).length>1?`Etapa 1 de ${R.etapas(m).length}`:"Missão aceita"});},[["sim",luta?"Batalhar":"Aceitar"],["no","Agora não"]]);return true;}
      if(s==="pronta"){fecha1(m);return true;}
      const o=R.agora(m,p),ult=Number(p?.e||0)>=R.etapas(m).length-1;
      if(o.k==="entregar"&&!o.outro){const q=c.tem(o.s);if(q>=o.n)W().say(m.npc.nome,[`Você trouxe ${o.n} ${item(o.s)}?`],v=>{if(v!=="sim")return;if(ult)fecha1(m);else{tira(o);avanca(m);}},[["sim","Entregar"],["no","Ainda não"]]);else diz(m,`${m.meio?m.meio+"\n":""}Ainda preciso de ${o.n} ${item(o.s)}. Você tem ${q}.`);return true;}
      if(o.k==="batalhar"&&!o.outro){diz(m,m.meio||"Quer tentar de novo?",v=>{if(v==="sim")setTimeout(()=>batalha(m),60);},[["sim","Batalhar"],["no","Agora não"]]);return true;}
      diz(m,`${m.meio?m.meio+"\n":""}${alvo(m)}.${R.total(m,p)>1&&o.k!=="entregar"?` Até agora: ${p?.p||0} de ${R.total(m,p)}.`:""}`);return true;
    }
    const tira=o=>{for(let i=0;i<o.n;i++)c.takeOne(o.s);};
    async function fecha1(m){
      if(busy)return;const o=R.agora(m,meu()[m.id]),ent=o.k==="entregar"&&!o.outro&&!meu()[m.id]?.ok;if(ent&&c.tem(o.s)<o.n)return;const id=eu(),nome=A().myName(),t=Date.now();
      const ok=await muda(L=>{const q=L.find(z=>z.id===m.id);if(!q||!q.on)return false;if(q.feito?.[id]&&(!q.rep||R.dia(q.feito[id].at)===R.dia(t)))return false;q.feito=q.feito||{};q.feito[id]={n:String(nome).slice(0,24),at:t};});
      if(!ok){W().say("",["Não deu para entregar agora. Tente de novo daqui a pouco."]);return;}
      if(ent)tira(o);delete meu()[m.id];const G=[];if(m.pm){const tr=c.trainer();tr.money=Number(tr.money||0)+m.pm;G.push({money:m.pm,name:br(m.pm)});}for(const i of m.pi){c.giveItem(i.s,i.n);G.push({slug:i.s,n:i.n,name:item(i.s)});}
      c.log(`Missão "${m.t}" concluída.`,"good");c.save();selo();diz(m,m.fim||"Muito obrigado! Isto é para você.",()=>{sfx("level");if(G.length)c.showGot(G,`${m.t}: você ganhou`);});
    }
    async function batalha(m){
      const o=R.agora(m,meu()[m.id]),S=window.hhArenaSurvival,Q=o.outro?o.npc:m.npc;if(!c.teamState().some(q=>!q.fainted)){W().say(Q.nome,["Seu time precisa descansar. Volte depois!"]);return;}
      c.ui.busy=true;W().stop();let F=[];try{
        if(o.esp?.length){const lv=Math.max(1,Math.min(100,c.teamAvg()+[-3,0,4][o.dif]));F=(await Promise.all(o.esp.map((e,i)=>S.makeSpecies(e,lv+(i===o.esp.length-1?1:0),[0,6,14][o.dif]).catch(()=>null)))).filter(Boolean);}
        else F=await c.life.makeFoes({types:o.tipo?[o.tipo]:["Normal","Flying"],n:o.n,hard:[0,2,5][o.dif]},o.n);
      }catch(e){}c.ui.busy=false;
      if(!F.length){W().say(Q.nome,["Meu time não está pronto. Volte daqui a pouco."]);return;}
      const u=pele(Q.id)?TS()?.canvas(pele(Q.id),"down",0)?.toDataURL():W().npcArt(Q.id);
      await c.life.fight({foe:F[0],foes:F,trainer:Q.nome||"Treinador",art:[u].filter(Boolean)},"versus",res=>{
        if(res.won){const p=meu()[m.id]=meu()[m.id]||{p:0,at:Date.now()};c.render();if(!o.outro&&Number(p.e||0)>=R.etapas(m).length-1){R.passa(m,p);c.save();fecha1(m);return;}avanca(m);return;}
        c.setHp(c.hpNow()-6);c.save();c.render();if(c.hpNow()<=0||!c.teamState().some(q=>!q.fainted)){c.endExpedition(`Você perdeu para ${Q.nome}. O time foi curado no Centro Pokémon.`);return;}W().say(Q.nome,["Não foi desta vez. Descanse e volte!"]);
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
    /* o que está sendo escrito fica guardado: sair não perde nada */
    const RK="hh-missao-rascunho",leR=()=>{try{const r=JSON.parse(localStorage.getItem(RK)||"null");return r?.d?r:null;}catch(e){return null;}},guarda=()=>{try{if(d)localStorage.setItem(RK,JSON.stringify({d,velha:!!ui.velha}));else localStorage.removeItem(RK);}catch(e){}};
    function volta(){if(d)guarda();d=null;ui={tela:"lista",f:ui.f};pinta();}
    const trilho=(m,at,ok)=>{const L=R.etapas(m);return L.length<2?"":`<ol class="et" aria-label="Etapas">${L.map((o,i)=>`<li class="${ok||i<at?"ok":i===at?"ag":""}">${P("ob-"+o.k,1)}</li>`).join("")}</ol>`;};
    const cartao=(m,s)=>{const p=meu()[m.id],o=R.agora(m,p),n=R.total(m,p),x=Math.min(n,o.k==="entregar"&&s==="meio"?c.tem(o.s):p?.p||0),G=mestre(),E=R.etapas(m),venc=m.ate&&Date.now()>m.ate;
      return `<article class="${s}${G&&(!m.on||venc)?" off":""}">${P("alfinete",2)}<div class="top">${rosto(m.npc.id)}<div><h4>${esc(m.t)}</h4><small>${esc(m.npc.nome)}, em ${esc(lugar(m.em))}</small></div>${s==="feita"&&!G?P("carimbo",2,"Feito"):""}</div>
        ${G&&E.length>1?`<ol class="ets">${E.map(q=>`<li>${P("ob-"+q.k,1)}<span>${esc(alvo(m,q))}</span></li>`).join("")}</ol>`:`${s==="nova"||s==="feita"?"":trilho(m,Number(p?.e||0),p?.ok)}${s==="pronta"?"":`<p class="ob">${P("ob-"+o.k,2)}<span>${esc(alvo(m,s==="nova"||s==="feita"?m.obj:o))}${E.length>1&&s==="nova"?`<small>${E.length} etapas</small>`:""}</span></p>`}`}${n>1&&s==="meio"&&!G?`<div class="bar" role="img" aria-label="${x} de ${n}"><i style="width:${x/n*100}%"></i><b>${x}/${n}</b></div>`:""}${s==="pronta"&&!G?`<p class="ok2">Feito! Volte até ${esc(m.npc.nome)}, em ${esc(lugar(m.em))}.</p>`:""}${premio(m)}${m.ate&&s!=="feita"?`<p class="quem">${venc?"O prazo acabou.":`Até ${new Date(m.ate).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}.`}</p>`:""}
        ${G?`<p class="quem">${!m.on?"Escondida. ":""}${m.para.length?`Para ${esc(m.para.map(k=>jog().find(q=>q.k===k)?.n||"alguém").join(", "))}. `:""}${Object.values(m.feito).length?`Já fizeram: ${esc(Object.values(m.feito).map(q=>q.n).join(", "))}.`:"Ninguém fez ainda."}</p><div class="bt"><button type="button" data-ms="edita" data-v="${m.id}">Editar</button><button type="button" data-ms="vai" data-v="${m.id}">Ir até lá</button><button type="button" data-ms="liga" data-v="${m.id}">${m.on?"Esconder":"Mostrar"}</button><button type="button" data-ms="copia" data-v="${m.id}">Copiar</button><button type="button" data-ms="apaga" data-v="${m.id}" aria-label="Apagar ${esc(m.t)}">${P("x",1.5)}</button></div>`:s==="meio"||s==="pronta"?`<div class="bt"><button type="button" data-ms="larga" data-v="${m.id}">Desistir</button></div>`:""}</article>`;};
    const jog=()=>Object.entries(A()?.state?.avatars||{}).filter(([k])=>!k.startsWith("gm:")).map(([k,v])=>({k,n:v?.name||k,id:v?.id}));
    function lista(){
      const L=todas();if(mestre()){const ra=leR(),FI=[["","Todas",()=>1],["on","No quadro",m=>m.on&&!(m.ate&&Date.now()>m.ate)],["off","Escondidas",m=>!m.on||m.ate&&Date.now()>m.ate],["ok","Já feitas",m=>Object.keys(m.feito).length]],q=(FI.find(z=>z[0]===(ui.f||""))||FI[0])[2];
        return `${ra?`<div class="ms8-ra">${rosto(ra.d.npc?.id,"mi")}<p>Você parou no meio: <b>${esc(ra.d.t||"missão sem título")}</b></p><button type="button" class="ok" data-ms="retoma">Continuar</button><button type="button" data-ms="joga">Jogar fora</button></div>`:""}${L.length>3?`<div class="tp fi">${FI.map(([k,t,f])=>`<button type="button" data-ms="filtra" data-v="${k}" aria-pressed="${(ui.f||"")===k}">${t} ${L.filter(f).length}</button>`).join("")}</div>`:""}<div class="ms8-l">${L.filter(q).map(m=>cartao(m,"")).join("")||`<div class="ms8-vz">${P("pergaminho",3)}<h3>${L.length?"Nada aqui":"Nenhuma missão no quadro"}</h3>${L.length?"":"<p>Comece por um modelo pronto e troque o que quiser.</p>"}</div>`}</div>`;}
      const G=[["pronta","Prontas para entregar"],["meio","Em andamento"],["nova","Novas"],["feita","Terminadas"]].map(([k,t])=>[t,L.filter(m=>est(m)===k),k]).filter(q=>q[1].length);
      return G.map(([t,q,k])=>`<section class="ms8-g"><h3 class="tn8-f"><span>${t}</span></h3><div class="ms8-l">${q.map(m=>cartao(m,k)).join("")}</div></section>`).join("")||`<div class="ms8-vz">${P("pergaminho",3)}<h3>Quadro vazio</h3><p>Quando o Mestre pendurar uma missão, ela aparece aqui e no mapa.</p></div>`;
    }
    const PAS=[["Quem pede","ob-falar"],["Etapas","ob-ir"],["Falas","pergaminho"],["Prêmio","ob-entregar"]];
    const modelos=()=>`<div class="ms8-mo"><button type="button" class="su ok" data-ms="surpresa">${P("vs",2)}<b>Surpresa</b><small>Sorteia tudo: pessoa, lugar, etapas, falas e prêmio. Depois é só ajustar.</small></button><button type="button" data-ms="modelo" data-v="">${P("pergaminho",2)}<b>Em branco</b></button>${MO.MOD.map(([k,n,i,E])=>`<button type="button" data-ms="modelo" data-v="${k}">${P("ob-"+i,2)}<b>${n}</b><span class="ets">${E.map(o=>P("ob-"+o.k,1)).join("")}</span></button>`).join("")}</div>`;
    const campo=(l,n,v,o="")=>`<label>${l}<input data-c="${n}" value="${esc(v??"")}" autocomplete="off" ${o}></label>`,area=(l,n,v,q,ph="")=>`<label>${l}<textarea data-c="${n}" maxlength="${q}" rows="3" placeholder="${esc(ph)}">${esc(v||"")}</textarea></label>`,qt=(l,n,v,a,b)=>`<div class="qt"><span>${l}</span><button type="button" data-ms="mais" data-c="${n}" data-v="-1" data-a="${a}" data-b="${b}" aria-label="Menos">-</button><b>${v}</b><button type="button" data-ms="mais" data-c="${n}" data-v="1" data-a="${a}" data-b="${b}" aria-label="Mais">+</button></div>`;
    const tipos=(v,B)=>`<div class="tp"><button type="button" data-ms="tipo" data-c="${B}" data-v="" aria-pressed="${!v}">Qualquer tipo</button>${R.TIPOS.map(t=>`<button type="button" data-ms="tipo" data-c="${B}" data-v="${t}" aria-pressed="${v===t}">${TP(t)}</button>`).join("")}</div>`;
    const rostos=(c1,v)=>`<div class="gt">${gente().map(id=>`<button type="button" data-ms="gente" data-c="${c1}" data-v="${esc(id)}" aria-pressed="${v===id}" aria-label="${esc(nomeDe(id)||id)}">${rosto(id)}</button>`).join("")}</div>`;
    /* retrato do lugar: recorte da miniatura do mapa */
    const fk=em=>`${em.map}|${em.x}|${em.y}`,retrata=em=>{if(!em||fotos[fk(em)])return;fotos[fk(em)]="…";try{window.hhMapaArea.retrato(W().mapa,em,168,96,cv=>{fotos[fk(em)]=cv.toDataURL();const i=box?.querySelector(`[data-f="${fk(em)}"]`);if(i)i.style.backgroundImage=`url(${fotos[fk(em)]})`;});}catch(e){}};
    const onde=(c1,em)=>{retrata(em);const f=em&&fotos[fk(em)];return `<div class="lg"><button type="button" class="ft${em?"":" vz"}" data-ms="mapa" data-c="${c1}" ${em?`data-f="${esc(fk(em))}" style="${f&&f!=="…"?`background-image:url(${f})`:""}"`:""} aria-label="Escolher o lugar no mapa">${em?"":P("ob-ir",3)}</button><div><p>${em?`<b>${esc(lugar(em))}</b>`:"Nenhum lugar ainda."}</p><div class="tp"><button type="button" class="ok" data-ms="mapa" data-c="${c1}">${em?"Mudar no mapa":"Escolher no mapa"}</button><button type="button" data-ms="sorteia" data-c="${c1}">Sortear</button><button type="button" data-ms="marca" data-c="${c1}">Ir andando</button></div></div></div>`;};
    const acha=(c1,s,n)=>`<div class="ac">${s?`<div class="es">${spr(s)}<b>${esc(item(s))}</b><button type="button" data-ms="semitem" data-c="${c1}" aria-label="Tirar">${P("x",1.5)}</button></div>`:`<label>Item<input data-b="${c1}" value="${esc(ui.b?.[c1]||"")}" placeholder="Digite o nome" autocomplete="off"></label><div class="rs" data-r="${c1}">${acha2(c1)}</div>`}${n?qt("Quantos",n[0],n[1],1,99):""}</div>`;
    const nor=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
    function acha2(c1){const q=nor(ui.b?.[c1]||"").trim();if(q.length<2)return "";const o=[];for(const [s,n] of c.itens()){if(nor(n).includes(q)||s.includes(q.replace(/ /g,"-"))){o.push([s,n]);if(o.length>150)break;}}o.sort((a,b)=>nor(b[1]).startsWith(q)-nor(a[1]).startsWith(q)||a[1].length-b[1].length);return o.slice(0,8).map(([s,n])=>`<button type="button" data-ms="item" data-c="${c1}" data-v="${esc(s)}">${spr(s)}${esc(n)}</button>`).join("")||"<p>Nenhum item com esse nome.</p>";}
    /* gente que já está em outras missões: um toque põe a pessoa e o lugar dela */
    const reusa=B=>{const v=new Set(),L=[];for(const m of todas())for(const q of [m,...R.etapas(m)])if(q.npc?.id&&q.npc.nome&&q.em){const k=q.npc.nome+fk(q.em);if(!v.has(k)){v.add(k);L.push(q);}}ui.re=L.slice(0,8);return L.length?`<h4>Alguém que já existe</h4><div class="jg">${ui.re.map((q,i)=>`<button type="button" data-ms="reusa" data-c="${B}" data-v="${i}">${rosto(q.npc.id,"mi")}${esc(q.npc.nome)}</button>`).join("")}</div>`:"";};
    const pes=()=>Object.entries(window.hhPericiasRegras?.P||{}),DN=[["facil","Fácil"],["normal","Normal"],["dificil","Difícil"],["extrema","Muito difícil"]];
    const pessoa=(B,o,t)=>`${reusa(B+".")}${campo(t,B+".npc.nome",o.npc?.nome,'maxlength="20"')}${rostos(B+".npc",o.npc?.id)}<h4>Onde ela fica</h4>${onde(B+".em",o.em)}`;
    function campos(o,B){
      const k=o.k,lut=k==="batalhar",ent=k==="entregar";
      return `${ent?acha(B+".s",o.s,[B+".n",o.n||1]):""}${["vencer","capturar","treinador"].includes(k)?qt("Quantos",B+".n",o.n||1,1,50):""}${["vencer","capturar"].includes(k)?tipos(o.tipo,B):""}
        ${k==="achar"?campo("O que é para achar",B+".oq",o.oq,'maxlength="40" placeholder="Ex.: Medalhão antigo"'):""}${k==="teste"?`<div class="ob7 pe">${pes().map(([q,z])=>`<button type="button" data-ms="per" data-c="${B}" data-v="${q}" aria-pressed="${(o.per||"investigacao")===q}"><b>${z.n}</b><small>${z.v}</small></button>`).join("")}</div><div class="tp">${DN.map(([q,t])=>`<button type="button" data-ms="difp" data-c="${B}" data-v="${q}" aria-pressed="${(o.dif||"normal")===q}">${t}</button>`).join("")}</div>`:""}
        ${lut?`${campo("Pokémon do adversário, separados por vírgula",B+".esp",Array.isArray(o.esp)?o.esp.join(", "):o.esp,'placeholder="Ex.: Lucario, Gengar"')}<p>Deixe vazio para sortear pelo tipo:</p>${tipos(o.tipo,B)}${qt("Quantos Pokémon",B+".n",o.n||2,1,6)}<div class="tp">${["Fácil","Normal","Difícil"].map((t,i)=>`<button type="button" data-ms="dif" data-c="${B}" data-v="${i}" aria-pressed="${(o.dif??1)===i}">${t}</button>`).join("")}</div>`:""}
        ${ent||lut?`<div class="tp"><button type="button" data-ms="outro" data-c="${B}" data-v="0" aria-pressed="${!o.outro}">${ent?"Entrega para quem pediu":"Contra quem pediu"}</button><button type="button" data-ms="outro" data-c="${B}" data-v="1" aria-pressed="${!!o.outro}">${ent?"Para outra pessoa":"Contra outra pessoa"}</button></div>`:""}
        ${k==="falar"?pessoa(B,o,"Com quem falar"):o.outro?pessoa(B,o,ent?"Quem recebe":"Quem é o adversário"):""}${aqui(o)?`<h4>${k==="ir"?"Aonde ir":"Onde"}</h4>${onde(B+".em",o.em)}`:""}
        ${k==="falar"||o.outro?area("O que ela diz",B+".fala",o.fala,400):k==="achar"||k==="teste"?area("O que aparece ao chegar (opcional)",B+".fala",o.fala,400):""}`;
    }
    const BE=i=>i?`mais.${i-1}`:"obj";
    function etapasUI(){
      const E=R.etapas(d),L=E.map((o,i)=>{const F=R.faltaE(R.etapa(o)),a=ui.e===i,B=BE(i);return `<article class="ep${a?" ab":""}"><header><button type="button" class="t" data-ms="abreE" data-v="${i}" aria-expanded="${a}"><i>${i+1}</i>${P("ob-"+o.k,1.5)}<span>${esc(alvo(R.limpa(d),R.etapa(o)))}${F.length?`<small>Falta ${esc(F.join(", "))}</small>`:""}</span></button>${E.length>1?`<button type="button" data-ms="sobe" data-v="${i}" ${i?"":"disabled"} aria-label="Subir">▲</button><button type="button" data-ms="desce" data-v="${i}" ${i<E.length-1?"":"disabled"} aria-label="Descer">▼</button><button type="button" data-ms="tiraE" data-v="${i}" aria-label="Tirar a etapa">${P("x",1.5)}</button>`:""}</header>${a?`<div class="co"><div class="ob7 mini">${Object.entries(R.OBJ).map(([q,t])=>`<button type="button" data-ms="obj" data-c="${B}" data-v="${q}" aria-pressed="${o.k===q}">${P("ob-"+q,1)}${t}</button>`).join("")}</div>${campos(o,B)}</div>`:""}</article>`;}).join("");
      return `<div class="eps">${L}</div>${E.length<R.ETAPAS?ui.mais?`<h4>O que vem depois?</h4><div class="ob7 mini">${Object.entries(R.OBJ).map(([q,t])=>`<button type="button" data-ms="novaE" data-v="${q}">${P("ob-"+q,1)}${t}</button>`).join("")}</div>`:`<button type="button" class="ad" data-ms="maisE">Pôr mais uma etapa</button>`:""}`;
    }
    const PR=[500,1000,2500,5000],AT=["potion","super-potion","great-ball","ultra-ball","revive","rare-candy"],DIA=864e5;
    function passo(){
      const k=ui.p;if(k===0)return `${reusa("")}${campo("Nome de quem pede","npc.nome",d.npc.nome,'maxlength="20" placeholder="Ex.: Dona Marta"')}${rostos("npc",d.npc.id)}<h4>Onde a pessoa fica</h4>${onde("em",d.em)}`;
      if(k===1)return etapasUI();
      if(k===2)return `<div class="ton"><span>Escrever por mim:</span>${Object.entries(MO.TONS).map(([q,t])=>`<button type="button" data-ms="escreve" data-v="${q}" aria-pressed="${ui.tom===q}">${t}</button>`).join("")}</div>${campo("Título da missão","t",d.t,'maxlength="40"')}${area("O pedido","fala",d.fala,600,"Cada linha vira uma caixa de fala.")}${area("Se voltarem antes da hora (opcional)","meio",d.meio,200)}${area("O agradecimento","fim",d.fim,400)}<button type="button" data-ms="ensaia">Ver a conversa no mapa</button>`;
      const J=jog(),D=todas().filter(q=>q.id!==d.id),dias=d.ate?Math.max(0,Math.ceil((d.ate-Date.now())/DIA)):0;return `<div class="ton"><button type="button" class="ok" data-ms="sugere">Sugerir pelo trabalho: ${br(MO.preco(R.limpa(d)))}</button>${PR.map(q=>`<button type="button" data-ms="pm" data-v="${q}" aria-pressed="${Number(d.pm)===q}">${br(q)}</button>`).join("")}</div>${campo("Dinheiro (₽)","pm",d.pm||"",'type="number" min="0" max="100000" step="100" inputmode="numeric"')}${d.pi.map((i,j)=>acha(`pi.${j}.s`,i.s,[`pi.${j}.n`,i.n])).join("")}${d.pi.length<3?`<div class="ton at">${AT.filter(q=>!d.pi.some(i=>i.s===q)).map(q=>`<button type="button" data-ms="atalho" data-v="${q}">${spr(q)}${esc(item(q))}</button>`).join("")}<button type="button" data-ms="maisitem">Outro item</button></div>`:""}
        ${J.length?`<h4>Quem recebe</h4><div class="jg"><button type="button" data-ms="para" data-v="" aria-pressed="${!d.para.length}">Todos</button>${J.map(q=>`<button type="button" data-ms="para" data-v="${esc(q.k)}" aria-pressed="${d.para.includes(q.k)}">${q.id?rosto("t:"+q.id,"mi"):""}${esc(q.n)}</button>`).join("")}</div>`:""}
        ${D.length?`<label>Só aparece depois de<select data-c="dep"><option value="">Aparece logo</option>${D.map(q=>`<option value="${q.id}" ${d.dep===q.id?"selected":""}>${esc(q.t)}</option>`).join("")}</select></label>`:""}<h4>Quantas vezes</h4><div class="tp"><button type="button" data-ms="rep" data-v="0" aria-pressed="${!d.rep}">Uma vez</button><button type="button" data-ms="rep" data-v="1" aria-pressed="${!!d.rep}">Todo dia</button></div><h4>Fica no quadro</h4><div class="tp">${[[0,"Sem prazo"],[1,"1 dia"],[3,"3 dias"],[7,"1 semana"],[14,"2 semanas"]].map(([n,t])=>`<button type="button" data-ms="prazo" data-v="${n}" aria-pressed="${dias===n}">${t}</button>`).join("")}</div>`;
    }
    function previa(){const m=R.limpa(d);return `<div class="ms8-l">${cartaoP(m)}</div>`;}
    const cartaoP=m=>`<article>${P("alfinete",2)}<div class="top">${rosto(m.npc.id)}<div><h4>${esc(m.t||"Sem título")}</h4><small>${esc(m.npc.nome||"Alguém")}${m.em?`, em ${esc(lugar(m.em))}`:""}</small></div></div>${m.mais.length?`<ol class="ets">${R.etapas(m).map(o=>`<li>${P("ob-"+o.k,1)}<span>${esc(alvo(m,o))}</span></li>`).join("")}</ol>`:`<p class="ob">${P("ob-"+m.obj.k,2)}<span>${esc(alvo(m,m.obj))}</span></p>`}${m.fala?`<p class="fl">${esc(R.paginas(m.fala)[0])}</p>`:""}${premio(m)}</article>`;
    const faltam=F=>!F.length?"Tudo pronto.":`Falta ${F.length>3?`${F.slice(0,2).join(", ")} e mais ${F.length-2} coisas`:F.join(", ")}.`;
    function pinta(leve){
      if(!box||leve&&ui.tela==="edit")return;const h=box.querySelector("header"),m=box.querySelector("main"),f=box.querySelector("footer"),y=m.scrollTop,ge=m.querySelector(".gt")?.scrollTop||0;
      h.innerHTML=`<b>${ui.tela==="edit"?(ui.velha?"Editar missão":"Missão nova"):ui.tela==="modelos"?"Escolha um modelo":"Missões"}</b><button type="button" data-ms="x" aria-label="Fechar">${P("x",2)}</button>`;m.className=ui.tela;
      if(ui.tela==="edit"){guarda();const q0=R.limpa(d),F=R.falta(q0),cheio=[!!d.npc.id&&!!d.em,!R.etapas(q0).some(o=>R.faltaE(o).length),!!d.t&&!!d.fala,!!(Number(d.pm)||d.pi.some(i=>i.s))];
        m.innerHTML=`<nav>${PAS.map(([t,i],j)=>`<button type="button" data-ms="passo" data-v="${j}" aria-pressed="${ui.p===j}" class="${cheio[j]?"ch":""}">${P(i,1.5)}<span>${t}</span></button>`).join("")}</nav><section class="tn8-in">${passo()}</section><aside>${previa()}</aside>`;
        f.innerHTML=`<p>${faltam(F)}</p><button type="button" data-ms="sair">Voltar</button>${ui.p<3?`<button type="button" data-ms="passo" data-v="${ui.p+1}">Próximo</button>`:""}<button type="button" class="ok" data-ms="publica" ${F.length?"disabled":""}>Pendurar no quadro</button>`;
      }else if(ui.tela==="modelos"){m.innerHTML=modelos();f.innerHTML=`<button type="button" data-ms="sair">Voltar</button>`;}else{m.innerHTML=lista();f.innerHTML=(c.bal?.()?`<button type="button" data-ms="bal">Equipe Balance</button>`:"")+(mestre()?`<button type="button" class="ok" data-ms="nova" ${todas().length>=R.MAX?"disabled":""}>Criar missão</button>`:"");}
      f.hidden=!f.innerHTML;m.scrollTop=ui.sobe?0:y;ui.sobe=0;const g=m.querySelector(".gt");if(g)g.scrollTop=ge;
    }
    const poe=(cam,v)=>{const K=cam.split(".");let o=d;for(const k of K.slice(0,-1))o=o[k]=o[k]||{};o[K[K.length-1]]=v;},pega=cam=>cam.split(".").reduce((o,k)=>o?.[k],d);
    function digita(e){const t=e.target;if(t.dataset.b){if(e.type==="change")return;ui.b=ui.b||{};ui.b[t.dataset.b]=t.value;const r=box.querySelector(`[data-r="${t.dataset.b}"]`);if(r)r.innerHTML=acha2(t.dataset.b);return;}
      if(!t.dataset.c||!d)return;poe(t.dataset.c,t.value);guarda();const a=box.querySelector("aside");if(a)a.innerHTML=previa();const F=R.falta(R.limpa(d)),b=box.querySelector("[data-ms=publica]");if(b)b.disabled=!!F.length;const p=box.querySelector("footer p");if(p)p.textContent=faltam(F);}
    const edita=(m,velha)=>{d=JSON.parse(JSON.stringify(m));d.mais=d.mais||[];d.pi=d.pi||[];d.para=d.para||[];ui={tela:"edit",p:0,e:0,velha,sobe:1,b:{},f:ui.f};pinta();};
    const poeE=L=>{d.obj=L[0];d.mais=L.slice(1);},q_=()=>({item:s=>item(s),lugar:e=>{try{return W().map(e.map).name;}catch(x){return "outro lugar";}},tipo:TP});
    const nova=E=>R.limpa({id:Date.now().toString(36),obj:E?.[0]||{k:"falar"},mais:E?.slice(1)||[]});
    const IN=()=>window.hhMapaIndice||{},um=L=>L[Math.floor(Math.random()*L.length)];
    /* lugar sorteado: a região onde o Mestre está, de preferência ao ar livre */
    function sorteia(fora){const reg=W()?.cur?.region,L=(IN()[reg]||IN().sylphora||[]).filter(([i])=>!/-(casa|centro|loja|ginasio|fundo|recifes)/.test(i));for(let n=0;n<8&&L.length;n++){const [id]=um(L),m=W().map(id),p=m&&window.hhMapaArea.sorteia(m);if(p&&id!==fora)return {map:id,x:p[0],y:p[1],d:um(["down","down","left","right"])};}return null;}
    const NO=["Marta","Otávio","Celina","Bento","Ivo","Rosa","Tadeu","Nina","Gil","Dora","Caio","Lia","Raul","Zeca","Flora","Hugo"],povo=()=>{const L=gente().filter(i=>!/^(t:|gr_|cc_|ark_|valeria|balanca|enfermeira|vendedor)/.test(i));return {id:um(L),nome:um(NO)};};
    function surpresa(){const [, ,,E]=um(MO.MOD),m=nova(JSON.parse(JSON.stringify(E)));m.npc=povo();m.em=sorteia();for(const o of R.etapas(m)){if(comGente(o)){do o.npc=povo();while(o.npc.nome===m.npc.nome);}if(comGente(o)||aqui(o))o.em=sorteia();if(["vencer","capturar"].includes(o.k)&&Math.random()<.6)o.tipo=um(R.TIPOS);if(o.k==="batalhar")o.tipo=um(R.TIPOS);}
      const t=um(Object.keys(MO.TONS));MO.escreve(m,t,q_());Object.assign(m,MO.sugere(m));edita(m,false);ui.tom=t;ui.p=1;ui.e=-1;pinta();}
    /* escolher no mapa, em qualquer região */
    function noMapaE(k){const o=pega(k.slice(0,-3)||"_")||d,ir=k!=="em"&&o.k==="ir",id=k==="em"?d.npc.id:comGente(o)?o.npc?.id:"",nomes=Object.keys(IN()),cur=W().cur?.region;let cara=null;if(id){if(pele(id))cara=TS()?.canvas(pele(id),"down",0);}
      const abreM=q=>{box.inert=true;window.hhMapaArea.escolhe({E:W().mapa,regioes:nomes.sort((a,b)=>(b===cur)-(a===cur)).map(r=>[r,c.regions[r]?.name||r]),mapas:r=>IN()[r]||[],em:pega(k)||(W().pos?{map:W().pos.map,x:W().pos.x,y:W().pos.y,d:"down"}:null),cara:q,titulo:k==="em"?`Onde fica ${d.npc.nome||"quem pede"}?`:comGente(o)?`Onde fica ${o.npc?.nome||"a pessoa"}?`:ir?"Aonde é para ir?":"Onde está?",pisa:k!=="em"&&aqui(o),fim(r){if(box)box.inert=false;if(r)poe(k,r);pinta();}});};
      if(id&&!cara){const i=new Image();i.onload=()=>abreM(i);i.onerror=()=>abreM(null);i.src=W().npcArt(id);}else abreM(cara);}
    /* leva o Mestre até o lugar, um passo à frente da pessoa */
    async function vai(em){const m=W()?.map(em.map);if(!m||c.ui.view!=="world"){toast("Entre no mapa da Aventura primeiro.");return;}fecha();c.ui.busy=true;await window.hhEncFx?.cover("tech");if(m.region&&m.region!==c.X().region)c.goRegion(m.region);const p=[DD[em.d]||[0,1],[0,1],[1,0],[-1,0],[0,-1]].map(([x,y])=>[em.x+x,em.y+y]).find(([x,y])=>!m.solid[y*m.w+x]&&!m.warps.has(y*m.w+x))||[em.x,em.y];await W().enter(em.map,p[0],p[1],OP[em.d]||"up",{now:1});c.ui.busy=false;await c.reveal();}
    /* mostra as falas na caixa de diálogo de verdade e volta */
    function ensaia(){if(c.ui.view!=="world"||!W()?.pos){toast("Entre no mapa da Aventura para ver a conversa.");return;}const m=R.limpa(d),F=[[m.npc.nome,m.fala||"…"],...R.etapas(m).filter(o=>o.fala).map(o=>[comGente(o)?o.npc?.nome:"",o.fala]),[m.npc.nome,m.fim||"Muito obrigado! Isto é para você."]],g=ui;box.remove();box=null;const go=()=>{const f=F.shift();if(!f){ui=g;abre();return;}W().say(f[0]||"",R.paginas(f[1]),()=>setTimeout(go,60));};go();}
    async function clica(e){
      const b=e.target.closest("[data-ms]");if(!b||b.disabled)return;const a=b.dataset.ms,v=b.dataset.v,k=b.dataset.c,m=todas().find(q=>q.id===v);
      if(a==="x"){if(ui.tela!=="lista"){volta();return;}return fecha();}if(a==="sair")return volta();if(a==="bal"){fecha();c.bal().abre();return;}
      if(a==="nova"){ui={tela:"modelos",sobe:1,f:ui.f};return pinta();}if(a==="filtra"){ui.f=v;return pinta();}
      if(a==="modelo")return edita(nova(JSON.parse(JSON.stringify(MO.MOD.find(q=>q[0]===v)?.[3]||[{k:"falar"}]))),false);if(a==="surpresa"){sfx("level");return surpresa();}
      if(a==="retoma"){const r=leR();if(r)edita(r.d,r.velha&&todas().some(q=>q.id===r.d.id));return;}if(a==="joga"){d=null;guarda();return pinta();}if(a==="vai"&&m?.em)return vai(m.em);
      if(a==="edita"&&m)return edita(m,true);
      if(a==="liga")return muda(L=>{const q=L.find(z=>z.id===v);if(!q)return false;q.on=q.on?0:1;});
      if(a==="copia"&&m)return edita({...m,id:Date.now().toString(36),t:(m.t+" 2").slice(0,40),feito:{},at:Date.now()},false);
      if(a==="apaga"&&m){if(confirm(`Apagar a missão "${m.t}"?`))muda(L=>{const i=L.findIndex(z=>z.id===v);if(i<0)return false;L.splice(i,1);});return;}
      if(a==="larga"&&m){if(confirm(`Desistir de "${m.t}"? Você pode aceitar de novo depois.`)){delete meu()[v];c.save();sig="";pinta();}return;}
      if(!d)return;sfx("select");
      if(a==="passo"){ui.p=+v;ui.mais=0;ui.sobe=1;return pinta();}
      if(a==="gente"){poe(k+".id",v);const n=pega(k+".nome");if(!n&&nomeDe(v))poe(k+".nome",nomeDe(v));return pinta();}
      const nE=q=>R.etapa({k:q,n:q==="batalhar"?2:3,dif:q==="teste"?"normal":1}),E=R.etapas(d),i=+v;
      if(a==="obj"){const o=pega(k),q=nE(v);if(o.em&&(comGente(q)||aqui(q)))q.em=o.em;if(comGente(q)&&o.npc)q.npc=o.npc;poe(k,q);return pinta();}
      if(a==="abreE"){ui.e=ui.e===i?-1:i;ui.mais=0;return pinta();}if(a==="maisE"){ui.mais=1;ui.e=-1;return pinta();}if(a==="novaE"){poeE([...E,nE(v)]);ui.e=E.length;ui.mais=0;return pinta();}
      if(a==="tiraE"){poeE(E.filter((_,j)=>j!==i));ui.e=-1;return pinta();}if(a==="sobe"||a==="desce"){const j=a==="sobe"?i-1:i+1;[E[i],E[j]]=[E[j],E[i]];poeE(E);if(ui.e===i)ui.e=j;else if(ui.e===j)ui.e=i;return pinta();}
      if(a==="per"){pega(k).per=v;return pinta();}if(a==="difp"){pega(k).dif=v;return pinta();}if(a==="outro"){const o=pega(k);if(+v){o.outro=1;o.npc=o.npc||{id:"",nome:""};}else{delete o.outro;delete o.npc;delete o.em;delete o.fala;}return pinta();}
      if(a==="reusa"){const q=ui.re[i],b0=k;poe(b0+"npc",{...q.npc});poe(b0+"em",{...q.em});return pinta();}
      if(a==="mapa")return noMapaE(k);if(a==="sorteia"){const p=sorteia();if(p)poe(k,p);return pinta();}
      if(a==="escreve"){const lim=R.limpa(d);MO.escreve(lim,v,q_());ui.tom=v;d={...d,t:lim.t,fala:lim.fala,meio:lim.meio,fim:lim.fim,obj:{...d.obj,fala:lim.obj.fala},mais:d.mais.map((o,j)=>({...o,fala:lim.mais[j].fala}))};return pinta();}
      if(a==="ensaia")return ensaia();if(a==="sugere"){Object.assign(d,MO.sugere(R.limpa(d)));return pinta();}if(a==="pm"){d.pm=i;return pinta();}if(a==="atalho"){d.pi.push({s:v,n:1});return pinta();}if(a==="prazo"){d.ate=i?Date.now()+i*DIA:0;return pinta();}
      if(a==="tipo"){pega(k).tipo=v;return pinta();}if(a==="dif"){pega(k).dif=+v;return pinta();}if(a==="rep"){d.rep=+v;return pinta();}
      if(a==="mais"){poe(k,Math.max(+b.dataset.a,Math.min(+b.dataset.b,Number(pega(k)||1)+ +v)));return pinta();}
      if(a==="item"){poe(k,v);return pinta();}if(a==="semitem"){if(k.startsWith("pi."))d.pi.splice(+k.split(".")[1],1);else poe(k,"");return pinta();}
      if(a==="maisitem"){d.pi.push({s:"",n:1});pinta();[...box.querySelectorAll("[data-b]")].pop()?.focus();return;}
      if(a==="para"){d.para=v?d.para.includes(v)?d.para.filter(q=>q!==v):[...d.para,v]:[];return pinta();}
      if(a==="marca")return marca(k);
      if(a==="publica"){const q=R.limpa({...d,on:1});if(R.falta(q).length)return;const nv=!ui.velha;if(await muda(L=>{const i=L.findIndex(z=>z.id===q.id);if(i>=0)L[i]={...q,feito:L[i].feito||{}};else if(L.length>=R.MAX)return false;else L.unshift(q);},nv?q.t:"")){d=null;guarda();ui={tela:"lista"};pinta();sfx("level");toast(nv?"Missão no quadro. Ela já está no mapa dos jogadores.":"Missão atualizada.");}}
    }
    /* ---------- marcar o lugar andando ---------- */
    const DD={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OP={up:"down",down:"up",left:"right",right:"left"};
    const ponto=()=>{const p=W()?.pos;if(!p||!mar)return null;const q=mar.c!=="em"&&aqui(pega(mar.c.slice(0,-3))||{}),[x,y]=q?[0,0]:DD[p.face];return {map:p.map,x:p.x+x,y:p.y+y,d:OP[p.face]};};
    function marca(k){
      if(c.ui.view!=="world"||!W()?.pos){toast("Entre no mapa da Aventura para marcar o lugar.");return;}
      box.remove();box=null;mar={c:k};const b=document.createElement("div");b.className="ms8-marca";b.innerHTML=`<p>Ande até o lugar${k!=="em"&&aqui(pega(k.slice(0,-3)))?" e fique em cima dele":" e olhe para o quadrado certo"}.</p><button type="button" class="ok" data-y>Marcar aqui</button><button type="button" data-n>Cancelar</button>`;
      for(const t of ["pointerdown","keydown"])b.addEventListener(t,e=>e.stopPropagation());
      b.addEventListener("click",e=>{e.stopPropagation();const y=e.target.closest("[data-y]");if(!y&&!e.target.closest("[data-n]"))return;
        if(y){const p=ponto(),m=W().cur,i=p.y*m.w+p.x;if(p.x<0||p.y<0||p.x>=m.w||p.y>=m.h||m.solid[i]||m.warps.has(i)||W().people().some(n=>n.x===p.x&&n.y===p.y&&!(n.miss===d.id||n.alvo===d.id))){toast("Esse quadrado está ocupado. Escolha outro.");W().focus();return;}
          poe(k,p);}
        b.remove();mar=null;abre();});
      (document.fullscreenElement||document.body).append(b);W().focus();
    }
    function peer(){le();}
    return {abre,fecha,people,talk,tick,ents,ev,peer,le,novas,name:n=>n.miss||n.alvo?n.nm:"",hint,use,noMapa,get on(){return !!box;},_:{get d(){return d;},le,est,meu,sinc,todas}};
  };
})();
