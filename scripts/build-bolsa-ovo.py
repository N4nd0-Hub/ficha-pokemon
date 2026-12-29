"""Bolsa de Ovo (assets/items/bolsa-de-ovo.png, 32x32): bolsa de couro forrada de lã, com o ovo aparecendo. Desenho próprio."""
from PIL import Image
import os
M=["................................",
"...........oooooooooo...........",
".........oo33333333333oo........",
"........o3oo.........oo3o.......",
".......o3o....ooooo....o3o......",
".......o3o..ooEEEEEoo..o3o......",
"......o3o..oEEEEEEEgeo..o3o.....",
"......o3o.oEEpEEEEEgee.o.3o.....",
"......o3ooEEpppEEEggeeo.o3o.....",
"......o3ooEEEpEEEEggpeo.o3o.....",
"....oo33oooEEEEEppgeeoooo33oo...",
"...oLLLLLLLooEEEppggeoLLLLLLLo..",
"..oLWWLLWWLLLoooooooLLLWWLLWLLo.",
"..oLLWWLLLWWLLLLLLLLWWLLLWWLLlo.",
"..oLLLLWWLLLWWLLLWWLLLWWLLLlllo.",
"...olllLLLllLLLllLLLllLLlllllo..",
"...o1olllollllllollllllollloo...",
"...o11ooooolllooooolllooooo4o...",
"...o112222221ooo2222ooo22234o...",
"...o1122222222222222222222334o..",
"..o11222222221111122222222334o..",
"..o1122222221bbbbb122222223344o.",
"..o1122222221bYYyb122222223344o.",
"..o1122222221bYyyb122222223344o.",
"..o1122222222bbbbb222222223344o.",
"..o1s2s2s2s2s2s2s2s2s2s2s2s344o.",
"..o11222222222222222222223334o..",
"...o1122222222222222222233344o..",
"...oo33333333333333333333444oo..",
".....ooo4444444444444444oooo....",
"........oooooooooooooooo........",
"................................"]
C=dict(o="2c1b18",E="fff4e0",g="ecd4b4",e="cfa888",p="7cd0a8",L="fff8ec",W="ffffff",l="d8c4b0",b="7a5420",Y="ffe48a",y="e0a52a",s="f0c890")
C.update({"1":"d08a50","2":"b06a38","3":"8c4c28","4":"643420"})
im=Image.new("RGBA",(32,32))
for y,l in enumerate(M):
    for x,c in enumerate(l[:32]):
        if c in C:h=C[c];im.putpixel((x,y),tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,))
im.save(os.path.join(os.path.dirname(__file__),"..","assets","items","bolsa-de-ovo.png"),optimize=True)
