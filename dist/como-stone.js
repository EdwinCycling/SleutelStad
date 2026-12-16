export function comoStoneTexture(T){
 const canvas=document.createElement('canvas'),n=512;canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);
 let seed=903641;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function field(s){
  const grid=Float32Array.from({length:s*s},rand);
  return (x,y)=>{
   const u=x*s/n,v=y*s/n,ix=Math.floor(u),iy=Math.floor(v),a=u-ix,b=v-iy;
   const f=a*a*(3-2*a),g=b*b*(3-2*b),at=(i,j)=>grid[(i%s)+s*(j%s)];
   return (1-g)*((1-f)*at(ix,iy)+f*at(ix+1,iy))+g*((1-f)*at(ix,iy+1)+f*at(ix+1,iy+1));
  };
 }
 const spread=field(8),fleck=field(46),speck=field(100);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,v=168+41*spread(x,y)+20*fleck(x,y)+12*speck(x,y)+8*rand();
  im.data[i]=v;im.data[i+1]=v-2;im.data[i+2]=v-5;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

// Finishes are tiled in world metres for paths and in local UVs for props.
export function comoSurfaceTexture(T,type,relief){
 const canvas=document.createElement('canvas'),n=256;canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const h=relief(type,x/n,y/n),i=(y*n+x)*4;
  const v=124+130*h;
  im.data[i]=v+(type==='wood'?5:0);im.data[i+1]=v;im.data[i+2]=v-(type==='wood'?12:3);im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
 return {map,bump};
}
