# De Vlieger · lokale docentdemo

Sleutelstad zelf had nog geen schoolgegevenskoppeling. Er stond een aparte Firestore-regelproef; de oude SS2-lesroute is een overdraagbare code met browseropslag. De schooldienst gebruikt nu Firestore via een echte, geïsoleerde emulator. Er gaat niets naar de gehoste Spark-omgeving en niets naar lokale browseropslag voor leerlingen, groepen, vragen, lesruns, toestemmingen of resultaten. Het speltegoed en de bouwplaats van gewone lokale spelers vallen niet onder deze databasewijziging.

## Start
Node 24, Java 21 en de officiële Firestore-emulator v1.22.0. Zet `FIRESTORE_EMULATOR_JAR` op de jar, start `node school/run.mjs` en open **http://127.0.0.1:18770/school/**. De launcher start ook de Firestore-emulator, op loopback, en maakt na writes een herstelkopie in zijn eigen backupmap. Stop de launcher netjes als je de laatste kopie nodig hebt. Geen secrets of echte leerlinggegevens.

- Schoolcode: **VLIEGER**. Fictieve namen: **Juf Mara**, **Meester Ben**, **Noor**, **Sam**, **Yara**, **Milo**.
- Open docent en leerling in afzonderlijke browserprofielen of vensters waarvan één incognito. Juf Mara kan groepen, docenten, leerlingen en vragen aanmaken/wijzigen. Eén leerling en één docent kunnen meerdere groepskoppelingen hebben.
- Docent opent een les en keurt leerlingtoegang goed. De tijdelijke zescijferige code komt alleen bij de bevoegde docent, verloopt na vijf minuten, is na vijf foute pogingen niet bruikbaar en kan maar één keer worden gebruikt. De server bepaalt start/eindtijd, hints, volgorde en score. Dit is **geen echte MFA**: een fictieve naam, gedeelde schoolcode en docentgoedkeuring zijn niet geschikt voor echte gebruikers of een openbare test.
- De standaardbank heeft **1.000 vragen voor groep 6–8**, over zeven categorieën, drie moeilijkheidsgraden en drie diepteniveaus. Elke vraag heeft een eigen ID. Bestaande scholen kunnen de standaardbank vanuit de Vragenbank eenmalig aanvullen. Eigen vragen, lopende lessen en oude scores blijven staan.
- Een vaste les bevat 1–12 vragen. Voor afwisseling kiest de docent een bredere verzameling van maximaal 100 en een aantal vragen per leerling. De server kiest voor die leerling bij voorkeur niet eerder geziene vragen, of anders de langst geleden gebruikte. Rekensjablonen krijgen nieuwe geldige getallen zolang er combinaties over zijn. Getallen, uitleg, score en voortgang veranderen niet door herladen. Beantwoord de vraag in de browser, maar beoordeel hem altijd op de server.

- Het leerlingenscherm kan zelfstandig beantwoorden, of de opdracht aan de echte locatie in de stad openen; de schooldienst blijft de bron van de vragen en speeltijd.

## Architectuur en grenzen
De schoolkern bewaart groepen, rechten en lesdefinities. Firestore bewaart de vragenbank in documenten van maximaal 80 vragen en lesaanvragen met momentopnamen apart in documenten van maximaal 25 aanvragen. De eerste wijziging migreert oude inline gegevens zonder historische IDs te wijzigen. Revisievoorwaarden voorkomen overschrijven door gelijktijdige wijzigingen. Directe toegang vanuit de leerlingbrowser tot antwoordsleutels is uitgeschakeld. De lokale server luistert alleen op 127.0.0.1, staat dezelfde origin toe en geeft een HttpOnly-testcookie uit. Het gewone spel houdt zijn bestaande opslag. De openbare Netlify-versie mag de wachtwoordloze school niet draaien. Werkelijke Firebase-identiteiten en rechten zijn een aparte proef; vóór uitrol naar een echte school zijn hosted acceptatie, bewaartermijnen en een nieuwe beveiligingsbeoordeling nodig.


## Test
`FIRESTORE_EMULATOR_JAR=… bash school/test-emulator.sh` test Firestore en serverrechten zonder een extern project. Voeg `CHROMIUM_PATH=…` toe voor de docent-/leerlingroute in twee afzonderlijke browsersessies. Op een lege emulator toont `python tooling/verify-vragenbank.py <chrome> <bewijsmap>` de bank, filters en wisselende vragen door de browserroute. De gewone `node --test` draait de catalogus- en speltests zonder emulator.

## De voordeur van Sleutelstad

`/school/` is de schoolneutrale uitleg met vier originele illustraties: stad, leren, ontdekken en bouwen. De schoolcode staat op `/school/inloggen.html`; pas na aanmelding opent `/school/mijn-school.html`. Daar toont de app de schoolnaam uit de sessierespons. De Vlieger is de enige geconfigureerde testschool. De afzonderlijke pagina's zijn geen uitrol of echte multischool-authenticatie.

## Leerlingvoortgang voor docenten

