# Sleutelstad · Architectuurcheck

13 december 2026. De afgeschermde proef blijft één project. Geen nieuwe site of livegang.

**Al gedeeld:** stad, winkel en werf gebruiken dezelfde regels in `dist/steenwerf-core.js` voor dukaten, voorraad en de eenmalige beloning. `dist/ui` bevat de herbruikbare kaarten en bediening. De modelbibliotheek gebruikt vaste ID’s, versies, maten, aansluitingen en detailvarianten. `DESIGN.md` is de afspraak voor visuele consistentie. Niet elke oude knop is al omgezet.

**Proefcode die we consolideren:** de kleine Steenwerf bouwt met een eigen raster en opslag, de 500 × 500 m-wandelproef leest een eigen recept, en het dierenerf heeft aparte records en regels. Binnen/buiten hoeven geen aparte constructie-engines te worden. De huidige tests vinden regressies in de losse stromen, maar vervangen geen eindproef in de browser.

**Poort vóór verdere uitbreiding:**
1. Eén versieerbaar kavelformaat met een naam en geplaatste onderdeel-ID’s; meters als wereldmaat, vaste richtingconventie, een migratie die bewaarde saldi, voorraad en bouwwerken behoudt. Ruststand en animaties horen bij assets; opslag schrijft alleen veranderbare gegevens, niet een raster vol lege vakken.
2. Eén pad voor geldige plaatsing, botsing en ongedaan maken. Winkel wijzigt voorraad, bouwen wijzigt voorraad en plaatsingsgegevens samen. Binnen/buiten/rondlopen zijn verschillende weergaven van dezelfde kavel. Botsing leest dezelfde catalogusgrenzen; een geopende deur is een echte doorgang.
3. Bewijs met de speler: kies uit het zijpaneel, plaats en draai een raam of deur, maak ongedaan, sla op, herlaad en loop door de geopende deur. Test een bestaand opgeslagen huis naast een nieuw leeg perceel, smal en breed desktop, met dezelfde bediening en zonder coördinaten. Houd dierenverzorging en prijsbalans buiten deze ronde.

## Zijstraten: uitbreiden zonder de stad opnieuw op te slaan

De grachtwijken krijgen een zijhof met twee aansluitingen op een bestaande straat. Vanaf de
wereldcode kiest de generator per wijk een van vier straatprofielen, de bochten, gevels en
daken. Gevels hergebruiken de bouwcatalogus. Het plan, de loopruimte en de wereldkaart gebruiken
dezelfde geometrie. Bestaande straten, lespunten en opgeslagen posities veranderen niet.

`dist/city-side-streets.js` bewaart de eerste versie van dit aanvullende recept. De game laadt
maximaal drie nabije wijken tegelijk, de wereldkaart toont maximaal vijf. De huidige wereld
heeft een vaste bovengrens van 10.001 wijken. De nieuwe gebouwen geven de wijk vorm; ze hebben
nog geen betreedbare interieurs of eigen opdrachten.

De eerste 25 grachtwijken hebben daarnaast een herkenbare avonturenstraat aan de
andere kant van de gracht. Elk straatrecept heeft twee aansluitingen op de kade
en een straatopdracht. Het recept gebruikt vijf profielen voor breedte, bochten
en materialen. De kaart toont de opgaven; de tijdelijke radar toont ook nabije
zakkenrollers. Een zakkenroller kan één keer maximaal vijf B-punten afpakken,
geen sleutels. Alleen opgeloste opgaven en afgehandelde ontmoetingen komen in
de bewaarde voortgang. De lesmodus blijft de door de docent gekozen vragen en
leslocaties gebruiken; de extra straatopgaven zijn voor vrij spelen.

## Vondstensteegjes

Bij de eerste 25 avonturenstraten heeft het bestaande straatrecept twee extra
aansluitingen naar een smalle steeg. Per steeg bepaalt een vast verhaal welk
voorwerp er ligt en welke twee plekken je kunt onderzoeken. Je pakt het
voorwerp op met de gewone interactietoets, leest de aanwijzing en gebruikt het
bij de passende plek. Een verkeerde keuze kost niets en laat het voorwerp in
je bezit. Kaart en radar onderscheiden vondsten en mogelijke bestemmingen.
Op de passende plek verschijnt een leervraag over de vondst met vak, niveau en
drie keuzes. Een fout antwoord kost niets; een goed antwoord geeft uitleg én
B-punten. De 25 vragen staan per vaste opdracht-ID in `dist/city-find-quizzes.js`.
Alleen in vrij spelen; de lesvragen en database wijzigen niet.

De 13 herbruikbare vondstmodellen zijn lichte onderdeeltjes met stabiele ID,
versie, categorie en maat in `dist/city-find-models.js`; de bewerkbare
bron is de procedurele geometrie (geen extern GLB-bestand). Dit zijn
speelobjecten, geen koopbare bouwdelen. De save bewaart alleen opgepakt of
afgerond per vaste opdracht-ID, nooit een objectkopie. Voltooien en B-punten
bewaren gebeurt in dezelfde save. Een plek geeft pas een andere vraag nadat
op tien verschillende andere stadsplekken een opdracht is afgerond. Een
vroeg bezoek toont alleen ‘Kom later terug voor een nieuwe vraag.’ Per speler
worden aantallen voltooiingen en maximaal elf recente unieke plek-ID’s
bewaard. Oude saves behouden afgeronde vondsten en doorlopen ook de wachtronde.
