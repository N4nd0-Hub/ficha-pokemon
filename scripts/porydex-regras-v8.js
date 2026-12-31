/* ============================================================
   V8 — Registro da Pokédex do jogador: vistos, capturados e prêmios.
   Guardado em state.trainer.dex = {v:[chaves vistas], c:[capturadas], r:[prêmios pegos], livre:versão da senha}.
   Chave: número da Pokédex ("25") ou "g"+8 letras do id para fakemon do Pokédex GM.
   Roda no Node (tests/porydex.test.cjs). A tela é porydex-v8.js.
   ============================================================ */
(function(root){
  "use strict";
  const TOTAL=1025,nk=s=>String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const chaveGm=s=>s.classification==="fakemon"&&!s.megaOnly?"g"+String(s.gmId||s.id).replace(/^gm-/,"").slice(0,8):Number(s.dex)>0?(root.hhFormas?.porId.has(Number(s.dex))?"f":"")+Number(s.dex):"g"+String(s.gmId||s.id).replace(/^gm-/,"").slice(0,8);
  /* índices da lista oficial [[id, nome, número, padrão, tipos]] */
  function indice(L=[]){const id={},nome={};for(const [i,n,d,def] of L){id[i]=d;if(!(n in nome)||def)nome[n]=d;if(def){const b=n.split("-")[0];if(!(b in nome))nome[b]=d;}}return {id,nome};}
  /* de um Pokémon de batalha, selvagem ou ficha para a chave; "" quando não dá para saber */
  function chave(m,cat=[],I={id:{},nome:{}}){
    if(!m)return "";if(/^(g[0-9a-z-]{4,8}|\d{1,4})$/.test(m.dk||""))return m.dk;{const f=/^f\d{5}$/.test(m.dk||"")&&formas()?.de(m);if(f)return String(f.dex);}
    const api=m.apiData||{},gm=m.gmId||api.gmCatalogId||(/^gm-/.test(api.integratedSpeciesId||"")?api.integratedSpeciesId:"");
    if(gm){const g=String(gm).replace(/^gm-/,"").split(":")[0],s=cat.find(x=>String(x.gmId)===g);return s?chaveGm(s):"g"+g.slice(0,8);}
    const n=Number(m.apiData?(api.custom||/Manual|IntegratedCustom/.test(api.source||"")?0:api.pokemonId||String(m.dex||"").replace(/\D/g,"")):m.dex)||0;
    if(n>0&&n<=TOTAL)return String(n);if(n&&I.id[n])return String(I.id[n]);
    for(const q of [api.speciesName,m.species,m.name]){const k=nk(q);if(!k)continue;const s=cat.find(x=>!x.megaOnly&&x.classification==="fakemon"&&(nk(x.name)===k||nk(x.slug)===k));if(s)return chaveGm(s);if(I.nome[k])return String(I.nome[k]);}
    return "";
  }
  /* formas alternativas (formas-v8.js) têm registro próprio, "f"+id, além do número da espécie */
  const formas=()=>root.hhFormas||null;
  function chaveForma(m){const f=formas()?.de(m);return f?"f"+f.id:"";}
  const lista=x=>Array.isArray(x)?[...new Set(x.filter(k=>typeof k==="string"&&k.length<12))]:[];
  function registro(T){const d=T.dex&&typeof T.dex==="object"&&!Array.isArray(T.dex)?T.dex:T.dex={};if(!d.ok){d.v=lista(d.v);d.c=lista(d.c);d.r=lista(d.r);d.livre=Number(d.livre)||0;d.ok=1;}return d;}
  /* devolvem true quando é novidade */
  function viu(T,k){if(!k)return false;const d=registro(T);if(d.v.includes(k))return false;d.v.push(k);return true;}
  function pegou(T,k){if(!k)return false;const d=registro(T);viu(T,k);if(d.c.includes(k))return false;d.c.push(k);return true;}
  /* fichas do jogador: ficha criada à mão só conta como capturada depois da primeira batalha (dexManual) */
  function confere(T,mons,fk){let novo=0;for(const p of mons||[]){const k=fk(p);if(k&&(p.dexManual?viu(T,k):pegou(T,k)))novo++;}return novo;}
  const conta=T=>{const d=registro(T),n=(L,t)=>L.filter(k=>(/^[gf]/.exec(k)?.[0]||"")===t).length;return {v:n(d.v,""),c:n(d.c,""),ev:n(d.v,"g"),ec:n(d.c,"g"),fv:n(d.v,"f"),fc:n(d.c,"f")};};
  /* prêmios: [quantos, dinheiro, [[item, quantidade]…]] */
  const TRILHAS={
    v:{n:"Vistos",p:[[10,1000,[["poke-ball",10]]],[25,2000,[["great-ball",10]]],[50,3000,[["dusk-ball",10]]],[100,5000,[["ultra-ball",15]]],[200,8000,[["rare-candy",3]]],[300,10000,[["ability-capsule",1]]],[450,15000,[["rare-candy",5]]],[650,20000,[["max-revive",5]]],[850,30000,[["lucky-egg",1]]],[1025,100000,[["rare-candy",15]]]]},
    c:{n:"Capturados",p:[[5,1500,[["great-ball",5]]],[10,2500,[["quick-ball",5]]],[20,4000,[["rare-candy",1]]],[35,6000,[["ultra-ball",10]]],[50,8000,[["soothe-bell",1]]],[75,10000,[["rare-candy",3]]],[100,15000,[["rare-candy",5]]],[150,20000,[["ability-capsule",2]]],[200,30000,[["lucky-egg",1]]],[300,50000,[["rare-candy",8]]],[500,100000,[["ability-capsule",3]]]]},
    ev:{n:"Extras vistos",p:[[5,2000,[["luxury-ball",5]]],[15,5000,[["rare-candy",2]]],[30,8000,[["ultra-ball",15]]],[50,15000,[["ability-capsule",1]]],[75,25000,[["rare-candy",5]]]]},
    ec:{n:"Extras capturados",p:[[3,3000,[["luxury-ball",10]]],[8,6000,[["rare-candy",3]]],[15,10000,[["ability-capsule",1]]],[25,20000,[["ability-capsule",2]]],[40,40000,[["rare-candy",10]]]]}
  };
  function premios(T){const d=registro(T),n=conta(T);return Object.entries(TRILHAS).map(([k,t])=>({k,n:t.n,tem:n[k],L:t.p.map(([q,din,it])=>({id:k+q,q,din,it,pego:d.r.includes(k+q),pode:n[k]>=q&&!d.r.includes(k+q)}))}));}
  /* marca como pego e devolve o prêmio; null se não pode */
  function pega(T,id){const p=premios(T).flatMap(t=>t.L).find(x=>x.id===id);if(!p||!p.pode)return null;registro(T).r.push(id);return p;}
  const api={TOTAL,nk,chaveGm,indice,chave,chaveForma,registro,viu,pegou,confere,conta,TRILHAS,premios,pega};root.hhPoryRegras=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
