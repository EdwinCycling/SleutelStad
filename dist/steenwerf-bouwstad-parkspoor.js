import {PARKSPOOR_MANIFEST as M} from './parkspoor-data.js';
import {portsForPiece,snapToSocket,validateTrackPlacement,validateTrackLayout,routeEdges,poseOnTrack} from './parkspoor-engine.js';
import {PARK_COACH,parkRouteAt,parkCarPoses,parkStepAt} from './parkspoor-train.js';
import {walkCollisionShapes,isWalkBlocked} from './steenwerf-core.js';
import {entryGateWalkShapes} from './steenwerf-poort.js';
import {yardContains} from './steenwerf-zones.js';

const straight='spoor-recht',bend='spoor-boog-rechts',stop='spoor-stootjuk';
export const BOUWSTAD_STATION=Object.freeze({x:.18,z:1,yaw:-Math.PI/2});
export const BOUWSTAD_STATION_ID='bouwstad-spoor-1:0';
const route=[straight,'spoor-halte',straight,'spoor-overweg',straight,bend,bend,bend,straight,straight,straight,straight,stop];
/** Fixture-only, in the gateway garden. Never consume a player part, stock or a DB record. */
export function bouwstadParkspoor(state,catalog){
 if(state?.parcel?.name!=='De Bouwstad'||state.pieces?.length!==3000)return null;
 const shape=walkCollisionShapes(state.pieces,catalog).concat(entryGateWalkShapes(state.parcel.gate));
 const inClearSpace=(x,z,r)=>yardContains(state.parcel,x,z,r)&&!isWalkBlocked(x,z,r,shape);
 if(!inClearSpace(BOUWSTAD_STATION.x,BOUWSTAD_STATION.z,.26))return null;
 const tracks=[];
 for(const [i,partId] of route.entries()){
  const draft={id:`bouwstad-spoor-${i}`,partId,x:1,z:2.8,y:.0565,yaw:180};
  const socket=i&&portsForPiece(tracks.at(-1),M)[1];
  const track=socket?snapToSocket(draft,socket,M.models[partId])?.piece:draft;
  if(!track||i&&!validateTrackPlacement(track,tracks,M).ok)return null;
  tracks.push(track);
 }
 const first=portsForPiece(tracks[0],M)[0];
 const nearBuffer=snapToSocket({id:'bouwstad-voorbuffer',partId:stop,x:0,z:0,y:.0565,yaw:0},first,M.models[stop])?.piece;
 if(!nearBuffer||!validateTrackPlacement(nearBuffer,tracks,M).ok)return null;
 tracks.push(nearBuffer);
 const layout=validateTrackLayout(tracks,M);
 if(!layout.complete)return null;
 for(const track of tracks){
  const edge=routeEdges(track,M)[0],r=track.partId==='spoor-halte'||track.partId==='spoor-overweg'?.70:.37;
  const n=edge?Math.ceil(edge.length/.10):0;
  const samples=edge?Array.from({length:n+1},(_,i)=>poseOnTrack(track,edge,i/n*edge.length,M)):
   [0,.45,.90,1.20].map(d=>({x:track.x+d*Math.sin(track.yaw*Math.PI/180),z:track.z+d*Math.cos(track.yaw*Math.PI/180)}));
  if(!samples.every(p=>inClearSpace(p.x,p.z,r)))return null;
 }
 const id='bouwstad-stoomloc',partId='parkspoor-loc',coachId=PARK_COACH;
 const run=parkRouteAt(layout.graph,'bouwstad-spoor-2:0',1,.611),draft={id,partId,coachId,direction:1};
 if(!run)return null;
 const anchor=parkStepAt(run,run.distance),poses=parkCarPoses(draft,run,run.distance,tracks,M);
 if(!poses?.tail||Math.hypot(poses.tail.x-BOUWSTAD_STATION.x,poses.tail.z-BOUWSTAD_STATION.z)>1.05)return null;
 return {version:1,tracks,trains:[{...draft,label:'Stoomloc',edgeId:anchor.edge.id,railDirection:anchor.railDirection,
  distance:anchor.distance,x:poses.lead.x,z:poses.lead.z,yaw:poses.lead.yaw}]};
}
