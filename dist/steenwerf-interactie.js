export const yardMotionAllowed=(setting,systemReduced)=>setting==='on'||(setting!=='off'&&!systemReduced);
export function yardDoorInReach(x,z,piece){
 const a=piece.turn*Math.PI/2, c=Math.cos(a),s=Math.sin(a);
 const dx=x-piece.x,dz=z-piece.z;
 if(![x,z,piece.x,piece.z,piece.turn].every(Number.isFinite))return false;
 // Evaluate the door face, not the wall next to it; access is two-sided.
 return Math.abs(dx*c-dz*s)<=1.58&&Math.abs(dx*s+dz*c)<=2.65;
}
export function yardSeatPose(piece){
 if(!piece||!['bank','erf-stoel'].includes(piece.partId)||![piece.x,piece.z,piece.turn].every(Number.isFinite))return null;
 const a=piece.turn*Math.PI/2,offset=.13;
 return {x:piece.x+Math.sin(a)*offset,z:piece.z+Math.cos(a)*offset,yaw:a+Math.PI,eye:piece.partId==='bank'?1.24:1.28};
}
