"""Símbolos dos botões do encontro (Batalhar, Poké Ball, Fugir): assets/ui/encontro-botoes.png, 3 linhas x 12 quadros de 32x32."""
from PIL import Image
import math
N=12;T=32
h=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
im=Image.new('RGBA',(T*N,T*3))
BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
def tom(R,v,x,y):
    """v de 0 (claro) a 1 (escuro) vira um tom da rampa, com pontilhado só na passagem"""
    v=max(0,min(.999,v))*(len(R)-1);i=int(v);f=v-i
    return R[i+(1 if f>.36+.28*BY[(y&3)*4+(x&3)]/16 else 0)]
class Q:
    def __init__(s,l,n):s.x0=n*T;s.y0=l*T
    def p(s,x,y,c):
        x=round(x);y=round(y)
        if c and 0<=x<T and 0<=y<T:im.putpixel((s.x0+x,s.y0+y),h(c) if isinstance(c,str) else c)
    def g(s,x,y):return im.getpixel((s.x0+x,s.y0+y))[3]>0 if 0<=x<T and 0<=y<T else False
ACO=['#ffffff','#e4ecf8','#b4c4dc','#7c8cac','#4c5878'];OURO=['#fff4b0','#fcd050','#d89428','#94581c','#5c3014'];COURO=['#b4744c','#84482c','#58281c'];INK='#1c1430'
def espada(q,esp,brilho):
    """lâmina na diagonal: u corre do punho para a ponta, v é a largura"""
    M={}
    for y in range(T):
        for x in range(T):
            X=(T-1-x) if esp else x;u=(X-y+27)/2;v=X+y-31;c=None      # u 0..29; v 0 = eixo
            if 8.5<=u<=27.5:
                w=3 if u<25 else 3-(u-25)
                if abs(v)<=w:c=ACO[0] if v==-round(w) else ACO[1] if v<0 else ACO[3] if v==0 and u<23 else ACO[2] if v<w else ACO[3]
                if c and brilho is not None and abs(u-brilho)<1.4:c='#ffffff'
            if 6.5<=u<8.5 and abs(v)<=9:c=OURO[min(4,int((v+9)/4.2))] if u>=7.5 else OURO[min(4,int((v+9)/4.2)+1)]
            if 6.5<=u<8.5 and abs(v)<=1:c='#ff7058' if v<1 else '#b0243c'
            if 2.5<=u<6.5 and abs(v)<=2:c=COURO[0 if v<0 else 1] if int(u*2)%3 else COURO[2]
            if .5<=u<2.5 and abs(v)<=2:c=OURO[1 if v<0 else 2 if v<2 else 3]
            if c:M[x,y]=c
    for (x,y) in list(M):
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+a,y+b) not in M:q.p(x+a,y+b,INK)
    for (x,y),c in M.items():q.p(x,y,c)
def estrela(q,x,y,r,c='#ffffff',c2='#ffe890'):
    for i in range(-r,r+1):q.p(x+i,y,c if abs(i)<r else c2);q.p(x,y+i,c if abs(i)<r else c2)
    if r>2:
        for a in(-1,1):
            for b in(-1,1):q.p(x+a,y+b,c2)
for n in range(N):
    q=Q(0,n);espada(q,True,None if n>5 else 8+n*4);espada(q,False,None if not 2<=n<=8 else 8+(n-2)*3.4)
    if 6<=n<=9:estrela(q,15,14,[2,4,3,1][n-6])
    if 7<=n<=10:
        k=n-6
        for a,b in((-3,-1),(3,-1),(-2,-3),(2,-3),(0,-4)):q.p(15.5+a*k*.9,13+b*k*.7+k*k*.25,['#fff4b0','#fcd050','#f08c30','#c04c2c'][k-1])
