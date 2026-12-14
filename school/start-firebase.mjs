import {schoolServer} from './server.mjs';
import {createFirebaseSchool} from './firebase.mjs';
const firebase=createFirebaseSchool();
const port=Number(process.env.PORT||new URL(firebase.config.origin).port||18770);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Ongeldige serverpoort.');
schoolServer({firebase}).listen(port,firebase.config.emulated?'127.0.0.1':'0.0.0.0',()=>console.log('Sleutelstad: Firebase-schooldienst gestart.'));
