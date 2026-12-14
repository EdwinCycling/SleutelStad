// Fixed dimensions of the playable library and shop, in metres.
export const LIBRARY_WINDOWS = Object.freeze([
 Object.freeze({x:-10.5,y:1.5,z:1.186,width:1.76,height:1.36,wallLeft:-12,wallRight:-9}),
 Object.freeze({x:-5.65,y:1.5,z:1.186,width:1.76,height:1.36,wallLeft:-7.3,wallRight:-4})
]);

const x=10,z=-16.5;
export const SHOP_APPROACH = Object.freeze({x:7,z:-16.5});
export const SHOP_FRONTAGE = Object.freeze({
 x,z,sideWallOffset:1.55,postWidth:.18,
 posts:Object.freeze([-1,1].map(side=>Object.freeze({x:x-1.43,z:z+side*1.50})))
});

// Paint and project the same pixel-space rectangles without splitting the
// straight mullions across warped texture strips in the Canvas renderer.
export const WINDOW_FACE = Object.freeze([
 ['#594d3e',0,0,320,248],['#ded0b3',6,6,308,236],
 ['#a18e73',19,18,282,212],['#4b645c',26,24,268,197],
 ...[[37,35,119,63],[164,35,119,63],[37,107,119,103],[164,107,119,103]]
  .flatMap(([x,y,w,h])=>[
   ['#6b8a86',x,y,w,h],['#94ac9f',x+3,y+3,w-6,3],['#839e91',x+3,y+6,3,h-9],
  ]),
 ['#6c8477',156,35,2,175],['#6c8477',37,98,246,2],
].map(Object.freeze));
export function paintLibraryWindow(g) {
 for(const [color,x,y,w,h] of WINDOW_FACE){g.fillStyle=color;g.fillRect(x,y,w,h);}
}