Onder **Voortgang** filtert de hoofddocent op leerling, schoolgroep, les en datum. Een docent ziet alleen lessen uit eigen groepen waarvoor de leerling **nu ook** een groepskoppeling heeft. Die beperking geldt ook op de server voor CSV en PDF. De uitdraai bevat uitslagen, gemeten pogingen en hintgebruik, een verdeling naar vak/niveau/vraagvorm en een voorstel voor een volgende oefening. Er is geen vergelijking met klasgenoten. De app bewaart geen ruwe leerlingantwoorden voor dit verslag; alleen aantallen, aanwijzingsgebruik en tijdstempels. De toegestane lesduur is niet hetzelfde als actieve speeltijd. Oude lesresultaten zonder detailmeting worden niet als nul pogingen of nul hints uitgelegd. CSV neutraliseert formulevelden en gebruikt UTF-8 met puntkomma's. PDF is een vertrouwelijke A4-uitdraai. Het lokale lesarchief verwijdert geen eerdere resultaten om een nieuwe les te openen.

## Bronnen voor de standaardvragen

De opgaven zijn zelf geschreven. De gekozen leerinhoud voor groep 6–8 sluit aan bij SLO voor [hoofdrekenen en schatten](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-28/), [schaal en afstand](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-32/) en [topografie](https://www.slo.nl/thema/meer/tule/orientatie-jezelf-wereld/kerndoel-50/). Hemelsbrede afstandsvragen gebruiken afgeronde afstanden tussen stadscoördinaten uit [Natural Earth](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/), niet afstanden over de weg. Bij Algemene kennis sluiten vragen over betrouwbare berichten aan bij [Netwerk Mediawijsheid](https://netwerkmediawijsheid.nl/onderzoek-zelf-nepnieuws-maken/).

### Docentenkamer: les openen, volgen en bewaren

De hoofddocent beheert groepen en leden via **Groepen** en **Leerlingen & docenten**. Een docent ziet alleen de eigen groepen. **Nieuwe les voorbereiden** heeft twee stappen: groep en instellingen, daarna vragen kiezen. Een gepauzeerde les kun je vanuit **Lessen** direct hervatten. Na **Open de les** toont **Les volgen** de groepsstand, startverzoeken, scores en de antwoorden en hints van de laatste twee minuten. Pauzeren stopt de leerlingtimer op de server; hervatten gebruikt de resterende tijd, zonder nieuwe vragen of scores. Stoppen sluit de les definitief en opent het lesrapport. Excel- en PDF-exports zijn beschikbaar voor de hele les of één leerling. Gebruik voor de lokale test uitsluitend fictieve gegevens.

In de **Vragenbank** kiest de hoofddocent eerst een vak en eventueel andere filters, daarna **Kaarten beoordelen**. De kaart opent boven de lijst. Veeg naar links om uit te schakelen, naar rechts om te gebruiken of omlaag om te wijzigen. Een te korte of teruggetrokken veeg verandert niets. Knoppen voeren dezelfde acties uit.

### Como in een schoolles controleren

De havenopdracht en vier berghekken gebruiken vragen uit de gekozen les. Bij een goed antwoord krijgt alleen deze leerling in die les toegang. De steiger en de ruïne hebben daarna elk een korte kijk- en denkpuzzel in de speelwereld. De schoolserver valideert de gekozen oplossing en kent de dukaten hoogstens eenmaal toe, zonder de score voor lesvragen te wijzigen. Er is geen echte schooldata nodig voor de proef.

Voor de browserproef: draai een geïsoleerde demo-schoolserver met lege, fictieve gegevens op loopback en gebruik `python tooling/verify-como-school.py <chrome> <server-url>`. De proef maakt een rekenles, keurt de synthetische leerling goed, loopt de route in WebGL en controleert beide puzzels en voortgang na herladen. `python tooling/verify-como.py <chrome>` controleert de gewone spelvariant, inclusief de drie winkelinterieurs en de terugweg.

## De Bouwstad en Klaswijk (alleen lokale schoolproef)
Start de bestaande launcher met `SLEUTELSTAD_BOUWSTAD_FIXTURE` naar het apart geleverde, fictieve Bouwstad-bestand en `SLEUTELSTAD_BACKUP_DIR` naar een aparte herstelmap. De schooldienst luistert dan op 127.0.0.1:18773, Firestore op 127.0.0.1:8185. De openbare Netlify-versie host deze schooldienst niet. Het complete proefbouwwerk staat niet in de repo.

Log in met schoolcode VLIEGER als Noor (maker), Sam (zelfde klas) of Yara (andere klas). Noor opent **Mijn erf**; Sam opent **Bekijk erven van je klas**. Delen publiceert een momentopname, geen live wijzigingen of voorraad. De server controleert groepslidmaatschap bij zowel lijst als directe bezoeklink. Stoppen met delen trekt verdere bezoeken in; een reeds geladen weergave kan nog openstaan tot herladen. De test bewaart de compacte proefkavels in de aparte emulator; de reguliere schoollimieten zijn niet gewijzigd.
