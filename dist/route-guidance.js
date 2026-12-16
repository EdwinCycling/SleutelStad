import {quarterKeeper} from './bouwdoos-wijken.js';
import {cityShopParts} from "./steenwerf-core.js";
export function shouldNudgeCityShop({streetRoute, rewardDone, completedCount}) {
  return streetRoute === true && rewardDone === true && completedCount === 1;
}

export function streetShopNudge(amount = 12) {
  return `Je hebt ${amount} dukaten verdiend. Druk op R voor de radar en vind De Bouwdoos. Of speel verder met de opdrachten.`;
}

export function canOpenDevPrototypes(location) {
  return ['localhost','127.0.0.1','[::1]','::1'].includes(location.hostname) &&
    new URLSearchParams(location.search).get('proeven') === '1';
}

// Existing city saves and existing yards never get routed into onboarding.
export function shouldStartAtYard({wallet, resume=false, skip=false}={}) {
  if(skip||resume)return false;
  if(wallet?.playerName)return wallet.firstIntroDone!==true;
  return !wallet?.parcel?.entryGateId &&
    !wallet?.jobDone && !wallet?.cityRewardDone && !wallet?.pieces?.length;
}

export function portalTravel({save=()=>true,open=()=>{},schedule=f=>setTimeout(f,1080),reduce=()=>false,navigate}) {
  let travelling=false;
  return href=>{
    if(travelling||!save())return false;
    travelling=true;
    if(reduce())navigate(href);
    else {open();schedule(()=>navigate(href));}
    return true;
  };
}

export function shopAdvice(topic,state,{canBuy=false}={}) {
  const say=(text,items=[])=>({text,items});
  const owned=state.stock??{};
  if(topic==='home')return say('Stap in de Erfpoort. Je komt bij je eigen poort uit. Vanaf je erf brengt de andere capsule je terug naar deze winkel.');
  if(topic==='how'){
    const paths=owned['erf-klinkers']??0;
    if(paths>0)return say(`Je hebt thuis nog ${paths===1?'1 stuk klinkerpad':paths+' stukken klinkerpad'}. Leg die eerst. Daar hoef je niks voor te kopen.`);
    if(owned['vloer-vlonder']>0)return say('Je hebt al houten vloeren. Kies er thuis eentje uit je voorraad en klik op de grond.');
    if(state.pieces?.length)return say('Er staat al iets op je erf! Kies thuis een onderdeel uit je voorraad om verder te bouwen.');
    return say('Kies thuis een onderdeel uit je voorraad en klik op de grond. Met de pijlen op het scherm draai je het eerst goed.');
  }
  if(!canBuy)return say('Voor je hier iets koopt, mag je eerst een stadsopdracht doen. Je kunt ondertussen gratis bouwen met wat je al hebt.');
  const wanted=['plantenbak','bank','erf-klinkers','kb-raam','erf-stoel','kb-vloer'];
  const rank=id=>wanted.includes(id)?wanted.indexOf(id):wanted.length;
  const candidates=cityShopParts({...state,pieces:state.pieces??[],stock:owned})
    .filter(x=>x.part.price<=state.balance&&x.stock<99&&!x.stock&&!x.placed)
    .sort((a,b)=>rank(a.part.id)-rank(b.part.id)||a.part.price-b.part.price);
  const items=candidates.slice(0,2).map(({part})=>({id:part.id,label:part.label,price:part.price}));
  const format=item=>item.label.toLowerCase()+' ('+item.price+' dukaten)';
  return items.length?say('Met '+state.balance+' dukaten kun je bijvoorbeeld kiezen uit: '+items.map(format).join(' of ')+'.',items)
    :say('Ik zie nu niets nieuws dat binnen je saldo past. Kijk wat je thuis al hebt of verdien dukaten met een stadsopdracht.');
}

const shopFamily=Object.freeze({
  'werf':['Fien','Hoi, ik ben Fien. Wil je iets maken?'],
  'como-werf':['Sofia','Ciao! Ik help je kiezen wat op jouw erf past.'],
  'steenwerf-halles':['Lou','Bonjour! Even kijken wat er in je bouwdoos zit?'],
  'steenwerf-marais':['Camille','Welkom! Zelfs een klein hoekje kan iets bijzonders worden.'],
  'steenwerf-montmartre':['Zoé','Ik hou van een beetje kleur. Wat wil jij maken?'],
  'steenwerf-canal':['Remy','Welkom aan de kade! Heb je thuis al een pad?'],
  'steenwerf-ateliers':['Jules','Kom binnen. Ik denk graag met je mee over je volgende bouwwerk.'],
  'steenwerf-luxembourg':['Nina','Welkom! Ga je iets met groen doen, of heb je een ander idee?'],
  'bouwdoos-tramremise':['Bram','Goed dat je er bent. Zal ik meedenken met je bouwplan?'],
  'bouwdoos-waterlint':['Mila','Welkom aan het water. Wat mist er nog op jouw erf?'],
  'bouwdoos-parklus':['Roos','Hoi! Ik vind het leuk om een klein beetje groen toe te voegen. En jij?']
});
export function shopkeeperFor(id) {
  if(!Object.hasOwn(shopFamily,id))return quarterKeeper(id);
  const [first,greeting]=shopFamily[id];
  return {name:first+' Bouwer',greeting};
}
