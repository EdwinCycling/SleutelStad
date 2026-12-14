def coatmap():
 import numpy as np
 # Side projection for torso and limbs, frontal for blaze. Both LODs share the same raster.
 size=512 if lite else 1024
 y,u=np.mgrid[0:size,0:size]/size
 z=y*1.85;f=u*4-1.1;x=(u-.825)*1.46
 rip=.039*np.sin(13*f+8*z)+.028*np.cos(23*z-7*f)+.014*np.sin(51*f+37*z)+.006*np.cos(97*z-53*f)
 def rgb(c):return np.array(color(c)[:3])
 def blend(a,b,v):return rgb(a)+(rgb(b)-rgb(a))*np.clip(v,0,1)[:,:,None]
 if fries:
  field=np.minimum.reduce([((f-a)/r)**2+((z-b)/h)**2 for a,b,r,h in [(-.78,1.15,.31,.63),(-.19,1.33,.23,.39),(.495,1.25,.255,.51),(.96,1.36,.3,.42),(.06,.80,.117,.121),(-.465,.847,.091,.11)]])
  field=np.maximum(field+rip*4,1+(.583+rip-z)*7)
  A=blend(black,ivory,(field-.97)*17)
  A[u>.65]=blend(black,ivory,(.038+.02*np.cos(22*z)-np.abs(x+.013*np.sin(22*z))+.048*np.exp(-((z-1.382)/.087)**2))*220)[u>.65]
 elif lake:
  A=blend(black,ivory,(.255-np.abs(f-.011+.005*np.sin(9*z)+rip*.05))*240)
 else:
  A=blend('c28a54','77422a',((z-1.018)*1.4+.81*np.exp(-((f-1.08)/.345)**2)))
  v=np.clip((.722-z)*3.2,0,1)[:,:,None]
  A=A*(1-v)+rgb('e6c48c')*v
  mask=u>.65
  A[mask]=blend('a96539','f4d9ab',(.16-np.sqrt(x*x+(z-1.061)**2))*23)[mask]
  A[mask]*=(1-.73*np.exp(-((np.abs(x)-.144)/.067)**2-((z-1.387)/.073)**2))[mask,None]
 A*=((.97+.033*np.sin(12*z+f*5)+.025*np.cos(17*f-z*9)+np.random.default_rng(81).normal(0,.05,z.shape)))[:,:,None]
 image=b.data.images.new(name+'-vacht',size,size)
 image.pixels.foreach_set(np.dstack([np.clip(A,0,1)**(1/2.2),np.ones_like(y)]).astype('f').ravel())
 image.pack()
 m=b.data.materials.new('Vacht.'+name);m.use_nodes=True;tree=m.node_tree
 p=tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.76
 tex=tree.nodes.new('ShaderNodeTexImage');tex.image=image;tree.links.new(tex.outputs[0],p.inputs[0])
 return m
