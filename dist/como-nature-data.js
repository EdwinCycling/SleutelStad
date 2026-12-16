import {COMO_LAKE_Y,comoHeight} from './como-layout.js';
const bankPlants=[
 ['wilg',-6.0,63.17,.91],['linde',7.9,63.7,.89],
 ['cipres',15.0,58.4,1.04],['cipres',16.12,59.15,.88],
 ['salie',-5.7,62.97,.91],['margriet',-6.8,63.28,.82],['gras',-5.1,63.52,.88],
 ['salie',6.9,63.43,.93],['margriet',8.4,63.54,1.02],
 ['wilg',-18.9,64.16,.83],['atalanta',-6.84,63.48,1.08],['mus',-7.17,63.33,.96],
 ['riet',-9.78,64.3,.81],['riet',-9.34,64.38,.95],['riet',-8.94,64.45,1.0],['riet',-8.60,64.54,.79],
 ['riet',-7.40,64.32,.93],['riet',-6.99,64.38,.79],['riet',-6.54,64.25,1.13],
 ['riet',4.72,64.22,1.12],['riet',5.09,64.32,1.21],['riet',5.57,64.48,.93],['riet',6.07,64.42,.84],['riet',6.49,64.51,.94],
 ['riet',9.43,64.52,.74],['riet',9.79,64.53,.81]
];
export const COMO_SHORE_PLANTS=Object.freeze(bankPlants.map(([id,x,z,s],i)=>Object.freeze({
 id,x,z,s,y:id==='riet'?COMO_LAKE_Y-.027:comoHeight(x,z)+(id==='atalanta'?.56:.027),
 angle:i*1.77,seed:(i+19)*9013
})));
export const COMO_DUCKS=Object.freeze([
 {id:'woerd',cx:-6.15,cz:67.61,rx:1.75,rz:.94,phase:.35,speed:.218,size:1.06,drake:true},
 {id:'eend',cx:-6.32,cz:67.26,rx:1.63,rz:.86,phase:-.16,speed:.213,size:1,drake:false},
 {id:'jonge-eend',cx:-6.54,cz:66.94,rx:1.60,rz:.72,phase:-.62,speed:.216,size:.74,drake:false}
].map(Object.freeze));
export function duckPose(d,time){
 const a=d.phase+time*d.speed;
 const x=d.cx+d.rx*Math.sin(a),z=d.cz+d.rz*Math.cos(a);
 const yaw=Math.atan2(d.rx*Math.cos(a),-d.rz*Math.sin(a));
 // Short, staggered feeding dips; independent of the waterline and float motion.
 const peck=Math.pow(Math.max(0,Math.sin(time*.65+d.phase*5)),18);
 return {x,z,y:COMO_LAKE_Y+.071+.009*Math.sin(time*3.1+d.phase*4),yaw,peck};
}
