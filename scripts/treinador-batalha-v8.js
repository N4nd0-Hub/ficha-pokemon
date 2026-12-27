/* ============================================================
   Treinadores na abertura da batalha, só quem tem arte própria.
   assets/treinadores/<id>-frente.png e <id>-costas.png, 2 quadros cada
   (scripts/build-treinador-batalha.py). Para pôr outro: gere a folha e some o id em IDS.
   ============================================================ */
(function(){
  "use strict";
  const IDS=["juniper","adson","faye","owen","virgil","kiichi","lyra","adrien"],V=(document.currentScript?.src.match(/\?v=([\w]+)/)||[])[1]||"0";
  const base=id=>String(id||"").split(":")[0],tem=id=>IDS.includes(base(id)),src=(id,l)=>`assets/treinadores/${id}-${l}.png?v=${V}`;
  /* o boneco escolhido manda; sem boneco conhecido, vale o personagem com o nome da pessoa */
  const who=(look,name)=>{if(look)return tem(look)?base(look):"";const r=window.hhTrainerSprites?.byName?.(name)?.id;return tem(r)?base(r):"";};
  const html=(id,side)=>tem(id)?`<i class="tb8 ${side} ${base(id)}" style="background-image:url('${src(base(id),side==="me"?"costas":"frente")}')"></i>`:"";
  window.hhTreinador={IDS,who,html};
  setTimeout(()=>{for(const id of IDS)for(const l of ["frente","costas"])new Image().src=src(id,l);},3500);
})();
