/* ============================================================
   V7 — Central da ficha (barra de cima mais enxuta)
   Mesa, Backup, Imagem/PDF, Exportar e Importar JSON ficam num botão
   só, "Central", que abre uma janela com um cartão para cada um e o
   estado de cada coisa (mesa conectada, último backup…).
   O PC de Troca e os Pokémon extras saem da barra e vão para o PC de
   Pokémon (Box & Bolsa), junto dos outros Pokémon.
   Os botões antigos continuam na página (escondidos), então todas as
   funções antigas seguem funcionando igual.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const ago=t=>{if(!t)return "";const s=Math.round((Date.now()-t)/1000);return s<60?"agora há pouco":s<3600?`há ${Math.round(s/60)} min`:s<86400?`há ${Math.round(s/3600)} h`:`há ${Math.round(s/86400)} d`;};
  const HIDE=["mesaBtn","backupBtn","shareBtn","exportBtn","importBtn","hhGmDexTopBtn"];
  /* ícones em pixel art (12×12), iguais em qualquer aparelho e no modo Pixel */
  const PAL={k:"#181a24",w:"#ffffff",y:"#ffd23f",G:"#c98a00",r:"#e0393e",b:"#1f9bb5",o:"#e3762a",l:"#bfe3ff",s:"#5fb84a",g:"#d8d2bf"};
  const ART={
    mesa:["............",".kkkkkkkkkk.",".kwwwwwwwwk.",".kwkkwwkkwk.",".kwkkwwkkwk.",".kwwwrrwwwk.",".kwwwrrwwwk.",".kwkkwwkkwk.",".kwkkwwkkwk.",".kwwwwwwwwk.",".kkkkkkkkkk.","............"],
    gm:["............","............",".k...kk...k.","kyk.kyyk.kyk","kyykyyyykyyk","kyyyyyyyyyyk","kyyryyyyryyk","kyyyyyyyyyyk","kGGGGGGGGGGk",".kkkkkkkkkk.","............","............"],
    backup:["............","....kkkk....","...kwwwwk...",".kkwwwwwwkk.","kwwwwbbwwwwk","kwwwbbbbwwwk","kwwbbbbbbwwk","kwwwwbbwwwwk",".kkkkbbkkkk.",".....bb.....","....kkkk....","............"],
    export:[".....kk.....","....kbbk....","....kbbk....","....kbbk....","..kkkbbkkk..","...kbbbbk...","....kbbk....","k....kk....k","kk........kk","kgkkkkkkkkgk","kggggggggggk","kkkkkkkkkkkk"],
    import:[".....kk.....","....kook....","...koooook..","..kkkookkk..","....kook....","....kook....","....kook....","k....kk....k","kk........kk","kgkkkkkkkkgk","kggggggggggk","kkkkkkkkkkkk"],
    share:["kkkkkkkkkkkk","klllllllyylk","klllllllyylk","kllllllllllk","kllllslllllk","klllssslllk","kllsssssllsk","klsssssssssk","kssssssssssk","kssssssssssk","kkkkkkkkkkkk","............"],
    ball:["....kkkk....","..kkrrrrkk..",".krrwrrrrrk.",".krwrrrrrrk.","krrrrkkrrrrk","kkkkkwwkkkkk","kwwwkwwkwwwk","kwwwwkkwwwwk",".kwwwwwwwwk.",".kwwwwwwwgk.","..kkwwwwkk..","....kkkk...."],
    cloud:["............","............","....kkkk....","...kwwwwk...",".kkwwwwwwkk.","kwwwwwwwwwwk","kwwwwwwwwwwk","kwwwwwwwwwwk",".kkkkkkkkkk.","............","............","............"]
  };
  function pxIcon(n,size=26){
    const rows=ART[n]||ART.cloud;let r="";
    rows.forEach((row,y)=>{let x=0;while(x<row.length){const c=row[x];if(c==="."||c===" "){x++;continue;}let w=1;while(row[x+w]===c)w++;r+=`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PAL[c]||"#000"}"/>`;x+=w;}});
    return `<svg class="hub7-px" viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  const ICO={cloud:pxIcon("cloud",30),mesa:pxIcon("mesa"),gm:pxIcon("gm"),backup:pxIcon("backup"),share:pxIcon("share"),export:pxIcon("export"),import:pxIcon("import")};
  let btn=null,root=null,pcbar=null;

  /* ---------- barra de cima ---------- */
  function tidy(){
    const bar=document.getElementById("mobileToolsPanel");if(!bar)return;
    HIDE.forEach(id=>{const b=document.getElementById(id);if(b&&!b.classList.contains("hub7-hidden")){b.classList.add("hub7-hidden");b.setAttribute("aria-hidden","true");b.tabIndex=-1;}});
    if(!btn){
      btn=document.createElement("button");btn.type="button";btn.id="hubBtn";btn.className="btn tb-btn tb-hub hub7-btn";
      const C="#ffffff",K="#181a24";const px=[[3,2,4,1,C],[2,3,6,1,C],[1,4,9,1,C],[0,5,11,3,C],[1,8,9,1,C],[5,1,3,1,C],[4,2,5,1,C],[2,6,7,1,"#bfe8f2"]];
      btn.innerHTML=window.hhIcons?`<span class="tb-ico" aria-hidden="true">${window.hhIcons.svg("hub",18)}</span><span class="tb-label">Central</span><i class="hub7-dot"></i>`:`<span class="tb-ico" aria-hidden="true"><svg viewBox="0 0 12 10" shape-rendering="crispEdges">${px.map(([x,y,w,h,f])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`).join("")}</svg></span><span class="tb-label">Central</span><i class="hub7-dot"></i>`;
      btn.title="Mesa, backup, imagem/PDF e arquivos da ficha";
      btn.addEventListener("click",open);
    }
    // Aventura · Mochila · Fichas · Central | Personalizar · tema · som
    const ref=document.getElementById("themeBtn");
    if(btn.parentElement!==bar||btn.nextElementSibling!==ref&&!btn.nextElementSibling?.classList.contains("hub7-sep")){
      bar.insertBefore(btn,ref||null);
      if(ref&&!bar.querySelector(".hub7-sep")){const s=document.createElement("span");s.className="hub7-sep";s.setAttribute("aria-hidden","true");bar.insertBefore(s,ref);}
    }
    bar.querySelectorAll(".top-action-divider").forEach(d=>d.classList.add("hub7-hidden"));
    paintBtn();
  }
  function status(){
    const m=window.hhMesa,ms=m?.state||{},bk=window.hhBackup?.state||{};
    const mesaSt=m?.joined?.()?(document.getElementById("mesaBtn")?.dataset.st||"ok"):"off";
    return {m,ms,bk,mesaSt,joined:!!m?.joined?.(),gm:!!m?.isGm?.(),backupOn:!!bk.id};
  }
  function paintBtn(){
    if(!btn)return;const s=status();
    const st=s.mesaSt==="err"?"err":(s.joined||s.backupOn)?"ok":"off"; // envio rápido não fica piscando amarelo
    btn.querySelector(".hub7-dot").dataset.st=st;btn.classList.toggle("gm",s.gm);
    btn.title=[s.joined?`Mesa ${ms(s).mesaName||""}`:"Sem mesa",s.backupOn?"backup ligado":"backup desligado"].join(" · ");
  }
  const ms=s=>s.ms||{};

  /* ---------- janela ---------- */
  function open(){
    try{if(typeof setMobileToolsOpen==="function")setMobileToolsOpen(false);}catch(e){}
    try{document.getElementById("mobileToolsPanel")?.classList.remove("open");}catch(e){}
    if(!root){root=document.createElement("div");root.className="hub7";root.hidden=true;document.body.appendChild(root);
      root.addEventListener("click",e=>{if(e.target===root)return close();const b=e.target.closest("[data-hub]");if(b)act(b.dataset.hub);});}
    root.hidden=false;root.innerHTML="";lastHtml="";render();sfx("page");
  }
  function close(){if(root)root.hidden=true;}
  function tile(k,ico,title,sub,pill,cls=""){
    return `<button type="button" class="hub7-tile ${cls}" data-hub="${k}"><span class="hub7-tico">${ico}</span><span class="hub7-ttxt"><b>${title}</b><small>${sub}</small></span>${pill?`<em class="hub7-pill ${pill[1]}">${pill[0]}</em>`:""}<i class="hub7-go" aria-hidden="true">›</i></button>`;
  }
  function render(){
    if(!root||root.hidden)return;
    const s=status(),M=s.ms,B=s.bk,n=(state.pokemon||[]).length;
    const mesaSub=s.joined?`<b>${esc(M.mesaName||"")}</b> · jogador ${esc(M.name||"")} · ficha enviada ${esc(ago(M.lastSync)||"…")}`:"Entre na mesa do Mestre com o código, ou crie a sua.";
    const mesaPill=s.joined?(s.mesaSt==="err"?["erro","bad"]:s.mesaSt==="ok"?["conectado","ok"]:["enviando…","wait"]):["fora","off"];
    const html=`<header><span class="hub7-logo">${ICO.cloud}</span><div><b>Central da ficha</b><small>${n} Pokémon · ${esc(state.trainer?.name||"Treinador(a)")}</small></div><button type="button" class="hub7-x" data-hub="close" aria-label="Fechar">✕</button></header>
      <section><h4>Jogar junto</h4>
        ${tile("mesa",ICO.mesa,"Mesa",mesaSub,mesaPill)}
        ${s.gm?tile("gm",ICO.gm,"Painel do Mestre",`Mesa ${esc(M.gmName||M.gmCode||"")}: times, combate, entregas e histórico.`,["mestre","gold"],"gm"):""}
      </section>
      <section><h4>Guardar</h4>
        ${tile("backup",ICO.backup,"Backup na nuvem",s.backupOn?`Automático. Último backup ${esc(ago(B.at)||"em breve")}.`:"Guarde uma cópia na nuvem e abra em qualquer aparelho.",s.backupOn?["ligado","ok"]:["desligado","off"])}
        <div class="hub7-pair">
          ${tile("export",ICO.export,"Exportar JSON","Baixa todas as fichas e artes num arquivo.",null,"half")}
          ${tile("import",ICO.import,"Importar JSON","Abre um arquivo exportado. Substitui as fichas daqui.",null,"half warn")}
        </div>
      </section>
      <section><h4>Compartilhar</h4>
        ${tile("share",ICO.share,"Imagem / PDF","Cartões da equipe e de cada Pokémon para o Discord.",null)}
      </section>
      ${window.hhLite?`<section><h4>Desempenho</h4>
        ${tile("lite",'<span style="font-size:22px">🪶</span>',"Modo Leve",window.hhLite.on?"Animações e efeitos pesados desligados neste aparelho.":"A ficha está travando? Desliga animações e efeitos pesados.",window.hhLite.on?["ligado","ok"]:["desligado","off"])}
      </section>`:""}
      <p class="hub7-foot">PC de Troca e Pokémon extras agora ficam no <b>PC de Pokémon</b> (Box & Bolsa).</p>`;
    // só mexe no que mudou: nada de redesenhar (e piscar) a janela a cada atualização
    if(html===lastHtml)return;lastHtml=html;
    let card=root.querySelector(".hub7-card");
    if(!card){card=document.createElement("div");card.className="hub7-card";card.setAttribute("role","dialog");card.setAttribute("aria-label","Central da ficha");root.appendChild(card);}
    card.innerHTML=html;
  }
  let lastHtml="";
  function act(k){
    if(k==="close")return close();
    if(k==="lite"){window.hhLite?.toggle();render();}
    else if(k==="mesa"){close();window.hhMesa?.open();}
    else if(k==="gm"){close();window.hhGmPanel?.open();}
    else if(k==="backup"){close();window.hhBackup?.open("backup");}
    else if(k==="share"){close();window.hhBackup?.open("share");}
    else if(k==="export"){close();try{exportAll();}catch(e){document.getElementById("exportBtn")?.click();}}
    else if(k==="import"){
      if(!confirm("Importar um JSON troca TODAS as fichas deste navegador pelas do arquivo.\nPara receber só um Pokémon, use o PC de Troca no PC de Pokémon.\n\nContinuar?"))return;
      close();document.getElementById("importInput")?.click();
    }
    sfx("select");
  }
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!root.hidden)close();});

  /* ---------- PC de Troca e extras dentro do PC de Pokémon ---------- */
  function mountPc(){
    if(pcbar&&document.body.contains(pcbar))return;
    const ref=document.querySelector(".drawer .pc-box .pc-head")||document.querySelector(".drawer .drawer-pokemon-summary");if(!ref)return;
    pcbar=document.createElement("div");pcbar.className="hub7-pcbar";
    pcbar.innerHTML=`<button type="button" class="hub7-pcbtn trade" data-pc="trade" title="Receber ou enviar um Pokémon por código"><span>${window.hhTradePc?.icon?.(22)||"⇄"}</span><b>PC de Troca</b></button>
      <button type="button" class="hub7-pcbtn extras" data-pc="extras" title="Fakemon, reworks e Megas publicados pela campanha"><span>${pxIcon("ball",20)}</span><b>Extras</b></button>`;
    pcbar.addEventListener("click",e=>{const b=e.target.closest("[data-pc]");if(!b)return;
      if(b.dataset.pc==="trade"){if(window.hhTradePc?.open)window.hhTradePc.open();else document.getElementById("importBtn")?.click();}
      else document.getElementById("hhGmDexTopBtn")?.click();
      sfx("select");});
    ref.insertAdjacentElement("afterend",pcbar);
  }

  function boot(){
    tidy();mountPc();
    const bar=document.getElementById("mobileToolsPanel");
    if(bar)new MutationObserver(()=>{if(!tidy.busy){tidy.busy=true;requestAnimationFrame(()=>{tidy();tidy.busy=false;});}}).observe(bar,{childList:true});
    const dr=document.querySelector(".drawer");
    if(dr)new MutationObserver(()=>{if(!pcbar||!document.body.contains(pcbar))mountPc();}).observe(dr,{childList:true,subtree:true});
    setInterval(()=>{paintBtn();if(root&&!root.hidden)render();mountPc();},3000);
  }
  window.hhHub={open,close};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,700));else setTimeout(boot,700);
})();
