/* ============================================================
   V6 — Nature & Progressão reorganizada
   Reaproveita os campos originais (mesmos IDs e eventos), que ficam
   escondidos em .np-velho. Quem aparece é o painel Crescimento
   (crescimento-v8.js) e a roda das Natures (natures-v8.js).
   ============================================================ */
(function(){
  "use strict";
  const panel=[...document.querySelectorAll("section.panel")].find(p=>p.querySelector(":scope > .panel-head h2")?.textContent.trim()==="Nature & Progressão");
  const body=panel?.querySelector(":scope > .panel-body");
  const toggle=document.getElementById("autoProgression");
  if(!panel||!body||!toggle||body.querySelector(".np-wrap"))return;

  const $=id=>document.getElementById(id);
  const natureGrid=body.querySelector(".nature-grid");
  const manual=$("manualPresetSection");
  const summary=body.querySelector(".progress-summary");
  const autoRow=body.querySelector(".progression-auto-row");
  const autoPanel=$("autoPriorityPanel");
  const limit=$("progressLimitNotice");
  const note=$("progressionModeNote");
  const training=body.querySelector(".level-training-console");
  const report=body.querySelector(".progress-report-wrap");
  const oldDrawer=body.querySelector(".nature-progress-drawer");

  const wrap=document.createElement("div");
  wrap.className="np-wrap";
  wrap.innerHTML=`
    <section class="cr8" id="hhCresce"></section>
    <section class="np-step np-nature"><header><div><b>Nature</b><small>Um atributo ganha +1 por nível, sempre. Outro perde 1 a cada nível em que recebe pontos.</small></div></header><div class="np-slot" data-slot="nature"></div></section>
    <div class="np-velho" hidden></div>`;
  const velho=wrap.querySelector(".np-velho");
  if(natureGrid)wrap.querySelector('[data-slot="nature"]').appendChild(natureGrid);
  [autoPanel,manual,summary,training,limit,note,report,autoRow].forEach(n=>n&&velho.appendChild(n));
  body.prepend(wrap);
  if(oldDrawer&&!oldDrawer.querySelector("*:not(summary):not(summary *)"))oldDrawer.remove();
  else if(oldDrawer)oldDrawer.remove();
  panel.classList.add("np-panel");

  // texto do subtítulo do painel
  const eyebrow=panel.querySelector(":scope > .panel-head .eyebrow");

  function sync(){
    const auto=!!toggle.checked;
    wrap.dataset.mode=auto?"auto":"manual";
    if(eyebrow)eyebrow.textContent=auto?"Modo automático":"Modo manual";
    // Nature: chips com o atributo favorecido/prejudicado
    const plus=$("naturePositiveDisplay")?.textContent.trim(),minus=$("natureNegativeDisplay")?.textContent.trim();
    wrap.querySelector(".np-nature")?.classList.toggle("neutral",!plus||plus==="Nenhum");
  }
  toggle.addEventListener("change",sync);
  const orig=window.renderNatureProgression;
  if(typeof orig==="function")window.renderNatureProgression=function(){const r=orig.apply(this,arguments);try{sync();window.hhCresce?.pinta();}catch(e){}return r;};
  sync();
})();
