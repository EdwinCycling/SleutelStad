# Sleutelstad · Personages 1.0.0

Twee fictieve volwassenen voor de binnenstad. De bril en het gezicht horen bij Huid. Een korte begroeting, het vest met speld en de ontspannen pas kenmerken de leraar. Bij de zakkenroller geven de schoudertas, het kortere jack, de opgetrokken wenkbrauw en de voorovergebogen, snellere gang de rol aan. De onderdelen zijn vrij te combineren.

## Blender

Open Personages.blend. De verzamelingen leraar en zakkenroller gebruiken elk een eigen exemplaar van hetzelfde 18-bottenskelet. De plaatsing links en rechts hoort bij de studio. De export zet de oorsprong midden op de grond. Blender gebruikt Z omhoog en −Y vooruit. GLB gebruikt meters, +Y omhoog en +Z vooruit.

Selecteer Rig.leraar of Rig.zakkenroller. Kies in de NLA-editor per figuur één actieve strook. Idle staat standaard aan. Speel voor Idle frames 0–89 af, voor Walk 0–33 of 0–25, voor Greet 0–65. Het extra eindframe is het begin van de volgende lus. Gebruik posemodus voor aanpassingen. De loopcyclus is met tweedelige beengeometrie berekend en gebakken op het skelet. Er zijn geen live IK-regelaars. De grote gewrichten hebben gemengde gewichten. Vingers hebben een gemodelleerde rustvorm en volgen de pols. De ogen knipperen bij rust en groet. Er zijn geen losse vingerbotten of lipsynchronisatie. De onder kleding verborgen romp is niet als apart ongekleed model uitgewerkt.

Wissel de meshgegevens van Kapsel, Bovenstuk, Broek of Schoenen tussen beide objecten. Behoud de modifiers en de volgorde van de vertexgroepen. Het script pasvorm.py demonstreert de vier wissels in een tijdelijke sessie. De kleuren zijn per materiaal instelbaar. Zie manifest.json voor de daadwerkelijk geëxporteerde materiaalnamen en sRGB-waarden, inclusief een tweede kleurenvoorstel. De kleine vezelstructuur is een procedureel Blender-effect. De GLB’s bevatten kleur-, metaal- en ruwheidswaarden zonder externe texturen.

## Three.js

Gebruik web/leraar-Lite.glb of web/zakkenroller-Lite.glb voor de eerste spelproef. De andere twee modellen behouden extra details. Laad met GLTFLoader, geef elke figuur een eigen AnimationMixer en kies de clip op naam. Vermijd een gewone clone van een volledig skelet. Laad voor een extra speler opnieuw of gebruik SkeletonUtils.clone. Voor kledingruil bevat tooling/personages/wissel.mjs een gecontroleerde overdracht naar de botten van het doelmodel. Kloon materialen voordat kleuren per speler veranderen.

| Clip | Leraar | Zakkenroller |
|---|---:|---:|
| Idle | 3,00 s | 3,00 s |
| Walk | 1,133 s | 0,867 s |
| Greet | 2,20 s | 2,20 s |
| Afstand per loopcyclus | 1,096 m | 1,108 m |

Walk verplaatst het hoofdobject niet. Stem de afspeelsnelheid af op de werkelijke horizontale snelheid gedeeld door de waarde metresPerSecond in het manifest. Gebruik bij stilstand Idle. Laat Greet één keer spelen en meng terug naar Idle. Verwijder bij integratie de oude handmatige rotatie van userData.legs voor dit model. De bestaande spelregels en de huidige figuren zijn in deze levering niet gewijzigd. Collision is een voorstel. De geleverde beelden komen uit Blender, niet uit de spelwereld.

## Bouwen en controleren

De bron is zelfstandig bewerkbaar zonder plug-ins. De exports zijn gemaakt met Blender 4.3.2, de beelden met Blender 5.3.0 Cycles. Gebruik Node 24 met de meegeleverde Three.js r180 van Sleutelstad. Python met Pillow is alleen nodig voor catalogusminiaturen. FFmpeg met libx264 maakt de animatieproef. Voer in de projectmap uit met absolute paden voor BLENDER53 en VENDOR. Gebruik een lege uitvoermap om handmatig werk te bewaren.

```sh
export VENDOR="$PWD/dist/vendor"
export BLENDER53=/pad/naar/blender-5.3/blender
bash tooling/personages/bouw.sh ../personages
bash tooling/personages/film.sh ../personages
python tooling/personages/index.py ../personages
node --test personages.test.mjs
```

De twee Blender-rigs en de vier GLB's gebruiken dezelfde botnamen en bindmatrices. controle.mjs rekent alle bemonsterde frames van iedere clip door met de echte Three.js-loader. qa.json rapporteert gewrichtsovergang, hoogste pols, laagste zool, grootste afstand van de steunvoet tot het grondvlak en afzet. Die metingen bewijzen geen botsingsvrije kleding in iedere combinatie en geen afwezigheid van schuiven bij een afwijkende loopsnelheid. De Lite-varianten zijn ook teruggelezen in Blender. Personages zijn nog niet gecontroleerd via het spelstartscherm of een fysieke GPU.
