export const RAIL_RULES=Object.freeze({gauge:.184,railCenters:.196,socketTolerance:.035,angleToleranceDeg:2,snapYawDeg:15,straightLength:1.2,curveRadius:4.8,openEndMargin:.1,maxTrainSpeed:1.4,acceleration:.5,serviceBrake:.9,blockBuffer:.2});
const rad=d=>d*Math.PI/180,wrap=d=>((d%360)+360)%360,nearAngle=(a,b,tol=RAIL_RULES.angleToleranceDeg)=>Math.abs(((a-b+540)%360)-180)<=tol;
function worldPoint(piece,p){const a=rad(piece.yaw||0),c=Math.cos(a),s=Math.sin(a);return{x:piece.x+p[0]*c+p[2]*s,y:(piece.y||0)+p[1],z:piece.z-p[0]*s+p[2]*c};}
export function portsForPiece(piece,manifest){const model=manifest.models[piece.partId];if(!model?.entry||!Array.isArray(model.exits))return[];const yaw=wrap(piece.yaw||0);return[{pieceId:piece.id,partId:piece.partId,port:'entry',index:-1,point:worldPoint(piece,model.entry),outwardYaw:wrap(yaw+180),kind:'entry'},...model.exits.map((exit,index)=>({pieceId:piece.id,partId:piece.partId,port:'exit',index,point:worldPoint(piece,exit.position),outwardYaw:wrap(yaw+(exit.yawDeg||0)),kind:'exit'}))];}
export function instantiatePorts(piece,manifest){return portsForPiece(piece,manifest);}
export function connectPorts(ports,tolerance=RAIL_RULES.socketTolerance){const connections=[],used=new Set();for(let i=0;i<ports.length;i++)for(let j=i+1;j<ports.length;j++){const a=ports[i],b=ports[j];if(a.pieceId===b.pieceId||used.has(i)||used.has(j))continue;const dx=a.point.x-b.point.x,dy=a.point.y-b.point.y,dz=a.point.z-b.point.z;if(Math.hypot(dx,dy,dz)<=tolerance&&nearAngle(a.outwardYaw,b.outwardYaw+180)){connections.push({a,b,distance:Math.hypot(dx,dy,dz)});used.add(i);used.add(j);}}return{connections,unmatched:ports.filter((_,i)=>!used.has(i))};}
export function openEnds(ports,tolerance){return connectPorts(ports,tolerance).unmatched;}
export function routeEdges(piece,manifest){const model=manifest.models[piece.partId];if(!model)return[];const ports=portsForPiece(piece,manifest),entry=ports[0];return(model.exits||[]).map((exit,index)=>({pieceId:piece.id,partId:piece.partId,entryIndex:-1,exitIndex:index,from:entry.point,to:ports[index+1].point,length:Math.max(.05,exit.length||model.length||1.2),yawStart:wrap((piece.yaw||0)+180),yawEnd:ports[index+1].outwardYaw,switchBranch:index===0?'straight':'branch',...(piece.partId.startsWith('spoor-wissel')&&(piece.state?.branch??0)!==index?{disabled:true}:{})})).filter(edge=>!edge.disabled);}
export function snapToSocket(pieceTemplate,targetPort,model,fromPort='entry'){const index=Number(fromPort),modelPort=fromPort==='entry'?model.entry:model.exits?.[index]?.position;if(!modelPort)return null;let best=null;for(let yaw=0;yaw<360;yaw+=RAIL_RULES.snapYawDeg){const yawOut=wrap(yaw+(fromPort==='entry'?180:model.exits[index]?.yawDeg||0));if(!nearAngle(yawOut,targetPort.outwardYaw+180))continue;const temp={...pieceTemplate,x:0,z:0,yaw},p=worldPoint(temp,modelPort),candidate={...temp,x:targetPort.point.x-p.x,z:targetPort.point.z-p.z,y:targetPort.point.y-(p.y-(temp.y||0))},q=worldPoint(candidate,modelPort),error=Math.hypot(q.x-targetPort.point.x,q.z-targetPort.point.z);if(!best||error<best.error)best={piece:candidate,error};}return best&&best.error<=RAIL_RULES.socketTolerance?best:null;}
export function validateTrackPlacement(candidate,tracks,manifest,{tolerance=RAIL_RULES.socketTolerance}={}){
 const incoming=portsForPiece(candidate,manifest);if(!incoming.length)return{ok:false,reason:'Geen spooraansluitingen in dit onderdeel.'};
 const all=tracks.flatMap(piece=>portsForPiece(piece,manifest));
 const joined=connectPorts([...all,...incoming],tolerance).connections.filter(c=>c.a.pieceId===candidate.id||c.b.pieceId===candidate.id);
 if(!joined.length)return{ok:false,reason:'Klik een vrij spooreinde aan.'};
 for(const a of incoming)for(const b of all){if(a.pieceId===b.pieceId)continue;const expected=joined.some(c=>c.a===a&&c.b===b||c.a===b&&c.b===a);if(!expected&&Math.hypot(a.point.x-b.point.x,a.point.y-b.point.y,a.point.z-b.point.z)<tolerance*.5)return{ok:false,reason:'Twee spoorstukken liggen op elkaar.'};}
 const joins=joined.map(c=>c.a.pieceId===candidate.id?c.a.point:c.b.point),samples=piece=>routeEdges(piece,manifest).flatMap(edge=>{const points=[];for(let d=0;d<=edge.length;d+=.08){const p=poseOnTrack(piece,edge,d,manifest);if(p)points.push(p);}return points;}),incomingPath=samples(candidate);
 for(const piece of tracks){const otherPath=samples(piece);for(const a of incomingPath)for(const b of otherPath)if(Math.hypot(a.x-b.x,a.z-b.z)<.18&&!joins.some(p=>Math.hypot(a.x-p.x,a.z-p.z)<.22&&Math.hypot(b.x-p.x,b.z-p.z)<.22))return{ok:false,reason:'Deze rails kruisen elkaar. Gebruik een wissel om routes te verbinden.'};}
 return{ok:true,connections:joined};
}
export function buildTrackGraph(tracks,manifest,tolerance=RAIL_RULES.socketTolerance){const ports=tracks.flatMap(p=>portsForPiece(p,manifest)),joined=connectPorts(ports,tolerance),edges=tracks.flatMap(p=>routeEdges(p,manifest)),sockets=new Map();for(const p of ports){const match=joined.connections.find(c=>c.a===p||c.b===p),other=match?(match.a===p?match.b:match.a):null,key=other?[Math.round((p.point.x+other.point.x)/.02),Math.round((p.point.y+other.point.y)/.02),Math.round((p.point.z+other.point.z)/.02)].join(':'):[p.pieceId,p.kind,p.index].join(':');p.socket=key;sockets.set(key,p);}const edgesBySocket=new Map();for(const edge of edges){const first=ports.find(p=>p.pieceId===edge.pieceId&&p.kind==='entry'),last=ports.find(p=>p.pieceId===edge.pieceId&&p.kind==='exit'&&p.index===edge.exitIndex);if(!first||!last)continue;edge.fromSocket=first.socket;edge.toSocket=last.socket;edge.id=edge.pieceId+':'+edge.exitIndex;edgesBySocket.set(edge.fromSocket,[...(edgesBySocket.get(edge.fromSocket)||[]),{edge,direction:1}]);edgesBySocket.set(edge.toSocket,[...(edgesBySocket.get(edge.toSocket)||[]),{edge,direction:-1}]);}return{ports,connections:joined.connections,openEnds:joined.unmatched,edges,edgesBySocket};}
export function routeIsClosed(graph,startEdgeId,limit=500){const start=graph.edges.find(e=>e.id===startEdgeId);if(!start)return false;const seen=new Set(),stack=[{socket:start.toSocket,from:start.id}];while(stack.length&&seen.size<limit){const item=stack.pop();if(item.socket===start.fromSocket)return true;for(const link of graph.edgesBySocket.get(item.socket)||[])if(link.edge.id!==item.from&&!seen.has(link.edge.id)){seen.add(link.edge.id);stack.push({socket:link.direction===1?link.edge.toSocket:link.edge.fromSocket,from:link.edge.id});}}return false;}
export function canReverse(train){return Math.abs(train.speed||0)<.005;}
export function reverseTrain(train){if(!canReverse(train))return{ok:false,reason:'Stop eerst de trein voordat je omkeert.'};return{ok:true,train:{...train,direction:(train.direction||1)*-1}};}
function occupiedBlocks(train,extra=new Set()){
 const occupied=new Set(extra),route=train.route||[],segment=train.segment||0;
 if(!route.length||!route[segment])return occupied;
 occupied.add(route[segment]);
 let available=(train.length||1.2)-(train.distance||0),i=segment;
 for(let count=1;available>0&&count<route.length;count++){
  i--;if(i<0){if(!train.routeClosed)break;i=route.length-1;}
  occupied.add(route[i]);available-=train.routeStepLengths?.[i]||1.2;
 }
 return occupied;
}
export function grantBlock(train,trains,{nextBlock=null,segmentLength=1.2}={}){
 const need=nextBlock?[nextBlock]:[],remaining=Math.max(0,segmentLength-(train.distance||0));
 const lookAhead=(train.length||1.2)+(train.speed||0)**2/(2*RAIL_RULES.serviceBrake)+RAIL_RULES.blockBuffer;
 const next=train.route[train.segment+1]||(train.routeClosed?train.route[0]:null);
 if(!nextBlock&&remaining<=lookAhead&&next)need.push(next);
 const candidate=occupiedBlocks(train,new Set(need));
 for(const other of trains){
  if(other.id===train.id)continue;
  const prior=occupiedBlocks(other,new Set(other.reserved||[]));
  for(const id of candidate)if(prior.has(id))return{ok:false,reason:'Wacht op de andere trein.',blockedBy:other.id,block:id};
 }
 return{ok:true,reserved:[...candidate]};
}
export function advanceTrain(train,dt,segmentLength,{blocked=false,brake=RAIL_RULES.serviceBrake}={}){const next={...train,distance:train.distance||0,speed:Math.max(0,train.speed||0)},step=Math.max(0,Math.min(.1,Number(dt)||0)),length=Math.max(0,segmentLength),limit=Math.max(0,length-RAIL_RULES.openEndMargin);if(blocked){next.speed=Math.max(0,next.speed-brake*step);next.distance=Math.min(next.distance+next.speed*step,limit);if(next.distance>=limit-.002){next.distance=limit;next.speed=0;next.stopReason='blockedBlock';}return next;}const available=Math.max(0,limit-next.distance),need=next.speed*next.speed/(2*brake);if(need>=available){next.speed=Math.max(0,next.speed-brake*step);next.distance=Math.min(limit,next.distance+next.speed*step);if(next.distance>=limit-.002){next.distance=limit;next.speed=0;next.stopReason='openEnd';}return next;}next.distance=Math.min(limit,next.distance+next.speed*step);if(next.distance>=limit-.002){next.distance=limit;next.speed=0;next.stopReason='openEnd';}return next;}
export function validateTrackLayout(tracks,manifest){const graph=buildTrackGraph(tracks,manifest);return{graph,complete:graph.openEnds.length===0,openEnds:graph.openEnds.map(port=>({pieceId:port.pieceId,port:port.port,index:port.index,position:port.point}))};}
export function routeFromTrack(graph,startPieceId,{direction=1,limit=600}={}){
 const first=graph.edges.find(e=>e.pieceId===startPieceId);if(!first)return {steps:[],closed:false,reason:'Geen aangesloten spoor.'};
 const steps=[],seen=new Set();let edge=first,dir=direction,closed=false;
 for(let i=0;i<limit;i++){
  const key=edge.id+':'+dir;if(seen.has(key)){closed=key===steps[0]?.key;break;}seen.add(key);steps.push({key,edge,direction:dir});
  const socket=dir===1?edge.toSocket:edge.fromSocket;
  const next=(graph.edgesBySocket.get(socket)||[]).filter(link=>link.edge.id!==edge.id&&!seen.has(link.edge.id+':'+link.direction));
  if(!next.length){if(socket===(direction===1?first.fromSocket:first.toSocket))closed=true;break;}
  const chosen=next[0];edge=chosen.edge;dir=chosen.direction;
 }
 return {steps,closed,reason:closed?'Gesloten spoorlus.':'Spoor loopt dood; trein stopt bij het open einde.'};
}
export function poseOnTrack(track,edge,progress,manifest,direction=1){
 const model=manifest.models[edge.partId],exit=model?.exits?.[edge.exitIndex];if(!model||!exit)return null;
 const length=Math.max(.001,edge.length),u=Math.max(0,Math.min(1,(direction<0?length-progress:progress)/length)),delta=exit.yawDeg||0;
 let lx,lz,localYaw;
 if(Math.abs(delta)>0.01&&model.radius){const theta=rad(delta)*u,sign=Math.sign(delta);lx=sign*model.radius*(1-Math.cos(theta));lz=model.radius*Math.sin(theta);localYaw=delta*u;}
 else {lx=exit.position[0]*u;lz=exit.position[2]*u;localYaw=delta*u;}
 const world=worldPoint(track,[lx,0,lz]);return{x:world.x,y:(track.y||.0565)+.01,z:world.z,yaw:wrap(track.yaw+localYaw+(direction<0?180:0))};
}
export function poseAtRouteDistance(route,tracks,manifest,distance){
 if(!route?.steps?.length)return null;const length=route.steps.reduce((sum,s)=>sum+s.edge.length,0);if(route.closed&&length>0)distance=((distance%length)+length)%length;else distance=Math.max(0,Math.min(length,distance));let cursor=0;
 for(const step of route.steps){if(distance<=cursor+step.edge.length||step===route.steps.at(-1)){const track=tracks.find(t=>t.id===step.edge.pieceId);return track&&poseOnTrack(track,step.edge,distance-cursor,manifest,step.direction);}cursor+=step.edge.length;}return null;
}
export function centeredCarPose(route,tracks,manifest,distance,wheelbase=.65){
 const a=poseAtRouteDistance(route,tracks,manifest,distance-wheelbase/2),b=poseAtRouteDistance(route,tracks,manifest,distance+wheelbase/2);if(!a||!b)return null;
 return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,yaw:wrap(Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI)};
}
export function advanceRailTrain(train,route,dt,{targetSpeed=train.targetSpeed||0,blocked=false}={}){
 if(!route.steps.length)return{...train,speed:0,targetSpeed:0,stopReason:'noRoute'};
 const next={...train,speed:Math.max(0,train.speed||0),distance:Math.max(0,train.distance||0),segment:Math.max(0,train.segment||0)};
 const step=Math.max(0,Math.min(.1,Number(dt)||0)),max=RAIL_RULES.maxTrainSpeed,goal=blocked?0:Math.min(max,Math.max(0,targetSpeed));
 next.speed=goal>next.speed?Math.min(goal,next.speed+RAIL_RULES.acceleration*step):Math.max(goal,next.speed-RAIL_RULES.serviceBrake*step);
 let travel=next.speed*step,safety=Math.max(RAIL_RULES.openEndMargin,train.frontClearance||0)+RAIL_RULES.blockBuffer;
 while(travel>1e-6&&next.segment<route.steps.length){
  const part=route.steps[next.segment],len=part.edge.length,remaining=len-next.distance;
  const last=next.segment===route.steps.length-1&&!route.closed;
  const limit=(last||blocked)?Math.max(0,len-safety):len;
  if(blocked&&next.distance+travel>=limit){next.distance=limit;next.speed=0;next.targetSpeed=0;next.stopReason='blockedBlock';break;}
  if(last&&next.distance+travel>=limit){next.distance=limit;next.speed=0;next.targetSpeed=0;next.stopReason='openEnd';break;}
  if(travel<remaining){next.distance+=travel;travel=0;break;}
  travel-=remaining;next.segment++;next.distance=0;
  if(route.closed&&next.segment>=route.steps.length)next.segment=0;
  if(!route.closed&&next.segment>=route.steps.length){next.segment=route.steps.length-1;next.distance=Math.max(0,len-safety);next.speed=0;next.targetSpeed=0;next.stopReason='openEnd';break;}
 }
 if(blocked){next.targetSpeed=0;next.stopReason=next.speed===0?'blockedBlock':next.stopReason;}
 return next;
}
