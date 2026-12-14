import {catalog,filter,families} from './catalogus-data.js';
const $=q=>document.querySelector(q),grid=$('#grid'),family=$('#familie'),query=$('#zoek');
const unknown='Nog niet geverifieerd';
function el(type,text,parent){
 const x=document.createElement(type);x.textContent=text;parent.append(x);return x;
}
function image(o,parent){
 const img=el('img','',parent);img.src=o.preview;img.alt='';img.loading='lazy';
}
function detail(o,data){
 const a=$('article');a.replaceChildren();image(o,a);
 const div=el('div','',a);el('small',o.id+'　/　v'+o.version,div);
 el('h2',o.name,div);const dl=el('dl','',div);
 const row=(k,v)=>{el('dt',k,dl);el('dd',v,dl)};
 const vec=arr=>arr.map(n=>+n.toFixed(3)).join(' × ');
 row('Breedte × hoogte × diepte',vec(o.bounds.size)+' m'+(o.generator?' · schatting bij zaad 17':' · Lite'));
 row('Assen en nulpunt','+Y omhoog · +Z voor volgens projectafspraak. Lokale oorsprong (0, 0, 0). Minimum XYZ vanaf dit punt in m: '+vec(o.bounds.min));
 row('Aansluitpunten · XYZ in m',o.sockets?Object.entries(o.sockets).map(([k,s])=>k+' ('+s.position.join(', ')+')').join(' · '):unknown);
 row('Botsing',!o.collision?unknown:o.collision.type==='decor'?'Decor in de straatproef':o.collision.type+' · zie bronindex voor maten');
 row('Visuele controle',o.qa);
 for(const [level,v] of Object.entries(o.variants)){
  row(level==='lite'?'Lite':'Detail',v.path+' · '+v.triangles+' driehoeken · '+v.bytes+' bytes'+(!v.original?' · bronexport niet bevestigd':''));
 }
 row('Bron en bouwscript',o.source+' · '+o.script+(o.generator?' · parts("'+o.id+'", 17)':''));
 if(o.rig){
  row('Skelet',o.rig.id+' · '+o.rig.bones.length+' botten');
  row('Bewegingen',o.rig.clips.map(c=>c.name+' ('+c.duration.toFixed(2)+' s)').join(' · '));
  row('Verwisselbaar',o.rig.slots.filter(k=>k!=='Huid').join(', '));
 }
 row('Bronbundel in Library',o.bundle||data.bundle);
 $('dialog').showModal();$('dialog').scrollTop=0;
}
try{
 const data=await catalog();
 for(const [id,label] of Object.entries(families))family.add(new Option(label,id));
 function update(){
  const list=filter(data.items,query.value,family.value);
  $('#telling').textContent=list.length+' van '+data.items.length+' onderdelen';
  grid.replaceChildren();
  if(!list.length)el('p','Geen resultaat. Wis de zoekterm of kies een andere familie.',grid);
  for(const o of list){
   const b=el('button','',grid);image(o,b);el('small',families[o.family],b);el('b',o.name,b);
   b.onclick=()=>detail(o,data);
  }
 }
 query.oninput=family.onchange=update;update();
}catch{$('#telling').textContent='Catalogus niet geladen. Vernieuw de pagina.'}
