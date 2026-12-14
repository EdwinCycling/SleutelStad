import {curveSamples} from './bends.js';

export const PLAZA_JOIN_Y=.060;

export function squareBoundary(x,z,rx=4.35,rz=2.42,segments=64){
 return Array.from({length:segments},(_,i)=>{
  const a=i*Math.PI*2/segments;
  return [x+Math.cos(a)*rx,0,z-Math.sin(a)*rz];
 });
}
export function targetSquareBoundary(seed,index,rules,x,z){
 return seed==='TUIN-01'&&index===0&&rules===3?squareBoundary(x,z):null;
}

export function reachesSquare(id){return id==='branchL'||id==='branchR'||id==='depart';}

function signedArea(points){
 let area=0;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];area+=a[0]*b[2]-b[0]*a[2];
 }
 return area/2;
}
function faceArea(points){return Math.abs(signedArea(points));}
function cross(a,b,p){return (b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]);}

function halfPlane(points,a,b,orientation,keepInside){
 if(points.length<3)return [];
 const output=[];
 for(let i=0;i<points.length;i++){
  const start=points[i],end=points[(i+1)%points.length];
  const ds=orientation*cross(a,b,start),de=orientation*cross(a,b,end);
  const fs=keepInside?ds:-ds,fe=keepInside?de:-de;
  const startInside=fs>=-1e-9,endInside=fe>=-1e-9;
  if(startInside!==endInside){
   const t=ds/(ds-de);
   output.push(start.map((value,k)=>value+(end[k]-value)*t));
  }
  if(startInside)output.push(start);
 }
 return output;
}

/** Partition a convex face around a convex exclusion; returned faces cover only its outside. */
export function subtractConvexFace(face,exclusion){
 if(face.length<3||exclusion.length<3)return [face];
 const orientation=Math.sign(signedArea(exclusion))||1, outside=[];
 let intersection=face;
 for(let i=0;i<exclusion.length&&intersection.length>=3;i++)
  intersection=halfPlane(intersection,exclusion[i],exclusion[(i+1)%exclusion.length],orientation,true);
 const overlapArea=intersection.length>=3?faceArea(intersection):0,sourceArea=faceArea(face);
 if(overlapArea<1e-10)return [face];
 if(overlapArea>=sourceArea-1e-9)return [];
 let remaining=face;
 for(let i=0;i<exclusion.length&&remaining.length>=3;i++){
  const a=exclusion[i],b=exclusion[(i+1)%exclusion.length];
  const piece=halfPlane(remaining,a,b,orientation,false);
  if(piece.length>=3&&faceArea(piece)>1e-10)outside.push(piece);
  remaining=halfPlane(remaining,a,b,orientation,true);
 }
 return outside;
}

function keepOutside(faces,exclusion){
 return exclusion?faces.flatMap(face=>subtractConvexFace(face,exclusion)):faces;
}

export function roadRibbonFaces(line,width,y,exclusion=null,steps=9){
 const points=curveSamples(line,steps),edges=points.map(([x,z],i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)||1;
  return [[x-width*dz/length,y,z+width*dx/length],[x+width*dz/length,y,z-width*dx/length]];
 });
 const faces=edges.slice(1).map(([left,right],i)=>[edges[i][0],left,right,edges[i][1]]);
 return {points,faces:keepOutside(faces,exclusion)};
}

export function curbRibbonFaces(points,offset,y,thickness=.083,exclusion=null,steps=5){
 const samples=curveSamples(points,steps),faces=[];
 for(let i=1;i<samples.length;i++){
  const [x0,z0]=samples[i-1],[x1,z1]=samples[i],dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz)||1;
  const ox=dz/length,oz=-dx/length;
  const face=[[x0+ox*offset,y,z0+oz*offset],[x1+ox*offset,y,z1+oz*offset],
   [x1+ox*(offset+thickness),y,z1+oz*(offset+thickness)],[x0+ox*(offset+thickness),y,z0+oz*(offset+thickness)]];
  if(offset<0)face.reverse();faces.push(face);
 }
 return keepOutside(faces,exclusion);
}
