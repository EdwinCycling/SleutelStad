# Sleutelstad · Architectuurcheck

13 december 2026. De afgeschermde proef blijft één project. Geen nieuwe site of livegang.

**Al gedeeld:** stad, winkel en werf gebruiken dezelfde regels in `dist/steenwerf-core.js` voor dukaten, voorraad en de eenmalige beloning. `dist/ui` bevat de herbruikbare kaarten en bediening. De modelbibliotheek gebruikt vaste ID’s, versies, maten, aansluitingen en detailvarianten. `DESIGN.md` is de afspraak voor visuele consistentie. Niet elke oude knop is al omgezet.

**Proefcode die we consolideren:** de kleine Steenwerf bouwt met een eigen raster en opslag, de 500 × 500 m-wandelproef leest een eigen recept, en het dierenerf heeft aparte records en regels. Binnen/buiten hoeven geen aparte constructie-engines te worden. De huidige tests vinden regressies in de losse stromen, maar vervangen geen eindproef in de browser.

**Poort vóór verdere uitbreiding:**
1. Eén versieerbaar kavelformaat met een naam en geplaatste onderdeel-ID’s; meters als wereldmaat, vaste richtingconventie, een migratie die bewaarde saldi, voorraad en bouwwerken behoudt. Ruststand en animaties horen bij assets; opslag schrijft alleen veranderbare gegevens, niet een raster vol lege vakken.
2. Eén pad voor geldige plaatsing, botsing en ongedaan maken. Winkel wijzigt voorraad, bouwen wijzigt voorraad en plaatsingsgegevens samen. Binnen/buiten/rondlopen zijn verschillende weergaven van dezelfde kavel. Botsing leest dezelfde catalogusgrenzen; een geopende deur is een echte doorgang.
3. Bewijs met de speler: kies uit het zijpaneel, plaats en draai een raam of deur, maak ongedaan, sla op, herlaad en loop door de geopende deur. Test een bestaand opgeslagen huis naast een nieuw leeg perceel, smal en breed desktop, met dezelfde bediening en zonder coördinaten. Houd dierenverzorging en prijsbalans buiten deze ronde.
