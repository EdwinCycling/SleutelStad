# Vragenbank voor groep 6–8

De basisset van 71 blijft herkenbaar aan de bestaande vraag-ID's. De uitbreiding voegt 929 vast geadresseerde vraagrecords toe, dus 1.000 standaardvragen in totaal. Eigen vragen van docenten komen daar bovenop. De `bank1-`-ID is een inhoudelijke sleutel, geen volgnummer. Vragen krijgen **vak**, **niveau** (1–3) en **denkwerk** (herkennen, toepassen of redeneren). Niveau en denkwerk zijn verschillende velden: ook een makkelijke vraag kan de leerling laten redeneren.

| Vak | Niveau 1 | Niveau 2 | Niveau 3 | Totaal |
| --- | ---: | ---: | ---: | ---: |
| Aardrijkskunde | 48 | 48 | 47 | 143 |
| Rekenen | 48 | 47 | 48 | 143 |
| Taal | 48 | 48 | 47 | 143 |
| Geschiedenis | 48 | 47 | 48 | 143 |
| Kaartlezen | 47 | 48 | 48 | 143 |
| Natuur & techniek | 48 | 48 | 47 | 143 |
| Algemene kennis | 47 | 47 | 48 | 142 |
| **Totaal** | **334** | **333** | **333** | **1.000** |

Een rekensjabloon is één bankrecord. Het bevat toegestane operandbereiken, de bewerking en de tekst met tokens. Het speelbare voorbeeld wordt op de server gemaakt en bij de toewijzing vastgelegd. Met dezelfde toewijzing kan een leerling dus de pagina herladen zonder andere getallen of een ander antwoord te krijgen. Een latere speelsessie kan uit een andere opgave en een ander getallenpaar putten. De tafels tot 10 hebben bewust een eindig aantal oefenparen. De rekenopgaven in de nieuwe set variëren van losse tafels tot uitgeschreven vragen met afstanden, geld, breuken, procenten en oppervlak.

## Bronnen en keuzes

- [SLO – Ruimte, kerndoel 50](https://www.slo.nl/thema/meer/tule/orientatie-jezelf-wereld/kerndoel-50/): inspiratie voor kaart/atlas, Nederland, Europa en de wereld. De vragen zijn zelfgeschreven en niet door SLO goedgekeurd.
- [SLO – Meten en meetkunde, groep 7/8](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-32/?mode=groepen-78-leerling) en [rekenen, kerndoel 28](https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-28/): schaal, meten, schatten en oefenen in contexten. De kaartvragen gebruiken ook de interactieve rasterkaart van Sleutelstad.
- [Natural Earth – Populated Places 1:10m 5.1.2](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/), [publiek domein](https://www.naturalearthdata.com/about/terms-of-use/): geselecteerde stads- en landcodes en stadspunten in `question-bank-cities.mjs`, met Nederlandse labels, afgerond op drie decimalen. De hemelsbrede afstand gebruikt grootcirkelafstand tussen die stadspunten. De vraag vermeldt expliciet **hemelsbreed**, niet reisafstand. Schatten gebeurt met meerkeuzeopties; de uitleg geeft een afgeronde afstand.
- [Woordenlijst Nederlandse Taal](https://woordenlijst.org/): naslag voor spelling en woordvormen. Teksten en scenario's zijn voor Sleutelstad geschreven.
- [Canon van Nederland](https://www.canonvannederland.nl/nl/faq): thema's en vensters voor 8–12 jaar. Bronpuzzels gaan ook over wat een foto, dagboek, document of voorwerp juist níét bewijst. De voorbeeldsituaties zijn zelfgeschreven, niet geciteerd alsof het echte documenten zijn.
- [SLO – Natuur en techniek, kerndoel 45](https://www.slo.nl/thema/meer/tule/orientatie-jezelf-wereld/kerndoel-45/) en [kerndoel 46](https://www.slo.nl/thema/meer/tule/orientatie-jezelf-wereld/kerndoel-46/): inspiratie voor ontwerpkeuzes, natuurverschijnselen en eenvoudig onderzoek. [Netwerk Mediawijsheid](https://netwerkmediawijsheid.nl/verslag-kennissessie-nieuws-en-publiekswijsheid-in-dialoog-met-je-publiek/) gebruikte voorbeelden voor het oefenen met bronnen onderscheiden in Algemene kennis.

Beheer: houd de modules in `school/`. Verander bij tekstcorrecties niet de ID; voeg een nieuwe ID toe als het leerdoel of de oplossing wezenlijk verandert. Gebruik `node --test school/question-bank.test.mjs` vóór een import. Die test controleert de verdeling, deterministische output, unieke ID's, aanvaardbare antwoordvormen, servervarianten en afstandsdefinitie.

## Rekenen op maat

In de leswizard kan de docent naast de gewone vragenbank ook **Rekenen op maat**
kiezen. Selecteer één of meer rekentypen, stel per type niveau en getallenbereik
in en kies het aantal sommen (maximaal twaalf per leerling). Bij optellen en
aftrekken is het maximum 2–5 getallen; het gemengde type bevat beide tekens en
heeft dus minimaal drie getallen. Elk gekozen type komt minstens één keer terug.

De server genereert de sommen bij het aanvragen van een les en bewaart de
gekozen instellingen en de persoonlijke vragenset via de bestaande schoolopslag.
Verversing en hervatten veranderen de sommen niet. Bij een volgende les hebben
niet eerder getoonde sommen voorrang. Een heel smal bereik, zoals één tafel met
een paar factoren, is eindig: kies een ruimer bereik of minder vragen als er
onvoldoende verschillende sommen zijn. Antwoordsleutels blijven op de server.

De Firebase-emulatortest controleert de rekentypen en instellingen in het
lesdocument, de toegewezen sommen en voortgang in de leerlingaanvraag, en dat
de browser het opgeslagen document met antwoorden niet direct kan lezen.
