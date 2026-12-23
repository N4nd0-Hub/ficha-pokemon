"""Papéis de parede das caixas do PC (216x180, pixel art original).
Uso: python3 scripts/build-pc-walls.py  ->  assets/pc/*.png
O miolo fica calmo porque os 30 espaços vão por cima; o desenho mora nas bordas."""
import os, math, random
import numpy as np
from PIL import Image
W,H=216,180
OUT=os.path.join(os.path.dirname(__file__),"..","assets","pc");os.makedirs(OUT,exist_ok=True)
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.0
hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
class C:
    def __init__(s,cols,stops=None):
        s.a=np.zeros((H,W,3),np.uint8);n=len(cols)
        for y in range(H):
            t=y/(H-1)*(n-1) if stops is None else np.interp(y/(H-1),stops,range(n))
            i=min(n-2,int(t));f=t-i
            m=B[y%4,np.arange(W)%4]<f
            s.a[y]=np.where(m[:,None],hx(cols[i+1]),hx(cols[i]))
    def p(s,x,y,c):
        x=int(x);y=int(y)
        if 0<=x<W and 0<=y<H:s.a[y,x]=hx(c)
    def r(s,x,y,w,h,c):
        x0,y0=max(0,int(x)),max(0,int(y));x1,y1=min(W,int(x+w)),min(H,int(y+h))
        if x1>x0 and y1>y0:s.a[y0:y1,x0:x1]=hx(c)
    def e(s,cx,cy,rx,ry,c,dith=0):
        for y in range(int(cy-ry),int(cy+ry)+1):
            for x in range(int(cx-rx),int(cx+rx)+1):
                d=((x-cx)/max(.5,rx))**2+((y-cy)/max(.5,ry))**2
                if d<=1 and (not dith or B[y%4,x%4]>dith*d):s.p(x,y,c)
    def tri(s,cx,y,w,h,c,c2=None):
        for j in range(int(h)):
            k=w*(j+1)/h/2
            s.r(cx-k,y+j,k,1,c);s.r(cx,y+j,k,1,c2 or c)
    def poly(s,fn,c,x0=0,x1=W):
        for x in range(x0,x1):
            y=int(fn(x));s.r(x,y,1,H-y,c)
    def rows(s,x,y,rows,pal):
        for j,l in enumerate(rows):
            for i,ch in enumerate(l):
                if ch!=".":s.p(x+i,y+j,pal[ch])
    def save(s,n):Image.fromarray(s.a).save(os.path.join(OUT,n+".png"));print(n)
def sprout(c,x,y,d,l):
    c.rows(x-3,y-4,["..l....",".dl..l.",".dl.dl.","..dldl.","..ddd.."],{"d":d,"l":l})
def flower(c,x,y,a,b):c.rows(x-2,y-2,[".a.a.","aabaa",".bbb.","aabaa",".a.a."],{"a":a,"b":b})

def floresta():
    R=random.Random(3);c=C(["#9fd67c","#86c768","#6fb457","#5b9f4c"])
    for _ in range(26):  # clareiras de luz
        x,y=R.randrange(W),R.randrange(40,H-10);c.e(x,y,R.randrange(8,20),R.randrange(2,5),R.choice(["#94cf74","#7cbd60"]),.9)
    for layer,(yb,col,hi,sh) in enumerate([(20,"#3f7f46","#4f9551","#336b3d"),(30,"#2f6b3c","#418549","#245532")]):
        x=-8+layer*9
        while x<W+12:
            r=R.randrange(11,16);y=yb-R.randrange(0,8)
            c.r(x-2,y,4,16,"#5a3d2b");c.r(x-2,y,1,16,"#7a5639")
            c.e(x,y-4,r,r*.8,sh);c.e(x-1,y-6,r-2,r*.7,col);c.e(x-4,y-10,r*.5,r*.32,hi,.6)
            x+=R.randrange(15,22)
    for _ in range(46):
        x=R.randrange(W);y=R.choice([R.randrange(46,60),R.randrange(60,H)]);sprout(c,x,y,"#4a8a43","#a6dc80")
    for _ in range(16):
        flower(c,R.choice([R.randrange(4,24),R.randrange(W-24,W-4),R.randrange(W)]),R.randrange(60,H-4),R.choice(["#fff3f6","#ffd45e","#f2a0c0"]),"#e8893a")
    for x in range(0,W,1):
        h=5+int(3*math.sin(x*.9)+2*math.sin(x*.37));c.r(x,H-h,1,h,"#3f7f46");c.p(x,H-h,"#6cb457")
    c.save("floresta")
