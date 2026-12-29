/* ============================================================
   Música da ficha: um tema para cada lugar e cada luta.
   • Arquivos em assets/musicas (feitos por código, melodias próprias da mesa).
     Cada mp3 tem 0,25 s de sobra antes e depois do trecho que repete, então
     a volta não tem emenda, seja qual for o atraso do navegador.
   • escolhe(c) diz o que tocar agora; o relógio olha a luta e o mapa a cada 300 ms.
   • O botão de nota abre o painel: volume, sons e a lista para ouvir.
   Música nova: arquivo em assets/musicas e uma linha em T.
   ============================================================ */
(function(root){
  "use strict";
  // id: [segundos do trecho, versão do arquivo, nome, grupo]
  const T={
    adson:[50.82354,"15468d","Adson","Jogadores"],faye:[39.56043,"7c5c88","Faye","Jogadores"],juniper:[45.47367,"5fbfcd","Juniper","Jogadores"],
    kiichi:[51.2,"8a15fc","Kiichi","Jogadores"],owen:[46.66667,"bff655","Owen","Jogadores"],virgil:[44.21052,"338ccc","Virgil","Jogadores"],
    selvagem:[39.06977,"6fe686","Selvagem","Batalha"],correnteza:[42.66667,"410058","Correnteza","Batalha"],lider:[43.07692,"bb0d3c","Líder","Batalha"],raid:[43.63637,"302ce9","Raid","Batalha"],
    desafio:[46.82927,"a36ee0","Desafio","Treinadores"],malandro:[49.23077,"3040a3","Malandro","Treinadores"],rival:[43.63637,"fe223a","Rival","Treinadores"],
    rota:[45.71429,"602799","Rota","Lugares"],chale:[45.71429,"b78a4a","Chalé","Lugares"],abismo:[58.18181,"bc911c","Abismo","Lugares"]
  };
  const GRUPOS=["Jogadores","Batalha","Treinadores","Lugares"],JOG=Object.keys(T).filter(k=>T[k][3]==="Jogadores");
  const soma=s=>{let h=7;for(const c of String(s||""))h=(h*31+c.charCodeAt(0))>>>0;return h;},um=(L,s)=>L[soma(s)%L.length];
  const TR=["desafio","malandro","rival"];
  /* c.luta: {id,fim,raid,trainer,chefe,regiao,andar,solo,eu,rival,nomeRival}; c.mapa: {id,kind,region,fundo}; c.outra: outra tela já tem música */
  function escolhe(c){
    const l=c?.luta,m=c?.mapa;
    if(l){
      if(l.fim)return "";
      if(l.raid)return "raid";
      if(l.andar&&!l.selvagem){                       // Desafio Sem Fim e Abismo: chefe a cada 5 andares, tema novo depois dele
        if(l.andar%5===0)return "lider";
        const L=l.regiao?["correnteza","rival","selvagem"]:["selvagem","desafio","correnteza","malandro","rival"];return L[Math.floor(l.andar/5)%L.length];
      }
      if(l.trainer)return /^l[íi]der\b/i.test(l.trainer)||/ginasio/.test(m?.id||"")?"lider":um(TR,l.trainer);
      if(l.selvagem)return l.chefe?"lider":um(["selvagem","correnteza"],l.id);
      return JOG.includes(l.eu)?l.eu:JOG.includes(l.rival)?l.rival:um(TR,l.nomeRival);   // jogador contra jogador
    }
    if(c?.outra||!m)return "";
    if(m.kind==="cave"||m.fundo&&!/ginasio/.test(m.id||""))return "abismo";
    if(m.region==="chale"||/-(centro|loja|refugio|estalagem|casa-?\w*)$/.test(m.id||""))return "chale";
    return "rota";
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={T,GRUPOS,escolhe};return;}

  const mem=(k,d)=>{try{return localStorage.getItem(k)??d;}catch(e){return d;}},grava=(k,v)=>{try{localStorage.setItem(k,String(v));}catch(e){}};
  let ligada=mem("hh_musica",mem("hh_classic_sound","on")==="off"?"off":"on")!=="off",vol=Math.max(0,Math.min(100,Number(mem("hh_musica_vol",60))||0));
  let ac=null,geral=null,agora="",no=null,ganho=null,inicio=0,quer="",vezes=0,pedido=0,previa="",doCartao=false,box=null,falhou=new Map();
  const pos={},guarda=new Map(),nivel=()=>(vol/100)**2;

  /* ---------- tocar ---------- */
  function acorda(){
    if(!ligada)return;
    try{if(!ac){ac=new (root.AudioContext||root.webkitAudioContext)();geral=ac.createGain();geral.gain.value=nivel();geral.connect(ac.destination);}if(ac.state!=="running"&&!document.hidden)ac.resume();}catch(e){}
  }
  async function carrega(k){
    if(guarda.has(k)){const b=guarda.get(k);guarda.delete(k);guarda.set(k,b);return b;}
    const r=await fetch(`assets/musicas/${k}.mp3?v=${T[k][1]}`);if(!r.ok)throw Error("música "+r.status);
    const b=await ac.decodeAudioData(await r.arrayBuffer());guarda.set(k,b);
    while(guarda.size>3)guarda.delete(guarda.keys().next().value);   // cada tema aberto ocupa uns 17 MB
    return b;
  }
  function para(s=.6){
    if(!no)return;const n=no,g=ganho,t=ac.currentTime;if(T[agora])pos[agora]=(t-inicio)%T[agora][0];
    try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+s);n.stop(t+s+.05);}catch(e){}
    no=ganho=null;
  }
  async function toca(k){
    const v=++pedido;if(k===agora&&no)return;para(k?.35:.9);agora=k;pinta();if(!k||!ac)return;
    try{
      const b=await carrega(k);if(v!==pedido||agora!==k)return;
      const D=T[k][0],de=T[k][3]==="Lugares"&&!previa?(pos[k]||0):0,t=ac.currentTime+.02;   // o mapa continua de onde parou; a luta começa do começo
      no=ac.createBufferSource();ganho=ac.createGain();no.buffer=b;no.loop=true;no.loopStart=.15;no.loopEnd=.15+D;no.connect(ganho).connect(geral);
      ganho.gain.setValueAtTime(0,t);ganho.gain.linearRampToValueAtTime(1,t+(de?.8:.04));no.start(t,.27+(de<D-.3?de:0));inicio=t-de;falhou.delete(k);
    }catch(e){if(v===pedido){agora="";falhou.set(k,Date.now());console.warn("música:",e.message||e);pinta();}}
  }

  /* ---------- o que está acontecendo ---------- */
  const quem=()=>{try{const n=ensureTrainerData().name||"";return root.hhTreinador?.who(root.hhExplore?.look?.(),n)||root.hhTreinador?.who("",n)||"";}catch(e){return "";}};
  const visivel=el=>!!el&&el.isConnected&&el.getClientRects().length>0;
  const palco=document.getElementsByClassName("cc8");
  function cena(){
    const A=root.hhArena,W=root.hhWorld,ar=document.getElementById("hhArena"),c={};
    if(A?.luta&&ar&&!ar.hidden)c.luta=A.luta;
    else if(W?.cur&&visivel(W.el)){const m=W.cur;c.mapa={id:m.id,kind:m.kind,region:m.region,fundo:!!m.fundo};}
    if(c.luta&&W?.cur)c.mapa={id:W.cur.id};
    c.outra=[...palco].some(q=>q.classList.contains("show"))||!!root.hhQuarto?._?.tocando;
    return c;
  }
  function relogio(){
    if(!ligada||root.hhSim||document.hidden)return;
    if(doCartao&&!visivel(document.querySelector('[data-musica="cartao"]'))){doCartao=false;previa="";}
    let k=previa||"";if(!k)try{k=escolhe(cena());}catch(e){k="";}
    if(k!==quer){quer=k;vezes=0;}
    if(falhou.has(k)&&Date.now()-falhou.get(k)<15e3)return;
    // entre um andar e outro ou ao trocar de mapa a tela some por um instante: espera antes de calar
    if(++vezes>=(k?2:4)&&k!==agora&&ac?.state==="running")toca(k);
  }
  setInterval(relogio,300);
  for(const e of ["pointerdown","keydown","touchend"])root.addEventListener(e,acorda,{capture:true,passive:true});
  document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(ligada)ac.resume();});

  /* ---------- ajustes ---------- */
  function liga(v){ligada=!!v;grava("hh_musica",ligada?"on":"off");if(ligada){acorda();falhou.clear();}else{previa="";doCartao=false;if(ac)toca("");}pinta();icone();}
  function volume(v){vol=Math.max(0,Math.min(100,Math.round(v)));grava("hh_musica_vol",vol);if(geral)geral.gain.setTargetAtTime(nivel(),ac.currentTime,.03);}
  function ouve(k,cartao=false){
    const mesma=previa===k;previa=mesma?"":k;doCartao=!mesma&&cartao;if(!mesma&&!ligada)liga(true);acorda();quer=previa;vezes=9;
    if(ac?.state==="running")toca(previa||escolhe(cena()));pinta();
  }
  const S=()=>root.hhClassicSfx,ic=(n,s=18)=>root.hhIcons?.svg(n,s)||"";
  const icone=()=>S()?.pinta?.();

  /* ---------- painel ---------- */
  const chave=(k,n,on)=>`<button type="button" class="mu8-ch" role="switch" aria-checked="${on}" data-mu="${k}"><span>${n}</span><i></i></button>`;
  function pinta(){
    document.querySelectorAll('[data-musica="cartao"]').forEach(b=>b.classList.toggle("on",doCartao));
    if(!box?.open)return;
    const q=k=>box.querySelector(k),t=T[agora];
    q('[data-mu="musica"]').setAttribute("aria-checked",ligada);q('[data-mu="sons"]').setAttribute("aria-checked",S()?.on!==false);
    q(".mu8-ag").textContent=!ligada?"Música desligada":t?`Tocando: ${t[2]}`:"Nada tocando";
    box.classList.toggle("off",!ligada);
    box.querySelectorAll("[data-mu=ouve]").forEach(b=>{const on=previa===b.dataset.k;b.setAttribute("aria-pressed",on);b.classList.toggle("toca",!on&&agora===b.dataset.k);});
  }
  function painel(){
    if(box?.open)return box.close();
    if(!box){
      box=document.createElement("dialog");box.className="mu8";box.setAttribute("aria-label","Som");
      box.innerHTML=`<header><b>${ic("note",22)}Som</b><button type="button" data-mu="x" aria-label="Fechar">✕</button></header>
        <div class="mu8-aj">${chave("musica","Música",ligada)}${chave("sons","Sons dos botões",true)}<label><span>Volume da música</span><input type="range" min="0" max="100" step="5" value="${vol}"></label><p class="mu8-ag" aria-live="polite"></p></div>
        <div class="mu8-ls">${GRUPOS.map(g=>`<section><h4>${g}</h4><div>${Object.keys(T).filter(k=>T[k][3]===g).map(k=>`<button type="button" data-mu="ouve" data-k="${k}" aria-pressed="false"><i></i><span>${T[k][2]}</span></button>`).join("")}</div></section>`).join("")}</div>`;
      document.body.append(box);
      box.addEventListener("click",e=>{
        if(e.target===box)return box.close();const b=e.target.closest("[data-mu]");if(!b)return;const k=b.dataset.mu;
        if(k==="x")box.close();else if(k==="musica")liga(!ligada);else if(k==="sons"){S()?.liga?.(S().on===false);pinta();}else if(k==="ouve")ouve(b.dataset.k);
      });
      box.querySelector("input").addEventListener("input",e=>volume(e.target.value));
      box.addEventListener("keydown",e=>e.stopPropagation());
      box.addEventListener("close",()=>{if(previa&&!doCartao){previa="";quer="\0";}try{root.hhWorld?.focus?.();}catch(e){}});
    }
    box.showModal();acorda();pinta();
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest?.("[data-musica]");if(!b)return;e.preventDefault();e.stopPropagation();
    if(b.dataset.musica==="cartao"){const k=quem();if(T[k])ouve(k,true);}else painel();
  },true);
  /* tema do jogador nas ações do Trainer Card */
  setInterval(()=>{
    const d=document.querySelector("#pageTrainer .tp7-tools");if(!d)return;const k=quem();let b=d.querySelector('[data-musica="cartao"]');
    if(!T[k]){b?.remove();return;}
    if(!b){b=document.createElement("button");b.type="button";b.dataset.musica="cartao";b.innerHTML=`<span class="tp7-ti">${ic("note",18)}</span><span><b>Tema</b><small></small></span>`;d.append(b);}
    const n=`Música de ${T[k][2]}`,s=b.querySelector("small");if(s.textContent!==n)s.textContent=n;
  },1500);
  icone();
  root.hhMusica={T,escolhe,painel,liga,volume,ouve,get ligada(){return ligada;},get agora(){return agora;},_:{cena,get ac(){return ac;},get geral(){return geral;},get no(){return no;}}};
})(typeof window!=="undefined"?window:globalThis);
