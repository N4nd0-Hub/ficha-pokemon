# Gera assets/gimmicks/tera-crests.png (18 cristas Tera, 6x3 de 42 px). Precisa de Pillow.
import math
from PIL import Image, ImageDraw
S=42
ORDER=["normal","fire","water","electric","grass","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"]
RAMP={ # contorno, escuro, médio, claro, brilho
"normal":["#4a4a5c","#8a8ca6","#b9bcd2","#e2e4f2","#ffffff"],"fire":["#5e1208","#c4301a","#f2662a","#ffa53d","#ffe9a0"],
"water":["#0d2c6b","#2160c4","#3d92ee","#86c9ff","#e6f8ff"],"electric":["#6b4a00","#d09a08","#f7c81e","#ffe768","#fffbd6"],
"grass":["#123f1c","#2b8a38","#51bb4c","#97e06c","#ecffc4"],"ice":["#1f5674","#4aa3c8","#86d6ee","#c4f2fc","#ffffff"],
"fighting":["#4d0f12","#a82a26","#d9493a","#f58a62","#ffe0c4"],"poison":["#34114a","#7a2f9a","#a954c8","#d794ee","#fbe4ff"],
"ground":["#4a2a0c","#9c6426","#cc9040","#ecc276","#fff2cc"],"flying":["#2d3072","#6470c8","#93a4ee","#c6d4ff","#ffffff"],
"psychic":["#641236","#cc3570","#f5689a","#ffa8c6","#ffeaf4"],"bug":["#33420a","#76901a","#a5c02c","#d3e464","#fbffd0"],
"rock":["#3b2c14","#806634","#ab8f50","#d6bd80","#f8edc8"],"ghost":["#1f1444","#533a92","#7a5cc4","#ab90ee","#eee4ff"],
"dragon":["#1a1160","#4030c0","#6a56ee","#9c94ff","#e8eaff"],"dark":["#14101c","#3a3048","#5d4e6e","#8c7c9e","#dcd0ea"],
"steel":["#2a3442","#6a7a8e","#98a8ba","#c8d4e0","#ffffff"],"fairy":["#6a1a4c","#d85a9c","#f58cc0","#ffbcdc","#fff0f8"]}
def hx(c):return tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
class A:
  def __init__(s,t):s.im=Image.new("RGBA",(S,S));s.d=ImageDraw.Draw(s.im);s.r=[hx(c) for c in RAMP[t]]
  def tone(s,nx,ny):
    v=(-nx*.55-ny*.83) # luz de cima e da esquerda
    return s.r[4] if v>.86 else s.r[3] if v>.25 else s.r[2] if v>-.35 else s.r[1]
  def gem(s,pts,c=None,table=0,flat=None):
    """pedra lapidada: facetas do centro para as bordas; table = mesa clara no meio"""
    pts=[(x+1,y+1) for x,y in pts];c=c and (c[0]+1,c[1]+1)
    n=len(pts);cx=sum(p[0] for p in pts)/n if c is None else c[0];cy=sum(p[1] for p in pts)/n if c is None else c[1]
    lay=Image.new("RGBA",(S,S));d=ImageDraw.Draw(lay)
    for i in range(n):
      a,b=pts[i],pts[(i+1)%n];mx,my=(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cy
      ex,ey=b[0]-a[0],b[1]-a[1];nx,ny=ey,-ex
      if nx*mx+ny*my<0:nx,ny=-nx,-ny
      L=math.hypot(nx,ny) or 1
      d.polygon([a,b,(cx,cy)],fill=flat or s.tone(nx/L,ny/L))
    if table:
      q=[(cx+(x-cx)*table,cy+(y-cy)*table) for x,y in pts];d.polygon(q,fill=s.r[3]);
      d.line([q[0],q[-1]],fill=s.r[4])
    # contorno próprio
    px=lay.load();o=Image.new("RGBA",(S,S));q=o.load()
    for y in range(S):
      for x in range(S):
        if px[x,y][3]:continue
        if any(0<=x+i<S and 0<=y+j<S and px[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1))):q[x,y]=s.r[0]
    s.im.alpha_composite(o);s.im.alpha_composite(lay)
  def sym(s,pts,c=None,**k):
    s.gem(pts,c,**k);s.gem([(39-x,y) for x,y in pts],(39-c[0],c[1]) if c else None,**k)
  def dot(s,x,y,k=4):s.im.putpixel((x,y),s.r[k])
  def star(s,x,y):
    for i,j in((0,0),(1,0),(-1,0),(0,1),(0,-1)):s.im.putpixel((x+1+i,y+1+j),(255,255,255,255))
  def base(s,w=11):
    # aro de cristal que assenta na cabeça
    s.sym([(20-w,31),(20-w+4,29),(20-w+7,33),(20-w+5,38),(20-w+2,37)])
    s.gem([(16,30),(23,30),(26,34),(20,39),(19,39),(13,34)],table=.5)