def praia():
    R=random.Random(5);c=C(["#f6e3b0","#f1d79a","#e9ca86","#dfbb74"])
    for y in range(0,46):
        for x in range(W):
            lim=30+5*math.sin(x*.055)+3*math.sin(x*.13+1)
            if y<lim-14:c.p(x,y,"#2f8fc9" if B[y%4,x%4]>.35 else "#3aa0d6")
            elif y<lim-5:c.p(x,y,"#5ac0e4" if B[y%4,x%4]>.4 else "#4bb1dc")
            elif y<lim-1:c.p(x,y,"#9be2ef")
            elif y<lim+1:c.p(x,y,"#ffffff")
            elif y<lim+6:c.p(x,y,"#d9b978" if B[y%4,x%4]>.3 else "#e6ca8c")
    for _ in range(18):
        x,y=R.randrange(W),R.randrange(3,16);w=R.randrange(5,12);c.r(x,y,w,1,"#9be2ef");c.r(x+2,y+1,w-3,1,"#3aa0d6")
    for _ in range(170):c.p(R.randrange(W),R.randrange(48,H),R.choice(["#cfa962","#fff2cf","#d5b06a"]))
    for _ in range(12):  # ondinhas na areia
        x,y=R.randrange(W),R.randrange(52,H-8)
        for i in range(R.randrange(12,24)):c.p(x+i,y+round(math.sin(i*.6)),"#d5b06a")
    star=["...s...","...sh..","sssshhs",".sshhs.","..shs..",".ss.ss.",".s...s."]
    for x,y in((10,150),(196,66),(182,166)):c.rows(x,y+1,star,{"s":"#b8553a","h":"#b8553a"});c.rows(x,y,star,{"s":"#e8764a","h":"#ffa877"})
    shell=["..aaa..",".abaca.","abacaba","bacabac",".bacab.","..bab.."]
    for x,y in((30,166),(202,112),(8,92)):c.rows(x,y,shell,{"a":"#fff4ec","b":"#eeb3b8","c":"#d98a98"})
    for sx,fl in((0,1),(W-1,-1)):  # folhas de palmeira nos cantos de baixo
        for k in range(5):
            a=-.2-k*.33
            for t in range(34-k*2):
                x=sx+fl*t*math.cos(a);y=H+2+t*math.sin(a)+t*t*.012
                for q in range(-2,3):
                    if (t+q)%3:c.p(x+fl*abs(q)*.6,y+q*1.6,"#3e9a56" if q<0 else "#2b7a48")
                c.p(x,y,"#7cc862")
    c.save("praia")
def caverna():
    R=random.Random(8);c=C(["#4a3f5c","#574a68","#5f5170","#4d425f"])
    for _ in range(70):
        x,y=R.randrange(W),R.randrange(28,H);w=R.randrange(5,14);c.r(x,y,w,1,"#453a57");c.r(x+1,y-1,w-3,1,"#6d5e80")
    for up in(1,0):
        x=-4
        while x<W+6:
            w=R.randrange(9,19);h=R.randrange(12,34) if up else R.randrange(6,17)
            if 50<x<166 and not up:h=min(h,8)
            for j in range(h):
                k=max(.5,w*(1-j/h)/2);y=j if up else H-1-j
                c.r(x-k,y,2*k,1,"#2f2740");c.r(x-k+1,y,max(0,k*.6),1,"#403555");c.p(x-k+1,y,"#5d4f78")
            x+=w*.75
    def crystal(cx,by,h,w,l,m,d):
        for j in range(h):
            k=w/2*min(1,(j+1)/(w*.7));y=by-h+j;c.r(cx-k,y,k,1,l);c.r(cx,y,k,1,m);c.p(cx+k-1,y,d);c.p(cx-k,y,"#ffffff" if j%5==1 else l)
    for cx,by,h,w in((9,H-2,34,9),(18,H-1,22,8),(2,H-1,20,7),(27,H-1,13,6)):crystal(cx,by,h,w,"#9ff0f4","#4cc3d9","#2c7fa6")
    for cx,by,h,w in((205,H-2,38,10),(195,H-1,24,8),(213,H-1,22,7),(186,H-1,14,6)):crystal(cx,by,h,w,"#f3b5ff","#b86be0","#7a3fa8")
    for x,y,col in((9,120,"#4cc3d9"),(205,116,"#b86be0")):
        for _ in range(26):c.p(x+R.randrange(-14,15),y+R.randrange(-16,34),col)
    c.save("caverna")
