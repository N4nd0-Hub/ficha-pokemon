/* =========================================================================
   Ficha do Pokémon — aba TIPOS (V8)
   Um campo com o golpe de um lado e o Pokémon do outro. Embaixo, os 18
   tipos já separados por perigo. Tudo segue as regras da mesa:
   • dano por Qualidade (QD): ×2 = +1 dado e dado um degrau maior; ×4 = +2 e
     +2; ½ = −1 e −1; ¼ = −2 e −2; 0 = não recebe dano (igual à Arena);
   • a Ability e o item segurado entram na conta (Levitate, Volt Absorb…),
     lidos pelas mesmas regras da Arena (arena-rules-v7.js, item-rules-v7.js);
   • o dano simulado repete a conta de matrixDamage (arena-engine-v7.js).
   ========================================================================= */
(()=>{
  "use strict";
  const E=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m]));
  const sfx=k=>{try{window.hhClassicSfx?.[k]?.();}catch(e){}};
  const cur=()=>{try{return current;}catch(e){return null;}};
  const calm=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const T=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
  const TINT={Normal:"#9a9a86",Fire:"#e8682c",Water:"#3f86e8",Electric:"#eab61e",Grass:"#4fae45",Ice:"#55bfd0",Fighting:"#c03a34",Poison:"#9a45b0",Ground:"#c89346",Flying:"#7f8fe6",Psychic:"#ea4f86",Bug:"#93a81f",Rock:"#a88c45",Ghost:"#6a559c",Dragon:"#5a3fe0",Dark:"#574858",Steel:"#8296ab",Fairy:"#e07ab4"};
  const norm=t=>{try{return normalizeTypeName(t);}catch(e){return t;}};
  const one=(a,d)=>{try{const v=TYPE_CHART[a]?.[d];return v===undefined?1:v;}catch(e){return 1;}};
  const mul=(a,ds)=>ds.reduce((x,d)=>x*one(a,d),1);
  const gem=(t,c="")=>{const i=T.indexOf(t);return `<i class="ty9-gem ${c}" style="--gx:${i%6};--gy:${Math.floor(i/6)}" aria-hidden="true"></i>`;};
  const cls=v=>v===0?"z":v>=4?"x4":v>=2?"x2":v<=.25?"q":v<1?"h":"n";
  const lab=v=>v===0?"0":v===.5?"½":v===.25?"¼":v===.125?"⅛":"×"+v;
  const DICE={x4:"+2 dados",x2:"+1 dado",n:"normal",h:"−1 dado",q:"−2 dados",z:"sem dano"};
  const dd=n=>`${n>0?"+":"−"}${Math.abs(n)} ${Math.abs(n)===1?"dado":"dados"}`;
  const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" e "+a[a.length-1];
  const pic=p=>{try{return displayPokemonImage(p)||"";}catch(e){return "";}};
  const store=(()=>{try{return JSON.parse(localStorage.getItem("hh_ty9")||"{}")||{};}catch(e){return {};}})();
  const ui={view:"def",sel:null,foe:[],tera:false,all:false,pw:Math.min(120,Math.max(20,Number(store.pw)||80)),q:Math.min(8,Math.max(0,Number(store.q??3))),cat:store.cat==="special"?"special":"physical"};
  let host=null,lastId=null;

  /* ---------- Contas ---------- */
  const typesOf=p=>[...new Set([norm(p.type1),norm(p.type2)].filter(Boolean))];
  const teraOf=p=>{const t=p.gimmicks?.tera;return t&&!t.active?norm(t.fixed||t.choice||t.type||""):"";};
  const abilOf=p=>{try{return window.hhArenaRules.parseAbility(p.abilityName||"",p.abilityText||"");}catch(e){return null;}};
  const itemOf=p=>{try{const r=window.hhItemsUI?.recordOf?.(p,p.heldItem);return r&&window.hhItemRules?.interpret?window.hhItemRules.interpret(r):null;}catch(e){return null;}};
  /* defesa completa: tabela + Ability + item */
  function defense(p,types=typesOf(p)){
    const A=abilOf(p),I=itemOf(p),out={};
    for(const t of T){
      const base=mul(t,types),o={base,v:base,dice:0,cat:{},why:[]};
      if(A?.immune?.types?.has(t)&&base!==0){o.v=0;o.why.push({n:A.name,s:A.absorb?.[t]?`anula o golpe e recupera ${String(A.absorb[t]).replace(".",",")}% do HP`:"anula golpes desse tipo"});}
      if(A?.wonder&&o.v>0&&o.v<=1){o.v=0;o.why.push({n:A.name,s:"só golpe super efetivo causa dano"});}
      if(t==="Ground"&&I?.battle?.groundImmune&&o.v!==0){o.v=0;o.why.push({n:p.heldItem,s:"imune a Ground até levar dano"});}
      if(o.v!==0){
        for(const g of A?.dmgTaken||[])if(g.type===t||!g.type){o.why.push({n:A.name,all:!g.type,s:`${dd(g.dice)}${g.fullHp?" com o HP cheio":""}`});if(!g.fullHp||Number(p.currentHp)>=Number(p.maxHp))o.dice+=g.dice;}
        for(const g of A?.guard||[]){const c=g.cond||{};if((c.types&&!c.types.includes(t))||(c.superEff&&o.v<2))continue;
          const only=["contact","punch","bite","sound","slice","pulse","recoil","semi"].find(k=>c[k]),tx={contact:"de contato",punch:"de soco",bite:"de mordida",sound:"sonoros",slice:"cortantes",pulse:"de pulso",recoil:"com recuo",semi:"com o alvo fora de alcance"}[only];
          const full=!c.fullHp||Number(p.currentHp)>=Number(p.maxHp);
          if(!only&&full){if(c.cat)o.cat[c.cat]=(o.cat[c.cat]||0)-g.dice;else o.dice-=g.dice;}
          o.why.push({n:A.name,all:!c.types&&!c.superEff,s:dd(-g.dice)+(tx||c.cat?` em golpes ${tx||(c.cat==="physical"?"físicos":"especiais")}`:c.superEff?" em golpes super efetivos":"")+(c.fullHp?" com o HP cheio":"")});}
        if(A?.seFlat&&o.v>=2)o.why.push({n:A.name,s:`−${A.seFlat} de dano em golpes super efetivos`});
        // regra defensiva escrita que as contas acima não cobrem: mostra a frase
        if(o.v>=2&&!o.why.length){const f=String(p.abilityText||"").split(/(?<=\.)\s+/).find(x=>/(sofr|receb|contra)[^.]*super efetiv|super efetiv[^.]*(contra|recebid|causam (−|-))/i.test(x));if(f)o.why.push({n:p.abilityName,s:f});}
        const r=I?.battle?.resist;if(r&&norm(r.type)===t&&(!r.se||o.v>=2))o.why.push({n:p.heldItem,s:"dano pela metade, 1 vez"});
      }
      out[t]=o;
    }
    return out;
  }
  /* Dano por Qualidade: Power dá os dados; ataque contra defesa dá o tipo de dado */
  const QD=[[4],[6],[8],[10],[12],[12,4],[12,6],[20]],Q=v=>v<=49?0:v<=75?1:v<=100?2:v<=125?3:v<=150?4:v<=175?5:v<=200?6:v<=225?7:8;
  const QTXT=["até 49","50 a 75","76 a 100","101 a 125","126 a 150","151 a 175","176 a 200","201 a 225","226 ou mais"];
  const expr=(n,q)=>QD[q].map(x=>`${n}d${x}`).join(" + ");
  function simulate(p,o){
    let dv=0;try{dv=combatEffectiveStat(p,ui.cat==="physical"?"def":"spd");}catch(e){dv=Number(p.stats?.[ui.cat==="physical"?"def":"spd"]||0);}
    const gap=ui.q-Q(dv),q0=gap<0?0:Math.min(7,gap+1),n0=Math.ceil(ui.pw/20),base=expr(n0,q0);
    if(o.v===0)return {avg:0,base,dv};
    const st=o.v>=4?2:o.v>=2?1:o.v<=.25?-2:o.v<1?-1:0;let q=q0+st,over=0;if(q>7){over=q-7;q=7;}else if(q<0){over=q;q=0;}
    const n=Math.max(1,Math.max(1,n0+st+over)+o.dice+(o.cat[ui.cat]||0)),d=QD[q];
    const cut=window.hhArenaRules?.highStat?.(dv)||0,c=v=>Math.round(v)-Math.min(cut,Math.floor(v/2)); // Defense/Sp.Def acima de 175 tira dano fixo
    return {avg:c(n*d.reduce((a,x)=>a+(x+1)/2,0)),lo:c(n*d.length),hi:c(n*d.reduce((a,x)=>a+x,0)),base,now:expr(n,q)+(cut?` − ${cut}`:""),dv,cut};
  }
  const attacks=p=>(p.moves||[]).filter(m=>m.active&&norm(m.type)&&!/status/i.test(m.category||"")).map(m=>{const c=window.hhDamageMatrix?.convert?.(m,p)||m;return c===m?m:{...c,power:c.convPower};});

  /* ---------- Desenho ---------- */
  const tile=(t,v,sub,on,extra="")=>`<button type="button" class="ty9-tile c-${cls(v)}${on?" on":""}" data-ty9t="${t}" aria-pressed="${!!on}" style="--tc:${TINT[t]}">${gem(t)}<span><b>${t}</b><small>${E(sub)}</small></span><em>${lab(v)}</em>${extra}</button>`;
  const step=(k,l,v,a,b)=>`<div class="ty9-ctlr"><span>${l}</span><div class="ty9-step"><button type="button" data-ty9d="${k}-" aria-label="${l}: menos" ${a?"disabled":""}>−</button><b>${v}</b><button type="button" data-ty9d="${k}+" aria-label="${l}: mais" ${b?"disabled":""}>＋</button></div></div>`;
  function lanes(def,items){
    return def.map(([k,title,sub,test])=>{const L=items.filter(x=>test(x.v)).sort((a,b)=>k==="res"?a.v-b.v:b.v-a.v);if(!L.length&&k!=="weak"&&k!=="good")return "";
      return `<section class="ty9-lane l-${k}"><h3><span>${title}</span><b>${L.length}</b></h3><p>${sub}</p><div>${L.map(x=>x.html).join("")||`<span class="ty9-none">Nenhum tipo aqui.</span>`}</div></section>`;}).join("");
  }
  function defHtml(p){
    const tera=teraOf(p),types=ui.tera&&tera?[tera]:typesOf(p),D=defense(p,types);
    const items=T.map(t=>({t,v:D[t].v,o:D[t]}));
    if(!ui.sel)ui.sel=[...items].sort((a,b)=>b.v-a.v||b.o.dice-a.o.dice)[0].t;
    const s=ui.sel,o=D[s],c=cls(o.v),R=simulate(p,o),hp=Math.max(0,Number(p.currentHp??p.maxHp??0)),mx=Math.max(1,Number(p.maxHp||1));
    items.forEach(x=>{const d=DICE[cls(x.v)],a=x.o.dice?`, ${dd(x.o.dice)}`:"";x.html=tile(x.t,x.v,d+a,x.t===s,x.o.why.some(w=>!w.all)?`<i class="ty9-mark" title="${E(x.o.why.filter(w=>!w.all).map(w=>w.n+": "+w.s).join("; "))}">★</i>`:"");});
    const bad=items.filter(x=>x.v>=2),x4=bad.filter(x=>x.v>=4).map(x=>x.t);
    const verdict={x4:`Perigo máximo: ${s} acerta em cheio`,x2:`${s} machuca mais que o normal`,n:`${s} causa dano normal`,h:`${E(p.name)} resiste a ${s}`,q:`${s} quase não faz efeito`,z:`${E(p.name)} é imune a ${s}`}[c];
    const rules={x4:["+2 dados de dano","Dado 2 degraus maior"],x2:["+1 dado de dano","Dado 1 degrau maior"],n:["Sem bônus nem redução por tipo"],h:["−1 dado de dano","Dado 1 degrau menor"],q:["−2 dados de dano","Dado 2 degraus menor"],z:["Nenhum dano"]}[c];
    const calc=types.map(d=>`<span>${gem(d,"s")}${d} <b>${lab(one(s,d))}</b></span>`).join("<i>×</i>")+(o.base!==o.v?`<i>→</i><span class="ab">${E(o.why[0]?.n||"")} <b>${lab(o.v)}</b></span>`:"");
    const lose=Math.min(hp,R.avg);
    const mates=(state.pokemon||[]).filter(x=>(x.storageGroup||"team")==="team").slice(0,6).map(x=>({x,v:defense(x)[s].v})).sort((a,b)=>a.v-b.v);
    const team=mates.length>1?`<section class="ty9-team"><h3>Quem da Equipe segura ${s}</h3><div>${mates.map(({x,v})=>`<button type="button" class="c-${cls(v)}${x===p?" me":""}" data-ty9p="${E(String(x.id))}" ${x===p?"disabled":""} title="${x===p?"Ficha aberta":"Abrir a ficha de "+E(x.name)}">${pic(x)?`<img src="${E(pic(x))}" alt="">`:""}<span><b>${E(x.name)}</b><small>${{x4:"sofre muito",x2:"sofre mais",n:"dano normal",h:"resiste",q:"resiste muito",z:"imune"}[cls(v)]}</small></span><em>${lab(v)}</em></button>`).join("")}</div></section>`:"";
    return `<div class="ty9-field c-${c}" style="--tc:${TINT[s]};--dc:${TINT[types[0]]||"#8aa0c0"}">
        <div class="ty9-side atk"><button type="button" class="ty9-shoot" data-ty9="again" aria-label="Repetir o golpe ${s}">${gem(s,"xl")}</button><b>${s}</b><small>golpe recebido</small></div>
        <div class="ty9-mid"><strong>${lab(o.v)}</strong><h2>${verdict}</h2><div class="ty9-rules">${rules.map(r=>`<span>${r}</span>`).join("")}</div><div class="ty9-calc">${calc}</div></div>
        <div class="ty9-side dfn"><span class="ty9-mon">${pic(p)?`<img src="${E(pic(p))}" alt="${E(p.name)}">`:""}<i class="ty9-shield"></i></span><b>${E(p.name)}</b><span class="ty9-own">${types.map(t=>`<span>${gem(t,"s")}${t}</span>`).join("")}</span></div>
      </div>
      ${o.why.length?`<ul class="ty9-why">${o.why.map(w=>`<li><b>★ ${E(w.n)}</b> ${E(w.s)}</li>`).join("")}</ul>`:""}
      <section class="ty9-sim"><div class="ty9-ctl"><div class="ty9-seg" role="group" aria-label="Categoria do golpe">${[["physical","Físico"],["special","Especial"]].map(([k,l])=>`<button type="button" data-ty9c="${k}" aria-pressed="${ui.cat===k}">${l}</button>`).join("")}</div>
          ${step("pw","Power",ui.pw,ui.pw<=20,ui.pw>=120)}${step("q",(ui.cat==="physical"?"Attack":"Sp. Atk")+" do inimigo",QTXT[ui.q],ui.q<=0,ui.q>=8)}</div>
        <div class="ty9-dice">${o.v===0?`<s>${R.base}</s><i>→</i><b>0</b>`:o.v===1&&R.now===R.base?`<b>${R.now}</b>`:`<s>${R.base}</s><i>→</i><b class="c-${c}">${R.now}</b>`}</div>
        <div class="ty9-hp" role="img" aria-label="HP depois do golpe médio: ${hp-lose} de ${mx}"><i style="width:${100*Math.min(hp,mx)/mx}%"></i><u style="left:${100*Math.max(0,Math.min(hp,mx)-lose)/mx}%;width:${100*lose/mx}%"></u></div>
        <p>${o.v===0?`<b>Nenhum dano.</b> Continua com ${hp} de ${mx} HP.`:`<b>Cerca de ${R.avg} de dano</b>, entre ${R.lo} e ${R.hi}. ${hp<=0?"Já está nocauteado.":R.avg>=hp?"Num rolamento médio, nocauteia.":`Sobram uns ${hp-R.avg} de ${mx} HP.`}`}<small>Conta com ${ui.cat==="physical"?"a Defense":"a Sp. Def"} atual, ${R.dv}. STAB, nível, clima e crítico do inimigo ficam de fora.</small></p></section>
      <p class="ty9-sum">${bad.length?`Cuidado com <b>${list(bad.map(x=>x.t))}</b>.${x4.length?` O pior é <b>${list(x4)}</b>, com ×4.`:""}`:"Nenhum tipo é super efetivo contra este Pokémon."}${tera?` <button type="button" data-ty9="tera" aria-pressed="${ui.tera}">${gem(tera,"s")}${ui.tera?"Voltar à tipagem normal":`Ver com Tera ${tera}`}</button>`:""}</p>
      <div class="ty9-board">${lanes([["weak","Fraquezas","Machucam mais",v=>v>=2],["res","Resistências","Machucam menos",v=>v>0&&v<1],["imm","Imunidades","Não causam dano",v=>v===0],["neu","Dano normal","Sem bônus de tipo",v=>v===1]],items)}</div>${team}`;
  }
  function atkHtml(p){
    const M=attacks(p),own=typesOf(p),src=M.length?M.map(m=>({n:m.name,t:norm(m.type),pw:Number(m.power||0)})):own.map(t=>({n:`Golpe ${t}`,t,pw:0}));
    const best=ds=>src.length?Math.max(...src.map(m=>mul(m.t,ds))):1;
    const items=T.map(t=>{const v=best([t]),w=[...new Set(src.filter(m=>mul(m.t,[t])===v).map(m=>m.n))];return {t,v,w,html:tile(t,v,(w[0]||"")+(w.length>1?` +${w.length-1}`:""),ui.foe.includes(t))};});
    if(!ui.foe.length)ui.foe=[[...items].sort((a,b)=>b.v-a.v)[0].t];
    const F=ui.foe,v=best(F),c=cls(v),R=src.map(m=>({...m,v:mul(m.t,F),stab:own.includes(m.t)})).sort((a,b)=>b.v-a.v||b.stab-a.stab||b.pw-a.pw),top=R[0],nm=F.join(" / ");
    const good=items.filter(x=>x.v>=2).length,hole=items.filter(x=>x.v<1).map(x=>x.t);
    return `<div class="ty9-field atkv c-${c}" style="--tc:${TINT[top?.t]||"#8aa0c0"};--dc:${TINT[F[0]]}">
        <div class="ty9-side dfn"><span class="ty9-mon">${pic(p)?`<img src="${E(pic(p))}" alt="${E(p.name)}">`:""}</span><b>${E(p.name)}</b><small>atacando</small></div>
        <div class="ty9-mid"><strong>${lab(v)}</strong><h2>${v===0?`Nada acerta ${nm}`:v<1?`Falta golpe contra ${nm}`:`Use ${E(top?.n||"")}`}</h2><div class="ty9-rules">${v===0?"<span>Nenhum dano</span>":v===1?"<span>Dano normal</span>":`<span>${DICE[c]} de dano</span>${v>=4?"<span>Dado 2 degraus maior</span>":v>=2?"<span>Dado 1 degrau maior</span>":""}`}${top?.stab&&v>0?"<span>Tem STAB</span>":""}</div></div>
        <div class="ty9-side atk"><button type="button" class="ty9-shoot two" data-ty9="again" aria-label="Repetir o ataque">${F.map(t=>gem(t,"xl")).join("")}</button><b>${nm}</b><small>alvo</small></div>
      </div>
      <section class="ty9-moves"><h3>${M.length?"Seus golpes contra "+nm:"Sem golpe de dano equipado: contando só os tipos do Pokémon"}</h3><div>${R.map(m=>`<span class="c-${cls(m.v)}">${gem(m.t,"s")}<b>${E(m.n)}</b>${m.stab?"<small>STAB</small>":""}<em>${lab(m.v)}</em></span>`).join("")}</div></section>
      <p class="ty9-sum">Você acerta <b>${good} de 18</b> tipos com vantagem.${hole.length?` Difíceis de ferir: <b>${list(hole)}</b>.`:""} Toque em dois tipos para montar um alvo com tipagem dupla.</p>
      <div class="ty9-board">${lanes([["good","Super efetivo","Seu golpe machuca mais",v=>v>=2],["bad","Pouco efetivo","Seu golpe machuca menos",v=>v>0&&v<1],["imm","Sem efeito","Nenhum golpe acerta",v=>v===0],["neu","Dano normal","Sem bônus de tipo",v=>v===1]],items)}</div>`;
  }
  function html(){
    const p=cur();if(!p)return "";
    if(!typesOf(p).length)return `<div class="ty9"><p class="ty9-sum">Defina a tipagem do Pokémon para ver fraquezas e resistências.</p></div>`;
    return `<div class="ty9"><div class="ty9-tabs" role="tablist">${[["def","Defesa","o que machuca"],["atk","Ataque","quem eu machuco"]].map(([k,l,s])=>`<button type="button" role="tab" data-ty9v="${k}" aria-selected="${ui.view===k}"><b>${l}</b><small>${s}</small></button>`).join("")}</div>${ui.view==="def"?defHtml(p):atkHtml(p)}</div>`;
  }

  /* ---------- Movimento ---------- */
  function shoot(){
    if(calm()||!host)return;
    const f=host.querySelector(".ty9-field"),g=f?.querySelector(".ty9-shoot .ty9-gem"),m=f?.querySelector(".ty9-mon");if(!g||!m)return;
    const atk=ui.view==="atk",a=(atk?m:g).getBoundingClientRect(),b=(atk?g:m).getBoundingClientRect(),r=f.getBoundingClientRect();if(!a.width)return;
    const c=[..."x4 x2 n h q z".split(" ")].find(k=>f.classList.contains("c-"+k)),miss=c==="z",dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,dist=Math.hypot(dx,dy)||1,over=miss&&!atk?1+70/dist:1;
    f.querySelectorAll(".ty9-bolt,.ty9-pop").forEach(x=>x.remove());
    for(let i=0;i<6;i++){const d=document.createElement("i");d.className="ty9-bolt";const z=i?16-i*2:26;d.style.cssText=`width:${z}px;height:${z}px;left:${a.left-r.left+a.width/2-z/2}px;top:${a.top-r.top+a.height/2-z/2}px`;f.appendChild(d);
      d.animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1.2)",opacity:1,offset:.2},{transform:`translate(${dx*over}px,${dy*over}px) scale(${miss?.5:1})`,opacity:miss?0:1}],{duration:430,delay:i*32,easing:"cubic-bezier(.5,0,.8,.5)",fill:"both"}).finished.catch(()=>{}).then(()=>d.remove());}
    setTimeout(()=>{if(!f.isConnected)return;const hit=atk?f.querySelector(".ty9-shoot"):m,S=(...k)=>hit.animate(k.map(t=>({transform:t})),{duration:c==="x4"?620:420,easing:"ease-out"});
      if(miss){hit.animate([{opacity:1},{opacity:.25},{opacity:1}],{duration:480});}
      else if(c==="h"||c==="q"){if(!atk){const s=f.querySelector(".ty9-shield");s?.animate([{opacity:0,transform:"scale(.7)"},{opacity:1,transform:"scale(1.08)",offset:.3},{opacity:0,transform:"scale(1.2)"}],{duration:620});}S("none","translateX(3px)","none");}
      else{const k=c==="x4"?16:c==="x2"?10:5,w=atk?1:1;S("none",`translateX(${k*w}px) rotate(3deg)`,`translateX(${-k}px)`,`translateX(${k/2}px)`,"none");hit.animate([{filter:"none"},{filter:"brightness(2.4)"},{filter:"none"}],{duration:300});}
      const t=document.createElement("b");t.className="ty9-pop";t.textContent=miss?"Imune!":DICE[c]==="normal"?"Acertou":DICE[c];t.style.left=b.left-r.left+b.width/2+"px";t.style.top=Math.max(26,b.top-r.top+10)+"px";f.appendChild(t);setTimeout(()=>t.remove(),1100);
    },400);
  }

  function paint(){
    if(!host)return;const p=cur();
    if(p&&p.id!==lastId){lastId=p.id;ui.sel=null;ui.foe=[];ui.tera=false;}
    const f=host.contains(document.activeElement)?document.activeElement:null,a=f&&[...f.attributes].find(x=>/^data-ty9/.test(x.name));
    host.innerHTML=html();
    if(a)host.querySelector(`[${a.name}="${CSS.escape(a.value)}"]:not(:disabled)`)?.focus({preventScroll:true});
  }
  let timer=0;const later=()=>{clearTimeout(timer);timer=setTimeout(()=>{try{mount();paint();}catch(e){console.warn(e);}},40);};
  function mount(){
    const slot=document.querySelector('[data-slot="types"]');if(!slot||host?.isConnected)return;
    slot.insertAdjacentHTML("afterbegin",`<div class="ty9-host"></div>`);host=slot.firstElementChild;
    host.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;const d=b.dataset;let go=false;
      if(d.ty9v){ui.view=d.ty9v;}
      else if(d.ty9t){go=true;if(ui.view==="def")ui.sel=d.ty9t;else{const i=ui.foe.indexOf(d.ty9t);if(i>=0){if(ui.foe.length>1)ui.foe.splice(i,1);}else ui.foe=[...ui.foe.slice(-1),d.ty9t];}}
      else if(d.ty9c){ui.cat=d.ty9c;}
      else if(d.ty9d){const n=d.ty9d.endsWith("+")?1:-1;if(d.ty9d[0]==="p")ui.pw=Math.min(120,Math.max(20,ui.pw+20*n));else ui.q=Math.min(8,Math.max(0,ui.q+n));}
      else if(d.ty9==="tera"){ui.tera=!ui.tera;ui.sel=null;}
      else if(d.ty9==="again")go=true;
      else if(d.ty9p){const p=(state.pokemon||[]).find(x=>String(x.id)===d.ty9p);if(!p)return;const keep=ui.sel;state.currentId=p.id;current=getCurrent();lastId=p.id;ui.sel=keep;ui.tera=false;ui.foe=[];sfx("select");renderAll();try{debouncedSave();}catch(x){}paint();return;}
      else return;
      if(d.ty9c||d.ty9d)try{localStorage.setItem("hh_ty9",JSON.stringify({pw:ui.pw,q:ui.q,cat:ui.cat}));}catch(x){}
      sfx("select");paint();
      if(go){const f=host.querySelector(".ty9-field"),r=f.getBoundingClientRect();if(d.ty9t&&(r.top<60||r.top>innerHeight*.6))f.scrollIntoView({block:"center",behavior:calm()?"auto":"smooth"});shoot();}
    });
  }
  function boot(){
    later();["hh:render","hh:pokemonchange"].forEach(n=>document.addEventListener(n,later));
    const g=document.querySelector(".matchup-groups");if(g)new MutationObserver(later).observe(g,{childList:true,subtree:true});
    const n=document.getElementById("sumName");if(n)new MutationObserver(later).observe(n,{childList:true,characterData:true,subtree:true});
    setTimeout(later,1000);
  }
  window.hhTypes={defense,gem,refresh:later};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else setTimeout(boot,0);
})();
