/* ============================================================
   V8 — Cartão de treinador que os outros veem.
   mine()  → o meu cartão, só com o que ele já mostra na frente
   clean() → confere um cartão que chegou pela rede
   html()  → desenha com os mesmos modelos da aba Treinador
   Quem usa: arena-online-v7.js e coliseu-v8.js.
   ============================================================ */
(function(root){
  "use strict";
  const LK=()=>root.hhCardLooks,cut=(v,n)=>String(v??"").replace(/[\u0000-\u001f]/g," ").trim().slice(0,n),num=(v,a,b)=>Math.max(a,Math.min(b,Math.floor(Number(v))||0));
  const SITES=/^https:\/\/(raw\.githubusercontent\.com\/PokeAPI|eoteckuikfmhfmkbbndc\.supabase\.co|play\.pokemonshowdown\.com|n4nd0-hub\.github\.io)\/[^\s"'<>()\\]{1,280}$/;
  const okImg=(u,max=60000)=>{u=String(u||"");return SITES.test(u)||(u.length<=max&&/^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(u))?u:"";};
  const TYPE=/^[A-Z][a-z]{2,8}$/;
  /* foto enviada por arquivo vira miniatura; endereço da internet vai como está */
  async function small(src,max){
    if(!src)return "";
    try{
      const abs=new URL(src,location.href).href;if(!abs.startsWith("data:"))return okImg(abs);
      const im=new Image();await new Promise((ok,ko)=>{im.onload=ok;im.onerror=ko;im.src=abs;});
      const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));
      const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/webp",.82);
    }catch(e){return "";}
  }
  async function mine(){
    const t=ensureTrainerData(),a=LK().read(t.cardAppearance),h=a.hide,see=k=>!h[k],bd=t.badges||[],earned=bd.filter(b=>b.earned).length;
    const team=state.pokemon.filter(p=>(p.storageGroup||"team")==="team").slice(0,6);let id=7;for(const c of String(t.name||"")+String(t.player||""))id=(id*31+c.charCodeAt(0))%100000;
    const o={n:cut(t.name,40),rg:see("region")?cut(t.region,40):"",id:String(id).padStart(5,"0"),st:Math.min(5,Math.floor(earned/2)+(team.length>=6?1:0)),ap:a,ph:await small(t.photo,240)};
    if(see("player"))o.pl=cut(t.player,40);if(see("age"))o.ag=cut(t.age,20);if(see("money"))o.mo=Number(t.money||0);if(see("count"))o.ct=state.pokemon.length;
    if(see("stats"))o.dx=[Object.keys(t.dex?.caught||{}).length,Object.keys(t.dex?.seen||{}).length,Number(state.arenaSurvivalBest||0)];
    o.bn=[earned,bd.length];if(see("badges"))o.bd=[...bd].sort((p,q)=>(q.earned?1:0)-(p.earned?1:0)).slice(0,8).map(b=>[cut(b.name,40),cut(b.type,12),b.earned?1:0,...(b.earned&&b.verdadeira?[1]:[])]);
    if(see("party")||a.partner)o.tm=(await Promise.all(team.map(async p=>[String(p.id).slice(0,40),cut(p.name,30),cut(p.type1,12),Number(p.level||1),await small(typeof displayPokemonImage==="function"?displayPokemonImage(p):p.imageUrl,96)]))).filter(q=>see("party")||q[0]===a.partner);
    if(JSON.stringify(o).length>150000){o.ph="";for(const q of o.tm||[])if(q[4].startsWith("data:"))q[4]="";}
    return o;
  }
  /* px: a foto é pixel art; load: a equipe ainda está chegando */
  function clean(o){
    if(!o||typeof o!=="object")return null;const s=o.ap&&typeof o.ap==="object"?o.ap:{},a=LK().read(s);a.partner=cut(a.partner,40);
    const A=v=>Array.isArray(v)?v:[],ty=v=>TYPE.test(v)?v:"";
    return {n:cut(o.n,40)||"Treinador",pl:o.pl==null?null:cut(o.pl,40),rg:cut(o.rg,40),ag:o.ag==null?null:cut(o.ag,20),mo:o.mo==null?null:num(o.mo,0,1e15),ct:o.ct==null?null:num(o.ct,0,1e5),dx:Array.isArray(o.dx)?A(o.dx).slice(0,3).map(v=>num(v,0,1e6)):null,
      id:/^\d{5}$/.test(o.id)?o.id:"00000",st:num(o.st,0,5),ap:a,ph:okImg(o.ph,90000),bn:[num(o.bn?.[0],0,99),num(o.bn?.[1],0,99)],bd:Array.isArray(o.bd)?o.bd.slice(0,8).filter(Array.isArray).map(b=>[cut(b[0],40),ty(b[1]),b[2]?1:0]):null,
      tm:Array.isArray(o.tm)?o.tm.slice(0,6).filter(Array.isArray).map(q=>[cut(q[0],40),cut(q[1],30),ty(q[2]),num(q[3],1,100),okImg(q[4],40000)]):null,px:o.px?1:0};
  }
  function html(card){
    const o=clean(card),L=LK();if(!o||!L)return "";
    const team=(o.tm||[]).map(q=>({id:q[0],name:q[1],type1:q[2],level:q[3],img:q[4]})),hide={...o.ap.hide,...(o.pl==null?{player:1}:{}),...(o.ag==null?{age:1}:{}),...(o.mo==null?{money:1}:{}),...(o.ct==null?{count:1}:{}),...(o.dx?{}:{stats:1}),...(o.bd?{}:{badges:1}),...(o.tm?{}:{party:1})};
    const ap={...o.ap,hide},seen=o.bd||[],t={name:o.n,player:o.pl||"",region:o.rg,age:o.ag||"",money:o.mo||0,photo:o.ph,cardAppearance:ap,dex:{caught:o.dx?.[0]||0,seen:o.dx?.[1]||0},badges:seen.map(b=>({name:b[0],type:b[1],earned:!!b[2],...(b[3]?{verdadeira:true}:{})}))};
    while(t.badges.length<Math.min(o.bn[1],99))t.badges.push({name:"",type:"",earned:t.badges.filter(b=>b.earned).length<o.bn[0]});
    const el=document.createElement("div");el.className="tc-card";L.apply(el,ap);
    el.innerHTML=`<div class="tc-face tc-front">${L.front(t,{team,img:p=>p.img,id:o.id,stars:o.st,count:o.ct||0,best:o.dx?.[2]||0})}</div>`;
    /* a arte nova das insígnias: na aba Treinador quem põe é badges-v6.js, aqui o cartão é de outra pessoa */
    root.hhBadgeArt?.decora?.(el.querySelector(".tc-badgecase>div"),t.badges.slice().sort((x,y)=>(y.earned?1:0)-(x.earned?1:0)).slice(0,8),o.bn);
    return `<div class="pc8${o.px?" px":""}"><div class="tc-scene">${el.outerHTML}</div></div>`;
  }
  root.hhPubCard={mine,clean,html,okImg};
})(window);
