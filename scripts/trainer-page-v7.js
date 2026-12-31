/* ============================================================
   V7 — Página do Treinador organizada
   • Topo com o treinador (foto, nome, jogador e números) e três abas:
     Cartão · Ficha do jogador · Inventário de Viagem.
   • Aba Cartão: o Trainer Card com um painel ao lado (Virar,
     Organizar equipe, Editar dados, Personalizar visual e como
     ganhar estrelas). Os botões antigos de cima saem de vista e
     continuam funcionando por trás.
   • "Editar dados" vira um modo próprio, com botão de concluir no topo.
   ============================================================ */
(function(){
  "use strict";
  const page=document.getElementById("pageTrainer");
  if(!page||typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const PX=(n,s)=>window.hhArenaPix?window.hhArenaPix.svg(n,s):"";
  const T=()=>{try{return ensureTrainerData();}catch(e){return state.trainer||{};}};
  const VIEWS=[["card","ball","Cartão","Trainer Card e equipe"],["insignias","crown","Insígnias","Estojo e vitórias nos ginásios"],["ficha","gear","Ficha do jogador","Atributos, perícias e habilidades"],["nivel","trophy","Nível","Progressão de 1 a 20"],["inv","basket","Inventário","Itens de viagem e carteira"],["destaque","medal","Destaque","Loja de Pontos de Destaque"]];
  let view=(()=>{try{const v=localStorage.getItem("hh_tp_view");return VIEWS.some(x=>x[0]===v)?v:"card";}catch(e){return "card";}})();
  let head=null,side=null,ready=false;

  function mount(){
    const wrap=page.querySelector(".tc-wrap");if(!wrap)return false;
    if(ready)return true;ready=true;
    head=document.createElement("header");head.className="tp7-head";page.prepend(head);
    // cartão + painel ao lado
    const scene=wrap.querySelector(".tc-scene"),grid=document.createElement("div");grid.className="tp7-cardgrid";
    scene.before(grid);grid.append(scene);
    side=document.createElement("aside");side.className="tp7-side";grid.append(side);
    const custom=wrap.querySelector(".tc-custom");
    side.innerHTML=`<section class="tp7-box tp7-dock-tools"><h4>${PX("ball",18)} Ações do cartão</h4>
        <div class="tp7-tools">
          <button type="button" data-tp="flip"><span class="tp7-ti">⟲</span><span><b>Virar</b><small>Frente e verso</small></span></button>
          <button type="button" data-tp="order"><span class="tp7-ti">⇅</span><span><b>Organizar equipe</b><small>Ordem dos 6</small></span></button>
          <button type="button" data-tp="edit"><span class="tp7-ti">✎</span><span><b>Editar dados</b><small>Nome, foto, insígnias…</small></span></button>
          <button type="button" data-tp="custom"><span class="tp7-ti">🎨</span><span><b>Personalizar</b><small>Cores, foto, texto…</small></span></button>
        </div>
        <div class="tp7-custom" hidden></div></section>
      <section class="tp7-box tp7-stars"><h4>★ Estrelas do cartão <em class="tp7-starnum"></em></h4>
        <div class="tp7-starrow"></div>
        <div class="tp7-starsrc">
          <span class="tp7-src-b"><i>🏅</i><span><b>Insígnias</b><small></small></span><u><s></s></u></span>
          <span class="tp7-src-t"><i>⚪</i><span><b>Equipe completa</b><small></small></span><u><s></s></u></span>
        </div>
        <p class="tp7-starhint"></p></section>`;
    if(custom){custom.open=true;side.querySelector(".tp7-custom").append(custom);}
    side.addEventListener("click",e=>{
      const b=e.target.closest("[data-tp]");if(!b)return;
      const k=b.dataset.tp,tool=page.querySelector(`.tc-toolbar [data-tc="${k}"]`);
      if(k==="custom"){const box=side.querySelector(".tp7-custom");box.hidden=!box.hidden;b.classList.toggle("on",!box.hidden);grid.classList.toggle("tcl-open",!box.hidden);sfx("select");return;}
      if(k==="edit"){setView("edit");return;}
      tool?.click();
      if(k==="order")b.classList.toggle("on",!page.querySelector(".tc-order")?.hidden);
    });
    head.addEventListener("click",e=>{
      const b=e.target.closest("[data-tpv]");if(b){setView(b.dataset.tpv);return;}
      if(e.target.closest("[data-tp-done]"))setView("card");
    });
    // a ficha muda: atualiza o topo
    ["hh:render","hh:pokemonchange"].forEach(ev=>document.addEventListener(ev,paint));
    page.addEventListener("input",()=>{clearTimeout(paint.t);paint.t=setTimeout(paint,250);});
    return true;
  }
  function setView(v){
    const editBtn=page.querySelector('.tc-toolbar [data-tc="edit"]');
    const editing=page.classList.contains("tc-editing");
    if(v==="edit"&&!editing)editBtn?.click();
    if(v!=="edit"&&editing)editBtn?.click();
    view=v;if(v!=="edit")try{localStorage.setItem("hh_tp_view",v);}catch(e){}
    page.dataset.tpView=v;paint();sfx("select");
    page.scrollIntoView?.({block:"start",behavior:"smooth"});
  }
  function paint(){
    if(!head)return;
    const t=T(),dex=t.dex||{},earned=(t.badges||[]).filter(b=>b.earned).length,team=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").length;
    const photo=t.photo?`<img src="${esc(t.photo)}" alt="">`:`<i>${esc(String(t.name||"TR").slice(0,2).toUpperCase())}</i>`;
    const editing=page.classList.contains("tc-editing");
    head.innerHTML=`<div class="tp7-hero">
        <span class="tp7-photo">${photo}</span>
        <div class="tp7-id"><small>Treinador(a)</small><b>${esc(t.name||"Sem nome")}</b><span>${t.player?`Jogador: ${esc(t.player)}`:"Jogador não informado"}${t.region?` · ${esc(t.region)}`:""}${t.age?` · ${esc(t.age)} anos`:""}</span></div>
        <div class="tp7-nums">
          <span><small>Dinheiro</small><b>₽ ${Number(t.money||0).toLocaleString("pt-BR")}</b></span>
          <span><small>Insígnias</small><b>${earned}</b></span>
          <span><small>Equipe</small><b>${team}/6</b></span>
          <span><small>Porydex</small><b>${(c=>c?c.c+c.ec:0)(window.hhPoryRegras?.conta(t))}</b></span>
          ${window.hhTempo?`<span title="Aventura: ${hhTempo.fmt("av")}. Chalé: ${hhTempo.fmt("ch")}."><small>Tempo de jogo</small><b data-tempo="all">${hhTempo.fmt("all")}</b></span>`:""}
        </div>
      </div>
      ${editing?`<div class="tp7-editbar"><span>✎ Editando os dados do treinador. As mudanças salvam sozinhas.</span><button type="button" data-tp-done>✓ Concluir edição</button></div>`
        :`<nav class="tp7-tabs" role="tablist">${VIEWS.map(([k,i,l,s])=>`<button type="button" role="tab" aria-selected="${view===k}" class="${view===k?"on":""}" data-tpv="${k}"><span class="tp7-tico">${PX(i,20)}</span><span><b>${l}</b><small>${s}</small></span>${tabCount(k)}</button>`).join("")}<i class="tp7-ind" aria-hidden="true"></i></nav>`}`;
    page.dataset.tpView=editing?"edit":view;requestAnimationFrame(placeInd);
    const n=Math.min(5,Math.floor(earned/2)+(team>=6?1:0));
    const sr=side?.querySelector(".tp7-starrow");if(sr){const prev=+(sr.dataset.n??-1);sr.dataset.n=n;
      sr.innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<n?"on":""}${prev>=0&&i>=prev&&i<n?" pop":""}" style="--d:${i*70}ms" title="${i<n?"Estrela acesa":"Estrela apagada"}">★</i>`).join("");}
    if(side){const bs=Math.min(4,Math.floor(earned/2)),q=(sel,txt,pct)=>{const el=side.querySelector(sel);if(!el)return;el.querySelector("small").textContent=txt;el.querySelector("s").style.width=pct+"%";el.classList.toggle("done",pct>=100);};
      q(".tp7-src-b",`${earned} conquistada${earned===1?"":"s"} · ${bs} de 4 estrelas`,bs/4*100);
      q(".tp7-src-t",`${Math.min(team,6)}/6 Pokémon · ${team>=6?"1 de 1 estrela":"0 de 1 estrela"}`,Math.min(team,6)/6*100);
      const num=side.querySelector(".tp7-starnum");if(num)num.textContent=`${n}/5`;
      const h=side.querySelector(".tp7-starhint");if(h)h.innerHTML=n>=5?"✨ Cartão no nível máximo!":
        (bs<4?`Falta${earned%2?"":"m"} <b>${2-earned%2} insígnia${earned%2?"":"s"}</b> para a próxima estrela.`:"")+(team<6?` ${bs<4?"Ou c":"C"}omplete a equipe (<b>faltam ${6-team}</b>).`:"");}
    const ob=side?.querySelector('[data-tp="order"]');if(ob)ob.classList.toggle("on",!page.querySelector(".tc-order")?.hidden);
  }
  /* contador pequeno em algumas abas */
  function tabCount(k){try{const t=ensureTrainerData();
    if(k==="insignias"){const n=(t.badges||[]).filter(b=>b&&b.earned).length;return `<em class="tp7-count${n?" on":""}">${n}/18</em>`;}
    if(k==="card"||k==="cartao"){const n=(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").length;return `<em class="tp7-count${n?" on":""}">${Math.min(6,n)}/6</em>`;}
  }catch(e){}return "";}
  /* setas do teclado trocam de aba; o indicador desliza até a aba ativa */
  function placeInd(){const nav=document.querySelector("#pageTrainer.active .tp7-tabs");const on=nav?.querySelector("button.on");const ind=nav?.querySelector(".tp7-ind");if(!on||!ind)return;
    ind.style.width=on.offsetWidth+"px";ind.style.transform=`translate(${on.offsetLeft}px,${on.offsetTop+on.offsetHeight-4}px)`;}
  document.addEventListener("keydown",e=>{const b=e.target.closest?.("#pageTrainer .tp7-tabs button");if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;
    const all=[...b.parentElement.querySelectorAll("button")];const i=all.indexOf(b);const nb=all[(i+(e.key==="ArrowRight"?1:-1)+all.length)%all.length];e.preventDefault();nb.click();setTimeout(()=>document.querySelector(`#pageTrainer .tp7-tabs [data-tpv="${nb.dataset.tpv}"]`)?.focus(),0);});
  window.addEventListener("resize",()=>requestAnimationFrame(placeInd));
  new MutationObserver(()=>requestAnimationFrame(placeInd)).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["data-tp-view"]});
  function boot(){if(!mount())return setTimeout(boot,300);paint();setTimeout(placeInd,50);const pg=document.getElementById("pageTrainer");/* a aba escondida não se mede; ao abrir, o indicador se ajeita */if(pg)new MutationObserver(()=>{if(pg.classList.contains("active"))requestAnimationFrame(placeInd);}).observe(pg,{attributes:true,attributeFilter:["class"]});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,200));else setTimeout(boot,200);
  window.hhTrainerPage={setView};
})();
