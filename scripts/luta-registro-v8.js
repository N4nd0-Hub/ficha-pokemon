/* =========================================================================
   Registro da luta, último golpe, espectador e reações — V8
   Só monta dados e HTML; quem manda na luta é scripts/arena-online-v7.js.
   hhLuta.anota(B,ev,ctx)  guarda golpes e placar de cada evento
   hhLuta.ultimo/registro/espectador/reacoes/destaques  → HTML
   hhLuta.pacote(B) / hhLuta.recebe(B,p)  → histórico para quem chega no meio
   ========================================================================= */
(root=>{
  "use strict";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const base=s=>String(s||"").slice(0,2),num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d,nf=n=>num(n).toLocaleString("pt-BR");
  /* ---------- pixel art: só o miolo é desenhado, o contorno sai sozinho ---------- */
  const COR={w:"#fffdf3",s:"#f4b98a",d:"#d48a5c",r:"#e0394a",R:"#a01e34",o:"#ff8a2a",y:"#ffd23f",Y:"#fff4b0",b:"#4aa8f0",B:"#bfe6ff",g:"#4cc46a",p:"#9a6be8",k:"#3a4056",n:"#b8bfd2"};
  const ARTE={
    palmas:["......y..y....","...y..y..y..y.","....y.......y.","..............",".....ss.......","....sss.ss....","...ssssssss...","..sssdsssss...","..ssdsdssss...","..sssdsdss....","...sssdsss....","....sssss.....","....www.......","...www........"],
    palmas2:["..............","..............","....ss........","...sss........","..sss....ss...","..sss...sss...",".ssss..ssss...",".sssd..dsss...",".sssd..dsss...","..sss..sss....","..sss..sss....","...ss..ss.....","...ww..ww.....","...ww..ww....."],
    fogo:["......r.......","......rr......",".....rrr......",".....rrrr.r...","...r.rrorrr...","..rrrrooorrr..","..rrroooorrr..","..rroooyoorr..","..rrooyyyorr..","..rrooyYyorr..","...rroyYyrr...","....rryyrr....","..............",".............."],
    fogo2:["..............",".......r......","......rr......","...r.rrrr.....","...rrrorrr....","..rrroorrrr...","..rrooooorr...","..rroyyoorr...","..rroyYyorr...","..rrooYyorr...","...rroyyrr....","....rryyr.....","..............",".............."],
    forca:["..............","....sss.......","...sssss......","...sddss......","...ss.........","...ss..ssss...","..sss.ssssss..","..ssssssssss..","..sssssdssss..","..sssssssddr..","...sssssssrr..","....sssssrr...","..............",".............."],
    choro:["..............","......b.......",".....bbb......",".....bbb......","....bBbbb.....","...bBBbbbb....","...bBbbbbb....","...bBbbbbb..b.","...bbbbbbb.bbb","....bbbbb..bBb",".....bbb...bbb","..............",".............."],
    raio:["..............","......yyyy....",".....yyyy.....","....yyyy......","...yYYyyyy....","..yYYYyyy.....","......yy......",".....yy.......","....yy........","....y.........","..............","..............",".............."],
    coracao:["..............","..............","...rr...rr....","..rrrr.rrrr...",".rwwrrrrrrrr..",".rwrrrrrrrrr..",".rrrrrrrrrrR..","..rrrrrrrrR...","...rrrrrrR....","....rrrrR.....",".....rrR......","......R.......","..............",".............."],
    estrela:["......y.......","......y.......",".....yYy......",".....yYy......",".yyyyYYyyyyy..","..yyYYYyyyy...","...yyYyyyy....","....yyyyy.....","...yyyyyyy....","...yyy.yyy....","..yyy...yyy...","..y.......y...","..............",".............."],
    /* registro */
    golpe:["........","......ww",".....ww.",".k..ww..",".kkww...","..kk....",".d.kk...","d......."],dano:["y..y..y.",".y.o.y..","..ooo...","yoowooy.","..ooo...",".y.o.y..","y..y..y.","........"],cura:["........","..ggg...","..ggg...","ggggggg.","ggggggg.","..ggg...","..ggg...","........"],
    sobe:["...o....","..ooo...",".ooooo..","ooooooo.","..ooo...","..ooo...","..ooo...","........"],desce:["..bbb...","..bbb...","..bbb...","bbbbbbb.",".bbbbb..","..bbb...","...b....","........"],cai:["rr...rr.",".rr.rr..","..rrr...","..rrr...",".rr.rr..","rr...rr.","........","........"],
    troca:["..b.....",".bb.....","bbbbbbb.",".bb.....","....yy..","yyyyyyy.","....yy..","....y..."],estado:["..ppp...",".ppppp..","pppwppp.","pppwppp.","pppwppp.",".ppppp..","..ppp...","........"],campo:["........","..www...",".wwwww..","wwwwwww.","nnnnnnn.",".b..b...","b..b....","........"],hab:["...y....","...y....","..yYy...","yyYYYyy.","..yYy...","...y....","...y....","........"],
    olho:["........","..www...",".wwwww..","wwbkbww.","wwbkbww.",".wwwww..","..www...","........"],fala:["wwwwwww.","wnwnwnw.","wwwwwww.","wwwwwww.","..ww....","..w.....","........","........"],mudo:["r..w....",".rww....","wwrw....","wwwr....","wwwwr...",".www.r..","...w..r.","........"],misterio:["...rrrr...","..rrrrrr..",".rrwrrrrr.",".rrrrrrrr.",".kkkwwkkk.",".wwwwwwww.",".wwwwwwnn.","..wwwwnn..","...nnnn..."],taca:["yyyyyyy.","yYyyyyy.",".yYyyy..","..yyy...","...y....","...y....","..yyy...","........"]
  };
  const LETRA={G:["111","100","101","101","111"],K:["1001","1010","1100","1010","1001"],"!":["1","1","1","0","1"],"?":["111","001","011","000","010"]};
  const URI={};
  function tela(linhas){
    const h=linhas.length,w=Math.max(...linhas.map(l=>l.length)),c=document.createElement("canvas");c.width=w+2;c.height=h+2;const g=c.getContext("2d"),on=(x,y)=>(linhas[y]?.[x]||".")!==".";
    g.fillStyle="#181a24";for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++)if(!on(x,y)&&(on(x+1,y)||on(x-1,y)||on(x,y+1)||on(x,y-1)))g.fillRect(x+1,y+1,1,1);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){g.fillStyle=COR[linhas[y][x]]||COR.w;g.fillRect(x+1,y+1,1,1);}
    return c.toDataURL();
  }
  /* palavras curtas: letras de 5 linhas em dobro, com respiro entre elas */
  const escrita=(t,cor)=>[0,1,2,3,4].flatMap(y=>{const l=[...t].map(ch=>[...LETRA[ch][y]].map(b=>(b==="1"?cor:".").repeat(2)).join("")).join("...");return [l,l];});
  function arte(){
    if(URI.ok||typeof document==="undefined")return;URI.ok=1;
    for(const k in ARTE)URI[k]=tela(ARTE[k]);URI.gg=tela(escrita("GG","y"));URI.kkk=tela(escrita("KKK","g"));URI.susto=tela(escrita("!?","r"));
    const st=document.createElement("style");st.textContent=Object.keys(URI).filter(k=>k!=="ok").map(k=>`.lr-ic.${k}{background-image:url(${URI[k]})}`).join("")+`@keyframes lr-palmas{0%,49%{background-image:url(${URI.palmas2})}50%,100%{background-image:url(${URI.palmas})}}@keyframes lr-fogo{0%,49%{background-image:url(${URI.fogo})}50%,100%{background-image:url(${URI.fogo2})}}`;
    document.head.appendChild(st);
  }
  const ic=(n,c="")=>`<i class="lr-ic ${n}${c?" "+c:""}" aria-hidden="true"></i>`;
  /* a chave que viaja continua sendo o emoji: quem está na versão antiga também entende */
  const REAC=[["👏","palmas","Palmas"],["🔥","fogo","Fogo"],["😮","susto","Que susto"],["😂","kkk","Risada"],["💪","forca","Força"],["😭","choro","Choro"],["⚡","raio","Raio"],["❤️","coracao","Coração"],["⭐","estrela","Estrela"],["GG","gg","GG"]];
  const reac=e=>REAC.find(r=>r[0]===e);

  /* ---------- anotações ---------- */
  const zera=()=>({n:0,golpes:[],placar:{p1:{},p2:{}},vistos:{p1:[],p2:[]},falas:[],novas:0});
  const de=B=>B.luta||(B.luta=zera());
  const cel=(L,s,i)=>L.placar[s][i]||(L.placar[s][i]={fez:0,levou:0,ko:0,maior:0,golpe:""});
  function vistos(B){const L=de(B),v=B.view;if(!v)return;for(const p in v.sides){const s=v.sides[p],q=L.vistos[base(p)];if(!s||s.empty||!q)continue;if(s.active!=null&&!q.includes(s.active))q.push(s.active);}}
  /* chamado antes de o evento mudar a tela: a Vida da tela ainda é a de antes */
  function anota(B,ev,ctx){
    const L=de(B),v=B.view,s=base(ev.side),sd=v?.sides?.[ev.side],idx=ev.idx??sd?.active??0,st=sd?.team?.[idx],nome=ev.side?ctx.mon(ev.side,idx):"";vistos(B);
    if(ev.k==="reinforce"){L.placar.p2={};L.vistos.p2=[];L.golpes=[];return;}
    if(ev.k==="move"&&!ev.follow){
      const g={n:++L.n,t:v?.turn||1,s,idx,mon:ev.mon||nome,mv:ev.z?ev.zTitle||ev.move:ev.move,type:ev.type,cat:String(ev.category||"").toLowerCase(),roll:ev.roll??null,acc:ev.acc??null,miss:!!ev.miss,dodged:!!ev.dodged,nada:!!(ev.fail||ev.noTarget||ev.protect),z:!!ev.z,alvos:[]};
      L.golpes.push(g);if(L.golpes.length>60)L.golpes.shift();return;}
    const g=L.golpes.at(-1);
    if(ev.k==="hit"&&g){
      let a=g.alvos.find(q=>q.p===ev.side&&q.idx===idx);const antes=num(st?.hp),max=num(st?.maxHp,1);
      if(!a)g.alvos.push(a={p:ev.side,s,idx,mon:nome,dano:0,antes,depois:antes,max,mult:num(ev.mult,1),crit:false,vezes:0,imune:false,conta:"",stab:false});
      if(ev.immune){a.imune=true;a.guarda=ev.guard||"";g.n=++L.n;return;}
      const dano=num(ev.amount),dep=ev.hp!=null?num(ev.hp):Math.max(0,antes-dano);
      a.dano+=dano;a.depois=dep;a.vezes+=ev.hits>1?ev.hits:1;a.crit=a.crit||!!ev.crit;a.stab=!!ev.stab;a.mult=num(ev.mult,1);
      a.conta=ev.mode==="matrix"?`${ev.expr} [${(ev.rolls||[]).join(", ")}] · QD ${ev.qd} (Q${ev.offQ} vs Q${ev.defQ})`:ev.dice?`${ev.dice}d6 [${(ev.rolls||[]).join(", ")}]${ev.fixed?` +${ev.fixed}`:""}`:"";
      if(ev.notes?.length)a.conta+=(a.conta?" · ":"")+ev.notes.join(" · ");
      g.n=++L.n;
      if(s!==g.s||ev.side!==g.s){const c=cel(L,g.s,g.idx);if(s!==g.s)c.fez+=dano;if(a.dano>c.maior&&s!==g.s){c.maior=a.dano;c.golpe=g.mv;}}
      cel(L,s,idx).levou+=dano;return;}
    if(ev.k==="sdmg"){cel(L,s,idx).levou+=num(ev.amount);return;}
    if(ev.k==="faint"&&g){const a=g.alvos.find(q=>q.s===s&&q.idx===idx&&q.depois<=0);if(a&&g.s!==s){a.ko=true;g.n=++L.n;cel(L,g.s,g.idx).ko++;}}
  }

  /* ---------- pedaços ---------- */
  const foto=(B,s,i,nome,c="")=>{const m=B.teams?.[s]?.[i],u=m?.img||"";return `<span class="lr-foto ${c}" title="${esc(nome||m?.name||"")}">${u?`<img src="${esc(u)}" alt="">`:`<b>${esc((nome||m?.name||"?").slice(0,1))}</b>`}</span>`;};
  const efeito=m=>m===0?"":m>=4?"Super efetivo ×4":m>=2?"Super efetivo ×2":m<=.25?"Resistiu ×¼":m<1?"Resistiu ×½":"";
  const curto=n=>String(n||"").replace(/\s*\([^)]*\)$/,"");
  const danoso=g=>g.alvos.length||g.miss&&g.cat!=="status";
  const selos=(g,a)=>[a.ko?`<em class="ko">Derrubou</em>`:"",a.crit?`<em class="crit">Crítico!</em>`:"",a.imune?`<em class="nada">${a.guarda?esc(a.guarda):"Não afeta"}</em>`:efeito(a.mult)?`<em class="${a.mult>1?"sup":"res"}">${efeito(a.mult)}</em>`:"",a.stab?`<em>STAB</em>`:"",a.vezes>1?`<em>${a.vezes} acertos</em>`:""].join("");
  /* o último golpe, com o dano em destaque */
  function ultimo(B,cor,eu){
    arte();const L=de(B),lista=L.golpes.filter(danoso),g=lista.at(-1);
    if(!g)return `<div class="lr-ult vazio" data-n="0"></div>`;
    const lado=s=>s===eu?"eu":"ele",tot=g.alvos.reduce((x,a)=>x+a.dano,0),crit=g.alvos.some(a=>a.crit);
    const d100=g.roll!=null?`d100 ${g.roll}${g.acc!=null?` / ${g.acc}%`:""}`:"não erra";
    return `<button type="button" class="lr-ult ${lado(g.s)}${g.miss?" erro":crit?" crit":""}${B.ultAberto?" aberto":""}${g.alvos.length>1?" varios":""}" data-n="${g.n}" data-ar="ult" aria-expanded="${!!B.ultAberto}" title="Ver a conta do dano" style="--t:${esc(cor(g.type))}">
      <span class="lr-de">${foto(B,g.s,g.idx,g.mon)}<span><small>${esc(curto(g.mon))}</small><b class="lr-mv">${esc(g.mv)}</b><small class="lr-d100">${d100}</small></span></span>
      <i class="lr-seta" aria-hidden="true"></i>
      ${g.alvos.length?`<span class="lr-alvos">${g.alvos.map(a=>`<span class="lr-alvo ${lado(a.s)}">${foto(B,a.s,a.idx,a.mon,a.depois<=0?"caiu":"")}<span class="lr-res"><span class="lr-l1"><strong>${a.imune&&!a.dano?"0":"−"+nf(a.dano)}</strong><small>${a.dano?`${Math.max(1,Math.min(100,Math.round(100*a.dano/Math.max(1,a.max))))}% da Vida`:esc(curto(a.mon))}</small></span>
        <span class="lr-bar"><i style="width:${100*a.antes/Math.max(1,a.max)}%"></i><u class="${a.depois/a.max>.5?"":a.depois/a.max>.2?"mid":"low"}" style="width:${100*a.depois/Math.max(1,a.max)}%"></u></span><span class="lr-selos">${selos(g,a)}</span></span></span>`).join("")}</span>`
        :`<span class="lr-alvos"><strong class="lr-errou">${g.dodged?"Esquivou!":"Errou!"}</strong></span>`}
      ${g.alvos.some(a=>a.conta)?`<span class="lr-conta">${g.alvos.filter(a=>a.conta).map(a=>`${g.alvos.length>1?`<b>${esc(curto(a.mon))}:</b> `:""}${esc(a.conta)}`).join("<br>")}${tot&&g.alvos.length>1?`<br>Total ${nf(tot)}`:""}</span>`:""}
    </button>`;
  }
  /* ---------- registro ---------- */
  const ICO={move:"golpe",hit:"dano",sdmg:"dano",heal:"cura",teamheal:"cura",item:"cura",held:"hab",aid:"cura",revive:"cura",faint:"cai",cant:"cai",switch:"troca",reinforce:"troca",status:"estado",statusEnd:"estado",weather:"campo",terrain:"campo",domain:"campo",field:"campo",hazard:"campo",ability:"hab",gimmick:"hab",evade:"troca",blocked:"estado",end:"taca",plateia:"olho"};
  const SEM=/^(?:🎒|✨|⬆|⬇|✦|◆|↺|↯|◓|✚|🏆|👑)\uFE0F?\s*/u;
  const linha=l=>`<p class="${esc(l.cls||"")}${l.k==="hit"?" sub":""}" data-s="${esc(l.s||"")}">${ic(l.k==="stage"?(l.cls==="down"?"desce":"sobe"):ICO[l.k]||"campo")}<span>${String(l.line).replace(SEM,"")}</span></p>`;
  const linhas=(log,t0)=>{let t=t0;return log.map(l=>{const h=l.t!==t?`<h5>Turno ${num(l.t,1)}</h5>`:"";t=l.t;return h+linha(l);}).join("");};
  function danos(B,cor,eu){
    const l=de(B).golpes.filter(danoso).slice(-40);if(!l.length)return `<p class="lr-nada">Nenhum golpe ainda.</p>`;let t;
    return l.map(g=>{const h=g.t!==t?`<h5>Turno ${g.t}</h5>`:"";t=g.t;return h+(g.alvos.length?g.alvos:[null]).map(a=>`<div class="lr-gl ${g.s===eu?"eu":"ele"}" style="--t:${esc(cor(g.type))}">${foto(B,g.s,g.idx,g.mon)}<b class="lr-mv">${esc(g.mv)}</b><i class="lr-seta" aria-hidden="true"></i>${a?`${foto(B,a.s,a.idx,a.mon,a.depois<=0?"caiu":"")}<strong class="${a.crit?"crit":""}">${a.imune&&!a.dano?"0":"−"+nf(a.dano)}</strong><span class="lr-selos">${selos(g,a)}</span>`:`<strong class="lr-errou">${g.dodged?"Esquivou":"Errou"}</strong>`}</div>`).join("");}).join("");
  }
  const soma=(L,s,k)=>Object.values(L.placar[s]).reduce((x,c)=>x+c[k],0);
  function placar(B,nomeLado,eu){
    const L=de(B),tops=Math.max(1,...["p1","p2"].flatMap(s=>Object.values(L.placar[s]).map(c=>c.fez)));
    return [eu,eu==="p1"?"p2":"p1"].map(s=>`<section class="lr-pl ${s===eu?"eu":"ele"}"><h5>${esc(nomeLado(s))}<small>${nf(soma(L,s,"fez"))} de dano</small></h5>${(L.vistos[s]||[]).map(i=>{const c=L.placar[s][i]||{fez:0,levou:0,ko:0,maior:0,golpe:""},m=B.teams?.[s]?.[i];if(!m)return "";return `<div class="lr-pm">${foto(B,s,i,m.name,B.view?.sides?.[s]?.team?.[i]?.fainted?"caiu":"")}<span><b>${esc(curto(m.name))}${c.ko?` <em>${c.ko} KO</em>`:""}</b><i class="lr-pb"><u style="width:${100*c.fez/tops}%"></u></i><small>causou ${nf(c.fez)} · levou ${nf(c.levou)}${c.maior?` · maior ${nf(c.maior)} (${esc(c.golpe)})`:""}</small></span></div>`;}).join("")}</section>`).join("");
  }
  const falas=B=>{const l=de(B).falas;return l.length?l.map(f=>`<div class="lr-fl ${f.papel==="spec"?"":"luta"}"><b>${esc(f.nome)}</b><span>${esc(f.txt)}</span></div>`).join(""):`<p class="lr-nada">Ninguém falou nada ainda.</p>`;};
  function corpo(B,ctx){const a=B.logAba||"tudo";return a==="dano"?danos(B,ctx.cor,ctx.eu):a==="placar"?placar(B,ctx.lado,ctx.eu):a==="falas"?falas(B):linhas(B.log)||`<p class="lr-nada">A luta vai começar.</p>`;}
  function registro(B,ctx){
    arte();const L=de(B),a=B.logAba||"tudo",abas=[["tudo","Registro"],["dano","Danos"],["placar","Placar"]];if(ctx.gente)abas.push(["falas","Conversa"]);
    if(a==="falas")L.novas=0;
    return `<section class="lr-reg" data-aba="${a}"><div class="lr-abas" role="tablist">${abas.map(([k,n])=>`<button type="button" role="tab" data-ar="log-aba" data-v="${k}" aria-selected="${a===k}">${n}${k==="falas"&&L.novas&&a!=="falas"?`<em>${L.novas}</em>`:""}</button>`).join("")}</div>
      <div class="ar7-log" data-aba="${a}" data-eu="${ctx.eu}" data-n="${B.logN||0}" aria-live="${a==="tudo"?"polite":"off"}">${corpo(B,ctx)}</div>
      <button type="button" class="lr-novas" data-ar="log-fim"${B.logSolto?"":" hidden"}>▼ Ir para o fim</button>
      ${a==="falas"?`<div class="lr-diz"><input id="lrDiz" maxlength="80" autocomplete="off" placeholder="Escreva para todos" aria-label="Mensagem para quem está na luta"><button type="button" data-ar="diz">Enviar</button></div>`:""}</section>`;
  }
  /* só acrescenta o que é novo: refazer 200 linhas a cada evento pesava no celular */
  function atualiza(B,el,ctx){
    if(!el)return;const n=num(el.dataset.n),novo=B.logN||0;
    if(el.dataset.aba==="tudo"){if(n===novo)return;const falta=B.log.filter(l=>l.n>n);
      if(!n||falta.length===B.log.length)el.innerHTML=linhas(B.log);else el.insertAdjacentHTML("beforeend",linhas(falta,B.log[B.log.length-falta.length-1]?.t));}
    else if(el.dataset.aba!=="falas")el.innerHTML=corpo(B,ctx);
    el.dataset.n=novo;if(!B.logSolto)el.scrollTop=el.scrollHeight;
  }
  /* ---------- quem assiste ---------- */
  function times(B,ctx){
    const L=de(B),v=B.view;vistos(B);
    return [ctx.eu==="p1"?"p2":"p1",ctx.eu].map(s=>{const sd=v.sides[s],pos=[s,s+"b"].filter(p=>v.sides[p]&&!v.sides[p].empty),ok=pos.every(p=>v.sides[p].ready||v.phase==="switch"&&!v.sides[p].needSwitch),vivos=sd.team.filter(t=>!t.fainted).length;
      return `<div class="lr-time ${s===ctx.eu?"eu":"ele"}"><header><b>${esc(ctx.lado(s))}</b><small class="${B.playing?"":ok?"ok":"pensa"}">${v.phase==="end"?(v.winner===s?"Venceu":""):B.playing?"Em ação":ok?"Pronto":"Escolhendo"}</small></header>
        <div class="lr-fila">${sd.team.map((t,i)=>{const m=B.teams?.[s]?.[i],on=pos.some(p=>v.sides[p].active===i),viu=L.vistos[s].includes(i)||t.fainted||t.hp<t.maxHp,pc=Math.max(0,Math.round(100*t.hp/Math.max(1,t.maxHp)));
          return viu&&m?`<span class="lr-slot${on?" on":""}${t.fainted?" caiu":""}" title="${esc(m.name)}: ${t.hp} de ${t.maxHp} HP">${foto(B,s,i,m.name)}<i class="lr-hp"><u class="${pc>50?"":pc>20?"mid":"low"}" style="width:${pc}%"></u></i></span>`:`<span class="lr-slot lr-fechada" title="Ainda não entrou">${ic("misterio")}</span>`;}).join("")}</div>
        <footer><span>${vivos} de pé</span><span>${nf(soma(L,s,"fez"))} de dano</span></footer></div>`;}).join("");
  }
  function torcida(B,ctx){
    const T=B.torcida||{p1:[],p2:[]},a=ctx.eu==="p1"?"p2":"p1",x=T[a].length,y=T[ctx.eu].length;if(!x&&!y)return "";
    return `<div class="lr-torcida" title="${esc([...T[a],...T[ctx.eu]].join(", "))}"><span>${ic("coracao")}${x}</span><i style="--v:${100*x/(x+y)}%"></i><span>${y}${ic("coracao","azul")}</span></div>`;
  }
  function espectador(B,ctx){
    arte();const a=ctx.eu==="p1"?"p2":"p1",c=B.cheer||"";
    return `<div class="lr-spec"><div class="lr-vivo"><b><i></i>Ao vivo</b><span>${ic("olho")}${ctx.quantos}</span><button type="button" data-ar="flip" title="Ver do outro lado">${ic("troca")}Trocar lado</button></div>
      <div class="lr-times">${times(B,ctx)}</div>
      <div class="lr-torce" role="group" aria-label="Torcer por">${[a,ctx.eu].map(s=>`<button type="button" class="${s===ctx.eu?"eu":"ele"}" data-ar="torce" data-v="${s}" aria-pressed="${c===s}">${ic("coracao",s===ctx.eu?"azul":"")}${c===s?"Torcendo por":"Torcer por"} ${esc(ctx.lado(s))}</button>`).join("")}</div></div>`;
  }
  const reacoes=(B,ctx)=>{arte();return `<div class="ar7-emotes lr-reacs" role="group" aria-label="Reações">${ctx.mudo?"":REAC.map(([e,k,n])=>`<button type="button" data-ar="emote" data-e="${esc(e)}" title="${n}" aria-label="${n}">${ic(k)}</button>`).join("")}<button type="button" class="lr-mudo" data-ar="mudo" aria-pressed="${!!ctx.mudo}" title="${ctx.mudo?"Mostrar reações":"Esconder reações"}" aria-label="${ctx.mudo?"Mostrar reações":"Esconder reações"}">${ic("mudo")}${ctx.mudo?" Mostrar reações":""}</button></div>`;};
  function destaques(B,ctx){
    const L=de(B),t=["p1","p2"].flatMap(s=>Object.entries(L.placar[s]).map(([i,c])=>({s,i:Number(i),...c})));const mais=t.filter(c=>c.fez).sort((x,y)=>y.fez-x.fez)[0],forte=t.filter(c=>c.maior).sort((x,y)=>y.maior-x.maior)[0];if(!mais)return "";
    const cx=(c,tit,txt)=>`<div class="${c.s===ctx.eu?"eu":"ele"}">${foto(B,c.s,c.i,"")}<span><small>${tit}</small><b>${esc(curto(B.teams?.[c.s]?.[c.i]?.name))}</b><small>${txt}</small></span></div>`;
    arte();return `<div class="lr-dest">${cx(mais,"Mais dano",`${nf(mais.fez)}${mais.ko?` · ${mais.ko} KO`:""}`)}${cx(forte,"Golpe mais forte",`${nf(forte.maior)} com ${esc(forte.golpe)}`)}</div>`;
  }
  /* ---------- reações e falas em cima do campo ---------- */
  const ult={};let faixa=0;
  /* Reações: todas numa tela só, em passos de pixel. Uma camada animada para cada emoji
     (mais as dos filhos) fazia o navegador remontar a página inteira e travava PC fraco. */
  const RT={c:null,g:null,L:[],r:0,em:0,campo:null,IM:{}},VIDA=2600;
  const img=k=>{let i=RT.IM[k];if(!i&&URI[k]){i=RT.IM[k]=new Image();i.src=URI[k];}return i;};
  /* quanto cada desenho sai do lugar, em pixels da tela: [x,y] */
  const mexe=(k,t)=>{const f=(d,n)=>Math.floor(t%d/d*n)/n;
    if(k==="raio"||k==="susto")return [t<1000?(f(200,2)?0:-3):0,0];if(k==="choro")return [0,Math.round(-3+7*f(600,5))];if(k==="kkk"||k==="gg")return [0,-Math.round(4*Math.sin(f(300,3)*Math.PI))];
    if(k==="coracao"||k==="forca"||k==="estrela")return [0,-Math.round(4*Math.sin(f(500,4)*Math.PI))];return [0,0];};
  function reage(campo,o,r,lite){
    const agora=performance.now(),chave=(o.id||o.nome)+"|"+o.e,old=RT.L.find(q=>q.chave===chave);RT.campo=campo;
    if(old){old.n++;old.pop=agora;old.t0=Math.max(old.t0,agora-500);acorda();return old;}
    if(ult[o.id]&&agora-ult[o.id]<90)return null;ult[o.id]=agora;
    if(RT.L.length>=9)RT.L.shift();
    const f=o.lado?0:faixa++%6,q={chave,k:r[1],nome:String(o.nome||""),n:1,t0:agora,pop:agora,lite,lado:o.lado||"",x:o.lado?(o.lado==="eu"?27:74):[36,56,46,34,57,45][f],b:o.lado?(o.lado==="eu"?52:66):[7,7,26,45,30,7][f]};
    RT.L.push(q);acorda();return q;
  }
  const acorda=()=>{if(!RT.r)RT.r=requestAnimationFrame(quadroR);};
  function limpaReac(){RT.L=[];if(RT.r)cancelAnimationFrame(RT.r);RT.r=0;RT.c?.remove();}
  function quadroR(now){
    RT.r=0;RT.L=RT.L.filter(q=>now-q.t0<VIDA);
    const campo=RT.campo?.isConnected?RT.campo:RT.campo=document.querySelector(".ar7-field");
    if(!RT.L.length||!campo)return limpaReac();
    RT.r=requestAnimationFrame(quadroR);if(document.hidden||now-RT.em<60)return;RT.em=now;
    if(!RT.c){RT.c=document.createElement("canvas");RT.c.className="lr-cv";RT.c.setAttribute("aria-hidden","true");RT.g=RT.c.getContext("2d");}
    const c=RT.c,g=RT.g;if(c.parentNode!==campo)campo.appendChild(c);
    const W=campo.clientWidth,H=campo.clientHeight;if(!W||!H)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H;}else g.clearRect(0,0,W,H);
    const cel=W<560,dbl=campo.classList.contains("dbl");g.imageSmoothingEnabled=false;g.textAlign="center";g.textBaseline="middle";
    for(const q of RT.L){
      const t=now-q.t0,p=t/VIDA,largo=q.k==="kkk"||q.k==="gg"||q.k==="susto",iw=cel?(largo?39:30):(largo?52:40),ih=cel?(largo?21:30):(largo?28:40),cw=iw+14,ch=ih+(largo?22:10);
      const sobe=q.lite||p<.3?0:Math.round((p-.3)/.7*90/3)*3,base=q.lado?(cel&&q.lado==="eu"?40:q.b):cel?q.b*1.35+21:q.b+(dbl?17:0);
      const nasce=Math.min(1,Math.floor((now-q.pop)/400*6)/6),e=q.lite?1:nasce<.55?.3+nasce/.55*.9:1.2-(nasce-.55)/.45*.2;
      const cx=Math.round(W*q.x/100),fim=Math.round(H*(1-base/100))-sobe,nh=14,cy=fim-nh-10-ch/2;
      g.globalAlpha=q.lite?1:p>.85?Math.max(0,1-(p-.85)/.15):1;
      const w=Math.round(cw*e),h=Math.round(ch*e),x=Math.round(cx-w/2),y=Math.round(cy-h/2);
      g.fillStyle="#181a24";g.fillRect(x-3,y,w+6,h);g.fillRect(x,y-3,w,h+6);
      g.fillStyle=q.n>=3?"#ffe88a":"#fffdf3";g.fillRect(x,y,w,h);
      // bico do balão
      g.fillStyle="#181a24";g.fillRect(cx-5,y+h,10,6);g.fillRect(cx-2,y+h+6,4,3);g.fillStyle=q.n>=3?"#ffe88a":"#fffdf3";g.fillRect(cx-2,y+h,4,6);
      const [dx,dy]=q.lite?[0,0]:mexe(q.k,t),k=q.lite?q.k:q.k==="palmas"&&t%300<150?"palmas2":q.k==="fogo"&&t%260>=130?"fogo2":q.k,im=img(k);
      if(im?.complete&&im.naturalWidth){const z=Math.min(iw/im.naturalWidth,ih/im.naturalHeight)*e,a=Math.round(im.naturalWidth*z),b=Math.round(im.naturalHeight*z);g.drawImage(im,Math.round(cx-a/2)+dx,Math.round(cy-b/2)+dy,a,b);}
      g.font=`400 ${cel?8.5:10}px Silkscreen,monospace`;if(q.nw==null||q.cel!==cel){q.cel=cel;q.nw=Math.ceil(g.measureText(q.nome).width);}
      g.fillStyle="#181a24d9";g.fillRect(Math.round(cx-q.nw/2)-6,fim-nh,q.nw+12,nh);g.fillStyle="#fff";g.fillText(q.nome,cx,fim-nh/2+.5);
      if(q.n>1){g.font="400 13px Silkscreen,monospace";const s="×"+q.n,sw=Math.ceil(g.measureText(s).width)+10,ex=x+w+13-sw,ey=y-13;g.fillStyle="#181a24";g.fillRect(ex-2,ey-2,sw+4,23);g.fillStyle="#e0394a";g.fillRect(ex,ey,sw,19);g.fillStyle="#fff";g.fillText(s,ex+sw/2,ey+10);}
    }
    g.globalAlpha=1;
  }
  function solta(campo,o){
    if(!campo)return null;arte();const agora=performance.now(),lite=document.documentElement.classList.contains("hh-lite");
    const r=o.txt?null:reac(o.e);if(!o.txt&&!r)return null;
    if(r)return reage(campo,o,r,lite);
    if(ult[o.id]&&agora-ult[o.id]<90)return null;ult[o.id]=agora;
    const todos=campo.querySelectorAll(".lr-reac");if(todos.length>=6)todos[0].remove();
    const n=document.createElement("span");n.className=`ar7-emote lr-reac ${o.lado||"plateia"}${o.txt?" fala":""}${lite?" lite":""}`;
    if(!o.lado){const f=faixa++%6;n.style.left=[36,56,46,34,57,45][f]+"%";n.style.setProperty("--b",[7,7,26,45,30,7][f]);}
    n.innerHTML=`<span class="lr-cx"><span>${esc(o.txt)}</span></span><small>${esc(o.nome)}</small>`;
    campo.appendChild(n);n._t=setTimeout(()=>n.remove(),4200);return n;
  }
  /* ---------- histórico para quem chega no meio ---------- */
  /* o texto vem pela rede: só passam as marcas que o registro usa */
  const PODE=new Set(["B","I","SMALL","SPAN","U","EM"]);
  function limpa(h){
    const t=document.createElement("template");t.innerHTML=String(h||"").slice(0,1500);
    t.content.querySelectorAll("*").forEach(e=>{if(!PODE.has(e.tagName)){e.replaceWith(document.createTextNode(e.textContent));return;}const c=e.getAttribute("class")||"",m=/--t:\s*(#[0-9a-f]{3,8}|var\(--[\w-]+\))/i.exec(e.getAttribute("style")||"");for(const a of [...e.attributes])e.removeAttribute(a.name);if(/^[\w\s-]*$/.test(c)&&c)e.setAttribute("class",c);if(m)e.setAttribute("style","--t:"+m[1]);});
    const d=document.createElement("div");d.appendChild(t.content);return d.innerHTML;
  }
  const pacote=B=>{const L=de(B);vistos(B);return {log:B.log.slice(-80).map(({line,cls,k,s,t})=>({line,cls,k,s,t})),golpes:L.golpes.slice(-15),placar:L.placar,vistos:L.vistos,falas:L.falas.slice(-15)};};
  const S=s=>s==="p2"?"p2":"p1",T=(v,n=60)=>String(v??"").slice(0,n);
  function recebe(B,p){
    if(!p||B.histOk||!Array.isArray(p.log))return false;B.histOk=true;const L=de(B),i6=v=>Math.max(0,Math.min(11,Math.floor(num(v))));
    const velho=p.log.slice(-80).map(l=>({line:limpa(l.line),cls:/^[\w-]*$/.test(l.cls||"")?l.cls||"":"",k:T(l.k,12),s:l.s==="p1"||l.s==="p2"?l.s:"",t:num(l.t,1)}));
    const meus=B.log;B.log=[];B.logN=0;for(const l of [...velho,...meus])B.log.push({...l,n:++B.logN});
    const gs=(Array.isArray(p.golpes)?p.golpes:[]).slice(-15).map(g=>({n:++L.n,t:num(g.t,1),s:S(g.s),idx:i6(g.idx),mon:T(g.mon),mv:T(g.mv),type:T(g.type,20),cat:T(g.cat,12),roll:g.roll==null?null:num(g.roll),acc:g.acc==null?null:num(g.acc),miss:!!g.miss,dodged:!!g.dodged,z:!!g.z,
      alvos:(Array.isArray(g.alvos)?g.alvos:[]).slice(0,4).map(a=>({p:T(a.p,3),s:S(a.s),idx:i6(a.idx),mon:T(a.mon),dano:num(a.dano),antes:num(a.antes),depois:num(a.depois),max:Math.max(1,num(a.max,1)),mult:num(a.mult,1),crit:!!a.crit,vezes:num(a.vezes),imune:!!a.imune,guarda:T(a.guarda),conta:T(a.conta,300),stab:!!a.stab,ko:!!a.ko}))}));
    L.golpes=[...gs,...L.golpes];
    for(const s of ["p1","p2"]){for(const [i,c] of Object.entries(p.placar?.[s]||{})){const q=cel(L,s,i6(i));q.fez+=num(c.fez);q.levou+=num(c.levou);q.ko+=num(c.ko);if(num(c.maior)>q.maior){q.maior=num(c.maior);q.golpe=T(c.golpe);}}
      for(const i of (Array.isArray(p.vistos?.[s])?p.vistos[s]:[]).slice(0,12)){const n=i6(i);if(!L.vistos[s].includes(n))L.vistos[s].push(n);}}
    L.falas=[...(Array.isArray(p.falas)?p.falas:[]).slice(-15).map(f=>({nome:T(f.nome,24),txt:T(f.txt,80),papel:T(f.papel,4)})),...L.falas];return true;
  }
  const api={anota,ultimo,registro,atualiza,times,espectador,torcida,reacoes,destaques,solta,limpaReac,pacote,recebe,limpa,de,reac,REAC,linha,linhas,ic,arte};
  root.hhLuta=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
