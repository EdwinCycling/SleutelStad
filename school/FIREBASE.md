# Firebase: afgeschermde schooldienst

De lokale proef op Edwin’s pc blijft fictief en kan zonder wachtwoord worden gedemonstreerd. **Firebase-modus accepteert die proefnamen nooit.** De startpagina blijft schoolneutraal.

## Wat de koppeling doet

- Google-identiteit voor docenten. Schooltoegang wordt alleen gegeven aan een vooraf gekoppelde Firebase-UID binnen de gekozen school. Een Firebase-account, e-mailadres of schoolcode op zichzelf geeft geen toegang. Leerkrachten kunnen volgens groepskoppeling alleen hun eigen groepen bedienen.
- Leerlingen krijgen geen mailbox in het systeem. De hoofddocent maakt een willekeurige leerling-ID en persoonlijke toegangscode aan. Firebase Auth gebruikt daarvoor een synthetische alias op `.invalid`. De geldige naam in het spel is een los pseudoniem. Een nieuwe kaart trekt de oude in. De leerling vraagt daarna toestemming bij de docent. De eenmalige startcode en serverklok regelen de les; dat is geen claim van formele MFA.
- Firebase ID-tokens worden op de server gecontroleerd, ook op intrekking. Een schoolselectiecookie geeft geen recht zonder een passende actieve UID/rol in Firestore. Geen browseraccess tot ruwe Firestore-documenten. Gebruik de productieversie van de regels alleen na bevestiging dat dit een apart en goed gekozen Firebase-project is.
- Groepen, rollen, kennisvragen, lesmomentopnamen, aanvragen, punten en verdiende dukaten staan in Firestore. Een afzonderlijk kavelrecord per school/leerling bewaart saldo, onderdelen, draaiing, naam en een korte bouwgeschiedenis. De server rekent aankopen en beloningen na, controleert of stukken passen en voorkomt overschrijven bij wijzigingen in twee tabbladen. De server neemt geen lokaal vrijspel-saldo over. **De gegenereerde stad is nog geen opgeslagen privéleerlingenstad**: alleen het eigen bouwwerk en de lesvoortgang worden bewaard. Verdere wijkvoortgang en wijkexpansie zijn de volgende roadmapstap.
- Bewaar geen echte gegevens in de emulator. De proefschool wordt niet automatisch naar productie gekopieerd.

## Koppelen nadat het aparte doelproject is gecontroleerd

1. Kies het bestaande aparte Firebase-testproject en controleer databasegebied, budget en wat het project al bevat. Geef de backend een eigen runtime-identiteit via Google Application Default Credentials; geen JSON-sleutel in Git, ZIP, browser of Netlify. Verleen de minimaal vereiste rechten voor serverbeheer van Auth en Firestore.
2. Zet **Google** en **e-mail/wachtwoord** als aanmeldprovider aan in dat project; de tweede is voor synthetische leerlingaliassen. Voeg alleen de bedoelde herkomst toe aan Firebase Authorized domains. Gebruik het echte web-API-key-veld en auth-domein, niet een beheercredential. Deze repository bevat geen cloudprojectgegevens.
3. Deploy de server naar een eigen HTTPS-oorsprong. Laat de huidige openbare Netlify-versie zonder schooldienst staan totdat de private koppeling getest is. Node 22+ en `npm ci --prefix school --omit=dev`. Omgevingsinstellingen:
   - `SLEUTELSTAD_FIREBASE_PROJECT`, `SLEUTELSTAD_FIREBASE_ORIGIN`, `SLEUTELSTAD_WEB_API_KEY`, `SLEUTELSTAD_FIREBASE_AUTH_DOMAIN`, optioneel `PORT`.
   - **Geen** emulatorvariabelen in cloudmodus. `node school/start-firebase.mjs` weigert onveilige combinaties. Directe browserwrites blijven dicht via `school/firestore.production.rules`.
4. De eerste docent logt met Google in, zodat de Firebase-UID bestaat. Koppel die UID expliciet vanuit de serveromgeving met `node school/provision.mjs new-school SCHOOL_ID SCHOOLCODE "Schoolnaam" FIREBASE_UID`. Voor een tweede docent: maak eerst een docentprofiel met afgesproken groepen en gebruik `link-teacher SCHOOL_ID DOCENTPROFIEL_ID FIREBASE_UID`. De hoofddocent geeft leerlingen een kaart uit vanuit **Leerlingen & docenten**.
5. Herhaal de acceptatie op het echte HTTPS-adres met uitsluitend fictieve leerlingen: twee scholen, een docentwissel, ontoegankelijke school, verlopen/intrekbare toegang, nieuwe tab en opslag na herladen/herstart. Controleer het Google-pop-updomein en dat sessiecookies `Secure`, `HttpOnly` en `SameSite` zijn. Leg afspraken over schoolprivacy, bewaartermijn, verwijderverzoeken en toegangsfouten vast vóór een echte schoolpilot. De huidige kleine-school-opslag voor vragen en lesmetadata zit in één document; voor grote vragensets eerst aparte collecties met paginering gebruiken.

## Uitgevoerde proeven versus uitrol

`bash school/test-auth-emulators.sh` (met `FIREBASE_CLI` en de officiële emulatorbestanden) voert echte Firebase Auth en Firestore lokaal uit: nagebootste Google-provider, tweede school, geen naamlogin, toegangscode, docentstart, aankopen, plaatsen, dubbel opslaan, saldo en intrekking. Een geslaagde emulatorproef betekent niet dat Google-aanmelding op het echte clouddomein of het gehoste databaseproject al getest is.
