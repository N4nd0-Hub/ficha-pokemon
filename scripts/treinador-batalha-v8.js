/* ============================================================
   Treinadores na abertura da batalha, só quem tem arte própria.
   assets/treinadores/<id>.png: frente em cima, costas embaixo, 2 quadros de 128 × 128
   (scripts/build-treinador-batalha.py). Para pôr outro: gere a folha e some o id em IDS.
   ============================================================ */
(function(){
  "use strict";
  const IDS=["juniper"],V=(document.currentScript?.src.match(/\?v=([\w]+)/)||[])[1]||"0";
  const base=id=>String(id||"").split(":")[0],tem=id=>IDS.includes(base(id)),src=id=>`assets/treinadores/${id}.png?v=${V}`;
  /* o boneco escolhido manda; sem boneco conhecido, vale o personagem com o nome da pessoa */
  const who=(look,name)=>{if(look)return tem(look)?base(look):"";const r=window.hhTrainerSprites?.byName?.(name)?.id;return tem(r)?base(r):"";};
  const html=(id,side)=>tem(id)?`<i class="tb8 ${side}" style="background-image:url('${src(base(id))}')"></i>`:"";
  window.hhTreinador={IDS,who,html};
  setTimeout(()=>{for(const id of IDS)new Image().src=src(id);},3500);
})();
