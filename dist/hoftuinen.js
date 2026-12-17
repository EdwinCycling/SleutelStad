import {woonFinish,mountWoonNature} from './woonkwaliteit.js';
import {plantPatches} from './stadsnatuur.js';
import {pathDistance} from './city-side-streets.js';
import {batchStreet} from './stadsstraat.js';

export function hoftuinen(area,{T,group,owned,mat,b,gl,loadModel,reduced,hofglas}){
 const {index:i,quarter:q,spine,parcels}=area,r=area.network.find(l=>l.kind==='hofpad');
 if(!r)return;
 const lo=spine.at(-1)[0],hi=spine[0][0],wall=q.x-8.55,mid=r.back-[1.32,1.42,.05][i],width=[5.10,5.40,3.96][i];
 const start=group.children.length,stone='#c2b294',green='#35534f';
 const finish=(m,c,k)=>gl?woonFinish(T,mat,m,c,k):m;
 // A continuous grass plane joins the yards under the shared street cells.
 const south=q.z-q.depth-.25,north=-86;
 finish(b((hi+lo)/2,.002,(south+north)/2,hi-lo,.026,south-north,'#85955e'),'#85955e','ground').castShadow=false;
 const pane=(x,y,z,a,w,k)=>{
  if(gl)hofglas.windowAt(x,y,z,a,w,1.23,{trim:stone,frame:'#e2d2b7',glass:k%4?'#506c6a':'#a88861',linen:k%2?'#adbea8':'#cebc9f'});
  else {const side=Math.abs(Math.sin(a))>.5;b(x,y,z,side?.068:w,1.18,side?w:.068,'#586d6a');}
 };
 // Broad gable house at the turn, front to +X, side towards the avenue.
 const h=[5.57,6.56,4.98][i],brick=['#a5664a','#a48468','#9f6153'][i];
 finish(b(wall-1.74,h/2,mid,3.48,h,width,brick),brick,'baksteen');
 b(wall-1.74,.184,mid,3.57,.368,width+.08,'#786c5f');
 b(wall-1.74,h-.105,mid,3.67,.164,width+.17,stone);
 for(const s of [-1,1]){
  b(wall-1.74+s*.945,h+.661,mid,2.339,.154,width+.31,i===1?'#5d6561':'#984e35').rotation.z=-s*.613;
  b(wall+.065,h/2,mid+s*(width/2-.106),.077,h,.071,'#495956');
  for(const a of [-.788,.788])for(const y of [1.46,h-1.35])pane(wall-1.74+a,y,mid+s*(width/2+.017),s>0?0:Math.PI,.92,i+2);
 }
 b(wall-2.16,h+1.14,mid-.673,.476,1.783,.536,'#804d3d');
 for(let n=-1;n<=1;n++){
  pane(wall+.019,h-1.35,mid+n*width*.318,Math.PI/2,.874,i+n+2);
  if(n)pane(wall+.019,1.52,mid+n*width*.318,Math.PI/2,.947,i+n+5);
 }
 b(wall+.061,1.13,mid,.157,2.26,1.181,stone);b(wall+.157,1.063,mid,.071,2.12,.997,green);
 b(wall+.205,1.68,mid,.042,.59,.76,'#526a65');b(wall+.204,.104,mid,.486,.207,1.26,'#ae9f8a');
 // Continuous roof line in the distance, 4 varied façades per streamed block.
 for(let j=0;j<4;j++){
  const x=lo+(j+.5)*6.75,z=-82.85+.353*Math.sin(j*2+i),height=5.6+((j*3+i)%5)*.716;
  const color=['#977460','#a37964','#9b6553','#967e71'][(j+i)%4];
  b(x,height*.5,z,6.71,height,4.37,color);b(x,height-.11,z,6.74,.154,4.61,stone);
  for(const s of [-1,1])b(x,height+.74,z+s*1.176,6.746,.177,2.832,(i+j)%2?'#7c5746':'#565e60').rotation.x=s*.572;
  b(x+2,height+1.353,z+.355,.495,1.997,.569,'#7f503d');
  for(const d of [-2,0,2])for(const y of [1.53,height-1.57])pane(x+d,y,z+2.201,0,1.045,j+d+3);
 }
 if(gl){
  const s=new T.Shape();s.moveTo(-1.74,0);s.lineTo(1.74,0);s.lineTo(0,1.315);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:width-.017,bevelEnabled:false});owned.push(geo);
  const roof=new T.Mesh(geo,mat(brick));roof.position.set(wall-1.74,h,mid-width*.5+.0085);group.add(roof);
 }
 const lines=area.network.filter(l=>['laan','steeg','zijhof','hofpad'].includes(l.kind));
 const trees=[],small=[];
 for(let j=0;j<8;j++)for(let k=0;k<8;k++){
  const n=8*j+k+53*i,x=lo+1.45+3.43*k+.45*Math.sin(n*32.2),z=r.back-1.14-j*3.21+.56*Math.cos(n*73.36);
  if(z<-79.1||x>hi-.6||x<lo+.6||Math.abs(x-wall+1.74)<2.38&&Math.abs(z-mid)<width/2+.66)continue;
  if(lines.some(l=>pathDistance(x,z,l.points)<({steeg:1.14,laan:1.82,zijhof:1.2,hofpad:.9}[l.kind]+.54))||parcels.some(p=>Math.abs(x-p.x)<2.04&&Math.abs(z-p.z)<2.36))continue;
  if(Math.abs(x-q.x)<4.22&&z>r.back-.59)continue;
  const tall=(n%3!==0||j===0)&&trees.length<13;
  if(gl&&tall)trees.push({x,z,y:.015,scale:.749+.067*(n%6),angle:n*2.42,asset:'plataan-lite'});
  else if(!gl&&tall&&small.length<5)small.push({x,z,y:.015,s:.9,seed:182+n,id:'linde',angle:n});
  if(gl&&j<4)trees.push({x:x+.144,z:z+.084,y:.015,scale:.93+(n%4)*.12,angle:n*.84,asset:n%4?'berm':'lavendel'});
 }
 // Shallow curb edges stop at the two junctions. Leave the central 1.65 metres free.
 const faces=r.surfaces.filter(f=>f.layer===9.1);
 for(let n=0;n<faces.length;n++){
  const f=faces[n].points;
  for(const [a,m] of [[0,1],[3,2]]){
   const [x,z]=f[a],[u,v]=f[m];
   if(lines.some(l=>(l.kind==='laan'||l.kind==='steeg')&&pathDistance(x,z,l.points)<(l.kind==='laan'?1.92:1.19)))continue;
   const piece=b((x+u)/2,.052,(z+v)/2,Math.hypot(u-x,v-z)+.008,.088,.094,n%3?'#ac9d84':'#8b826f');
   piece.rotation.y=-Math.atan2(v-z,u-x);piece.castShadow=false;
   if(n%4===0){
    const [cx,cz]=r.points[n],px=x+(x-cx)*.413,pz=z+(z-cz)*.413;
    if(pz>r.back-.38&&Math.abs(px-q.x)<3.96)continue;
    if(lines.some(l=>(l.kind==='laan'||l.kind==='steeg')&&pathDistance(px,pz,l.points)<(l.kind==='laan'?2.19:1.51)))continue;
    if(gl)trees.push({x:px,z:pz,y:.015,scale:.48+(n%3)*.077,angle:n*.83,asset:n%12===0?'lavendel':'berm'});
    else if(n%8===0)small.push({x:px,z:pz,y:.015,id:'gras',s:.53,angle:n,seed:439+i*19+n});
   }
  }
 }
 if(gl&&i===2)trees.push({x:-87.97,z:-60.34,y:.015,scale:1.05,angle:.72,asset:'plataan-lite'});
 if(gl)batchStreet(T,group,start,owned);else plantPatches(group,small,gl);
 return mountWoonNature(group,trees,{T,loadModel,gl,reduced});
}
