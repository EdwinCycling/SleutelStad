import {arrivalCenter} from './neighborhood-transition.js';
export const STREET_LAMPS = Object.freeze(Array.from({length:6},(_,i)=>9-6*i)
  .flatMap(z=>[-3.9,3.9].map(offset=>Object.freeze({x:arrivalCenter(z)+offset,z,diameter:.13}))));
export const RADAR_POST = Object.freeze({x:arrivalCenter(-4)+4.06,z:-4,diameter:.11,boardWidth:.9,boardHeight:.27});
export const FOUNTAIN = Object.freeze({
  id:'fontein', url:'stad/fontein-Lite.glb', x:8.25,z:9.66,scale:.72,basinRadius:1.12
});

export function isRoundObstacle(x,z,obstacle,bodyRadius=.24) {
  return Math.hypot(x-obstacle.x,z-obstacle.z)<obstacle.basinRadius+bodyRadius;
}
