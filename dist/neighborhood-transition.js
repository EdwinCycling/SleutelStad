import {center as streetCurve} from './straat-plan.js';

// Neighbouring districts on the same player coordinates and save.
export const tramCenter=z=>streetCurve(false,(-z-27)*1.25+3);
export const TRAMREMISE=Object.freeze({
 entryZ:-24,limitZ:-41.5,roadEndZ:-41,
 summaryX:tramCenter(-38.25),summaryZ:-38.25,
});
export const cityDistrict=z=>z<TRAMREMISE.entryZ?'tramremise':'bibliotheekstraat';
export function cityAllowsPoint(x,z,gateOpen){
 return x>=-15&&x<=14&&z<=12&&z>=TRAMREMISE.limitZ&&(gateOpen||z>=-18.72);
}

const quad=(x0,x1,z0,z1)=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];
const sideZ=-35.25;
export const TRAM_REJOIN=Object.freeze({x:tramCenter(sideZ),z:sideZ,plazaX:-10.8});
const surfaces=[];
function add(kind,color,y,layer,points){surfaces.push({kind,color,y,layer,points});}
function strip(kind,color,y,layer,x0,x1,start=-27,end=-41){
 for(let a=start;a>end;a-=.5){
  const b=Math.max(end,a-.5),l=tramCenter(a),r=tramCenter(b);
  add(kind,color,y,layer,[[l+x0,a],[r+x0,b],[r+x1,b],[l+x1,a]]);
 }
}
strip('road','#657778',.022,1,-3.5,3.5);
for(const [a,b] of [[-5.3,-3.5],[3.5,5.3]]){
 strip('stoep','#ceba9b',.061,2,a,b);
 const edge=a<0?b:a;
 strip('band','#a99d88',.062,3,edge-.09,edge+.09);
}
for(const x of [-.68,.68]){
 strip('rail','#4d5453',.065,5,x-.033,x+.033,-28,-40.7);
 strip('rail','#a6aaa2',.066,6,x+.033,x+.06,-28,-40.7);
}
const sn=-34.2,sf=-36.3;
add('steeg','#bbaa95',.063,4,[[-9.1,sn],[-9.1,sf],[tramCenter(sf)-5.25,sf],[tramCenter(sn)-5.25,sn]]);
add('plaza','#c5a182',.07,8,quad(-13.25,-8.8,-33.95,-37.4));
for(let z=-34.14;z>-37.25;z-=.25)for(let x=-13.12;x<-8.96;x+=.41){
 const x0=x+(Math.round(z*4)%2)*.12;
 if(x0< -13.2 || x0+.38> -8.83)continue;
 add('plaza',Math.round((x+z)*10)%3?'#d3ad8b':'#b99477',.074,9,quad(x0,x0+.38,z,z-.224));
}
// The same world polygons are projected onto the radar (decorative tracks excluded).
export const TRAM_SURFACES=Object.freeze(surfaces);
function contains(x,z,points){
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,c]=points[i],[b,d]=points[j];
  if((c>z)!==(d>z)&&x<(b-a)*(z-c)/(d-c)+a)inside=!inside;
 }
 return inside;
}
export function tramSurfaceAt(x,z){
 return TRAM_SURFACES.findLast(p=>p.kind!=='rail'&&contains(x,z,p.points))?.kind;
}

// An S-shaped first street, blending to x=0 well before the same gate.
export function arrivalCenter(z){
 if(z<=-27||z>=14)return 0;
 const t=(14-z)/41;
 return 1.65*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t);
}
const arrival=[];
function arrivalStrip(kind,color,y,layer,l,r,n=13,f=-27){
 for(let a=n;a>f;a-=.75){
  const b=Math.max(f,a-.75),x=arrivalCenter(a),u=arrivalCenter(b);
  arrival.push({kind,color,y,layer,points:[[x+l,a],[u+l,b],[u+r,b],[x+r,a]]});
 }
}
arrivalStrip('road','#5e6263',.015,0,-3.36,3.36);
for(const side of [-1,1]){
 const range=(a,b)=>side===1?[a,b]:[-b,-a];
 arrivalStrip('stoep','#cfbd9d',.045,1,...range(3.36,5.46));
 arrivalStrip('band','#a99d88',.055,2,...range(3.36,3.52));
 // Long curb channels with alternating sandstone vs clay stone surface.
 for(let z=12,n=0;z>-27;z-=.72,n++){
  const color=['#a3907f','#ad9882','#b29d85','#a18e7c'][n%4];
  arrivalStrip('klinker',color,.048,2,...range(3.52,4.27),z,Math.max(-27,z-.682));
 }
}
for(let z=12;z>-18;z-=2.4)arrivalStrip('markering','#ded4bc',.023,1,-.034,.034,z,z-.62);
// The forecourt meets the separate library approach; keep the door line clear.
arrival.push({kind:'stoep',color:'#bcaa93',y:.054,layer:1,points:quad(-11.7,-8.99,4.56,1.32)});
arrival.push({kind:'stoep',color:'#bcaa93',y:.054,layer:1,points:quad(-7.20,-5.92,4.56,1.32)});
// Low, walkable stone forecourt adjoining the same curved sidewalk.
arrivalStrip('fonteinplein','#bcaa91',.049,2,5.42,11.38,12.4,7.36);
arrivalStrip('fonteinplein','#b19c84',.055,3,5.42,5.62,12.4,7.36);
for(let z=12.25,row=0;z>7.54;z-=.44,row++)for(let u=5.81+(row%2)*.22;u<11.08;u+=.48){
 const a=arrivalCenter(z)+u,b=arrivalCenter(z-.41)+u;
 arrival.push({kind:'fonteinplein',color:['#cdbaa0','#c3ae94','#d0bfa5'][(row+Math.round(u*2))%3],y:.051,layer:3,
  points:[[a,z],[b,z-.41],[b+.441,z-.41],[a+.441,z]]});
}
export const ARRIVAL_SURFACES=Object.freeze(arrival);

// WebGL culls back faces. Input polygon order also serves the 2D radar.
export function upFacingSurfaceTriangles(points,y){
 const [[ax,az],[bx,bz],[cx,cz]]=points;
 const up=(bz-az)*(cx-ax)-(bx-ax)*(cz-az)>0;
 return (up?[0,1,2,0,2,3]:[0,2,1,0,3,2]).flatMap(i=>[points[i][0],y,points[i][1]]);
}
