"""Muzzle Fossil (fóssil do Pistolodactyl), 30x30: laje de rocha vulcânica com o crânio de focinho em cano. Desenho próprio."""
import os
from PIL import Image
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
C={'o':'303030','0':'ecd8c0','1':'ccb0a4','2':'a88c90','3':'846c7c','4':'604c64','5':'44344c','R':'f07028','Y':'ffd058','r':'a84028'}
A=[
"..........................",
".........222233...........",
"........2222223333........",
"......223332222000333.....",
"....2223332222211100334...",
"...22334001111111114344...",
"...23400111101111554334...",
"..24001110011111455514334.",
"..005100111112215551433444",
"..15RY41111222211124433444",
"..15RY42222555211443333444",
"..115r41515155444433333444",
"...4155151515333223334444.",
"..222334343433222223344455",
"..222222222222333344445554",
"..34432222233334444455555.",
"...344433334444445555555..",
"...3345444Rr44554455555...",
"....334554RY5R5445555.....",
".....4455r555r5555........",
".........55555............",
"..........................",
]
vazio=lambda x,y:not(0<=y<len(A) and 0<=x<26) or A[y][x]=='.'
borda=lambda x,y:vazio(x,y) and any(not vazio(x+a,y+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)))
A=[['o' if borda(x,y) else '.' if vazio(x,y) else A[y][x] for x in range(-1,27)] for y in range(len(A))]
im=Image.new('RGBA',(30,30),(0,0,0,0));p=im.load()
for y,l in enumerate(A):
    for x,c in enumerate(l):
        if c!='.':p[x+1,y+4]=H(C[c])
im.save(os.path.join(os.path.dirname(__file__),'..','assets','items','muzzle-fossil.png'),optimize=True)
