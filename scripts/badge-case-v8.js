/* =========================================================================
   Estojo de Insígnias (aba Treinador) — V8
   • Um estojo de verdade: tampa que abre, veludo com os encaixes e as
     insígnias em pixel art (window.hhBadgeArt).
   • Clicar numa insígnia abre a ficha dela: ginásio, líder, data, a equipe
     que venceu (até 6 Pokémon, com destaque para o MVP) e uma lembrança.
   • Personalizável: material, cor, veludo, gravação na tampa e brilho.
   Dados: state.trainer.badgeCase e campos extras em cada state.trainer.badges[i]
   ========================================================================= */
(()=>{
  "use strict";
  const $=(s,r=document)=>r.querySelector(s);
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const HEX=/^#[0-9a-f]{6}$/i;
  const MATS={couro:"Couro",madeira:"Madeira",metal:"Metal",marmore:"Mármore"};
  const CASE_COLORS=["#7a2e2a","#a8452c","#2f4a7a","#25523a","#4a2f6a","#2a2a35","#8a5a34","#c9a046","#e0e4ea","#b04a7a"];
  const VELVETS=["#5a1830","#1f2f6a","#1d4a32","#3a1f5a","#2a2a35","#7a1f1f","#0f4a52","#6a4a1a"];
  const SHINE={sim:"Com brilho",nao:"Sem brilho"};
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const reduce=()=>matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const T=()=>typeof ensureTrainerData==="function"?ensureTrainerData():null;
  const save=()=>{try{debouncedSave();}catch(e){}};
  const typePt=t=>(typeof TYPE_PT_LABEL!=="undefined"&&TYPE_PT_LABEL[t])||t||"Sem tipo";
  const pal=t=>{try{return trainerBadgePalette(t);}catch(e){return {main:"#84949d",dark:"#2b353b"};}};
  const ui={sel:"",tab:"ficha",pick:false,virt:{}};
  /* na mesa dá para ganhar insígnia de todas as 18 tipagens: um encaixe por tipo */
  const TYPES18=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const NAME_OF=ty=>window.hhBadgeArt?.NAMES?.[ty]||"Insígnia";
  const isPlaceholder=b=>!b.type&&!b.earned&&/^Ins[ií]gnia\s*\d*$/i.test(String(b.name||"").trim())&&!b.gym&&!b.leader&&!(b.team||[]).length&&!b.memo;
  function slotList(badges){const used=new Set(),out=[];
    for(const ty of TYPES18){let i=badges.findIndex((b,k)=>b.type===ty&&b.earned&&!used.has(k));if(i<0)i=badges.findIndex((b,k)=>b.type===ty&&!used.has(k));if(i>=0)used.add(i);out.push({key:"t:"+ty,type:ty,i:i>=0?i:null});}
    badges.forEach((b,k)=>{if(!used.has(k)&&!isPlaceholder(b))out.push({key:"i:"+b.id,type:b.type||"",i:k,extra:true});});return out;}
  const virt=ty=>ui.virt[ty]||(ui.virt[ty]={name:NAME_OF(ty),type:ty,earned:false,note:"",team:[],gym:"",leader:"",date:"",memo:"",city:"",virtual:true});
  function selected(){const t=T(),badges=(t.badges||[]).map(norm),slots=slotList(badges);const s=slots.find(x=>x.key===ui.sel)||slots[0];ui.sel=s.key;return {s,b:s.i!=null?badges[s.i]:virt(s.type),slots,badges};}
  /* insígnia ainda não registrada vira registro de verdade na primeira edição */
  function selForWrite(){const {s,b}=selected();if(!b.virtual)return b;const t=T();const nb={...b,id:(typeof uid==="function"?uid():Math.random().toString(36).slice(2,12))};delete nb.virtual;
    const ph=(t.badges||[]).findIndex(isPlaceholder);if(ph>=0)t.badges.splice(ph,1,nb);else t.badges.push(nb);delete ui.virt[s.type];ui.sel="t:"+s.type;return nb;}

  function caseCfg(){const t=T();const c=t.badgeCase=t.badgeCase&&typeof t.badgeCase==="object"?t.badgeCase:{};
    if(!MATS[c.mat])c.mat="couro";if(!HEX.test(c.color||""))c.color="#7a2e2a";if(!HEX.test(c.velvet||""))c.velvet="#5a1830";
    if(typeof c.title!=="string")c.title="";if(!SHINE[c.shine])c.shine="sim";return c;}
  function norm(b){if(!Array.isArray(b.team))b.team=[];b.team=b.team.filter(x=>x&&typeof x==="object").slice(0,6);
    for(const k of ["gym","leader","date","memo","city"])if(typeof b[k]!=="string")b[k]="";return b;}
  const allMons=()=>(typeof state!=="undefined"&&Array.isArray(state.pokemon)?state.pokemon:[]);
  const dexOf=p=>{try{return officialPokedexId(p)||0;}catch(e){return Number(p?.apiData?.pokemonId||0);}};
  function monImg(m){const p=allMons().find(x=>String(x.id)===String(m.pid));
    if(p){try{const u=displayPokemonImage(p);if(u)return u;}catch(e){}}
    if(m.img)return m.img;if(m.dex)return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${m.dex}.png`;return "";}
  function snap(p){let img="";try{img=displayPokemonImage(p)||"";}catch(e){}if(img.startsWith("data:"))img="";
    return {pid:String(p.id),name:String(p.name||"Pokémon").slice(0,40),dex:dexOf(p),lv:Number(p.level||1),type:p.type1||"",img};}
  const VD=b=>!!window.hhBadgeArt?.desperta?.(b);
  const art=(b,big)=>window.hhBadgeArt?`<img class="${big?"hbx-bigimg":"hbx-img"}${VD(b)?" vd":""}" src="${VD(b)?window.hhBadgeArt.verdadeira(b.type||"Normal"):window.hhBadgeArt.url(b.type||"Normal",!!b.earned)}" alt="" draggable="false">`:`<span class="hbx-fallback">★</span>`;
  const fmtDate=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||"");return m?`${m[3]}/${m[2]}/${m[1]}`:"";};

  /* ---------- montagem ---------- */
  function mount(){
    const page=$("#pageTrainer");if(!page||$("#hbxCase"))return !!$("#hbxCase");
    /* fica numa aba própria da página do Treinador ("Insígnias") */
    page.insertAdjacentHTML("beforeend",`<section class="hbx" id="hbxCase" aria-label="Estojo de Insígnias"></section>`);
    const root=$("#hbxCase");
    root.addEventListener("click",onClick);root.addEventListener("input",onInput);root.addEventListener("change",onInput);
    root.addEventListener("pointermove",onTilt);root.addEventListener("pointerleave",e=>{const c=e.target.closest?.(".hbx-big");if(c){c.style.removeProperty("--rx");c.style.removeProperty("--ry");}},true);
    try{new ResizeObserver(()=>{vis=root.clientWidth>0;if(vis&&(pend||root.dataset.cols&&Number(root.dataset.cols)!==colunas(root)))render(pend);}).observe(root);}catch(e){vis=true;}
    return true;
  }
  let typing=false,vis=false,pend=false;// o estojo só é desenhado quando a aba dele aparece
  /* no celular o estojo fica em pé, com 3 por fileira */
  const colunas=root=>{const w=root.clientWidth||innerWidth;return (innerWidth>860?w*.55:w)<480?3:6;};
  function render(force){
    const root=$("#hbxCase");if(!root||!T())return;
    if(!vis){pend=true;return;}pend=false;
    if(!force&&root.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
    const t=T(),c=caseCfg(),{b:selB,slots,badges}=selected();
    const earned=slots.filter(x=>x.i!=null&&badges[x.i].earned).length,total=Math.max(18,slots.length);
    const title=c.title||`Estojo de ${t.name||"Treinador"}`;
    const EA=window.hhEstojo,cols=colunas(root),art0=EA.monta({mat:c.mat,cor:c.color,veludo:c.velvet,cols,n:slots.length});root.dataset.cols=cols;
    let tray="";for(const [ix,sl] of slots.entries()){const b=sl.i!=null?badges[sl.i]:virt(sl.type);
      const p=pal(b.type);
      tray+=`<button type="button" class="hbx-slot ${b.earned?"won":"locked"} ${VD(b)?"true":""} ${sl.key===ui.sel?"sel":""} ${sl.extra?"extra":""}" data-hbx="sel" data-k="${E(sl.key)}" style="--tc:${p.main};--td:${p.dark};left:${art0.casas[ix][0]/art0.W*100}%;top:${art0.casas[ix][1]/art0.H*100}%" title="${E(b.name)} · ${E(typePt(b.type))}${b.earned?"":" (ainda não conquistada)"}">
        <i class="hbx-hole"></i>${art(b)}${b.earned&&c.shine==="sim"&&!VD(b)?`<i class="hbx-spark s1"></i><i class="hbx-spark s2"></i>`:""}
        <small>${E(b.name||"Insígnia")}</small>${b.team.length?`<em class="hbx-teamdot" title="Equipe registrada">${b.team.length}</em>`:""}</button>`;}
    root.dataset.mat=c.mat;root.dataset.open=c.open===false?"0":"1";root.dataset.shine=c.shine;
    root.style.setProperty("--case",c.color);root.style.setProperty("--velvet",c.velvet);
    root.innerHTML=`
      <header class="hbx-head">
        <div class="hbx-ttl"><span class="hbx-ico" aria-hidden="true">${window.hhIcons?.svg?.("medal",20)||"🏅"}</span><div><h2>Estojo de Insígnias</h2><small>Uma insígnia para cada uma das 18 tipagens. Clique para ver a ficha da vitória</small></div></div>
        <div class="hbx-prog" title="${earned} de ${total} conquistadas"><b>${earned}<i>/${total}</i></b><span class="hbx-pips">${slots.slice(0,18).map(x=>{const bb=x.i!=null?badges[x.i]:null;return `<i class="${bb&&bb.earned?"on":""}" style="--tc:${pal(x.type).main}" title="${E(typePt(x.type))}"></i>`;}).join("")}</span></div>
        <div class="hbx-acts"><button type="button" class="hbx-btn" data-hbx="toggle">${c.open===false?"Abrir":"Fechar"}</button><button type="button" class="hbx-btn ${ui.tab==="estilo"?"on":""}" data-hbx="tab" data-v="${ui.tab==="estilo"?"ficha":"estilo"}">${ui.tab==="estilo"?"Ver ficha":"Personalizar"}</button></div>
      </header>
      <div class="hbx-body">
        <div class="hbx-stage">
          <div class="hbx-sala" style="background-image:url(${EA.sala()})"><div class="hbx-box" style="--w:${art0.W};--h:${art0.H};--hf:${art0.HF}">
            <div class="hbx-forro" style="background-image:url(${art0.forro})" aria-hidden="true"></div>
            <div class="hbx-tray" style="background-image:url(${art0.bandeja})">${tray}<div class="hbx-plate"><span>${E(title)}</span></div>
            <button type="button" class="hbx-lid" data-hbx="toggle" style="background-image:url(${art0.tampa})" aria-label="${c.open===false?"Abrir":"Fechar"} o estojo"><i class="hbx-emblem" style="top:${art0.selo[1]/art0.H*100}%">${window.hhBadgeArt?`<img src="${window.hhBadgeArt.url((badges.find(b=>b.earned&&b.type)||{}).type||"Normal",true)}" alt="">`:"★"}</i><span class="hbx-engr" style="top:${art0.nome/art0.H*100}%">${E(title)}</span></button></div>
          </div></div>
          ${timelineHtml(badges)}
        </div>
        <aside class="hbx-side">${ui.tab==="estilo"?styleHtml(c,title):detailHtml(selB)}</aside>
      </div>
      ${ui.pick?pickerHtml(selB):""}`;
  }
  /* linha do tempo: as vitórias em ordem de data, com a equipe de cada uma */
  function timelineHtml(badges){
    const won=badges.map((b,i)=>({b,i})).filter(x=>x.b.earned).sort((x,y)=>(x.b.date||"9999").localeCompare(y.b.date||"9999")||x.i-y.i);
    if(!won.length)return `<div class="hbx-tl empty"><b>Linha do tempo</b><p>Quando vencer um ginásio, marque a insígnia como conquistada e registre a equipe. A história aparece aqui.</p></div>`;
    return `<div class="hbx-tl"><b>Linha do tempo das vitórias</b><ol>${won.map(({b,i},n)=>{const p=pal(b.type),mvp=b.team.find(m=>m.mvp);
      const key=(slotList(badges).find(x=>x.i===i)||{}).key||"";return `<li><button type="button" data-hbx="sel" data-k="${E(key)}" class="${key===ui.sel?"sel":""}" style="--tc:${p.main}"><span class="hbx-tln">${n+1}</span>${art(b)}<span class="hbx-tlc"><b>${E(b.name)}</b><small>${[fmtDate(b.date),b.gym||b.note,b.leader?`vs. ${b.leader}`:""].filter(Boolean).map(E).join(" · ")||"Sem detalhes ainda"}</small></span>
        <span class="hbx-tlteam">${b.team.slice(0,6).map(m=>{const im=monImg(m);return im?`<img class="${m.mvp?"mvp":""}" src="${E(im)}" alt="${E(m.name)}" title="${E(m.name)}${m.mvp?" (MVP)":""}" loading="lazy">`:"";}).join("")}</span></button></li>`;}).join("")}</ol></div>`;
  }
  function detailHtml(b){
    if(!b)return "";
    const p=pal(b.type);const mvp=b.team.find(m=>m.mvp);
    const team=[0,1,2,3,4,5].map(k=>{const m=b.team[k];if(!m)return `<button type="button" class="hbx-mon add" data-hbx="pick" title="Escolher Pokémon">+</button>`;
      const im=monImg(m);return `<div class="hbx-mon ${m.mvp?"mvp":""}"><button type="button" class="hbx-mvp" data-hbx="mvp" data-k="${k}" title="${m.mvp?"MVP da batalha":"Marcar como MVP"}">★</button>${im?`<img src="${E(im)}" alt="" loading="lazy">`:"<span>◓</span>"}<b>${E(m.name)}</b><small>Lv.${Number(m.lv||1)}</small><button type="button" class="hbx-x" data-hbx="unmon" data-k="${k}" title="Tirar">×</button></div>`;}).join("");
    return `<div class="hbx-card" style="--tc:${p.main};--td:${p.dark}">
      <div class="hbx-hero ${b.earned?"won":"locked"} ${VD(b)?"true":""}" style="background-image:url(${window.hhEstojo.palco(b.earned?p.main:"#5a5468")})">
        <div class="hbx-big ${b.earned?"won":""}" data-hbx="spin" title="Clique para girar · arraste para virar">${art(b,1)}<i class="hbx-glare"></i></div>
        ${VD(b)?`<span class="hbx-ribbon vd">Forma verdadeira</span>`:b.earned?(b.date?`<span class="hbx-ribbon">Conquistada em ${fmtDate(b.date)}</span>`:`<span class="hbx-ribbon">Conquistada</span>`):`<span class="hbx-lockmark">🔒 Ainda não conquistada</span>`}
      </div>
      <div class="hbx-nameblk"><input class="hbx-name" data-hbf="name" value="${E(b.name)}" maxlength="40" aria-label="Nome da insígnia"><span class="hbx-type">${E(typePt(b.type))}</span></div>
      <button type="button" class="hbx-won ${b.earned?"on":""}" data-hbx="earn">${b.earned?"✔ Conquistada · desmarcar":"🏅 Conquistar insígnia"}</button>
      ${b.earned?`<button type="button" class="hbx-vd ${VD(b)?"on":""}" data-hbx="verdadeira" title="Prêmio de quem vence o Líder no modo Implacável">${VD(b)?"Voltar para a forma selada":"Despertar a forma verdadeira"}<small>${VD(b)?"Vitória no Implacável":"Venceu o Líder no Implacável"}</small></button>`:""}
      <div class="hbx-fields">
        <label><span>Ginásio</span><input data-hbf="gym" value="${E(b.gym||b.note)}" maxlength="60" placeholder="Ex.: Ginásio de Altamuralha"></label>
        <label><span>Líder</span><input data-hbf="leader" value="${E(b.leader)}" maxlength="40" placeholder="Quem você venceu"></label>
        <label><span>Data</span><input type="date" data-hbf="date" value="${E(b.date)}"></label>
      </div>
      <div class="hbx-teamhead"><b>Equipe da vitória</b><small>${b.team.length}/6${mvp?` · MVP: ${E(mvp.name)}`:""}</small><button type="button" class="hbx-mini" data-hbx="useparty" title="Copiar a equipe atual">Usar equipe atual</button></div>
      <div class="hbx-team">${team}</div>
      <label class="hbx-memo"><span>Lembrança da batalha</span><textarea data-hbf="memo" maxlength="600" rows="3" placeholder="Como foi a luta, a jogada decisiva, o que o líder disse…">${E(b.memo)}</textarea></label>
      ${b.earned&&b.date?`<p class="hbx-stamp">Conquistada em ${fmtDate(b.date)}${b.leader?` contra ${E(b.leader)}`:""}.</p>`:""}
    </div>`;
  }
  function styleHtml(c,title){
    const sw=(cmd,list,cur)=>`<div class="hbx-sw">${list.map(x=>`<button type="button" class="${x===cur?"on":""}" style="--c:${x}" data-hbx="${cmd}" data-v="${x}" title="${x}"></button>`).join("")}<label class="hbx-pick" title="Outra cor"><input type="color" data-hbc="${cmd}" value="${cur}"><span>+</span></label></div>`;
    return `<div class="hbx-style">
      <b>Material</b><div class="hbx-chips">${Object.entries(MATS).map(([k,v])=>`<button type="button" class="${c.mat===k?"on":""}" data-hbx="mat" data-v="${k}"><i class="hbx-matsw m-${k}"></i>${v}</button>`).join("")}</div>
      <b>Cor do estojo</b>${sw("color",CASE_COLORS,c.color)}
      <b>Veludo</b>${sw("velvet",VELVETS,c.velvet)}
      <b>Gravação na tampa</b><input class="hbx-in" data-hbc="title" maxlength="36" value="${E(c.title)}" placeholder="${E(title)}">
      <b>Insígnias</b><div class="hbx-chips">${Object.entries(SHINE).map(([k,v])=>`<button type="button" class="${c.shine===k?"on":""}" data-hbx="shine" data-v="${k}">${v}</button>`).join("")}</div>
      <p class="hbx-tip">Para adicionar insígnias ou trocar o tipo delas, use Cartão › Editar dados.</p></div>`;
  }
  function pickerHtml(b){if(!b)return "";const ids=new Set(b.team.map(m=>m.pid));
    const mons=allMons().slice().sort((x,y)=>(x.storageGroup==="team"?0:1)-(y.storageGroup==="team"?0:1));
    return `<div class="hbx-modal" data-hbx="close"><div class="hbx-dlg" role="dialog" aria-label="Escolher Pokémon"><header><b>Quem lutou por ${E(b.name)}?</b><small>${b.team.length}/6 escolhidos</small><button type="button" data-hbx="close">✕</button></header>
      <div class="hbx-plist">${mons.map(p=>{let im="";try{im=displayPokemonImage(p);}catch(e){}const on=ids.has(String(p.id));return `<button type="button" class="${on?"on":""}" data-hbx="addmon" data-id="${E(p.id)}">${im?`<img src="${E(im)}" alt="" loading="lazy">`:"<span>◓</span>"}<b>${E(p.name||"Pokémon")}</b><small>Lv.${Number(p.level||1)}${p.storageGroup==="team"?" · Equipe":""}</small></button>`;}).join("")||"<p>Nenhum Pokémon na ficha.</p>"}</div>
      <footer><button type="button" class="hbx-btn" data-hbx="close">Pronto</button></footer></div></div>`;}

  /* ---------- interação ---------- */
  function syncOthers(){try{renderTrainerBadges();}catch(e){}try{renderTrainerSummary();}catch(e){}}
  function onClick(e){
    const el=e.target.closest("[data-hbx]");if(!el)return;const k=el.dataset.hbx,v=el.dataset.v,t=T(),c=caseCfg();const W=()=>selForWrite();let b;
    if(k==="close"&&el.classList.contains("hbx-modal")&&e.target!==el)return;
    switch(k){
      case "sel":ui.sel=el.dataset.k||"";ui.tab="ficha";sfx("select");if(c.open===false)c.open=true;break;
      case "toggle":c.open=c.open===false;sfx("select");save();break;
      case "tab":ui.tab=v;break;
      case "mat":c.mat=v;save();break;
      case "color":c.color=v;save();break;
      case "velvet":c.velvet=v;save();break;
      case "shine":c.shine=v;save();break;
      case "earn":b=W();b.earned=!b.earned;if(b.earned&&!b.date)b.date=new Date().toISOString().slice(0,10);save();syncOthers();sfx(b.earned?"page":"cancel");if(b.earned)celebrate();break;
      case "verdadeira":b=W();if(b.verdadeira)delete b.verdadeira;else{b.verdadeira=true;}save();syncOthers();sfx(b.verdadeira?"page":"cancel");if(b.verdadeira)cerimonia(b);break;
      case "spin":if(el.dataset.dragged)return;el.classList.remove("spin");void el.offsetWidth;el.classList.add("spin");sfx("select");return;
      case "pick":ui.pick=true;break;
      case "close":ui.pick=false;break;
      case "addmon":{b=W();const id=el.dataset.id,i=b.team.findIndex(m=>m.pid===id);if(i>=0)b.team.splice(i,1);else{if(b.team.length>=6){toastMsg("A equipe tem no máximo 6 Pokémon.");return;}const p=allMons().find(x=>String(x.id)===id);if(p)b.team.push(snap(p));}save();break;}
      case "unmon":b=W();b.team.splice(Number(el.dataset.k),1);save();break;
      case "mvp":{b=W();const i=Number(el.dataset.k),was=b.team[i]?.mvp;b.team.forEach(m=>delete m.mvp);if(b.team[i]&&!was)b.team[i].mvp=true;save();break;}
      case "useparty":{const team=allMons().filter(p=>(p.storageGroup||"team")==="team").slice(0,6);if(!team.length){toastMsg("Sua equipe está vazia.");return;}b=W();b.team=team.map(snap);save();sfx("page");break;}
      default:return;
    }
    render(true);
    if(k==="sel"&&innerWidth<=860)$("#hbxCase .hbx-side")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function onInput(e){
    const el=e.target;const t=T();if(!t)return;
    if(el.dataset.hbf){const was=selected().b.virtual,b=norm(selForWrite()),f=el.dataset.hbf;if(was)syncOthers();b[f]=String(el.value).slice(0,f==="memo"?600:60);
      if(f==="gym"&&b.note!==undefined&&!b.note)b.note=b[f];
      save();if(f==="name"){const s=$("#hbxCase .hbx-slot.sel small");if(s)s.textContent=b.name;if(e.type==="change")syncOthers();}
      if(f==="date"&&e.type==="change")render(true);return;}
    if(el.dataset.hbc){const c=caseCfg(),f=el.dataset.hbc;
      if(f==="title"){c.title=String(el.value).slice(0,36);save();const r=$("#hbxCase");r.querySelectorAll(".hbx-engr,.hbx-plate span").forEach(x=>x.textContent=c.title||`Estojo de ${t.name||"Treinador"}`);return;}
      if(HEX.test(el.value)){c[f]=el.value;$("#hbxCase").style.setProperty(f==="color"?"--case":"--velvet",el.value);save();if(e.type==="change")render(true);}}
  }
  let drag=null;
  document.addEventListener("pointerdown",e=>{const c=e.target.closest?.("#hbxCase .hbx-big");if(!c)return;drag={x:e.clientX,a:Number(c.dataset.rot||0),c,moved:false};});
  document.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4)drag.moved=true;const a=drag.a+dx*1.2;drag.c.dataset.rot=a;drag.c.style.setProperty("--spin",a+"deg");});
  document.addEventListener("pointerup",()=>{if(drag&&drag.moved){const c=drag.c;c.dataset.dragged="1";setTimeout(()=>{delete c.dataset.dragged;},50);}drag=null;});
  function onTilt(e){const c=e.target.closest?.(".hbx-big");if(!c)return;const r=c.getBoundingClientRect();
    c.style.setProperty("--ry",`${((e.clientX-r.left)/r.width-.5)*30}deg`);c.style.setProperty("--rx",`${-((e.clientY-r.top)/r.height-.5)*30}deg`);}
  function celebrate(){
    const b=selected().b;
    if(!reduce()){const ov=document.createElement("div");ov.className="hbx-win";ov.innerHTML=`<div class="hbx-wincard" style="--tc:${pal(b.type).main}"><i class="hbx-rays"></i>${art(b,1)}<small>NOVA INSÍGNIA!</small><b>${E(b.name)}</b></div>`;
      document.body.appendChild(ov);for(let i=0;i<40;i++){const c=document.createElement("i");c.className="hbx-cf";c.style.left=Math.random()*100+"vw";c.style.background=["#ffd23f","#fff","#9ff0b8","#9fd8ff",pal(b.type).main][i%5];c.style.animationDelay=Math.random()*.5+"s";c.style.setProperty("--r",(Math.random()*720-360)+"deg");ov.appendChild(c);}
      ov.addEventListener("click",()=>ov.remove());setTimeout(()=>ov.classList.add("out"),1900);setTimeout(()=>ov.remove(),2400);}
    celebrate2();}
  /* a moeda de mármore é o selo: treme, racha e estoura, e a relíquia aparece */
  function cerimonia(b){
    if(reduce()||!window.hhBadgeArt?.verdadeira)return;const t=b.type||"Normal",sel=window.hhBadgeArt.url(t,true),ver=window.hhBadgeArt.verdadeira(t);new Image().src=ver;
    document.querySelector(".hbx-desp")?.remove();const ov=document.createElement("div");ov.className="hbx-desp";ov.style.setProperty("--tc",pal(t).main);ov.style.setProperty("--td",pal(t).dark);
    const C=[[0,0,50,0,38,42,0,34],[50,0,100,0,100,30,62,38,38,42],[0,34,38,42,46,66,0,78],[62,38,100,30,100,74,64,62],[38,42,62,38,64,62,46,66],[0,78,46,66,52,100,0,100],[46,66,64,62,100,74,100,100,52,100]],V=[[-120,-130],[110,-140],[-170,10],[170,0],[20,-190],[-110,140],[120,150]];
    ov.innerHTML=`<div class="dp-luz"></div><div class="dp-moeda">${C.map((P,i)=>{const q=[];for(let k=0;k<P.length;k+=2)q.push(P[k]+"% "+P[k+1]+"%");return `<img src="${sel}" alt="" style="clip-path:polygon(${q.join(",")});--x:${V[i][0]}px;--y:${V[i][1]}px;--g:${(i%2?1:-1)*(80+i*20)}deg">`;}).join("")}<svg viewBox="0 0 48 44" shape-rendering="crispEdges" aria-hidden="true"><path d="M24 0V4H22V8H20V12H18V18H8V16H0M18 18H24V16H30V14H38V12H48M18 18V22H20V26H22V29H12V32H4V34H0M22 29H26V28H31V26H30V20H30V16M31 26H38V29H44V32H48M22 29V34H24V40H25V44"/></svg></div>
      <img class="dp-rel" src="${ver}" alt=""><div class="dp-txt"><small>FORMA VERDADEIRA</small><b>${E(b.name||"Insígnia")}</b></div>`;
    document.body.appendChild(ov);const R=setTimeout(()=>{const l=ov.querySelector(".dp-luz");for(let i=0;i<26;i++){const s=document.createElement("i"),a=i/26*6.283+Math.random()*.3,d=150+Math.random()*190;s.style.cssText=`--x:${Math.round(Math.cos(a)*d)}px;--y:${Math.round(Math.sin(a)*d)}px;--s:${[4,6,8][i%3]}px;--c:${["#fff",pal(t).main,"#ffe27a"][i%3]}`;l.appendChild(s);}try{sfx("level");}catch(e){}},1500);
    const fim=()=>{clearTimeout(R);ov.classList.add("out");setTimeout(()=>ov.remove(),420);};ov.addEventListener("click",fim);setTimeout(fim,5200);
  }
  function celebrate2(){requestAnimationFrame(()=>{const big=$("#hbxCase .hbx-big");if(!big)return;big.classList.add("spin");
    for(let i=0;i<14;i++){const s=document.createElement("i");s.className="hbx-conf";s.style.setProperty("--a",`${i*360/14}deg`);s.style.setProperty("--d",`${50+Math.random()*40}px`);s.style.background=["#ffd23f","#fff","#9ff0b8","#9fd8ff"][i%4];big.appendChild(s);setTimeout(()=>s.remove(),900);}});}
  function toastMsg(m){try{showToast(m);}catch(e){}}

  /* ---------- ciclo ---------- */
  let q=0;const schedule=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;if(mount())render();});};
  function boot(){if(mount())render(true);
    const grid=$("#trainerBadgeGrid");if(grid)new MutationObserver(schedule).observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
    document.addEventListener("hh:render",schedule);
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ui.pick){ui.pick=false;render(true);}});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
  window.hhBadgeCase={cerimonia,render:()=>render(true),get ui(){return ui;}};
})();
