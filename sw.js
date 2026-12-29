/* Ficha Pokémon — funciona offline e abre mais rápido no celular.
   • Página (HTML): busca na rede primeiro; sem internet, usa a última cópia.
   • Scripts, estilos e imagens do site: já têm a versão no endereço (?v=),
     então servem da cópia guardada. A cópia é conferida na rede até bater de novo
     depois de 1 hora; aí fica confirmada e não gasta mais internet.
   • Versão nova do site: só baixa o que mudou, o resto vem da cópia anterior.
   • Fontes do Google: guardadas depois do primeiro uso.
   Os dados das fichas ficam no save local do navegador, não aqui. */
const CACHE="ficha-v7-20261229a2";
const CORE=["./","./index.html","./manifest.webmanifest","./assets/icons/icon-192.png"];

self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(herda().catch(()=>{}).then(()=>caches.keys()).then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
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

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  // checagem de versão nova: sempre da rede, sem guardar
  if(url.searchParams.has("hhvc"))return;
  if(request.mode==="navigate"&&url.origin===location.origin){event.respondWith(networkFirst(request));return;}
  if(url.origin===location.origin){event.respondWith(url.searchParams.has("v")?comVersao(request):staleWhileRevalidate(request));return;}
  if(url.hostname==="fonts.googleapis.com"||url.hostname==="fonts.gstatic.com"){event.respondWith(staleWhileRevalidate(request));return;}
});
