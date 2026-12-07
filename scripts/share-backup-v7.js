/* ============================================================
   V7 — Backup na nuvem e Ficha em imagem / PDF
   ☁ Backup: cria um código de backup e, dali em diante, cada mudança
     da ficha é guardada na nuvem sozinha (uns segundos depois). Em outro
     navegador ou aparelho, o mesmo código traz tudo de volta.
   🖼 Imagem / PDF: desenha cartões bonitos da Equipe e de cada Pokémon
     para mandar no Discord (PNG, copiar) ou baixar tudo em PDF.
   ============================================================ */
(function(){
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{try{showToast(m);}catch(e){}};
  const sfx=n=>{try{window.hhClassicSfx?.[n]?.();}catch(e){}};
  const ago=t=>{if(!t)return "nunca";const s=Math.round((Date.now()-t)/1000);return s<60?"agora há pouco":s<3600?`há ${Math.round(s/60)} min`:s<86400?`há ${Math.round(s/3600)} h`:`há ${Math.round(s/86400)} d`;};
  const rpc=(f,a)=>window.hhMesa.rpc(f,a);

  /* ---------------- Backup ---------------- */
  const KEY="hh_backup_v1";
  const readCk=()=>{try{const m=document.cookie.match(/(?:^|;\s*)hh_bk=([^;]*)/);return m?JSON.parse(decodeURIComponent(m[1])):null;}catch(e){return null;}};
  let B=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||"null")||readCk()||{};}catch(e){return readCk()||{};}})();
  function storeB(){
    try{localStorage.setItem(KEY,JSON.stringify(B));}catch(e){}
    try{const o=B.id?{id:B.id,key:B.key}:{};document.cookie=o.id?`hh_bk=${encodeURIComponent(JSON.stringify(o))}; max-age=34560000; path=/; SameSite=Lax${location.protocol==="https:"?"; Secure":""}`:"hh_bk=; max-age=0; path=/";}catch(e){}
  }
  let bTimer=0,bBusy=false,bErr="";
  async function sheetCopy(){return window.hhMesa?.cloudSheet?await window.hhMesa.cloudSheet():JSON.parse(JSON.stringify(state));}
  async function backupNow(){
    if(!B.id||bBusy)return;bBusy=true;paint();
    try{await rpc("hh_backup_push",{p_id:B.id,p_key:B.key,p_sheet:await sheetCopy(),p_trainer:String(state.trainer?.name||"")});B.at=Date.now();bErr="";storeB();}
    catch(e){bErr=e.message||"falhou";}
    bBusy=false;paint();
  }
  function schedule(){if(!B.id)return;clearTimeout(bTimer);bTimer=setTimeout(backupNow,20000);}
  function hook(){
    if(typeof window.saveState!=="function"||window.saveState.__bk)return;
    const orig=window.saveState;const w=function(...a){const r=orig.apply(this,a);try{schedule();}catch(e){}return r;};
    Object.keys(orig).forEach(k=>{w[k]=orig[k];});w.__bk=true;window.saveState=w;try{saveState=w;}catch(e){}
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&bTimer){clearTimeout(bTimer);bTimer=0;backupNow();}});

  /* ---------------- Cartões (canvas) ---------------- */
  const TYPE_COLOR={Normal:"#a8a77a",Fire:"#ee8130",Water:"#6390f0",Electric:"#f7d02c",Grass:"#7ac74c",Ice:"#96d9d6",Fighting:"#c22e28",Poison:"#a33ea1",Ground:"#e2bf65",Flying:"#a98ff3",Psychic:"#f95587",Bug:"#a6b91a",Rock:"#b6a136",Ghost:"#735797",Dragon:"#6f35fc",Dark:"#705746",Steel:"#b7b7ce",Fairy:"#d685ad"};
  const nT=t=>{try{return normalizeTypeName(t)||t;}catch(e){return t;}};
  const pImg=p=>{try{return displayPokemonImage(p)||p.imageUrl||"";}catch(e){return p?.imageUrl||"";}};
  const team=()=>(state.pokemon||[]).filter(p=>(p.storageGroup||"team")==="team").slice(0,6);
  const imgCache=new Map();
  function loadImg(src){
    if(!src)return Promise.resolve(null);
    if(imgCache.has(src))return imgCache.get(src);
    const pr=new Promise(ok=>{const i=new Image();if(!/^data:/.test(src))i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src;setTimeout(()=>ok(null),8000);});
    imgCache.set(src,pr);return pr;
  }
  const PIX='"Silkscreen","Press Start 2P",monospace',TITLE='"Press Start 2P","Silkscreen",monospace',SANS='system-ui,-apple-system,"Segoe UI",sans-serif';
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
  function box(c,x,y,w,h,r,fill,stroke="#181a24",lw=4){rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}}
  function text(c,s,x,y,{font=SANS,size=20,weight=700,color="#181a24",align="left",max=0}={}){
    c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline="alphabetic";
    let t=String(s??"");if(max){while(t.length>1&&c.measureText(t).width>max)t=t.slice(0,-2)+"…";}
    c.fillText(t,x,y);return c.measureText(t).width;
  }
  function chip(c,label,x,y,color){c.font=`700 14px ${SANS}`;const w=c.measureText(label.toUpperCase()).width+18;box(c,x,y,w,24,12,color,"rgba(0,0,0,.45)",2);text(c,label.toUpperCase(),x+9,y+17,{size:14,color:"#fff"});return w;}
  function bg(c,W,H,accent){
    const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,"#1d1838");g.addColorStop(1,"#0f0c1f");c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalAlpha=.07;c.fillStyle="#fff";for(let y=0;y<H;y+=8)for(let x=(y/8)%2?4:0;x<W;x+=8)c.fillRect(x,y,2,2);c.globalAlpha=1;
    const r=c.createRadialGradient(W*.85,0,10,W*.85,0,W*.6);r.addColorStop(0,accent+"66");r.addColorStop(1,"transparent");c.fillStyle=r;c.fillRect(0,0,W,H);
    c.lineWidth=8;c.strokeStyle="#f4c64a";rr(c,6,6,W-12,H-12,22);c.stroke();
  }
  async function drawImgFit(c,src,x,y,w,h,pix){
    const im=await loadImg(src);if(!im)return false;
    const s=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;
    c.imageSmoothingEnabled=!pix;c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.imageSmoothingEnabled=true;return true;
  }
  async function teamCard(){
    const W=1200,H=675,cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");
    const t=state.trainer||{},tm=team();
    bg(c,W,H,"#9b7bff");
    // treinador
    box(c,34,30,112,112,56,"#2c2450","#f4c64a",4);
    c.save();rr(c,38,34,104,104,52);c.clip();
    if(!(t.photo&&await drawImgFit(c,t.photo,38,34,104,104)))text(c,String(t.name||"?")[0]||"?",90,106,{font:TITLE,size:44,color:"#f4c64a",align:"center"});
    c.restore();
    text(c,"CARTÃO DE TREINADOR",170,58,{font:PIX,size:16,color:"#f4c64a"});
    text(c,t.name||"Treinador(a)",170,104,{font:TITLE,size:30,color:"#fff",max:620});
    const dex=t.dex||{},badges=(t.badges||[]).filter(b=>b&&b.earned).length;
    const info=[`₽ ${Number(t.money||0).toLocaleString("pt-BR")}`,badges?`🏅 ${badges} insígnia${badges>1?"s":""}`:"",dex.caught?`📕 ${Object.keys(dex.caught||{}).length} capturados`:"",`◓ ${(state.pokemon||[]).length} Pokémon`].filter(Boolean).join("   ·   ");
    text(c,info,170,136,{size:19,color:"#cfc6f0",weight:600});
    // equipe 3×2
    const cw=362,ch=214,gx=34,gy=166,gap=16;
    for(let i=0;i<6;i++){
      const x=gx+(i%3)*(cw+gap),y=gy+Math.floor(i/3)*(ch+gap),p=tm[i];
      if(!p){box(c,x,y,cw,ch,18,"rgba(255,255,255,.04)","rgba(255,255,255,.18)",3);text(c,"—",x+cw/2,y+ch/2+10,{size:30,color:"rgba(255,255,255,.25)",align:"center"});continue;}
      const ty=[nT(p.type1),nT(p.type2)].filter(Boolean),col=TYPE_COLOR[ty[0]]||"#8a90a0";
      const g=c.createLinearGradient(x,y,x+cw,y+ch);g.addColorStop(0,col+"cc");g.addColorStop(1,"#231c3f");
      box(c,x,y,cw,ch,18,g,"#0a0716",4);
      c.globalAlpha=.18;c.fillStyle="#fff";c.beginPath();c.arc(x+90,y+92,74,0,7);c.fill();c.globalAlpha=1;
      await drawImgFit(c,pImg(p),x+16,y+18,148,148,true);
      text(c,p.name||"Pokémon",x+176,y+48,{font:PIX,size:22,color:"#fff",max:cw-190});
      text(c,`Lv. ${Number(p.level||1)}${p.shiny?"  ✦":""}`,x+176,y+78,{size:18,color:"#ffe08a"});
      let cx=x+176;ty.forEach(tt=>{cx+=chip(c,tt,cx,y+90,TYPE_COLOR[tt]||"#888")+6;});
      const mx=Math.max(1,Number(p.maxHp||1)),hp=Math.max(0,Math.min(mx,Number(p.currentHp??mx))),pct=hp/mx;
      box(c,x+176,y+128,cw-196,14,7,"#0c0918","#0a0716",2);
      if(pct>0){rr(c,x+178,y+130,(cw-200)*pct,10,5);c.fillStyle=pct<.25?"#ff5d6c":pct<.5?"#ffb648":"#45d27f";c.fill();}
      text(c,`${hp}/${mx} HP`,x+176,y+164,{size:15,color:"#e6e0ff",weight:600});
      if(p.natureName)text(c,p.natureName,x+cw-18,y+164,{size:15,color:"#e6e0ff",weight:600,align:"right"});
      const ab=p.abilityName||p.ability||"";if(ab)text(c,`Ability: ${ab}`,x+16,y+186,{size:15,color:"#fff",weight:600,max:cw-32});
      if(p.heldItem)text(c,`Item: ${p.heldItem}`,x+16,y+205,{size:14,color:"#ffe08a",weight:600,max:cw-32});
    }
    text(c,"Ficha Pokémon · Elysius / Helikon",34,H-22,{font:PIX,size:14,color:"rgba(255,255,255,.55)"});
    text(c,new Date().toLocaleDateString("pt-BR"),W-34,H-22,{font:PIX,size:14,color:"rgba(255,255,255,.55)",align:"right"});
    return cv;
  }
  async function monCard(p){
    const W=1200,H=675,cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");
    const ty=[nT(p.type1),nT(p.type2)].filter(Boolean),col=TYPE_COLOR[ty[0]]||"#8a90a0";
    bg(c,W,H,col);
    // arte
    const g=c.createRadialGradient(250,330,20,250,330,260);g.addColorStop(0,col+"aa");g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(0,40,520,600);
    await drawImgFit(c,pImg(p),40,90,420,420,true);
    text(c,p.name||"Pokémon",50,600,{font:TITLE,size:30,color:"#fff",max:440});
    let cx=50;ty.forEach(tt=>{cx+=chip(c,tt,cx,614,TYPE_COLOR[tt]||"#888")+8;});
    text(c,`Lv. ${Number(p.level||1)}`,460,640,{font:PIX,size:24,color:"#ffe08a",align:"right"});
    // painel
    const x0=520;box(c,x0,34,646,606,20,"rgba(20,15,40,.82)","#0a0716",4);
    text(c,[p.natureName,p.shiny?"✦ Shiny":"",`♥ ${Number(p.happiness||0)}`].filter(Boolean).join("   ·   "),x0+24,74,{size:18,color:"#cfc6f0",weight:600});
    const ab=p.abilityName||p.ability||"—";text(c,"ABILITY",x0+24,112,{font:PIX,size:14,color:"#f4c64a"});text(c,ab,x0+120,112,{size:20,color:"#fff",max:500});
    if(p.heldItem){text(c,"ITEM",x0+24,142,{font:PIX,size:14,color:"#f4c64a"});text(c,p.heldItem,x0+120,142,{size:18,color:"#ffe08a",max:500});}
    // atributos
    const S=p.stats||{},keys=[["hp","HP"],["atk","ATK"],["def","DEF"],["spa","SP.ATK"],["spd","SP.DEF"],["spe","SPE"]];
    const mxS=Math.max(150,...keys.map(([k])=>Number(S[k]||0)));
    keys.forEach(([k,l],i)=>{const y=178+i*34,v=Number(S[k]||0);
      text(c,l,x0+24,y+18,{font:PIX,size:14,color:"#cfc6f0"});text(c,String(v),x0+150,y+19,{font:PIX,size:16,color:"#fff",align:"right"});
      box(c,x0+164,y+4,456,18,9,"#0c0918","#0a0716",2);
      rr(c,x0+166,y+6,452*Math.min(1,v/mxS),14,7);c.fillStyle=["#ff6b6b","#ff9f43","#feca57","#54a0ff","#5fd0a0","#ff7bd8"][i];c.fill();});
    const mx=Math.max(1,Number(p.maxHp||1)),hp=Math.max(0,Math.min(mx,Number(p.currentHp??mx)));
    text(c,`HP atual ${hp}/${mx}${p.currentPpg?`   ·   ${p.currentPpg} PPg`:""}`,x0+24,404,{size:17,color:"#e6e0ff",weight:600});
    // golpes
    text(c,"GOLPES",x0+24,442,{font:PIX,size:14,color:"#f4c64a"});
    const mv=(p.moves||[]).filter(m=>m.active).slice(0,6);
    mv.forEach((m,i)=>{const x=x0+24+(i%2)*306,y=454+Math.floor(i/2)*46,mc=TYPE_COLOR[nT(m.type)]||"#666";
      box(c,x,y,294,38,10,mc+"dd","#0a0716",2);text(c,m.name,x+12,y+26,{size:17,color:"#fff",max:200});
      if(Number(m.power))text(c,String(m.power),x+282,y+26,{font:PIX,size:14,color:"#fff",align:"right"});});
    if(!mv.length)text(c,"—",x0+24,480,{size:18,color:"#cfc6f0"});
    const scars=(p.diary||[]).filter(d=>d.kind==="scar").map(d=>d.title).filter(Boolean);
    if(scars.length)text(c,"🩹 "+scars.join(" · "),x0+24,618,{size:15,color:"#ffb3ba",weight:600,max:600});
    text(c,`Treinador(a): ${state.trainer?.name||"—"}`,W-40,H-14,{font:PIX,size:12,color:"rgba(255,255,255,.5)",align:"right"});
    return cv;
  }
  async function ensureFonts(){try{await Promise.all([document.fonts.load('22px "Silkscreen"'),document.fonts.load('30px "Press Start 2P"')]);}catch(e){}}
  const fileName=s=>String(s||"ficha").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z0-9 _.-]+/g,"").trim().replace(/\s+/g," ")||"ficha";
  function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);}
  const toBlob=cv=>new Promise(ok=>cv.toBlob(ok,"image/png"));
  function loadJsPdf(){
    if(window.jspdf?.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
    return new Promise((ok,ko)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.onload=()=>ok(window.jspdf.jsPDF);s.onerror=()=>ko(new Error("Não consegui carregar o gerador de PDF."));document.head.appendChild(s);});
  }

  /* ---------------- Janela ---------------- */
  let root=null,btnB=null,btnS=null;
  const ui={open:"",mode:"team",cv:null,busy:false,err:""};
  function mount(){
    if(btnB)return;
    const bar=document.getElementById("mobileToolsPanel");if(!bar)return;
    const ref=document.getElementById("exportBtn");
    btnS=document.createElement("button");btnS.type="button";btnS.className="btn sb7-btn";btnS.id="shareBtn";btnS.innerHTML=`<span aria-hidden="true">🖼</span><span>Imagem / PDF</span>`;btnS.title="Ficha em imagem ou PDF para compartilhar";
    btnB=document.createElement("button");btnB.type="button";btnB.className="btn sb7-btn";btnB.id="backupBtn";btnB.innerHTML=`<i class="sb7-dot"></i><span>Backup</span>`;
    bar.insertBefore(btnB,ref||null);bar.insertBefore(btnS,ref||null);
    btnB.addEventListener("click",()=>open("backup"));btnS.addEventListener("click",()=>open("share"));
    root=document.createElement("div");root.className="sb7";root.hidden=true;document.body.appendChild(root);
    root.addEventListener("click",e=>{if(e.target===root)return close();const b=e.target.closest("[data-sb]");if(b)act(b.dataset.sb,b.dataset.v);});
    root.addEventListener("submit",e=>{e.preventDefault();act("restore");});
    paint();
  }
  function paint(){
    if(btnB){const st=!B.id?"off":bBusy?"busy":bErr?"err":"ok";btnB.querySelector(".sb7-dot").dataset.st=st;btnB.title=!B.id?"Backup na nuvem: desligado":st==="err"?"Backup falhou: "+bErr:`Backup na nuvem ligado · ${ago(B.at)}`;}
    if(root&&!root.hidden)render();
  }
  function open(k){mount();if(!root)return;ui.open=k;ui.err="";root.hidden=false;try{document.getElementById("mobileToolsPanel")?.classList.remove("open");}catch(e){}render();if(k==="share")preview();}
  function close(){root.hidden=true;ui.open="";}
  async function preview(){
    ui.busy=true;render();
    try{await ensureFonts();const p=ui.mode==="team"?null:(state.pokemon||[]).find(x=>x.id===ui.mode);ui.cv=p?await monCard(p):await teamCard();}catch(e){ui.err=e.message;}
    ui.busy=false;render();
  }
  function render(){
    if(!root||root.hidden)return;
    let body="";
    if(ui.open==="backup"){
      body=B.id?`<div class="sb7-ok"><b>☁ Backup ligado</b><p>Cada mudança na ficha é guardada na nuvem sozinha, alguns segundos depois. Último backup: <b>${bBusy?"enviando…":ago(B.at)}</b>${bErr?` · <span class="bad">${esc(bErr)}</span>`:""}</p></div>
          <div class="sb7-key"><small>Seu código de backup</small>${ui.show?`<button type="button" class="sb7-code" data-sb="copy" data-v="${esc(B.key)}">${esc(B.key)}<small>copiar</small></button>`:`<button type="button" class="sb7-mini" data-sb="show">Mostrar código</button>`}
          <p>Guarde num lugar seguro. Com ele você abre a ficha em qualquer navegador ou aparelho. Quem tiver o código vê e muda a sua ficha.</p></div>
          <div class="sb7-acts"><button type="button" class="sb7-go" data-sb="now">Fazer backup agora</button><button type="button" class="sb7-link" data-sb="off">Desligar neste aparelho</button></div>`
        :`<p>Guarde uma cópia da ficha na nuvem para não perder nada ao limpar o navegador ou trocar de aparelho. Depois de ligado, o backup é automático.</p>
          <button type="button" class="sb7-go" data-sb="create" ${ui.busy?"disabled":""}>${ui.busy?"Criando…":"☁ Ligar o backup automático"}</button>`;
      body+=`<form class="sb7-restore"><b>Trazer uma ficha de um backup</b><div><input name="key" placeholder="XXXX-XXXX-XXXX" maxlength="20" autocomplete="off"><button class="sb7-mini" ${ui.busy?"disabled":""}>Abrir</button></div>
        <small>As fichas deste navegador são trocadas pelas do backup. Exporte um JSON antes, se quiser guardar.</small></form>
        ${window.hhMesa?.joined?.()?`<p class="sb7-note">Você está numa Mesa: a mesa também guarda uma cópia da ficha.</p>`:""}`;
    }else{
      const tm=team();
      body=`<div class="sb7-modes"><button type="button" class="${ui.mode==="team"?"on":""}" data-sb="mode" data-v="team">◓ Equipe</button>${tm.map(p=>`<button type="button" class="${ui.mode===p.id?"on":""}" data-sb="mode" data-v="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div>
        <div class="sb7-prev">${ui.busy?`<p>Desenhando…</p>`:ui.cv?`<img src="${ui.cv.toDataURL("image/png")}" alt="Prévia do cartão">`:""}</div>
        <div class="sb7-acts"><button type="button" class="sb7-go" data-sb="png" ${ui.cv?"":"disabled"}>⬇ Baixar imagem</button><button type="button" class="sb7-mini" data-sb="clip" ${ui.cv?"":"disabled"}>Copiar imagem</button><button type="button" class="sb7-mini" data-sb="pdf">📄 PDF com a equipe toda</button></div>
        <p class="sb7-note">Copie e cole direto no Discord, ou baixe o PNG. O PDF tem o cartão da equipe e uma página para cada Pokémon.</p>`;
    }
    root.innerHTML=`<div class="sb7-card" role="dialog"><header><b>${ui.open==="backup"?"☁ Backup na nuvem":"🖼 Ficha em imagem / PDF"}</b><button type="button" class="sb7-x" data-sb="close" aria-label="Fechar">✕</button></header>${ui.err?`<p class="sb7-err">${esc(ui.err)}</p>`:""}${body}</div>`;
  }
  async function act(a,v){
    const nm=fileName(state.trainer?.name||"ficha");
    try{
      if(a==="close")close();
      else if(a==="show"){ui.show=!ui.show;render();}
      else if(a==="copy")navigator.clipboard?.writeText(v).then(()=>toast("Código copiado!"),()=>{});
      else if(a==="create"){ui.busy=true;render();const r=await rpc("hh_backup_create",{p_sheet:await sheetCopy(),p_trainer:String(state.trainer?.name||"")});B={id:r.id,key:r.key,at:Date.now()};storeB();ui.show=true;ui.busy=false;sfx("level");toast("☁ Backup ligado!");render();paint();}
      else if(a==="now")backupNow();
      else if(a==="off"){if(confirm("Desligar o backup neste aparelho? A cópia na nuvem continua lá e abre com o código.")){B={};storeB();paint();render();}}
      else if(a==="restore"){
        const k=String(root.querySelector("[name=key]")?.value||"").trim();if(!k)return;
        ui.busy=true;render();const r=await rpc("hh_backup_get",{p_key:k});ui.busy=false;
        if(!r?.sheet){ui.err="Esse backup está vazio.";render();return;}
        if(!confirm(`Abrir o backup de ${r.trainer||"treinador"} (${new Date(r.updatedAt).toLocaleString("pt-BR")})?\nAs fichas deste navegador serão trocadas.`)){render();return;}
        applyRestoredLocalState(r.sheet);try{saveState();renderAll();}catch(e){}
        B={id:r.id,key:k.toUpperCase(),at:Date.now()};storeB();toast("☁ Ficha trazida do backup.");render();paint();
      }
      else if(a==="mode"){ui.mode=v;preview();}
      else if(a==="png"&&ui.cv){download(await toBlob(ui.cv),`${nm}${ui.mode==="team"?" equipe":""}.png`);}
      else if(a==="clip"&&ui.cv){const b=await toBlob(ui.cv);await navigator.clipboard.write([new ClipboardItem({"image/png":b})]);toast("Imagem copiada! É só colar no Discord.");}
      else if(a==="pdf"){
        ui.busy=true;render();await ensureFonts();
        const J=await loadJsPdf();const pdf=new J({orientation:"landscape",unit:"px",format:[1200,675],hotfixes:["px_scaling"]});
        const cards=[await teamCard()];for(const p of team())cards.push(await monCard(p));
        cards.forEach((cv,i)=>{if(i)pdf.addPage([1200,675],"landscape");pdf.addImage(cv.toDataURL("image/jpeg",.92),"JPEG",0,0,1200,675);});
        pdf.save(`${nm}.pdf`);ui.busy=false;render();toast("📄 PDF baixado.");
      }
    }catch(e){ui.busy=false;ui.err=e.message||String(e);render();}
  }
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!root.hidden)close();});
  function boot(){mount();hook();if(B.id)setTimeout(backupNow,8000);}
  window.hhBackup={get state(){return B;},backupNow,teamCard,monCard,open};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(boot,400));else setTimeout(boot,400);
})();
