const status=document.querySelector('#status'),plots=document.querySelector('#plots');
try {
 const response=await fetch('./api/yard-gallery',{cache:'no-store'});
 if(response.status===401)location.replace('./inloggen.html');
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'De Klaswijk is nu niet beschikbaar.');
 status.textContent=data.plots.length?'Kies een erf.':'Je klasgenoten hebben nog geen erf gedeeld.';
 for(const plot of data.plots){
  const card=document.createElement('article');card.className='card';
  const name=document.createElement('h2');name.textContent=plot.name;
  const maker=document.createElement('p');maker.textContent='Gemaakt door '+plot.player;
  const visit=document.createElement('a');visit.className='button primary';visit.href='../steenwerf.html?school=1&bezoek='+encodeURIComponent(plot.id);visit.textContent='Bezoek dit erf';
  card.append(name,maker,visit);plots.append(card);
 }
}catch(e){status.textContent=e.message;}
