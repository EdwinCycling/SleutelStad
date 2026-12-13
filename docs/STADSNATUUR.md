# Stadsnatuur in Regels V5

Op /stad.html kun je vanaf Leeshof bij de rechter bloembak naar de atalanta kijken. Bij Woonstraat kijk je vanaf de halte een kwartslag naar rechts richting de lindes. Op Marktplein zie je de twee mussen voor het buurthuis. Klik in Menu op ‘Minder beweging in de natuur’ om de natuur stil te zetten. Als het apparaat minder beweging vraagt, heeft die instelling voorrang.

## Onderdelen

De zeven losse collecties van Lindehof.blend bevatten een linde, struik, graspol, salie, margriet, mus en atalanta. De geometrie staat in meters. Blender gebruikt Z omhoog. De onderdelen in groen-kit.js en onderdelen.json gebruiken Y omhoog en +Z voor. Bouw het Blender-bestand opnieuw met blender -b --factory-startup --python-exit-code 1 -P blenderkit.py vanuit de uitgepakte bundel. Blender bevat bewerkbare basismodellen. De beweging, plaatsing en detailniveaus zitten in de webcode.

In de site maakt groen-kit.js per zaad de vorm en kleuren. stadsnatuur.js groepeert delen voor de renderer, plaatst ze per vak en beweegt ze zonder een extra modeldownload. Het actieve venster blijft maximaal negen vakken. Plantlocaties staan vast bij gevels en aan de randen. Vorm, grootte en bewegingsfase hangen van de wereldcode en locatie af. De decoratie voegt geen botsingsvlakken of opslagvelden toe. Bij handmatig afwijken kan de speler door beplanting bewegen.

## Beweging en prestaties

De wind trekt naar +X en +Z in de verhouding 1 op 0,38. Een vertraagde golf met korte pieken stuurt de uiteinden van takken en grassprieten aan. De stamvoet staat vast. De mussen springen en pikken en de vlinders bewegen hun vleugels tijdens korte rondjes. De lokale animatie wordt tot 15 m bijgewerkt, maximaal 10 stappen per seconde op Canvas en 24 op WebGL. De spelerbesturing gebruikt de eigen bestaande tijdstap. Menu, verborgen tabblad en vragen pauzeren de natuurtijd.

Canvas projecteert dezelfde 3D-uiteinden als gekleurde ovalen en taps toelopende vlakken met zachte contactschaduw. Bestaande sorteerfouten in overlappende gevelvlakken kunnen zichtbaar blijven. WebGL gebruikt instancing van ronde vormen en taps toelopende stelen met schaduw van de bomen. Geometrie en transformatiematrices zijn getest in Node. De cloudbrowser bood alleen Canvas, dus GPU-beeld en prestaties op een fysieke telefoon zijn niet geverifieerd.

## Proef

Chrome via de startpagina en Stadsproef V5. TUIN-01 in groep 7 behield 70 punten, drie opgeloste vragen en één sleutel. PLEIN-02 doorliep op 390 × 844 CSS-pixels de bieb, woonstraat, markt en terugweg. Bij de bloemen veranderde het beeld tussen twee opnamen. In ruststand waren de twee JPEG-uitsneden van hetzelfde vak byte voor byte gelijk. Canvas laadde 30 van 30 modellen. De routetest controleert de afstand tot de stammen in drie werelden. De Atrium-tuin diende uitsluitend als visuele referentie.
