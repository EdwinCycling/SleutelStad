# Gevels en schokken in de straatproef

13 december 2026 · gemeld bij het spelen van de bestaande privéproef op een Windows-laptop. Geen publicatie.

- **Beeldfout bevestigd op drie spelersscreenshots.** In Geveltuinen en Marktsteeg worden ramen, deurpanelen en briefgleuven lokaal in driehoeken afgesneden; langs de gevelhoek lopen lijsten naadloos noch recht door. Bekijk de gevel schuin van dichtbij (op één beeld: 14,5 m van de 18 m) en draai langzaam. Kijk apart naar het bouwdeel zelf (zijn de naden ook zichtbaar bij correcte 3D-diepte?) en naar de weergave.
- **Schokken gemeld, nog niet gemeten.** Herhaal dezelfde wandeling in beide richtingen en test ook langzaam draaien op dezelfde plek. Vergelijk bij vaste venstergrootte, noteer browser, beeldfrequentie en frametijden (mediaan, p95 en lange uitschieters); vergelijk stilstand en wandeling zonder de camera-invoer te wijzigen.
- **Technische aanwijzing.** De straatproef kiest altijd Canvas en sorteert getekende polygonen op gemiddelde diepte. Dat verklaart hoe glas/kozijnen elkaar verkeerd kúnnen bedekken; vergelijk exact dezelfde modellen en kijkhoeken met echte dieptetest voordat we geometrie wijzigen. Bij bewegen projecteert, sorteert en tekent Canvas de scène per frame. Meet eerst waar de tijd zit; bevindingen van het gewone spel en de straatproef niet gelijkstellen.
- **Acceptatie:** geen diagonale happen uit deur, raam of briefgleuf op dezelfde kijkhoeken; geen nieuwe gaten in hoekdetails. Laat de testwandeling voor en na zien met frametijden en test ook de terugvalweergave. Eerst huidige kavelbouw afronden; geen extra Codex-run parallel vanwege de limiet.

## Aanvulling: Marktsteeg en details van dichtbij

- **Lantaarn vóór de voordeur (beeld 2, Marktsteeg 4,3 m).** Dit is ook een plaatsingsfout. In het straatplan staat de lantaarn op x −1,65 m en afstand 3,85 m, slechts 25 cm naast de hartlijn van de voordeur links (3,60 m). Verplaats hem naar een gevelstrook waar geen deur of trap zit. Controleer de hele aanloop, niet alleen het middelpunt van de deur.
- **Steen, trap en kozijnen (beelden 1–3).** De stenen naast de bel verspringen in diagonale stroken; trapvlakken hebben donkere driehoeken en boven de winkelpui en bij het raam snijden glas, lijsten en luiken door elkaar. Vergelijk eerst vanuit dezelfde schuine kijkhoek met werkende dieptetest. Controleer daarna pas of er ook overlappende gevelpanelen, verkeerd aansluitende stenen of een los/zwevend trapdeel in de bronmodellen zitten. De treden moeten van tegelpad tot drempel doorlopen zonder gaten of verspringende vlakken.

## Aanvulling: de gegenereerde stad (TUIN-01, regels v3)

- Atriumglas toont grote doorschijnende vlakken waarvan de onderkant los lijkt te hangen. Controleer uitlijning van ruit, kozijn en vloer vanaf binnen en buiten. Dit is een andere scène dan de straatproef.
- Bochten en kruisingen tonen overlappingen, scherpe driehoekjes en onderbroken aansluiting tussen rijbaan, stoep en plein. Test een T-kruising en een bocht vanaf ooghoogte en van boven. Randen en materiaal lopen door, ook op een wijkgrens.
- Fontein is hier zichtbaar als eenvoudige tijdelijke vorm. Gebruik de gedetailleerde catalogusfontein op het eerste speelplein en houd maat en botsing gelijk aan de zichtbare kom.
- 'TUIN LINKS' en 'PLEIN RECHTS' ogen te groot en staan op de looplijn. De palen worden getekend maar hebben geen botser in `waypost`. Zet één compact leesbaar wegwijsbord aan de rand. Bij de paal kun je niet door het materiaal heen; de route erlangs blijft vrij.

## Lokale controle: borden en eerste Canvas-meting

- De twee compacte borden gebruiken dezelfde padgeometrie voor hun plaatsing en dezelfde paalmaat voor de botsing. De TUIN-01-test controleert de vrije loopstroken én een raakpunt op de paal. Chrome opende de Wereldproef; paalbotsing is nog niet handmatig nagebootst in de browser.
- Afzonderlijke **Stadsproef** in cloud-Chrome (1363 × 936 CSS px, geforceerde Canvas, TUIN-01 / groep 7). Op de eerste route Leeshof → Kruising: totaal 87 frames, mediaan 83,3 ms, p95 150,0 ms, 63 boven 50 ms; tijdens lopen mediaan 100,0 ms en p95 149,9 ms. Dit is een korte nulmeting op de cloudmachine, geen meting van Edwins laptop of van de afzonderlijke Straatproef. Nog geen gemeten verbetering.

## Gevelvergelijking bij dezelfde camera

Open lokaal `straat.html?pad=tuin&vergelijk=1`; wissel naar Marktsteeg via de bovenste link. Beide zetten dezelfde vaste schuine camera op 14,5 m. Gebruik de twee rendererknoppen voor dezelfde GLB-gevels. Tuindecor en bestrating die alleen Canvas tekent blijven buiten deze vergelijking. Cloud-Chrome toonde de rafels op deuren, kozijnen en bloembak in Geveltuinen. WebGL2 kon daar niet als actief bevestigd worden; de terugval naar Canvas werkte. Marktsteeg opende eveneens op 14,5 m. Test met bevestigde WebGL2 op een andere Chrome voordat de gevelmodellen worden aangepast.

## TUIN-01: rand rond het eerste plein

De wegstroken, onderlaag en stoepranden worden bij het eerste plein van TUIN-01 (regels v3) geknipt op exact dezelfde 64-punts rand die de zichtbare pleinvloer tekent. De linkerroute naar het plein is in cloud-Chrome begaan: de HUD ging van “Tuin 1” naar “Tuin 1 · plein”. Tijdelijke teststart met open poort, zonder writes naar spelersopslag; geen nieuwe release. De twee kleinere wegwijzers waren leesbaar. De bestaande Canvas-rafels in nabijgelegen props en gevels vallen buiten deze reparatie.
