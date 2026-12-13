# Bouwcatalogus Sleutelstad

De gedeelde index is `dist/catalogus/index.json`. De pagina toont 44 bouwstenen, inclusief procedureel groen en dieren. Detail en Lite zijn varianten van dezelfde bouwsteen. De bewerkbare bronnen, bouwscripts en afhankelijkheden zitten apart in Sleutelstad-Bronnen-1.0.0.zip. Open vanuit de thuispagina de bouwcatalogus of loop de routes Geveltuinen en Marktsteeg.

## Nieuw onderdeel of verbetering

1. Voeg het onderdeel als nieuwe stabiele ID toe aan `tooling/catalogus.py`. Registreer familie, bron, spelasset of generator, preview, werkelijke afmetingen, lokale oorsprong, aansluitpunten en botsingsgegevens. Afmetingen en aansluitpunten staan in meters, +Y omhoog en +Z vooruit in het spel. Markeer ontbrekende gegevens als ongeverifieerd.
2. Geef gewijzigde onderdelen een nieuwe versie. Houd oorsprong, afmetingen, botsing en aansluitpunten gelijk bij visuele vervanging; controleer de afspraken voordat je een nieuw model aan bestaande recepten koppelt. Laat bij een onverenigbare wijziging het oude onderdeel beschikbaar voor bestaande stads- en bouwrecepten. Verander niet stilzwijgend de generatie van eerder uitgegeven wereldcodes.
3. Draai `python3 tooling/catalogus.py ..` vanuit deze checkout met de bestaande bronmappen ernaast. Controleer dat de previews, index, websitemodellen en ZIP bij elkaar passen. Het archief wordt apart gedeeld, niet meegepubliceerd als webasset.
4. Draai `node --test` en `unzip -t ../catalogus/Sleutelstad-Bronnen-1.0.0.zip`. Controleer in de browser minstens de objectkaart en een plaatsing op ooghoogte, dichtbij en schuin. Noteer afzonderlijk renderer en apparaat; een smalle browser is geen fysieke iPhone.

## Bij iedere oplevering meteen in Library

Plaats definitieve Sleutelstad-opleveringen meteen in de passende map onder **Sleutelstad** (stad/straten, flora/fauna, gebouwen/interieur, bouwplaats/bouwdelen, kinderboerderij, tests/screenshots of bronbundels). Niet pas aan het eind van een ronde. Werk bij een wijziging hetzelfde Library-bestand bij waar mogelijk; geen nieuwe 'v2'-kopie naast het huidige bestand.

Bij elk afzonderlijk spelonderdeel hoort een stabiele ID en een eigen record met categorie, versie, bron, export/varianten, preview, werkelijke afmetingen, oorsprong en aansluitingen. Voeg waar van toepassing botsing, kleur- en materiaalvarianten, animaties, hash, bestandsgrootte, polygonen en teststatus toe. Noteer onbekend in plaats van te gokken. Zet niet-geverifieerde items niet op getest. De codecheckout en bronmanifesten blijven leidend. Werk de relevante gegevensset in Library bij met `python3 tooling/library_asset_data.py UITVOERMAP`. Een nieuwe set gaat pas op 'klaar' na bewijs van passing, preview en gecontroleerde export; grotere assets hebben waar nodig ook een lichtere spelversie.
