/* ============================================================
   V7 — Temas de jogos e protagonistas
   • Estampa de fundo em pixel art própria de cada tema
     (chamas, folhas, ondas, joias, sol, lua, espadas…).
   • Papel das janelas um pouco mais tingido nos temas de jogo
     e de protagonista (data-theme-group no <html>).
   • Seletor de temas com grupos, gerações, filtros e busca.
   Os dados dos temas ficam em THEMES/THEME_META (app-core.js).
   ============================================================ */
(function(){
  "use strict";
  if(typeof THEMES==="undefined"||typeof state==="undefined")return;
  const root=document.documentElement;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
  const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();

  /* ---------- Estampas 16×16 em pixel art (V8, desenhadas no Pixelwright) ----------
     Cada letra é um tom: o = contorno, s = sombra, m = meio, l = luz, h = brilho.
     Os tons viram camadas translúcidas, então a estampa pega a cor de qualquer tema. */
  const MOTIF={
"flame": [
"........o.......",
"...o...omo..o...",
"..omo.ommo.olo..",
"...o..ommmo.o...",
".....ommmmmomo..",
"...ooommlmmmmo..",
"..ommomlllmmmo..",
"..ommmmlllmmmmo.",
".osssssllllssso.",
".osssslhhllssso.",
".osssllhhllssso.",
"..ossllhhllsso..",
"..ossslhhlssso..",
"..ossssllsssso..",
"...oossssssoo...",
".....oooooo....."
],
"leaf": [
".............o..",
"..........ooolo.",
".......ooolllso.",
"......olllllsmo.",
".....ollslmsmo..",
"....ollllssmmo..",
"...ollslmmssmo..",
"..ollllsmsmsso..",
"..olslmsssmmso..",
"..olmssmmssso...",
".olmmmssmmso....",
".ommmsmssso.....",
".ommsmmsso......",
"..osmmsoo.......",
".osoooo.........",
"oso............."
],
"wave": [
"................",
"......oooo......",
"....oohhhhoo....",
"...ohhlllllho...",
"..ohllmmmmllho..",
"..ohlmoooomlo...",
".ohlmo.olo.o....",
".ohlmo.ohho.....",
"ohllmo..oo...o..",
"ohlmmmo.....oho.",
"ohlmmmmooooohlho",
"ohllmmmmmmmmllmo",
".ohhllmmmmllhmo.",
"..oohhhhhhhhmo..",
"....oooooooo....",
"................"
],
"gem": [
".............oo.",
"....ooooooooohlo",
"...ohhhhllllooo.",
"..ohhhhllllmmo..",
".ohhhhhllllmmmo.",
"ohhhhhllllmmmmmo",
".ooooooooooooooo",
".ollllmmmmsssso.",
"..ollllmmsssso..",
"...olllmmssso...",
"...olllmmsso....",
"....ollmmsso....",
".....olmmso.....",
"......olso......",
".......oo.......",
"................"
],
"pearl": [
"..............o.",
"......oooo...olo",
"....oohhhlooolhl",
"...ohhhllllloolo",
"..ohhhlllllmmoo.",
"..ohhhhlllmmmo..",
".ohllhhllmmmmmo.",
".olllllmmmmmmmo.",
".ollllmmmmmmmso.",
".olllmmmmmmssso.",
".olmmmmmmmslsso.",
"..ommmmmmslsso..",
"..ommmmsssssso..",
"...ommsssssso...",
"....oossssoo....",
"......oooo......"
],
"star": [
"................",
"................",
".......oo.......",
"......ohlo......",
"......ohlo......",
".ooooohhllooooo.",
"omllllhhllmmmmmo",
".ommmllhlmmmmmo.",
"..oommmmmmmmoo..",
"....ommmssso....",
"....ommmssso....",
"....ommmssso....",
"...ommmoossso...",
"...omoo..ooso...",
"....o......o....",
"................"
],
"feather": [
".............o..",
"..........ooomo.",
".........ollmso.",
"........ollmso..",
".......ollmsmo..",
"......olmmomo...",
".....olmmmsmo...",
"....olmmosmo....",
"...olmmssmo.....",
"..olmmommo......",
"..ommsmmo.......",
"..ommsmo........",
"...osoo.........",
"..oso...........",
".oso............",
"oso............."
],
"moon": [
"......oo........",
"....oohho...l...",
"...ohhho...lhl..",
"..ohhho.....l...",
".ohhhlo.........",
".ohlllo.........",
"ohllllo.........",
"olllllo.........",
"ollllmmo........",
"olllmmmmoo...l..",
".ommmmmmmmoolhl.",
".ommmmmmssssslo.",
"..ommmmsssssso..",
"...ommsssssso...",
"....oossssoo....",
"......oooo......"
],
"sun": [
".......o........",
"......omo.......",
"...o..olo...o...",
"..omo.oooo.omo..",
"...o.ohhllo.o...",
"....ohllllmo....",
"...ohlhhlmmmo...",
".ooollhhmmmmooo.",
"omlollmmmmmsolmo",
".ooolmmmmsssooo.",
"....ommmssso....",
"...o.omssso.o...",
"..omo.oooo.omo..",
"...o...olo..o...",
".......omo......",
"........o......."
],
"sword": [
"...............o",
".............ool",
"............ohho",
"...........ohlmo",
"..........ohlmo.",
".........ohlmo..",
"........ohlmo...",
".......ohlmo....",
"..o...ohlmo.....",
".oho.ohlmo......",
"..olohlmo.......",
"...ollmo........",
"...oslo.........",
"..osooso........",
"ooso..o.........",
"mso............."
],
"shield": [
"..oooooooooooo..",
".ohhhhhlllllmmo.",
".ohhhhlllllmmmo.",
".ohhhlllllmmmmo.",
".ohhlssssssmmmo.",
".olllsllllsmmmo.",
".olllsllllsmmso.",
".olllsllllsmsso.",
".ollmsllllsssso.",
"..ommmsllsssso..",
"...ommmssssso...",
"....ommsssso....",
".....osssso.....",
"......osso......",
".......oo.......",
"................"
],
"snowflake": [
".......o........",
".....oohoo......",
"....oloholo.....",
"..o..olhlo..o...",
".olo..oho..olo..",
"..oloomhmoolo...",
".omohloholhomoo.",
"ohhhhhhhhhhhhhho",
".omohloholhomoo.",
"..oloomhmoolo...",
".olo..oho..olo..",
"..o..olhlo..o...",
"....oloholo.....",
".....oohoo......",
".......o........",
"................"
],
"yinyang": [
".......oo.......",
"....ooollooo....",
"...ollllllsso...",
"..ollllllllsso..",
".ollllhssllssso.",
".olllhlssllssso.",
".olllllllllssso.",
"olllllllllssssso",
"olllllssssssssso",
".olllssssssssso.",
".olllssllssssso.",
".olllssllssssso.",
"..ollsssssssso..",
"...ollsssssso...",
"....ooossooo....",
".......oo......."
],
"xy": [
"................",
"................",
".oo...oo.oo...oo",
"ohlo.olmohlo.olm",
".ohlolmo.ohlolmo",
"..ohlmo...ohlmo.",
"..olmlo....olmo.",
".olmohlo...olmo.",
"olmo.ohlo..olmo.",
".oo...oo...olmo.",
"...........olmo.",
"...........olmo.",
"...........olmo.",
"............oo..",
"................",
"................"
],
"heart": [
"................",
"....oo....oo....",
"..oohloooohloo..",
".ohhlllmhhlllmo.",
".ohlhlmmhlllmmo.",
"olllhhmlllmmmmso",
"ollmmmmllmmmmsso",
".ommmmmmmmsssso.",
".ommmmmmmmsssso.",
"..oommmmmmssoo..",
"....ommmmmso....",
".....ommmmo.....",
".....ommmmo.....",
"......ommo......",
".......oo.......",
"................"
],
"cap": [
"................",
"................",
".....oooooo.....",
"....ohhhlllo....",
"...ohhhhhhlmo...",
"..ohhlhoohmmmo..",
".ohlllhhhhmmmmo.",
".olllllmmmmmmsoo",
"ollllllllllsssss",
"ommmmmmmmmmsssss",
".ooooooooooooooo",
"................",
"................",
"................",
"................",
"................"
],
"hex": [
"...oooo.........",
"..ohhllo........",
".ohhlllmo.....l.",
".ollllmmo.......",
"olllmmmmmo......",
"ollmmmmsso......",
".ommmmsso.......",
".ommsssso.ooo...",
"..osssso.ohhlo..",
"...oooo.ohlllmo.",
".......ohlllmmmo",
".......ollmmmmso",
".......olmmmmsso",
"..m.....ommssso.",
".........ossso..",
"..........ooo..."
],
"orange": [
".........ooo....",
"........olllo...",
"......oolmlllo..",
"....oohhslllo...",
"...ohhhlslllo...",
"..ohslllsllmso..",
"..ohlsllsmmsmo..",
".ohlllslsmsmmmo.",
".olllllhhsmmmso.",
".olsssshhssssso.",
".ollmmmssssssso.",
"..ommmsmssssso..",
"..ommsmmssssso..",
"...osmssssssso..",
"....oossssooo...",
"......oooo......"
],
"grape": [
"........ooooo...",
".......osllllo..",
".......osllllo..",
"...ooooosollo...",
"..ohllmosllo....",
"..olhmmhhmmmo...",
"..olmmslmmsso...",
"..ommsslmssho...",
"...oohhlmohlmo..",
"....ollmmllmmso.",
"....ommmslmmsso.",
".....osshllsso..",
"......ohhmmoo...",
"......olmmso....",
".......omsso....",
"........ooo....."
],
"sparkle": [
"................",
"......l.........",
"......l.........",
"......l......l..",
"......l.........",
".....mhm........",
".llllhhhllll....",
".....mhm........",
"......l.........",
"......l.........",
"......l.....l...",
"......l....mhm..",
"..........lhhhl.",
"..m........mhm..",
"............l...",
"................"
],
"zigzag": [
"........ohhlmmo.",
".......ohhllmo..",
"......ohhllmo...",
"......ohhlmmo...",
".....ohhlmmo....",
"....olhhmmooo...",
"....ollmmmmmmo..",
"...ollmmmmmmo...",
"..ollmmmmmmo....",
"...oooommmo.....",
"......ommo......",
".....ommso......",
".....omso.......",
".....oso........",
"....omo.........",
".....o.........."
],
"film": [
"................",
"oooooooooooooooo",
"mhmmhmmhmmhmmhmm",
"mmmmmmmmmmmmmmmm",
"ssssssssssssssss",
"shhhhhhsshhhhhhs",
"sllllllsslllllls",
"sllllllsslllllls",
"sllllllsslllllls",
"sllllllsslllllls",
"sllllllsslllllls",
"ssssssssssssssss",
"mmmmmmmmmmmmmmmm",
"mhmmhmmhmmhmmhmm",
"oooooooooooooooo",
"................"
],
"flower": [
"................",
"......oooo......",
".....ohlllo.....",
"....oollmmoo....",
"..oohllmmmhloo..",
".ohlllmmshllmmo.",
".ollmmmssllmmmo.",
".olmmmshhsmmmso.",
"..omssshsslsso..",
"...ohllssllmo...",
"..olllmmllmmmo..",
"..olmmmsmmmsso..",
"...ommssmmsso...",
"....oooooooo....",
"................",
"................"
],
"bow": [
"................",
"....o......o....",
"..oohoo..oohoo..",
".ohlllloohllllo.",
"ohlllmhhhhllmmmo",
"ollsssllllsssmmo",
"olmsssllllsssmso",
"ommmmsllllmmssso",
".ommssllllmssso.",
"..oosommssosoo..",
"....oomossoo....",
"....ommoosso....",
"....ommoosso....",
"...ommo.ossso...",
"....oo...ooo....",
"................"
],
"compass": [
".....oooooo.....",
"....ommmmmmo....",
"...ommmssmmmo...",
"..olmssssssmmo..",
".ommssshhsssmmo.",
"ommsssshhssssmmo",
"ommsssshhssssmmo",
"omssmmmoommmssmo",
"omssmmmoommmssmo",
"ommssssllssssmmo",
"ommssssllssssmmo",
".ommsssllsssmmo.",
"..ommssssssmmo..",
"...ommmssmmmo...",
"....ommmmmmo....",
".....oooooo....."
],
"ball": [
".....oooooo.....",
"....ohhhlllo....",
"...ohhhlllllo...",
"..ohhllllllllo..",
".ohhllllllllmmo.",
"ohhlllllllmmmmmo",
"ollllloooommmmmo",
".oooooohhoooooo.",
".oooooohhoooooo.",
"ommmmmoooossssso",
"ommmmmmmssssssso",
".ommmmmssssssso.",
"..ommsssssssso..",
"...osssssssso...",
"....osssssso....",
".....oooooo....."
]
};
  const TONES={
    dark:{o:["#000000",.20],s:["#ffffff",.04],m:["#ffffff",.085],l:["#ffffff",.13],h:["#ffffff",.21]},
    light:{o:["#000000",.13],s:["#000000",.085],m:["#000000",.055],l:["#000000",.03],h:["#ffffff",.55]}
  };
  const cache={};
  function motifUrl(name,{boost=1,light=false}={}){
    const rows=MOTIF[name];if(!rows)return "";
    const key=name+"|"+boost+"|"+light;if(cache[key])return cache[key];
    const paths={};
    rows.forEach((row,y)=>{let x=0;while(x<16){const t=row[x];if(t==="."){x++;continue;}let w=1;while(x+w<16&&row[x+w]===t)w++;paths[t]=(paths[t]||"")+`M${x} ${y}h${w}v1h-${w}z`;x+=w;}});
    const T=TONES[light?"light":"dark"];
    const body=Object.entries(paths).map(([t,d])=>`<path fill='${T[t][0]}' fill-opacity='${Math.min(.9,T[t][1]*boost).toFixed(3)}' d='${d}'/>`).join("");
    // bloco 32×32 em meia-gota: a estampa no canto e de novo no meio, com respiro entre elas
    const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 32 32' shape-rendering='crispEdges'><g>${body}</g><g transform='translate(16 16)'>${body}</g></svg>`;
    return cache[key]=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }
  function isLight(hex){const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||"").trim());if(!m)return false;const n=parseInt(m[1],16);return (0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))/255>.62;}
  window.hhThemeMotif=motifUrl;
  /* ---------- Efeitos em pixel no fundo (V8) ----------
     Partículas leves que passam devagar por trás da ficha: brasas sobem nos temas de fogo,
     neve cai, bolhas sobem do mar, pétalas e folhas descem, brilhos piscam nos de joia e estrela. */
  const FX_OF={flame:"ember",snowflake:"snow",wave:"bubble",leaf:"petal",flower:"petal",feather:"petal",grape:"petal",orange:"petal",bow:"petal",
    gem:"sparkle",pearl:"sparkle",star:"sparkle",sparkle:"sparkle",moon:"sparkle",sun:"sparkle",xy:"sparkle",hex:"sparkle",compass:"sparkle",heart:"sparkle",
    zigzag:"spark",sword:"dust",shield:"dust",cap:"dust",film:"dust",yinyang:"dust",ball:"dust"};
  const FX_SHAPES={
    ember:[["#ffd36b",.55,[[0,0],[1,0],[0,1],[1,1]]],["#ff7a3c",.4,[[0,2],[1,3]]]],
    snow:[["#ffffff",.5,[[1,0],[0,1],[1,1],[2,1],[1,2]]]],
    bubble:[["#ffffff",.35,[[1,0],[2,0],[0,1],[3,1],[0,2],[3,2],[1,3],[2,3]]],["#ffffff",.55,[[1,1]]]],
    petal:[["#ffffff",.32,[[0,0],[1,0],[1,1],[2,1]]],["#ffffff",.18,[[2,2]]]],
    sparkle:[["#ffffff",.5,[[2,0],[2,1],[0,2],[1,2],[2,2],[3,2],[4,2],[2,3],[2,4]]]],
    spark:[["#fff2a0",.5,[[2,0],[1,1],[2,1],[0,2],[1,2],[2,3],[1,4]]]],
    dust:[["#ffffff",.28,[[0,0],[1,0],[0,1],[1,1]]]]
  };
  const FX_SPOTS=[[6,4],[40,10],[22,26],[54,34],[12,46],[34,52],[48,58],[2,30]];
  function fxUrl(kind){
    const sh=FX_SHAPES[kind];if(!sh)return "";
    const key="fx|"+kind;if(cache[key])return cache[key];
    let body="";
    FX_SPOTS.forEach(([x,y],i)=>{if(kind!=="sparkle"&&kind!=="dust"&&i%3===2)return;sh.forEach(([col,op,px])=>{const o=(op*(i%2?.7:1)).toFixed(2);body+=`<g fill='${col}' fill-opacity='${o}'>`+px.map(([a,b])=>`<rect x='${x+a}' y='${y+b}' width='1' height='1'/>`).join("")+"</g>";});});
    const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256' viewBox='0 0 64 64' shape-rendering='crispEdges'>${body}</svg>`;
    return cache[key]=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }


  /* ---------- Peles por geração ---------- */
  const SKIN_BY_GEN={1:"kanto",2:"johto",3:"hoenn",4:"sinnoh",5:"unova",6:"kalos",7:"alola",8:"galar",9:"paldea"};
  function skinOf(key,theme){
    if(theme.special||!["game","hero"].includes(theme.group))return "";
    if(theme.skin)return theme.skin;
    if(theme.gen===10)return key==="za"?"lumiose":"hisui";
    return SKIN_BY_GEN[theme.gen]||"";
  }
  window.hhThemeSkin=skinOf;

  /* ---------- Aplicação ---------- */
  /* trocar o tema mexe em vários lugares seguidos: a estampa é refeita uma vez, antes de a tela pintar */
  let marcado=false;function depois(){if(marcado)return;marcado=true;queueMicrotask(()=>{marcado=false;decorate();});}
  const fundos=new Map();
  function fundo(){const k=[state.theme,root.dataset.clScheme,root.dataset.sheetMode,root.dataset.theme].join("|");if(!fundos.has(k))fundos.set(k,getComputedStyle(root).getPropertyValue("--bg"));return fundos.get(k);}
  function decorate(){
    const key=state.theme,theme=THEMES[key]||{};
    root.dataset.themeGroup=theme.group||"classic";
    // Pele da geração: molduras, faixas, retrato e cenário inspirados na interface dos jogos.
    const skin=skinOf(key,theme);
    if(skin)root.dataset.themeSkin=skin;else delete root.dataset.themeSkin;
    // os temas especiais têm fundo próprio em special-themes-v6.css
    if(theme.motif&&!theme.special){root.style.setProperty("--cl-ball",motifUrl(theme.motif,{light:isLight(fundo())}));root.dataset.motif=theme.motif;const fk=FX_OF[theme.motif]||"dust";root.dataset.fx=fk;root.style.setProperty("--cl-fx",fxUrl(fk));}
    else{root.style.removeProperty("--cl-ball");root.style.removeProperty("--cl-fx");delete root.dataset.motif;delete root.dataset.fx;}
  }
  if(typeof window.applyTheme==="function"){
    const original=window.applyTheme;
    window.applyTheme=function(){const r=original.apply(this,arguments);depois();return r;};
  }
  decorate();
  // o tom da estampa acompanha o fundo quando o modo claro/escuro muda
  try{new MutationObserver(depois).observe(root,{attributes:true,attributeFilter:["data-cl-scheme"]});}catch(e){}

  /* ---------- Seletor ---------- */
  const GROUPS=[["all","Todos"],["game","Jogos"],["hero","Protagonistas"],["classic","Clássicos"],["special","Especiais"]];
  const GEN_LABEL=g=>g===10?"Legends":g?`Geração ${["","I","II","III","IV","V","VI","VII","VIII","IX"][g]}`:"";
  const REGION={1:"Kanto",2:"Johto",3:"Hoenn",4:"Sinnoh",5:"Unova",6:"Kalos",7:"Alola",8:"Galar",9:"Paldea",10:"Hisui · Lumiose"};
  let filter="all",query="";
  try{filter=localStorage.getItem("hh_theme_filter")||"all";}catch(e){}

  function card(key,theme,active){
    const v=theme.vars||{},meta=(typeof THEME_META!=="undefined"&&THEME_META[key])||{};
    const motif=theme.motif?motifUrl(theme.motif,{boost:2.2,light:isLight(v["--bg"])}):"";
    const special=theme.special;
    return `<button type="button" class="theme-option ap-theme th7-card${special?` ap-special sp-${esc(key)}`:""}${active?" active":""}" data-theme="${esc(key)}" aria-pressed="${active}"
        style="--p-bg:${esc(v["--bg"])};--p-bg2:${esc(v["--bg2"])};--p-panel:${esc(v["--panel"])};--p-panel2:${esc(v["--panel2"])};--p-line:${esc(v["--line"])};--p-text:${esc(v["--text"])};--p-muted:${esc(v["--muted"])};--p-a:${esc(v["--accent"])};--p-b:${esc(v["--accent2"])}${motif?`;--p-motif:${esc(motif)}`:""}">
      ${special?`<span class="ap-preview ap-sp-preview" aria-hidden="true"><i class="sp-a"></i><i class="sp-b"></i><i class="sp-c"></i><i class="sp-d"></i></span>`:
      `<span class="ap-preview th7-preview" aria-hidden="true">
        <i class="ap-bar"><i></i><i></i><i></i></i>
        <i class="ap-body"><i class="ap-mon"><i></i></i><i class="ap-lines"><i></i><i></i><i class="short"></i><i class="chip"></i></i></i>
      </span>`}
      <span class="ap-name"><b>${esc(theme.label)}${special?" <em>ESPECIAL</em>":""}</b><small>${esc(meta.description||"")}</small></span>
      <span class="ap-check" aria-hidden="true">✓</span>
    </button>`;
  }
  function render(){
    const grid=document.getElementById("themeGrid");if(!grid||!document.getElementById("themeModal")?.classList.contains("open"))return;
    const all=Object.entries(THEMES).map(([k,t])=>[k,{...t,group:t.special?"special":(t.group||"classic")}]);
    const q=norm(query);
    const match=([k,t])=>(filter==="all"||t.group===filter)&&(!q||norm(t.label+" "+(THEME_META[k]?.description||"")+" "+(REGION[t.gen]||"")+" "+GEN_LABEL(t.gen)).includes(q));
    const list=all.filter(match);
    const counts=Object.fromEntries(GROUPS.map(([g])=>[g,g==="all"?all.length:all.filter(([,t])=>t.group===g).length]));
    let fxOff=false;try{fxOff=localStorage.getItem("hh_fx_off")==="1";}catch(e){}
    const cur=THEMES[state.theme];
    let html=`<div class="th7-tools">
      <div class="th7-current"><span>Tema atual</span><b>${esc(cur?.label||"Padrão")}</b></div>
      <label class="th7-search"><span aria-hidden="true">⌕</span><input type="search" id="th7Search" placeholder="Buscar tema, jogo, região…" value="${esc(query)}" autocomplete="off" aria-label="Buscar tema"></label>
      <div class="th7-filters" role="tablist" aria-label="Grupos de temas">${GROUPS.map(([g,l])=>`<button type="button" role="tab" class="th7-filter${filter===g?" on":""}" data-th7-filter="${g}" aria-selected="${filter===g}">${l}<small>${counts[g]}</small></button>`).join("")}</div>
    </div>`;
    if(!list.length)html+=`<p class="th7-empty">Nenhum tema encontrado para “${esc(query)}”.</p>`;
    const order=["game","hero","classic","special"];
    const titles={game:["🎮","Jogos","Uma paleta e estampa para cada versão"],hero:["🧢","Protagonistas","As cores da roupa de cada protagonista"],classic:["◓","Clássicos","Os temas de sempre da ficha"],special:["✨","Especiais","Com animações e enfeites exclusivos"]};
    for(const g of order){
      const items=list.filter(([,t])=>t.group===g);if(!items.length)continue;
      const [ico,title,sub]=titles[g];
      html+=`<div class="th7-section"><b>${ico} ${title}</b><small>${sub}</small>${g==="special"?`<label class="ap-fx-toggle"><input type="checkbox" id="apFxToggle"${fxOff?"":" checked"}> Efeitos animados</label>`:""}</div>`;
      if(g==="game"||g==="hero"){
        const gens=[...new Set(items.map(([,t])=>t.gen||0))].sort((a,b)=>a-b);
        for(const gen of gens){
          html+=`<div class="th7-gen"><span>${esc(GEN_LABEL(gen))}</span><small>${esc(REGION[gen]||"")}</small></div>`;
          html+=items.filter(([,t])=>(t.gen||0)===gen).map(([k,t])=>card(k,t,state.theme===k)).join("");
        }
      }else html+=items.map(([k,t])=>card(k,t,state.theme===k)).join("");
    }
    grid.innerHTML=html;
    grid.classList.add("th7-grid");
  }
  window.renderThemeOptions=render;
  document.addEventListener("click",e=>{
    const f=e.target.closest("[data-th7-filter]");if(!f)return;
    filter=f.dataset.th7Filter;try{localStorage.setItem("hh_theme_filter",filter);}catch(err){}
    render();
  });
  document.addEventListener("input",e=>{
    if(e.target.id!=="th7Search")return;
    query=e.target.value;const pos=e.target.selectionStart;
    render();
    const input=document.getElementById("th7Search");if(input){input.focus();try{input.setSelectionRange(pos,pos);}catch(err){}}
  });
  try{render();}catch(e){}
})();
