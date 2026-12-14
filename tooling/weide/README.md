# Weidedieren voor Sleutelstad

Visuele kandidaten in Sleutelstad/06 Kinderboerderij/Sleutelstad-Weidedieren.zip. Er zijn geen wijzigingen in de speler, de weide of de bouwplaats. De afmetingen in manifest.json zijn gemeten aan de eigen modellen. Karakter en minimumverblijf zijn open velden. De botsdoos omsluit de rustpose en is een voorstel voor de integratie.

| ID | Bouw en vacht | Voeren | Stapcyclus (m) | m/s bij 1× |
|---|---|---|---:|---:|
| erf.koe-zwartbont | Fries-Hollands, witte bles en onderbenen | Graze | 1,14 | 0,760 |
| erf.koe-lakenvelder | Donkere uier, klauwen en hoornpunten, wit laken | Graze | 1,07 | 0,713 |
| erf.koe-jersey | Smallere en lagere romp, fijnere benen en lichte snuitring | Graze | 0,98 | 0,735 |
| erf.varken-roze | Roze, wroetschijf, krulstaart | Root | 0,65 | 0,557 |
| erf.hen-bruin | Kam, lellen, dekveren, donkere staart en kopritme | Peck | 0,25 | 0,300 |

De koeien delen botnamen en bewegingslogica. Gebruik de skin en de clips van de gekozen variant omdat gewrichtsposities per ras verschillen. De Blender-bron bevat gewogen huidgeometrie met een centrale Root en onafhankelijk gestuurde gewrichten. Kies in de NLA-editor één actief spoor per dier. Materialen gebruiken vertexkleuren en voor de runderen een eigen ingepakte vachtkaart. Volg voor Lakenvelder de [VLR-beschrijving](https://www.lakenvelderrund.nl/de-vereniging/fokdoel/) en [fotogalerij](https://www.lakenvelderrund.nl/fotos/). Geen foto's in de modellen.

## Inpassing

GLB in meters met +Y omhoog, +Z vooruit. Plaats de oorsprong op de grond. Kies full dichtbij of lite op afstand. Bij wisselen tussen beide blijft de genormaliseerde cliptijd gelijk. Iedere variant heeft Idle, Walk en één voederlus. Gebruik per exemplaar een eigen Three.js AnimationMixer met een onafhankelijke via SkeletonUtils.clone verkregen skin. Zet de cliptijd bij de start op duration × ((startPhase + 0.61803398875 × exemplaarnummer) % 1). Varieer het tempo van rust en eten per exemplaar. Koppel de voortgang van Walk aan afgelegde meters gedeeld door de stride. Bij stilstand terug naar Idle. De toepassing van deze regels in de spelwereld valt buiten deze set.

## Controle

Three.js r180 GLTFLoader en AnimationMixer in Node met Pillow als afbeeldingsdecoder. De 30 GLB-clips zijn op 24 Hz doorgemeten, inclusief eindframe. De test controleert de lusgrens, de laagste huidvertex, de hoogte per steunvoet en de verplaatsing van het grondcontact in de looprichting inclusief de geplande verplaatsing van de root. contact.json bevat de uitkomsten in meters. Losse Blender-herimport controleert NLA en grond op vier frames per clip. Kop.jpg, varken-roze.jpg, hen-bruin.jpg, eten3.jpg en eten4.jpg tonen versie 1.1.0. De twee rasoverzichten van Lakenvelder en Jersey zijn nog referenties uit 1.0.0. De eerdere film en groepsbeelden in de Library horen bij 1.0.0. De nieuwe versie heeft eigen normal maps voor haar, huid, snuit en veren (256 px en 96 px voor Lite). Geen continue botsingssimulatie, beoordeling op hellingen of test in de spelrenderer.

Voer de volgende stappen uit in een lege uitvoermap met P als absoluut pad naar tooling/weide in de bestaande checkout. Gebruik Blender 4.3 voor de bouw en Blender 5.3 voor herimport en beeld. De uitvoermap bevat geen tweede checkout.

    mkdir -p web beweging
    blender -b --python-exit-code 1 -P "$P/weide.py" -- full
    blender -b --python-exit-code 1 -P "$P/weide.py" -- lite
    node "$P/controle.mjs"
    blender53 -b --python-exit-code 1 -P "$P/herimport.py"
    blender53 -b Weide.blend --python-exit-code 1 -P "$P/beeld.py" -- final
    blender53 -b --python-exit-code 1 -P "$P/proef.py"
    ffmpeg -framerate 12 -i beweging/%03d.jpg -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags faststart Weidedieren.mp4
