/* ============================================================
   V8 — Valeria Hiemys, a princesa de Frostrine, e a Froslass dela.
   No trono está a Froslass com o rosto da treinadora: seis Pokémon, a máscara racha, Mega Froslass (chefe).
   Vencida, o gelo atrás do trono se abre para o jardim, onde a Valeria de verdade dorme há 200 anos.
   world.frost.fase: 1 = os seis caíram, falta a chefe · frost.lider = Froslass vencida (névoa e jardim) ·
   frost.acordou = Valeria desperta (prêmio e Implacável). ginasio-v8.js entrega a conversa e o fim da luta;
   frostrine-v8.js cria isto (hhValeriaCria). A história é do Mestre: nomes que ele não deu ficam sem nome nas falas.
   ============================================================ */
(function(){
  "use strict";
  const NV=45,VEZES=4.5,COURACA=.2,V=(document.currentScript?.src.match(/\?v=([\w]+)/)||[])[1]||"0",ART={fria:`assets/webp/treinadores/cena-valeria-fria.webp?v=${V}`,livre:`assets/webp/treinadores/cena-valeria.webp?v=${V}`},PK="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/",MEGA=PK+"other/official-artwork/10285.png",FROS=PK+"other/official-artwork/478.png";
  const VA="Valeria Hiemys",FR="Froslass";
  /* [quem fala, texto, arte, efeito] · arte: fria | livre | gelo | mega | sombra | fros | "" */
  const VIRA=[[VA,"Não… de novo não.","fria"],[VA,"Vocês sempre vêm. E sempre levam alguém!","fria","treme"],["","O rosto de Valeria racha de um lado ao outro, como gelo fino.","fria","some"],["","Por dentro, não tem ninguém.",""],["???","Esse rosto é emprestado. O dela está dormindo, onde vocês não alcançam.","sombra"],["???","Gente como você acreditou na mentira. Gente como você levou a família dela.","sombra"],[FR,"Eu era a parceira dela. Fui a única que ficou.","mega","revela"],[FR,"Pessoas, Pokémon… são todos traidores. Todos!","mega"],[FR,"Ninguém nunca mais vai machucar a minha mestra!","mega","treme"]];
  const DENOVO=[[FR,"Você de novo. Eu não saio desta porta.","mega"]];
  const QUEDA=[["","A tempestade para no meio do ar. Mega Froslass encolhe, até caber num abraço.","mega","some"],[FR,"Levaram o marido dela. Levaram o menino.","fros"],[FR,"Eu só tenho ela. Por favor… não levem ela também.","fros"],["","Você não levanta a mão. Froslass espera. E espera mais um pouco.","fros"],["","Atrás do trono, a parede de gelo se parte. Entra um cheiro de flores.","fros","clareia"]];
  const GELO=[["","No centro do jardim, uma mulher dorme dentro do gelo.","gelo"],["","É o rosto que você viu no trono. Só que este parece cansado.","gelo"],["","Froslass pousa ao seu lado. Ela não ataca. Só olha para o gelo.","gelo"]];
  const ACORDA=[[FR,"Mestra… eles não vieram machucar. Eu errei.","gelo"],["","O gelo racha. Devagar, e depois de uma vez.","gelo","parte"],[VA,"…Onde está o meu menino?","livre","clareia"],["","Ninguém responde. Ela olha para as flores e lembra.","livre"],[VA,"Ah. Não foi um sonho, então.","livre"],[VA,"Froslass… o que foi que nós fizemos?","livre"]];
  const FALA={quem:["Quem é você?",["Valeria Hiemys. Princesa de Frostrine, filha do Líder de Ginásio desta terra.","Duzentos anos? Então não sobrou ninguém que lembre o meu nome."]],
    amor:["Quem você perdeu?",["Meu marido. Um Convidado, de outro mundo, que veio para o festival de Arceus.","Ele queria desafiar o meu pai. Acabou ficando por minha causa.","Tivemos um filho. Ele ria toda vez que nevava."]],
    houve:["O que aconteceu aqui?",["Um homem invejou o lugar dele. Um Invasor, que sonhava reinar sobre toda Elysius.","Espalhou que o nosso amor era blasfêmia. E o povo que me viu crescer acreditou.","Mataram os dois. Depois disso, eu só lembro do branco."]],
    gente:["E as pessoas da cidade?",["Fui eu. Passei a vida ao lado do gelo, e ele aprendeu a me ouvir.","Naquele dia ele ouviu demais. Nem quem era inocente escapou.","Eu não sei pedir perdão por uma cidade inteira."]],
    fros:["E a Froslass?",["Ela sentiu tudo o que eu senti, e ficou sozinha com isso por duzentos anos.","Para ela, o mundo todo era aquela multidão. Não a odeie. Ela só aprendeu comigo."]],
    nevoa:["E a névoa?",null]};
  window.hhValeriaCria=c=>{
    const W=()=>window.hhWorld,{sfx,esc}=c,lite=()=>document.documentElement.classList.contains("hh-lite")||matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el=null;
    /* a sala do trono muda quando ela desperta */
    function sinc(){const f=c.est(),v=!!f.lider,a=!!f.acordou;if(v!==!!window.hhFrostValeria){window.hhFrostValeria=v;W()?.drop("frost-trono");}if(a!==!!window.hhFrostAcordou){window.hhFrostAcordou=a;W()?.drop("frost-jardim");}}
    /* ---------- cena em tela cheia ---------- */
    function jardim(g,t,F){
      const C=["#101c3c","#1a2e58","#2a4878","#44709c","#74a4c4"],R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h);};
      for(let i=0;i<5;i++){R(0,i*30,320,32,C[i]);if(i)for(let x=0;x<320;x+=2){if((x>>1)%2)R(x,i*30,2,2,C[i-1]);if((x>>1)%4===0)R(x,i*30+4,2,2,C[i-1]);}}
      for(const [q,a] of [[84,.10],[62,.13],[40,.18]]){g.globalAlpha=a+(Math.floor(t*2)%2)*.02;for(let y=-q;y<q;y+=4){const w=Math.floor(Math.sqrt(q*q-y*y)/4)*4;R(160-w,92+y,w*2,4,"#e4f6ff");}}g.globalAlpha=1;
      // árvores brancas ao fundo, colunas do coreto e o gramado
      for(const [x,y,k] of [[20,112,1],[62,120,.7],[258,120,.7],[300,112,1]]){R(x-2*k,y,4*k,46,"#8a83a8");for(const [a,b,q] of [[0,-10,20],[-13,0,14],[13,-1,15],[-5,-20,13],[7,-19,12]])for(let j=-q;j<q;j+=2){const w=Math.sqrt(q*q-j*j);R(Math.round(x+(a-w)*k),Math.round(y+(b+j)*k),Math.round(w*2*k),2,j<-q*.2?"#f4f8fc":j<q*.4?"#d2e2f3":"#a9c0e0");}}
      for(const x of [92,216]){R(x,0,12,156,"#dad2de");R(x+1,0,4,156,"#fffdf4");R(x+9,0,3,156,"#8a83a8");R(x-4,150,20,6,"#f2ecea");R(x-4,155,20,3,"#8a83a8");}R(84,0,152,9,"#f2ecea");R(84,7,152,4,"#b6adc8");
      R(0,148,320,10,"#74a4c4");R(0,156,320,44,"#457b76");for(let x=0;x<320;x+=4)R(x,154+((x*7)%5>2?0:2),4,4,"#5f9f84");R(84,158,152,42,"#cfc8dc");R(84,158,152,3,"#fbf8f4");R(70,172,180,28,"#e9e4ec");R(70,172,180,3,"#ffffff");
      for(let i=0;i<150;i++){const h=n=>{const v=Math.sin(i*n+n)*43758.5;return v-Math.floor(v);},x=Math.floor(h(12.98)*320),y=160+Math.floor(i/150*38);if(x>62&&x<258)continue;const b=Math.round(Math.sin(t*1.5+i)*.6),k=x<160?i%5?"#ffffff":"#6cc0dc":i%5?"#6cc0dc":"#ffffff";R(x+b-2,y,6,2,k);R(x+b,y-2,2,6,k);R(x+b,y,2,2,"#ffdc78");}
      for(const [x,y,v,k] of F.slice(0,34)){const Y=(y+t*v*.7)%200,X=(x+t*(4+k)+Math.sin(t+k)*9)%320;R(X|0,Y|0,k%2?2:3,2,k<3?"#ffffff":k<5?"#8cd4f0":"#d2e2f3");}
    }
    function neve(cv,estado){
      const g=cv.getContext("2d"),F=Array.from({length:70},(_,i)=>[(i*97)%320,(i*61)%200,6+i%5*5,i%7]);let raf=0,vivo=true,ult=0;
      const pinta=ms=>{if(!vivo)return;if(!lite())raf=requestAnimationFrame(pinta);if(ms-ult<66)return;ult=ms;const t=ms/1000,r=estado.roxo;if(estado.jardim){jardim(g,t,F);return;}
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
      el.innerHTML=`<canvas width="320" height="200" aria-hidden="true"></canvas><div class="vl8-p"><img class="vl8-a" alt=""><i class="vl8-c" hidden></i></div><i class="vl8-f" aria-hidden="true"></i><div class="vl8-d"><b hidden></b><p aria-live="polite"></p><div class="vl8-o" hidden></div><i class="vl8-s" aria-hidden="true"></i></div>`;
      document.body.append(el);el.estado=estado;el.para=neve(el.querySelector("canvas"),estado);c.ui.busy=true;W().stop();
    }
    function fecha(){if(!el)return;el.para();removeEventListener("keydown",el.tecla,true);el.remove();el=null;c.ui.busy=false;}
    function arte(k,fx){
      const im=el.querySelector(".vl8-a"),f=el.querySelector(".vl8-f");el.estado.roxo=k!=="livre"&&k!=="gelo";if(k==="gelo"||k==="livre")el.estado.jardim=true;const s={fria:ART.fria,livre:ART.livre,gelo:ART.livre,mega:MEGA,sombra:MEGA,fros:FROS}[k]||"",cr=el.querySelector(".vl8-c");cr.hidden=k!=="gelo";cr.className="vl8-c"+(fx==="parte"?" vl8-parte":"");
      im.className="vl8-a"+(k==="mega"||k==="sombra"||k==="fros"?" vl8-mon":"")+(k==="fros"?" vl8-mini":"")+(k==="gelo"?" vl8-gelo":"")+(k==="sombra"?" vl8-sombra":"")+(fx==="some"?" vl8-some":"")+(fx==="treme"?" vl8-treme":"")+(fx==="revela"?" vl8-revela":"");if(s){if(im.getAttribute("src")!==s)im.src=s;im.hidden=false;}else im.hidden=true;
      f.className="vl8-f";if(fx==="revela"||fx==="clareia"){void f.offsetWidth;f.className="vl8-f on";sfx(fx==="revela"?"encounter":"heal");}else if(fx==="treme"||fx==="parte")sfx("error");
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
        const f=c.est();f.fase=2;c.save();queda();
      });
    }
    /* perdeu para uma das duas: acorda no saguão do castelo, com um Pokémon de pé */
    function perdeu(msg){c.setHp(c.hpNow()-Math.ceil(c.maxHp()*.15));c.cai(msg,["frost-castelo",40,76],"Você acordou no saguão do castelo. Alguém arrastou você até a porta.");}
    const nevoa=()=>window.hhFrostRegras.livre({...c.est(),lider:1})?["Já está se abrindo. Dá para ver a estrada lá embaixo."]:["Ela saiu de mim junto com o gelo. E dor não vai embora de uma vez.","Quando eu conseguir respirar sem tremer, a estrada aparece de novo."];
    async function conversa(L,fimTxt,mais=[]){
      const vi=new Set();let v=await fala(L,ops(vi));
      while(FALA[v]){vi.add(v);v=await fala((v==="nevoa"?nevoa():FALA[v][1]).map(t=>[VA,t,"livre"]),ops(vi));}
      if(fimTxt)await fala([[VA,fimTxt,"livre"]]);fecha();return v;
      function ops(vi){return [...Object.entries(FALA).filter(([k])=>!vi.has(k)).map(([k,q])=>[k,q[0]]),...mais,["fim",mais.length?"Até logo":"Descanse. Eu volto."]];}
    }
    /* a Froslass cai: a névoa afina e o caminho atrás do trono se abre */
    async function queda(){
      await fala(QUEDA);fecha();c.fato?.({k:"lider",gin:"nevasca"});sinc();const p={...W().pos};await W().enter("frost-trono",p.x,p.y,p.face,{now:1,quiet:1,force:1});
    }
    /* o gelo do coreto */
    async function gelo(){
      const v=await fala(GELO,[["toca","Encostar no gelo"],["nao","Deixar ela dormir"]]);if(v!=="toca"){fecha();return;}
      await conversa(ACORDA,"Meu pai guardava isto para quem chegasse até o fim. Fique com você.");const f=c.est();f.acordou=Date.now();c.save();sinc();
      await W().enter("frost-jardim",20,23,"up",{now:1,quiet:1,force:1});window.hhValeria.premia?.();
    }
    /* depois de acordada: conversa de novo, ou a batalha de verdade */
    const OLA=["Hoje as flores abriram um pouco mais.","Froslass perguntou de você.","Ainda acordo procurando por eles. Mas acordo."];
    async function visita(){const q=OLA[Math.floor(Math.random()*OLA.length)];const v=await conversa([[VA,q,"livre"]],"",[["luta","Quero batalhar com você"]]);if(v==="luta")window.hhValeria.batalha?.();}
    window.hhValeria={premia:null,batalha:null,
      /* true = a conversa é daqui */
      talk(venceu){const f=c.est();if(f.acordou){visita();return true;}if(f.lider||venceu)return false;if(f.fase===2){queda();return true;}if(f.fase===1){virada(false);return true;}return false;},
      fim(ganhou,l){if(!ganhou){W().stop();perdeu(l.perde[0]);return;}const f=c.est();f.fase=1;c.save();virada(true);},
      gelo(){if(!el)gelo();},fechar:fecha,get aberta(){return !!el;},_:{virada,queda,gelo,chama,fala}};
    /* no mapa: o jardim com pétalas no ar, ela dentro do gelo e, depois, a Froslass ao lado */
    let fr=null,pre=false;
    function ents(E,q,m){
      if(m.id==="frost-trono"&&!pre&&!c.est().lider){pre=true;for(const u of [ART.fria,MEGA,FROS])new Image().src=u;}
      if(m.id!=="frost-jardim")return;if(!fr){fr=new Image();fr.src=PK+"478.png";if(!c.est().acordou)new Image().src=ART.livre;}
      const {g,px}=q,ac=!!c.est().acordou,t=q.L?0:q.t,X=20*24+12,Y=20*24-40;
      if(!ac)E.push({z:20*24+.5,fn(){
        q.person("",  "down",3,X-12,Y-24,W().npcs().indexOf("valeria"));const H=66;
        for(let y=0;y<H;y++){const w=y<16?4+y*.95:y<H-8?19-(y-16)*.03:18+(y-H+8)*.5,sy=Y-H+y+2;g.globalAlpha=.42;px(Math.round(X-w),sy,Math.round(w*2),1,"#6cc8ec");g.globalAlpha=.55;px(Math.round(X-w),sy,Math.max(2,Math.round(w*.4)),1,"#d4f6ff");g.globalAlpha=.5;px(Math.round(X+w*.62),sy,Math.round(w*.4),1,"#2c78b8");g.globalAlpha=1;px(Math.round(X-w)-1,sy,1,1,"#245c94");px(Math.round(X+w),sy,1,1,"#1c4478");}
        for(const [a,b,l] of [[-9,18,15],[-12,38,9],[6,30,7]]){g.globalAlpha=.85;for(let i=0;i<l;i++)px(X+a+Math.round(i*.3),Y-H+b+i,2,1,"#ffffff");}g.globalAlpha=1;if(!q.L&&t%3<.3)q.star(X-10,Y-44);}});
      if(fr.naturalWidth){const fx=ac?22.4*24:23*24,fy=ac?21*24+20:20*24+22;E.push({z:fy,fn(){const b=Math.sin(t*1.7)*3;q.shadow(fx,fy-4,14);g.drawImage(fr,Math.round(fx-fr.width/2-q.cam.x),Math.round(fy-fr.height+8+b-q.cam.y));}});}
      if(!q.L)E.push({z:1e6,fn(){const w=m.w*24,h=m.h*24;for(let i=0;i<46;i++){const f=i*1.7,x=((i*173.3+t*(7+i%5*3)+Math.sin(t*1.1+f)*16)%w+w)%w,y=((i*291.7+t*(10+i%4*4))%h+h)%h,k=Math.sin(t*3+f)>0;px(Math.round(x),Math.round(y),k?3:2,k?2:3,["#ffffff","#d8eefc","#7ccaf0","#ffffff"][i%4]);}}});
    }
    return {sinc,ents};
  };
})();
