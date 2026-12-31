/* Ficha Pokémon — funciona offline e abre mais rápido no celular.
   • Página (HTML): busca na rede primeiro; sem internet, usa a última cópia.
   • Scripts, estilos e imagens do site: já têm a versão no endereço (?v=),
     então servem da cópia guardada. A cópia é conferida na rede até bater de novo
     depois de 1 hora; aí fica confirmada e não gasta mais internet.
   • Versão nova do site: só baixa o que mudou, o resto vem da cópia anterior.
   • Sprites e artes da PokeAPI: guardados no aparelho e buscados num espelho,
     porque o servidor original recusa quem pede muitas imagens (erro 429).
   • Fontes do Google: guardadas depois do primeiro uso.
   Os dados das fichas ficam no save local do navegador, não aqui. */
const CACHE="ficha-v7-20261231p1";
const ARTES="hh-artes-1",ARTE_URL=/^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/(?:master|main)\/(sprites\/.+)$/,BANCO_URL=/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/pokedex-public\/.+\.(?:png|jpe?g|webp|gif)(?:\?.*)?$/i,ESPELHO="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/";
const CORE=["./","./index.html","./manifest.webmanifest","./assets/icons/icon-192.png"];

self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(herda().catch(()=>{}).then(()=>caches.keys()).then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k!==ARTES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

/* leva para a versão nova os arquivos que o index novo ainda usa com o mesmo ?v= */
async function herda(){
  const novo=await caches.open(CACHE),index=await novo.match("./index.html");if(!index)return;
  const html=await index.text(),usa=new Set([...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(m=>new URL(m[1].replace(/&amp;/g,"&"),self.registration.scope).href));
  for(const nome of await caches.keys()){
    if(nome===CACHE||!nome.startsWith("ficha-"))continue;const velho=await caches.open(nome);
    for(const req of await velho.keys()){if(!usa.has(req.url)&&!/\/assets\/musicas\//.test(req.url)||await novo.match(req))continue;const r=await velho.match(req);if(r?.ok)await novo.put(req,r);}
  }
}
const limpa=h=>{h.delete("content-encoding");h.delete("content-length");return h;};
const HORA=36e5,confirmada=r=>r.headers.get("x-hh-ok")==="1";
async function comVersao(request){
  const cache=await caches.open(CACHE),cached=await cache.match(request);
  if(cached&&confirmada(cached))return cached;
  const update=fetch(request).then(async response=>{
    if(response.ok){
      const antes=Date.parse(cached?.headers.get("date")||""),copia=response.clone();
      if(antes&&Date.now()-antes>HORA){const h=limpa(new Headers(copia.headers));h.set("x-hh-ok","1");await cache.put(request,new Response(await copia.blob(),{status:200,headers:h}));}
      else if(!cached)await cache.put(request,copia);
      else{const h=limpa(new Headers(copia.headers));h.set("date",cached.headers.get("date")||h.get("date")||"");await cache.put(request,new Response(await copia.blob(),{status:200,headers:h}));}
    }
    return response;
  }).catch(()=>cached);
  return cached||update;
}

async function networkFirst(request){
  const cache=await caches.open(CACHE);
  try{
    const response=await fetch(request);
    if(response.ok)cache.put("./index.html",response.clone());
    return response;
  }catch(error){
    return (await cache.match("./index.html"))||(await cache.match("./"))||Response.error();
  }
}
async function staleWhileRevalidate(request){
  const cache=await caches.open(CACHE);
  const cached=await cache.match(request);
  const update=fetch(request).then(response=>{
    if(response.ok||response.type==="opaque")cache.put(request,response.clone());
    return response;
  }).catch(()=>cached);
  return cached||update;
}

/* arte da PokeAPI: cópia do aparelho, depois o espelho, depois o servidor original */
let postas=0,andando=0;const fila=[],juntas=new Map();
const vez=()=>andando<8?(andando++,Promise.resolve()):new Promise(ok=>fila.push(ok)),sai=()=>{const f=fila.shift();if(f)f();else andando--;};
async function arte(url){
  const cache=await caches.open(ARTES).catch(()=>null),tem=await cache?.match(url).catch(()=>null);if(tem)return tem;
  // a mesma imagem pedida várias vezes ao mesmo tempo sai uma vez só
  if(!juntas.has(url))juntas.set(url,baixa(url,cache).finally(()=>juntas.delete(url)));
  return (await juntas.get(url)).clone();
}
async function baixa(url,cache){
  await vez();let r=null;
  try{
    const m=ARTE_URL.exec(url),espelho=m?ESPELHO+m[1]:url;
    for(const [u,ms,espera] of [[espelho,9000,0],...(m?[[url,9000,0]]:[]),[espelho,9000,900],[url,12000,2500]]){
      if(espera)await new Promise(ok=>setTimeout(ok,espera+Math.random()*600));const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
      try{const q=await fetch(u,{mode:"cors",credentials:"omit",signal:c.signal});r=q;if(q.ok||q.status===404)break;}catch(e){}finally{clearTimeout(t);}
    }
  }finally{sai();}
  if(!r)return Response.error();
  /* validade longa: redesenhar a tela reaproveita a imagem que já está na memória */
  if(r.ok){const h=limpa(new Headers(r.headers));h.set("cache-control","public, max-age=2592000, immutable");r=new Response(await r.blob(),{status:200,headers:h});}
  if(r.ok&&cache)cache.put(url,r.clone()).then(async()=>{if(++postas%60)return;const K=await cache.keys();for(const k of K.slice(0,Math.max(0,K.length-2500)))await cache.delete(k);}).catch(()=>{});
  return r;
}

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  // checagem de versão nova: sempre da rede, sem guardar
  if(url.searchParams.has("hhvc"))return;
  if(request.mode==="navigate"&&url.origin===location.origin){event.respondWith(networkFirst(request));return;}
  if(url.origin===location.origin){event.respondWith(url.searchParams.has("v")?comVersao(request):staleWhileRevalidate(request));return;}
  if(ARTE_URL.test(request.url)||BANCO_URL.test(request.url)){event.respondWith(arte(request.url));return;}
  if(url.hostname==="fonts.googleapis.com"||url.hostname==="fonts.gstatic.com"){event.respondWith(staleWhileRevalidate(request));return;}
});
