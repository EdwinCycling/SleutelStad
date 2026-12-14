# De Sleutelfabriek · buitengevels 1.0.0

In Sleutelstad/04 Gebouwen en interieur staat Sleutelstad-Fabriek.zip. Open Sleutelfabriek.blend in Blender 4.3 of nieuwer. Kies in de scènekeuze Losse onderdelen, De werkhal of Het atelier. De voorbeelden verwijzen naar dezelfde twaalf collecties. Elke collectie heeft een eigen instance_offset. De tekst is omgezet naar bewerkbare geometrie. De bron bevat het metselwerk en de voegkaart. De eigen baksteenkaart gebruikt een steenmaat inclusief voeg van 200 × 66,67 mm.

## Van raster naar gebouw

GLB gebruikt meters, +Y boven en +Z straatzijde. De volgorde in recepten.json is X,Y,Z. Draai yaw in graden om +Y. In Blender wijst -Y naar de straat. Neem het hart van de vrije binnenmaat als oorsprong. Voor een wand ligt de pivot midden op de binnenzijde aan de vloer. Zet volgende vakken 2,40 m verder en stapel per 3,20 m. De wand van 30 cm en alle lijsten liggen aan de buitenzijde.

- De werkhal heeft vijf bij drie vakken met een binnenmaat van 12 × 7,20 m. Het atelier heeft drie bij vier vakken met twee lagen van 7,20 × 9,60 m. Tel 60 cm op bij beide maten voor de buitenkant van het metselwerk. Neem voor uitkragingen de werkelijke bounds uit het manifest. Reserveer ook ruimte voor de optionele losse schoorsteen.
- Zet hoek en dakhoek direct op het snijpunt van de binnenvlakken. Begin rechtsvoor met yaw 0 en draai per hoek 90°. Plaats dakrand, kop-links vooraan en kop-rechts achteraan op de hoogte van de hoogste muur. Het kopstuk begint 18,8 cm boven zijn pivot en rust op de lijst. De zaagtand ligt midden in het vak met dezelfde hoogte als pivot. Houd de glasstroken parallel. Plaats de naamplaat op het sign-punt van de entree.
- De entree is groen met een luifel, de brede poort okergeel. Beide zijn statisch dicht. Voor latere doorloop zijn de opening en drempel als ontwerpmaten beschreven. Vervang dan het deurblad en de gesloten botsdoos. De ruiten zijn dekkend met reflecterende coating. Gebruik omgevingslicht in Three.js. Geen interieur, scharnieranimaties of ingebouwde spelregels.
- Voor de inbouw kan de afgewerkte vloer op Y=0 en 3,20 m komen. Laat een toekomstige verdiepingsvloer van bijvoorbeeld 20 cm omlaag uitsteken. In het atelier is een middenstrook van 2,40 m breed vrij te houden als gang en een strook van 2,40 × 4,80 m langs de achterzijde als trapgat. De hele binnenmaat blijft vrij van gevelonderdelen. Dit zijn ontwerpkeuzes voor het spel.
- Gebruik een GLB per uniek blok en deel geometrie en materialen bij herhaling. Lite gebruikt een kleinere kleurkaart zonder normal map en minder beslag en afschuiningen. De bestrating en verlichting dienen alleen voor de voorbeeldbeelden.

## Controle en herbouw

De renders zijn in Blender 5.3 gemaakt uit opnieuw geladen GLB's. Three.js r180 in Node gebruikt Pillow als afbeeldingsdecoder. controle.mjs controleert de onderlinge plaatsing van de enveloppen van de losse bouwblokken, vrije binnenruimte, aansluiting op de grond, losse meshgroepen en steekproeven door de wandnaden en daken. De gemonteerde naamplaat valt binnen de omhullende doos van de luifel. Verbindingen binnen één bouwblok, zoals roeden en beslag, mogen elkaar raken en in elkaar grijpen. De controle is geen exacte intersectietest voor elk driehoekspaar. Geen browser- of speltest.

Werk vanuit een lege uitvoermap. Stel P in op het absolute pad naar tooling/fabriek in Sleutelstad. Benodigd zijn Python met NumPy en Pillow, Blender 4.3, DejaVu Serif Bold, Node met de Three.js uit dist/vendor en Blender 5.3 voor de renders.

    mkdir -p web
    python "$P/steen.py"
    python "$P/recepten.py"
    blender -b --python-exit-code 1 -P "$P/bouw.py" -- full
    blender -b --python-exit-code 1 -P "$P/bouw.py" -- lite
    blender -b Sleutelfabriek.blend --python-exit-code 1 -P "$P/voorbeelden.py"
    node "$P/controle.mjs"
    blender53 -b --python-exit-code 1 -P "$P/beeld.py" -- final
    blender53 -b --python-exit-code 1 -P "$P/beeld.py" -- lite
