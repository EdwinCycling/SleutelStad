# Bouwcatalogus Sleutelstad

De gedeelde index is `dist/catalogus/index.json`. De pagina toont 46 onderdelen, inclusief procedureel groen en dieren. Detail en Lite zijn varianten van dezelfde bouwsteen. De bewerkbare bronnen, bouwscripts en afhankelijkheden zitten apart in Sleutelstad-Bronnen-1.0.0.zip. Open vanuit de thuispagina de bouwcatalogus of loop de routes Geveltuinen en Marktsteeg.

## Nieuw onderdeel of verbetering

1. Voeg het onderdeel als nieuwe stabiele ID toe aan `tooling/catalogus.py`. Registreer familie, bron, spelasset of generator, preview, werkelijke afmetingen, lokale oorsprong, aansluitpunten en botsingsgegevens. Afmetingen en aansluitpunten staan in meters, +Y omhoog en +Z vooruit in het spel. Markeer ontbrekende gegevens als ongeverifieerd.
2. Geef gewijzigde onderdelen een nieuwe versie. Houd oorsprong, afmetingen, botsing en aansluitpunten gelijk bij visuele vervanging; controleer de afspraken voordat je een nieuw model aan bestaande recepten koppelt. Laat bij een onverenigbare wijziging het oude onderdeel beschikbaar voor bestaande stads- en bouwrecepten. Verander niet stilzwijgend de generatie van eerder uitgegeven wereldcodes.
3. Draai `python3 tooling/catalogus.py ..` vanuit deze checkout met de bestaande bronmappen ernaast. Controleer dat de previews, index, websitemodellen en ZIP bij elkaar passen. Het archief wordt apart gedeeld, niet meegepubliceerd als webasset.
4. Draai `node --test` en `unzip -t ../catalogus/Sleutelstad-Bronnen-1.0.0.zip`. Controleer in de browser minstens de objectkaart en een plaatsing op ooghoogte, dichtbij en schuin. Noteer afzonderlijk renderer en apparaat; een smalle browser is geen fysieke iPhone.

## Bij iedere oplevering meteen in Library

Plaats definitieve Sleutelstad-opleveringen meteen in de passende map onder **Sleutelstad** (stad/straten, flora/fauna, gebouwen/interieur, bouwplaats/bouwdelen, kinderboerderij, tests/screenshots of bronbundels). Niet pas aan het eind van een ronde. Werk bij een wijziging hetzelfde Library-bestand bij waar mogelijk; geen nieuwe 'v2'-kopie naast het huidige bestand.

Bij elk afzonderlijk spelonderdeel hoort een stabiele ID en een eigen record met categorie, versie, bron, export/varianten, preview, werkelijke afmetingen, oorsprong en aansluitingen. Voeg waar van toepassing botsing, kleur- en materiaalvarianten, animaties, hash, bestandsgrootte, polygonen en teststatus toe. Noteer onbekend in plaats van te gokken. Zet niet-geverifieerde items niet op getest. De codecheckout en bronmanifesten blijven leidend. Werk de relevante gegevensset in Library bij met `python3 tooling/library_asset_data.py UITVOERMAP`. Een nieuwe set gaat pas op 'klaar' na bewijs van passing, preview en gecontroleerde export; grotere assets hebben waar nodig ook een lichtere spelversie.

### Korenbloemzadeldak · 4,8 m (Steenwerf-module)

- ID `kb-zadeldak-48`, versie `1.0.0`; categorie bouwplaats / daken.
- Procedureel model in `dist/steenwerf.js` (geen afzonderlijke Blender-, GLB- of textuurbestanden), parameters in `dist/steenwerf-core.js`. Materialen: terracotta dakrijen, afdeknok, boeiboord en twee gesloten topgevels.
- Ondersteund op een gesloten Korenbloemvierkant van 4,8 × 4,8 m met acht wandpanelen; hoogte wandtop 3,2 m. Dakmaat inclusief ruimtemarge ongeveer 5,3 × 5,2 m, nok circa 4,7 m boven de grond. Plaatsing op het midden, kwartslag als optie. Zonder de aansluitende wanden kan het niet worden gezet; verwijder het dak voordat je een dragend wanddeel weghaalt.
- Teststatus: in lokale Chrome gekocht, geplaatst, buiten en binnen bekeken en na herladen teruggevonden. In de Canvas-weergave nog zichtbare hoekige vlakken; geen definitieve grafische afwerking.

### Leestafel (stad en Steenwerf)

- ID `leestafel`, versie `1.0.0`, categorie Interieur. Zelfde Blender-bron, GLB en miniatuur als in de stad; geen dubbel bestand. Catalogusindex bevat hash, omvang, driehoeken en maten; lokale oorsprong op de vloer, geen aansluitpunten.
- Steenwerf: koopbaar voor 6 testdukaten. Kwartslag, verwijderen en ongedaan maken via de gewone knoppen. De gedraaide voetafdruk is een botsingsvlak voor rondlopen.
- Het bestaande zadeldak heeft nu afzonderlijke dakpannen, schuine boeiboorden en een gesegmenteerde nok. Plaatsing, maten en opslag-ID zijn ongewijzigd. Canvas blijft zichtbare dieptefouten geven; dit is geen WebGL- of WebGPU-controle.

