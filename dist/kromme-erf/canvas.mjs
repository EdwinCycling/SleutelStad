// Static-scene software path. Project the actual triangles with a depth buffer.
import * as T from '../vendor/three.module.min.js'
export function software(scene){
 const N=1536,shade=new Float32Array(N*N),m=new T.Matrix4(),p=new T.Vector3(),col=new T.Color(),textures=[null],images=new Map()
 const scale=N/58,lightX=(x,y)=>N/2+(x-10-y*16/21)*scale,lightZ=(z,y)=>N/2+(z-y*10/21)*scale
 let count=0
 scene.traverse(o=>{if(o.isMesh)count+=(o.geometry.index||o.geometry.attributes.position).count*(o.isInstancedMesh?o.count:1)})
 const A=new Float32Array(count*5),C=new Uint32Array(count/3),M=new Uint8Array(count/3)
 let end=0
 scene.traverseVisible(o=>{
 if(!o.isMesh||o.name==="ground")return
 const g=o.geometry,P=g.attributes.position,U=g.attributes.uv,I=g.index,img=o.material.map?.image
 if(img&&!images.has(img)){
 let tex=img
 if(!img.data){const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;let ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);tex=ctx.getImageData(0,0,img.width,img.height)}
 images.set(img,textures.push(tex)-1)
 }
 for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
 if(o.isInstancedMesh){o.getMatrixAt(j,m);m.premultiply(o.matrixWorld);o.getColorAt(j,col)}
 else {m.copy(o.matrixWorld);col.copy(o.material.color)}
 const rgb=col.getHex(),t=images.get(img)||0,colors=o.material.vertexColors&&g.attributes.color,tint=new T.Color()
 for(let i=0;i<(I||P).count;i+=3){
 const l=end
 let red=0,green=0,blue=0
 for(let k=0;k<3;k++){
 const v=I?I.getX(i+k):i+k;(o.isSkinnedMesh?o.getVertexPosition(v,p):p.fromBufferAttribute(P,v)).applyMatrix4(m)
 if(colors){red+=colors.getX(v);green+=colors.getY(v);blue+=colors.getZ(v)}
 A[end++]=p.x;A[end++]=p.y;A[end++]=p.z;A[end++]=U?U.getX(v):0;A[end++]=U?U.getY(v):0
 }
 let a=A[l+5]-A[l],b=A[l+6]-A[l+1],c=A[l+7]-A[l+2],u=A[l+10]-A[l],v=A[l+11]-A[l+1],w=A[l+12]-A[l+2]
 let x=b*w-c*v,y=c*u-a*w,z=a*v-b*u
 const light=.73+.48*Math.max(0,(16*x+21*y+10*z)/(28.22*Math.sqrt(x*x+y*y+z*z)||1))
 C[l/15]=(colors?tint.setRGB(red/3,green/3,blue/3).multiply(col).getHex():rgb)|((light*160|0)<<24);M[l/15]=t
 }
 }
 })
 let buf,depth,W=N,H=N
 const X=new Float64Array(3),Y=new Float64Array(3),D=new Float64Array(3)
 function draw(l,pass){
 const ax=X[0],ay=Y[0],bx=X[1],by=Y[1],cx=X[2],cy=Y[2]
 const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)))
 if(x1<x0)return
 const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
 if(y1<y0)return
 const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
 if(Math.abs(det)<.004)return
 const dx=(cy-ay)/det,dy=(ax-cx)/det,ex=(ay-by)/det,ey=(bx-ax)/det,c=C[l/15],tex=textures[M[l/15]],lum=(c>>>24)/160
 for(let y=y0;y<=y1;y++){
 let b=dx*(x0-ax)+dy*(y-ay),f=ex*(x0-ax)+ey*(y-ay)
 for(let x=x0;x<=x1;x++,b+=dx,f+=ex){
 if(b<-.000001||f<-.000001||b+f>1.000001)continue
 let i=y*W+x,a=1-b-f
 let q=a*D[0]+b*D[1]+f*D[2]
 if(pass){if(q>shade[i])shade[i]=q;continue}
 if(q<=depth[i])continue
 depth[i]=q
 let r=(c>>16)&255,g=(c>>8)&255,h=c&255
 const u=a*D[0]/q,v=b*D[1]/q,w=1-u-v
 if(tex){
 let s=u*A[l+3]+v*A[l+8]+w*A[l+13],t=u*A[l+4]+v*A[l+9]+w*A[l+14]
 const j=4*((Math.floor((t-Math.floor(t))*tex.height))*tex.width+Math.floor((s-Math.floor(s))*tex.width))
 r=tex.data[j];g=tex.data[j+1];h=tex.data[j+2]
 }
 const px=u*A[l]+v*A[l+5]+w*A[l+10],py=u*A[l+1]+v*A[l+6]+w*A[l+11],pz=u*A[l+2]+v*A[l+7]+w*A[l+12]
 const sx=Math.round(lightX(px,py)),sy=Math.round(lightZ(pz,py)),j=sy*N+sx
 let k=lum
 if(sx>=0&&sx<N&&sy>=0&&sy<N)k*=1-.094*((shade[j]>py+.045)+(shade[j+1]>py+.05)+(shade[j+N]>py+.05)+(shade[j+N+1]>py+.055))
 const fog=Math.min(1,.00031/(q*q)),s=(1-fog)*k
 i*=4;buf[i]=s*r*1.04+fog*220;buf[i+1]=s*g+fog*231;buf[i+2]=s*h*.94+fog*223;buf[i+3]=255
 }}
 }
 for(let l=0;l<end;l+=15){
 for(let j=0;j<3;j++){let i=l+j*5;X[j]=lightX(A[i],A[i+1]);Y[j]=lightZ(A[i+2],A[i+1]);D[j]=A[i+1]}
 draw(l,true)
 }
 return function frame(camera,width,height){
 W=width;H=height;buf=new Uint8ClampedArray(W*H*4);depth=new Float32Array(W*H)
 const mat=camera.matrixWorldInverse.elements,L=H/(2*Math.tan(camera.fov*Math.PI/360))
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const world=camera.matrixWorld.elements,rx=(x-W/2)/L,ry=(H/2-y)/L,dy=world[1]*rx+world[5]*ry-world[9]
 if(dy<-.00001){
 let t=-world[13]/dy,px=world[12]+(world[0]*rx+world[4]*ry-world[8])*t,pz=world[14]+(world[2]*rx+world[6]*ry-world[10])*t
 const water=Math.abs(px-13)<2
 if(water)t+=-.144/dy
 const sx=Math.round(lightX(px,0)),sy=Math.round(lightZ(pz,0)),j=sy*N+sx
 const dim=sx>=0&&sx<N&&sy>=0&&sy<N?1-.092*((shade[j]>.03)+(shade[j+1]>.03)+(shade[j+N]>.03)+(shade[j+N+1]>.03)):1
 const f=Math.min(1,.00031*t*t),e=(1-f)*dim,i=(y*W+x)*4
 depth[y*W+x]=1/t
 buf[i]=(water?61:133)*e+220*f;buf[i+1]=(water?127:156)*e+231*f;buf[i+2]=(water?136:69)*e+223*f;buf[i+3]=255;continue
 }
 const i=(y*W+x)*4,k=Math.min(1,y/H*2.1);buf[i]=116+105*k;buf[i+1]=183+50*k;buf[i+2]=229+5*k;buf[i+3]=255
 }
 for(let l=0;l<end;l+=15){
 let behind=0
 for(let j=0;j<3;j++){
 const i=l+j*5,x=A[i],y=A[i+1],z=A[i+2],dist=-(mat[2]*x+mat[6]*y+mat[10]*z+mat[14])
 if(dist<.04)behind++
 D[j]=1/Math.max(.04,dist)
 X[j]=W/2+L*(mat[0]*x+mat[4]*y+mat[8]*z+mat[12])*D[j]
 Y[j]=H/2-L*(mat[1]*x+mat[5]*y+mat[9]*z+mat[13])*D[j]
 }
 if(!behind)draw(l,false)
 }
 return buf
 }
}
