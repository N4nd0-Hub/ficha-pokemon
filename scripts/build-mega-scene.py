"""Santuário da Mega Evolução (assets/mega): cenário em camadas, desenhado pixel a pixel.
sky.png e scene.png 320x110 · aurora.png 160x46 (repete) · dais.png 76x20 · rock-a/b.png"""
from PIL import Image
import math,random,os
O=os.path.join(os.path.dirname(__file__),"..","assets","mega");os.makedirs(O,exist_ok=True)
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def ramp(v,cs,x,y):
    v=max(0,min(.9999,v))*(len(cs)-1);i=int(v);return H(cs[i+1] if (v-i)*16>B[y%4][x%4]+.5 else cs[i])
R=random.Random(7)
W,HT=320,110;im=Image.new("RGB",(W,HT));px=im.load();FL=88
SKY=["0f0a2a","1a1140","2a1a5c","43257a","683391","94459c","c4659c"]
for y in range(HT):
    for x in range(W):px[x,y]=ramp(y/84,SKY,x,y)
def put(x,y,c):
    x,y=int(x),int(y)
    if 0<=x<W and 0<=y<HT:px[x,y]=H(c) if isinstance(c,str) else c
for _ in range(120):
    x,y=R.randrange(W),R.randrange(58);put(x,y,R.choice(["8f7fd0","c9bcf5","ffffff","6b5bb0"]))
for x,y in((34,14),(96,8),(228,11),(291,24),(262,6)):
    for d in(-2,-1,0,1,2):put(x+d,y,"ffffff" if abs(d)<2 else "a99be0");put(x,y+d,"ffffff" if abs(d)<2 else "a99be0")
