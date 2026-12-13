# Stadsproef • Regels V5

## Goedgekeurd ontwerp

Voeg vanuit Sleutelstad een afzonderlijke stadsproef toe voor groep 6–8. Verbind de buurtbieb aan het leeshof, een woonstraat met halte en een publiek plein met betreedbaar buurthuis. De speler kan beide kanten op lopen en via een andere straat naar dezelfde bieb terugkeren. Behoud de bestaande lessen en alle vier eerdere regelsets. De proef laat zien hoe de stad kan doorgroeien. Het speelgebied is begrensd.

## Implementatieplan

1. Maak een deterministische graaf op X en Z met gedeelde straatuiteinden, een schuine verbinding en een actief venster van maximaal negen cellen. Test naden, twee aanlopen, vrije doorloop en terugkeer.
2. Combineer nieuwe Blender-onderdelen met bestaande gevels en interieurs. Gebruik dezelfde maten voor begeleid lopen, handmatige besturing en obstakels.
3. Koppel pc, halte en wandscherm aan de lescatalogus en bestaande puntenregels. Bewaar alleen versie, code, groep, positie en voortgang in een eigen opslagruimte.
4. Controleer verschillende codes, herladen, hints, beloningen, desktop en smal scherm. Loop de lus in de browser en controleer de oude lesroute. Lever archief en commit aan de hoofd-Dot voor finale publicatie.

## Bouw en proefroute

Open Stadsproef V5 op de startpagina of ga naar /stad.html. Kies groep 7 en TUIN-01. Loop vanaf het hof via Kruising, Woonstraat en Marktplein naar Buurthuis. Volg de trap naar het wandscherm. Kies Leeshof voor de korte terugweg en Bieb-pc voor de leeszaal. Probeer PLEIN-02 in omgekeerde volgorde. Met de pijltjes of WASD kun je de route onderbreken en zelf sturen.

Het vak meet 24 × 24 m. Voor X en Z loopt de proef van −2 tot +2. Drie vakken bevatten de bijzondere bestemmingen. De andere zijn eenvoudige groene uitlopers. De renderer houdt hoogstens 3 × 3 vakken actief en de routezoeker bewaart maximaal 16 beschrijvingen. Beide buren gebruiken dezelfde halve straatnaad uit één gedeelde kromme. De diagonale route verbindt (1,0) met (0,1). De bochten zijn parametrisch en de gevels, woningen en bieb gebruiken eerdere modules.

De kamers meten buitenwerks 7,2 × 7,2 m op een raster van 2,4 m. Zet de klokgevel op 3,20 m boven de toegang. In het buurthuis wijst de voorzijde naar −Z, draai de modules 180° rond Y. De trap begint bij (−6, 0, 29,30) en stijgt met acht treden van 0,30 × 0,14 m naar de 4,32 m brede overloop met middelpunt (−6, 0, 33,20). De camera volgt de stijging vloeiend. Gebruik bouw.py vanuit de map met basis.py, start.py en steen.png in Blender. De webmodellen laten de extra afrondingsmodifiers vervallen.

## Controle

De lokale Chrome-proef gebruikte de Canvas-terugval met 31 van 31 modellen. De twee codes zijn in tegengestelde volgorde belopen, inclusief een 390 × 844 CSS-pixelvenster. Bij TUIN-01 bleven na herladen 70 punten, drie antwoorden en één sleutel staan. Bij PLEIN-02 heropende het buurthuis op de overloop. De bestaande leseditor startte een route met twee stations. De tests controleren ook gedeelde aansluitingen, blokkades, beloningen en gescheiden opslag. Geen fysieke iPhone, WebGL of nieuwe liveversie gecontroleerd. Canvas kan op overlappende vlakken zichtbare driehoeken tonen.

## Webmodellen

GLB in meters, Y omhoog en +Z voor. Maten zijn de begrenzing van de geometrie inclusief uitstekende delen.

| Onderdeel | X × Y × Z (m) | Driehoeken | Bytes |
|---|---|---:|---:|
| fontein-Lite.glb | 3.070 × 1.598 × 3.086 | 2700 | 157668 |
| klokgevel-Lite.glb | 7.200 × 2.543 × 0.741 | 1276 | 91120 |
| leestafel-Lite.glb | 1.760 × 0.761 × 1.311 | 244 | 15600 |
| luifel-Lite.glb | 3.460 × 2.805 × 1.306 | 256 | 14724 |
| overloop-Lite.glb | 4.320 × 2.081 × 3.014 | 708 | 36956 |
| straatband-Lite.glb | 1.994 × 0.088 × 3.952 | 336 | 20064 |
| trap-Lite.glb | 4.320 × 2.098 × 2.478 | 1368 | 69924 |
| wegwijzer-Lite.glb | 1.591 × 2.933 × 0.226 | 316 | 15768 |

## Straatprofielen op de bestaande V5-kaart

Volg vanaf Kruising de bocht richting Woonstraat. De rijbaan van 3,10 m met aan beide kanten 1,20 m stoep verbreedt bij de halte tot 4,76 m asfalt met 1,60 m stoep. De banden lopen af bij de materiaalwissel en bij de oversteek. Achter de stoep ligt het betegelde halteperron. De steeg naar de markt heeft 3,20 m bestrating tussen de randstroken. Het plein meet 18,40 × 16 m en heeft stenen van 80 cm. Kies Leeshof voor de terugweg via het hofpad van 2,64 m.

De module straatprofiel.js maakt doorsneden met dezelfde zijwaartse richting vanaf beide kanten van een vakgrens, met omgekeerd teken. Beide helften delen de bestaande middellijn en vaste eindmaten. De stoepen zijn beloopbaar. De kleine hoogteverschillen zijn visueel, de camera blijft tijdens het lopen op constante ooghoogte. Posities, codes, opslagformaat en vragen zijn behouden.

Er is geen nieuwe modeldownload. De straatband uit de eerdere proef is vervangen door doorlopende geometrie. WebGL bundelt de wegvlakken per actief vak in één mesh met vertexkleuren. In het startvenster van PLEIN-02 zijn dat 6.520 vierhoeken verdeeld over negen vakken. Van de 5.423 detailvlakken tekent Canvas alleen die binnen een straal van 12 m. Daardoor verdwijnen voegen in de verte. De bestaande Canvas-volgorde kan overlappende geveldelen verkeerd tekenen.

Gecontroleerd in Chrome met TUIN-01 op desktop en PLEIN-02 in een venster van 390 × 844 CSS-pixels. Beide keren via de halte naar het plein en via de kortere weg terug. Canvas laadde 30 van 30 modellen. De eerdere score van 70 punten en één sleutel bleef zichtbaar. Het testbestand stad.test.mjs controleert ook randmaten, oversteken en de blokkade bij de abri. WebGL en fysieke iPhone zijn niet beproefd.
