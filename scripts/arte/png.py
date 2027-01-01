import sys,numpy as np
from PIL import Image
f,w,h,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
a=np.fromfile(f,dtype='u1').reshape(h,w,-1);im=Image.fromarray(a[...,:3] if a.shape[2]==3 else a);im.save(o)
if len(sys.argv)>5:
    b=im.convert('RGB');s=float(sys.argv[5]);b.resize((int(w*s),int(h*s)),Image.BOX).save(o.replace('.png','-p.png'))
