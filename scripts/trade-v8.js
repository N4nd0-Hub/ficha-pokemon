/* ============================================================
   V8 — Itens que andam: o depósito do Chalé visto de qualquer lugar (hhStash) e a
   troca de itens entre os jogadores da mesa (hhTrade). As telas ficam no Pory.
   Troca: quem propõe entrega os itens ao servidor, o outro responde com os dele e
   quem propôs confirma. Nada some se a internet cair: o que saiu da Mochila fica
   anotado na ficha (trocas.out) até o servidor confirmar, e o que chega é anotado
   (trocas.ok) antes de avisar. As regras rodam no Node (tests/trade.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const MAXI=8,MAXN=999,MAXM=9999999,MAXP=3;
  /* ---------- regras ---------- */
  const txt=(s,n)=>String(s??"").replace(/[<>`]/g,"").replace(/"/g,"”").slice(0,n),int=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(Number(v)||0)));
  const plain=(v,d=0)=>v==null||typeof v==="boolean"?v:typeof v==="number"?(Number.isFinite(v)?v:0):typeof v==="string"?txt(v,300):d>3?null:Array.isArray(v)?v.slice(0,12).map(q=>plain(q,d+1)):Object.fromEntries(Object.entries(v).slice(0,16).filter(([k])=>/^\w{1,24}$/.test(k)&&k!=="__proto__").map(([k,q])=>[k,plain(q,d+1)]));
  const CATS=new Set(["held","consumables","balls","camping","exploration","other"]);
  /* item próprio da mesa (sem Itemdex): só os campos conhecidos, sem marcação */
  function custom(i){if(!i||typeof i!=="object"||!String(i.name||"").trim())return null;const o={name:txt(i.name,80),icon:String(i.icon??"📦").replace(/[^\p{L}\p{N}\p{Extended_Pictographic}\u200d\ufe0f:_-]/gu,"").slice(0,16)||"📦",category:/^[a-z]{2,16}$/.test(i.category||"")?i.category:"other",price:int(i.price,0,999999),desc:txt(i.desc,400)};
    if(/^[a-z0-9-]{1,60}$/.test(i.sprite||""))o.sprite=i.sprite;if(/^[a-z0-9_-]{1,24}$/i.test(i.key||""))o.key=i.key;for(const k of ["large","usable","backpack","rare"])if(i[k])o[k]=true;if(i.rest&&typeof i.rest==="object")o.rest={pct:int(i.rest.pct,0,100),hp:i.rest.hp==null?null:int(i.rest.hp,0,999)};for(const k of ["fx","tm"])if(i[k]&&JSON.stringify(i[k]).length<900)o[k]=plain(i[k]);return o;}
  /* Pokémon que veio de outro aparelho: mesmos campos, sem marcação HTML nem endereço estranho. Limpar duas vezes dá o mesmo */
  const semTag=s=>{let a=String(s).replace(/\u0000/g,""),b;do{b=a;a=a.replace(/<(?=[a-z!\/?])[^>]*>?/gi,"");}while(a!==b);return a;};
  function limpaV(v,k,d){
    if(v==null||typeof v==="boolean")return v??null;if(typeof v==="number")return Number.isFinite(v)?v:0;
    if(typeof v==="string"){if(v.startsWith("data:"))return /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]*$/i.test(v)?v:"";const s=semTag(v).slice(0,20000);return /^\s*(javascript|vbscript|data):/i.test(s)?"":s;}
    if(typeof v!=="object"||d>12)return null;if(Array.isArray(v))return v.slice(0,500).map(q=>limpaV(q,"",d+1));
    const o={};for(const q of Object.keys(v).slice(0,400))if(!/^(__proto__|constructor|prototype)$/.test(q)&&!/[<>"'`]/.test(q)&&v[q]!==undefined)o[q]=limpaV(v[q],q,d+1);return o;
  }
  function limpaMon(p){
    if(!p||typeof p!=="object"||Array.isArray(p)||!String(p.name||"").trim())return null;const o=limpaV(p,"",0);
    o.name=txt(o.name,60)||"Pokémon";o.level=int(o.level,1,100);for(const k of ["type1","type2","heldItem","abilityName"])if(o[k]!=null)o[k]=txt(o[k],60);if(o.id!=null)o.id=String(o.id).replace(/[^\w-]/g,"").slice(0,60);return o;
  }
  /* impressão digital da oferta: os dois lados conferem se o servidor entregou o que estava na tela */
  const canon=v=>v&&typeof v==="object"?Array.isArray(v)?`[${v.map(canon).join()}]`:`{${Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canon(v[k])).join()}}`:JSON.stringify(v??null);
  function digital(L){let a=0x811c9dc5,b=0x9e3779b9;for(const c of canon(L)){const n=c.codePointAt(0);a=Math.imul(a^n,16777619)>>>0;b=Math.imul(b+n,2654435761)>>>0;b^=b>>>13;}return (a>>>0).toString(36)+"-"+(b>>>0).toString(36);}
  /* o que veio de outro aparelho: {a:slug|"money",n} ou {i:item,n}. ok(slug) = existe no Itemdex */
  function cleanList(L,ok=()=>true){const o=[];for(const q of Array.isArray(L)?L.slice(0,MAXI+MAXP+1):[]){if(!q||typeof q!=="object")continue;if(q.p){const p=limpaMon(q.p);if(p&&o.filter(z=>z.p).length<MAXP)o.push({p,n:1});continue;}if(o.filter(z=>!z.p).length>MAXI)continue;const n=int(q.n,0,q.a==="money"?MAXM:MAXN);if(n<1)continue;if(q.a){if(/^[a-z0-9-]{1,60}$/.test(q.a)&&(q.a==="money"||ok(q.a)))o.push({a:q.a,n});}else{const i=custom(q.i);if(i)o.push({i,n});}}return o;}
  /* compara a ficha com o servidor. Devolve o que devolver, confirmar, receber e avisar */
  function plan(led,trades,me,skip=new Set()){
    const by=new Map(trades.map(t=>[t.id,t])),give=[],drop=[],got=[],ack=[];
    for(const id in led.out||{}){if(skip.has(id))continue;const t=by.get(id),mine=t&&(t.from===me||t.back);if(mine)drop.push(id);else give.push(id);}
    for(const t of trades){if(t.status!=="done"&&t.status!=="cancel")continue;const from=t.from===me,items=t.status==="done"?(from?t.back:t.give):(from?t.give:t.back)||[];if(!(led.ok||[]).includes(t.id))got.push({t,items:items||[]});ack.push(t.id);}
    return {give,drop,got,ack};
  }
  /* depósito do Chalé: chave da despensa → item da Mochila. conv = item do Itemdex que vira ingrediente */
  const FR=["oran","pecha","cheri","chesto","rawst","aspear","leppa","sitrus","lum"],AP=["red","yellow","blue","green","pink","white","black"];
  const OWN={leite:["Leite","🥛",60],ovo:["Ovo","🥚",60],mel:["Mel","🍯",70],banana:["Banana","🍌",40],trigo:["Trigo","🌾",45],arroz:["Arroz","🍚",55],milho:["Milho","🌽",75],ervaverde:["Erva Vital","🌿",0],ervarubra:["Erva Rubra","🌿",0],ervaceleste:["Erva Celeste","🌿",0],farinha:["Farinha","🌾",110],oleo:["Óleo","🫙",230],tempero:["Tempero","🧂",0],sal:["Sal","🧂",55],coco:["Coco","🥥",90],cristal:["Cristal","💎",0],madeira:["Madeira","🪵",12],pedra:["Pedra","🪨",10],fibra:["Fibra","🌿",14],pinha:["Pinha","🌰",0]};
  const NOTE="Do Chalé. Guarde no depósito para a mesa usar.";
  const STASH=[...FR.map(k=>({k:"f"+k,g:"fruta",a:k+"-berry"})),...AP.map(k=>({k:"ap"+k,g:"apricorn",a:k+"-apricorn"})),...Object.entries(OWN).map(([k,[n,ic,price]])=>({k,n,g:/^(madeira|pedra|fibra|pinha|cristal)$/.test(k)?"material":"cozinha",i:{name:n,icon:ic,category:"other",price,desc:NOTE},conv:{mel:"honey",leite:"moomoo-milk"}[k]||""}))];
  const rules={txt,custom,cleanList,limpaMon,digital,MAXP,plan,STASH,OWN,NOTE,MAXI,MAXN,MAXM};
  if(typeof module!=="undefined"&&module.exports){module.exports=rules;return;}
  if(typeof document==="undefined")return;

  /* ---------- Mochila: a mesma no Chalé e na aventura ---------- */
  const T=()=>{try{return ensureTrainerData();}catch(e){return {};}},toast=s=>{try{showToast(s);}catch(e){}},sfx=n=>{try{root.hhClassicSfx?.[n]?.();}catch(e){}};
  const isBag=s=>typeof BAG_CONSUMABLE_BY_SLUG!=="undefined"&&BAG_CONSUMABLE_BY_SLUG.has(s),dex=s=>typeof POKEAPI_ITEM_BY_SLUG!=="undefined"?POKEAPI_ITEM_BY_SLUG.get(s):null,okSlug=s=>isBag(s)||!!dex(s);
  const inv=()=>{const t=T();t.inventory=t.inventory||{};return t.inventory.items=Array.isArray(t.inventory.items)?t.inventory.items:[];};
  async function keep(){try{saveState();}catch(e){}try{await flushLocalSave?.();}catch(e){}}
  const nameOf=q=>q.p?`${q.p.name} (Lv. ${q.p.level||1})`:q.a==="money"?`₽ ${q.n.toLocaleString("pt-BR")}`:q.a?(isBag(q.a)?BAG_CONSUMABLE_BY_SLUG.get(q.a).name:dex(q.a)?.name||q.a):q.i.name,label=q=>q.p||q.a==="money"?nameOf(q):`${nameOf(q)} ×${q.n}`;
  const match=i=>q=>i.key&&q.key?q.key===i.key:txt(q.name,80).toLowerCase()===i.name.toLowerCase()&&(q.category||"other")===(i.category||"other");
  function have(q){if(q.p)return state.pokemon.length>1&&state.pokemon.some(p=>String(p.id)===String(q.p.id))?1:0;if(q.a==="money")return Math.max(0,Math.floor(Number(T().money||0)));if(q.a){if(isBag(q.a))return bagQuantity(q.a);const n=String(dex(q.a)?.name||"").toLowerCase();return inv().filter(i=>String(i.name).toLowerCase()===n).reduce((s,i)=>s+Number(i.qty||0),0);}return inv().filter(match(q.i)).reduce((s,i)=>s+Number(i.qty||0),0);}
  function take(L){const vai=L.filter(q=>q.p).length;if(L.some(q=>have(q)<q.n)||vai&&state.pokemon.length<=vai)return false;for(const q of L){if(q.p){tiraMon(q.p.id);continue;}if(q.a==="money"){T().money=Number(T().money||0)-q.n;continue;}if(q.a&&isBag(q.a)){setBagQuantity(q.a,bagQuantity(q.a)-q.n,{render:false,save:false});continue;}
      const f=q.a?i=>String(i.name).toLowerCase()===String(dex(q.a)?.name||"").toLowerCase():match(q.i),I=inv();let left=q.n;for(const i of I.filter(f)){const k=Math.min(left,Number(i.qty||0));i.qty=Number(i.qty)-k;left-=k;if(!left)break;}for(let j=I.length-1;j>=0;j--)if(f(I[j])&&!(I[j].qty>0))I.splice(j,1);}return true;}
  function tiraMon(id){state.pokemon=state.pokemon.filter(p=>String(p.id)!==String(id));if(String(state.currentId)===String(id))state.currentId=state.pokemon[0].id;try{current=getCurrent();}catch(e){}}
  /* Pokémon chegando. de = nome de quem mandou; sem nome é o próprio dono recebendo de volta */
  function poeMon(m,de){
    const p=JSON.parse(JSON.stringify(m));if(!de&&state.pokemon.some(q=>String(q.id)===String(p.id)))return null;
    if(de||!p.id){p.id=typeof uid==="function"?uid():Math.random().toString(36).slice(2,12);p.favorite=false;p.trocado={de:txt(de,30),at:Date.now()};}
    const cheia=state.pokemon.filter(q=>(q.storageGroup||"team")==="team").length>=6;p.storageGroup=cheia||!de&&p.storageGroup==="box"?"box":"team";delete p.pc;
    for(const f of ["repairPokemonMoves","ensurePage2Data","ensureProgression"])try{const g=p.storageGroup;root[f]?.(p);p.storageGroup=g;}catch(e){}
    state.pokemon.push(p);if(de){try{root.hhPorydex?.pegou(p);}catch(e){}try{root.hhLife?.addEntry(p,{kind:"auto",title:"Troca",text:`Veio de ${txt(de,30)} numa troca.`});}catch(e){}}return p;
  }
  function put(L,de){const mons=[];for(const q of L){if(q.p){const p=poeMon(q.p,de);if(p)mons.push(p);continue;}if(q.a==="money")T().money=Number(T().money||0)+q.n;else if(q.a&&isBag(q.a))setBagQuantity(q.a,bagQuantity(q.a)+q.n,{render:false,save:false});else if(q.a)root.hhItemsUI?.addOfficial?.(q.a,q.n);
      else{const e=inv().find(match(q.i));if(e)e.qty=Number(e.qty||0)+q.n;else inv().push({...JSON.parse(JSON.stringify(q.i)),id:"it"+Math.random().toString(36).slice(2,9),qty:q.n});}}return mons;}
  const redraw=()=>{try{renderAll();}catch(e){}};

  /* ---------- depósito do Chalé ---------- */
  const ST=()=>root.hhSitio,CH=()=>root.hhChalet;
  const as=(q,n)=>q.a?{a:q.a,n}:{i:q.i,n};
  let ready=false;
  root.hhStash={LIST:STASH.filter(q=>!q.a||okSlug(q.a)),NOTE,
    async load(){const M=root.hhMesa;if(!M?.joined?.()&&!M?.isGm?.())return "Entre na Mesa para ver o depósito do Chalé.";try{if(!CH().data.loaded||!CH().data.state)await CH().load();await ST().pull();ready=true;return "";}catch(e){return e.message||"Sem conexão.";}},
    get ready(){return ready;},store:q=>Number(ST()?.store?.[q.k]||0),mine:q=>have(as(q,1))+(q.conv&&okSlug(q.conv)?have({a:q.conv,n:1}):0),name:q=>q.a?nameOf({a:q.a}):q.n,
    async get(q,n){n=Math.min(500,n,this.store(q));if(n<1)return 0;if(!await ST().stock({[q.k]:-n},1))return 0;put([as(q,n)]);await keep();redraw();return n;},
    async give(q,n){n=Math.min(500,n,this.mine(q));if(n<1)return 0;const own=Math.min(n,have(as(q,1))),L=[...(own?[as(q,own)]:[]),...(n>own?[{a:q.conv,n:n-own}]:[])];if(!take(L))return 0;await keep();let ok=false;try{ok=await ST().stock({[q.k]:n},1);}catch(e){}if(!ok){put(L);await keep();}redraw();return ok?n:0;}};

  /* ---------- trocas ---------- */
  const M=()=>root.hhMesa,led=()=>{const t=T();t.trocas=t.trocas&&typeof t.trocas==="object"?t.trocas:{};t.trocas.out=t.trocas.out||{};t.trocas.ok=Array.isArray(t.trocas.ok)?t.trocas.ok:[];return t.trocas;};
  const S={on:false,off:false,busy:null,me:"",players:[],trades:[],err:"",seen:null,viva:""},recebe=new Set(),fly=new Set(),subs=new Set(),tell=()=>{try{root.hhWorld?.tell?.("trade",{});}catch(e){}};
  const changed=()=>{for(const f of subs)try{f();}catch(e){}};
  const norm=t=>({...t,fromName:txt(t.fromName,30),toName:txt(t.toName,30),note:txt(t.note,80),give:cleanList(t.give,okSlug),back:t.back?cleanList(t.back,okSlug):null});
  /* hh_trade_list2 entende Pokémon; sem ela (servidor antigo) valem só itens */
  let velha=false;
  async function lista(){if(!velha)try{return await M().prpc("hh_trade_list2",{});}catch(e){if(!/find the function|does not exist|schema cache/i.test(e.message||""))throw e;velha=true;}return M().prpc("hh_trade_list",{});}
  async function sync(){
    if(S.off||!M()?.joined?.())return;if(S.busy)return S.busy;
    return S.busy=(async()=>{try{
      const r=await lista();S.on=true;S.err="";S.me=String(r.me||"");S.players=(r.players||[]).map(p=>({id:String(p.id),name:txt(p.name,30)}));const L=(r.trades||[]).map(norm),l=led(),p=plan(l,L,S.me,fly);
      if(p.give.length||p.drop.length||p.got.length){
        for(const id of p.give){put(l.out[id]);delete l.out[id];}for(const id of p.drop)delete l.out[id];
        for(const {t,items} of p.got){const who=t.from===S.me?t.toName:t.fromName,mons=put(items,t.status==="done"?who||"outro treinador":"");l.ok=[...l.ok,t.id].slice(-80);for(const f of recebe)try{f(t,items,mons);}catch(e){}if(S.viva&&(t.from===S.viva||t.to===S.viva)&&t.status==="done")continue;const s=items.map(label).join(", ");if(t.status==="done"){if(items.length){toast(t.gift?`${who} te deu ${s}!`:`Troca feita com ${who}: ${s}.`);sfx("level");}}else if(items.length||t.by!==S.me)toast(`A troca com ${who} foi cancelada.${s?` Voltou para você: ${s}.`:""}`);}
        await keep();redraw();}
      for(const id of p.ack)M().prpc("hh_trade_ack",{p_trade:id}).catch(()=>{});
      S.trades=L.filter(t=>t.status==="open"||t.status==="reply");
      const wait=S.trades.filter(mineTurn).map(t=>t.id+t.status);if(S.seen)for(const t of S.trades)if(mineTurn(t)&&!S.seen.has(t.id+t.status)&&t.from!==S.viva&&t.to!==S.viva)toast(t.status==="open"?`${t.fromName} deixou uma proposta de troca para você.`:`${t.toName} respondeu à sua troca.`);else;else if(wait.length)toast(`Você tem ${wait.length} ${wait.length===1?"troca esperando":"trocas esperando"} no Clube de Troca.`);S.seen=new Set(wait);
    }catch(e){const s=e.message||"";if(/find the function|does not exist|schema cache/i.test(s)){S.off=true;S.on=false;}else S.err=s||"Sem conexão.";}S.busy=null;changed();})();
  }
  const mineTurn=t=>t.status==="open"?t.to===S.me:t.from===S.me;
  /* tira da Mochila, anota, salva e só então manda. Se der errado, o sync devolve */
  async function send(id,L,call){
    L=cleanList(L,okSlug);if(!L.length)throw new Error("Escolha o que você vai dar.");if(!take(L))throw new Error("Você não tem mais tudo isso, ou ficaria sem nenhum Pokémon.");const l=led();l.out[id]=L;fly.add(id);let err=null;
    try{await keep();redraw();if(!await call(L))err=new Error("Essa troca não está mais de pé.");}catch(e){err=e;}finally{fly.delete(id);}
    if(S.busy)await S.busy;await sync();tell();if(err&&!led().out[id]&&!S.trades.some(t=>t.id===id&&(t.from===S.me||t.back)))throw err;if(err&&led().out[id])throw new Error("Sem conexão. Tudo volta para você se a proposta não tiver chegado.");
  }
  const uuid=()=>crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
  async function close(id,ok){const r=await M().prpc("hh_trade_close",{p_trade:id,p_ok:!!ok});if(S.busy)await S.busy;await sync();tell();if(!r)throw new Error("Essa troca já mudou. Confira de novo.");}
  root.hhTrade={S,sync,label,uuid,digital,limpa:L=>cleanList(L,okSlug),have,MAXI,MAXP,aoReceber:f=>{recebe.add(f);return()=>recebe.delete(f);},nameOf,mineTurn,custom,isBag,okSlug,on:f=>{subs.add(f);return()=>subs.delete(f);},count:()=>S.on?S.trades.filter(mineTurn).length:0,
    make:(to,L,{gift=false,note="",id=uuid()}={})=>{return send(id,L,G=>M().prpc("hh_trade_make",{p_trade:id,p_to:to,p_give:G,p_gift:!!gift,p_note:txt(note,80)}));},
    reply:(id,L)=>send(id,L,B=>M().prpc("hh_trade_reply",{p_trade:id,p_back:B})),accept:id=>close(id,true),refuse:id=>close(id,false)};
  const tick=()=>{if(!document.hidden)sync();};setTimeout(tick,6000);setInterval(tick,45000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(tick,1500);});
})(typeof window!=="undefined"?window:globalThis);
