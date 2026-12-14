export const LETTERPERS_PC='straat-letterpers-planning';
export const LETTERPERS_BOOK='straat-letterpers-archief';
export const LETTERPERS_KEY='letterpers-archiefsleutel';
export const LETTERPERS_DOOR='letterpers-archiefdeur';
export const LETTERPERS_KEY_CASE='fabriek-drukkerij-planning';
export function letterpersRoute(p){
 const wallA=p.front+2.35, wallB=p.front+4.65, doorX=p.left+6.6;
 const walls=[
  {x:p.x,z:wallA,width:p.width-3.1}, // open at both ends: a loop around the sorting room
  {x:(p.left+doorX-.76)/2,z:wallB,width:doorX-.76-p.left},
  {x:(doorX+.76+p.right)/2,z:wallB,width:p.right-doorX-.76}
 ];
 const station=(id,label,x,z,title,subject,level,brief,answers,correct,hint,explanation)=>({
  id:'straat-letterpers-'+id,label,screen:'De Letterpers · '+label,x,z,back:'Terug naar De Letterpers',
  case:{id:'fabriek-drukkerij-'+id,title,subject,level,reward:level*10,brief,answers,correct,hint,explanation}
 });
 return {
  walls,door:{id:LETTERPERS_DOOR,x:doorX,z:wallB},key:{id:LETTERPERS_KEY,x:p.left+4.7,z:p.front+3.46},
  stations:[
   station('planning','oude computer',p.left+2.52,p.front+3.22,'De laatste drukronde','Rekenen',2,
    'De drukker maakt vier stapels van 15 folders. Hij legt er acht apart. Hoeveel folders blijven over?',
    ['48','52','68'],1,'Bereken eerst vier keer 15.','Vier keer 15 is 60. Na het wegnemen van 8 blijven er 52 over. De archiefsleutel ligt naast de computer.'),
   station('archief','archiefboek',p.left+6.72,p.front+5.88,'Van idee naar krant','Taal',2,
    'Welke volgorde past bij het maken van een krant?',['Drukken → nakijken → schrijven','Nakijken → drukken → schrijven','Schrijven → nakijken → drukken'],
    2,'Voordat je drukt, controleer je de tekst.','Je schrijft de tekst, kijkt hem na en drukt hem daarna.')
  ]
 };
}
export function factoryRouteActions(route,state){
 if(!route||state?.letterpers==='open')return [];
 return (state?.letterpers==='ready'||state?.letterpers!=='key'&&state?.cityCases?.includes(LETTERPERS_KEY_CASE))?[route.door,route.key]:[route.door];
}
export function useFactoryRoute(route,state,id){
 if(!factoryRouteActions(route,state).some(a=>a.id===id))return null;
 if(id===route.key.id){state.letterpers='key';return 'key';}
 if(state.letterpers!=='key')return 'locked';
 state.letterpers='open';return 'open';
}
