/* ============================================================
   Treinadores na abertura da batalha: corpo inteiro, 96 × 96, 8 quadros
   (respira ×4, pisca, arma, lança, segura). Folha assets/chalet/trainer-battle.png,
   de scripts/build-trainer-battle.py: uma linha por personagem, na ordem de IDS.
   ============================================================ */
(function(){
  "use strict";
  const IDS=["virgil","faye","juniper","owen","adson","kiichi","lyra","kleon","adrien","haruto","ranger","scout"];
  const base=id=>String(id||"").split(":")[0],row=id=>IDS.indexOf(base(id));
  /* quem aparece: o visual anunciado pela pessoa; sem ele, o personagem que tem o nome dela */
  const who=(look,name)=>row(look)>=0?base(look):row(window.hhTrainerSprites?.byName?.(name)?.id)>=0?window.hhTrainerSprites.byName(name).id:"";
  const html=(id,side)=>{const r=row(id);return r<0?"":`<i class="tb8 ${side}" style="--r:${(r/(IDS.length-1)*100).toFixed(4)}%"></i>`;};
  window.hhTreinador={IDS,who,html};
  setTimeout(()=>{new Image().src="assets/chalet/trainer-battle.png?v=20261224az1";},3500);
})();
