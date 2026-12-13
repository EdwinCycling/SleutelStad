export const version=1, origin=-12, depth=20, demoSeeds=['TUIN-01','PLEIN-02'];
const lanes=[-4.1,0,4.1];
export function normalizeSeed(raw){const c=String(raw).toUpperCase().trim();if(!/^[A-Z0-9][A-Z0-9-]{0,15}$/.test(c))throw Error('Gebruik 1–16 letters, cijfers of streepjes.');return c;}
function hash(s){let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;return n>>>0;}
export function generate(seed,index,rules=version){
 const c=normalizeSeed(seed);if(!Number.isSafeInteger(index)||index<0||index>10000)throw Error('Onbekend stadsdeel.');
 const pick=(key,len)=>hash(Math.min(2,rules)+'|'+c+'|'+key)%len, border=i=>i===0?0:lanes[pick('grens:'+i,3)];
 const entry=border(index),exit=border(index+1);
 const variant=(index===0&&c===demoSeeds[0])?'tuin':(index===0&&c===demoSeeds[1])?'passage':['tuin','passage','hof'][pick('type:'+index,3)];
 const side=variant==='tuin'?-1:variant==='passage'?1:pick('kant:'+index,2)?1:-1;
 const mid=side*4.1, z=origin-depth*index;
 const path=[[entry,z],[entry,z-3],[mid,z-3],[mid,z-14],[exit,z-14],[exit,z-depth]].filter((q,i,a)=>i===0||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]);
 const houses=Array.from({length:6},(_,i)=>({id:'W'+index+'-'+i,facade:pick('gevel:'+index+':'+i,5),roof:pick('dak:'+index+':'+i,3),floors:1+pick('etage:'+index+':'+i,3),door:pick('deur:'+index+':'+i,4)}));
 return {version:rules,index,variant,side,z,entry,exit,path,houses,links:path.slice(1).map((_,i)=>[i,i+1])};
}
export function chunkIndex(z){return Math.max(0,Math.min(10000,Math.floor((origin-z)/depth)));}
export function loadedIndexes(z,gate,rules=version){
 if(!gate)return rules>=2?[0,1]:[0];
 const i=chunkIndex(z);
 return (rules>=2?[i-1,i,i+1,i+2]:[i-1,i,i+1]).filter(j=>j>=0&&j<=10000);
}
const rnd=x=>Math.round(x*100)/100;
export function shortSave(seed,p,rules=version){
 return JSON.stringify({v:rules,c:normalizeSeed(seed),p:[rnd(p.x),rnd(p.z),rnd(p.floor),rnd(p.yaw)],k:p.key?1:0,g:p.gate?1:0});
}
export function loadSave(text,seed,rules=version){
 try{const o=JSON.parse(text);if(!o||o.v!==rules||o.c!==normalizeSeed(seed)||!Array.isArray(o.p)||o.p.length!==4||!o.p.every(Number.isFinite)||![0,1].includes(o.k)||![0,1].includes(o.g))return null;
 const [x,z,floor,yaw]=o.p;if((rules===4?(x< -8||x>25.2):Math.abs(x)>8)||z>10||z<origin-depth*10001||floor<0||floor>3||(!o.g&&z<-11.24))return null;
 return {x,z,floor,yaw,key:!!o.k,gate:!!o.g};
 }catch{return null;}
}
export function walkHeight(x,z,current){
 if(x>-5&&x<-3.1&&z<=-2&&z>=-7.15)return Math.min(3,(-2-z)*3/5.15);
 if(x>3.1&&x<5&&z<=-2&&z>=-7.15)return Math.min(3,(-2-z)*3/5.15);
 if(current>2.65&&z<-7.15&&z>-9.55&&Math.abs(x)<5.5)return 3;
 return 0;
}
