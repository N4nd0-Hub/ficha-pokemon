"""Arte da janela da Mochila (assets/bag). Desenhada pixel a pixel e ampliada 4x sem suavizar.
Uso: python3 scripts/build-bag-art.py"""
from PIL import Image
import os
OUT=os.path.join(os.path.dirname(__file__),"..","assets","bag");Z=4
# contorno, escuro, meio, base, claro, brilho, linha da costura
C={"red":("3a0f1c","7c1a2a","a32734","c63a3f","de5c52","f28a72","ffdf9e"),
"blue":("101c3e","1f3a78","2c539c","3b70bf","5b93d8","8dbcec","ffe7a8"),
"green":("0f2b22","1d5040","2a6c4e","3b8a5a","5aa96c","90cd8c","ffe9ae"),
"purple":("22133f","43277a","5a379c","7650bd","9674d6","bda2ee","ffe2a4"),
"sand":("3d2611","80541f","a8742b","cb963e","e2b55c","f5d68c","fff4d0"),
"night":("0c0e18","20243a","2c314c","3b4162","545c82","7f88ae","ffc95e")}
T=("331a0e","5f3519","85502a","ad7340","cf9a60","ecc48d")      # couro
B=("3f2708","8a5510","c98a1c","f0ba36","ffe07a","fff6cc")      # latão
P=("4a3216","b99a63","dcc18a","f0dfb4","faf0d2","fffaea")      # pano cru
h=lambda s,a=255:tuple(int(s[i:i+2],16) for i in(0,2,4))+(a,)
def img(w,H):return Image.new("RGBA",(w,H),(0,0,0,0))
def save(im,n):im.resize((im.width*Z,im.height*Z),0).quantize(64,method=2,dither=0).save(os.path.join(OUT,n+".png"),optimize=True)
def rr(w,H,rt,rb=None):
    """máscara de retângulo com cantos redondos (cima, baixo)"""
    rb=rt if rb is None else rb;m=set()
    for y in range(H):
        for x in range(w):
            r=rt if y<H/2 else rb;cx=min(x+.5,w-x-.5);cy=min(y+.5,H-y-.5)
            if cx<r and cy<r and (r-cx)**2+(r-cy)**2>r*r:continue
            m.add((x,y))
    return m
def depth(m):
    d={};cur=set(m);k=0
    while cur:
        e={p for p in cur if any((p[0]+a,p[1]+b) not in cur for a,b in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)))}
        for p in e:d[p]=k
        cur-=e;k+=1
    return d
