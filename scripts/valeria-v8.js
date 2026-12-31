/* ============================================================
   V8 — Valeria Hiemys, a "líder" de Frostrine. Quem luta é a Froslass, com o corpo dela.
   Depois do sexto Pokémon a Froslass se revela (Mega Froslass, chefe) e, vencida, Valeria desperta.
   world.frost.fase: 1 = os seis caíram, falta a chefe. frost.lider = Valeria livre.
   ginasio-v8.js entrega a conversa e o fim da luta; frostrine-v8.js cria isto (hhValeriaCria).
   ============================================================ */
(function(){
  "use strict";
  const NV=45,VEZES=4.5,COURACA=.2,V=(document.currentScript?.src.match(/\?v=([\w]+)/)||[])[1]||"0",ART={fria:`assets/webp/treinadores/cena-valeria-fria.webp?v=${V}`,livre:`assets/webp/treinadores/cena-valeria.webp?v=${V}`},PK="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",MEGA=PK+"other/official-artwork/10285.png";
  const VA="Valeria Hiemys",FR="Froslass";
  /* [quem fala, texto, arte, efeito] · arte: fria | livre | mega | sombra | "" */
  const VIRA=[[VA,"Não… de novo não.","fria"],[VA,"Eu prometi que ninguém mais encostaria nela!","fria","treme"],["","O roxo dos olhos se apaga. O corpo de Valeria cai devagar, como neve.","fria","some"],["","Mas a voz continua. E não vem dela.",""],["???","Ela era a minha treinadora.","sombra"],["???","Machucaram a minha mestra. E eu não consegui impedir.","sombra"],[FR,"Então eu dei a ela o meu frio, a minha voz e a minha raiva.","mega","revela"],[FR,"Fechei a névoa e esperei. Um dia, quem fez isso ia subir até aqui.","mega"],[FR,"Se foi você ou outro, tanto faz. Alguém vai pagar!","mega","treme"]];
  const DENOVO=[[FR,"Ela ainda dorme. E eu ainda estou de pé.","mega"]];
  const ACORDA=[["","O gelo em volta do trono trinca. O roxo some do ar.",""],[FR,"Mestra… eu só queria… que alguém pagasse.","mega"],["","Froslass se encolhe ao lado do trono. E alguém respira fundo.","mega","some"],[VA,"…Que frio. Quanto tempo eu dormi?","livre","clareia"],[VA,"Froslass? Por que você está chorando?","livre"],[VA,"E você… foi você que a parou, não foi?","livre"]];
  const FALA={quem:["Quem é você?",["Valeria Hiemys. Sou treinadora. Ou era, antes de tudo virar neve.","A coroa eu lembro de ter posto. O resto do castelo já não parece meu."]],
    houve:["O que aconteceu com você?",["Alguém me machucou. Lembro da dor, mas o rosto some quando tento olhar.","Depois disso, só a voz da Froslass, bem longe, dizendo que ia cuidar de mim."]],
    fros:["E a Froslass?",["Ela usou a minha voz, mas a raiva era de quem me amava demais.","Ela feriu muita gente por minha causa. Vamos responder por isso juntas."]],
    nevoa:["E a névoa?",null]};
  window.hhValeriaCria=c=>{
    const W=()=>window.hhWorld,{sfx,esc}=c,lite=()=>document.documentElement.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el=null;
    /* a sala do trono muda quando ela desperta */
    function sinc(){const v=!!c.est().lider;if(v!==!!window.hhFrostValeria){window.hhFrostValeria=v;W()?.drop("frost-trono");}}
    /* ---------- cena em tela cheia ---------- */
    function neve(cv,estado){
      const g=cv.getContext("2d"),F=Array.from({length:70},(_,i)=>[(i*97)%320,(i*61)%200,6+i%5*5,i%7]);let raf=0,vivo=true,ult=0;
      const pinta=ms=>{if(!vivo)return;if(!lite())raf=requestAnimationFrame(pinta);if(ms-ult<66)return;ult=ms;const t=ms/1000,r=estado.roxo;
        const C=r?["#0c0a20","#15102e","#20163f","#2e1f57","#402a70"]:["#0c1428","#13203e","#1c3058","#294678","#3c649c"];
        for(let i=0;i<5;i++){g.fillStyle=C[i];g.fillRect(0,i*42,320,42);if(i)for(let x=0;x<320;x+=2){g.fillStyle=C[i-1];if((x>>1)%2)g.fillRect(x,i*42,2,2);if((x>>1)%4===0)g.fillRect(x,i*42+4,2,2);}}
        // colunas e vitrais da sala
        for(const x of [18,70,234,286]){g.fillStyle=C[0];g.fillRect(x,20,16,150);g.fillStyle=C[2];g.fillRect(x+2,20,3,150);g.fillStyle=C[0];g.fillRect(x-4,14,24,8);g.fillRect(x-4,164,24,10);}
        for(const x of [44,260]){g.fillStyle=r?"#5c3c98":"#4c94c8";g.fillRect(x,48,16,60);g.fillRect(x+3,42,10,6);g.fillStyle=r?"#a070e0":"#a4e4fc";g.fillRect(x+3,52,4,24);g.fillRect(x+9,72,4,30);g.fillStyle=C[0];g.fillRect(x+7,42,2,66);g.fillRect(x,76,16,2);}
        g.fillStyle=C[1];g.fillRect(0,172,320,28);for(let x=0;x<320;x+=32){g.fillStyle=C[0];g.fillRect(x,172,2,28);}g.fillStyle=C[3];g.fillRect(0,172,320,2);
        // luz atrás de quem fala, em degraus
        for(const [q,a] of [[78,.10],[58,.12],[38,.16]]){g.globalAlpha=a+(Math.floor(t*3)%2)*.02;g.fillStyle=r?"#a06cf0":"#a8e4ff";for(let y=-q;y<q;y+=4){const w=Math.floor(Math.sqrt(q*q-y*y)/4)*4;g.fillRect(160-w,104+y,w*2,4);}}g.globalAlpha=1;
        for(const [x,y,v,k] of F){const Y=(y+t*v)%200,X=(x+Math.sin(t+k)*6+320)%320;g.fillStyle=k<2?(r?"#c49cff":"#ffffff"):"#b4d4f0";g.fillRect(X|0,Y|0,k<2?2:1,k<2?2:1);}
      };
      raf=requestAnimationFrame(pinta);return ()=>{vivo=false;cancelAnimationFrame(raf);};
    }
    /* passa as falas; no fim mostra os botões [valor, texto] e devolve a escolha. Fica aberta se "fica" */
    function abre(){
      if(el)return;const estado={roxo:true};el=document.createElement("div");el.className="vl8";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Conversa com Valeria");
      el.innerHTML=`<canvas width="320" height="200" aria-hidden="true"></canvas><div class="vl8-p"><img class="vl8-a" alt=""></div><i class="vl8-f" aria-hidden="true"></i><div class="vl8-d"><b hidden></b><p aria-live="polite"></p><div class="vl8-o" hidden></div><i class="vl8-s" aria-hidden="true"></i></div>`;
      document.body.append(el);el.estado=estado;el.para=neve(el.querySelector("canvas"),estado);c.ui.busy=true;W().stop();
    }
    function fecha(){if(!el)return;el.para();removeEventListener("keydown",el.tecla,true);el.remove();el=null;c.ui.busy=false;}
    function arte(k,fx){
      const im=el.querySelector(".vl8-a"),f=el.querySelector(".vl8-f");el.estado.roxo=k!=="livre";const s={fria:ART.fria,livre:ART.livre,mega:MEGA,sombra:MEGA}[k]||"";
      im.className="vl8-a"+(k==="mega"||k==="sombra"?" vl8-mon":"")+(k==="sombra"?" vl8-sombra":"")+(fx==="some"?" vl8-some":"")+(fx==="treme"?" vl8-treme":"")+(fx==="revela"?" vl8-revela":"");if(s){if(im.getAttribute("src")!==s)im.src=s;im.hidden=false;}else im.hidden=true;
      f.className="vl8-f";if(fx==="revela"||fx==="clareia"){void f.offsetWidth;f.className="vl8-f on";sfx(fx==="revela"?"encounter":"heal");}else if(fx==="treme")sfx("error");
    }
    function fala(L,opts){
      abre();return new Promise(ok=>{
        const b=el.querySelector("b"),p=el.querySelector("p"),o=el.querySelector(".vl8-o"),s=el.querySelector(".vl8-s");let i=-1,tm=0,cheio=true,fim=false;
        const mostra=()=>{clearInterval(tm);p.textContent=L[i][1];cheio=true;if(i===L.length-1&&opts){fim=true;s.hidden=true;o.hidden=false;o.innerHTML=opts.map(([v,t])=>`<button type="button" data-v="${v}">${esc(t)}</button>`).join("");o.querySelector("button").focus({preventScroll:true});}else s.hidden=false;};
        const segue=()=>{if(fim)return;if(!cheio)return mostra();if(++i>=L.length){fim=true;sai(null);return;}const [q,t,a,fx]=L[i];if(a!==undefined)arte(a,fx);b.hidden=!q;b.textContent=q;o.hidden=true;s.hidden=true;p.textContent="";cheio=false;let n=0;if(lite())return mostra();tm=setInterval(()=>{n+=2;p.textContent=t.slice(0,n);if(n>=t.length)mostra();},26);};
        const sai=v=>{clearInterval(tm);el.onclick=null;removeEventListener("keydown",el.tecla,true);ok(v);};
        removeEventListener("keydown",el.tecla,true);el.tecla=e=>{e.stopPropagation();const B=[...o.querySelectorAll("button")],k=B.indexOf(document.activeElement);if(fim&&!o.hidden){if(/^Arrow/.test(e.key)){e.preventDefault();B[(k+(/Down|Right/.test(e.key)?1:-1)+B.length)%B.length].focus();}else if(/^(z|enter| )$/i.test(e.key)){e.preventDefault();if(!e.repeat)(B[k]||B[0]).click();}else if(e.key!=="Tab")e.preventDefault();}else if(/^(z|x|enter| |escape)$/i.test(e.key)){e.preventDefault();if(!e.repeat){sfx("select");segue();}}else e.preventDefault();};
        addEventListener("keydown",el.tecla,true);
        el.onclick=e=>{const q=e.target.closest("button[data-v]");if(q){sfx("select");sai(q.dataset.v);}else if(!fim){sfx("select");segue();}};segue();
      });
    }
    /* ---------- a chefe ---------- */
    async function chama(){
      const S=window.hhArenaSurvival,A=window.hhArena;if(!S?.makeSpecies||!A?.wild)return null;
      for(let i=0;i<2;i++)try{const f=await S.makeSpecies("froslass-mega",NV,10,["blizzard","shadow-ball","thunderbolt","will-o-wisp"],{build:"special",ability:"Snow Warning",abilityText:A.abil("Snow Warning")});if(!f)continue;
        const base=f.maxHp;f.name="Mega Froslass";f.boss=true;f.shiny=false;f.rarity="veryrare";f.maxHp=Math.round(base*VEZES);f.stats={...f.stats,hp:f.maxHp};f.raid={base,dr:COURACA};return f;}catch(e){}
      return null;
    }
    async function virada(primeira){
      const L=primeira?VIRA:DENOVO,pe=c.teamState().some(q=>!q.fainted),v=await fala([...L,["",pe?"Seu time continua do jeito que está. Ninguém vai curar vocês aqui.":"Todo o seu time está desmaiado. Use seus itens antes de voltar.",undefined]],pe?[["luta","Enfrentar Mega Froslass"],["cura","Cuidar do time primeiro"]]:[["cura","Cuidar do time"]]);
      if(v!=="luta"){fecha();W().say("",["Froslass espera, flutuando diante do trono.","Fale com Valeria quando estiver pronto."]);return;}
      const p=el.querySelector("p");el.querySelector("b").hidden=true;el.querySelector(".vl8-o").hidden=true;p.textContent="O ar congela…";const foe=await chama();fecha();
      if(!foe){W().say("",["A PokéAPI não respondeu. Tente de novo."]);return;}
      await c.life.fight({foe,trainer:"Mega Froslass",scene:"night",weather:"snow",ia:4},"boss",res=>{
        c.render();if(!res.won){perdeu("Froslass cobriu tudo de gelo.");return;}
        const f=c.est();f.fase=2;c.save();desperta();
      });
    }
    /* perdeu para uma das duas: acorda no saguão do castelo, com um Pokémon de pé */
    function perdeu(msg){c.setHp(c.hpNow()-Math.ceil(c.maxHp()*.15));c.cai(msg,["frost-castelo",40,76],"Você acordou no saguão do castelo. Alguém arrastou você até a porta.");}
    const nevoa=()=>window.hhFrostRegras.livre({...c.est(),lider:1})?["Já está se abrindo. Dá para ver a estrada lá embaixo."]:["Ela nasceu da raiva da Froslass. E raiva não passa de uma vez.","Quando o coração dela se acalmar, a estrada aparece de novo."];
    async function conversa(L,fimTxt){
      const vi=new Set();let v=await fala(L,ops(vi));
      while(v!=="fim"){vi.add(v);v=await fala((v==="nevoa"?nevoa():FALA[v][1]).map(t=>[VA,t,"livre"]),ops(vi));}
      if(fimTxt)await fala([[VA,fimTxt,"livre"]]);fecha();
      function ops(vi){return [...Object.entries(FALA).filter(([k])=>!vi.has(k)).map(([k,q])=>[k,q[0]]),["fim","Descanse. Eu volto."]];}
    }
    async function desperta(){
      await conversa(ACORDA,"Obrigada. Por mim, e por ela.");
      c.fato?.({k:"lider",gin:"nevasca"});sinc();const p={...W().pos};await W().enter("frost-trono",p.x,p.y,p.face,{now:1,quiet:1,force:1});window.hhValeria.premia?.();
    }
    window.hhValeria={premia:window.hhValeria?.premia||null,
      /* true = a conversa é daqui */
      talk(venceu){const f=c.est();if(venceu)return false;if(f.fase===2){desperta();return true;}if(f.fase===1){virada(false);return true;}return false;},
      fim(ganhou,l){if(!ganhou){W().stop();perdeu(l.perde[0]);return;}const f=c.est();f.fase=1;c.save();virada(true);},
      fechar:fecha,get aberta(){return !!el;},_:{virada,desperta,chama,fala}};
    /* depois de tudo, a Froslass fica ao lado dela */
    let fr=null,pre=false;
    function ents(E,q,m){if(m.id!=="frost-trono")return;if(!pre&&!c.est().lider){pre=true;for(const u of [ART.fria,ART.livre,MEGA])new Image().src=u;}if(!c.est().lider)return;if(!fr){fr=new Image();fr.src=PK+"478.png";}if(!fr.naturalWidth)return;E.push({z:8*24+1,fn(){const b=q.L?0:Math.sin(q.t*1.7)*3,x=12.5*24;q.shadow(x,8*24-4,14);q.g.drawImage(fr,Math.round(x-fr.width/2-q.cam.x),Math.round(8*24-fr.height+6+b-q.cam.y));}});}
    return {sinc,ents};
  };
})();
