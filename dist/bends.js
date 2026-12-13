export const districtRules=2;
export function neighborhood(p){
 const {z,side}=p, a=side*.80, bias=side*.44, j=[a,z-4.1],q=[bias,z-16.2];
 return {
  arrival:[[p.entry,z],[p.entry,z-1.10],[a*.85,z-2.9],j],
  branchL:[j,[-2.65+a*.22,z-6.1],[-4.32+a*.29,z-9.2],[-3.73+bias*.4,z-12.65],q],
  branchR:[j,[2.52+a*.32,z-5.7],[4.19+a*.23,z-8.8],[3.58+bias*.41,z-12.05],q],
  depart:[q,[p.exit*.68,z-17.35],[p.exit,z-18.90],[p.exit,z-20]],
  junction:j,square:q
 };
}
export function curveSamples(points,n=8){
 const out=[];
 for(let i=0;i<points.length-1;i++){
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
  for(let j=0;j<n;j++){
   const t=j/n,t2=t*t,t3=t2*t;
   out.push(b.map((_,k)=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)));
  }
 }
 out.push(points.at(-1));return out;
}
