/* ============================================================
   V8 — Clube de Troca: Pokémon, itens e dinheiro, ao vivo entre quem está na Mesa.
   • Saguão: quem está com a ficha aberta aparece aceso. Chamar abre a sala nos dois lados.
   • Sala: cada um monta a oferta e o outro vê na hora, dentro da cápsula. Os dois
     apertam Pronto e a máquina troca. Mexer na oferta tira o Pronto dos dois.
   • O recado ao vivo só desenha a tela. Quem guarda e entrega é o servidor (trade-v8.js):
     cada lado confere a impressão digital da oferta antes de fechar, e nada some se a rede cair.
   • Quem está fora recebe uma proposta para responder depois.
   As regras da combinação (combina, mudou) rodam no Node: tests/troca-viva.test.cjs.
   ============================================================ */
(function(root){
  "use strict";
  /* ---------- regras ---------- */
  const lado=()=>({v:0,h:"",n:0,L:[],pronto:false,viu:0});
  /* os dois disseram Pronto olhando para a mesma versão das duas ofertas */
  const combina=(a,b)=>!!(a.pronto&&b.pronto&&a.viu===b.v&&b.viu===a.v&&(a.n||b.n));
  function mudou(de,novo){const v=Number(novo.v)||0;if(v<de.v)return false;const outra=v!==de.v;Object.assign(de,{v,h:String(novo.h||""),n:Math.max(0,Math.min(13,Number(novo.n)||0)),pronto:!!novo.pronto,viu:Number(novo.viu)||0});if(outra||Array.isArray(novo.L))de.L=Array.isArray(novo.L)?novo.L.slice(0,13):[];return outra;}
  const regras={lado,combina,mudou};
  if(typeof module!=="undefined"&&module.exports){module.exports=regras;return;}
  if(typeof document==="undefined"||typeof state==="undefined")return;

  /* ---------- utilidades ---------- */
  const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  const H=()=>root.hhTrade,PT=()=>root.hhParty,M=()=>root.hhMesa,sfx=n=>{try{root.hhClassicSfx?.[n]?.();}catch(e){}},calma=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const br=n=>`₽ ${Number(n||0).toLocaleString("pt-BR")}`,ic=(n,s=18)=>root.hhIcons?.svg(n,s)||"",espera=ms=>new Promise(r=>setTimeout(r,ms));
  const arteDe=p=>{const u=String(p?.imageUrl||"");if(u&&!/^\[/.test(u))return u;const id=Number(p?.apiData?.pokemonId||p?.dex)||0;return id?`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`:"";};
  const urlOk=u=>/^(https:\/\/|assets\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(String(u||""))?String(u):"";
  const itemArte=s=>s?root.hhItemIcone?.(s)||`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${encodeURIComponent(s)}.png`:"";
  const chip=t=>{try{return t?typeIconHtml(t,true):"";}catch(e){return esc(t||"");}};
  const dinheiro=()=>H().have({a:"money",n:1});
  const PORTA="cdt8";

  /* ---------- Mochila em linhas ---------- */
  function mochila(){
    const o=[];try{BAG_CONSUMABLE_BY_SLUG.forEach((it,slug)=>{const q=bagQuantity(slug);if(q>0)o.push({id:"bag:"+slug,slug,name:it.name,q});});}catch(e){}
    for(const i of ensureTrainerData().inventory?.items||[]){const q=Math.floor(Number(i.qty||0));if(q<1)continue;let it=null;try{it=officialItemByQuery(i.name);if(it&&String(it.name).toLowerCase()!==String(i.name).toLowerCase())it=null;}catch(e){}
      o.push({id:"inv:"+i.id,slug:it?.apiName||"",sprite:i.sprite||"",ic:i.icon,name:i.name,q});}
    return o.sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
  }
  const iconeItem=w=>w.slug||w.sprite?`<img src="${esc(itemArte(w.slug||w.sprite))}" alt="" loading="lazy">`:`<i>${esc(/^[a-z:]+$/i.test(w.ic||"")?"◆":w.ic||"◆")}</i>`;
  function empacota(id,n){const w=mochila().find(q=>q.id===id);if(!w)return null;n=Math.min(n,w.q,999);if(n<1)return null;if(id.startsWith("bag:"))return {a:w.slug,n};if(w.slug&&H().okSlug(w.slug))return {a:w.slug,n};const i=H().custom(ensureTrainerData().inventory.items.find(x=>"inv:"+x.id===id));return i?{i,n}:null;}

  /* ---------- estado ---------- */
  let el=null,cena=null;
  const nova=()=>({mons:[],itens:{},grana:0});
  const U={modo:"saguao",aba:"mons",busca:"",esc:nova(),alvo:null,troca:null,nota:"",erro:"",ocupado:false,ver:null,chamando:null,recado:""};
  /* a sala: {com:{id,nome,look}, sid, lider, meu, dele, fase, visto} */
  let V=null;
  const minis=new Map();
  async function mini(u){
    if(!/^data:/.test(u))return urlOk(u);const k=u.length+u.slice(-60);if(minis.has(k))return minis.get(k);let r="";
    try{const im=new Image();await new Promise((a,b)=>{im.onload=a;im.onerror=b;im.src=u;});const s=Math.min(1,200/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));c.getContext("2d").drawImage(im,0,0,c.width,c.height);r=c.toDataURL("image/webp",.8);}catch(e){}
    minis.set(k,r);return r;
  }
  /* a oferta de verdade, pronta para o servidor */
  async function monta(E=U.esc){
    const L=[];
    for(const id of E.mons){const p=state.pokemon.find(q=>String(q.id)===String(id));if(!p)continue;const c=JSON.parse(JSON.stringify(p));
      if(M()?.shrink){c.imageUrl=await M().shrink(c.imageUrl);if(c.gimmicks?.mega?.snapshot?.imageUrl)c.gimmicks.mega.snapshot.imageUrl=await M().shrink(c.gimmicks.mega.snapshot.imageUrl);for(const h of c.evolutionHistory||[])if(h?.snap?.imageUrl)h.snap.imageUrl=await M().shrink(h.snap.imageUrl);}
      L.push({p:c,n:1});}
    for(const [id,n] of Object.entries(E.itens)){const q=empacota(id,n);if(q)L.push(q);}
    const g=Math.min(dinheiro(),Math.floor(E.grana||0));if(g>0)L.push({a:"money",n:g});
    return H().limpa(L);
  }
  /* o que o outro precisa para ver a oferta, sem mandar a ficha inteira */
  async function resume(L){
    const o=[];for(const q of L){if(!q.p){o.push(q.a?{a:q.a,n:q.n}:{i:{name:q.i.name,icon:q.i.icon,sprite:q.i.sprite||""},n:q.n});continue;}const p=q.p;
      o.push({p:{n:p.name,lv:p.level,t:[p.type1,p.type2].filter(Boolean),img:await mini(arteDe(p)),sh:p.shiny?1:0,ab:p.abilityName||"",it:p.heldItem||"",na:p.natureName||p.nature||"",ha:Number(p.happiness||0),st:p.stats||{},hp:Number(p.maxHp||0),mv:(p.moves||[]).filter(m=>m&&m.name&&m.active!==false).slice(0,6).map(m=>[String(m.name).slice(0,40),m.type||""])},n:1});}
    return o;
  }

  /* ---------- presença e recados ---------- */
  const online=()=>new Map((PT()?.list?.()||[]).map(o=>[o.id,o]));
  const manda=(k,d={},to=V?.com.id)=>to&&PT()?.troca(to,{k,s:V?.sid||d.s||"",...d});
  /* sem boneco escolhido, vale o personagem com o nome da pessoa */
  const meuLook=()=>{try{const l=root.hhExplore?.look?.()||"",n=root.hhTrainerSprites?.byName?.(PT().name())?.id;return l&&l!=="ranger"?l:n||l;}catch(e){return "";}};
  let pulso=0,chamada=0;
  const ultimo={};
  function ouve(p){
    if(p.k==="chama"){
      if(Date.now()-(ultimo[p.id]||0)<1500)return;ultimo[p.id]=Date.now();
      if(V&&V.fase!=="fim"&&V.com.id!==p.id){PT().troca(p.id,{k:"nao",s:p.s,ocupado:1});return;}
      if(U.chamando===p.id){aceita(p);return;}// os dois se chamaram ao mesmo tempo
      convite(p);return;}
    if(p.k==="vem"&&U.chamando===p.id&&p.s===U.sid){clearTimeout(chamada);U.chamando=null;fechaConvite();entra({id:p.id,nome:p.n,look:p.l},p.s,true);return;}
    if(p.k==="nao"&&U.chamando===p.id){clearTimeout(chamada);U.chamando=null;diz(p.ocupado?`${p.n} está em outra troca.`:`${p.n} não pode trocar agora.`);return;}
    if(p.k==="desiste"){fechaConvite(p.id);return;}
    if(!V||p.id!==V.com.id||p.s!==V.sid)return;V.visto=Date.now();
    if(p.k==="of"){const m=mudou(V.dele,p);if(m){V.meu.pronto=false;sfx("type");cena?.troca("ele",V.dele.L);}else if(V.dele.pronto)sfx("select");pinta();confere();}
    else if(p.k==="pede")oferta(true);
    else if(p.k==="fez"){V.tid=String(p.tid||"");V.acorda?.();}
    else if(p.k==="resp"||p.k==="ok")V.acorda?.();
    else if(p.k==="sai"){if(V.fase==="monta"||V.fase==="fim"){const n=V.com.nome;sai(true);diz(`${n} saiu da sala.`);}}
  }
  function bate(){
    if(!V)return;manda("oi");
    if(V.fase==="monta"&&Date.now()-V.visto>25000){const n=V.com.nome;sai(true);diz(`A conexão com ${n} caiu. Nada foi trocado.`);}
  }
  function chama(id){
    const o=online().get(id);if(!o)return diz("Essa pessoa acabou de sair.");
    U.chamando=id;U.sid=H().uuid();manda("chama",{s:U.sid,l:meuLook()},id);sfx("select");clearTimeout(chamada);
    chamada=setTimeout(()=>{if(U.chamando!==id)return;manda("desiste",{s:U.sid},id);U.chamando=null;diz(`${o.name} não respondeu. A pessoa pode precisar recarregar a página.`);},35000);pinta();
  }
  function desiste(){if(U.chamando){manda("desiste",{s:U.sid},U.chamando);U.chamando=null;clearTimeout(chamada);pinta();}}
  function aceita(p){fechaConvite();if(U.chamando&&U.chamando!==p.id)desiste();clearTimeout(chamada);const mutuo=U.chamando===p.id;U.chamando=null;
    // chamada cruzada: vale a sala de quem tem o menor id, igual dos dois lados
    const sid=mutuo&&PT().id()<p.id?U.sid:p.s,lider=mutuo?PT().id()<p.id:false;
    if(!mutuo)PT().troca(p.id,{k:"vem",s:p.s,l:meuLook()});entra({id:p.id,nome:p.n,look:p.l},sid,lider);}
  /* convite: aparece em qualquer canto da ficha */
  let cartao=null;
  function fechaConvite(id){if(cartao&&(!id||cartao.dataset.id===id)){cartao.remove();cartao=null;}}
  function convite(p){
    fechaConvite();const d=document.createElement("div");d.className="cdt8-convite";d.dataset.id=p.id;d.setAttribute("role","alertdialog");d.setAttribute("aria-label","Convite para troca");
    d.innerHTML=`<span class="cdt8-conv-ic">${root.hhTradePc?.icon?.(34)||""}</span><p><b>${esc(p.n)}</b> quer trocar com você</p><button type="button" class="cdt8-b go">Entrar na sala</button><button type="button" class="cdt8-b">Agora não</button>`;
    const [y,n]=d.querySelectorAll("button");y.onclick=()=>aceita(p);n.onclick=()=>{PT().troca(p.id,{k:"nao",s:p.s});fechaConvite();};document.body.append(d);cartao=d;sfx("page");setTimeout(()=>{if(cartao===d)fechaConvite();},35000);
  }

  /* ---------- a sala ---------- */
  function entra(com,sid,lider){
    abre();V={com:{id:com.id,nome:String(com.nome||"Treinador").slice(0,18),look:String(com.look||"").slice(0,24)},sid,lider,meu:lado(),dele:lado(),fase:"monta",visto:Date.now(),real:[]};
    Object.assign(U,{modo:"viva",aba:"mons",busca:"",esc:nova(),ver:null,erro:"",recado:""});H().S.viva=com.id;clearInterval(pulso);pulso=setInterval(bate,4000);
    sfx("level");pinta(true);cena?.limpa();oferta(true);manda("pede");
  }
  function sai(quieto){
    if(!V)return;if(!quieto)manda("sai");V.fora=true;V.acorda?.();V=null;H().S.viva="";clearInterval(pulso);Object.assign(U,{modo:"saguao",esc:nova(),ver:null});cena?.limpa();H().sync();pinta(true);
  }
  let fila=Promise.resolve();
  /* minha oferta mudou: nova versão, Pronto cai dos dois lados */
  function mexeu(){
    if(U.modo!=="viva"){pinta();return;}const v=V;
    fila=fila.then(async()=>{if(V!==v||v.fase!=="monta")return;const L=await monta(),h=H().digital(L);if(V!==v||h===v.meu.h&&v.meu.v)return;v.real=L;Object.assign(v.meu,{v:v.meu.v+1,h,n:L.length,L:await resume(L),pronto:false});v.dele.pronto=false;cena?.troca("eu",v.meu.L);oferta(true);pinta();}).catch(e=>console.error("troca:",e));
    pinta();
  }
  function oferta(tudo){if(!V)return;const {v,h,n,pronto,viu,L}=V.meu;manda("of",{v,h,n,pronto,viu,...(tudo?{L}:{})});}
  async function pronto(){
    if(!V||V.fase!=="monta")return;await fila;if(!V)return;
    if(V.meu.pronto){V.meu.pronto=false;oferta();pinta();return;}
    // o Pokémon pode ter mudado (Mestre, nuvem) desde que entrou na oferta
    const L=await monta();if(!V)return;if(H().digital(L)!==V.meu.h&&V.meu.v){diz("Sua oferta mudou. Confira e aperte de novo.");return mexeu();}
    if(!V.meu.n&&!V.dele.n){diz("Escolham alguma coisa primeiro.");return;}
    V.meu.pronto=true;V.meu.viu=V.dele.v;sfx("select");oferta();pinta();confere();
  }
  function confere(){if(V&&V.fase==="monta"&&combina(V.meu,V.dele))fecha(V);}
  /* espera uma condição, conferindo o servidor de tempo em tempo ou quando o outro avisa */
  async function ate(v,f,ms){
    const fim=Date.now()+ms;for(;;){const r=f();if(r)return r;if(Date.now()>fim)throw new Error("O outro lado não respondeu.");
      await Promise.race([espera(1600),new Promise(ok=>{v.acorda=ok;})]);v.acorda=null;await H().sync();}
  }
  async function fecha(v){
    v.fase="selando";v.meu.pronto=v.dele.pronto=true;oferta();pinta();let veio=null,erro="",tid="";
    const X=v.real,eu=!!v.meu.n,ele=!!v.dele.n,com=v.com.id,ch=v.dele.h,naoBate="A oferta que chegou não é a que estava na tela. Nada foi trocado.";
    const tira=H().aoReceber((t,itens,mons)=>{if(t.status==="done"&&(t.from===com||t.to===com)&&(!tid||t.id===tid)&&(!ele||H().digital(itens)===ch))veio={itens,mons,id:t.id};});
    try{
      if(eu&&(v.lider||!ele)){
        tid=H().uuid();await H().make(com,X,{id:tid,gift:!ele});manda("fez",{tid},com);
        if(ele){const t=await ate(v,()=>H().S.trades.find(q=>q.id===tid&&q.status==="reply"),28000);
          if(H().digital(t.back)!==ch){await H().refuse(tid);throw new Error(naoBate);}
          await H().accept(tid);manda("ok",{},com);await ate(v,()=>veio,20000);}
      }else if(eu){
        // o outro abre a troca; eu confiro o que ele pôs e respondo com o meu
        const t=await ate(v,()=>H().S.trades.find(q=>q.from===com&&q.status==="open"&&(v.tid?q.id===v.tid:H().digital(q.give)===ch)),24000);tid=t.id;
        if(H().digital(t.give)!==ch){await H().refuse(tid);throw new Error(naoBate);}
        await H().reply(tid,X);manda("resp",{},com);await ate(v,()=>veio,30000);
      }else await ate(v,()=>veio,26000);
    }catch(e){
      erro=e.message||"A troca falhou.";if(/fetch|network|load failed/i.test(erro))erro="A internet caiu no meio. Nada se perde: o que saiu volta para você.";
      const t=H().S.trades.find(q=>q.id===tid);if(!veio&&t&&(t.status==="open"||v.lider))try{await H().refuse(tid);}catch(x){}
      if(!veio)await H().sync();
      if(!veio&&H().S.trades.some(q=>q.id===tid))erro+=" A proposta ficou guardada no saguão: dá para concluir ou cancelar lá.";
    }finally{tira();}
    if(V!==v&&!veio)return;
    if(erro&&!veio&&ele){if(V===v){v.fase="monta";v.meu=lado();v.tid="";v.dele.pronto=false;U.esc=nova();mexeu();}diz(erro);sfx("error");return;}
    if(erro&&!veio){if(V===v){v.fase="monta";v.meu=lado();U.esc=nova();mexeu();}diz(erro);sfx("error");return;}
    v.veio=veio||{itens:[],mons:[]};if(V!==v)return;v.fase="anima";pinta();
    try{await cena.filme(v.meu.L,v.dele.L);}catch(e){console.error("troca:",e);}
    if(V!==v)return;v.fase="fim";v.evo=v.veio.mons.map(p=>{try{const L=root.hhEvolution?.optionsOf(p)||[];return L.some(o=>o.trade&&root.hhEvolution.statusOf(p,o).ready)?p:null;}catch(e){return null;}}).filter(Boolean);
    sfx("level");pinta(true);
  }
  function denovo(){if(!V)return;const v=V;Object.assign(v,{fase:"monta",meu:{...lado(),v:v.meu.v},dele:{...lado(),v:v.dele.v},real:[],veio:null,evo:null,tid:"",visto:Date.now()});U.esc=nova();cena?.limpa();mexeu();manda("pede");pinta(true);}

  /* ---------- proposta para quem está fora ---------- */
  async function comigo(f,ok){if(U.ocupado)return;U.ocupado=true;pinta();try{await f();U.ocupado=false;Object.assign(U,{modo:"saguao",esc:nova(),alvo:null,troca:null,nota:""});sfx("level");diz(ok);pinta(true);}catch(e){U.ocupado=false;diz(e.message||"Não deu certo agora.");sfx("error");pinta();}}
  async function envia(gift){
    const L=await monta();if(!L.length)return diz("Escolha o que você vai dar.");const n=U.alvo.name,lista=L.map(H().label).join(", ");
    if(gift&&!confirm(`Dar ${lista} para ${n}? Não volta.`))return;
    const t=U.troca;return comigo(()=>t?H().reply(t.id,L):H().make(U.alvo.id,L,{gift,note:U.nota}),gift?`Presente entregue para ${n}.`:t?`Resposta enviada. Agora ${n} confirma.`:`Proposta enviada para ${n}. O que você ofereceu fica guardado até lá.`);
  }

  /* ---------- tela ---------- */
  let dizT=0;
  function diz(s){U.recado=s;if(!el||el.hidden){try{showToast(s);}catch(e){}return;}const q=el.querySelector(".cdt8-diz");if(q){q.textContent=s;q.hidden=false;clearTimeout(dizT);dizT=setTimeout(()=>{q.hidden=true;U.recado="";},6500);}}
  function abre(){
    if(!el){el=document.createElement("section");el.id="hhClube";el.className="cdt8";el.hidden=true;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Clube de Troca");
      el.innerHTML=`<header class="cdt8-top"><button type="button" class="cdt8-b" data-ct="sai">← Voltar</button><h2>Clube de Troca</h2><button type="button" class="cdt8-b" data-ct="codigo" title="Receber ou mandar um Pokémon por código">Código</button></header>
        <div class="cdt8-corpo"><div class="cdt8-palco"><img class="cdt8-sala" src="assets/troca/sala.png?v=1" alt=""><canvas class="cdt8-c1" aria-hidden="true"></canvas><img class="cdt8-sala cdt8-vidro" src="assets/troca/vidro.png?v=1" alt=""><canvas class="cdt8-c2" aria-hidden="true"></canvas><b class="cdt8-nome eu"></b><b class="cdt8-nome ele"></b></div>
        <p class="cdt8-diz" role="status" hidden></p><div class="cdt8-painel"></div></div>`;
      document.body.append(el);el.addEventListener("click",clica);el.addEventListener("input",escreve);
      el.addEventListener("error",e=>{if(e.target.tagName==="IMG"&&!e.target.classList.contains("cdt8-sala"))e.target.style.visibility="hidden";},true);cena=root.hhTrocaCena?.(el.querySelector(".cdt8-palco"));}
    if(el.hidden){el.hidden=false;document.body.classList.add("cdt8-open");cena?.liga();if(!calma())el.animate([{opacity:0},{opacity:1}],{duration:160});}
  }
  function open(){
    if(V){abre();pinta(true);return;}abre();Object.assign(U,{modo:"saguao",ver:null,erro:""});pinta(true);PT()?.lobby?.();H()?.sync?.().then?.(()=>pinta());
  }
  function close(){
    if(V){if(V.fase==="selando"||V.fase==="anima")return diz("A máquina está trabalhando. Espere um instante.");if(V.fase==="monta"&&(V.meu.n||V.dele.n)&&!confirm("Sair da sala de troca? Nada é trocado."))return;sai();return;}
    if(U.modo!=="saguao"){Object.assign(U,{modo:"saguao",esc:nova(),alvo:null,troca:null});pinta(true);return;}
    fechaTudo();
  }
  function fechaTudo(){desiste();if(!el)return;el.hidden=true;document.body.classList.remove("cdt8-open");cena?.para();}
  const cel=(q,x="")=>{
    if(q.p){const p=q.p;return `<span class="cdt8-cel mon">${urlOk(p.img)?`<img src="${esc(urlOk(p.img))}" alt="">`:"<i>?</i>"}<span><b>${esc(p.n)}${p.sh?" ✦":""}</b><small>Lv. ${esc(p.lv)}${p.it?` · ${esc(p.it)}`:""}</small></span>${x}</span>`;}
    if(q.a==="money")return `<span class="cdt8-cel"><i class="gr">₽</i><span><b>${br(q.n)}</b></span>${x}</span>`;
    const n=q.a?H().nameOf({a:q.a}):q.i?.name;return `<span class="cdt8-cel">${iconeItem(q.a?{slug:q.a}:{sprite:/^[a-z0-9-]+$/.test(q.i?.sprite||"")?q.i.sprite:"",ic:q.i?.icon})}<span><b>${esc(n)}</b><small>×${esc(q.n)}</small></span>${x}</span>`;
  };
  /* lista do servidor (ficha inteira) no formato curto da tela */
  const curto=L=>(L||[]).map(q=>q.p?{p:{n:q.p.name,lv:q.p.level,img:arteDe(q.p),sh:q.p.shiny,it:q.p.heldItem},n:1}:q);
  function saguao(){
    const S=H()?.S||{},on=online(),dentro=M()?.joined?.();
    if(!dentro)return `<div class="cdt8-vazio"><b>Entre na Mesa para trocar ao vivo</b><p>A troca acontece entre jogadores da mesma Mesa.</p><div><button type="button" class="cdt8-b go" data-ct="mesa">Abrir Mesa</button><button type="button" class="cdt8-b" data-ct="codigo">Usar um código</button></div></div>`;
    const J=(S.players||[]).map(p=>({...p,on:on.has(p.id),look:on.get(p.id)?.look})).sort((a,b)=>b.on-a.on||a.name.localeCompare(b.name,"pt-BR")),T=S.trades||[];
    return `${S.err?`<p class="cdt8-err">${esc(S.err)}</p>`:""}<section><h3>Na Mesa</h3>${J.length?`<div class="cdt8-gente">${J.map(p=>`<article class="${p.on?"on":""}"><span class="cdt8-rosto">${rosto(p)}</span><span><b>${esc(p.name)}</b><small>${p.on?"Online":"Fora agora"}</small></span>${U.chamando===p.id?`<button type="button" class="cdt8-b" data-ct="desiste">Chamando… cancelar</button>`:p.on?`<button type="button" class="cdt8-b go" data-ct="chama" data-v="${esc(p.id)}"${U.chamando?" disabled":""}>Chamar</button>`:""}<button type="button" class="cdt8-b" data-ct="deixa" data-v="${esc(p.id)}" title="A pessoa responde quando abrir a ficha">Deixar proposta</button></article>`).join("")}</div>`:`<p class="cdt8-nada">${S.on?"Ainda não tem outro jogador na sua Mesa.":"Procurando a Mesa…"}</p>`}</section>
      ${T.length?`<section><h3>Propostas</h3><div class="cdt8-props">${T.map(t=>{const meu=t.from===S.me,o=meu?t.toName:t.fromName,vez=H().mineTurn(t),L=(a,z)=>a?.length?curto(a).map(q=>cel(q)).join(""):`<p>${z}</p>`;
        return `<article class="${vez?"vez":""}"><div><small>Você dá</small>${L(meu?t.give:t.back,vez?"Escolha a sua parte":"Nada")}</div><i>⇄</i><div><small>${esc(o)} dá</small>${L(meu?t.back:t.give,"Ainda não respondeu")}</div>${t.note?`<p class="nota">“${esc(t.note)}”</p>`:""}<footer>${vez?t.status==="open"?`<button type="button" class="cdt8-b go" data-ct="resp" data-v="${esc(t.id)}">Responder</button>`:`<button type="button" class="cdt8-b go" data-ct="aceita" data-v="${esc(t.id)}">Aceitar</button>`:`<small>Esperando ${esc(o)}</small>`}<button type="button" class="cdt8-b" data-ct="recusa" data-v="${esc(t.id)}">${vez?"Recusar":"Cancelar"}</button></footer></article>`;}).join("")}</div></section>`:""}`;
  }
  function rosto(p){try{const n=root.hhTrainerSprites?.byName?.(p.name)?.id,id=(p.look!=="ranger"||!n)&&(root.hhTrainerSprites?.all||[]).some(q=>q.id===p.look)?p.look:n||"ranger";return `<img src="${root.hhTrainerSprites.url(id,"down",0)}" alt="">`;}catch(e){return "";}}
  function escolher(){
    const E=U.esc,q=U.busca.trim().toLowerCase(),H2=H(),nI=Object.keys(E.itens).length;
    const abas=[["mons","Pokémon",E.mons.length],["itens","Itens",nI],["grana","Dinheiro",E.grana>0?1:0]];
    let corpo="";
    if(U.aba==="mons"){const L=state.pokemon.filter(p=>!q||String(p.name||"").toLowerCase().includes(q));corpo=`<div class="cdt8-grade">${L.map(p=>{const s=E.mons.includes(String(p.id));return `<button type="button" class="cdt8-op${s?" on":""}" data-ct="mon" data-v="${esc(p.id)}" aria-pressed="${s}">${arteDe(p)?`<img src="${esc(arteDe(p))}" alt="" loading="lazy">`:"<i>?</i>"}<b>${esc(p.name||"Sem nome")}</b><small>Lv. ${esc(p.level||1)}${(p.storageGroup||"team")==="team"?" · Equipe":""}</small></button>`;}).join("")||`<p class="cdt8-nada">Nenhum Pokémon com esse nome.</p>`}</div>`;}
    else if(U.aba==="itens"){const L=mochila().filter(w=>!q||w.name.toLowerCase().includes(q));corpo=`<div class="cdt8-grade">${L.map(w=>{const n=E.itens[w.id]||0;return `<div class="cdt8-op item${n?" on":""}"><button type="button" data-ct="item" data-v="${esc(w.id)}" data-d="1">${iconeItem(w)}<b>${esc(w.name)}</b><small>${n?`${n} de ${w.q}`:`×${w.q}`}</small></button>${n?`<span><button type="button" data-ct="item" data-v="${esc(w.id)}" data-d="-1" aria-label="Menos ${esc(w.name)}">−</button><button type="button" data-ct="item" data-v="${esc(w.id)}" data-d="1" aria-label="Mais ${esc(w.name)}">+</button><button type="button" data-ct="item" data-v="${esc(w.id)}" data-d="all">Tudo</button></span>`:""}</div>`;}).join("")||`<p class="cdt8-nada">${q?"Nenhum item com esse nome.":"Sua Mochila está vazia."}</p>`}</div>`;}
    else corpo=`<div class="cdt8-grana"><label>Quanto você dá?<input type="number" min="0" max="${dinheiro()}" step="50" inputmode="numeric" data-ci="grana" value="${E.grana||""}" placeholder="0"></label><small>Você tem ${br(dinheiro())}</small></div>`;
    return `<div class="cdt8-abas" role="tablist">${abas.map(([k,n,c])=>`<button type="button" role="tab" data-ct="aba" data-v="${k}" aria-selected="${U.aba===k}">${n}${c?`<em>${c}</em>`:""}</button>`).join("")}${U.aba!=="grana"?`<input type="search" data-ci="busca" value="${esc(U.busca)}" placeholder="Procurar" aria-label="Procurar">`:""}</div>${corpo}`;
  }
  function mesaDe(titulo,L,quem,st){return `<div class="cdt8-lado ${quem}${st?" ok":""}"><header><b>${esc(titulo)}</b>${st==null?"":`<em>${st?"Pronto":"Escolhendo"}</em>`}</header><div>${L.length?L.map((q,i)=>quem==="ele"&&q.p?`<button type="button" data-ct="ver" data-v="${i}" title="Ver ${esc(q.p.n)}">${cel(q)}</button>`:cel(q)).join(""):`<p>${quem==="eu"?"Escolha abaixo o que você dá":"Nada ainda"}</p>`}</div></div>`;}
  const ST=[["atk","Atk"],["def","Def"],["spa","SpA"],["spd","SpD"],["spe","Spe"]];
  function detalhe(){const p=V?.dele.L[U.ver]?.p;if(!p)return "";const T=(Array.isArray(p.t)?p.t:[]).slice(0,2);return `<div class="cdt8-ver" role="dialog" aria-label="${esc(p.n)}"><div>${urlOk(p.img)?`<img src="${esc(urlOk(p.img))}" alt="">`:""}<section><h3>${esc(p.n)}${p.sh?" ✦":""}</h3><p>Lv. ${esc(p.lv)} ${T.map(chip).join(" ")}</p><dl>${[["Ability",p.ab],["Nature",p.na],["Item",p.it],["Amizade",`${Number(p.ha)||0}/255`]].filter(q=>q[1]).map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl></section><ul class="st"><li><small>HP</small><b>${Number(p.hp)||0}</b></li>${ST.map(([k,n])=>`<li><small>${n}</small><b>${Number(p.st?.[k])||0}</b></li>`).join("")}</ul><ul class="mv">${(Array.isArray(p.mv)?p.mv:[]).slice(0,6).map(m=>`<li>${chip(m?.[1])} ${esc(m?.[0])}</li>`).join("")}</ul><button type="button" class="cdt8-b" data-ct="ver" data-v="">Fechar</button></div></div>`;}
  function viva(){
    const v=V,n=v.com.nome;
    if(v.fase==="selando"||v.fase==="anima")return `<div class="cdt8-mesas">${mesaDe("Você dá",v.meu.L,"eu",true)}${mesaDe(`${n} dá`,v.dele.L,"ele",true)}</div><p class="cdt8-espera">${v.fase==="selando"?"Selando a troca. Não feche a página.":"Trocando"}</p>`;
    if(v.fase==="fim"){const L=v.dele.L;return `<div class="cdt8-fim"><h3>${L.length?`Você recebeu`:`Entregue para ${esc(n)}`}</h3>${L.length?`<div class="cdt8-ganho">${L.map(q=>cel(q)).join("")}</div>`:""}${v.veio.mons.length?`<p>${v.veio.mons.map(p=>`${esc(p.name)} ${p.storageGroup==="team"?"entrou na Equipe":"foi para o PC"}`).join(". ")}.</p>`:""}<footer>${(v.evo||[]).map(p=>`<button type="button" class="cdt8-b go" data-ct="evolui" data-v="${esc(p.id)}">${esc(p.name)} pode evoluir</button>`).join("")}<button type="button" class="cdt8-b go" data-ct="denovo">Trocar de novo</button>${v.veio.mons[0]?`<button type="button" class="cdt8-b" data-ct="ficha" data-v="${esc(v.veio.mons[0].id)}">Ver ficha</button>`:""}<button type="button" class="cdt8-b" data-ct="deixaSala">Sair da sala</button></footer></div>`;}
    return `<div class="cdt8-mesas">${mesaDe("Você dá",v.meu.L,"eu",v.meu.pronto)}${mesaDe(`${n} dá`,v.dele.L,"ele",v.dele.pronto)}</div>
      <div class="cdt8-fecha"><button type="button" class="cdt8-b go${v.meu.pronto?" on":""}" data-ct="pronto"${v.meu.n||v.dele.n?"":" disabled"}>${v.meu.pronto?`Esperando ${esc(n)}… mudar`:"Pronto"}</button><small>${v.meu.n&&!v.dele.n?`${esc(n)} não ofereceu nada: vira um presente.`:!v.meu.n&&v.dele.n?"Você não ofereceu nada: vira um presente.":"A troca acontece quando os dois apertam Pronto."}</small></div>${escolher()}${detalhe()}`;
  }
  function carta(){
    const t=U.troca,E=U.esc,q=E.mons.length+Object.keys(E.itens).length+(E.grana>0?1:0);
    return `<div class="cdt8-carta"><h3>${t?"Responder a":"Proposta para"} ${esc(U.alvo.name)}</h3>${t?`<div class="cdt8-ganho">${curto(t.give).map(x=>cel(x)).join("")}</div>`:`<input maxlength="80" data-ci="nota" value="${esc(U.nota)}" placeholder="Recado: o que você quer em troca" aria-label="Recado">`}<footer><button type="button" class="cdt8-b go" data-ct="envia"${q&&!U.ocupado?"":" disabled"}>${U.ocupado?"Enviando…":t?"Enviar resposta":"Propor troca"}</button>${t?"":`<button type="button" class="cdt8-b" data-ct="presente"${q&&!U.ocupado?"":" disabled"}>Dar de presente</button>`}</footer></div>${escolher()}`;
  }
  let antes="";
  function pinta(topo){
    if(!el||el.hidden)return;const P=el.querySelector(".cdt8-painel"),h=U.modo==="viva"&&V?viva():U.modo==="carta"&&U.alvo?carta():saguao();
    el.dataset.modo=U.modo;el.dataset.fase=V?.fase||"";const nomes=el.querySelectorAll(".cdt8-nome");nomes[0].textContent=PT()?.name?.()||"Você";nomes[1].textContent=V?.com.nome||"";nomes[1].hidden=!V;cena?.gente(meuLook()||PT()?.name?.(),PT()?.name?.(),V?.com);
    if(h===antes&&!topo)return;antes=h;const f=P.querySelector(":focus"),ci=f?.dataset.ci,at=f?.selectionStart,g=P.querySelector(".cdt8-grade")?.scrollTop||0,y=el.scrollTop;P.innerHTML=h;const G=P.querySelector(".cdt8-grade");if(G&&!topo)G.scrollTop=g;el.scrollTop=topo?0:y;
    if(ci){const n=P.querySelector(`[data-ci="${ci}"]`);n?.focus({preventScroll:true});try{n.setSelectionRange(at,at);}catch(e){}}
  }
  let tI=0;
  function escreve(e){const k=e.target.dataset.ci;if(!k)return;if(k==="busca"){U.busca=e.target.value;pinta();}else if(k==="nota"){U.nota=e.target.value;antes="";}else if(k==="grana"){U.esc.grana=Math.max(0,Math.min(dinheiro(),Math.floor(Number(e.target.value)||0)));antes="";clearTimeout(tI);tI=setTimeout(mexeu,450);}}
  function clica(e){
    const b=e.target.closest("[data-ct]");if(!b||b.disabled)return;const a=b.dataset.ct,v=b.dataset.v,E=U.esc,S=H()?.S;
    if(a==="sai")return close();
    if(a==="codigo"){if(V&&V.fase!=="fim")return diz("Termine a troca ao vivo primeiro.");fechaTudo();root.hhTradePc?.codigo?.();return;}
    if(a==="mesa"){fechaTudo();M()?.open?.();return;}
    if(a==="chama")return chama(v);if(a==="desiste")return desiste();
    if(a==="deixa"||a==="resp"){const t=a==="resp"?S.trades.find(q=>q.id===v):null,p=t?{id:t.from,name:t.fromName}:S.players.find(q=>q.id===v);if(!p)return;Object.assign(U,{modo:"carta",alvo:p,troca:t,esc:nova(),aba:"mons",busca:"",nota:""});sfx("select");pinta(true);return;}
    if(a==="aceita"){const t=S.trades.find(q=>q.id===v);if(!t||!confirm(`Trocar ${t.give.map(H().label).join(", ")} por ${t.back.map(H().label).join(", ")}?`))return;return comigo(()=>H().accept(v),"Troca feita!");}
    if(a==="recusa")return comigo(()=>H().refuse(v),"Troca desfeita. Tudo voltou para os donos.");
    if(a==="envia")return envia(false);if(a==="presente")return envia(true);
    if(a==="aba"){U.aba=v;U.busca="";sfx("select");pinta();return;}
    if(a==="ver"){U.ver=v===""?null:Number(v);pinta();return;}
    if(a==="pronto")return pronto();if(a==="denovo")return denovo();if(a==="deixaSala")return sai();
    if(a==="ficha"||a==="evolui"){const p=state.pokemon.find(q=>String(q.id)===v);if(!p)return;sai();fechaTudo();root.hhExplore?.close?.();state.currentId=p.id;try{current=getCurrent();renderAll();setActiveSheetPage?.("page1");}catch(x){}if(a==="evolui"){const i=(root.hhEvolution.optionsOf(p)||[]).findIndex(o=>o.trade&&root.hhEvolution.statusOf(p,o).ready);if(i>=0)root.hhEvolution.openPreview(i);}return;}
    if(U.modo==="viva"&&V?.fase!=="monta")return;
    if(a==="mon"){const i=E.mons.indexOf(v);if(i>=0)E.mons.splice(i,1);else{if(E.mons.length>=H().MAXP)return diz(`No máximo ${H().MAXP} Pokémon por troca.`);if(state.pokemon.length-E.mons.length<=1)return diz("Você precisa ficar com pelo menos um Pokémon.");E.mons.push(v);}sfx("select");return mexeu();}
    if(a==="item"){const w=mochila().find(q=>q.id===v);if(!w)return;const n=E.itens[v]||0,k=b.dataset.d==="all"?w.q:n+Number(b.dataset.d);if(k>0&&!n&&Object.keys(E.itens).length>=H().MAXI)return diz(`No máximo ${H().MAXI} itens diferentes por troca.`);if(k<1)delete E.itens[v];else E.itens[v]=Math.min(w.q,k,999);sfx("type");return mexeu();}
  }
  document.addEventListener("keydown",e=>{if(!el||el.hidden)return;if(e.key==="Escape"){e.stopImmediatePropagation();if(U.ver!=null){U.ver=null;pinta();}else close();}else e.stopPropagation();},true);
  window.addEventListener("pagehide",()=>{if(V)manda("sai");});
  function boot(){
    if(!PT()||!H())return;PT().onTroca(ouve);PT().on(()=>{if(U.modo==="saguao")pinta();});H().on(()=>{if(U.modo==="saguao")pinta();conta();});conta();
    // o antigo PC de Troca abre o Clube; o código continua lá dentro
    const pc=root.hhTradePc;if(pc&&!pc.codigo){pc.codigo=pc.open;pc.open=open;}
  }
  /* quantas propostas esperam resposta, no botão do PC */
  function conta(){const n=H().count();document.querySelectorAll(".cdt8-conta").forEach(q=>{q.textContent=n||"";q.hidden=!n;});}
  root.hhClube={open,close,conta,regras,get sala(){return V;},get cena(){return cena;}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})(typeof window!=="undefined"?window:globalThis);