### Parket en Boekenkast (Leeshof en Steenwerf)

- Bestaande catalogus-ID's `parket` en `kast`, beide 1.0.0, categorie Interieur. Gebruik de vastgelegde GLB-modellen, miniaturen, Blender-bron, maten en hashes uit de gedeelde index; geen kopieën.
- Parket is een vloerkeuze (4 testdukaten), geen laag boven een bestaande vloer. Aangrenzende tegels zijn toegestaan, overlappende vloeroppervlakken niet.
- Boekenkast (8 testdukaten): plaats en draai met de bestaande bediening. De volledige voetafdruk is een botsingsvlak in Rondlopen. Let bij de beeldcontrole op de voorkant van de kast.


### Personages

De twee geanimeerde figuren gebruiken een eigen skeletcontrole. Draai vanuit de projectmap `python tooling/personages/index.py ../personages` na het bouwen en controleren van beide GLB-varianten. Deze stap actualiseert uitsluitend de twee kaarten, hun modellen, miniaturen en de gegevens in `docs/assets/Personages.json`. De gewone indexgenerator voegt dezelfde records bij herbouw toe. De bron en proefbeelden staan in Sleutelstad-Personages.zip in de map Personages. De koppeling met de personages in de spelwereld blijft een afzonderlijke stap.

### Grachtengevels en woonrijen · stadsrecept 1

De stad gebruikt twaalf bestaande Bouwdoos-modules, waaronder raam, deur, winkelpui,
bovenraam, balkon, zijmuur, dakpannen, mansarde en platdak. Voor de gevelbeëindiging
worden vijf lichte profielblokken daar bovenop gezet. Het dak blijft een afzonderlijk
onderdeel, zodat vorm, dakbedekking en materiaal later onafhankelijk kunnen variëren.
Dit zijn stadsblokken, nog geen losse winkelartikelen voor de bouwplaats.

| Profiel-ID | Vorm | Hoogte boven de wandtop |
| --- | --- | --- |
| `trapgevel` | Getrapt silhouet, baksteen en eenvoudige steenafdekking | 1,88 m |
| `halsgevel` | Smalle rechte hals met oplopende klauwstukken | 1,91 m |
| `klokgevel` | Uitgezwenkte, rondere schouders | 1,95 m |
| `tuitgevel` | Schuine kanten en korte rechte tuit | 1,85 m |
| `lijstgevel` | Rechte kroonlijst | 0,34 m |

Bron per onderdeel: `dist/canal-house-kit.js`. De aansluiting ligt midden op de bovenrand
van de gevel; breedte volgt het pand (2,40–2,78 m), de profielsteen is 0,19 m diep.
Het profiel heeft geen grondbotsing; de bestaande perceelgeometrie bepaalt de loopruimte.
Rijtjeshuizen gebruiken een gedeelde wand- en gootlijn, met stroken van 2,40 m breed en
3,14 m diep, en variëren in baksteen, deurkleur en detaillering. De rijen en gevels
zijn deterministisch uit wijknummer en bestaande bouwrecepten, zonder extra speleropslag.
Referentie: [Grachtenmuseum, Architectuur aan de grachten](https://grachten.museum/architectuur-aan-de-grachten/).

### Dorpsgroen tussen woonhuizen

De straatrecepten kiezen zonder extra opslag uit drie tuinprofielen: `bloemhof`
(margrieten en salie), `kruidentuin` (salie, siergras en margrieten) en
`dorpsgroen` (struiken, margrieten en gras). Kleine voortuinen houden de deur-as
vrij; de gedeelde buurttuin heeft lage houten afscheiding, stapstenen en soms
een atalanta. De flora en wind komen uit de bestaande Groen-kit. Het zijn
in-game composities, geen nieuwe losse winkelitems of Blender-bestanden.
Het stratenrecept houdt met beschikbare grond, de aangrenzende percelen en
bestaande looproutes rekening; dezelfde buurtcode levert dezelfde tuintjes op.

### Parijs
De zeven oorspronkelijke Blender-onderdelen staan afzonderlijk in `dist/models/paris/manifest.json`, met maten, aansluitingen en bronbestand. Zes hebben een spelbestand; het losse trapdeel is nog alleen een ontwerp. Op afstand gebruikt de stad lichte gebouwvolumes in plaats van de gedetailleerde gevelpanelen. De Library-export neemt alle zeven records op bij Gebouwen en interieur.

### Kleine dieren en verblijven
Draai `python tooling/knaagdieren/index.py ../knaagdieren` om de 13 losse Blender-exporten en hun winkelminiaturen te registreren. Bron: **Sleutelstad-Kleine-dieren.zip**, met onder meer het Blender-bestand, afmetingen, materialen en clips. De gaaswand en poort sluiten in het spel aan op het 1,2 m raster; de Blender-bron is 1 m breed. Gebruik de gegeven maten alleen in het spel, niet als dierenverzorgingsadvies. Bestaande object-ID's blijven behouden.
