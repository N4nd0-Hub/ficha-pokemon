/* ============================================================
   V8 — Evolução dentro da Aventura. De tempos em tempos olha a Equipe: se um gatilho fechou
   (nível, amizade, horário, clima, lugar, golpe, companheiro…), a evolução começa ali mesmo.
   Parar com B vale até o próximo nível. Evolução por item pede o botão no painel Equipe.
   explore-v7.js chama hhEvoAventura(ctx); contas em evolucao-regras-v8.js, cena em evolucao-cena-v8.js.
   ============================================================ */
(function(){
  "use strict";
  const R=window.hhEvoRegras;if(!R)return;
  window.hhEvoAventura=c=>{
    const W=()=>window.hhWorld,EV=()=>window.hhEvolution,{ui,esc}=c;let seg=0,ate=0,tocando=false,falhou=0;
    const tem=s=>{try{return bagQuantity(s)>0||(window.hhItemsUI?.ownedQty?.(s)||0)>0;}catch(e){return false;}};
    const mundo=()=>{const m=W()?.cur||{},C=c.cond();return {tk:C.tk,h:new Date().getHours(),wk:C.wk,lugares:[c.region()?.name,m.name,m.id,c.area()?.name].filter(Boolean),time:c.team(),tem};};
    const ops=p=>p?.gimmicks?.mega?.active?[]:EV()?.optionsOf(p)||[],nao=(p,o)=>Number(p.evoNao?.[R.nk(o.name)]||0)>=Number(p.level||1);
    /* as que acontecem agora, sem ninguém pedir */
    const agora=(p,w)=>R.escolhe(ops(p).filter(o=>!nao(p,o)),p,w);
    const livre=()=>!tocando&&!ui.busy&&!ui.fighting&&!c.blocked()&&!W()?.talking&&!W()?.moving&&!window.hhEvoCena?.aberta&&!document.hidden;
    function tick(dt){
      if((seg+=dt)<1.2)return;seg=0;if(Date.now()<ate||!livre())return;const w=mundo();
      for(const p of c.team()){const L=agora(p,w);if(L.length){comeca(p,L);return;}}
    }
    function comeca(p,L){
      W().stop();if(L.length===1)return vai(p,L[0],true);
      c.sfx("encounter");W().say("",[`${p.name} está pronto para evoluir, e há mais de um caminho.`],v=>{const o=L[Number(v)];if(o)setTimeout(()=>vai(p,o,true),40);else{recusa(p,L);}},[...L.slice(0,4).map((o,i)=>[String(i),o.name]),["nao","Agora não"]]);
    }
    function recusa(p,L){p.evoNao={...(p.evoNao||{})};for(const o of L)p.evoNao[R.nk(o.name)]=Number(p.level||1);c.save();}
    async function vai(p,o,pode){
      if(tocando)return;tocando=true;ui.busy=true;W().stop();let r="falhou";const de=p.name;
      try{r=await EV().encena(p,o,{pode});}catch(e){console.error(e);}
      ui.busy=false;tocando=false;ate=Date.now()+1800;
      if(r==="ok"){falhou=0;c.log(`${de} evoluiu para ${o.name}!`,"good");W().emote?.("✨");c.fato?.({k:"evolui",de,para:o.name});}else if(r==="parou"){recusa(p,[o]);c.toast(`${de} não evoluiu. Vai tentar de novo no próximo nível.`);}else ate=Date.now()+Math.min(6e5,3e4*2**falhou++);
      c.save();c.render();
    }
    /* painel Equipe: item na Mochila, ou uma evolução que você parou antes */
    function botao(p){
      const w=mundo();for(const [i,o] of ops(p).entries()){const r=R.avalia(o,p,w);if(!r)continue;const t=r.pronto&&nao(p,o)?`Evoluir para ${o.name}`:r.usar&&r.usar!=="linking-cord"?`Usar ${o.itemNome||c.itemName(r.usar)}: ${o.name}`:r.usar?`Usar Linking Cord: ${o.name}`:"";if(t)(botao.L=botao.L||[]).push(`<button type="button" class="ex7-evo" data-ex="evoluir" data-v="${esc(p.id)}:${i}">${esc(t)}</button>`);}
      const L=(botao.L||[]).slice(0,8).join("");botao.L=null;return L;
    }
    function click(v){const [id,i]=String(v).split(":"),p=c.team().find(x=>String(x.id)===id),o=p&&ops(p)[Number(i)];if(!o||tocando)return;ui.wteam=false;c.render();vai(p,o,false);}
    /* Pawmo, Bramblin e Rellor: passos com o primeiro da Equipe */
    function passo(){const p=c.team()[0];if(p)p.passosGuia=Math.min(5000,Number(p.passosGuia||0)+1);}
    setTimeout(()=>{for(const p of c.team())ops(p);},2500);
    return {tick,botao,click,passo,_:{agora,mundo,vai,mesmo:()=>{ate=0;seg=9;}}};
  };
})();
