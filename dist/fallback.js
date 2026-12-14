import {Vector3,Matrix4} from './vendor/three.module.min.js';
const cube=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const faces=[[[0,3,2,1],.73],[[4,5,6,7],1],[[0,4,7,3],.89],[[1,2,6,5],.8],[[3,7,6,2],1.09],[[0,1,5,4],.69]];
const tint=(hex,m)=>'#'+hex.match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*m)).toString(16).padStart(2,'0')).join('');
function clip(pts){const near=.13,out=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ia=a.z<=-near,ib=b.z<=-near;if(ia)out.push(a);if(ia!==ib){const t=(-near-a.z)/(b.z-a.z);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:-near});}}return out;}
export function canvasRenderer(canvas=document.createElement('canvas')){
 const g=canvas.getContext('2d',{alpha:false}),v=new Vector3(),mv=new Matrix4(), cache=new WeakMap(),patterns=new WeakMap();let W,H;
 function style(o,m){
  let map=cache.get(o.material);if(!map){map=new Map();cache.set(o.material,map);}if(!map.has(m))map.set(m,tint(o.material.userData.canvasBaseHex || (o.material.map?'a55f43':o.material.color.getHexString()),m));return map.get(m);
 }
 return {domElement:canvas,setSize(w,h){W=canvas.width=Math.max(1,w);H=canvas.height=Math.max(1,h);},render(scene,camera){
  if(!W||!H)return;scene.updateMatrixWorld();camera.updateMatrixWorld();const draw=[], f=H/(2*Math.tan(camera.fov*Math.PI/360));
  const xy=p=>[W/2-p.x*f/p.z,H/2+p.y*f/p.z];
  const xyz=p=>v.set(...p).applyMatrix4(mv).clone();const verts=o=>{mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);return o;};
  scene.traverseVisible(o=>{
   if(!o.isMesh)return;verts(o);const geo=o.geometry.type;
   if(o.userData.renderRealGeometry){
    const position=o.geometry.attributes.position,index=o.geometry.index;
    if(!position)return;
    if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
    const bound=o.geometry.boundingSphere, bc=bound.center;
    const c=xyz([bc.x,bc.y,bc.z]), r=bound.radius*o.matrixWorld.getMaxScaleOnAxis();
    if(c.z-r>0||c.z+r<-26||Math.abs(c.x)>r*1.6+Math.max(0,-c.z)*W/(2*f))return;
    const uv=o.geometry.attributes.uv, albedo=o.material.map?.image;
    const verts=Array.from({length:position.count},(_,i)=>{
     if(o.userData.realSkin){o.getVertexPosition(i,v);return v.applyMatrix4(mv).clone();}
     return xyz([position.getX(i),position.getY(i),position.getZ(i)]);
    });
    // Joined glTF relief has one local +Z front. Keep all its details on
    // the same camera-depth anchor, ordered by protrusion, not triangle size.
    const e=o.matrixWorld.elements,eye=camera.position;
    const relief=o.userData.reliefY!==undefined &&
     (eye.x-e[12])*e[8]+(eye.y-e[13])*e[9]+(eye.z-e[14])*e[10]>0;
    const anchor=relief?xyz([0,o.userData.reliefY,0]).z:0;
    const slots=index?.count??position.count, id=i=>index?index.getX(i):i;
    for(let i=0;i+2<slots;i+=3){
     const a=verts[id(i)],b=verts[id(i+1)],c0=verts[id(i+2)];
     if(a.z>-.13&&b.z>-.13&&c0.z>-.13)continue;
     const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c0.x-a.x,vy=c0.y-a.y,vz=c0.z-a.z;
     const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
     if(nx*a.x+ny*a.y+nz*a.z>=0)continue;
     let pp=clip([a,b,c0]).map(xy);if(pp.length<3||pp.every(p=>p[0]<0)||pp.every(p=>p[0]>W)||pp.every(p=>p[1]<0)||pp.every(p=>p[1]>H))continue;
     const lum=.69+.31*Math.max(0,(-.27*nx+.83*ny+.49*nz)/(Math.hypot(nx,ny,nz)||1));
     const transparent=o.material.transparent||o.material.transmission>.15;
     if(!transparent){
      const cx=pp.reduce((s,p)=>s+p[0],0)/pp.length,cy=pp.reduce((s,p)=>s+p[1],0)/pp.length;
      pp=pp.map(([x,y])=>{const d=Math.hypot(x-cx,y-cy)||1;return [x+.35*(x-cx)/d,y+.35*(y-cy)/d];});
     }
     const area=Math.abs((pp[1][0]-pp[0][0])*(pp[2][1]-pp[0][1])-(pp[1][1]-pp[0][1])*(pp[2][0]-pp[0][0]));
     const paint=uv&&albedo&&a.z<-.13&&b.z<-.13&&c0.z<-.13&&area>30;
     // The arch has a recessed brick core and separate deeper voussoirs.
     // Keep both triangles of each exposed stone ahead of the core.
     const core=relief&&o.userData.arch&&o.material.name==='Baksteen0'&&
      [i,i+1,i+2].every(k=>Math.abs(position.getZ(id(k)))<.0001||Math.abs(position.getZ(id(k))+.3)<.0001);
     const depth=core ? anchor-.4 : relief
      ?anchor+(position.getZ(id(i))+position.getZ(id(i+1))+position.getZ(id(i+2)))/3
      :(a.z+b.z+c0.z)/3+(o.userData.depthBias||0);
     draw.push({pts:pp,seal:relief&&!o.userData.arch&&!paint&&!transparent,z:o.userData.courtFloor?-96:depth,fill:style(o,Math.round(lum*12)/12),alpha:transparent?Math.min(.34,o.material.opacity??1):1,tex:paint?albedo:null,uv:paint?[id(i),id(i+1),id(i+2)].map(j=>[uv.getX(j)*albedo.width,uv.getY(j)*albedo.height]):null});
    }
    return;
   }
   if(o.userData.botany){
    const scale=o.matrixWorld.getMaxScaleOnAxis();
    for(const q of o.userData.botany){
     const A=v.copy(q.v).applyMatrix4(mv);
     const ax=A.x,ay=A.y,az=A.z;
     const B=v.copy(q.w).applyMatrix4(mv),depth=(B.z+az)*.5;
     if(depth>-.14||az>-.065||B.z>-.065)continue;
     const x=W/2-ax*f/az,y=H/2+ay*f/az,u=W/2-B.x*f/B.z,b=H/2+B.y*f/B.z;
     const r=Math.max(.54,-q.r*scale*f/depth);
     if(Math.max(x,u)<-r||Math.min(x,u)>W+r||Math.max(y,b)<-r||Math.min(y,b)>H+r)continue;
     const shadow=q.mode==='shadow',twig=['wood','blade','leg','beak'].includes(q.mode);
     const data={z:shadow?-96.8:depth+(q.mode==='bud'?.025:0),fill:q.color};
     if(twig){
      const len=Math.hypot(u-x,b-y)||1,n=(b-y)*r/len,m=(x-u)*r/len;
      data.pts=[[x+n,y+m],[x-n,y-m],[u-n*.51,b-m*.51],[u+n*.51,b+m*.51]];
     }else{
      const l=Math.hypot(x-u,y-b)/2;
      data.ellipse=[(x+u)/2,(y+b)/2,shadow?r:Math.max(l,r*.7),shadow?r*.28:r];
      data.rot=shadow?0:Math.atan2(b-y,u-x);
      data.shade=q.shade;data.simple=r<5||q.mode!=='leaf';data.shadow=shadow;data.dense=shadow&&q.r<.36;
     }
     draw.push(data);
    }
    return;
   }
   if(o.userData.streetFaces){
    const {x,z}=camera.position;
    for(const face of o.userData.streetFaces){
     const [X,,Z]=face.pts[0];
     if(face.detail&&(X-x)**2+(Z-z)**2>144)continue;
     const q=clip(face.pts.map(xyz));if(q.length<3)continue;
     const pts=q.map(xy);
     if(pts.every(p=>p[0]<0)||pts.every(p=>p[0]>W)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>H))continue;
     draw.push({pts,z:-99.95+face.layer*.14,fill:face.color,seal:!face.detail});
    }
    return;
   }
   if(o.userData.groundFaces){
    for(const face of o.userData.groundFaces){const q=clip(face.map(xyz));if(q.length<3)continue;
     const pts=q.map(xy);if(pts.every(p=>p[0]<0)||pts.every(p=>p[0]>W)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>H))continue;
     draw.push({pts,z:o.userData.groundOrder,fill:style(o,1),alpha:o.material.opacity??1});}
    return;
   }
   if(geo==='SphereGeometry'||geo==='CylinderGeometry'){
    const p=xyz([0,0,0]);if(p.z>-.16)return;const [x,y]=xy(p);const a=Math.abs(o.scale.x*f/p.z),b=Math.abs(o.scale.y*f/p.z)/(geo==='CylinderGeometry'?2:1);
    if(x+a<0||x-a>W||y+b<0||y-b>H)return;
    draw.push({z:p.z,ellipse:[x,y,a,b],fill:style(o,1),shade:style(o,.7),rect:geo==='CylinderGeometry'});return;
   }
   if(geo==='RingGeometry'){
    const points=Array.from({length:42},(_,i)=>xyz([Math.cos(i*Math.PI/21)*1.7,Math.sin(i*Math.PI/21)*1.7,0]));const p=clip(points);if(p.length>2)draw.push({pts:p.map(xy),z:-44,ring:true,fill:'#f17468'});return;
   }
   if(geo==='PlaneGeometry'){
    const a=o.geometry.parameters.width/2,b=o.geometry.parameters.height/2;
    const p=[xyz([-a,b,0]),xyz([a,b,0]),xyz([a,-b,0]),xyz([-a,-b,0])];if(p.some(q=>q.z>-.13))return;
    if(o.material.side===0){
     const u=p[1].clone().sub(p[0]),v0=p[2].clone().sub(p[0]);
     // The texture is on the front (+Z), which is opposite the order of the four corners above.
     if(u.cross(v0).dot(p[0])<=0)return;
    }
    const z=p.reduce((s,q)=>s+q.z,0)/4+.028+(o.userData.depthBias||0),src=o.material.map?.image;
    if(o.userData.frontageFace){
     for(const [fill,x,y,w,h] of o.userData.frontageFace){
      const l=-a+2*a*x/320,r=-a+2*a*(x+w)/320,t=b-2*b*y/248,u=b-2*b*(y+h)/248;
      const pts=[[l,t,0],[r,t,0],[r,u,0],[l,u,0]].map(xyz).map(xy);
      draw.push({pts,z,fill});
     }
     return;
    }
    // A single affine image ignores the far corner of an oblique sign.
    if(o.userData.projectSign&&src){
     draw.push({pts:p.map(xy),z,fill:o.userData.projectSign});
     const strips=Math.min(20,2+Math.ceil(20*Math.abs((p[0].z-p[1].z)/p[0].z)));
     for(let i=0;i<strips;i++){
      const l=2*a*i/strips-a,r=2*a*(i+1)/strips-a;
      const pts=[[l,b,0],[r,b,0],[r,-b,0],[l,-b,0]].map(xyz).map(xy);
      const u=i*src.width/strips,v=(i+1)*src.width/strips,h=src.height;
      const uv=[[u,0],[v,0],[v,h],[u,h]];
      for(const ids of [[0,1,2],[0,2,3]]){
       const tri=ids.map(k=>pts[k]);
       const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3;
       const clipPts=tri.map(([x,y])=>{
        const n=Math.hypot(x-cx,y-cy)||1;
        return [x+.6*(x-cx)/n,y+.6*(y-cy)/n];
       });
       draw.push({pts:tri,clipPts,z,tex:src,uv:ids.map(k=>uv[k])});
      }
     }
    }else draw.push({pts:p.map(xy),z,src,fill:'#34494a'});
    return;
   }
   const p=cube.map(xyz);
   for(const [ids,lum] of faces){
    const un=ids.map(i=>p[i]),a=un[0],b=un[1],c=un[2],ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z;
    if((uy*vz-uz*vy)*a.x+(uz*vx-ux*vz)*a.y+(ux*vy-uy*vx)*a.z>=0)continue;
    const q=clip(un);if(q.length<3)continue;
    const pp=q.map(xy);if(pp.every(p=>p[0]<0)||pp.every(p=>p[0]>W)||pp.every(p=>p[1]<0)||pp.every(p=>p[1]>H))continue;
    const z=o.position.y<.09&&o.scale.y<=.25 ? -100+o.position.y*60 : un.reduce((s,p)=>s+p.z,0)/un.length;
    const src=lum===1&&q.length===4&&un.every(v=>v.z<-.13)?o.material.userData.fallbackTexture:null;
    const points=src?[pp[3],pp[2],pp[1],pp[0]]:pp;
    draw.push({pts:points,z,src,clipTexture:!!o.material.userData.clipFallbackTexture,fill:style(o,lum),alpha:o.material.opacity??1});
   }
  });
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#85bacd');sky.addColorStop(.63,'#e1e9d8');sky.addColorStop(1,'#b7b09c');g.fillStyle=sky;g.fillRect(0,0,W,H);
  draw.sort((a,b)=>a.z-b.z);
  for(const d of draw){
   if(d.ellipse){const [x,y,a,b]=d.ellipse;if(d.simple){g.fillStyle=d.fill;if(d.shadow)g.globalAlpha=d.dense?.19:.058;g.beginPath();g.ellipse(x,y,a,b,d.rot,0,7);g.fill();g.globalAlpha=1;}else if(d.rect){g.fillStyle=d.fill;g.fillRect(x-a,y-b,a*2,b*2);}else{const G=g.createRadialGradient(x-a*.35,y-b*.38,0,x,y,Math.max(a,b));G.addColorStop(0,d.fill);G.addColorStop(1,d.shade);g.fillStyle=G;g.beginPath();g.ellipse(x,y,a,b,d.rot||0,0,7);g.fill();}continue;}
   const [a,b,,e]=d.pts;
   if(d.src&&d.pts.length===4&&d.clipTexture){
    // A pitched camera projects bricks to a trapezoid, not a parallelogram.
    // Split the face and clip each half so the texture can't cover the doorway.
    const [a,b,c,e]=d.pts,w=d.src.width,h=d.src.height;
    g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.lineTo(...e);g.closePath();
    g.fillStyle=d.fill;g.fill();
    function half(q,r,ux,uy,vx,vy){
     g.save();g.beginPath();g.moveTo(...a);g.lineTo(...q);g.lineTo(...r);g.closePath();g.clip();
     g.setTransform(ux/w,uy/w,vx/h,vy/h,a[0],a[1]);g.drawImage(d.src,0,0);g.restore();
    }
    half(b,c,b[0]-a[0],b[1]-a[1],c[0]-b[0],c[1]-b[1]);
    half(c,e,c[0]-e[0],c[1]-e[1],e[0]-a[0],e[1]-a[1]);
    continue;
   }
   if(d.src&&d.pts.length===4){g.save();g.setTransform((b[0]-a[0])/d.src.width,(b[1]-a[1])/d.src.width,(e[0]-a[0])/d.src.height,(e[1]-a[1])/d.src.height,a[0],a[1]);g.drawImage(d.src,0,0);g.restore();continue;}
   if(d.tex&&d.uv){
    let pat=patterns.get(d.tex);if(!pat){pat=g.createPattern(d.tex,'repeat');if(pat)patterns.set(d.tex,pat);}
    const [[u0,v0],[u1,v1],[u2,v2]]=d.uv, p=d.pts,du1=u1-u0,du2=u2-u0,dv1=v1-v0,dv2=v2-v0,det=du1*dv2-du2*dv1;
    if(pat&&Math.abs(det)>.0001){
     const x1=p[1][0]-p[0][0],x2=p[2][0]-p[0][0],y1=p[1][1]-p[0][1],y2=p[2][1]-p[0][1];
     const a0=(x1*dv2-x2*dv1)/det,c0=(du1*x2-du2*x1)/det,b0=(y1*dv2-y2*dv1)/det,d0=(du1*y2-du2*y1)/det;
     const outline=d.clipPts||p;g.save();g.beginPath();g.moveTo(...outline[0]);g.lineTo(...outline[1]);g.lineTo(...outline[2]);g.closePath();g.clip();g.setTransform(a0,b0,c0,d0,p[0][0]-a0*u0-c0*v0,p[0][1]-b0*u0-d0*v0);g.fillStyle=pat;
     g.fillRect(Math.min(u0,u1,u2)-1,Math.min(v0,v1,v2)-1,Math.max(u0,u1,u2)-Math.min(u0,u1,u2)+2,Math.max(v0,v1,v2)-Math.min(v0,v1,v2)+2);g.restore();continue;
    }
   }
   g.globalAlpha=d.alpha??1;g.beginPath();g.moveTo(...a);for(const q of d.pts.slice(1))g.lineTo(...q);g.closePath();if(d.ring){g.lineWidth=2;g.strokeStyle=d.fill;g.stroke();}else{g.fillStyle=d.fill;g.fill();if(d.seal){g.lineWidth=.8;g.strokeStyle=d.fill;g.stroke();}}g.globalAlpha=1;
  }
 }};
}
