/* ============================================================
   V8 — Equipamento de campo: o que o treinador leva para ajudar nos testes.
   Ficam no Inventário de Viagem (trainer-inventory-v6.js) e são vendidos na Loja de Campo, na ficha ou com a Guarda.
     passivo: vale só de estar na mochila (o melhor de cada perícia, sem somar dois iguais)
     bônus:   gasto antes de um teste, soma no alvo
     garante: gasto no lugar do teste, sem rolar
     ativo:   usado na hora, pelo botão Itens da missão
   A parte de contas roda no Node (tests/pericias.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const A=[["life","Vida"],["body","Corpo"],["mind","Mente"],["presence","Presença"],["spirit","Espírito"]];
  const p=(key,a,name,price,sprite,per,desc,x={})=>({key,a,name,price,sprite,desc,tipo:"passivo",per:per?{[per]:15}:null,...x}),c=(key,a,name,price,sprite,tipo,desc,x={})=>({key,a,name,price,sprite,desc,tipo,...x});
  const L=[
    p("eq-manto","life","Manto Corta-Vento",3500,"silk-scarf","","Chuva, vento, neve e areia não atrapalham mais seus testes.\nEm lugares gelados, o frio sobe pela metade.",{vento:1}),
    p("eq-joelheira","life","Joelheiras Reforçadas",2800,"protector","","Quedas e acidentes tiram metade da Vida.",{queda:1}),
    p("eq-cantil","life","Cantil de Viagem",2200,"fresh-water","","Andar no mato gasta metade da Vida.",{cantil:1}),
    p("eq-saco","life","Saco de Dormir",3000,"assault-vest","","Cada descanso recupera 15% a mais da Vida.",{sono:15}),
    c("eq-tonico","life","Tônico de Campo",450,"moomoo-milk","ativo","Recupera 20 de Vida na hora."),
    c("eq-curativo","life","Curativo de Campo",400,"potion","garante","Trata um Pokémon ferido sem precisar de teste.",{per:"medicina"}),
    p("eq-luvas","body","Luvas de Escalada",3200,"protective-pads","atletismo","+15 em Atletismo."),
    p("eq-botas","body","Botas Leves",3200,"heavy-duty-boots","acrobacia","+15 em Acrobacia."),
    p("eq-capa","body","Capa de Sombra",4200,"covert-cloak","furtividade","+15 em Furtividade."),
    p("eq-solado","body","Solado Macio",2600,"float-stone","","Correr não chama mais atenção dos vigias.",{macio:1}),
    c("eq-gancho","body","Gancho de Escalada",450,"escape-rope","garante","Sobe um paredão sem precisar de teste.",{uso:"escalar"}),
    c("eq-vara","body","Mola de Salto",400,"stretchy-spring","garante","Atravessa um rio estreito sem precisar de teste.",{uso:"saltar"}),
    c("eq-cabra","body","Chave Mestra",500,"works-key","garante","Abre uma caixa trancada ou uma armadilha, sem barulho e sem teste.",{uso:"abrir"}),
    c("eq-energia","body","Barra de Energia",250,"rage-candy-bar","bonus","+20 no próximo teste de Corpo.",{mais:20}),
    c("eq-fumaca","body","Bomba de Fumaça",600,"smoke-ball","ativo","Quem estiver perseguindo você perde o rastro."),
    c("eq-camufla","body","Pó de Camuflagem",700,"silver-powder","ativo","Por 20 segundos, ninguém nota você de longe."),
    p("eq-oculos","mind","Óculos de Campo",3000,"safety-goggles","percepcao","+15 em Percepção."),
    p("eq-lupa","mind","Lupa de Bolso",3000,"zoom-lens","investigacao","+15 em Investigação."),
    p("eq-guia","mind","Guia de Rastros",3000,"explorer-kit","sobrevivencia","+15 em Sobrevivência."),
    p("eq-maleta","mind","Maleta de Socorros",3000,"medal-box","medicina","+15 em Medicina."),
    c("eq-cafe","mind","Café Forte",250,"berry-juice","bonus","+20 no próximo teste de Mente.",{mais:20}),
    c("eq-revela","mind","Pó Revelador",550,"energy-powder","garante","Mostra uma prova, um rastro ou um esconderijo sem precisar de teste.",{uso:"achar"}),
    p("eq-apito","presence","Apito de Treinador",3000,"soothe-bell","adestramento","+15 em Adestramento."),
    p("eq-broche","presence","Broche da Guarda",3400,"gold-leaf","persuasao","+15 em Persuasão."),
    p("eq-oculosesc","presence","Óculos Escuros",3000,"black-glasses","intimidacao","+15 em Intimidação."),
    p("eq-disfarce","presence","Kit de Disfarce",3200,"reaper-cloth","enganacao","+15 em Enganação."),
    c("eq-mel","presence","Bala de Mel",250,"honey","bonus","+20 no próximo teste de Presença.",{mais:20}),
    c("eq-petisco","presence","Petisco de Campo",500,"sweet-apple","garante","Acalma um Pokémon selvagem sem precisar de teste.",{uso:"acalmar"}),
    c("eq-passe","presence","Passe Falso",700,"pass-orb","garante","Um vigia deixa você passar sem precisar de teste.",{uso:"passar"}),
    c("eq-chocalho","presence","Chocalho",300,"shell-bell","ativo","Faz barulho longe de você: os vigias por perto olham para outro lado."),
    p("eq-sal","spirit","Amuleto de Sal",3400,"clear-amulet","ocultismo","+15 em Ocultismo."),
    p("eq-pena","spirit","Pena da Sorte",5200,"fairy-feather","","Seus críticos saem com 5 pontos a mais.",{critico:5}),
    c("eq-incenso","spirit","Incenso Calmo",250,"lax-incense","bonus","+20 no próximo teste de Espírito.",{mais:20}),
    c("eq-vela","spirit","Vela Ritual",550,"odd-incense","garante","Abre uma inscrição antiga ou uma chama perdida sem precisar de teste.",{per:"ocultismo"}),
    c("eq-talisma","spirit","Talismã da Sorte",900,"spell-tag","repete","Depois de falhar em qualquer teste, role de novo.")
  ];
  const I=Object.fromEntries(L.map(q=>[q.key,q]));
  /* clima: [perícia, ajuste, texto] */
  const CL={rain:[["atletismo",-10],["acrobacia",-10],["sobrevivencia",-10],["furtividade",10]],wind:[["acrobacia",-10],["percepcao",-5]],fog:[["percepcao",-15],["furtividade",10]],snow:[["atletismo",-10],["acrobacia",-10]],neve:[["atletismo",-10],["acrobacia",-10]],sand:[["percepcao",-10],["atletismo",-5]]},CN={rain:"Chuva",wind:"Vento",fog:"Névoa",snow:"Nevasca",neve:"Neve",sand:"Areia"};
  /* ajustes de um teste. tem(key) → quantos · corre = teste de corrida, salto ou fuga */
  function ajustes(tem,per,{clima="",corre=0}={}){
    const o=[],b=L.filter(q=>q.tipo==="passivo"&&q.per?.[per]&&tem(q.key)>0).sort((x,y)=>y.per[per]-x.per[per])[0];if(b)o.push([b.name,b.per[per]]);
    if(corre&&tem("runningshoes")>0)o.push(["Sapatos de Corrida",25]);const v=(CL[clima]||[]).find(q=>q[0]===per);if(v&&(v[1]>0||!(tem("eq-manto")>0)))o.push([CN[clima],v[1]]);return o;
  }
  const marca=(tem,f)=>L.some(q=>q[f]&&q.tipo==="passivo"&&tem(q.key)>0)?L.find(q=>q[f]).key&&L.find(q=>q[f])[f]:0;
  /* o que dá para gastar num teste desta perícia */
  const gastos=(tem,per,attr,uso="")=>L.filter(q=>tem(q.key)>0&&(q.tipo==="bonus"&&q.a===attr||q.tipo==="garante"&&(q.uso?q.uso===uso:q.per===per)));
  const loja=()=>L.map(q=>({key:q.key,name:q.name,icon:"px:compass",sprite:q.sprite,category:q.tipo==="passivo"?"trainer":"exploration",price:q.price,desc:`${q.desc}\n${({passivo:"Passivo: basta ter.",bonus:"Gasto antes de um teste.",garante:"Gasto no lugar do teste.",ativo:"Usado na hora, na missão.",repete:"Gasto depois de uma falha."})[q.tipo]}`}));
  const API={A,L,I,ajustes,marca,gastos,loja,CL};if(typeof module!=="undefined"&&module.exports)module.exports=API;root.hhEquip=API;
  if(!root.document)return;
  /* ---------- no navegador ---------- */
  const inv=()=>{const t=ensureTrainerData();t.inventory=t.inventory||{};const v=t.inventory;v.items=Array.isArray(v.items)?v.items:[];return v.items;},tem=k=>inv().reduce((a,i)=>a+(i.key===k?Math.max(0,Number(i.qty)||0):0),0);
  API.tem=tem;API.sprite=k=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${I[k]?.sprite||"poke-ball"}.png`;API.passivo=f=>marca(tem,f);
  API.da=(k,n=1)=>{const q=loja().find(z=>z.key===k);if(!q)return false;const e=inv().find(i=>i.key===k);if(e)e.qty=Number(e.qty||0)+n;else inv().push({id:"eq"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),...q,qty:n});return true;};
  API.gasta=k=>{const e=inv().find(i=>i.key===k&&Number(i.qty)>0);if(!e)return false;e.qty=Number(e.qty)-1;return true;};
  API.sorteia=()=>{const C=L.filter(q=>q.tipo!=="passivo");return C[Math.floor(Math.random()*C.length)];};
  /* loja dentro do mundo */
  let box=null;const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])),br=n=>"₽ "+Number(n).toLocaleString("pt-BR");
  API.fecha=()=>{box?.remove();box=null;window.hhWorld?.focus?.();};Object.defineProperty(API,"on",{get:()=>!!box?.isConnected});
  API.abre=(c,modo="loja",usar)=>{
    API.fecha();let aba="body";box=document.createElement("div");box.className="eqc8";box.setAttribute("role","dialog");box.setAttribute("aria-label",modo==="loja"?"Loja de Campo":"Itens de campo");
    const pinta=()=>{const t=c.trainer(),M=modo==="loja"?L.filter(q=>q.a===aba):L.filter(q=>q.tipo==="ativo"&&tem(q.key)>0);
      box.innerHTML=`<section><header><b>${modo==="loja"?"Loja de Campo":"Itens"}</b>${modo==="loja"?`<em>${br(t.money||0)}</em>`:""}<button type="button" data-q="x" aria-label="Fechar">✕</button></header>${modo==="loja"?`<nav>${A.map(([k,n])=>`<button type="button" data-a="${k}" aria-pressed="${k===aba}">${n}<small>${Math.trunc(Number(t.attributes?.[k]||0))}</small></button>`).join("")}</nav>`:""}<div class="l">${M.length?M.map(q=>{const n=tem(q.key),um=q.tipo==="passivo"&&n>0;return `<article class="${q.tipo}"><img src="${API.sprite(q.key)}" alt="" width="40" height="40"><div><b>${esc(q.name)}${n&&!um?` <i>×${n}</i>`:""}</b><small>${esc(q.desc).replace(/\n/g," ")}</small></div>${modo==="loja"?um?"<u>Você tem</u>":`<button type="button" data-k="${q.key}" ${Number(t.money||0)<q.price?"disabled":""}>${br(q.price)}</button>`:`<button type="button" data-u="${q.key}">Usar</button>`}</article>`;}).join(""):`<p>${modo==="loja"?"":"Nenhum item para usar agora. A Loja de Campo fica com a Guarda de Plantão e na sua ficha, no Inventário de Viagem."}</p>`}</div></section>`;};
    box.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(!b){if(e.target===box)API.fecha();return;}const d=b.dataset;if(d.q)API.fecha();else if(d.a){aba=d.a;pinta();}else if(d.k){const q=I[d.k],t=c.trainer();if(Number(t.money||0)<q.price)return;t.money=Number(t.money)-q.price;API.da(q.key);c.save();c.sfx("coin");const y=box.querySelector(".l").scrollTop;pinta();box.querySelector(".l").scrollTop=y;c.toast(`${q.name} na mochila.`);}else if(d.u){const k=d.u;API.fecha();usar?.(k);}});
    box.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Escape")API.fecha();});for(const t of ["pointerdown","keyup","wheel"])box.addEventListener(t,e=>e.stopPropagation(),{passive:true});
    pinta();window.hhWorld.el.append(box);box.querySelector("nav button,article button,header button")?.focus({preventScroll:true});
  };
})(typeof window!=="undefined"?window:globalThis);
