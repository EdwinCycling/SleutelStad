import numpy as np
from PIL import Image
rng=np.random.default_rng(89)
n=768
y,x=np.mgrid[:n,:n];y=n-1-y
def noise(a,b):
 return np.asarray(Image.fromarray(rng.normal(size=(a,b)).astype('f')).resize((n,n),Image.Resampling.BICUBIC))
u=x/n*8;v=y/n*24
u+=.5*(v.astype(int)%2)
i=(u.astype(int)%8)+8*v.astype(int)
d=np.minimum(np.minimum(u%1,1-u%1)*200,np.minimum(v%1,1-v%1)*66.667)
d+=noise(270,160)*.9+noise(n,n)*.48
h=np.clip((d-3.15)/2.9,0,1)
shades=np.array([[146,72,46],[159,79,53],[164,79,48],[136,62,42],[139,69,48],[152,75,48],[121,61,49],[169,90,66],[146,65,39],[116,57,42]])
tone=shades[rng.integers(0,len(shades),192)[i]]
stain=5*noise(5,4)+7*noise(56,38)+9*noise(144,85)+10*noise(n,n)
rgb=tone*h[:,:,None]+np.array([177,155,126])*(1-h[:,:,None])+stain[:,:,None]
Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save('Waal.jpg',quality=92)
a,b=np.gradient(h*.81+stain*.006)
nn=np.dstack([-b,a,np.ones_like(a)])
Image.fromarray(((nn/np.linalg.norm(nn,axis=2)[:,:,None]+1)*127.5).astype('uint8')).save('Voeg.jpg',quality=86,subsampling=0)

Image.open('Waal.jpg').resize((384,384),Image.Resampling.LANCZOS).save('Klein.jpg',quality=83)
