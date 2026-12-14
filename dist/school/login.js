const form=document.querySelector('[data-form="sign-in"]');
const notice=document.querySelector('#notice'),role=form.elements.role;
let config=null,google=null;
const tell=text=>{notice.textContent=text;notice.hidden=false;};
function roleLabels(){
 const pupil=role.value==='student';
 document.querySelector('#pupil-credentials').hidden=!pupil;
 document.querySelector('#teacher-google').hidden=pupil;
 for(const n of ['alias','access']){form.elements[n].disabled=!pupil;form.elements[n].required=pupil;}
 form.querySelector('button').firstChild.textContent=pupil?'Verder ':'Verder met Google ';
}
role.addEventListener('change',roleLabels);
async function googleLogin(){
 if(!google){
  const [app,auth]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js')
  ]);
  const g=auth.initializeAuth(app.initializeApp(config.firebase),{
   persistence:auth.inMemoryPersistence,popupRedirectResolver:auth.browserPopupRedirectResolver
  });
  if(config.authEmulator)auth.connectAuthEmulator(g,config.authEmulator,{disableWarnings:true});
  google={auth,g};
 }
 const provider=new google.auth.GoogleAuthProvider();
 provider.setCustomParameters({prompt:'select_account'});
 const result=await google.auth.signInWithPopup(google.g,provider);
 const idToken=await result.user.getIdToken();
 await google.auth.signOut(google.g);
 return idToken;
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 const body=Object.fromEntries(new FormData(form)),button=e.submitter;
 button.disabled=true;notice.hidden=true;
 try{
  if(config?.mode==='firebase'){
   body.method=body.role==='student'?'student':'teacher';
   if(body.method==='teacher')body.idToken=await googleLogin();
   delete body.role;
  }else if(config?.mode!=='demo')throw Error('De schooldienst staat niet aan.');
  const response=await fetch('./api/sign-in',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Inloggen lukte niet.');
  if(config.mode==='demo'&&!result.school&&body.code.trim().toLowerCase()==='vlieger'){
   try{sessionStorage.setItem('ss-school-caption','Basisschool De Vlieger');}catch{}
  }
  location.assign('./mijn-school.html');
 }catch(e){tell(e.code?.startsWith('auth/')?'Aanmelden met Google is niet voltooid. Probeer opnieuw.':e.message==='Failed to fetch'?'De schooldienst staat niet aan.':e.message);button.disabled=false;}
});
try{
 const response=await fetch('./api/config',{cache:'no-store'});
 // Compatibility with a running local demo from the previous release only.
 config=response.status===405&&['127.0.0.1','localhost'].includes(location.hostname)?{mode:'demo'}:await response.json();
 if(!['demo','firebase'].includes(config.mode))throw Error('Onbekende aanmeldmethode.');
 if(config.mode==='firebase'){
  document.querySelector('#demo-name').hidden=true;form.elements.name.disabled=true;
  document.querySelector('#firebase-login').hidden=false;roleLabels();
  document.querySelector('.login-card>p:nth-of-type(2)').textContent='Gebruik de schoolcode. Meld je daarna aan met Google als docent of met je eigen leerlingcode.';
 }else document.querySelector('.try-school').hidden=false;
 form.hidden=false;document.querySelector('#login-loading').hidden=true;
}catch{document.querySelector('#login-loading').textContent='De schooldienst is niet bereikbaar. Probeer de pagina later opnieuw.';}