def lit(p,w,H):return min(p[0],p[1])<min(w-1-p[0],H-1-p[1])
def weave(x,y,c):return h(c[3]) if (x+y)%4 or (x//2)%2 else h(c[2])

def flap(c):
    w,H=84,38;d=depth(rr(w,H,7,12));im=img(w,H)
    for p,k in d.items():
        x,y=p;L=lit(p,w,H)
        if k==0:q=h(c[0])
        elif k<=3:q=h(T[{1:5 if L else 2,2:4 if L else 3,3:3 if L else 1}[k]])
        elif k==4:q=h(c[0])
        elif k==5:q=h(c[4] if L else c[1])
        else:
            q=weave(x,y,c)
            if y<11:q=h(c[4]) if (x+y)%2==0 else q
            if y>26:q=h(c[2]) if (x+y)%2==0 else q
        if k==8 and (x if y<9 or y>H-10 else y)%5<3:q=h(c[6])
        im.putpixel(p,q)
    return im
def frame(c):
    N=76;b=11;im=img(N,N);d=depth(rr(N,N,10));hole={(x+b,y+b) for x,y in rr(N-2*b,N-2*b,4)}
    di=depth({p for p in d if p not in hole})
    for p in d:
        if p in hole:continue
        x,y=p;k=d[p];L=lit(p,N,N)
        # distância até o furo
        e=min((max(abs(x-a),abs(y-g)) for a in range(max(b,x-4),min(N-b,x+5)) for g in range(max(b,y-4),min(N-b,y+5)) if (a,g) in hole),default=9)
        if k==0 or e==1:q=h(c[0])
        elif e==2:q=h(T[2] if L else T[4])
        elif e==3:q=h(T[1])
        elif k==1:q=h(c[5] if L else c[1])
        elif k==2:q=h(c[4] if L else c[2])
        else:q=weave(x,y,c)
        if k==5 and e>3 and (y if min(x,N-1-x)<b else x)%5<3:q=h(c[6])
        im.putpixel(p,q)
    # cantoneiras de couro
    for y in range(N):
        for x in range(N):
            if (x,y) not in d:continue
            u=min(x,N-1-x);v=min(y,N-1-y);s=u+v
            if s>27 or ((x,y) in hole and s>25):continue
            k=d[(x,y)];t=27-s
            if k==0 or t==0 or ((x,y) in hole and s==25):q=h(T[0])
            elif k==1:q=h(T[5] if lit((x,y),N,N) else T[1])
            elif t<=1:q=h(T[1])
            elif t==4 and (u-v)%4<2:q=h("ffe9bd")
            else:q=h(T[3] if (x*3+y*5)%11 else T[2])
            im.putpixel((x,y),q)
    for cx in(8,N-9):
        for cy in(8,N-9):rivet(im,cx,cy)
    return im
def rivet(im,cx,cy):
    for y,r in enumerate((" ooo ","ohhyo","ohyyo","oyydo"," ooo ")):
        for x,ch in enumerate(r):
            if ch!=" ":im.putpixel((cx-2+x,cy-2+y),h({"o":B[0],"h":B[5],"y":B[3],"d":B[2]}[ch]))
def tag(c,w=40,H=28):
    im=img(w,H);d=depth(rr(w,H,1,5))
    for p,k in d.items():
        x,y=p;L=lit(p,w,H)
        q=h(c[0]) if k==0 else h(c[5] if L else c[1]) if k==1 else h(c[3])
        if k>1 and y>H-6:q=h(c[2])
        if k==3 and (x if y<5 or y>H-6 else y)%4<2:q=h(c[6])
        im.putpixel(p,q)
    return im
def patch():
    w,H=40,28;im=img(w,H);d=depth(rr(w,H,4))
    for p,k in d.items():
        x,y=p;L=lit(p,w,H)
        q=h(P[0]) if k==0 else h(P[5] if L else P[1]) if k==1 else h(P[3] if (x+2*y)%7 else P[4])
        if k==3 and (x if y<5 or y>H-6 else y)%4<2:q=h("c2573f")
        im.putpixel(p,q)
    return im
def strap():
    w,H=20,40;im=img(w,H)
    for y in range(H):
        for x in range(4,16):
            if y==H-1 and x in(4,5,14,15) or y==H-2 and x in(4,15):continue
            e=x in(4,15) or y==H-1 or (y==H-2 and x in(5,14))
            q=T[0] if e else T[5] if x==5 else T[1] if x==14 else T[4] if x<8 else T[3]
            if x in(7,12) and y%4<2 and not e:q="ffe9bd"
            im.putpixel((x,y),h(q))
    for cy in(5,10,31):
        for a,b,q in((9,cy,T[0]),(10,cy,T[0]),(9,cy+1,T[0]),(10,cy+1,T[1])):im.putpixel((a,b),h(q))
    # fivela
    for y in range(14,28):
        for x in range(1,19):
            k=min(x-1,18-x,y-14,27-y)
            if k>3 or (k==0 and (x in(1,18) and y in(14,27))):continue
            q=B[0] if k in(0,3) else B[5] if k==1 and (y<17 or x<4) else B[2] if k==1 else B[3] if y<22 else B[2]
            im.putpixel((x,y),h(q))
    for y in range(17,27):
        for x,q in((9,B[4]),(10,B[2])):im.putpixel((x,y),h(q))
        for x in(8,11):im.putpixel((x,y),h(B[0]))
    return im
def handle():
    w,H=72,17;im=img(w,H);out=depth(rr(w,H*2,14,14));inn={(x+8,y+8) for x,y in rr(w-16,H*2-16,8)}
    for (x,y),k in out.items():
        if y>=H or (x,y) in inn:continue
        e=min((max(abs(x-a),abs(y-b)) for a in range(x-7,x+8) for b in range(y,y+8) if (a,b) in inn),default=8)
        q=T[0] if k==0 or e==1 else T[5] if k==1 else T[4] if k<=3 else T[2] if e<=3 else T[3]
        if k==3 and (x if 12<x<60 else y)%4<2:q="ffe9bd"
        im.putpixel((x,y),h(q))
    for x in list(range(26,46)):
        for y in range(0,8):
            if (x,y) in out:im.putpixel((x,y),h(T[0] if y in(0,7) or x in(26,45) else T[2] if x%3 else T[1] if y>2 else T[3]))
    return im
def clasp():
    """fecho redondo de latão com montanha e estrela (desenho próprio)"""
    N=30;im=img(N,N);d=depth(rr(N,N,15))
    for (x,y),k in d.items():
        L=x+y<N
        q=B[0] if k in(0,4) else B[5] if k==1 and L else B[4] if k<=2 and L else B[2] if k==3 or not L else B[3]
        if k>4:q="2b4f86" if y<13 else "24406f"
        im.putpixel((x,y),h(q))
    for y in range(11,24):
        for px,top,sl in((12,11,1),(19,15,1)):
            for x in range(px-(y-top)*sl,px+(y-top)*sl+1) if y>=top else []:
                if d.get((x,y),0)>4:im.putpixel((x,y),h("f7fbff" if y-top<3 else "7fa0c4" if x<=px else "55779f"))
    for x,y in((20,8),(19,9),(20,9),(21,9),(18,9),(22,9),(20,10),(19,11),(21,11)):im.putpixel((x,y),h(B[4]))
    return im
def zipper():
    im=img(8,9)
    for x in range(8):
        for y in range(9):im.putpixel((x,y),h("1c1420" if y in(0,8) else "3a2b33"))
    for x0,y0 in((0,2),(4,4)):
        for x in range(3):
            for y in range(3):im.putpixel((x0+x,y0+y),h(B[5] if y==0 else B[3] if x<2 and y==1 else B[1]))
    return im
def pull():
    A=[" oooooooo ","ohhyyyyydo","ohyoooodyo","oyyowwoyyo","oyyoooodyo"," oyyyyydo ","  odyydo  ","   oyyo   ","  oyooyo  ","  oyooyo  "," oyyooyyo "," oyhyyydo "," oyyyyydo "," odyyyydo ","  oddddo  ","   oooo   "]
    im=img(10,16)
    for y,r in enumerate(A):
        for x,ch in enumerate(r):
            if ch!=" ":im.putpixel((x,y),h({"o":B[0],"h":B[5],"y":B[3],"d":B[2],"w":"3a2b33"}[ch]))
    return im
def bottle():
    w,H=19,62;im=img(w,H)
    def box(x0,y0,x1,y1,cs,o):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                e=x in(x0,x1) or y in(y0,y1)
                if x in(x0,x1) and y in(y0,y1):continue
                f=(x-x0)/(x1-x0);im.putpixel((x,y),h(o if e else cs[0] if f<.28 else cs[1] if f<.68 else cs[2]))
    box(6,0,13,6,("fff0c0","e9b949","b07a1e"),"4a2c08")
    box(4,5,15,48,("b9ecff","5bb6e6","2f7fb8"),"12324f")
    for x in range(5,15):
        for y in(14,15,16):im.putpixel((x,y),h("f4fbff" if x<8 else "d5e8f2"))
    box(1,28,18,61,(T[4],T[3],T[2]),T[0])
    for x in range(2,18):
        im.putpixel((x,30),h(T[5]));im.putpixel((x,31),h(T[1]))
        if x%4<2:im.putpixel((x,34),h("ffe9bd"));im.putpixel((x,58),h("ffe9bd"))
    return im
def scroll():
    im=bottle()
    for y in range(0,28):
        for x in range(19):im.putpixel((x,y),(0,0,0,0))
    def roll(x0,x1,y0,cs,o,band):
        for y in range(y0,28):
            for x in range(x0,x1+1):
                e=x in(x0,x1) or y==y0
                if y==y0 and x in(x0,x1):continue
                im.putpixel((x,y),h(o if e else band if y-y0 in(7,8) else cs[0] if x<x0+3 else cs[1] if x<x1-2 else cs[2]))
        for x in range(x0+2,x1-1):im.putpixel((x,y0+2),h(o))
    roll(3,10,3,(P[5],P[3],P[1]),P[0],"c2573f");roll(9,16,9,("cfe7b0","93bd72","5f8a4c"),"22351a","ffe07a")
    return im
if __name__=="__main__":
    os.makedirs(OUT,exist_ok=True)
    for n,c in C.items():save(flap(c),f"flap-{n}");save(frame(c),f"frame-{n}");save(tag(c),f"tag-{n}")
    on=("4a2c08","c98a1c","f3c64f","ffd866","fff0a8","fffbe0","a8551c");save(tag(on),"tag-on")
    for n in("patch","strap","handle","clasp","zipper","pull","bottle","scroll"):save(globals()[n](),n)
