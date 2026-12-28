"""Sprites de batalha dos treinadores a partir da arte enviada (quadrada, fundo transparente).
uso: build-treinador-batalha.py <nome> <frente.png> <grade> <corte> <costas.png> <grade> <corte> [desce]
grade = quantos pixels a arte tem de lado (Juniper 128; Adson 256 na frente e 200 nas costas; Faye 256 e 368; Kiichi 256 e 128; Lyra 256; Adrien 256 e 384).
corte = linha, nessa grade, acima da qual o corpo desce para respirar; desce = quantas linhas (2, ou 2,1 para frente e costas diferentes).
Sai assets/treinadores/<nome>-frente.png e <nome>-costas.png, 2 quadros cada."""
import sys
from PIL import Image
import numpy as np
def nativo(p,n):
    a=np.array(Image.open(p).convert("RGBA")).astype(float);c=a.shape[0]/n;o=np.zeros((n,n,4),np.uint8);m=c*.28
    lim=[(int(round(i*c+m)),max(int(round(i*c+m))+1,int(round((i+1)*c-m)))) for i in range(n)]
    for y,(y0,y1) in enumerate(lim):
        for x,(x0,x1) in enumerate(lim):
            q=a[y0:y1,x0:x1].reshape(-1,4)
            if np.median(q[:,3])>=128:o[y,x,:3]=np.median(q[q[:,3]>=128][:,:3],axis=0);o[y,x,3]=255
    # pontinhos soltos que sobraram do recorte
    v=o[...,3]>0
    for y in range(n):
        for x in range(n):
            if v[y,x] and v[max(0,y-1):y+2,max(0,x-1):x+2].sum()<=2:o[y,x]=0
    return o
def desce(o,corte,k):
    r=o.copy();r[:corte]=0;r[k:corte]=o[:corte-k];return r
nome=sys.argv[1];K=[int(x) for x in (sys.argv[8] if len(sys.argv)>8 else "1").split(",")]
# costas "-" = so a de frente (lideres)
for lado,(p,n,corte),k in (("frente",sys.argv[2:5],K[0]),("costas",sys.argv[5:8],K[-1])):
    if p=="-":continue
    o=nativo(p,int(n));Image.fromarray(np.concatenate([o,desce(o,int(corte),k)],axis=1)).save(f"assets/treinadores/{nome}-{lado}.png",optimize=True)
