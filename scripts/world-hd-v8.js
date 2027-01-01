/* ============================================================
   V8 — Mundo em 2D com 3D: o mapa pintado vira um terreno com relevo de
   verdade, visto por uma câmera inclinada, e os bonecos, árvores e casas ficam
   em pé nele. Sol, sombras, postes, água, clima e raios de luz são calculados
   na placa de vídeo (WebGL2). Quem anda e as regras continuam no
   world-engine-v8.js, que entrega a cada quadro o chão e as figuras.
   ============================================================ */
(function(root){
  "use strict";
  const T=24,MAT=root.hhWorldGround.MAT,NM=180;
  /* ---------- programas ---------- */
  const CAMERA=`uniform vec3 uAlvo;uniform vec2 uTela;uniform vec4 uCam;/* seno, cosseno, distância, desvio */uniform float uZoom;
    vec4 proj(vec3 p,vec2 art,float frente){vec2 d=p.xy-uAlvo.xy;float z=p.z-uAlvo.z,dep=d.y*uCam.y+z*uCam.x,w=(uCam.z-dep)/uCam.z,wf=max(.12,(uCam.z-dep-frente)/uCam.z);w=max(w,.08);
      vec2 v=vec2(d.x+art.x,-d.y*uCam.x+z*uCam.y+art.y)+vec2(0.,uCam.w*w);return vec4(v*2.*uZoom/uTela,(1.1429-.4286/wf)*w,w);}`;
  const RUIDO=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
    float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return rd(p)*.55+rd(p*2.1+7.3)*.29+rd(p*4.3+1.7)*.16;}`;
  /* amostra de pixel art: nítida por dentro, só a borda de cada ponto é suavizada */
  const NITIDO=`vec2 nit(vec2 p,vec2 fw){vec2 s=floor(p+.5);return s+clamp((p-s)/max(fw,vec2(1e-4)),-.5,.5);}`;
  const LUZ=`uniform vec3 uAmb,uSol;uniform vec4 uNuv;uniform float uT;uniform sampler2D uLuz,uSomb;uniform vec4 uReg;uniform vec2 uPx;uniform vec4 uNev;uniform vec3 uNevC;uniform float uNoite;
    float nuvem(vec2 w){return uNuv.x<=0.?1.:1.-uNuv.x*smoothstep(.46,.62,fb(w*.0042+uNuv.yz*uT));}
    vec3 lampada(vec2 w){vec3 l=texture(uLuz,(w-uReg.xy)/uReg.zw).rgb*2.6;return l/(1.+.42*max(l.r,max(l.g,l.b)));}
    vec3 nevoa(vec3 c,vec2 w,float alto){if(uNev.x<=0.)return c;float n=fb(w*.0065+vec2(uT*.018,uT*.006))*.7+rd(w*.018-vec2(uT*.03,0.))*.3;float d=uNev.x*smoothstep(uNev.y,uNev.y+.5,n)*exp(-max(0.,alto)*uNev.z);return mix(c,uNevC*(uAmb*.6+uSol*.5+lampada(w)*.25),clamp(d,0.,.9));}`;
  const SHCHAO=[`#version 300 es
    precision highp float;precision highp int;layout(location=0)in vec4 aP;layout(location=1)in vec3 aN;out vec3 vW;out vec3 vN;out float vPar;${CAMERA}
    void main(){vW=aP.xyz;vN=aN;vPar=aP.w;gl_Position=proj(aP.xyz,vec2(0),0.);}`,
  `#version 300 es
    precision highp float;precision highp int;in vec3 vW;in vec3 vN;in float vPar;out vec4 O;uniform sampler2D uTex,uMasc,uRef;uniform vec2 uTexT,uMapa;uniform vec4 uOnda[28];uniform int uNo;uniform float uBorda;uniform vec3 uRocha[4];uniform vec3 uSombraC;vec3 clareira(float v){v*=1.275;return v<1.?mix(uSombraC*.9,vec3(1),v):vec3(v);}uniform vec3 uCeu,uVazio;uniform vec4 uAgua;/* molhado, chuva, brilho do sol, cáustica */uniform vec2 uSolD;
    ${RUIDO}${NITIDO}${LUZ}
    vec3 cor(vec2 p,vec2 fw){return texture(uTex,nit(p-uReg.xy,fw)/uTexT).rgb;}
    float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
    void main(){
      /* fora do mapa o chão continua espelhado e some aos poucos na distância */vec2 w=abs(vW.xy);w=uMapa-abs(uMapa-w);w=clamp(w,vec2(.7),uMapa-.7);float fora=length(max(max(-vW.xy,vW.xy-uMapa),0.));
      vec2 fw=fwidth(w);vec3 c=cor(w,fw),b=c;
      if(vPar>0.&&uRocha[0].r>0.&&abs(vN.x)>.5){/* lado do paredão: lajes de rocha, na mesma cor da frente */
        vec2 u=floor(vec2(w.y+w.x*.3,vW.z));float fx=floor(u.y/20.);vec2 t=vec2((u.x+fx*7.)/11.,u.y/20.),ce=floor(t+vec2(fract(fx*.5),0.)),lo=fract(t+vec2(fract(fx*.5),0.))-.5;float v=1.5-lo.y*2.2+lo.x*1.1+(h1(ce)-.5)*1.3+(rd(u*.33)-.5)*1.4+(max(abs(lo.x),abs(lo.y))>.43?1.2:0.);v=clamp(floor(v+.1),0.,2.);c=b=v<1.?uRocha[0]:v<2.?uRocha[1]:v<3.?uRocha[2]:uRocha[3];}float L0=lum(c);vec2 q=floor(w)+.5;vec4 k=texture(uMasc,w/uMapa);vec2 tela=gl_FragCoord.xy*uPx;
      /* relevo miúdo: a própria pintura diz o que é alto e o que é baixo */
      vec2 gr=vec2(lum(cor(w+vec2(1.3,0),fw))-L0,lum(cor(w+vec2(0,1.3),fw))-L0);vec3 n=normalize(vN+vec3(-gr*1.5,0.));
      float s=texture(uSomb,tela).r,nu=nuvem(w),sol=(1.-s*.72)*nu;
      vec2 gl=vec2(0);vec3 la=lampada(w);{float e=10.;gl=vec2(dot(lampada(w+vec2(e,0))-lampada(w-vec2(e,0)),vec3(.33)),dot(lampada(w+vec2(0,e))-lampada(w-vec2(0,e)),vec3(.33)));}
      float face=clamp(dot(n,normalize(vec3(-.55,.35,.8)))*1.18+.10,.35,1.25);
      float azul=smoothstep(.02,.10,b.b-b.r)*smoothstep(.10,.24,b.b),agua=smoothstep(.42,.5,k.r)*azul;
      vec3 luz=(uAmb+uSol*sol*face)*clareira(k.a)+la*(1.+clamp(dot(n.xy,gl)*3.,-.35,.6));
      c*=luz;
      /* lava e neon têm luz própria */
      if(k.g>.4){float e=smoothstep(.4,.6,k.g)*smoothstep(.25,.6,max(b.r,b.g));c=mix(c,b*(1.25+.2*sin(uT*2.+q.x*.05+q.y*.07)),e);}
      if(agua>.01){
        vec2 o=vec2(0);float anel=0.;
        o+=vec2(rd(q*.060+vec2(uT*.55,uT*.20))-.5,rd(q*.060+vec2(9.-uT*.42,uT*.33))-.5)*1.1+vec2(rd(q*.16-vec2(uT*.9,0.))-.5,rd(q*.15+vec2(3.,uT*.8))-.5)*.5;
        for(int i=0;i<uNo;i++){vec4 a=uOnda[i];vec2 d=q-a.xy;d.y*=1.1;float r=length(d),id=a.z,R=id*34.,f=max(0.,1.-id/1.9)*a.w;if(f<=0.||r>R+14.)continue;float z=(r-R)/4.5,h=exp(-z*z)*f;o+=d/max(r,1.)*h*1.5;anel+=h;float z2=(r-R*.62)/3.5;anel+=exp(-z2*z2)*f*.5;}
        if(uAgua.y>0.){for(int j=0;j<2;j++){vec2 cel=floor(q/18.+float(j)*.5),p0=(cel+vec2(h1(cel+float(j)*9.),h1(cel+5.)))*18.-float(j)*9.;float ph=fract(uT*1.3+h1(cel*1.7+float(j)*3.)),r=length(q-p0);anel+=exp(-pow((r-ph*9.)/1.1,2.))*(1.-ph)*.42*uAgua.y;}}
        vec3 rf=texture(uRef,clamp(tela+o*vec2(.011,.016),0.,1.)).rgb;float ra=texture(uRef,clamp(tela+o*vec2(.011,.016),0.,1.)).a;
        vec3 ceu=uCeu*(.82+.36*fb(w*.006+o*.03+uNuv.yz*uT*.7));
        float marg=1.-smoothstep(.5,.98,k.r);vec3 fundo=c*(.80+.10*o.x);
        vec3 a=mix(fundo,ceu,.20+.20*clamp(o.y+.3,0.,1.));a=mix(a,rf,ra*.52);
        /* desenho de luz na água, mais claro no raso */
        float ca=1.-abs(rd(q*.10+o*1.2+uT*.22)*2.-1.),cb=1.-abs(rd(q*.085-o-uT*.19)*2.-1.);ca=smoothstep(.86,.98,ca*.5+cb*.5);a+=(uSol*sol*.30+uAmb*.07+la*.16)*ca*(.45+marg*.8);
        /* faíscas de sol */
        float fa=h1(floor(q/2.)),tw=sin(uT*(2.+fa*3.)+fa*80.);a+=uSol*sol*uAgua.z*step(.985,fa)*smoothstep(.55,1.,tw)*1.5+la*step(.99,fa)*smoothstep(.4,1.,tw)*.7;
        a+=(uAmb*.5+uSol*.45*nu+la*.45)*clamp(anel,0.,1.)*.62;
        float esp=smoothstep(.10,.0,abs(k.r-.60-.07*sin(uT*1.1+rd(q*.03)*7.))-.025)*step(.42,rd(q*.19+uT*.25));a=mix(a,vec3(1.)*(uAmb+uSol*.7*sol+la),esp*.55);
        c=mix(c,a,agua);}
      else if(uAgua.x>0.&&vN.z>.9){/* chão molhado: poças que espelham */
        float po=smoothstep(.57,.63,fb(w*.021+3.))*step(.3,k.b)*uAgua.x;c*=1.-.24*uAgua.x*(.5+k.b*.5);vec2 o=vec2(rd(q*.2+uT)-.5,rd(q*.2-uT)-.5);float anel=0.;for(int j=0;j<2;j++){vec2 cel=floor(q/13.+float(j)*.5),p0=(cel+vec2(h1(cel+float(j)*9.),h1(cel+5.)))*13.-float(j)*6.5;float ph=fract(uT*1.7+h1(cel*1.7+float(j)*3.)),r=length(q-p0);anel+=exp(-pow((r-ph*6.)/.9,2.))*(1.-ph);}
        vec4 rf=texture(uRef,clamp(tela+o*.004,0.,1.));vec3 a=mix(uCeu*.75,rf.rgb,rf.a*.85);a+=la*.25;c=mix(c,a,po*.62);c+=(uAmb+la)*.20*anel*(po+.18)*uAgua.y;}
      if(uAgua.w>0.){float ca=1.-abs(rd(q*.045+uT*.16)*2.-1.),cb=1.-abs(rd(q*.052-uT*.13+4.)*2.-1.);c+=vec3(.55,.9,1.)*smoothstep(.82,.99,ca*.5+cb*.5)*.34*uAgua.w*vN.z;}
      if(vPar>0.)c*=mix(1.,uRocha[0].r>0.?.88:.62,vPar);
      c=nevoa(c,w,0.);
      vec2 bo=min(w,uMapa-w);c=mix(uVazio,c,max(uBorda,smoothstep(0.,30.,min(bo.x,bo.y))));
      c=mix(c,uVazio,smoothstep(20.,330.,fora));O=vec4(c,1);}`];
  /* figuras em pé, e as mesmas figuras como sombra e como reflexo */
  const SHFIG=[`#version 300 es
    precision highp float;precision highp int;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;/* x,y,z do pé, balanço */layout(location=2)in vec4 aB;/* arte: x, topo, largura, altura em relação ao pé */layout(location=3)in vec4 aC;/* recorte na folha */layout(location=4)in vec4 aD;/* cor própria rgb + opacidade */layout(location=5)in vec4 aE;/* folha, sem luz, janela acesa, sombra */
    uniform int uModo;uniform vec4 uProjS;uniform vec2 uFolha[4];uniform float uVento;uniform vec2 uJog;uniform float uTT;uniform sampler2D uSombV;
    out vec2 vU;out vec2 vTam;flat out vec4 vD;flat out vec4 vE;out vec2 vW;out float vAlt;out vec2 vPe;flat out vec4 vRec;${CAMERA}
    void main(){vec2 a=vec2(aB.x+aQ.x*aB.z,aB.y-aQ.y*aB.w);float h=a.y;vD=aD;vE=aE;vRec=vec4(aC.xy,aC.xy+aC.zw);vU=aC.xy+aQ*aC.zw;vTam=uFolha[int(aE.x)];vAlt=h;
      if(aA.w!=0.){float f=clamp(h/max(8.,aB.y),0.,1.);float am=abs(aA.w);a.x+=(sin(uTT*1.5+aA.x*.021+aA.y*.013)+.45*sin(uTT*3.1+aA.x*.05))*am*uVento*f*f;
        if(aA.w<0.){vec2 d=aA.xy-uJog;float r=length(d*vec2(1.,1.4));a.x+=sign(d.x+.01)*max(0.,1.-r/26.)*7.*f;}}
      vW=vec2(aA.x+a.x,aA.y);vec4 pe=proj(vec3(aA.x+a.x,aA.y,aA.z),vec2(0),0.);vPe=pe.xy/pe.w*.5+.5;
      if(uModo==1){/* sombra deitada no chão */vec2 p=vec2(aA.x+a.x,aA.y)+(aE.w==3.?aD.xy:uProjS.xy)*max(0.,h);if(aE.w<=0.)p=vec2(-1e5);gl_Position=proj(vec3(p,aA.z),vec2(0),6.);if(aE.w==2.){gl_Position=proj(vec3(aA.xy+vec2(aB.x+aQ.x*aB.z,(aQ.y-.5)*aB.z*.5),aA.z),vec2(0),6.);}}
      else if(uModo==2){if(aE.y>0.||aE.w>=2.)gl_Position=vec4(9,9,9,1);else gl_Position=proj(vec3(aA.xyz),vec2(a.x,-h-1.),0.);}
      else{gl_Position=proj(vec3(aA.xyz),vec2(a.x,h),aE.y>0.?60.:20.);if(aE.w>=2.)gl_Position=vec4(9,9,9,1);}}`,
  `#version 300 es
    precision highp float;precision highp int;in vec2 vU;in vec2 vTam;flat in vec4 vD;flat in vec4 vE;in vec2 vW;in float vAlt;in vec2 vPe;flat in vec4 vRec;out vec4 O;uniform sampler2D uF0,uF1,uF2;uniform int uModo;uniform vec3 uBorda;uniform vec2 uBordaD;uniform float uForca;
    ${RUIDO}${NITIDO}${LUZ}
    uniform sampler2D uMascF;uniform vec2 uMapaF;uniform vec3 uSombraC;vec3 clareira(float v){v*=1.275;return v<1.?mix(uSombraC*.9,vec3(1),v):vec3(v);}
    vec4 pg(vec2 u){u=clamp(u,vRec.xy+.5,vRec.zw-.5)/vTam;return vE.x<.5?textureLod(uF0,u,0.):vE.x>2.5?textureLod(uF2,u,0.):textureLod(uF1,u,0.);}
    float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
    void main(){
      vec2 fw=fwidth(vU);
      if(uModo==1){if(vE.w==2.){vec2 d=(vU-vRec.xy)/(vRec.zw-vRec.xy)*2.-1.;float r=dot(d,d);if(r>1.)discard;O=vec4(.62*(1.-r*.5)*vD.a);return;}if(vE.x==2.)discard;vec4 c=pg(vU);if(c.a<.6)discard;O=vec4((vE.w==3.?1.:uForca)*clamp(1.-vAlt/420.,.35,1.)*vD.a);return;}
      if(vE.x==2.){O=vec4(vD.rgb*vD.a,vD.a);O.rgb*=clamp(uAmb+uSol*.6+lampada(vW),0.25,1.6);return;}
      vec4 c=pg(nit(vU,fw));if(c.a<.02)discard;
      if(vE.y>0.){O=c*vD.a;return;}
      vec3 b=c.rgb/max(c.a,.001);
      float s=texture(uSomb,vPe-vec2(uBordaD.x*.006,.004)).r,nu=nuvem(vW),sol=(1.-s*.42)*nu;
      /* luz por volume: o desenho dá o relevo; quem olha para a luz ganha contorno */
      vec4 cx=pg(vU+vec2(1.4,0)),cy=pg(vU+vec2(0,1.4));vec2 g=vec2(lum(cx.rgb)-lum(c.rgb),lum(cy.rgb)-lum(c.rgb))*c.a;float rel=clamp(1.+dot(g,vec2(1.,.8))*.55,.8,1.25);
      vec3 la=lampada(vW);vec2 e=vec2(12,0);vec2 gl=vec2(dot(lampada(vW+e)-lampada(vW-e),vec3(.33)),dot(lampada(vW+e.yx)-lampada(vW-e.yx),vec3(.33)));
      la*=mix(1.,.62,clamp(vAlt/150.,0.,1.))*(1.+clamp(gl.y*.9,-.45,.4));
      vec3 luz=(uAmb+uSol*sol*rel)*clareira(texture(uMascF,vW/uMapaF).a)+la;vec3 k=b*luz;
      float fora=1.-pg(vU+uBordaD*1.6).a;k+=uBorda*fora*c.a*sol*(.35+.65*b)*(1.-uNoite*.4);
      float gm=length(gl);if(gm>.02){float f2=1.-pg(vU+vec2(gl.x,-.25*abs(gl.x))/gm*1.7).a;k+=la*f2*clamp(gm*3.,0.,1.)*.55*(.3+b);}
      if(vE.z!=0.){/* casa: só as duas cores de vidro aceso da arte; poste e fogo: o que for amarelo vivo */float j=vE.z>0.?smoothstep(.76,.90,b.r)*smoothstep(.50,.66,b.g)*smoothstep(.24,.42,b.r-b.b):1.-smoothstep(.02,.05,min(distance(b,vec3(1.,.894,.627)),distance(b,vec3(1.,.808,.467))));float az=abs(vE.z);k=mix(k,b*mix(vec3(1),vec3(1.30,1.06,.68),az),j*az);}
      k=nevoa(k,vW,vAlt);
      if(uModo==2)k*=.92;
      O=vec4(k*c.a,c.a)*vD.a;}`];
  const SHSIL=`#version 300 es
    precision highp float;precision highp int;in vec2 vU;in vec2 vTam;flat in vec4 vD;flat in vec4 vE;in vec2 vW;in float vAlt;in vec2 vPe;flat in vec4 vRec;out vec4 O;uniform sampler2D uF1;void main(){if(texture(uF1,vU/vTam).a<.5)discard;O=vec4(.55,.72,1.,1.)*.42;}`;
  /* poças de luz: somadas em um mapa de luz do chão */
  const SHLUZ=[`#version 300 es
    precision highp float;precision highp int;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aL;layout(location=2)in vec4 aC;uniform vec4 uReg;out vec2 vP;flat out vec4 vC;void main(){vP=aQ*2.-1.;vC=aC;vec2 w=aL.xy+vP*aL.z*vec2(1.,1.);vec2 u=(w-uReg.xy)/uReg.zw;gl_Position=vec4(u*2.-1.,0,1);}`,
  `#version 300 es
    precision highp float;precision highp int;in vec2 vP;flat in vec4 vC;out vec4 O;void main(){float r=length(vP);float f=max(0.,1.-r);f=f*f*(1.6-.6*f)+.25*exp(-r*r*18.);O=vec4(vC.rgb*vC.a*f*.385,1);}`];
  /* partículas do clima: cada uma calcula sozinha onde está */
  const SHPAR=[`#version 300 es
    precision highp float;precision highp int;layout(location=0)in vec2 aQ;uniform int uTipo;uniform float uT,uQt;uniform vec3 uCaixa,uVel;uniform vec4 uJeito;/* largura, altura, balanço, inclinação */uniform vec3 uCores[4];uniform vec2 uDes;out vec2 vQ;flat out vec4 vC;flat out int vT;${CAMERA}
    float h(float n){return fract(sin(n*12.9898)*43758.5453);}
    void main(){float i=float(gl_InstanceID);vec3 s=vec3(h(i+1.),h(i+57.3),h(i+131.7));float v=.7+.6*h(i+211.);vT=uTipo;
      vec3 p=s*uCaixa+uVel*uT*v;vec2 o=uDes;p.xy=mod(p.xy-o,uCaixa.xy)+o;p.z=mod(p.z,uCaixa.z);
      p.x+=sin(uT*(1.+s.x)+i)*uJeito.z;p.y+=cos(uT*(.8+s.y)+i*1.7)*uJeito.z*.5;
      float a=1.,tam=.7+.9*s.z;vec3 c=uCores[gl_InstanceID%4];
      if(uTipo==1){tam=1.;a=.55;}
      if(uTipo==3){a=pow(max(0.,sin(uT*(.9+s.x)+i*3.)),3.);p.z=8.+s.z*46.+sin(uT*.7+i)*8.;tam=1.;}/* vaga-lume */
      if(uTipo==4){a=.5+.5*sin(uT*(.6+s.y)+i);a*=.55;tam=.6+.6*s.x;}/* poeira na luz */
      if(uTipo==6){float f=fract(uT*.5*v+s.x);a=1.-f;tam*=.6+f*.5;}
      a*=uTipo==1?1.:smoothstep(0.,14.,p.z)*smoothstep(uCaixa.z,uCaixa.z*.8,p.z);if(uTipo==2||uTipo==5)a=max(a,.0);
      vec2 q=(aQ-.5)*uJeito.xy*tam;if(uTipo==5){float g=uT*(2.+s.x*3.)+i;q=mat2(cos(g),-sin(g),sin(g),cos(g))*(q*vec2(1.,.35+.65*abs(cos(g*1.3))));}q.x+=q.y*uJeito.w;
      vQ=aQ*2.-1.;vC=vec4(c,a);gl_Position=proj(vec3(p.xy,uAlvo.z+p.z),q,0.);if(i>=uQt)gl_Position=vec4(9,9,9,1);}`,
  `#version 300 es
    precision highp float;precision highp int;in vec2 vQ;flat in vec4 vC;flat in int vT;out vec4 O;uniform vec3 uTinta;uniform vec4 uBri;void main(){float a=vC.a;if(vT==1)a*=.25+.75*(.5-.5*vQ.y);else if(vT==3||vT==4){float r=length(vQ);a*=max(0.,1.-r);a=a*a*1.6+step(r,.22)*vC.a;}else if(vT==2){if(dot(vQ,vQ)>1.)discard;}O=vec4(vC.rgb*uTinta*a,a*uBri.x);}`];
  const SHTELA=`#version 300 es
    precision highp float;precision highp int;const vec2 P[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 vU;void main(){vU=P[gl_VertexID]*.5+.5;gl_Position=vec4(P[gl_VertexID],0,1);}`;
  const SHREDUZ=`#version 300 es
    precision highp float;precision highp int;in vec2 vU;out vec4 O;uniform sampler2D uA;uniform vec2 uP;uniform vec3 uK;/* dir xy, corte */void main(){vec4 c=vec4(0);if(uK.z>=0.){for(int y=0;y<2;y++)for(int x=0;x<2;x++)c+=texture(uA,vU+(vec2(x,y)*2.-1.)*uP);c*=.25;if(uK.z>0.){float l=max(c.r,max(c.g,c.b));c.rgb*=smoothstep(uK.z,uK.z+.34,l);}}
      else{float w[5]=float[5](.227,.195,.122,.054,.016);c=texture(uA,vU)*w[0];for(int i=1;i<5;i++)c+=(texture(uA,vU+uK.xy*uP*float(i))+texture(uA,vU-uK.xy*uP*float(i)))*w[i];}O=c;}`;
  const SHFIM=`#version 300 es
    precision highp float;precision highp int;in vec2 vU;out vec4 O;uniform sampler2D uA,uB,uBor;uniform vec4 uRaio;/* força, rumo, passo, foco */uniform vec3 uRaioC,uTom;uniform vec4 uFx;/* brilho, desfoque, vinheta, frio */uniform float uT,uAsp,uClarao;uniform vec2 uCamX;${RUIDO}
    void main(){vec3 c=texture(uA,vU).rgb;
      float d=abs(vU.y-uRaio.w),f=smoothstep(.30,.62,d)*uFx.y;if(f>0.)c=mix(c,texture(uBor,vU).rgb,f);
      c+=texture(uB,vU).rgb*uFx.x;
      if(uRaio.x>0.){/* raios: faixas inclinadas que passam devagar e somem perto do chão */
        vec2 p=vec2(vU.x*uAsp,1.-vU.y);float a=p.x-p.y*uRaio.y+uCamX.x*.55,l=p.y;float r=smoothstep(.40,.62,rd(vec2(a*3.1+uT*.020,uT*.04)))*(.22+.78*smoothstep(.40,.58,rd(vec2(a*13.-uT*.035,3.+uT*.06))))*(.7+.3*rd(vec2(a*31.,uT*.15)));r*=smoothstep(1.12,.12,l)*smoothstep(-.05,.10,l+.05);
        float fo=min(1.,uRaio.x*1.5);c*=1.-.13*fo*(1.-r)*smoothstep(1.3,.2,l);c+=uRaioC*(.40+.62*c)*r*uRaio.x*1.35;}
      c*=uTom;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16);c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.22);c=c/(1.+max(vec3(0.),c-.82)*.55);
      vec2 v=(vU-.5)*vec2(1.,.92);float vi=smoothstep(.36,.92,length(v)*1.15);c*=1.-vi*uFx.z;
      if(uFx.w>0.){float g=smoothstep(.62-.25*uFx.w,1.,length(v)*1.5+.22*fb(vU*vec2(uAsp,1.)*9.));c=mix(c,vec3(.86,.95,1.),g*.8*uFx.w);}
      c+=uClarao*vec3(.75,.82,1.);O=vec4(c,1);}`;

  /* ---------- luz de cada hora e lugar ---------- */
  const HORA={day:{amb:[.47,.53,.66],sol:[.70,.63,.47],ceu:[.56,.80,1],raio:.46,rc:[1,.92,.66],so:[.62,-.40],f:.9,tom:[1.02,1.01,.99],br:.20,borda:[.30,.28,.20]},
    dusk:{amb:[.46,.40,.56],sol:[.78,.49,.30],ceu:[1,.62,.50],raio:.62,rc:[1,.62,.30],so:[1.35,-.34],f:.8,tom:[1.05,.98,.95],br:.45,borda:[.60,.34,.14]},
    night:{amb:[.29,.34,.58],sol:[.13,.17,.29],ceu:[.16,.24,.52],raio:.16,rc:[.5,.65,1],so:[-.55,-.36],f:.55,tom:[.99,1,1.05],br:.62,borda:[.10,.14,.26]}};
  const CORL={w:[1,.70,.36],b:[.34,.72,1],f:[1,.52,.20],v:[.70,.46,1],a:[.38,.90,.94],r:[1,.50,.72],g:[.44,1,.72],d:[1,.94,.82],p:[1,.88,.68]};
  const mul=(a,b)=>a.map((v,i)=>v*b[i]),mix=(a,b,k)=>typeof a==="number"?a+(b-a)*k:a.map((v,i)=>v+(b[i]-v)*k);
  function clima(m,C,frio){
    const h=HORA[C.tk]||HORA.day,o={...h,noite:C.tk==="night"?1:C.tk==="dusk"?.35:0,nuv:[.34,.012,.005],nev:[0,.4,.02],nevC:[.9,.94,1],mol:0,chu:0,cau:0,vento:1,faisca:1,vin:.34,frio:frio||0,vazio:mul(h.ceu,C.tk==="night"?[.35,.35,.4]:[.62,.68,.74]),pts:[]};
    const out=m.kind==="out",k=C.wk,re=m.region,P=(tipo,qt,caixa,vel,jeito,cores,bri=1)=>o.pts.push({tipo,qt,caixa,vel,jeito,cores,bri});
    const sombrio=(a,b,c)=>{o.amb=mul(o.amb,a);o.sol=mul(o.sol,b);o.ceu=mul(o.ceu,c||a);};
    if(!out){o.nuv=[0,0,0];o.raio=0;o.so=[.18,-.34];o.f=.55;o.vento=.25;o.vazio=[.047,.043,.071];o.borda=[.08,.08,.10];o.vin=.5;
      if(m.kind==="cave"){const t=re==="typhon";o.amb=t?[.50,.32,.36]:[.31,.29,.48];o.sol=[.05,.05,.08];o.noite=.8;o.nev=[.38,.38,.05];o.nevC=t?[1,.55,.40]:[.55,.60,.95];o.br=.6;P(4,46,[900,800,150],[3,2,3],[5,5,10,0],t?[[1,.6,.3],[1,.4,.2],[1,.7,.4],[.9,.4,.3]]:[[.7,.8,1],[.8,.7,1],[.6,.9,1],[.9,.9,1]],0);}
      else if(m.mood==="castle"){o.amb=[.33,.38,.64];o.sol=[.05,.06,.10];o.noite=.8;o.nev=[.34,.38,.05];o.nevC=[.6,.72,1];o.br=.6;}
      else{const n=C.tk==="night",d=C.tk==="dusk";o.amb=m.biome==="casafria"?[.54,.58,.74]:n?[.60,.55,.62]:d?[.80,.68,.60]:[.80,.80,.82];o.sol=n?[.08,.08,.12]:d?[.24,.16,.08]:[.20,.19,.15];o.noite=n?.6:.1;if(!n){o.raio=d?.20:.11;}P(4,26,[700,600,120],[2,1,1.5],[4,4,8,0],[[1,.95,.8],[1,.9,.7],[1,1,.9],[1,.9,.8]],0);}
      if(m.mood==="jardim"){o.amb=[.66,.70,.84];o.sol=[.24,.24,.30];o.raio=.2;o.rc=[.8,.9,1];}
    }else{
      if(re==="frostrine"){const s=m.mood==="haunt"?[.80,.84,.95]:m.mood==="dark"?[.64,.70,.90]:[.92,.96,1.04];sombrio(s,mul(s,[.72,.80,.98]));o.raio*=.6;o.rc=[.86,.94,1];o.vazio=mul(o.vazio,[1,1.05,1.12]);}
      if(re==="typhon"&&m.mood!=="dome"){if(C.tk==="dusk")sombrio([.92,.98,1.02],[.72,.80,1.05]);else sombrio([1.04,.93,.90],[1.04,.90,.82]);o.rc=[1,.72,.46];}
      if(k==="rain"&&re!=="frostrine"){sombrio([.90,.95,1.02],[.40,.44,.52],[.66,.72,.82]);o.mol=1;o.chu=1;o.raio=0;o.nuv[0]=.2;o.faisca=.1;o.vento=1.7;o.nev=[.26,.34,.03];o.nevC=[.72,.80,.92];P(1,620,[1000,1000,330],[-90,20,-620],[1.1,15,0,-.15],[[.78,.88,1],[.70,.82,1],[.85,.93,1],[.75,.86,1]],.25);}
      const ne=k==="snow"||k==="neve"||re==="frostrine";if(ne){const f=k==="snow"||m.mood==="storm";o.f*=.8;P(2,f?620:300,[1000,1000,300],f?[-130,26,-85]:[-22,10,-38],[2.4,2.4,f?7:12,0],[[1,1,1],[.94,.97,1],[1,1,1],[.88,.94,1]]);if(f){o.raio=0;sombrio([.95,.98,1],[.5,.55,.62]);o.nev=[.42,.30,.012];o.nevC=[.92,.96,1];o.vento=2.2;}}
      if(k==="wind"||m.mood==="wind"){o.vento=2.6;o.nuv=[.40,.035,.012];P(5,70,[1000,900,170],[150,26,-16],[5,3.4,16,0],[[.56,.86,.40],[1,.91,.55],[1,.75,.85],[.72,.90,.48]]);}
      if(k==="sand"||m.mood==="sandy"){o.vento=1.9;o.nev=[.36,.28,.012];o.nevC=[1,.84,.56];sombrio([1.03,.96,.84],[1,.86,.62]);P(5,240,[1000,900,150],[290,30,-6],[6,1.4,6,0],[[.95,.86,.62],[.86,.68,.38],[1,.92,.72],[.90,.76,.48]]);}
      if(m.mood==="ash"){o.nev=[.34,.34,.016];o.nevC=[.62,.42,.42];P(4,90,[900,800,190],[12,-6,26],[4.5,4.5,14,0],[[1,.50,.16],[1,.72,.26],[1,.36,.12],[1,.60,.2]],0);P(2,150,[900,800,210],[-16,6,-20],[2,1.6,12,0],[[.50,.47,.52],[.42,.40,.45],[.58,.55,.60],[.46,.44,.5]]);}
      if(m.mood==="spore")P(4,120,[900,800,140],[5,3,7],[6,6,16,0],[[.72,1,.62],[.86,.70,1],[1,1,1],[.70,1,.80]],0);
      if(m.mood==="bruma"){o.nev=[.74,.30,.011];o.nevC=C.tk==="night"?[.42,.50,.70]:C.tk==="dusk"?[.92,.78,.72]:[.86,.89,.90];sombrio([.86,.90,.94],[.84,.80,.74]);o.raio*=1.15;o.rc=C.tk==="dusk"?[1,.72,.48]:[.94,.95,.90];o.vazio=mul(o.nevC,[.62,.64,.68]);}
      if(k==="fog"||/^(haunt|mist|dark)$/.test(m.mood)){const f=k==="fog"||m.mood==="mist";o.nev=[f?.82:.58,f?.24:.34,f?.010:.014];o.nevC=re==="frostrine"?[.84,.90,1]:[.90,.94,1];if(f){o.raio*=.5;sombrio([.96,.98,1.02],[.55,.58,.62]);}}
      if(m.mood==="dome"){o.raio=.16;o.rc=[.6,.95,1];o.nuv=[0,0,0];o.ceu=mix(o.ceu,[.5,.95,1],.4);}
      if(k==="clear"||k==="wind"||!k){if(C.tk==="night"&&!ne&&re!=="typhon")P(3,54,[900,800,70],[5,3,0],[8,8,26,0],[[.80,1,.42],[1,.92,.40],[.70,1,.55],[1,1,.6]],0);else if(!ne&&C.tk!=="night")P(4,54,[900,800,150],[5,3,2],[4.2,4.2,14,0],C.tk==="dusk"?[[1,.72,.36],[1,.82,.50],[1,.62,.34],[1,.86,.6]]:[[1,1,.86],[1,.96,.74],[.96,1,.86],[1,1,1]],0);}
    }
    if(re==="aelora"&&out&&C.tk==="day")sombrio([.90,.92,.96],[.80,.80,.84],[1,1,1]);
    if(m.mood==="sea"){const c=m.biome==="concha";o.amb=c?[.60,.78,.90]:[.40,.62,.84];o.sol=[.16,.24,.28];o.raio=.34;o.rc=[.62,.94,1];o.cau=1;o.nev=[.30,.30,.012];o.nevC=[.30,.62,.86];o.vazio=[.05,.16,.34];o.noite=.4;o.vento=2.4;o.nuv=[0,0,0];o.pts=[];P(4,80,[900,800,230],[4,2,30],[5,5,9,0],[[.84,.98,1],[.7,.94,1],[1,1,1],[.8,1,.98]],0);}
    return o;
  }

  function cria(cv){
    const gl=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"high-performance",preserveDrawingBuffer:false});if(!gl)return null;
    if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192)return null;
    const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};
    const prog=(v,f)=>{const p=gl.createProgram(),a=S(gl.VERTEX_SHADER,v),b=S(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const e=(gl.getShaderInfoLog(a)||"")+(gl.getShaderInfoLog(b)||"")+(gl.getProgramInfoLog(p)||"");throw new Error("hd: "+e.slice(0,600));}const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const q=gl.getActiveUniform(p,i),k=q.name.replace(/\[0\]$/,"");u[k]=gl.getUniformLocation(p,q.name);}return {p,u};};
    const P={chao:prog(...SHCHAO),fig:prog(...SHFIG),sil:prog(SHFIG[0],SHSIL),luz:prog(...SHLUZ),par:prog(...SHPAR),red:prog(SHTELA,SHREDUZ),fim:prog(SHTELA,SHFIM)};
    const tex=(f=gl.LINEAR)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t;};
    const alvo=(z)=>{const o={t:tex(),f:gl.createFramebuffer(),r:z?gl.createRenderbuffer():null,w:0,h:0};o.tam=(w,h)=>{w=Math.max(1,w|0);h=Math.max(1,h|0);if(o.w===w&&o.h===h)return o;o.w=w;o.h=h;gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);if(o.r){gl.bindRenderbuffer(gl.RENDERBUFFER,o.r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,o.r);}return o;};return o;};
    const cena=alvo(1),somb=alvo(),refl=alvo(),luz=alvo(),b1=alvo(),b2=alvo(),d1=alvo(),d2=alvo();
    const tAtlas=tex(),tFolha=tex(),tMasc=tex();let tK=null,kOk=null,atlasOk=null,masc=null,malha=null;
    /* vértices */
    const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
    const vFig=gl.createVertexArray(),bFig=gl.createBuffer(),NF=20;gl.bindVertexArray(vFig);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,bFig);for(let i=0;i<5;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,NF*4,i*16);gl.vertexAttribDivisor(i+1,1);}
    const vLuz=gl.createVertexArray(),bLuz=gl.createBuffer();gl.bindVertexArray(vLuz);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,bLuz);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i+1,1);}
    const vPar=gl.createVertexArray();gl.bindVertexArray(vPar);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const vNada=gl.createVertexArray();gl.bindVertexArray(null);

    /* ---------- relevo ---------- */
    const altura=m=>{if(m._hd)return m._hd;const G=root.hhWorldGround,w=m.w,h=m.h,H=m.kind==="out"?34:m.kind==="cave"?30:34,top=new Float32Array(w*h),bot=new Float32Array(w*h);
      for(let x=0;x<w;x++)for(let y=0;y<h;y++){const i=y*w+x,l=m.lvl[i];let a=l,b=l;if(m.maxLvl)for(let d=1;d<=2*m.maxLvl;d++){const yy=y-d;if(yy<0)break;const u=m.lvl[yy*w+x];if(u>l&&d<=2*(u-l)&&(m.stair[i]||G.drop(m,x,yy+1))){a=Math.max(l,u-(d-1)/2);b=Math.max(l,u-d/2);break;}if(u<l)break;}top[i]=a*H;bot[i]=b*H;}
      /* altura de cada canto. Em encosta natural os quadrados vizinhos dividem o mesmo canto, então a subida é contínua */
      const cs=new Float32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(top[i]!==bot[i]){cs[i*4]=cs[i*4+1]=top[i];cs[i*4+2]=cs[i*4+3]=bot[i];continue;}
        for(let c=0;c<4;c++){const sx=c&1?1:-1,sy=c>1?1:-1;let a=top[i],n=1;for(const [dx,dy] of [[sx,0],[0,sy],[sx,sy]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(top[j]!==bot[j])continue;if(top[j]===top[i]||G.slope(m,i,j)){a+=top[j];n++;}}cs[i*4+c]=a/n;}}
      const o={H,top,bot,cs,max:(m.maxLvl||0)*H,em(px,py){const X=Math.max(0,Math.min(w-.001,px/T)),Y=Math.max(0,Math.min(h-.001,py/T)),x=X|0,y=Y|0,k=(y*w+x)*4,u=X-x,v=Y-y;return (cs[k]*(1-u)+cs[k+1]*u)*(1-v)+(cs[k+2]*(1-u)+cs[k+3]*u)*v;}};Object.defineProperty(m,"_hd",{value:o,writable:true,configurable:true,enumerable:false});return o;};
    function faz(m){
      const A=altura(m),M=m.kind==="out"?16:0,w=m.w+M*2,h=m.h+M*2,V=[];let cs=A.cs;if(M){const e=(v,n)=>{let f=0;if(v<0){v=-1-v;f=1;}if(v>=n){v=2*n-1-v;f=1;}return [Math.max(0,Math.min(n-1,v)),f];};cs=new Float32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [a,fx]=e(x-M,m.w),[b,fy]=e(y-M,m.h),o=(b*m.w+a)*4,d=(y*w+x)*4;for(let c=0;c<4;c++)cs[d+c]=A.cs[o+(c^(fx|fy<<1))];}}
      const tri=(a,b,c,d,n)=>{for(const q of [a,b,c,b,d,c])V.push(q[0]-M*T,q[1]-M*T,q[2],q[3]||0,n[0],n[1],n[2]);};
      for(let y=0;y<h;y++){let x=0;while(x<w){const k=(y*w+x)*4,a=cs[k],b=cs[k+1],c=cs[k+2],d=cs[k+3];let n=1;const liso=a===b&&a===c&&a===d;
          if(liso)while(x+n<w&&n<16){const q=k+n*4;if(cs[q]!==a||cs[q+1]!==a||cs[q+2]!==a||cs[q+3]!==a)break;n++;}
          const X=x*T,Y=y*T,X2=(x+n)*T,Y2=Y+T,nz=liso?[0,0,1]:[(a+c-b-d)/(2*T),(a+b-c-d)/(2*T)*.8,1],L=Math.hypot(...nz);tri([X,Y,a],[X2,Y,b],[X,Y2,c],[X2,Y2,d],nz.map(v=>v/L));
          /* paredes onde um quadrado termina mais alto que o do lado */
          if(x>0){const q=k-4,ja=cs[q+1],jc=cs[q+3];if(a>ja+.5||c>jc+.5)tri([X,Y,Math.max(a,ja),.35],[X,Y2,Math.max(c,jc),.35],[X,Y,ja,1],[X,Y2,jc,1],[-1,.1,.25]);}
          if(x+n<w){const e=k+(n-1)*4,q=k+n*4,ja=cs[q],jc=cs[q+2],ea=cs[e+1],ec=cs[e+3];if(ea>ja+.5||ec>jc+.5)tri([X2,Y,Math.max(ea,ja),.35],[X2,Y2,Math.max(ec,jc),.35],[X2,Y,ja,1],[X2,Y2,jc,1],[1,.1,.25]);}
          if(y+1<h)for(let q=0;q<n;q++){const e=k+q*4,f=e+w*4;if(cs[e+2]>cs[f]+.5||cs[e+3]>cs[f+1]+.5){const E=(x+q)*T;tri([E,Y2,Math.max(cs[e+2],cs[f]),.2],[E+T,Y2,Math.max(cs[e+3],cs[f+1]),.2],[E,Y2,cs[f],.8],[E+T,Y2,cs[f+1],.8],[0,1,.2]);}}
          x+=n;}}
      const o={m,v:gl.createVertexArray(),b:gl.createBuffer(),n:V.length/7,z:A};gl.bindVertexArray(o.v);gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,16);gl.bindVertexArray(null);return o;}
    function mascara(m){m._ag=m.mat.includes(MAT.water);const d=new Uint8Array(m.w*m.h*4),dur=new Set([MAT.pave,MAT.slab,MAT.tile,MAT.bridge,MAT.neon,MAT.wood]);for(let i=0;i<m.mat.length;i++){const k=m.mat[i];d[i*4]=k===MAT.water?255:0;d[i*4+1]=k===MAT.lava||k===MAT.neon?255:0;d[i*4+2]=dur.has(k)?255:k===MAT.dirt||k===MAT.cave?150:70;d[i*4+3]=m.lume?m.lume[i]:200;}
      gl.bindTexture(gl.TEXTURE_2D,tMasc);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,m.w,m.h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);}

    /* ---------- câmera ---------- */
    const cam={x:0,y:0,z:0,s:.78,c:.63,D:640,o:0,k:3,W:1,H:1,vw:1,vh:1,lim:null};
    function camera(m,px,py,W,Hh,k,opt={}){
      const A=altura(m),out=m.kind==="out",inc=(out?45:m.kind==="cave"?49:55)*Math.PI/180;cam.s=Math.sin(inc);cam.c=Math.cos(inc);cam.k=k;cam.W=W;cam.H=Hh;cam.vw=W/k;cam.vh=Hh/k;cam.D=Math.max(out?620:760,cam.vh*(cam.vh>cam.vw?1.9:1.7));cam.o=-cam.vh*.05;
      const mw=m.w*T,mh=m.h*T;cam.z=opt.z??A.em(px,py);
      const cima=-chaoDe(cam.vh/2),baixo=chaoDe(-cam.vh/2),meio=cam.vw/2;
      let x=mw<=cam.vw?mw/2:Math.max(meio,Math.min(mw-meio,px)),y=cima+baixo>=mh?(mh+cima-baixo)/2:Math.max(cima*.94,Math.min(mh-baixo,py));cam.x=x;cam.y=y;
      const larg=1+cima*cam.c/cam.D,extra=Math.min(260,A.max*cam.c/cam.s+30);
      const lx=Math.ceil(cam.vw/2*larg+40),ly=Math.ceil(cima+A.max*.5+30),by=Math.ceil(baixo+extra);return {x:Math.floor(cam.x)-lx,y:Math.floor(cam.y)-ly,w:lx*2,h:ly+by};}
    /* ponto do chão (distância do alvo, para o sul) que aparece a v unidades acima do centro da tela */
    function chaoDe(v,z=0){const u=v-cam.o,f=(z*cam.c-u*(1-z*cam.s/cam.D));return f/(cam.s-u*cam.c/cam.D);}
    const proj=(x,y,z=0,alto=0)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,w=(cam.D-dy*cam.c-dz*cam.s)/cam.D;return [cam.vw/2+dx/w,cam.vh/2-((-dy*cam.s+dz*cam.c+alto)/w+cam.o),w];};
    /* da tela para o mapa: acha o chão na altura certa */
    function toque(m,sx,sy){const A=altura(m),v=cam.vh/2-sy;let z=0,x=0,y=0;for(let i=0;i<7;i++){const dy=chaoDe(v,z-cam.z),w=(cam.D-dy*cam.c-(z-cam.z)*cam.s)/cam.D;y=cam.y+dy;x=cam.x+(sx-cam.vw/2)*w;const n=A.em(x,y);if(Math.abs(n-z)<.5)break;z=z+(n-z)*(i>3?.5:1);}return [x,y];}

    /* ---------- desenho ---------- */
    let F=new Float32Array(NF*1400),nf=0,at=null,mapa=null;const cores=new Map();
    const cor=c=>{let v=cores.get(c);if(!v){const q=/^#(..)(..)(..)/.exec(c)||/^#(.)(.)(.)$/.exec(c);v=q?[1,2,3].map(i=>parseInt(q[i].length<2?q[i]+q[i]:q[i],16)/255):[1,1,1];cores.set(c,v);}return v;};
    const poe=(x,y,z,bal,ax,topo,w,h,u,v,uw,vh,r,g,b,a,f,sl,jan,som)=>{/* y a partir de 8192: segunda folha (Kyklos) */if(!f&&v>=8192){v-=8192;f=3;}if((nf+1)*NF>F.length){const n=new Float32Array(F.length*2);n.set(F);F=n;}F.set([x,y,z,bal,ax,topo,w,h,u,v,uw,vh,r,g,b,a,f,sl,jan,som],nf*NF);return nf++;};
    const U=(p,o)=>{for(const k in o){const l=p.u[k],v=o[k];if(l==null)continue;if(typeof v==="number")gl.uniform1f(l,v);else if(v.i!==undefined)gl.uniform1i(l,v.i);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform4fv(l,v);}};
    const liga=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);};
    function quadro({m,t,C,folha,reg,atlas,atlasK,luzes,ondas,jog,frio,leve,sil,clarao,escala}){
      if(!atlasOk){if(!atlas.complete||!atlas.naturalWidth)return false;gl.bindTexture(gl.TEXTURE_2D,tAtlas);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,atlas);atlasOk=[atlas.naturalWidth,atlas.naturalHeight];}
      if(!kOk&&atlasK?.complete&&atlasK.naturalWidth){tK=tex();gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,atlasK);kOk=[atlasK.naturalWidth,atlasK.naturalHeight];}
      if(mapa!==m){if(malha){gl.deleteBuffer(malha.b);gl.deleteVertexArray(malha.v);}malha=faz(m);mascara(m);mapa=m;at=null;}
      const a0=clima(m,C,frio);if(!at||leve)at=a0;else{const k=.03;for(const q of ["amb","sol","ceu","raio","rc","so","f","tom","br","borda","noite","nuv","nev","nevC","mol","chu","vento","faisca","vazio"])at[q]=q==="nuv"?[mix(at.nuv[0],a0.nuv[0],k),a0.nuv[1],a0.nuv[2]]:mix(at[q],a0[q],k);at.pts=a0.pts;at.vin=a0.vin;at.cau=a0.cau;at.frio=a0.frio;}
      const c=at,W=cv.width,H=cv.height,MW=m.w*T,MH=m.h*T;cena.tam(W,H);somb.tam(W/2,H/2);refl.tam(W/2,H/2);luz.tam(reg.w/3,reg.h/3);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.bindTexture(gl.TEXTURE_2D,tFolha);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,folha);
      gl.bindBuffer(gl.ARRAY_BUFFER,bFig);gl.bufferData(gl.ARRAY_BUFFER,F.subarray(0,nf*NF),gl.DYNAMIC_DRAW);
      const CA={uAlvo:[cam.x,cam.y,cam.z],uTela:[cam.W,cam.H],uCam:[cam.s,cam.c,cam.D,cam.o],uZoom:cam.k},R4=[reg.x,reg.y,reg.w,reg.h],px=[1/W,1/H];
      const LU={uAmb:c.amb,uSol:c.sol,uNuv:[...c.nuv,0],uT:t,uLuz:{i:2},uSomb:{i:3},uReg:R4,uPx:px,uNev:[...c.nev,0],uNevC:c.nevC,uNoite:c.noite,uSombraC:m.sombra||[.3,.36,.5]};if(m.penhasco&&!m._ro){const c=((root.hhWorldGround.BIOME[m.biome]||{}).cliff||root.hhWorldGround.PAL.cliff).slice(0,4).map(cor).flat();Object.defineProperty(m,"_ro",{value:c,enumerable:false});}
      /* luz */
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,luz.f);gl.viewport(0,0,luz.w,luz.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
      const L=[];for(const [x,y,r,k,f] of luzes){const q=CORL[k]||CORL.w;L.push(x,y,r,0,q[0],q[1],q[2],f);}if(L.length){gl.useProgram(P.luz.p);U(P.luz,{uReg:R4});gl.bindVertexArray(vLuz);gl.bindBuffer(gl.ARRAY_BUFFER,bLuz);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length/8);}
      /* sombras: a maior vale, sem escurecer duas vezes */
      const FI={uF0:{i:0},uF1:{i:1},uF2:{i:6},uVento:leve?0:c.vento,uJog:jog,uTT:t,uBorda:c.borda,uBordaD:[c.so[0]>0?-1:1,-.8],uForca:c.f,uMascF:{i:5},uMapaF:[MW,MH]};liga(5,tMasc);liga(6,tK||tAtlas);
      const fig=(p,modo)=>{gl.useProgram(p.p);U(p,{...CA,...LU,...FI,uModo:{i:modo}});if(p.u.uFolha)gl.uniform2fv(p.u.uFolha,[...atlasOk,folha.width,folha.height,1,1,...(kOk||[1,1])]);if(p.u.uProjS)gl.uniform4f(p.u.uProjS,c.so[0],c.so[1],0,0);liga(0,tAtlas);liga(1,tFolha);liga(2,luz.t);liga(3,modo===1?tMasc:somb.t);gl.bindVertexArray(vFig);};
      gl.bindFramebuffer(gl.FRAMEBUFFER,somb.f);gl.viewport(0,0,somb.w,somb.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);fig(P.fig,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nf);gl.blendEquation(gl.FUNC_ADD);
      /* reflexo na água e nas poças */
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindFramebuffer(gl.FRAMEBUFFER,refl.f);gl.viewport(0,0,refl.w,refl.h);gl.clear(gl.COLOR_BUFFER_BIT);if(!leve&&(m.sea||c.mol>.05||m._ag)){fig(P.fig,2);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nf);}
      /* chão */
      gl.bindFramebuffer(gl.FRAMEBUFFER,cena.f);gl.viewport(0,0,W,H);gl.clearColor(...c.vazio,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
      gl.useProgram(P.chao.p);U(P.chao,{...CA,...LU,uTex:{i:1},uMasc:{i:0},uRef:{i:4},uTexT:[folha.width,folha.height],uMapa:[MW,MH],uNo:{i:ondas.length},uCeu:c.ceu,uVazio:c.vazio,uBorda:m.kind==="out"?1:0,uAgua:[c.mol,c.chu,c.faisca,c.cau],uSolD:c.so});gl.uniform3fv(P.chao.u.uRocha,m._ro||[0,0,0,0,0,0,0,0,0,0,0,0]);if(ondas.length)gl.uniform4fv(P.chao.u.uOnda,ondas.flat());liga(0,tMasc);liga(1,tFolha);liga(2,luz.t);liga(3,somb.t);liga(4,refl.t);gl.bindVertexArray(malha.v);gl.drawArrays(gl.TRIANGLES,0,malha.n);
      /* figuras, de trás para a frente */
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);fig(P.fig,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nf);
      /* o treinador aparece como vulto atrás de um morro */
      if(sil>=0){gl.depthFunc(gl.GREATER);fig(P.sil,0);gl.bindBuffer(gl.ARRAY_BUFFER,bFig);for(let i=0;i<5;i++)gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,NF*4,sil*NF*4+i*16);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1);for(let i=0;i<5;i++)gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,NF*4,i*16);gl.depthFunc(gl.LEQUAL);}
      /* clima */
      gl.bindVertexArray(vPar);gl.useProgram(P.par.p);for(const q of c.pts){const br=q.bri>0;U(P.par,{...CA,uT:t,uTipo:{i:q.tipo},uQt:Math.round(q.qt*(leve?.35:1)),uCaixa:q.caixa,uVel:q.vel,uJeito:q.jeito,uDes:[cam.x-q.caixa[0]/2,cam.y-q.caixa[1]*.62],uTinta:br?c.amb.map((v,i)=>Math.min(1.15,v+c.sol[i]*.7+.12)):[1,1,1],uBri:[br?q.bri:0,0,0,0]});gl.uniform3fv(P.par.u.uCores,q.cores.flat());gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Math.round(q.qt*(leve?.35:1)));}
      /* brilho, desfoque de longe e de perto, raios e acabamento */
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(vNada);gl.useProgram(P.red.p);
      const red=(de,pa,k)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,pa.f);gl.viewport(0,0,pa.w,pa.h);liga(0,de.t);U(P.red,{uA:{i:0},uP:[1/de.w,1/de.h],uK:k});gl.drawArrays(gl.TRIANGLES,0,3);};
      b1.tam(W/4,H/4);b2.tam(W/4,H/4);d1.tam(W/2,H/2);d2.tam(W/2,H/2);
      red(cena,b1,[0,0,mix(.86,.60,c.noite)]);red(b1,b2,[1.4,0,-1]);red(b2,b1,[0,1.4,-1]);if(!leve){red(b1,b2,[3,0,-1]);red(b2,b1,[0,3,-1]);red(cena,d1,[0,0,0]);red(d1,d2,[1,0,-1]);red(d2,d1,[0,1,-1]);}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(P.fim.p);const foco=1-proj(jog[0],jog[1],altura(m).em(...jog),14)[1]/cam.vh;
      liga(0,cena.t);liga(1,b1.t);liga(2,d1.t);U(P.fim,{uA:{i:0},uB:{i:1},uBor:{i:2},uRaio:[leve?c.raio*.5:c.raio,c.so[0]>0?.42:-.42,0,foco],uRaioC:c.rc,uTom:c.tom,uFx:[c.br,leve?0:.9,c.vin,c.frio],uT:t,uAsp:W/H,uClarao:clarao||0,uCamX:[cam.x/cam.vh,cam.y/cam.vh]});gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);return true;}
    return {gl,cam,camera,proj,toque,altura,quadro,poe,cor,limpa(){nf=0;},get n(){return nf;},NF,clima,esquece(){mapa=null;},perdeu:()=>gl.isContextLost()};
  }
  root.hhWorldHD={cria,clima};
})(typeof window!=="undefined"?window:globalThis);
