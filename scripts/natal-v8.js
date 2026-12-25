/* ============================================================
   V8 — Presentes da árvore de Natal do Chalé (2026): um pacote com o nome
   de cada treinador. Quem já abriu fica em state.natal26, na mesa, para
   ninguém abrir duas vezes. Quem não abriu até a árvore sair continua
   vendo a árvore na sala até pegar o dele (casa-v8.js).
   ============================================================ */
(function(root){
  "use strict";
  const S="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
  const ITENS=[["ultra-ball",20],["rare-candy",5],["ability-patch",1],["adamant-mint",1],["modest-mint",1]];
  /* m = vai junto; um = escolhe um da lista */
  const INSETO=[["scyther",123,"Scyther"],["heracross",214,"Heracross"],["pinsir",127,"Pinsir"],["larvesta",636,"Larvesta"],["joltik",595,"Joltik"],["wimpod",767,"Wimpod"]],FOFO=[["eevee",133,"Eevee"],["togepi",175,"Togepi"],["minccino",572,"Minccino"],["skitty",300,"Skitty"],["pachirisu",417,"Pachirisu"],["swablu",333,"Swablu"]];
  const P={Adson:{um:INSETO,t:"Seis insetos brilhando no escuro. Escolha qual vai com você."},Juniper:{um:FOFO,t:"Todos queriam ir para a sua casa. Escolha um!"},Faye:{m:[["sylveon",700,"Sylveon"]],t:"As fitas do pacote se mexeram sozinhas."},Owen:{m:[["bastiodon",411,"Bastiodon"]],t:"Foi o pacote mais pesado da árvore."},Kiichi:{m:[["feraligatr",160,"Feraligatr"]],t:"Cuidado com os dentes. Ele já mordeu o laço."},Virgil:{m:[["hitmonlee",106,"Hitmonlee"],["hitmonchan",107,"Hitmonchan"]],t:"Um para os chutes, outro para os socos."}};
  root.hhNatalData={P,ITENS};if(typeof document==="undefined")return;
  const A=()=>root.hhChalet?.api,W=()=>root.hhWorld,esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),sfx=n=>{try{root.hhClassicSfx?.[n]?.();}catch(e){}},toast=t=>root.showToast?.(t);
  const eu=()=>{const k=A()?.myKey?.();return Object.hasOwn(P,k||"")?k:"";},abriu=k=>A()?.state?.natal26?.[k],pendente=()=>{const k=eu();return !!k&&!!A()?.state&&!abriu(k);};
  const nomeItem=s=>{try{return POKEAPI_ITEM_BY_SLUG.get(s)?.name||s;}catch(e){return s;}};
  const nivel=()=>{const L=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").map(p=>Number(p.level||1));return Math.max(5,Math.min(100,Math.round(L.reduce((a,b)=>a+b,0)/Math.max(1,L.length))||5));};
  let box=null,ui=null;
  const fecha=()=>{if(!box||ui?.busy)return;box.remove();box=null;ui=null;try{W().focus();}catch(e){}};
  function abre(k,ver){
    fecha();ui={k,ver,passo:0,esc:null};box=document.createElement("section");box.className="nt8";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label",`Presente de ${k}`);
    box.addEventListener("click",e=>{const b=e.target.closest("[data-nt]");if(e.target===box)return fecha();if(!b||b.disabled)return;const a=b.dataset.nt;if(a==="x")fecha();else if(a==="abrir"){sfx("level");ui.passo=1;desenha();}else if(a==="esc"){ui.esc=Number(b.dataset.v);sfx("select");desenha();}else if(a==="pega")pega();});
    for(const t of ["keydown","keyup","pointerdown"])box.addEventListener(t,e=>{e.stopPropagation();if(e.key==="Escape")fecha();});for(const q of document.querySelectorAll(".w8-calls>div"))if(/árvore de Natal/.test(q.textContent))q.remove();W().stop();(document.fullscreenElement||document.body).append(box);desenha();sfx("select");
  }
  const mon=([,id,n],on)=>`<img src="${S}shiny/${id}.png" alt="${n} shiny"><b>${n}</b><small>Shiny</small>${on!=null?`<i aria-hidden="true">${on?"★":""}</i>`:""}`;
  function desenha(){
    const {k,ver,passo}=ui,G=P[k];
    if(!passo){box.innerHTML=`<div class="nt8-cx"><button type="button" class="nt8-pac" data-nt="abrir" aria-label="Abrir o presente"><span class="t"></span><span class="c"></span><span class="f"></span><span class="l"></span></button><p>De: a árvore<br><b>Para: ${esc(k)}</b></p><small>Toque para abrir</small></div>`;box.querySelector("button").focus({preventScroll:true});return;}
    const um=G.um;
    box.innerHTML=`<article class="nt8-carta"><img class="nt8-adesivo" src="${S}225.png" alt=""><h2>Feliz Natal, ${esc(k)}!</h2><p>${G.t}</p>
      <div class="nt8-mons${um?" um":""}">${um?um.map((q,i)=>`<button type="button" data-nt="esc" data-v="${i}" class="${ui.esc===i?"on":""}" aria-pressed="${ui.esc===i}">${mon(q,ui.esc===i)}</button>`).join(""):G.m.map(q=>`<div>${mon(q)}</div>`).join("")}</div>
      <ul>${ITENS.map(([s,n])=>`<li>${icone(s)}<b>${n}×</b> ${esc(nomeItem(s))}</li>`).join("")}</ul>
      <footer>${ver?`<small>Prévia do Mestre. Nada é entregue.</small><button type="button" data-nt="x">Fechar</button>`:`<button type="button" data-nt="x">Depois</button><button type="button" class="ok" data-nt="pega" ${ui.busy||um&&ui.esc==null?"disabled":""}>${ui.busy?"Guardando…":um&&ui.esc==null?"Escolha um":"Pegar tudo"}</button>`}</footer></article>`;
  }
  const icone=s=>{let u="";try{u=A().itemSprite(s);}catch(e){}return /^\s*</.test(u||"")?u:`<img src="${esc(u||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${s}.png`)}" alt="">`;};
  async function pega(){
    const {k}=ui,G=P[k],X=root.hhExplore,L=G.um?[G.um[ui.esc]]:G.m;if(ui.busy||!L[0])return;if(!X?.presente){toast("Recarregue a página para abrir o presente.");return;}
    ui.busy=1;desenha();const livre=()=>{if(ui){ui.busy=0;desenha();}};let marcou=false,feitos=0;
    try{
      const ok=await Promise.all(L.map(q=>fetch(`https://pokeapi.co/api/v2/pokemon/${q[0]}`).then(r=>r.ok).catch(()=>false)));if(ok.includes(false)){toast("A PokéAPI não respondeu. Tente de novo daqui a pouco.");return livre();}
      const r=await A().mutate(s=>{s.natal26=s.natal26||{};if(s.natal26[k])return false;s.natal26[k]={at:Date.now(),m:L.map(q=>q[0])};s.log?.unshift({at:Date.now(),text:`${k} abriu o presente da árvore: ${L.map(q=>q[2]).join(" e ")} shiny!`});});
      if(r===false){toast("Este presente já foi aberto.");ui.busy=0;return fecha();}marcou=true;
      const lv=nivel();for(const q of L){const p=await X.presente({name:q[2],apiName:q[0],level:lv,shiny:true},"Presente da árvore de Natal do Chalé, 2026.");if(!p)throw new Error("Não deu para criar "+q[2]+". Tente de novo.");feitos++;}
      for(const [s,n] of ITENS)A().give(s,n);try{saveState();renderAll();}catch(e){}
      ui.busy=0;fecha();sfx("level");try{root.hhCasa?.refresh?.();W().emote("🎁");W().say("",[`${L.map(q=>q[2]).join(" e ")} shiny ${L.length>1?"estão":"está"} no seu PC, no nível ${lv}.`,"Os itens foram para a sua Bolsa. Feliz Natal!"]);W().tell("home",{});}catch(e){}
    }catch(e){
      /* nada foi entregue: o pacote volta para a árvore */
      if(marcou&&!feitos)try{await A().mutate(s=>{if(s.natal26)delete s.natal26[k];});}catch(x){}
      toast(e.message||String(e));livre();}
  }
  /* olhar a árvore: devolve false quando não há presente a mostrar */
  function arvore(){
    if(A()?.myKey?.()==="Mestre"){const N=Object.keys(P);W().say("Árvore de Natal",[`Já abriram: ${N.filter(abriu).join(", ")||"ninguém ainda"}.`,"Ver a cartinha de quem?"],v=>{if(P[v])abre(v,1);},[...N.map(n=>[n,n]),["","Fechar"]]);return true;}
    if(!pendente())return false;abre(eu());return true;}
  let avisado=false;
  function aviso(){if(avisado||!pendente())return;avisado=true;setTimeout(()=>{if(pendente()&&!box)W().call(`Tem um presente com o seu nome na árvore de Natal, <b>${esc(eu())}</b>!`,"Abrir",()=>abre(eu()),20000);},2600);}
  root.hhNatal={arvore,aviso,pendente,abre,get on(){return !!box;}};
})(typeof window!=="undefined"?window:globalThis);
if(typeof module!=="undefined")module.exports=globalThis.hhNatalData;
