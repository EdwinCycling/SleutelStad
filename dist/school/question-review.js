export function reviewGesture(dx,dy){
 const x=Math.abs(dx),y=Math.abs(dy);
 if(x>=64&&x>1.3*y)return dx<0?'off':'on';
 if(dy>=72&&y>1.3*x)return 'edit';
 return '';
}
export function questionAnswers(q){
 const keys=q.key||[];
 if(q.variant)return ['Wisselende getallen: het juiste antwoord wordt per beurt berekend.'];
 if(q.type==='truth')return keys.map(k=>String(k)==='0'?'Waar':'Niet waar');
 if(q.type==='match')return q.choices||[];
 if(['choice','multi','order'].includes(q.type))return keys.map(k=>q.choices?.[Number(k)]??k);
 return keys;
}
