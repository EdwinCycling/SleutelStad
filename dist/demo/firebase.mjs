const endpoint='/.netlify/functions/demo-yard';
let clientPromise;
export async function demoAuth(){
 if(!clientPromise)clientPromise=(async()=>{
  const status=await fetch(endpoint+'?config=1',{cache:'no-store'}).then(r=>r.json());
  if(!status.configured)throw Error(status.error||'De privé-demo is nog niet ingericht.');
  const [appSdk,authSdk]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js')
  ]);
  const app=appSdk.initializeApp(status.publicConfig,'sleutelstad-private-demo');
  return {status,auth:authSdk.getAuth(app),authSdk};
 })();
 return clientPromise;
}
export async function demoToken(){
 const {auth}=await demoAuth();
 await auth.authStateReady();
 if(!auth.currentUser)throw Error('Meld eerst aan met het goedgekeurde Google-account.');
 return auth.currentUser.getIdToken();
}
export async function demoSignIn(){
 const {auth,authSdk}=await demoAuth();
 const provider=new authSdk.GoogleAuthProvider();
 provider.setCustomParameters({prompt:'select_account'});
 return authSdk.signInWithPopup(auth,provider);
}
export async function demoSignOut(){const {auth,authSdk}=await demoAuth();return authSdk.signOut(auth);}
export async function demoUser(){const {auth}=await demoAuth();return auth.currentUser;}
export async function demoRequest({student='noor',visit=false,operation,state,rev}={}){
 const token=await demoToken();
 const q=new URLSearchParams({student});if(visit)q.set('visit',visit);
 const response=await fetch(endpoint+'?'+q,{cache:'no-store',headers:{authorization:'Bearer '+token,...(operation?{'content-type':'application/json'}:{})},...(operation?{method:'POST',body:JSON.stringify({student,rev,operation,state})}:{})});
 const result=await response.json();if(!response.ok)throw Error(result.error||'De privé-demo is nu niet beschikbaar.');return result;
}
export async function demoGallery(student){
 const token=await demoToken(),response=await fetch(endpoint+'?gallery=1&student='+encodeURIComponent(student),{cache:'no-store',headers:{authorization:'Bearer '+token}});
 const result=await response.json();if(!response.ok)throw Error(result.error||'De Klaswijk is nu niet beschikbaar.');return result;
}
