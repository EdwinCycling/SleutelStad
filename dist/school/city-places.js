import {COMO_GATE_IDS} from '../como-layout.js';
import {parisAtelierSchoolLabel} from '../paris-layout.js';
import {parisSchoolPlaceLabel} from '../paris-districts.js';
import {parkTarget} from '../parklus-quest.js';
import {WATERLINT_HOME_LABELS} from '../waterlint-homes.js';
import {PARKLUS_STATION} from '../parklus.js';
import {WATERLINT_FINDS,WATERLINT_CHEST} from '../waterlint-hunt.js';
import {WATERLINT_STATION} from '../waterlint.js';
import {CITY_FACTORIES} from '../city-factories.js';

import {ALLEY_MISSIONS} from '../city-find-alleys.js';
import {LETTERPERS_PC,LETTERPERS_BOOK} from '../factory-route.js';
export {LETTERPERS_PC,LETTERPERS_BOOK,LETTERPERS_KEY,LETTERPERS_DOOR} from '../factory-route.js';
const finds=new Map(ALLEY_MISSIONS.map(m=>[m.id+':item',m.name+' · '+m.item]));
const standard={pc:'Bibliotheek-pc',wall:'Wandscherm',bus:'Haltebord',office:'Stadsatelier',
 telefoon:'Gevonden telefoon',home:'Lindehuis',market:'Boekenmarkt',maproom:'Kaartenhuis'};
const factories=new Map(CITY_FACTORIES.flatMap(f=>[['straat-fabriek-'+f.id,f.label+' · '+f.device],['straat-fabriek-'+f.id+'-erf',f.label+' · voorerf']]));
export function schoolPlaceLabel(id){
 if(typeof id!=='string')return null;
 if(id==='como-haven-vraag')return 'Como · Havenbord';
 if(COMO_GATE_IDS.includes(id))return 'Como · Berghek '+(COMO_GATE_IDS.indexOf(id)+1);
 if(Object.hasOwn(standard,id))return standard[id];
 if(Object.hasOwn(WATERLINT_HOME_LABELS,id))return WATERLINT_HOME_LABELS[id];
 const find=WATERLINT_FINDS.find(f=>f.id===id&&f.schoolLabel);
 if(find)return find.schoolLabel;
 if(id===WATERLINT_CHEST.id)return WATERLINT_CHEST.schoolLabel;
 const park=parkTarget(id);
 if(park?.schoolLabel)return park.schoolLabel;
 if(id===PARKLUS_STATION)return 'Parklus · parkbord';
 if(id===WATERLINT_STATION)return 'Waterlint · wijkbord';
 if(id===LETTERPERS_PC)return 'De Letterpers · oude computer';
 if(id===LETTERPERS_BOOK)return 'De Letterpers · archiefboek';
 if(finds.has(id))return finds.get(id);
 if(factories.has(id))return factories.get(id);
 const paris=parisSchoolPlaceLabel(id)??parisAtelierSchoolLabel(id);if(paris)return paris;
 if(/^straat-(?:[0-9]|1\d|2[0-4])$/.test(id))return 'Opdrachtplek in de zijstraat';
 return null;
}
export function normalizeCityVisits(values){
 const result=[];
 if(Array.isArray(values))for(const id of values){
  if(schoolPlaceLabel(id)&&!result.includes(id))result.push(id);
  if(result.length===10)break;
 }
 return result;
}
export function cityPlaceWaiting(recent,id){return normalizeCityVisits(recent).includes(id);}
export function recordCityVisit(recent,id){
 const old=normalizeCityVisits(recent);
 return schoolPlaceLabel(id)?[id,...old.filter(p=>p!==id)].slice(0,10):old;
}
