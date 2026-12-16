// Game rules only: a marker jump, not real riding guidance.
const EDGE=.10, CENTRE_MARGIN=.57, MAX_HEADING=Math.cos(12*Math.PI/180);
const clamp01=n=>Math.max(0,Math.min(1,n));
const footprint=(item,kind,minX,maxX,minZ,maxZ)=>({key:item.id,kind,minX,maxX,minZ,maxZ});

export function springCourseShapes(course,props=[]){
  const shapes=[];
  for(const item of course){
    const {x,z,width}=item;
    shapes.push(footprint(item,'spring-rail',x-EDGE,x+EDGE,z-width/2,z+width/2));
    for(const side of [-1,1]){
      const post=z+side*width/2;
      shapes.push(footprint(item,'spring-post',x-.26,x+.26,post-.09,post+.09));
    }
  }
  for(const item of props){
    if(item.id==='opstapblok')shapes.push(footprint(item,'spring-prop',item.x-.31,item.x+.31,item.z-.32,item.z+.32));
    if(item.id==='grondbalk')shapes.push(footprint(item,'spring-prop',item.x-1.22,item.x+1.22,item.z-.11,item.z+.11));
  }
  return shapes;
}

export function approachSpringObstacle(rider,course,{forward,trial,closed,visitor=false,canTraverse=()=>true}={}){
  if(!trial||visitor||!closed||!Number.isFinite(forward)||forward<=.1||!rider||
      ![rider.x,rider.z,rider.yaw,rider.radius].every(Number.isFinite)||rider.radius<=0)return null;
  const headingX=Math.sin(rider.yaw),headingZ=Math.cos(rider.yaw);
  if(Math.abs(headingX)<MAX_HEADING)return null;
  const items=course.slice().sort((a,b)=>Math.abs(a.x-rider.x)-Math.abs(b.x-rider.x));
  for(const item of items){
    const distance=item.x-rider.x,r=rider.radius;
    const takeoff=Math.abs(distance);
    if(distance*headingX<=0||takeoff<r+.055||takeoff>r+.82)continue;
    const beyond=r+.23,travel=(takeoff+beyond)/Math.abs(headingX);
    const atBar=rider.z+headingZ*distance/headingX;
    if(Math.abs(atBar-item.z)>CENTRE_MARGIN||Math.abs(rider.z-item.z)>CENTRE_MARGIN+.21)continue;
    const samples=Math.ceil(travel/.11);
    let clear=true;
    for(let i=0;i<=samples;i++){
      const delta=i/samples*travel;
      if(!canTraverse(rider.x+headingX*delta,rider.z+headingZ*delta,item.id)){clear=false;break;}
    }
    if(!clear)continue;
    return {
      id:item.id,number:item.number,x:rider.x,z:rider.z,yaw:rider.yaw,
      headingX,headingZ,travel,duration:.72+travel*.105,height:item.height+.40
    };
  }
  return null;
}
export {approachSpringObstacle as planHorseJump};

export function advanceHorseJump(leap,elapsed){
  const t=clamp01(elapsed/leap.duration),y=t===0||t===1?0:leap.height*Math.sin(Math.PI*t)**1.17;
  return {x:leap.x+leap.headingX*leap.travel*t,z:leap.z+leap.headingZ*leap.travel*t,
    y,yaw:leap.yaw,pitch:t===0||t===1?0:-.14*Math.sin(Math.PI*2*t)*Math.sin(Math.PI*t),progress:t,done:t===1};
}

export function horseJumpTuck(progress){
  const t=clamp01(progress);
  if(!Number.isFinite(t)||t===0||t===1)return {front:0,rear:0};
  const lift=Math.sin(Math.PI*t)**1.6;
  return {front:.80*lift,rear:(.21*Math.cos(2*Math.PI*t)-.19)*lift};
}