def vulcao():
    R=random.Random(11);c=C(["#3a2430","#472a33","#55302f","#6a3528"])
    for _ in range(90):
        x,y=R.randrange(W),R.randrange(H);w=R.randrange(4,12);c.r(x,y,w,2,"#33202b");c.r(x,y,w-2,1,"#6b3d3a")
    def crack(x,y,a,n,w):
        for i in range(n):
            a+=R.uniform(-.45,.45);x+=math.cos(a)*1.4;y+=math.sin(a)*1.4
            c.e(x,y,w+1.6,w+1.2,"#8f2f22");
            pts.append((x,y,w))
            if R.random()<.05 and w>.8:crack(x,y,a+R.choice((-1,1)),n//3,w*.6)
    pts=[]
    for x,y,a,n in((0,60,.2,34),(W,96,3.0,36),(30,0,1.2,26),(170,0,1.7,24),(0,130,-.1,24)):crack(x,y,a,n,1.6)
    for x,y,w in pts:c.e(x,y,w,w*.8,"#f0641e")
    for x,y,w in pts:
        if w>1:c.p(x,y,"#ffd75a");c.p(x+1,y,"#ffb03a")
    for x in range(W):
        t=H-15+2.5*math.sin(x*.09)+1.5*math.sin(x*.23)
        c.r(x,t-2,1,2,"#8f2f22");c.r(x,t,1,2,"#ffe06a");c.r(x,t+2,1,4,"#ff9b2e");c.r(x,t+6,1,H,"#e8501c")
    for x,w in((-3,38),(52,18),(128,22),(184,40)):
        for j in range(11):c.r(x+j*.7,H-11+j-3,w-j*1.4,1,"#2c1a24" if j else "#5b3339")
    for _ in range(44):c.p(R.randrange(W),R.randrange(20,H-18),R.choice(["#ffb03a","#f0641e","#ffd75a"]))
    c.save("vulcao")
def neve():
    R=random.Random(4);c=C(["#8fc3ea","#b2d9f3","#d3ebf8","#e6f4fb"],[0,.2,.34,1])
    c.poly(lambda x:20+9*math.sin(x*.03+1)+4*math.sin(x*.11),"#a9c9e6");c.poly(lambda x:28+6*math.sin(x*.045+3),"#c4def1")
    x=-4
    while x<W+8:
        h=R.randrange(18,30);b=42+R.randrange(-2,4)
        c.r(x-1,b,3,4,"#5a4a4a")
        for k in range(3):
            w=8+k*4;y=b-h+k*h*.27;c.tri(x,y,w,h*.42,"#3f7f86","#2f656f");c.tri(x-.5,y,w*.62,h*.2,"#ffffff","#dff0fa")
        x+=R.randrange(12,20)
    c.poly(lambda x:45+2*math.sin(x*.07),"#e9f5fc")
    for _ in range(26):
        x,y=R.randrange(W),R.randrange(54,H-4);c.e(x,y,R.randrange(8,22),2,"#d3e6f3",.8)
    fl=["..f..","f.f.f",".fff.","f.f.f","..f.."]
    for _ in range(22):c.rows(R.randrange(W-5),R.randrange(50,H-8),fl,{"f":"#ffffff" if R.random()<.5 else "#b9d8ee"})
    for bx,s in((14,1),(200,-1)):  # bonecos de gelo nos cantos
        c.e(bx,H-8,11,9,"#c5dcec");c.e(bx-1,H-9,10,8,"#ffffff");c.e(bx,H-23,8,7,"#c5dcec");c.e(bx-1,H-24,7,6,"#ffffff")
        for dx in(-3,2):c.r(bx+dx-1,H-26,2,2,"#2a3550")
        c.r(bx-1,H-23,4,1,"#f08a3a");c.r(bx-7,H-18,14,3,"#d8434f" if s>0 else "#3f78c9");c.r(bx+3*s,H-16,3,6,"#b02f3c" if s>0 else "#2f5ea3")
    c.save("neve")
def noite():
    R=random.Random(9);c=C(["#151738","#1f2350","#2f2f6b","#4a3f86","#6f5599"])
    for _ in range(120):
        x,y=R.randrange(W),R.randrange(H-40);c.p(x,y,R.choice(["#ffffff","#aeb6ff","#7f86d0","#7f86d0"]))
    for _ in range(9):
        x,y=R.randrange(6,W-6),R.randrange(6,H-50)
        for d in range(1,3):
            for dx,dy in((d,0),(-d,0),(0,d),(0,-d)):c.p(x+dx,y+dy,"#aeb6ff")
        c.p(x,y,"#ffffff")
    for i in range(420):  # via láctea
        t=R.random();x=t*W;y=100-70*t+R.gauss(0,9)
        if B[int(y)%4,int(x)%4]>.4:c.p(x,y,"#4b4a94")
    c.e(188,22,15,15,"#3a3a7c",.7);c.e(188,22,12,12,"#fff3c4");c.e(190,24,10,10,"#f6dd94");c.e(187,20,9,9,"#fff3c4")
    for x,y,r in((184,18,2),(192,26,2.4),(190,16,1.2)):c.e(x,y,r,r,"#e6c878")
    c.poly(lambda x:H-24+8*math.sin(x*.035)+3*math.sin(x*.1),"#2a2358");c.poly(lambda x:H-13+5*math.sin(x*.05+2),"#19163c")
    for x in range(2,W,9):
        h=R.randrange(6,13);y=H-12+5*math.sin(x*.05+2)
        for k in range(2):c.tri(x,y-h+k*3,5+k*3,h*.7,"#19163c")
    for _ in range(12):c.p(R.randrange(W),H-R.randrange(3,26),"#ffe27a")
    c.save("noite")
def cidade():
    R=random.Random(21);c=C(["#4b4a86","#8a5f97","#d27f8c","#f2ab7c","#f7cd8f"],[0,.3,.58,.8,1])
    for y,x,w in((20,30,34),(34,140,46),(14,96,24),(52,-6,30),(60,176,44)):
        c.r(x,y,w,2,"#c98fa8");c.r(x+5,y-2,w-14,2,"#dba4b0");c.r(x+3,y+2,w-10,1,"#a8749c")
    for lay,(col,hi,win,lo,hi2) in enumerate([("#6c4f82","#7f5f93","#f7cd8f",22,46),("#3a2f5c","#4d3f73","#ffd86b",12,34)]):
        x=-3
        while x<W:
            w=R.randrange(13,24);h=R.randrange(lo,hi2)
            if lay and 60<x<140:h=min(h,20)
            y=H-h;c.r(x,y,w,h,col);c.r(x,y,1,h,hi);c.r(x,y,w,1,hi)
            if R.random()<.45:c.r(x+w//2,y-6,1,6,col);c.p(x+w//2,y-7,"#ff6b6b")
            for wy in range(y+4,H-2,5):
                for wx in range(x+3,x+w-3,4):
                    if R.random()<.55:c.r(wx,wy,2,2,win)
            x+=w+R.choice((0,1))
    c.save("cidade")
def laboratorio():
    R=random.Random(2);c=C(["#1b3a4b","#1f4757","#235464","#1d4656"])
    for x in range(0,W,12):c.r(x,0,1,H,"#28596a")
    for y in range(0,H,12):c.r(0,y,W,1,"#28596a")
    def trace(x,y,path,col):
        for dx,dy,n in path:
            for _ in range(n):c.r(x,y,1,1,col);x+=dx;y+=dy
        c.r(x-1,y-1,3,3,col);c.p(x,y,"#e8fff6")
    for sx in(0,1):
        f=lambda x:x if not sx else W-1-x;d=1 if not sx else -1
        for i,y in enumerate(range(10,H,17)):
            n=R.randrange(5,16);trace(f(0),y,[(d,0,n),(d,R.choice((1,-1)),R.randrange(3,8)),(d,0,R.randrange(3,12))],R.choice(["#3fb89a","#4fd0c0","#2f8f86"]))
    for i in range(9):
        x=20+i*22;trace(x,H-1,[(0,-1,R.randrange(4,12)),(R.choice((1,-1)),-1,4),(0,-1,3)],"#3fb89a")
    c.r(0,0,W,5,"#122833");c.r(0,5,W,1,"#4fd0c0")
    for x in range(6,W,10):c.r(x,2,4,1,R.choice(["#ffd86b","#58e080","#4fd0c0","#ff7a6b"]))
    c.save("laboratorio")
for f in(floresta,praia,caverna,vulcao,neve,noite,cidade,laboratorio):f()
