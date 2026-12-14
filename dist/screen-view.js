import {CITY_ADDRESSES} from './city-addresses.js';
export const screens={
 ...Object.fromEntries(CITY_ADDRESSES.map(address=>[address.id,address.display])),
 pc:{x:-8.1,y:1.26,z:-6.522,w:.86,h:.46},
 wall:{x:-9.7,y:1.55,z:-7.708,w:1.28,h:.75},
 bus:{x:3.43,y:1.66,z:-6.46,w:.60,h:.58}
};
export function frameScreen(screen,w,h,fov){
 const r=screen.w/screen.h, desiredW=Math.min(w*.84,h*.8*r);
 const tan=Math.tan(fov*Math.PI/360);
 const compact=w<620||desiredW/r<340;
 const width=compact?Math.max(1,w-24):desiredW;
 const height=compact?Math.max(1,h-24):width/r;
 const distance=screen.h*h/(2*(compact?Math.min(h*.78,desiredW/r):height)*tan);
 return {width,height,distance,compact};
}
