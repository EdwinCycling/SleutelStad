import {demoAuth,demoSignIn,demoSignOut,demoRequest,demoGallery} from './firebase.mjs';
const $=q=>document.querySelector(q),status=$('#status'),login=$('#login'),sandbox=$('#sandbox'),select=$('#student');
function say(text,ok=false){status.textContent=text;$('#auth-dot').classList.toggle('ok',ok);}
async function loadGallery(){
 const target=$('#gallery'),line=$('#gallery-status');target.replaceChildren();line.textContent='Gedeelde testerven ophalen…';
 try{
  const {plots}=await demoGallery(select.value);
  if(!plots.length){line.textContent='Er zijn nog geen erven gedeeld in de fictieve proefklas.';return;}
  line.textContent='Gedeelde erven van jouw fictieve klasgenoten. Alleen rondkijken.';
  for(const plot of plots){const card=document.createElement('article');card.className='gallery-card';const title=document.createElement('b');title.textContent=plot.name;const owner=document.createElement('span');owner.textContent='Gemaakt door '+plot.player;const link=document.createElement('a');link.textContent='Bekijk dit erf →';link.href=`../steenwerf.html?demo=1&student=${encodeURIComponent(select.value)}&visit=${encodeURIComponent(plot.id)}`;card.append(title,owner,link);target.append(card);}
 }catch(error){line.textContent=error.message;}
}
async function showSignedIn(user){
 if(!user){sandbox.hidden=true;$('#logout').hidden=true;login.hidden=false;login.disabled=false;say('De test staat klaar. Meld aan om te controleren of jouw account toegang heeft.');return;}
 const email=user.email||'Google-account';
 try{
  await demoRequest({student:'noor'});
  sandbox.hidden=false;$('#logout').hidden=false;login.hidden=true;say(`Aangemeld als ${email}. Kies een fictieve testspeler.`,true);
  await loadGallery();
 }catch(error){sandbox.hidden=true;$('#logout').hidden=false;login.hidden=true;say(error.message,false);}
}
try{
 const {status:config,auth,authSdk}=await demoAuth();
 if(!config.configured){say('De privé-demo is nog niet ingericht. Vraag de beheerder om de Firebase webconfig en eigenaarstoegang toe te voegen.');login.disabled=true;}
 else {say('Firebase testproject gevonden. Google-aanmelding is gereed.');authSdk.onAuthStateChanged(auth,user=>void showSignedIn(user));}
}catch(error){say(error.message);login.disabled=true;}
login.addEventListener('click',async()=>{login.disabled=true;say('Google-aanmelding openen…');try{await demoSignIn();}catch(e){say(e.message);}finally{login.disabled=false;}});
$('#logout').addEventListener('click',async()=>{try{await demoSignOut();}catch(e){say(e.message);}});
$('#play').addEventListener('click',()=>location.href=`../steenwerf.html?demo=1&student=${encodeURIComponent(select.value)}`);
select.addEventListener('change',()=>void loadGallery());
$('#share').addEventListener('click',()=>void loadGallery());
$('#savefile').addEventListener('change',async event=>{
 const file=event.target.files?.[0];if(!file)return;
 if(file.size>5_000_000){$('#gallery-status').textContent='Dit bestand is groter dan 5 MB; de testdienst accepteert kleinere saves.';event.target.value='';return;}
 try{
  const state=JSON.parse(await file.text());
  if(!Array.isArray(state.pieces)||state.pieces.length!==3000)throw Error('Kies de save met precies 3.000 onderdelen.');
  const current=await demoRequest({student:select.value});
  const result=await demoRequest({student:select.value,rev:current.rev,operation:{type:'import'},state});
  $('#gallery-status').textContent=`Geladen bij ${select.options[select.selectedIndex].text}. ${result.state.pieces.length.toLocaleString('nl-NL')} onderdelen staan nu in de privé-testopslag.`;
 }catch(error){$('#gallery-status').textContent=error.message;}
 event.target.value='';
});
