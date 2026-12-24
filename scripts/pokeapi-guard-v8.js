/* A PokéAPI às vezes guarda no servidor dela uma resposta estragada
   ({"status":200,"message":"OK"}) para um endereço só. O mesmo endereço com
   (ou sem) a barra final é outra cópia: quando a resposta vem assim, busca a
   outra. Se as duas vierem estragadas, vira erro, como qualquer falha. */
(function(root){
  "use strict";
  const HOST="https://pokeapi.co/api/v2/";
  const broken=d=>!!d&&typeof d==="object"&&"status" in d&&"message" in d&&!("id" in d)&&!("name" in d)&&!("results" in d);
  function twin(url){const [,p,q]=/^([^?#]*)(.*)$/.exec(url);return (p.endsWith("/")?p.slice(0,-1):p+"/")+q;}
  function wrap(real){
    return async function(input,init){
      const r=await real(input,init),url=typeof input==="string"?input:String(input?.url||input||"");
      if(!url.startsWith(HOST)||!r.ok)return r;
      const json=r.json.bind(r);
      r.json=async()=>{
        const d=await json();if(!broken(d))return d;
        const o=await real(twin(url),init),e=o.ok?await o.json():null;
        if(!e||broken(e))throw new Error("PokéAPI: resposta inválida");
        return e;
      };
      return r;
    };
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={wrap,twin,broken};
  else if(root.fetch)root.fetch=wrap(root.fetch.bind(root));
})(typeof window!=="undefined"?window:globalThis);
