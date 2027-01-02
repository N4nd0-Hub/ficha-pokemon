/* ============================================================
   Treinadores na abertura da batalha, só quem tem arte própria.
   assets/webp/treinadores/<id>-frente.webp e <id>-costas.png, 2 quadros cada
   (scripts/build-treinador-batalha.py). Para pôr outro: gere a folha e some o id em IDS.
   ============================================================ */
(function(){
  "use strict";
  const IDS=["juniper","adson","faye","owen","virgil","kiichi","lyra","adrien","ken"],FRENTE=["sylvana","sunny","sebastian","nevasca","valeria","balancam","balancaf","balancax","balancac","bal_sylphora","bal_nerona","bal_altamuralha","bal_frostrine","bal_aelora","bal_typhon","bal_lethe","bal_neoastra","vellkar"],V=(document.currentScript?.src.match(/\?v=([\w]+)/)||[])[1]||"0";
  const base=id=>String(id||"").split(":")[0],tem=id=>IDS.includes(base(id)),src=(id,l)=>`assets/webp/treinadores/${id}-${l}.webp?v=${V}`;
  /* o boneco escolhido manda; sem boneco conhecido, vale o personagem com o nome da pessoa */
  const who=(look,name)=>{if(look)return tem(look)?base(look):"";const r=window.hhTrainerSprites?.byName?.(name)?.id;return tem(r)?base(r):"";};
  /* tem a arte desse lado? Líderes só têm a de frente */
  const lado=(id,costas)=>tem(id)||!costas&&FRENTE.includes(base(id));
  window.hhTreinador={IDS,FRENTE,who,src,lado};
  /* as folhas de batalha só descem quando alguém abre a Aventura, a Arena ou uma luta */
  let quente=false;function aquece(){if(quente)return;quente=true;for(const id of IDS)for(const l of ["frente","costas"])new Image().src=src(id,l);}
  document.addEventListener("click",e=>{if(e.target.closest?.("#hhArenaBtn,#hhArena,#hhExplore,.w8,[data-page=page2],[data-mobile-page=page2]"))setTimeout(aquece,600);},{passive:true});
})();
