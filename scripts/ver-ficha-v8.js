/* =========================================================================
   Fichas dos jogadores nas mãos do Mestre — V8
   hhFichas: baixar o .json de um jogador ou de todos (num .zip), abrir a
   ficha numa aba separada e pegar o código de recuperação.
   Na aba separada (?verficha), busca a ficha da nuvem, e cada mudança do Mestre
   sobe sozinha e chega à ficha do jogador (só os campos mexidos: ficha-ops-v8.js).
   ========================================================================= */
(()=>{
  "use strict";
  if(typeof state==="undefined")return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),toast=m=>{try{showToast(m);}catch(e){}};
  const rpc=(f,a)=>window.hhMesa.rpc(f,a),V=window.hhVerFicha;
  const cred=()=>V?{p_code:V.gm.code,p_gm:V.gm.gm}:{p_code:window.hhMesa?.state?.gmCode,p_gm:window.hhMesa?.state?.gm};
  const pega=async id=>{const r=await rpc("hh_gm_sheet",{...cred(),p_player:id});if(!r)throw new Error("Jogador não está mais na mesa.");if(!validSavedState(r.sheet))throw new Error(`${r.name} ainda não enviou a ficha completa para a nuvem.`);return r;};
  const arq=r=>{const n=String(r.name||"jogador").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"jogador";let t="";try{t=portableTrainerExportFileName(r.sheet).replace(/^pokemon-v5-/,"");}catch(e){t="ficha.json";}return `${n}_${t}`;};
  function salva(blob,nome){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12e4);}
  const texto=s=>JSON.stringify(s,null,2);
  /* .zip simples, sem compressão */
  function zip(L){
    const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?3988292384^n>>>1:n>>>1;return n;}),crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^c>>>8;return ~c>>>0;},enc=new TextEncoder(),out=[],dir=[];let p=0;const d=new Date(),hm=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,dt=d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate();
    for(const [nome,txt] of L){const n=enc.encode(nome),b=enc.encode(txt),c=crc(b);
      const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(10,hm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);
      const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,2048,true);e.setUint16(12,hm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,b.length,true);e.setUint32(24,b.length,true);e.setUint16(28,n.length,true);e.setUint32(42,p,true);
      out.push(h.buffer,n,b);dir.push(e.buffer,n);p+=30+n.length+b.length;}
    const t=dir.reduce((a,x)=>a+x.byteLength,0),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,L.length,true);f.setUint16(10,L.length,true);f.setUint32(12,t,true);f.setUint32(16,p,true);
    return new Blob([...out,...dir,f.buffer],{type:"application/zip"});
  }
  const hoje=()=>{const d=new Date(),q=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${q(d.getMonth()+1)}-${q(d.getDate())}`;};
  window.hhFichas={
    async baixa(id){const r=await pega(id);salva(new Blob([texto(r.sheet)],{type:"application/json;charset=utf-8"}),arq(r));return r;},
    async baixaTodas(ids){const L=[],falta=[];for(const p of ids){try{const r=await pega(p.id);let n=arq(r),k=2;while(L.some(x=>x[0]===n))n=arq(r).replace(/\.json$/,`-${k++}.json`);L.push([n,texto(r.sheet)]);}catch(e){falta.push(p.name);}}
      if(!L.length)throw new Error("Nenhum jogador enviou a ficha completa ainda.");salva(zip(L),`fichas-da-mesa-${hoje()}.zip`);return {n:L.length,falta};},
    async codigo(id){return (await rpc("hh_gm_player_code",{...cred(),p_player:id})).code;},
    link:id=>`${location.pathname}?verficha=${encodeURIComponent(id)}`,zip
  };

  /* ---------- a aba separada: o que o Mestre muda aqui vai para a nuvem e para a ficha do jogador ---------- */
  if(!V)return;
  const O=window.hhFichaOps,cp=v=>JSON.parse(JSON.stringify(v));
  const bar=document.createElement("section");bar.className="vf-bar";bar.setAttribute("aria-label","Ficha aberta pelo Mestre");document.body.prepend(bar);const chip=document.createElement("span");chip.setAttribute("aria-hidden","true");document.body.append(chip);
  /* R: jogador · nuvem: última ficha lida · base: a mesma ficha como esta aba a mostra · ini: como estava ao abrir */
  let R=null,busy=false,nuvem=null,rev=-1,base=null,ini=null,resumo=null,tocou=false,falta=false,indo=null,erro="",pend=0,salvo=0,pintar=false,tm=0,env=false;
  const quem=()=>({...cred(),p_player:V.id}),foto=async()=>O.pick(await window.hhMesa.cloudSheet());
  const hora=t=>{const d=new Date(t);return Number.isNaN(+d)?"":d.toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});};
  const estado=()=>erro?`Não salvou: ${erro} Tentando de novo.`:falta||env?"Salvando na nuvem…":salvo?(pend?`Salvo na nuvem. ${R.name} recebe em segundos, ou quando abrir a ficha.`:`Salvo na nuvem e já na ficha de ${R.name}.`):`O que você mudar aqui vai para a ficha de ${R.name}. Vista por último em ${hora(R.updatedAt)}.`;
  const pinta=(err="")=>{const h=`<div><b>${err?"Não deu para abrir":R?`Ficha de ${esc(R.name)}`:"Abrindo a ficha…"}</b><small role="status" class="${err||erro?"ruim":falta||env?"indo":salvo?"ok":""}">${esc(err||(R?estado():"Buscando na nuvem."))}</small></div><nav>${R?`<button type="button" data-vf="json">Baixar .json</button>${ini&&salvo?`<button type="button" data-vf="desfaz">Desfazer tudo</button>`:""}`:""}<button type="button" data-vf="nova" ${busy?"disabled":""}>Buscar de novo</button><button type="button" data-vf="fecha">Fechar</button></nav>`;if(pinta.h!==h){pinta.h=h;bar.innerHTML=h;}
    chip.hidden=!R||!!err;chip.className="vf-chip "+(erro?"ruim":falta||env?"indo":salvo?"ok":"");chip.textContent=erro?"Não salvou na nuvem":falta||env?"Salvando na nuvem…":salvo?(pend?"Salvo na nuvem":`Já está com ${R.name}`):R?`Ficha de ${R.name}`:"";};
  /* a ficha da nuvem, já com o que o jogador ainda não recebeu */
  async function le(r0){
    const r=await rpc("hh_gm_edit_get",{...quem(),p_rev:r0??null});pend=r.pend||0;if(R)R.updatedAt=r.updatedAt;if(r.same)return null;
    if(!validSavedState(r.sheet))throw new Error(`${r.name} ainda não enviou a ficha completa para a nuvem.`);
    for(const o of r.edits||[])O.apply(r.sheet,o);return r;
  }
  async function abre(){
    busy=true;pinta();
    try{if(!V.gm.gm)throw new Error("Este navegador não está conectado como Mestre. Entre em Mesa, na aba Sou o Mestre, e abra de novo.");
      const r=await le();tocou=false;falta=false;erro="";salvo=0;clearTimeout(tm);
      nuvem=r.sheet;rev=r.rev;applyRestoredLocalState(cp(r.sheet));await flushLocalSave({reason:"Ficha aberta pelo Mestre"});V.marca();
      base=await foto();ini=cp(base);resumo=window.hhMesa.summary();
      R=r;document.title=`${r.name} · ficha aberta pelo Mestre`;busy=false;pinta();
    }catch(e){busy=false;pinta(e.message||String(e));}
  }
  /* traz o que o jogador fez enquanto isso, sem perder o que foi mudado aqui */
  async function junta(){
    const r=await le(rev);if(!r)return;
    const dele=O.diff(nuvem,r.sheet),meu=O.diff(base,await foto());nuvem=r.sheet;rev=r.rev;if(!dele.length)return;
    O.apply(base,dele);O.apply(ini,dele);O.apply(state,dele);O.apply(state,meu);
    if(!state.pokemon.includes(current)){current=getCurrent();if(current)state.currentId=current.id;}
    resumo=null;pintar=true;repinta();
  }
  function repinta(){if(!pintar||window.hhMesa.digitando())return;pintar=false;const y=scrollY;try{renderAll();}catch(e){console.error(e);}scrollTo(0,y);}
  const CAMPOS=["trainer","player","photo","money","team","box","boxList","bag","inv","badges","h"];
  async function envia(){
    if(indo||!base||!tocou)return indo;clearTimeout(tm);
    return indo=(async()=>{let ok=false;env=true;try{
      falta=false;pinta();
      for(let k=0;k<5;k++){
        const agora=await foto(),ops=O.diff(base,agora);if(!ops.length){ok=true;break;}
        const nova=cp(nuvem);O.apply(nova,ops);const sm=window.hhMesa.summary(),ev=resumo?window.hhMesa.diff(resumo,sm).map(e=>e.text):[];
        const r=await rpc("hh_gm_edit_push",{...quem(),p_rev:rev,p_ops:ops,p_sheet:nova,p_summary:Object.fromEntries(CAMPOS.map(c=>[c,sm[c]])),p_text:`Mestre mudou a ficha de ${R.name}: ${ev.length?ev.slice(0,5).join("; "):O.onde(ops,state).slice(0,5).join(", ")}`});
        if(r.conflict){await junta();continue;}
        nuvem=nova;base=agora;rev=r.rev;pend=r.pend;resumo=sm;salvo=Date.now();ok=true;break;
      }
      if(!ok)throw new Error("a ficha está mudando muito rápido.");erro="";
    }catch(e){erro=(e.message||String(e)).replace(/[.\s]*$/,".");falta=true;}
    indo=null;env=false;pinta();if(falta)marca(erro?8000:1500);})();
  }
  const marca=(ms=1800)=>{falta=true;pinta();clearTimeout(tm);tm=setTimeout(envia,ms);};
  /* antes do primeiro toque do Mestre, o que muda é só a ficha se arrumando ao abrir */
  for(const ev of ["pointerdown","keydown","change","drop"])document.addEventListener(ev,e=>{if(e.isTrusted&&base&&!bar.contains(e.target))tocou=true;},true);
  let arruma=0;
  const salvaOrig=window.saveState,embrulho=function(...a){const r=salvaOrig.apply(this,a);
    if(base&&!busy){if(tocou)marca();else{clearTimeout(arruma);arruma=setTimeout(async()=>{if(tocou||!base)return;const f=await foto();if(!tocou){base=f;ini=cp(f);resumo=window.hhMesa.summary();}},300);}}return r;};
  window.saveState=embrulho;try{saveState=embrulho;}catch(e){}
  setInterval(async()=>{if(document.hidden||busy||!base)return;repinta();if(indo||falta)return;indo=(async()=>{try{await junta();}catch(e){}})();await indo;indo=null;pinta();if(falta)marca();},10000);
  addEventListener("online",()=>{if(falta)envia();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&falta)envia();});
  addEventListener("beforeunload",e=>{if(falta||env){envia();e.preventDefault();e.returnValue="";}});
  bar.addEventListener("click",async e=>{const k=e.target.closest("[data-vf]")?.dataset.vf;if(!k)return;
    if(k!=="json"&&falta){await envia();if(falta&&!confirm("As últimas mudanças ainda não foram salvas na nuvem. Continuar mesmo assim?"))return;falta=false;}
    if(k==="fecha"){window.close();setTimeout(()=>{location.href=location.pathname;},150);}
    else if(k==="nova"){abre();}
    else if(k==="desfaz"){if(!confirm(`Voltar a ficha de ${R.name} para como estava quando você abriu? O que o próprio jogador mudou depois continua.`))return;
      const ops=O.diff(await foto(),ini);if(!ops.length)return;O.apply(state,ops);if(!state.pokemon.includes(current)){current=getCurrent();if(current)state.currentId=current.id;}renderAll();tocou=true;saveState();toast("Mudanças desfeitas.");}
    // baixa o que está na tela, com as mudanças feitas aqui
    else if(k==="json"){const s=cp(state);salva(new Blob([texto(s)],{type:"application/json;charset=utf-8"}),arq({name:R.name,sheet:s}));toast("JSON baixado.");}});
  window.hhFichas.aba={envia,junta,get rev(){return rev;},get falta(){return falta;}};
  pinta();let n=0;const espera=setInterval(()=>{if(localSaveLoading&&++n<100)return;clearInterval(espera);abre();},100);
})();
