/* =========================================================================
   Barra de cima no celular — V8
   Seis botões do mesmo tamanho, cada um com o nome embaixo. O de salvar, que
   flutuava por cima dos outros, entra na barra; no computador volta ao lugar.
   Visual em styles/topo-celular-v8.css.
   ========================================================================= */
(()=>{
  "use strict";
  const bar=document.querySelector(".topbar");if(!bar)return;
  const mq=matchMedia("(max-width:900px)"),html=document.documentElement;
  const NOMES={drawerToggle:"Time",hhArenaBtn:"Aventura",hhBagBtn:"Mochila",hhProfilesBtn:"Fichas",mobileToolsToggle:"Mais",hhLocalSaveButton:"Salvar"};
  /* ícones 16 × 16 em pixel art */
  const px=(L,C)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${L.map((l,y)=>[...l].map((c,x)=>C[c]?`<path fill="${C[c]}" d="M${x} ${y}h1v1h-1z"/>`:"").join("")).join("")}</svg>`)}")`;
  html.style.setProperty("--tc-disquete",px(["................",".kkkkkkkkkkkkk..",".kbbwwwwwwwbbkk.",".kbbwwwkkwwbblk.",".kbbwwwkkwwbblk.",".kbbwwwwwwwbblk.",".kbbbbbbbbbbblk.",".kbbbbbbbbbbblk.",".kbeeeeeeeeeblk.",".kbewwwwwwwebdk.",".kbewrrrrrwebdk.",".kbewwwwwwwebdk.",".kbewrrrrwwebdk.",".kbewwwwwwwebdk.",".kkkkkkkkkkkkkk.","................"],{k:"#181a24",b:"#3c78dc",l:"#7cb0ff",d:"#28509c",w:"#ffffff",e:"#c4d0e4",r:"#a4b0c4"}));
  html.style.setProperty("--tc-mais",px(["................",".kkkkkk..kkkkkk.",".kaaalk..kccclk.",".kaaaak..kcccck.",".kaaaak..kcccck.",".kaaaak..kcccck.",".kkkkkk..kkkkkk.","................","................",".kkkkkk..kkkkkk.",".kggglk..kppplk.",".kggggk..kppppk.",".kggggk..kppppk.",".kggggk..kppppk.",".kkkkkk..kkkkkk.","................"],{k:"#181a24",a:"#ffc83c",c:"#5cb4f4",g:"#64cc74",p:"#f07098",l:"#ffffff"}));
  function arruma(){
    const on=mq.matches;bar.classList.toggle("topo-cel",on);
    for(const id in NOMES){const b=document.getElementById(id);if(b)on?b.dataset.tc=NOMES[id]:delete b.dataset.tc;}
    const s=document.getElementById("hhLocalSaveButton");if(s){if(on&&s.parentNode!==bar)bar.append(s);else if(!on&&s.parentNode===bar)document.body.append(s);}
    return Object.keys(NOMES).every(id=>document.getElementById(id));
  }
  mq.addEventListener?.("change",()=>setTimeout(arruma,30));
  // a Mochila, as fichas e o salvar são criados depois, cada um pelo seu script
  let n=0;const espera=setInterval(()=>{if(arruma()||++n>60)clearInterval(espera);},200);arruma();
})();
