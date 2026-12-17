import {RAIL_RULES,routeFromTrack,centeredCarPose} from './parkspoor-engine.js';

export const PARK_COACH='parkspoor-zitwagen';
const LOCOS=new Set(['parkspoor-loc','parkspoor-accu']);
const wrap=yaw=>((yaw%360)+360)%360;
const EPS=1e-6, MIN_END_CLEARANCE=.08, CAR_GAP=.035;
export const canCoupleParkCoach=partId=>LOCOS.has(partId);
export const parkTrainStopped=train=>Math.abs(train?.speed??0)<EPS&&!(train?.targetSpeed>EPS);
export const parkCoachIsRideable=train=>canCoupleParkCoach(train?.partId)&&train.coachId===PARK_COACH;
export function parkConsist(train,manifest){
 const model=manifest.models[train.partId];
 if(model?.category!=='voertuig')return null;
 const leadHalf=Math.max(...model.bounds.map(point=>Math.abs(point[2])));
 const coupled=parkCoachIsRideable(train),sprinter=train.partId==='parkspoor-sprinter';
 const tailId=coupled?PARK_COACH:sprinter?'parkspoor-sprinter-staart':null;
 const tail=tailId&&manifest.models[tailId];
 const tailHalf=tail?Math.max(...tail.bounds.map(point=>Math.abs(point[2]))):0;
 const spacing=tail?(sprinter?1.10:Math.max(model.couplerOffset+tail.couplerOffset,leadHalf+tailHalf+CAR_GAP)):0;
 const reverse=train.direction===-1;
 return {
  lead:{id:train.partId,offset:reverse?-spacing:0,wheelbase:sprinter ? .65:Math.min(.62,leadHalf*1.35),yaw:reverse?180:0},
  tail:tail?{id:tailId,offset:reverse?0:-spacing,wheelbase:sprinter ? .65:.84,yaw:wrap((sprinter?180:0)+(reverse?180:0))}:null,
  spacing,front:reverse&&tail?tailHalf:leadHalf,
  rear:spacing+(reverse?leadHalf:tailHalf||leadHalf)
 };
}

