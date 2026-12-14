import {modernHouseDesign} from './modern-house-kit.js';

const names={2:'Het Raamhuis',7:'Het Hoekhuis'};
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
export const WATERLINT_HOME_LABELS=Object.freeze({
 'straat-waterlint-raamhuis-tablet':'Het Raamhuis · tablet',
 'straat-waterlint-hoekhuis-boek':'Het Hoekhuis · boek',
});
export function createWaterlintHome(parcel){
 const name=names[parcel.modernSlot];if(!name)return null;
 const d=modernHouseDesign(parcel),face=parcel.facing,w=d.width,l=d.depth;
 const fl=(x,z)=>({x:parcel.x+face*x,z:parcel.z+face*z});
 const localDoor=.32*w*d.mirror,front=l/2,door={...fl(localDoor,front),id:'deur-'+parcel.id,localX:localDoor};
 const room={left:parcel.x-w/2,right:parcel.x+w/2,back:parcel.z-l/2,front:parcel.z+l/2};
 const center=fl(-d.mirror*.42,-.22);
 const wide=parcel.modernSlot===2;
 const station={id:wide?'straat-waterlint-raamhuis-tablet':'straat-waterlint-hoekhuis-boek',
  label:wide?'tablet':'boek',screen:name+' · '+(wide?'tablet':'boek'),...center,schoolOnly:true};
 const furniture=[
  {kind:'bank',...fl(-d.mirror*.49,-.80),width:1.04,depth:.46},
  {kind:'tafel',...fl(d.mirror*.46,-.69),width:.56,depth:.55}
 ];
 const end=door.z+face*(wide?1.54:2.08);
 const floor={kind:'hof',color:'#af9a83',y:.059,layer:14,points:rect(room.left,room.back,room.right,room.front)};
 const walk={kind:'achterstraat',color:'#a99b89',y:.061,layer:15,points:rect(door.x-.52,Math.min(end,door.z-face*.38),door.x+.52,Math.max(end,door.z-face*.38))};
 return {id:parcel.id,name,face,room,door,station,furniture,surfaces:[floor,walk]};
}
export function inWaterlintHome(home,x,z){
 const r=home.room;return x>r.left&&x<r.right&&z>r.back&&z<r.front;
}
export function atWaterlintThreshold(home,x,z){
 return Math.abs(x-home.door.x)<.47&&Math.abs(z-home.door.z)<.34;
}
export function homeBlocks(home,x,z,open){
 const {room:r,door,furniture,face}=home;
 const zFront=door.z,zBack=face===1?r.back:r.front;
 if(x>r.left-.17&&x<r.right+.17&&Math.abs(z-zFront)<.30&&
    (!open||Math.abs(x-door.x)>.285))return true;
 if(z>r.back-.15&&z<r.front+.15&&(Math.abs(x-r.left)<.205||Math.abs(x-r.right)<.205))return true;
 if(x>r.left-.14&&x<r.right+.14&&Math.abs(z-zBack)<.22)return true;
 return furniture.some(b=>Math.abs(x-b.x)<b.width/2+.18&&Math.abs(z-b.z)<b.depth/2+.17);
}
