const profiles=[
 ['Papierplein','#b16c58','rol',4,5],['Dradenhof','#767f92','spool',6,3],
 ['Spaakstraat','#5f7c74','wheel',3,6],['Kleihof','#a57251','pot',5,4],
 ['Klokkenwerf','#8a8064','dial',4,6],['Cacaohof','#957159','crate',5,5],
 ['Lichtplein','#a38449','lamp',2,7],['Papierpad','#948066','rol',4,7],
 ['Radioerf','#6c8190','dial',3,5],['Houtplein','#7c8a67','wood',5,6]
];
export function factoryYard(p){
 const i=(p.index-3)/4,[name,color,prop,n,each]=profiles[i];
 const side=p.doorX-p.left>p.right-p.doorX?-1:1;
 const x=p.doorX+side*Math.min(2.35,(p.right-p.left)*.32),z=p.front-1.42;
 const label='erfopdracht',subject='Rekenen',answer=n*each,correct=i%3,answers=[answer-n,answer+each];answers.splice(correct,0,answer);
 return {name,color,prop,x,z,side,station:{id:'straat-fabriek-'+p.id+'-erf',label,screen:p.label+' · '+name,x,z,
  back:'Terug naar het voorerf',case:{id:'fabriek-'+p.id+'-erf',title:'Klaar voor vertrek',subject,level:1,reward:10,
   brief:`Op het ${name} staan ${n} bakken klaar. In elke bak gaan ${each} onderdelen. Hoeveel onderdelen gaan er in alle bakken samen?`,
   answers,correct,hint:'Tel gelijke groepjes bij elkaar op.',explanation:`${n} groepjes van ${each} zijn samen ${answer} onderdelen.`}}};
}
