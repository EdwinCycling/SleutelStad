// Shared catalogue: lesson form and server agree on the available controls.
export const mathTypes=Object.freeze({
 add:['Optellen',100,'Termen'],subtract:['Aftrekken',100,'Termen'],mixed:['Optellen én aftrekken',100,'Termen'],
 multiply:['Vermenigvuldigen',20,'Factoren'],divide:['Delen zonder rest',20,'Deler en uitkomst'],
 fraction:['Breuken',30,'Groepen per noemer'],decimal:['Kommagetallen',50,'Getallen'],
 tables:['Tafels',10,'Tafel kiezen'],money:['Geld',50,'Bedrag in euro’s'],
 time:['Tijd',60,'Duur in minuten'],measure:['Meten en omrekenen',30,'Te meten getal'],
 percent:['Procenten',20,'Bundels van 20 / 100']
});
export const withTerms=id=>['add','subtract','mixed'].includes(id);
export const minimumTerms=id=>id==='mixed'?3:2;
export const maxMathValue=id=>id==='tables'?20:id==='time'?180:10000;
export const suggestedMathMax=(id,level)=>[
 mathTypes[id][1],
 Math.min(maxMathValue(id),mathTypes[id][1]*2),
 Math.min(maxMathValue(id),mathTypes[id][1]*5),
][level-1];
