/* ============================================================
   V8 — Itens criados pelo Mestre no Pokédex GM (tabela pokedex_items).
   Entram no mesmo catálogo dos outros itens: Mochila, Loja (se o Mestre marcou
   "Vender na Loja"), item segurado, efeito na Arena e evolução.
   Avisa com o evento hh:itensgm quando a lista muda.
   ============================================================ */
(function(root){
  "use strict";
  const CAT={evo:["evolution","Evolução"],segurar:["held-items","Segurado"],outro:["mesa","Item da mesa"]};
  function item(x,n){
    const d=x&&x.data||{},s=String(x&&x.slug||""),nome=String(d.nome||"").trim();if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)||!nome)return null;
    const uso=CAT[d.uso]?d.uso:"outro",desc=String(d.desc||"").trim();
    return {id:99200+n,apiName:s,name:nome,category:CAT[uso][0],categoryPt:CAT[uso][1],cost:Math.max(0,Number(d.preco)||0),flingPower:30,gm:true,loja:!!d.loja,
      description:uso==="evo"?`Evolução: ${desc||"alguns Pokémon evoluem com este item."}`:uso==="segurar"?`Segurado: ${desc}`:desc,
      automation:null,icon:/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(d.img||"")?d.img:"",...(uso==="segurar"&&d.fx&&typeof d.fx==="object"?{fx:d.fx}:{})};
  }
  const monta=L=>(Array.isArray(L)?L:[]).map(item).filter(Boolean);
  if(typeof module!=="undefined"&&module.exports){module.exports={item,monta};return;}
  const URL_="https://eoteckuikfmhfmkbbndc.supabase.co/rest/v1/pokedex_items?select=slug,data&order=slug&limit=1000",PUB="sb_publishable_a7zlErG9omVgrP_W9MK-4w_yjvP3Qd8",GUARDA="hh_itens_gm";
  let texto="",lido=0,indo=null;
  function poe(L){const t=JSON.stringify(L);if(t===texto)return;texto=t;root.hhRegistraItens?.(monta(L));document.dispatchEvent(new CustomEvent("hh:itensgm"));try{root.hhEvolution?.refresh(true);}catch(e){}}
  try{poe(JSON.parse(localStorage.getItem(GUARDA)||"[]"));}catch(e){}
  function carrega(){
    if(indo||Date.now()-lido<120000)return indo||Promise.resolve();lido=Date.now();const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
    return indo=fetch(URL_,{headers:{apikey:PUB,Accept:"application/json"},cache:"no-store",signal:c.signal}).then(r=>r.ok?r.json():Promise.reject(Error(r.status))).then(L=>{poe(L);try{localStorage.setItem(GUARDA,JSON.stringify(L));}catch(e){}}).catch(()=>{lido=Date.now()-90000;}).finally(()=>{clearTimeout(t);indo=null;});
  }
  setTimeout(carrega,1200);document.addEventListener("visibilitychange",()=>{if(!document.hidden)carrega();});
  root.hhItensGm={carrega,monta};
})(typeof window!=="undefined"?window:globalThis);
