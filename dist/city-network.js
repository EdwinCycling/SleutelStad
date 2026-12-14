import {roadRibbonFaces,curbRibbonFaces} from './world-junction.js';

export const CITY_LANE='Lindelaan';
const lanes=[
 {j:[-16.5,-59],before:-56,after:-64,curves:[[-28,-63],[-36,-65]],seam:-64},
 {j:[-47.9,-59.5],before:-64,after:-67,curves:[[-58,-67],[-63,-65]],seam:-64.2},
 {j:[-75.2,-61.1],before:-64.2,after:-66,curves:[[-83,-67],[-89,-63]],seam:-61},
];
export function cityBackstreets(index,quarter,spine){
 const part=lanes[index];
 if(!part)return generatedStreets(index,quarter,spine);
 const lo=spine.at(-1)[0],hi=spine[0][0],fork=quarter.routes[0][4], [x,z]=part.j;
 const avenue=[
  ...(index?[[hi,part.before],[hi-1.6,part.before]]:[]),
  ...(index===1?[[x+2.9,z-2.2]]:index===2?[[x+2.9,z-1.4]]:[]),
  part.j,[x-4,part.after],...part.curves,
  ...(index<2?[[lo+1.6,part.seam],[lo,part.seam]]:[ [lo+1.6,spine.at(-1)[1]-25.6],[lo,spine.at(-1)[1]-25.6] ])
 ];
 const lead=[fork,
  ...(index===0?[[-17.1,-46.3],[-15.9,-51.3],[-16.4,-56.5]]:
      index===1?[[-47.7,-44.5],[-48.25,-51.8],[-47.8,-56.2]]:
                 [[-75.5,-44.8],[-75.2,-53.6],[-74.9,-58]]),
  part.j
 ];
 return [[lead,1.14,'steeg'],[avenue,1.82,'laan']].map(([line,width,kind])=>{
  const road=roadRibbonFaces(line,width,.062,null,7);
  const surface=(faces,color,y,layer)=>faces.map(face=>({kind:'achterstraat',color,y,layer,points:face.map(([x,,z])=>[x,z])}));
  const kerbs=[-1,1].flatMap(side=>curbRibbonFaces(line,side*width*.72,.069,side*.075,null,7));
  const paving=kind==='laan'?'#9e8171':'#a48b79';
  const joinPatch=kind==='steeg'?[{kind:'achterstraat',color:'#b8a595',y:.065,layer:6.5,
   points:Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*1.6,z+Math.sin(i*Math.PI/8)*1.6])}]:[];
  return {kind,points:road.points,surfaces:[
   ...joinPatch,
   ...surface(road.faces,'#c7b5a0',.062,6),
   ...surface(roadRibbonFaces(line,width*.72,.067,null,7).faces,paving,.067,7),
   ...surface(kerbs,'#b7a593',.069,8)
  ]};
 });
}

// After the three authored starter neighborhoods, continue the same connected
// street fabric procedurally. Each block keeps exact shared endpoints while
// seeded bends make its lane and two plaza alleys feel like distinct streets.
function generatedStreets(index,quarter,spine){
 const seedValue=n=>{
  let h=2166136261;
  for(const c of String(n))h=Math.imul(h^c.charCodeAt(0),16777619);
  return (h>>>0)/4294967295;
 };
 const variation=(seedValue('straat-v2:'+index)-.5)*5.2;
 const backbone=spine.map(([x,z],i)=>{
  const t=i/(spine.length-1),envelope=Math.sin(Math.PI*t)**2;
  const wiggle=envelope*(variation*Math.sin(2*Math.PI*t+seedValue('bocht:'+index)*Math.PI*2)+
    1.0*Math.sin(4*Math.PI*t+seedValue('zijweg:'+index)*Math.PI*2));
  return [x,z-25.6+wiggle];
 });
 const lane=[backbone[0],backbone[4],backbone[9],backbone[13],backbone[18],backbone[23],backbone.at(-1)];
 const sideVariation=(seedValue('zijstraat-v2:'+index)-.5)*3.2;
 const sideSpine=spine.map(([x,z],i)=>{
  const t=i/(spine.length-1),envelope=Math.sin(Math.PI*t)**2;
  const wiggle=envelope*(sideVariation*Math.sin(2*Math.PI*t+seedValue('zijbocht:'+index)*Math.PI*2)+
   .75*Math.sin(4*Math.PI*t+seedValue('zijweg2:'+index)*Math.PI*2));
  return [x,z-32.4+wiggle];
 });
 const sideLane=[sideSpine[0],sideSpine[4],sideSpine[9],sideSpine[13],sideSpine[18],sideSpine[23],sideSpine.at(-1)];
 const branchA=quarter.routes[0][4],branchB=quarter.routes[1][4];
 const joinA=lane[2],joinB=lane[4];
 const alleys=[
  [branchA,[quarter.x+2.9,quarter.z-4.4],[quarter.x+4.4,quarter.z-8.8],joinA],
  [branchB,[quarter.x-2.9,quarter.z-4.4],[quarter.x-4.4,quarter.z-8.8],joinB]
 ];
 const roads=[
  ['steeg',alleys[0],1.16],
  ['laan',lane,2.0],
  ['steeg',alleys[1],1.12],
  ['doorsteek',[lane[1],[lane[1][0]+1.05,(lane[1][1]+sideLane[1][1])/2],sideLane[1]],1.18],
  ['woonstraat',sideLane,1.52],
  ['doorsteek',[lane[5],[lane[5][0]-1.05,(lane[5][1]+sideLane[5][1])/2],sideLane[5]],1.12]
 ];
 return roads.map(([kind,line,width])=>{
  const surfaces=[];
  const road=roadRibbonFaces(line,width,.062,null,8);
  surfaces.push(...road.faces.map(face=>({kind:'achterstraat',color:'#c7b5a0',y:.062,layer:6,
   points:face.map(([x,,z])=>[x,z])})));
  const paving=kind==='laan'?'#9e8171':kind==='woonstraat'?'#aa917e':(quarter.kind==='markt'?'#b49a84':'#a48b79');
  const inner=roadRibbonFaces(line,width*.72,.067,null,8);
  surfaces.push(...inner.faces.map(face=>({kind:'achterstraat',color:paving,y:.067,layer:7,
   points:face.map(([x,,z])=>[x,z])})));
  for(const side of [-1,1]){
   const faces=curbRibbonFaces(line,side*width*.72,.069,side*.075,null,6);
   surfaces.push(...faces.map(face=>({kind:'achterstraat',color:'#b7a593',y:.069,layer:8,
    points:face.map(([x,,z])=>[x,z])})));
  }
  return {kind,points:road.points,surfaces};
 });
}