function makeParkRoute(steps,closed,segment,distance){
 let total=0;const offsets=steps.map(s=>{const start=total;total+=s.edge.length;return start;});
 return {steps,closed,segment,offsets,total,distance:offsets[segment]+distance};
}
/** Both halves of the connected, currently selected path; never clamp a trailing car to a disconnected end. */
export function parkRouteAt(graph,edgeId,railDirection=1,distance=0){
 const edge=graph.edges.find(e=>e.id===edgeId);
 if(!edge)return null;
 const forward=routeFromTrack(graph,edge.pieceId,{direction:railDirection});
 if(!forward.steps.length)return null;
 const d=Math.min(edge.length,Math.max(0,distance));
 if(forward.closed)return makeParkRoute(forward.steps,true,0,d);
 const opposite=routeFromTrack(graph,edge.pieceId,{direction:-railDirection});
 const prefix=opposite.steps.slice(1).reverse().map(s=>({...s,direction:-s.direction,key:s.edge.id+':'+-s.direction}));
 return makeParkRoute([...prefix,...forward.steps],false,prefix.length,d);
}
export function parkStepAt(route,distance){
 if(!route?.steps.length)return null;
 const d=route.closed?((distance%route.total+route.total)%route.total):Math.max(0,Math.min(route.total,distance));
 let i=route.offsets.findLastIndex(offset=>d>=offset-EPS);
 if(i<0)i=0;
 return {edge:route.steps[i].edge,railDirection:route.steps[i].direction,segment:i,distance:Math.max(0,d-route.offsets[i])};
}
export function parkFits(train,route,distance,manifest){
 const c=parkConsist(train,manifest);
 return !!c&&!!route&&(route.closed?route.total>=c.front+c.rear+2*MIN_END_CLEARANCE:distance>=c.rear+MIN_END_CLEARANCE-EPS&&distance<=route.total-c.front-MIN_END_CLEARANCE+EPS);
}
export function parkCarPoses(train,route,distance,tracks,manifest){
 const c=parkConsist(train,manifest);
 if(!c||!route||!parkFits(train,route,distance,manifest))return null;
 const car=spec=>{
  const pose=centeredCarPose(route,tracks,manifest,distance+spec.offset,spec.wheelbase);
  return pose&&{...pose,yaw:wrap(pose.yaw+spec.yaw)};
 };
 const lead=car(c.lead),tail=c.tail?car(c.tail):null;
 return lead&&{lead,tail};
}
export function parkBlocks(route,start,end){
 if(!route||!Number.isFinite(start)||!Number.isFinite(end)||start>end)return [];
 const blocks=[];
 const first=route.closed?Math.floor(start/route.total):0,last=route.closed?Math.floor(end/route.total):0;
 for(let lap=first;lap<=last;lap++)for(const [i,s] of route.steps.entries()){
  const a=route.offsets[i]+lap*route.total,b=a+s.edge.length;
  if(a<=end+EPS&&b>=start-EPS)blocks.push({pieceId:s.edge.pieceId,edgeId:s.edge.id,start:a,end:b});
 }
 return blocks;
}
export function parkFootprint(train,manifest){
 const c=parkConsist(train,manifest);
 return c?new Set(parkBlocks(train.route,train.distance-c.rear-MIN_END_CLEARANCE,train.distance+c.front+MIN_END_CLEARANCE).map(b=>b.pieceId)):new Set();
}
const overlap=(a,b)=>[...a].some(id=>b.has(id));
export function parkHasFreeFootprint(train,otherTrains,manifest){
 return otherTrains.every(other=>other.id===train.id||!overlap(parkFootprint(train,manifest),new Set([...parkFootprint(other,manifest),...(other.reserved??[])])));
}
/** Stay at the same physical position, swapping the motion anchor to the opposite car on a reverse. */
export function reverseParkConsist(train,graph,manifest){
 if(!parkTrainStopped(train))return null;
 const c=parkConsist(train,manifest),anchor=c&&parkStepAt(train.route,train.distance-c.spacing);
 if(!anchor)return null;
 const direction=train.direction===-1?1:-1;
 const route=parkRouteAt(graph,anchor.edge.id,-anchor.railDirection,anchor.edge.length-anchor.distance);
 return parkFits({...train,direction},route,route?.distance,manifest)?
  {...train,direction,route,distance:route.distance,targetSpeed:0,stationHold:null,reserved:[],stopReason:null}:null;
}
/** Use a real on-rail location with room for the full car body, both at open ends and between trains. */
export function locateParkSpawn(train,graph,others,manifest){
 let best=null,runway=-1;
 const c=parkConsist(train,manifest);
 if(!c)return null;
 for(const edge of graph.edges)for(const dir of [1,-1]){
  const route=parkRouteAt(graph,edge.id,dir,edge.length*.5);
  if(!route)continue;
  const distance=route.closed?route.distance:Math.max(c.rear+MIN_END_CLEARANCE,Math.min(route.total-c.front-MIN_END_CLEARANCE,route.distance));
  const candidate={...train,route,distance};
  if(!parkFits(candidate,route,distance,manifest)||!parkHasFreeFootprint(candidate,others,manifest))continue;
  const clearAhead=route.closed?route.total:route.total-c.front-MIN_END_CLEARANCE-distance;
  if(clearAhead>=1.2)return candidate;
  if(clearAhead>runway){best=candidate;runway=clearAhead;}
 }
 return best;
}
export function parkCanStart(train,others,manifest){
 return parkFits(train,train.route,train.distance,manifest)&&parkHasFreeFootprint(train,others,manifest);
}
/** True braking horizon; front and rearmost coach must both clear a turnout before it unlocks. */
export function advanceParkConsist(train,others,manifest,dt,{redEdges=new Set(),stations=[]}={}){
 const c=parkConsist(train,manifest),route=train.route;
 if(!c||!parkFits(train,route,train.distance,manifest))return {speed:0,targetSpeed:0,stopReason:'invalidTrack',reserved:[]};
 const step=Math.max(0,Math.min(.1,Number(dt)||0)),speed=Math.max(train.speed||0,0),requested=Math.max(0,Math.min(train.targetSpeed||0,RAIL_RULES.maxTrainSpeed));
 if(speed<=EPS&&requested<=EPS)return {reserved:[]};
 const occupants=new Set();
 for(const other of others)if(other.id!==train.id){
  for(const id of parkFootprint(other,manifest))occupants.add(id);
  for(const id of other.reserved||[])occupants.add(id);
 }
 let limit=route.closed?Infinity:route.total-c.front-MIN_END_CLEARANCE,reason='openEnd',stationHold=train.stationHold;
 const horizon=train.distance+c.front+MIN_END_CLEARANCE+Math.max(speed,requested)**2/(2*RAIL_RULES.serviceBrake)+.12;
 for(const block of parkBlocks(route,train.distance-c.rear-MIN_END_CLEARANCE,horizon)){
  if(!occupants.has(block.pieceId)&&!(redEdges.has(block.edgeId)&&block.start>train.distance+EPS))continue;
  const stop=block.start-c.front-MIN_END_CLEARANCE-.004;
  if(stop<limit){limit=stop;reason=occupants.has(block.pieceId)?'occupied':'signal';}
 }
 for(const station of stations){
  if(station.edgeId===train.leaveStation)continue;
  let stop=station.distance;
  if(route.closed&&stop<train.distance-EPS)stop+=route.total;
  if(stop>=train.distance-EPS&&stop<limit&&stop<=horizon){limit=stop;reason='station';stationHold=station.edgeId;}
 }
 const available=Math.max(0,limit-train.distance);
 const wanted=Math.min(requested,Math.sqrt(Math.max(0,2*RAIL_RULES.serviceBrake*available)));
 let nextSpeed=wanted>speed?Math.min(wanted,speed+RAIL_RULES.acceleration*step):Math.max(wanted,speed-RAIL_RULES.serviceBrake*step);
 let delta=Math.min(available,(speed+nextSpeed)*.5*step),stopReason=null;
 if(Number.isFinite(limit)&&available-delta<=.001&&requested>0){delta=available;nextSpeed=0;stopReason=reason;}
 let distance=train.distance+delta;
 if(route.closed)distance=(distance+route.total)%route.total;
 const reserved=nextSpeed>EPS||requested>EPS&&!stopReason?[
  ...new Set(parkBlocks(route,train.distance-c.rear-MIN_END_CLEARANCE,Math.min(horizon,limit+c.front+MIN_END_CLEARANCE-EPS*4)).map(b=>b.pieceId))
 ]:[];
 return {speed:nextSpeed,distance,targetSpeed:stopReason?0:requested,stopReason,stationHold:stopReason==='station'?stationHold:train.stationHold,reserved};
}