sky=im.copy();sky.save(os.path.join(O,"sky.png"),optimize=True)
# serras de cristal, duas distâncias
def ridge(base,amp,seed,c0,c1,c2):
    r=random.Random(seed);x=-10
    while x<W+10:
        w=r.randrange(14,30);h=r.randrange(amp//2,amp);p=x+w*r.uniform(.35,.65)
        for xx in range(int(x-3),int(x+w+4)):
            t=(xx-(x-3))/(p-x+3) if xx<p else (x+w+3-xx)/(x+w+3-p)
            top=base-h*max(0,t)
            for y in range(int(top),FL+2):
                if 0<=xx<W and 0<=y<HT:px[xx,y]=H(c1 if xx<p-(y-top)*.12 else c0) if y-top>1 else H(c2)
        x+=w*.72
ridge(80,44,3,"4a2a7c","5a3490","7d4cae");ridge(88,34,11,"30205f","3b2870","59409a")
# névoa na linha do chão
for y in range(70,FL):
    for x in range(W):
        if (y-70)/18*9>B[y%4][x%4]+3:px[x,y]=tuple((a*2+b)//3 for a,b in zip(px[x,y],H("b06ac0")))
# chão: lajes em perspectiva
for y in range(FL,HT):
    d=(y-FL)/(HT-FL)
    for x in range(W):
        c=ramp(d*.8+.1,["7b66a8","5d4a8c","45366f","332757"],x,y)
        u=(x-160)/(.55+d*1.1)
        if y==FL:c=H("c3a9e6")
        elif y in(FL+3,FL+8,FL+15):c=H("2b2049")
        elif int(u//26)!=int(((x-1-160)/(.55+d*1.1))//26):c=H("3a2c62")
        px[x,y]=c
S=("251a40","4a3a6c","6c5a94","9080b8","b9add8","e2daf4")
def block(x0,y0,w,h,lit=True):
    for y in range(y0,y0+h):
        for x in range(x0,x0+w):
            e=x in(x0,x0+w-1) or y in(y0,y0+h-1)
            c=S[0] if e else S[4] if x==x0+1 or y==y0+1 else S[1] if x==x0+w-2 or y==y0+h-2 else S[3] if x<x0+w*.45 else S[2]
            put(x,y,c)
def column(x,top,w=13,broken=True):
    block(x-3,FL-4,w+6,7);
    for y in range(top,FL-4):
        for i in range(w):
            jag=(math.sin(i*1.7+x)*2+abs(i-w*.6)*.5) if broken else 0
            if y<top+jag:continue
            c=S[0] if i in(0,w-1) or y<top+jag+1 else S[[4,3,1,3,2,1,2,2,1,1,1,1,1][min(i,12)]]
            if (y-top)%14==13:c=S[0]
            put(x+i,y,c)
    if not broken:block(x-3,top-6,w+6,7);block(x-1,top-10,w+2,5)
column(14,30,13,False);column(50,52);column(262,44);column(295,26,13,False)
for x in range(0,34):
    for y in range(12,20):put(x,y,S[0] if y in(12,19) or x==33 else S[4] if y==13 else S[2] if x%11 else S[1])
for x in range(288,W):
    for y in range(8,16):put(x,y,S[0] if y in(8,15) or x==288 else S[4] if y==9 else S[2] if x%11 else S[1])
# portal: anel de blocos com runas
cx,cy=160,49
for y in range(HT):
    for x in range(W):
        d=math.hypot(x-cx+.5,y-cy+.5)
        if d<31:
            a=math.atan2(y-cy,x-cx);g=.5+.5*math.sin(a*3+d*.32);v=ramp((d/31)*.75+.2*g,["f3d6ff","c58cff","8a4fe0","5a2fb0","3a1f80","2a1662"],x,y);px[x,y]=v
for y in range(HT):
    for x in range(W):
        dx,dy=x-cx+.5,y-cy+.5;d=math.hypot(dx,dy)
        if 30.5<=d<41:
            a=(math.atan2(dy,dx)+math.pi)/(2*math.pi)*16;f=a-int(a);gap=f*2*math.pi*d/16<1
            c=S[0] if d<31.6 or d>39.8 or gap else S[5] if dy<0 and d>38.6 else S[4] if (dx+dy)<-14 and d>37 else S[1] if (dx+dy)>26 or d<32.8 else S[3] if dx+dy<0 else S[2]
            put(x,y,c)
RUN=[["1.1","111","1.1"],["111","1..","11."],[".1.","1.1",".1."],["1..","111","..1"],["11.",".1.",".11"],["1.1",".1.","1.1"]]
COL=["ff7fd0","ffc466","fff08a","7af0cc","78c8ff","b68cff"]
for i in range(16):
    a=(i+.5)/16*2*math.pi-math.pi;x,y=cx+math.cos(a)*35.6,cy+math.sin(a)*35.6
    for j,r in enumerate(RUN[i%6]):
        for k,ch in enumerate(r):
            if ch=="1":put(round(x)-1+k,round(y)-1+j,COL[i%6])
# degraus do portal
block(116,FL-3,88,6);block(108,FL+2,104,6)
for x in range(118,202,7):put(x,FL,COL[(x//7)%6]);put(x+1,FL,COL[(x//7)%6])
# cristais
def crystal(x,y,h,w,pal,lean=0):
    for i in range(h):
        t=i/h;ww=w*(1-max(0,(t-.68)/.32)) if t>.68 else w*(.72+.28*t/.68);ox=lean*t*h
        for j in range(int(-ww/2)-1,int(ww/2)+2):
            e=abs(j)>=ww/2;c=pal[0] if e else pal[3] if j<-ww*.12 else pal[2] if j<ww*.18 else pal[1]
            put(x+ox+j,y-i,c)
    put(x+lean*h,y-h,pal[4])
V=("341160","7434c4","a868f0","d9b0ff","ffffff");K=("6a1450","c83c94","f47cc0","ffc4e4","ffffff");A=("123f6a","2f86c8","62c0f0","c0ecff","ffffff")
for a in((6,FL+7,30,9,V,-.12),(18,FL+9,20,8,K,.18),(0,FL+9,17,8,A,0),(43,FL+3,13,6,V,.1),(82,FL+4,15,6,A,-.1),(90,FL+5,10,5,K,.2),
          (313,FL+7,32,10,K,.1),(300,FL+9,21,8,V,-.18),(320,FL+9,16,7,A,0),(254,FL+3,13,6,A,-.15),(233,FL+4,15,6,V,.12),(226,FL+5,9,5,K,-.2)):crystal(*a)
sp=sky.load();fr=im.convert("RGBA");f=fr.load()
for y in range(HT):
    for x in range(W):
        if px[x,y]==sp[x,y]:f[x,y]=(0,0,0,0)
fr.save(os.path.join(O,"scene.png"),optimize=True)

# aurora que repete na horizontal
w,h=160,46;au=Image.new("RGBA",(w,h),(0,0,0,0));ap=au.load()
for n,(c,y0,amp,ph,th) in enumerate((("5ad8c8",16,5,0,17),("7a9cff",22,6,2.1,15),("e070d8",11,4,4.2,13))):
    for x in range(w):
        a=x/w*2*math.pi;y1=y0+math.sin(a+ph)*amp+math.sin(a*3+ph)*2;l=th*(.7+.3*math.sin(a*5+ph*2))
        for i in range(int(l)):
            v=(1-i/l);y=int(y1-i+8)
            if 0<=y<h and v*13>B[y%4][x%4]+1:
                q=ap[x,y];ap[x,y]=H(c)+(int(70+120*v),) if q[3]<70+120*v else q
au.save(os.path.join(O,"aurora.png"),optimize=True)
# tablado de pedra onde o Pokémon pisa
w,h=76,20;d=Image.new("RGBA",(w,h),(0,0,0,0));q=d.load()
for y in range(h):
    for x in range(w):
        dx=(x-37.5)/37.5
        top=((y-7)/7)**2+dx*dx;side=((y-12)/7)**2+dx*dx
        if top<=1:c=S[0] if top>.93 else S[5] if top>.8 and y<7 else COL[int((math.atan2((y-7)/7,dx)+math.pi)*3)%6] if .56<top<.66 and (x//3)%2 else S[4] if top<.3 else S[3]
        elif side<=1 and y>=7:c=S[0] if side>.9 or (x+3)%13==0 else S[2] if x<40 else S[1]
        else:continue
        q[x,y]=H(c)+(255,)
d.save(os.path.join(O,"dais.png"),optimize=True)
# pedras que flutuam, com um cristal em cima
for name,w,pal,sd in(("rock-a",26,V,2),("rock-b",20,A,5)):
    h=30;m=Image.new("RGBA",(w,h),(0,0,0,0));keep=(px,W,HT);r=random.Random(sd)
    tmp=Image.new("RGB",(w,h),(1,2,3));px=tmp.load();W,HT=w,h
    for i in range(12):
        ww=(w-3)*(1-i/12)**.7+r.randrange(-1,2)
        for j in range(int(-ww/2),int(ww/2)+1):
            e=abs(j)>=ww/2-1 or i==11;put(w/2+j,17+i,S[0] if e else S[5] if i==1 else S[3] if j<-1 else S[2] if j<ww*.25 else S[1])
    for x in range(2,w-2):put(x,17,S[0])
    crystal(w*.42,17,13,6,pal,-.08);crystal(w*.66,17,8,5,K,.12)
    for y in range(h):
        for x in range(w):
            if px[x,y]!=(1,2,3):m.putpixel((x,y),px[x,y]+(255,))
    m.save(os.path.join(O,name+".png"),optimize=True);px,W,HT=keep
