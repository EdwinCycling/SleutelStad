export function streetFixtures(plan,[px,pz]){
 if(plan.index!==0)return {};
 return {
  // The models face the pedestrian routes; adjacent façades are kept separate.
  hoekpand:{x:-7.68,z:plan.z-9.52,yaw:Math.PI*.48,width:4.75},
  portiek:{x:7.55,z:plan.z-4.8,yaw:-Math.PI*.45,width:3.85},
  fietsenrek:{x:px-3.54,z:pz-1.42,yaw:Math.PI*.44,width:2.55}
 };
}
export function touchesFootprint(x,z,b,r){
 if(b.r)return Math.hypot(x-b.x,z-b.z)<b.r+r;
 const dx=x-b.x,dz=z-b.z;
 if(!b.yaw)return Math.abs(dx)<b.w/2+r&&Math.abs(dz)<b.d/2+r;
 const C=Math.cos(b.yaw),S=Math.sin(b.yaw);
 const lx=C*dx-S*dz,lz=S*dx+C*dz;
 return Math.hypot(Math.max(0,Math.abs(lx)-b.w/2),Math.max(0,Math.abs(lz)-b.d/2))<r;
}
