const styles=[
 {key:'licht-baksteen',roof:'plat',wall:'#c0b09b',top:'#ded9c8',frame:'#374a4b',accent:'#755c46',cladding:'brick'},
 {key:'verticale-latten',roof:'verspringend',wall:'#af9175',top:'#d9d3c4',frame:'#3f4746',accent:'#806953',cladding:'wood'},
 {key:'kubus-met-loggia',roof:'loggia',wall:'#e3dbca',top:'#ebe6d9',frame:'#3e5055',accent:'#475e60',cladding:'smooth'},
 {key:'donkere-baksteen',roof:'plat',wall:'#9f796b',top:'#d1c5b2',frame:'#39464a',accent:'#655746',cladding:'brick'}
];
export const MODERN_HOUSE_KIT=Object.freeze(styles.map(style=>Object.freeze(style)));
export function modernHouseDesign(p){
 if(p.architecture!=='modern'||!Number.isInteger(p.modernSlot))return null;
 const n=p.modernSlot;
 const design=MODERN_HOUSE_KIT[n%MODERN_HOUSE_KIT.length];
 return {...design,levels:p.floors,mirror:n%2?-1:1,width:p.parcelWidth,depth:p.parcelDepth};
}
