import {bouwdoos} from './bouwdoos-manifest.js';
import {modulePlacements} from './modular-street.js';

// Native 2.4 m bays are shared with the rest of the city and the building kit.
function frontage({id,x,z,side,base,upper,roof,sideStyle}){
 const grid=bouwdoos.grid,width=base.length*grid.width,height=(upper.length?2:1)*grid.height;
 return {
  id,x,z,yaw:-side*Math.PI/2,plan:{width,height},
  collision:{x,z,a:grid.depth+.31,c:width+.1},
  parts:modulePlacements({base,upper,roof,sideStyle},grid).map(piece=>{
   const model=bouwdoos.modules[piece.id];
   return {...piece,main:'bouwdoos/'+model.glb,lite:'bouwdoos/'+model.lite};
  })
 };
}

export const arrivalFrontages=[
 frontage({id:'bibliotheekstraat-overzijde',x:8.78,z:3.52,side:1,base:['window','door','shop'],
  upper:['upper','balcony','upper'],roof:'tiles',sideStyle:'corner'}),
 frontage({id:'bibliotheekstraat-halteblok',x:9.45,z:-9.05,side:1,base:['shop','window','door'],
  upper:['upper','upper','balcony'],roof:'slate',sideStyle:'closed'}),
];
