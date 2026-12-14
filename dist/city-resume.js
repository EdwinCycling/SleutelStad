// A checkpoint contains camera direction and planar location only.
// The current world still decides whether that position is reachable.
export function chooseCityPosition(value, safe = () => true) {
 if(!value) return null;
 const {x,z,yaw,pitch}=value;
 if(![x,z,yaw,pitch].every(Number.isFinite)||Math.abs(x)>1e6||Math.abs(z)>1e6||Math.abs(pitch)>.55||!safe(x,z))return null;
 return {x,z,yaw:yaw%(Math.PI*2),pitch};
}
