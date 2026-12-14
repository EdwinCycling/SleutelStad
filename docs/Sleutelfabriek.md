# De Sleutelfabriek · eerste speelbare route

Sleutelstad, 9–12 jaar. Tien fabriekshallen hebben een vrije ingang en een eigen opdracht. In **De Letterpers** is de verdieping van de speelroute begonnen: op de begane grond kun je links of rechts om de tussenwand naar de werkplaats. Los de rekenopdracht op de oude computer op, pak de archiefsleutel naast de computer en open de blauwe schuifdeur. In het archief ligt een boek met een taalopdracht. De uitgang blijft altijd bereikbaar via beide zijgangen. Het profiel bewaart of de speler de sleutel heeft opgepakt en de deur heeft geopend; de sleutel is niet verwisselbaar met wijk- of kaartsleutels.

In **Mijn stad** gebruikt deze testroute nog vaste voorbeeldopdrachten. In **schooltest** zijn alle bestaande opdrachtplekken dragers voor de toegewezen lesvragen: een docent die alleen rekenen kiest, krijgt ook rekenen in het archiefboek. Het vak en de vraagvorm reizen met de vraag mee; de plek uit de vragenbank blijft alleen een inhoudelijk label. De schoolserver bewaart per leerling en les de laatst gebruikte plekken. Na tien andere verschillende plekken is de eerste weer klaar voor een volgende lesvraag. Ook de gevonden sleutel en geopende deur staan in de lessessie. De trap, tussenverdieping en laadgang in het ontwerp hieronder zijn nog niet gebouwd.

## Beoogde volledige route

| Ruimte | Wat je hier doet | Verbinding |
| --- | --- | --- |
| Voorplein, groene voordeur | Het zaagtanddak, de schoorsteen en een oud bord helpen je terug te vinden. | Voordeur altijd beschikbaar. |
| Machinehal | Eerste oriëntatiepunt: brede hal, werktafels en blauwe trap. De hal is vanuit meerdere gangen herkenbaar. | Duisternis is geen obstakel; twee looplussen met dwarsgang. |
| Werkplaats | Een oude beeldbuis-pc geeft een rekenopdracht op het scherm. Daarmee verdien je de sleutel van de blauwe deur. | De werkplaats blijft bereikbaar zonder sleutel. |
| Kantine en administratie | Laptop met plattegrondvraag; gevonden telefoon met een korte taal- of routeopdracht. Zelf kiezen welke je eerst doet. | Geen verplichte volgorde, rustige zijgangen. |
| Tussenverdieping en archief | Via de blauwe trap bereik je de blauwe deur. Open een boek op de tafel voor een zoek- of volgordepuzzel. | Een hint staat alleen aan als de docent die heeft aangezet. |
| Laadgang | Tweede herkenbare uitgang, aan de rode poort. De archiefpuzzel is goed voor een bonus en opent een korte route naar het voorplein. | Papieren kaartje met uitgangssymbool, geen verplicht terugspoelen of verdwalen om te ontsnappen. |

Verschillende oplosbare routes eerst, extra verdiepingen pas daarna. De eerste route heeft één sleutel die nodig is voor de blauwe deur en een optionele korte terugweg. Nooit een sleutel achter zijn eigen deur, nooit een sleutelverlies dat een leerling opsluit. Als de docent categorieën beperkt, blijft de sleuteltaak beschikbaar met een passende vraag. Hergebruik het huidige opdrachtenmechanisme en de per-vindplek-variatie; geen tweede vragenbank of tweede radar. Uitgang en trap zijn op vaste plekken te herkennen, ook zonder kleur (bord, vorm en markering).

## Interieur: hergebruik en nieuwe onderdelen

- **Hergebruik:** Leeshof-wanden, nis, parket, kast, balie en hanglamp. Stad heeft trap en overloop als Lite-GLB; gebruik dezelfde maten en controleer treden, leuning en bovenlanding met echte hoogtebotsing. De reeds werkende kantoor-pc en de gevonden telefoon en het boek geven bestaande voorbeeldinteracties.
- **Nieuw voor de fabriek:** geloofwaardige oude CRT-behuizing, laptop met leesbaar scherm, industriële vloer en binnenkozijnen met draaideur, leuning met hoekstuk, werkbank en oude archiefstelling. Spiegel per voorwerp de catalogusvelden; materialen delen waar zinvol.
- **Buitenkant:** afzonderlijke Blender-set, Astra Medium. Wanden, hoek en hoge raampartijen wisselen per travee, ingang en laadpoort zijn afzonderlijke delen, zaagtandkap/dakrand en schoorsteen optioneel. Aansluiten op modules van 2,40 m breed en 3,20 m bouwlaaghoogte.

## Eerst bewijzen

1. Buiten vanaf de stadsstraat binnenlopen, trap beklimmen en afdalen zonder door plafonds of treden te zakken.
2. Uit elke toegankelijke ruimte zonder sleutel terug naar de hoofddeur. Dichte deuren en wanden blokkeren ook als je er schuin tegen loopt.
3. Vraag beantwoorden op pc, laptop, telefoon of in boek; sleutel krijgen, de juiste deur openen, en via laadgang of voordeur wéér naar de stad. Na herladen blijven sleutel, geopende deur en lesvoortgang voor hetzelfde profiel staan.
4. Houd automatische laad- en navigatietests klein. Controleer WebGL op ooghoogte, breed en smal; maak screenshots binnen én buiten. Pas publiceren nadat de geïntegreerde versie is getest en publicatie is toegestaan.

## Tien eerste locaties

Van De Letterpers in grachtbuurt 4 tot De Meubelmakerij in buurt 40, telkens vier segmenten uit elkaar. Een eigen zijweg sluit aan op de noordkade; de fabrieksnaam staat op de stadskaart. De gevelkit wordt opnieuw samengesteld op het raster: verschillende breedte, diepte, bouwlagen, steenkleur, kozijnkleur en nul tot drie schoorstenen. Alleen actieve schoorstenen roken, en bij de systeeminstelling voor minder beweging staat de rook stil. De tien hallen hebben elk een eigen korte opdracht op een boek, pc, laptop, tablet of telefoon; deze eerste opdrachten gebruiken Mijn stad, niet de beheerde schoollesroute.

De brongegevens per Blender-onderdeel staan in [de assetcatalogus](assets/Sleutelfabriek.json); het spel laadt één gedeelde set Lite-modellen, niet tien aparte kopieën. Gebruik `node --test city-factories.test.mjs` voor de controle van plaatsing, bereikbaarheid en kaartmarkeringen, en `tooling/verify-city-factories.py` voor de WebGL-doorloop.
