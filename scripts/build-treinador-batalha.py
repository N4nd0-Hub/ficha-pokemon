"""Sprites de batalha dos treinadores a partir da arte enviada (pixels de 16x16).
uso: build-treinador-batalha.py <frente.png> <costas.png> <nome>
Sai assets/treinadores/<nome>.png: 2 linhas (frente, costas) x 2 quadros (respira), 128x128 cada."""
import sys
from PIL import Image
import numpy as np
f,c,nome=sys.argv[1:4]
def nativo(p):
    a=np.array(Image.open(p).convert("RGBA")).astype(float);n=a.shape[0]//16;o=np.zeros((n,n,4),np.uint8)
    for y in range(n):
        for x in range(n):
            q=a[y*16+4:y*16+12,x*16+4:x*16+12].reshape(-1,4)
            if np.median(q[:,3])>=128:o[y,x,:3]=np.median(q[q[:,3]>=128][:,:3],axis=0);o[y,x,3]=255
    # pontinhos soltos que sobraram do recorte
    m=o[...,3]>0
    for y in range(n):
        for x in range(n):
            if m[y,x] and m[max(0,y-1):y+2,max(0,x-1):x+2].sum()<=2:o[y,x]=0
    return o
def desce(o,corte,k):
    """tudo acima do corte desce k pixels: as linhas logo acima dele somem atrás do cinto"""
    r=o.copy();r[:corte]=0
    for y in range(corte):
        if y+k<corte:r[y+k]=o[y]
    return r
CINTO=50
fr=[]
for p in (f,c):
    o=nativo(p);print(p,"altura",np.where(o[...,3].any(1))[0][[0,-1]],"cores",len(np.unique(o[o[...,3]>0],axis=0)))
    fr.append(np.concatenate([o,desce(o,CINTO,1)],axis=1))
Image.fromarray(np.concatenate(fr,axis=0)).save(f"assets/treinadores/{nome}.png",optimize=True)
