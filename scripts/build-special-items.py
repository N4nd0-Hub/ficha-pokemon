"""Itens especiais: Mega Stone (assets/items/mega-stone.png, 32x32, desenho próprio) e os 18 cristais Z,
recortados da mesma folha usada na área de gimmicks (assets/gimmicks/z-stones.png)."""
from PIL import Image
import math,os
A=os.path.join(os.path.dirname(__file__),"..","assets")
T="normal fire water electric grass ice fighting poison ground flying psychic bug rock ghost dragon dark steel fairy".split()
z=Image.open(os.path.join(A,"gimmicks","z-stones.png")).convert("RGBA")
for i,t in enumerate(T):z.crop((i%6*24,i//6*24,i%6*24+24,i//6*24+24)).save(os.path.join(A,"items","z",t+".png"),optimize=True)
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
# espectro: escuro, médio, claro
S=[("8c1f6e","e94fb0","ffa6dc"),("a34a14","ff9440","ffcf96"),("9a7d12","ffd84a","fff3b0"),("12705c","3fd6a8","b4f7dc"),("1b57a3","49aaf5","b5e2ff"),("4a249a","8f5cf0","d2b8ff")]
G=("4a2c08","9a6410","e0a52a","ffd866","fff6cc");O="24103f"
im=Image.new("RGBA",(32,32),(0,0,0,0));p=im.load()
def put(x,y,c):
    if 0<=x<32 and 0<=y<32:p[int(x),int(y)]=H(c)+(255,)
cx,cy,R=15.5,13.5,12.6
for y in range(32):
    for x in range(32):
        dx,dy=x-cx,y-cy;d=math.hypot(dx,dy)
        if d>R:continue
        if d>R-1.15:put(x,y,O);continue
        # o espectro gira em volta do centro, como tinta dentro do vidro
        a=(math.atan2(dy,dx)/(2*math.pi)*6+d*.17+6)%6;k=S[int(a)]
        l=(-dx*.6-dy*.8)/R
        c=k[2] if l>.42 else k[1] if l>-.28 else k[0]
        if d>R-2.4 and l<-.35:c=k[1]          # luz que volta pela borda de baixo
        put(x,y,c)
# miolo escuro em forma de lente, para a hélice brilhar
for y in range(5,23):
    w=5.6*math.sqrt(max(0,1-((y-cy)/8.8)**2))
    for x in range(32):
        if abs(x-cx)<=w:put(x,y,"3a1a78" if abs(x-cx)>w-1.1 else "1e0d4a" if y>10 else "2a1260")
# hélice dupla
for i in range(61):
    u=i/60;y=5.6+u*16;s=math.sin(u*math.pi*2.05+.35)*3.7;f=math.cos(u*math.pi*2.05+.35)>0
    a,b=("ffffff","ff9be0") if f else ("9fe0ff","ffffff")
    put(round(cx+s),round(y),a);put(round(cx-s),round(y),b)
for y,w in((8,3),(13,2),(18,3)):
    for x in range(round(cx-w)+1,round(cx+w)):put(x,y,"c9a6ff")
# reflexo de vidro
for x,y in((8,6),(9,5),(10,4),(7,7),(7,8),(8,5),(9,4)):put(x,y,"ffffff")
for x,y in((6,9),(6,10),(11,4)):put(x,y,"ffe9fb")
# engaste de ouro: crescente que abraça por baixo, com pontas que viram garras
lay={}
for y in range(32):
    for x in range(32):
        dx,dy=x-cx,y-cy;d=math.hypot(dx,dy);a=math.degrees(math.atan2(dy,dx))
        if not(-14<=a<=194 or a<=-166):continue
        k=abs(math.sin(math.radians(a))) if dy>0 else 0          # mais grosso embaixo
        lo=R-1.2-1.5*k;hi=R+.75+1.1*k
        if lo<=d<=hi:lay[(x,y)]=(d-lo)/(hi-lo)
for (x,y),v in lay.items():
    e=any((x+a,y+b) not in lay and math.hypot(x+a-cx,y+b-cy)>math.hypot(x-cx,y-cy) for a,b in((1,0),(-1,0),(0,1)))
    put(x,y,G[0] if e else G[4] if x<cx-7 and v<.6 else G[3] if x<cx+1 else G[2] if x<cx+8 else G[1])
# garra do meio e gema pendente
for y,r in enumerate(("...ooo...","..ohgdo..",".ohkKkdo.",".ogKmkdo.","..okMko..","...oko...","....o....")):
    for x,ch in enumerate(r):
        if ch!=".":put(11+x+.5,24+y,{"o":G[0],"h":G[4],"g":G[3],"d":G[1],"k":"c2348f","K":"ffb8e6","m":"ff6fc8","M":"ff6fc8"}[ch])
# faísca
for x,y,c in((28,3,"ffffff"),(28,2,"ffd866"),(28,4,"ffd866"),(27,3,"ffd866"),(29,3,"ffd866"),(28,1,"9a6410"),(28,5,"9a6410")):put(x,y,c)
im.save(os.path.join(A,"items","mega-stone.png"),optimize=True)
