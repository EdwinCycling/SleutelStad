# Wereldproef
Aparte route vanaf de bestaande hoofdsite. Two presets: TUIN-01 links langs een steeg, PLEIN-02 rechts door een passage. Gebouwschillen wisselen in bouwhoogte, gevel, dak en deur; geen woninginterieurs in deze PoC.
De volgorde van de bestaande lesroute en de lessen zelf zijn ongewijzigd. De generator selecteert een pad en modules op basis van regelsversie, code en segmentnummer. Aangrenzende delen delen dezelfde grensberekening. Alleen nabije stadsdelen staan in de scène. De browser bewaart alleen code, versie, positie, sleutel en poort. De getoonde bytes betreffen de save zelf, exclusief browseropslagoverhead en 3D-assets.
Chrome: beide atriumtrappen belopen, sleutel opgehaald, poort geopend voor beide codes. TUIN-01: gelopen naar segment twee, drie segmenten geladen, 56 bytes aan voortgang, na reload positie en open poort hersteld. PLEIN-02: afzonderlijke nieuwe voortgang, Passage 1 bereikt.

## Regels 2: bochtenproef
De knooppunten bij splitsing en plein zijn gedeeld door twee afzonderlijk gesamplede curven. Woonhuisgevels draaien per strook naar de voetgangersruimte. Actief zijn maximaal vier gegenereerde blokken (één achter, huidig, twee vooruit). Het volgende blok wordt eerder opgebouwd; nevel en gebogen zichtlijnen beperken verre zichtovergangen. De compacte save is apart per versie en code. Regels 1 blijven via de zichtbare link speelbaar.
Browserproef: links van de plantenstrook naar het plein, via rechts terug, radar geopend, en de geopende poort uit een eerdere Regels 1-save na wisselen teruggezien.

## Blender op het plein
De abri en fontein zijn echte GLB-exports van de aparte Astra Medium Blender-taak. Ze staan in het eerste stadsdeel van Regels 2 voor beide voorbeeldcodes, niet in de oude regels of het gewone lesroutegedeelte. Abri circa 4,09 m breed; fontein circa 3,09 m diameter. De CPU-renderer gebruikt een lichte abri en het volledige fonteinmodel om rondingen en de centrale waterkolom te bewaren. De rest van de stadsbouwdoos blijft procedureel. Blender-brondetail en studiobelichting zijn anders dan de live speelomgeving.

## Straatwerk ronde 2
Astra Medium leverde eigen Blender-modellen voor het hoekpand, rijhuis en twee fietsen met beugels. In Regels 2 staan ze in de eerste buurt van iedere code. De softwareweergave gebruikt de echte Lite-exports, met baksteentextuur op grote gevelvlakken. Afstapjes, portiek en erker zijn geometrie. Gebouwen hebben geen speelbaar interieur. De vaste grond is verbreed tot onder de gevels; op ooghoogte in Chrome gecontroleerd. De basisclip voor volgende buurten en Regels 1 zijn ongewijzigd.

## Regels 3: Stadsbouwdoos
De twee proefcodes en eigen wereldcodes gebruiken dezelfde gebogen straten van regels 2, maar zetten per wijk twee gebouwen samen uit de Blender-doos. Grondgevels, verdieping, zijmuur, dak en meubilair zijn losse onderdelen. Aansluitmaat: 2,4 m breed, 3,2 m hoog; de woning is 4,8 m diep. De generator varieert op gevelvolgorde, twee of drie vakken, dak, hoek en verdieping. De statische catalogus van 14 onderdelen wordt gedeeld door alle wijken. Three.js laadt de modellen op aanvraag en hergebruikt de geometrie; bij Canvas zonder WebGL gebruikt het spel de kleinere modellen en laat het onzichtbare achtergevels weg. De wereld blijft voorlopig een strook met maximaal vier wijken tegelijk in beeld/geheugen, niet een vrij uitbreidende tweedimensionale plattegrond. De gebouwen zijn façades, geen ingerichte interieurs.

Bij openen van een code neemt regels 3 een eventuele regels-2-save eenmalig als uitgangspunt. Versies worden daarna apart opgeslagen. Regels 2 blijft bereikbaar met `?regels=2`, regels 1 met `?regels=1`. De speel- en lesroute op de hoofdpagina is ongewijzigd.