VERM=['#ffb0a0','#f4584c','#d8303c','#a41c38','#6c1434'];BRAN=['#ffffff','#f4f4fc','#d0d4ec','#9ca4cc','#646c9c']
for n in range(N):
    q=Q(1,n);an=[0,0,-.24,-.4,-.24,0,.24,.4,.24,0,0,0][n];cx=15.5+an*5;cy=16;R=13.4;ca,sa=math.cos(an),math.sin(an)
    for x in range(T):                                      # sombra no chão
        if abs(x-cx)<9.5:q.p(x,30,'#1c143066' and (20,14,44,120))
    for y in range(T):
        for x in range(T):
            a,b=x-cx,y-cy;d=math.hypot(a,b)
            if d>R:continue
            u,w=a*ca+b*sa,-a*sa+b*ca+a*a*0+(.9 if 0 else 0);w-=1.2*(1-(u/R)**2)   # a faixa curva acompanha a esfera
            luz=(a*.55+b*.75)/R*.5+.42+max(0,d/R-.72)*.75
            if d>R-1:c='#3c1028' if w<-1 else '#2c2c50'
            elif abs(w)<1.7:c='#463c60' if w<-.7 else INK
            else:c=tom(VERM if w<0 else BRAN,luz,x,y)
            bd=math.hypot(u,w)
            if bd<5.2:c=INK
            if bd<4.1:c=tom(['#ffffff','#dce4f4','#a4b0cc','#6c7898'],(a+b)/9+.45,x,y)
            if bd<2.7:c='#5c6484'
            if bd<2:c='#ffffff' if n not in(9,10) else '#ff5c5c'
            if n in(9,10) and bd<1:c='#ffd8c8'
            q.p(x,y,c)
    for x,y in((8,8),(9,7),(10,7),(8,9),(7,10),(9,8)):q.p(x+an*5,y,'#ffffff')
    q.p(12+an*5,6,'#ffe0d8')
    if n in(10,11):estrela(q,26,6,3 if n==10 else 1)
BOTA="""
......kkkkkkkkk.......
.....kllllmmmmdk......
.....klmmmmmmmdk......
.....kkkkkkkkkkk......
.....kbbaaaaacck......
.....kbbaayaycck......
.....kbbaaaaycck......
.....kbaaayaycck......
.....kbaaaaayaccck....
....kbbaaayayaaccckk..
....kbbaaaaaayaaaccck.
...kbbaaaaaaaaaabbacck
...kbaaaaaaaaaaabbback
...kccaaaaaaaaaaaaback
...kcccccccccccccccccK
...kwwwwwwwwwwwwwwwwgk
...kggkggkggkggkggkgk.
....kk.kk.kk.kk.kk.k..""".strip('\n').split('\n')
PB={'k':'#24142c','K':'#24142c','l':'#fff0d8','m':'#dcc4a8','d':'#a4846c','b':'#e89c5c','a':'#b8643c','c':'#74382c','y':'#fcd874','w':'#f4ecdc','g':'#8c7c84'}
for n in range(N):
    q=Q(2,n);f=n%6;dy=[0,-1,-3,-4,-3,-1][f];ox=8;oy=12+dy;giro=[0,0,1,2,1,0][f]
    for x in range(11,29):
        if abs(x-19.5)<8+dy*.8:q.p(x,31,(20,14,44,120))
    for y,l in enumerate(BOTA):
        for x,k in enumerate(l):
            if k!='.':q.p(ox+x+(1 if giro and y<9-giro*2 else 0),oy+y,PB[k])
    for i,(yy,c) in enumerate(((13,'#ffffff'),(18,'#d8ccf0'),(23,'#ffffff'))):    # vento
        a=(n*2+i*5)%12;L=[2,4,6,7,6,4,2,0,0,0,0,0][a]
        for j in range(L):q.p(8-a+j+(i==1)*2,yy+dy//2,c if j else '#a898cc')
    k=f
    for a,b,r in((0,0,2),(-3,-1,1),(2,1,1)):                                        # poeira
        r=r+(1 if k in(1,2) else 0)-(1 if k>3 else 0);X=9-k+a;Y=29-k*.8+b
        for yy in range(-2,3):
            for xx in range(-2,3):
                if math.hypot(xx,yy)<=r-.3 and k<5:q.p(X+xx,Y+yy,'#f0dcc0' if yy<0 else '#c0a08c')
im.save('assets/ui/encontro-botoes.png',optimize=True)
if __name__=='__main__':
    p=Image.new('RGBA',(T*N*3,T*9+20))
    for l,c in enumerate(('#d83c40','#3c68b8','#544870')):p.paste(h(c),(0,l*T*3,T*N*3,(l+1)*T*3))
    p.alpha_composite(im.resize((T*N*3,T*9),0));p.save('/tmp/env/ic.png')
