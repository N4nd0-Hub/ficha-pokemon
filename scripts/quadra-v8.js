/* ============================================================
   V8 — Quadra de batalha do Chalé: terra batida, no meio do sítio.
   Cada treinador fica num lado. O desafio e a batalha são os mesmos da
   Aventura (coliseu-v8.js e arena-online-v7.js); aqui fica o que é da quadra:
   quem está em cada lado, quem assiste e o placar da mesa (state.duelos).
   Mapa: world-maps-sitio.js (m.quadra). Quem chama é sitio-v8.js.
   ============================================================ */
(function(){
  "use strict";
  const T=24,S_="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",dexOk=v=>Number(v)>0&&Number(v)<1300?Number(v):0;
  window.hhQuadra=function(c){
    const W=()=>window.hhWorld,{esc,toast,sfx}=c,ui={col:null,fighting:false,raid:null,busy:false};
    let live=null,box=null,veu=null,avisou={},arte=new Map();
    const Q=()=>W().cur?.quadra,peers=()=>W().peers||[],nome=o=>String(o.name||"").replace(/^♛ /,"");
    /* 0 = lado de cima, 1 = lado de baixo, -1 = fora */
    const lado=(p,map)=>{const q=Q();if(!q||!p||map&&map!==W().cur.id)return -1;return q.lados.findIndex(([x,y])=>Math.abs(p.x-x)<2&&Math.abs(p.y-y)<1);};
    const meu=()=>lado(W().pos),outro=()=>{const l=meu();return l<0?null:peers().find(o=>o.map===W().cur.id&&lado(o)===1-l)||null;};
    const dex=()=>{try{const p=(state.pokemon||[]).filter(q=>(q.storageGroup||"team")==="team")[0];return p?dexOk(officialPokedexId(p))||dexOk(p.apiData?.pokemonId):0;}catch(e){return 0;}};
    const tell=(op,d)=>W().tell("duel",{op,...d});

    /* ---------- janela do cartão e troca de tela ---------- */
    function render(){
      const h=COL?.modal()||"";if(!h){if(box){box.remove();box=null;W().focus();}return;}
      if(!box){box=document.createElement("div");box.className="qd8";box.addEventListener("click",e=>{const b=e.target.closest("[data-ex]");if(b&&!b.disabled){e.stopPropagation();COL.click(b.dataset.ex,b.dataset.v);}});box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")COL.click("col-no");});for(const t of ["keyup","pointerdown"])box.addEventListener(t,e=>e.stopPropagation());c.host().append(box);}
      box.innerHTML=h;W().stop();box.querySelector(".ex7-acts button:last-child:not([disabled])")?.focus({preventScroll:true});
    }
    const fecha=()=>new Promise(ok=>{veu?.remove();veu=document.createElement("div");veu.className="qd8-veu";veu.innerHTML="<i></i><i></i>";document.body.append(veu);setTimeout(ok,matchMedia("(prefers-reduced-motion:reduce)").matches?60:620);});
    const abre=()=>{const v=veu;veu=null;if(!v)return;v.classList.add("out");setTimeout(()=>v.remove(),650);};
    /* torneio (torneio-v8.js) */
    const TN=window.hhTorneio?.({esc,toast,sfx,save:c.save,trainer:c.trainer,name:c.name,nome,peers,gm:c.gm,state:c.state,mutate:c.mutate,load:c.load,blocked:()=>c.blocked()||!!ui.col||ui.fighting,desafia:(o,f)=>COL?.desafia(o,f),lutaBot,rolando:(a,b)=>{const L=vivo();return !!L&&[L.a,L.b].sort().join("|")===[a,b].sort().join("|");}})||null;
    const duel={scene:"quadra",dex,vale:(n,f)=>!!TN?.vale(c.name(),n,f),
      sai(){ui.fighting=true;c.host().parentElement.classList.add("lutando");},
      volta(){ui.fighting=false;c.host().parentElement.classList.remove("lutando");render();W().focus();},
      /* cada um vai para o seu lado antes de começar */
      async antes(v,role){const m=W().cur,q=m?.quadra;if(m?.id!=="sitio"||!q){try{await W().enter("sitio",58,role==="p1"?41:49,role==="p1"?"down":"up",{now:1,force:1,quiet:1});}catch(e){}return;}
        const L=q.lados,i=role==="p1"?0:1,l=meu();if(l<0||outro()?.id!==v.id)try{await W().enter("sitio",L[i][0],L[i][1],i?"up":"down",{now:1,force:1,quiet:1});}catch(e){}},
      comeca(v,role){if(role==="p1"){live={did:v.did,f:v.f,a:c.name(),b:v.name,pa:dex(),pb:dexOk(v.dx),eu:1,at:Date.now(),t:0};tell("live",{did:v.did,f:v.f,b:v.name,pa:live.pa,pb:live.pb});clearInterval(duel.iv);duel.iv=setInterval(()=>{if(live?.eu)tell("live",{did:live.did,f:live.f,b:live.b,pa:live.pa,pb:live.pb});},9000);}},
      acaba(v,role,r){if(role!=="p1")return;clearInterval(duel.iv);if(live){tell("fim",{did:live.did});live=null;}if(r.ended)Promise.resolve(c.load?.()).then(()=>c.mutate(s=>{const a=c.name(),L=Array.isArray(s.duelos)?s.duelos:[];s.duelos=[{v:(r.won?a:v.name).slice(0,18),p:(r.won?v.name:a).slice(0,18),f:v.f,at:Date.now()},...L].slice(0,12);duel.val=TN?.resultado(s,s.duelos[0].v,s.duelos[0].p,v.f);})).then(()=>{if(duel.val){duel.val=false;toast("Resultado marcado na chave do torneio.");}try{W().tell("home",{});W().tell("tn",{x:""});}catch(e){}TN?.acerta();TN?.pinta();}).catch(()=>toast("Não deu para salvar o resultado. O dono do torneio pode marcar na chave."));},
      aviso(p,o){
        const did=/^c[a-z0-9]{3,10}$/.test(p.did||"")?p.did:"";if(!did)return;
        if(p.op==="fim"){if(live?.did===did)live=null;W().redraw?.();return;}
        const novo=live?.did!==did;if(live?.eu)return;live={did,f:FM[+p.f]?+p.f:6,a:nome(o).slice(0,18),b:String(p.b||"").slice(0,18),pa:dexOk(p.pa),pb:dexOk(p.pb),at:Date.now(),t:novo?0:live.t};
        if(novo&&live.b!==c.name()&&!ui.fighting&&!c.blocked())W().call(`<b>${esc(live.a)}</b> e <b>${esc(live.b)}</b> estão batalhando na quadra`,"Assistir",assistir,12000);}
    };
    /* jogo do torneio contra um bot (torneio-bots-v8.js): a mesa assiste como em qualquer batalha da quadra */
    async function lutaBot(bot,f,fim){
      const A=window.hhArena,S=window.hhArenaSurvival,B=window.hhTorneioBots,b=B?.BOTS[bot];if(!b||!A?.wild||!S?.makeSpecies||ui.fighting||ui.busy||A.busy)return false;
      const dp=f>20,n=dp?f-20:f,media=A.media(n);if(!media){toast("Coloque Pokémon na Equipe primeiro.");return false;}
      if(vivo()){toast("Espere a batalha da quadra acabar.");return false;}
      const D=B.DIF[b.d],lv=B.nivel(bot,media);ui.busy=true;W().stop();toast(`${bot} está escolhendo o time…`);
      const um=async q=>{for(let i=0;i<2;i++)try{return await S.makeSpecies(q.sp,lv,D.bonus,q.mv,{build:q.es,ability:q.ab,abilityText:A.abil(q.ab),item:q.it?A.item(q.it):null});}catch(e){}return null;};
      let foes=[];try{foes=(await Promise.all(B.time(bot,f).map(um)));if(foes.every(Boolean)&&window.hhFakemonSolto)foes=await window.hhFakemonSolto.noTime(foes,{d:b.d,level:lv,bonus:D.bonus,fixos:dp?2:0});}catch(e){}
      if(!foes.length||foes.some(q=>!q)){ui.busy=false;toast("O time do bot não chegou. Confira a internet e tente de novo.");return false;}
      const did="c"+Math.random().toString(36).slice(2,9).padEnd(4,"0");await fecha();ui.busy=false;duel.sai();
      const ok=await A.wild({foe:foes[0],foes,trainer:bot,scene:"quadra",teamHp:{},art:[W().npcArt?.(b.px)].filter(Boolean),max:n,dbl:dp,ia:D.ia,semPpg:1,vivo:did,weather:"",
        onEnd:r=>{clearInterval(duel.iv);if(live){tell("fim",{did:live.did});live=null;}duel.volta();fim(!!r.won);}});
      if(!ok){duel.volta();abre();return false;}
      live={did,f,a:c.name(),b:bot,pa:dex(),pb:Number(foes[0].dex)||0,eu:1,at:Date.now(),t:0};const diz=()=>{if(live?.eu)tell("live",{did:live.did,f:live.f,b:live.b,pa:live.pa,pb:live.pb});};diz();clearInterval(duel.iv);duel.iv=setInterval(diz,9000);
      abre();return true;
    }
    const vivo=()=>{if(live&&!live.eu&&Date.now()-live.at>25000)live=null;return live;};
    async function assistir(){const L=vivo();if(!L||ui.fighting||ui.col){if(!L)toast("A batalha já acabou.");return;}W().stop();ui.busy=true;await fecha();ui.busy=false;duel.sai();
      const ok=await window.hhArena?.duel({id:L.did,role:"spec",format:L.f>20?L.f-20:L.f,dbl:L.f>20,scene:"quadra",names:{p1:L.a,p2:L.b},onEnd:()=>duel.volta()});if(!ok)duel.volta();abre();}
    const COL=window.hhColiseu?.({ui,esc,sfx,toast,render,save:c.save,renderAll(){},myName:c.name,root:c.host(),cover:fecha,reveal:async()=>abre(),blocked:()=>c.blocked()||!!ui.col,wst:()=>({}),duel})||null;

    /* ---------- a placa e os lados ---------- */
    const FM={1:"1 contra 1",3:"3 contra 3",6:"time todo",22:"dupla com 2",24:"dupla com 4",26:"dupla, time todo"};
    function desafiar(){const L=peers().slice(0,8);if(!L.length){W().say("Quadra",["Ninguém mais está no Chalé agora. Chame alguém da mesa!"]);return;}if(L.length===1){COL?.friend(L[0]);return;}W().say("Quadra",["Quem você quer desafiar?"],id=>{const o=peers().find(q=>q.id===id);if(o)COL?.friend(o);},[...L.map(o=>[o.id,nome(o)]),["","Ninguém"]]);}
    function placar(){const L=(c.state()?.duelos||[]).slice(0,5);if(!L.length){W().say("Placar da quadra",["Nenhuma batalha ainda. Quem estreia?"]);return;}
      const n={};for(const q of c.state().duelos)n[q.v]=(n[q.v]||0)+1;const top=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];
      W().say("Placar da quadra",[L.slice(0,3).map(q=>`${q.v} venceu ${q.p} (${FM[q.f]||FM[6]}).`).join(" "),`Mais vitórias nas últimas ${c.state().duelos.length}: ${top[0]}, com ${top[1]}.`]);}
    function usar(){
      if(ui.fighting||ui.col)return true;const o=outro();if(o&&!vivo()){COL?.friend(o);return true;}
      const O=[...(vivo()?[["ver","Assistir"]]:[["luta","Desafiar"]]),["tn","Torneio"],["placar","Placar"],["n","Nada"]];W().say("Quadra",[vivo()?`${live.a} e ${live.b} estão batalhando agora.`:meu()>=0?"Falta alguém do outro lado.":"Terra batida, linhas brancas e dois lados. Quem vem?"],v=>{if(v==="luta")desafiar();else if(v==="ver")assistir();else if(v==="placar")placar();else if(v==="tn")TN?.abre();},O);return true;}
    /* os dois lados ocupados: oferece a batalha sozinha */
    function olha(){const o=outro();if(!o||ui.fighting||ui.col||vivo()||c.blocked()||W().talking)return;if(Date.now()-(avisou[o.id]||0)<45000)return;avisou[o.id]=Date.now();sfx("select");W().call(`<b>${esc(nome(o))}</b> está do outro lado da quadra`,"Desafiar",()=>COL?.friend(o),15000);}

    /* ---------- quem assiste do sítio vê os dois Pokémon se enfrentando ---------- */
    function foto(id){let a=arte.get(id);if(!a){a={c:null};arte.set(id,a);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{a.c=W().crop(i,40);};i.src=`${S_}${id}.png`;}return a.c;}
    function ents(E,q,m){TN?.ents(E,q,m);const L=m.quadra&&vivo();if(!L)return;const [cx,cy]=m.quadra.meio,t=q.t,x=cx*T+12,y=cy*T+20,vez=Math.floor(t/1.3)%2,k=(t%1.3)/1.3,g=q.g;if(cx<q.x0-8||cx>q.x1+8||cy<q.y0-8||cy>q.y1+8)return;
      [[L.pa,-1],[L.pb,1]].forEach(([id,s],i)=>{const c_=id&&foto(id);if(!c_)return;const at=vez===i&&k<.35?Math.sin(k/.35*Math.PI):0,ap=vez!==i&&k>.14&&k<.5?Math.sin(t*50)*2:0,Y=y+8,X=x+s*48-s*at*36+ap;E.push({z:Y,fn(){g.globalAlpha=.28;q.px(X-13,Y-2,27,5,"#181420");g.globalAlpha=1;const h=q.L?0:Math.abs(Math.sin(t*5+i))*3+at*8;g.save();g.translate(Math.round(X-q.cam.x),Math.round(Y+2-h-c_.height-q.cam.y));if(s<0)g.scale(-1,1);g.drawImage(c_,-Math.round(c_.width/2),0);g.restore();}});});
      if(!q.L&&k>.14&&k<.4)E.push({z:y+200,fn(){const Y=y-12,X=x+(vez?-48:48),r=(k-.14)*70;for(let i=0;i<8;i++){const a=i*Math.PI/4;q.px(X+Math.cos(a)*r-2,Y+Math.sin(a)*r-2,4,4,i%2?"#ffd84c":"#ffffff");}}});
}
    const hint=()=>ui.fighting?"":outro()&&!vivo()?`Desafiar ${nome(outro())}`:vivo()?"Assistir":"Quadra";
    return {usar,ents,hint,passo:olha,peers:olha,friend:o=>COL?.friend(o),peer:(p,o)=>COL?.peer(p,o),sair(){if(ui.col)COL.click("col-no");clearInterval(duel.iv);if(live?.eu)live=null;},torneio:()=>TN?.abre(),avisoTn:(p,o)=>TN?.aviso(p,o),acerta:()=>TN?.acerta(),get ocupado(){return !!TN?.on||!!ui.col||ui.fighting||ui.busy;},_:{ui,lado,outro,get live(){return live;},assistir}};
  };
})();