def star(cx,cy,R,r,n=5,rot=-90):
  return [(cx+math.cos(math.radians(rot+i*180/n))*(R if i%2==0 else r),cy+math.sin(math.radians(rot+i*180/n))*(R if i%2==0 else r)) for i in range(2*n)]
def draw(t):
  a=A(t)
  if t=="normal":
    a.sym([(3,17),(9,12),(14,22),(13,30),(7,27)]);a.base();a.gem(star(19.5,15,14.5,7.2),table=.42);a.star(14,11)
  elif t=="fire":
    a.sym([(2,14),(7,18),(9,8),(15,20),(15,30),(8,30),(3,24)],(9,24));a.base()
    a.gem([(19,1),(24,9),(27,7),(30,18),(26,28),(20,31),(13,28),(10,18),(14,11),(16,13)],(20,22));a.gem([(20,12),(24,20),(23,27),(19,29),(16,26),(16,20)],(20,24),flat=None,table=.6);a.star(15,18)
  elif t=="water":
    a.sym([(2,24),(6,17),(12,16),(16,21),(15,30),(8,30)],(9,24));a.sym([(5,14),(8,9),(11,14),(8,17)]);a.base()
    a.gem([(19,1),(20,1),(28,14),(29,21),(25,28),(19.5,30),(14,28),(10,21),(11,14)],(19.5,19),table=.45);a.star(15,18)
  elif t=="electric":
    a.sym([(3,8),(11,12),(9,17),(15,20),(14,30),(10,24),(4,21),(7,16)],(9,18));a.base()
    a.gem([(23,0),(26,0),(22,11),(29,11),(17,31),(18,19),(11,19)],(20,15));a.star(20,8)
  elif t=="grass":
    a.sym([(1,13),(9,13),(15,20),(16,29),(9,28),(3,22)],(10,21));a.base()
    a.sym([(12,8),(17,12),(18,24),(13,20),(10,14)],(14,15));a.gem([(19,1),(20,1),(25,9),(25,19),(20,29),(19,29),(14,19),(14,9)],(19.5,14));a.star(17,8)
  elif t=="ice":
    a.sym([(2,18),(7,12),(12,18),(15,30),(8,28)],(8,20));a.base()
    for k in range(6):
      g=math.radians(k*60-90);p=lambda r,o:(19.5+math.cos(g)*r-math.sin(g)*o,15+math.sin(g)*r+math.cos(g)*o)
      a.gem([p(3,0),p(8,-3.2),p(14.5,0),p(8,3.2)])
    a.gem([(19.5+math.cos(math.radians(k*60))*5,15+math.sin(math.radians(k*60))*5) for k in range(6)],table=.55);a.star(16,6)
  elif t=="fighting":
    a.base()
    for y in (20,11,2):a.gem([(19.5,y),(33,y+9),(33,y+15),(19.5,y+7),(6,y+15),(6,y+9)],(19.5,y+4))
    a.star(14,8)
  elif t=="poison":
    a.sym([(3,20),(6,15),(11,15),(15,20),(14,27),(9,30),(4,27)],table=.45);a.base()
    a.sym([(8,4),(11,1),(15,3),(16,8),(12,11),(8,9)],table=.4);a.gem([(14,12),(25,12),(30,18),(28,26),(20,30),(19,30),(11,26),(9,18)],table=.5);a.star(15,17)
  elif t=="ground":
    a.gem([(3,24),(36,24),(38,31),(1,31)]);a.base();a.gem([(7,16),(32,16),(35,24),(4,24)],(19.5,19));a.gem([(11,8),(28,8),(31,16),(8,16)],(19.5,11));a.gem([(16,1),(23,1),(27,8),(12,8)],(19.5,4));a.star(15,11)
  elif t=="flying":
    a.sym([(1,3),(12,9),(17,17),(12,17)],(12,13));a.sym([(1,12),(12,15),(17,23),(11,22)],(12,18));a.sym([(4,20),(12,21),(17,29),(11,28)],(12,24));a.base()
    a.gem([(19,6),(20,6),(25,16),(20,31),(19,31),(14,16)],(19.5,16));a.star(17,12)
  elif t=="psychic":
    a.base();n=22;R=[(19.5+math.cos(i/n*2*math.pi)*16,15+math.sin(i/n*2*math.pi)*14) for i in range(n)];a.gem(R,(19.5,15))
    ImageDraw.Draw(a.im).ellipse((9,6,32,26),fill=(0,0,0,0),outline=a.r[0]);a.gem([(19.5+math.cos(i/8*2*math.pi)*7,15+math.sin(i/8*2*math.pi)*7) for i in range(8)],table=.5);a.star(16,12)
    for x,y in((19,0),(3,15),(36,15)):a.gem([(x,y),(x+2,y+2),(x,y+4),(x-2,y+2)])
  elif t=="bug":
    a.sym([(3,1),(7,2),(9,8),(16,16),(14,18),(6,11)],(8,8));a.sym([(1,17),(9,15),(15,22),(14,30),(6,28)],(8,22));a.base()
    a.gem([(15,11),(24,11),(29,19),(24,28),(15,28),(10,19)],table=.5);a.star(15,16)
  elif t=="rock":
    a.sym([(2,20),(6,13),(11,18),(15,31),(6,30)],(8,22));a.base();a.sym([(8,9),(12,5),(17,14),(17,30),(11,27)],(12,14));a.gem([(16,3),(22,0),(26,8),(25,24),(20,31),(14,24),(13,10)],(18,10));a.star(17,8)
  elif t=="ghost":
    a.sym([(3,2),(9,7),(10,14),(16,20),(15,30),(6,25),(2,15),(5,9)],(8,18));a.base()
    a.gem([(22,0),(20,7),(26,11),(29,19),(26,27),(19.5,30),(13,27),(10,19),(13,11)],(19.5,19),table=.4);a.star(15,17)
    for x in(17,22):
      for y in(18,19,20):a.im.putpixel((x+1,y+1),a.r[0])
  elif t=="dragon":
    a.sym([(1,2),(4,1),(8,11),(16,19),(16,29),(8,24),(2,14)],(8,16));a.base();a.sym([(9,2),(12,2),(17,12),(16,18),(11,11)],(13,9))
    a.gem([(19.5,6),(27,14),(24,24),(19.5,31),(15,24),(12,14)],table=.45);a.star(17,12)
  elif t=="dark":
    a.base();a.gem([(20,30),(9,28),(3,19),(4,8),(11,1),(9,10),(12,18),(19.5,22),(27,18),(30,10),(28,1),(35,8),(36,19),(30,28)],(19.5,27))
    a.gem([(19.5,4),(24,11),(19.5,18),(15,11)],table=.45);a.star(9,14)
  elif t=="steel":
    a.base()
    for k in range(8):
      g=math.radians(k*45-90);p=lambda r,o:(19.5+math.cos(g)*r-math.sin(g)*o,15+math.sin(g)*r+math.cos(g)*o)
      a.gem([p(7,-3.6),p(14.5,-2.4),p(14.5,2.4),p(7,3.6)])
    a.gem([(19.5+math.cos(math.radians(k*45+22))*10,15+math.sin(math.radians(k*45+22))*10) for k in range(8)]);a.gem([(19.5+math.cos(math.radians(k*60))*5,15+math.sin(math.radians(k*60))*5) for k in range(6)],table=.5);a.star(14,10)
  elif t=="fairy":
    a.sym([(2,5),(9,4),(17,14),(10,22),(2,20)],(10,13));a.sym([(8,30),(13,20),(18,20),(15,30)]);a.base()
    a.gem(star(19.5,15,10.5,4.8),table=.4);a.star(6,9);a.star(33,4)
  return a.im
sheet=Image.new("RGBA",(S*6,S*3))
for i,t in enumerate(ORDER):sheet.paste(draw(t),((i%6)*S,(i//6)*S))
sheet.save("assets/gimmicks/tera-crests.png")
