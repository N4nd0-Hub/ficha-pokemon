/* ============================================================
   V8 — A Enciclopédia acompanha a Pokédex GM sozinha.
   Cada espécie PUBLICADA traz as Abilities e os Moves dela: o que não é oficial entra nos mesmos
   bancos que a Enciclopédia, a busca de golpes e a ficha já usam, e mostra quem tem.
   Mudou o texto no GM, muda aqui; saiu do GM, sai daqui. Rascunho nunca aparece.
   junta() é pura (tests/ency-gm.test.cjs).
   ============================================================ */
(function(root){
  "use strict";
  const slug=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’.]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  /* mesma palavra com uma letra trocada, sobrando ou faltando ("Swager") */
  function quase(a,b){if(Math.abs(a.length-b.length)>1||a.length<6||a===b)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const f=(x,y)=>a.slice(i+x)===b.slice(i+y);return f(1,1)||f(1,0)||f(0,1);}
  const TP=/^(normal|fire|water|electric|grass|ice|fighting|poison|ground|flying|psychic|bug|rock|ghost|dragon|dark|steel|fairy)$/i;
  /* cat: catálogo publicado · fixasA/fixasM: o que já existe no site [{name}] · ofA/ofM: Set de slugs oficiais */
  function junta(cat,{fixasA=[],fixasM=[],ofA=new Set(),ofM=new Set()}={}){
    const A=new Map(),M=new Map(),sabeA=new Map([...ofA].map(k=>[k,k])),sabeM=new Map([...ofM].map(k=>[k,k]));for(const a of fixasA)sabeA.set(slug(a.name),slug(a.name));for(const m of fixasM)sabeM.set(slug(m.name),slug(m.name));
    const acha=(k,S)=>{if(S.has(k))return k;for(const q of S.keys())if(quase(k,q))return q;return k;};
    const img=x=>typeof x?.image==="string"?x.image:x?.image?.dataUrl||"";
    const dono=(L,d)=>{if(!L.some(x=>x.name===d.name))L.push(d);};
    for(const s of cat||[]){
      if(!s?.name)continue;const quando=Date.parse(s.publishedAt||"")||0,casa={name:s.name,img:img(s)};
      const abil=[];const ve=(a,d)=>{const n=String(a?.name||"").trim();if(n.length>1)abil.push([a,n,d]);};
      for(const a of s.abilities?.length?s.abilities:[s.ability])ve(a,casa);
      for(const f of s.forms||[]){const d={name:f.name||f.formName||s.name,img:img(f)||casa.img};for(const a of f.abilities?.length?f.abilities:[f.ability])ve(a,d);}
      for(const [a,n,d] of abil){const k=acha(slug(n),sabeA);if(!k)continue;const e=A.get(k)||{k,name:n,description:"",quando:-1,donos:[]},tx=String(a.description||"").trim();if(tx&&quando>=e.quando){e.description=tx;e.quando=quando;e.name=/^[a-z]/.test(n)&&!/^[a-z]/.test(e.name)?e.name:n;}dono(e.donos,d);A.set(k,e);}
      const G=[...(s.moves||[]).map(m=>[m,casa]),...(s.forms||[]).flatMap(f=>(f.moves||[]).map(m=>[m,{name:f.name||s.name,img:img(f)||casa.img}]))];
      for(const [m,d] of G){const n=String(m?.name||"").trim();if(n.length<2||!TP.test(m.type||"Normal"))continue;const k=acha(slug(n),sabeM);if(!k)continue;const e=M.get(k)||{k,name:n,dados:null,quando:-1,donos:[]};
        if(quando>=e.quando||!e.dados?.description&&m.description){const {learnLevel,learnMethod,source,...r}=m;e.dados=r;e.quando=quando;e.name=n;}dono(e.donos,{...d,lv:Number(m.learnLevel||0)});M.set(k,e);}
    }
    const temA=new Set(fixasA.map(a=>slug(a.name))),temM=new Set(fixasM.map(a=>slug(a.name)));
    return {A,M,novasA:[...A.values()].filter(e=>!temA.has(e.k)&&!ofA.has(e.k)),novosM:[...M.values()].filter(e=>!temM.has(e.k)&&!ofM.has(e.k))};
  }
  const api={junta,slug,quase};if(typeof module!=="undefined")module.exports=api;if(typeof document==="undefined")return;

  const LS="hh_ency_gm_vistos",SEMANA=6048e5;let R=null,sig="",pedido=0;
  const B=()=>root.HH_GM_CATALOG_BRIDGE,bancoA=()=>{try{return COMPENDIUM_ABILITIES;}catch(e){return [];}},bancoM=()=>{try{return CUSTOM_MOVE_BANK;}catch(e){return [];}};
  const tira=L=>{for(let i=L.length-1;i>=0;i--)if(L[i].gm)L.splice(i,1);};
  /* na primeira visita nada é novo; a lista chega em partes, então os primeiros minutos também contam como "já existia" */
  function vistos(ks){let v={};try{v=JSON.parse(localStorage.getItem(LS)||"{}")||{};}catch(e){}const t=Date.now(),n={...v};for(const q of ["a","m"])if(ks.some(k=>k[0]===q)&&!n["_"+q])n["_"+q]=t;for(const k of ks)if(n[k]===undefined)n[k]=t-n["_"+k[0]]<6e5?0:t;try{localStorage.setItem(LS,JSON.stringify(n));}catch(e){}return k=>t-(n[k]||0)<SEMANA;}
  function aplica(){
    const cat=(()=>{try{return B()?.getCatalog()||[];}catch(e){return [];}})();if(!cat.length)return;
    const a=bancoA(),m=bancoM(),fa=a.filter(x=>!x.gm),fm=m.filter(x=>!x.gm),of=root.hhEncy?.oficiaisA?.()||[];
    const q=JSON.stringify([of.length,cat.map(s=>[s.name,s.publishedAt,s.abilities,s.ability,s.moves,(s.forms||[]).map(f=>[f.name,f.ability,f.abilities,f.moves])])]);if(q===sig)return;sig=q;
    R=junta(cat,{fixasA:fa,fixasM:fm,ofA:new Set(of),ofM:new Set([...String(root.hhMovesOficiais||"").split("|").filter(Boolean),"vise-grip"])});
    /* sem a lista de oficiais carregada ainda não dá para dizer o que é criação */
    if(!of.length)R.novasA=[];const novo=vistos([...R.novasA.map(e=>"a:"+e.k),...R.novosM.map(e=>"m:"+e.k)]);tira(a);tira(m);
    /* criação do Mestre que já estava no site: o texto do GM é o que vale */
    for(const x of fa){if(x.gmAntes!==undefined){x.description=x.gmAntes;delete x.gmAntes;}const e=R.A.get(slug(x.name));let n=false;try{n=encyclopediaAbilityIsNando(x);}catch(z){}if(e?.description&&n&&x.group!=="Abilities exclusivas de Pokémon reworkados"&&!root.hhDomains?.find?.(x.name)&&!/^Domínio/.test(x.description||"")&&e.description!==x.description){x.gmAntes=x.description;x.description=e.description;}}
    for(const e of R.novasA)a.push({name:e.name,description:e.description,distribution:"",section:"Pokédex GM",group:"Abilities exclusivas de Fakemon",gm:1,novo:novo("a:"+e.k)});
    for(const e of R.novosM){const d=e.dados||{};m.push({...d,name:e.name,type:d.type||"Normal",category:d.category||"Status",power:Number(d.power||0),accuracy:d.alwaysHits?0:Number(d.accuracy||0),tags:(d.tags||[]).slice(),learnableBy:e.donos.map(x=>x.name),learnRule:"",description:d.description||"",gm:1,novo:novo("m:"+e.k)});}
    const nm=(x,y)=>x.name.localeCompare(y.name);m.sort(nm);
    if(document.getElementById("page4")?.classList.contains("active"))try{renderEncyclopedia();}catch(e){console.warn("Enciclopédia:",e);}
  }
  /* quem já aguarda a página aberta não precisa recarregar o site */
  function busca(min){const b=B();if(!b||document.hidden||Date.now()-pedido<min)return;pedido=Date.now();Promise.resolve(b.refresh(true)).then(aplica).catch(()=>{});}
  document.addEventListener("hh-gm-catalog",aplica);
  document.addEventListener("hh:pagechange",e=>{if(e.detail?.to==="page4"){Promise.resolve(root.hhEncy?.dados?.()).then(aplica);busca(6e4);}});
  document.addEventListener("visibilitychange",()=>{if(document.getElementById("page4")?.classList.contains("active"))busca(6e4);});
  setInterval(()=>{if(document.getElementById("page4")?.classList.contains("active"))busca(18e4);},6e4);
  api.donosA=n=>R?.A.get(slug(n))?.donos||[];api.donosM=n=>R?.M.get(slug(n))?.donos||[];api.aplica=aplica;
  root.hhEncyGm=api;setTimeout(aplica,1500);
})(typeof window!=="undefined"?window:globalThis);
