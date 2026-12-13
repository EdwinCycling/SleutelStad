# Sleutelstad · Ontwerpkeuzes voor 9–12 jaar

**Status:** voorstel. Kies eerst de stijl; maak daarna één leidend `DESIGN.md` en een gedeelde componentenbibliotheek. Deze keuzes zijn nog geen wijzigingen aan het spel.

## Drie richtingen met dezelfde schermopbouw

| Richting | Referentie | Wat we overnemen | Keerzijde |
| --- | --- | --- | --- |
| **A · Stadsavontuur (voorkeur)** | [Animal Crossing: NookPhone](https://animalcrossing.nintendo.com/new-horizons/explore/) | Eén plek voor spullen, opdrachten en voortgang. Diepgroene laag over de eigen 3D-stad, amber voor de volgende actie, heldere miniaturen. | Donker mag de plaatjes en tekst niet minder leesbaar maken. |
| **B · Bouwatelier** | [LEGO Builder](https://www.lego.com/en-gb/builder-app) | Lichte werktafel, onderdelen als herkenbare 3D-stukken, warme baksteenkleur als accent. | Werkt sterk in de bouwplaats; minder uitgesproken avontuurlijk op straat. |
| **C · Expeditieboek** | [Minecraft Education: portfolio](https://edusupport.minecraft.net/hc/en-us/articles/360047555551-Assessment-Tools-Cameras-Portfolio-Book-Quill) | Lichtblauw en wit als ontdekkersboek: wat bezocht, gemaakt en afgerond is. | Risico dat het als een schoolportaal voelt als de voortgang te veel aandacht krijgt. |

De bijlage gebruikt echte Sleutelstad-miniaturen voor sfeer; saldo en voorraad zijn voorbeelden. Het bestaande raam is al plaatsbaar; winkelvoorraad voor bankje en plantenbak is nog een voorstel. De beste mix volgens Eddy: **A als uitstraling, B voor het kiezen van onderdelen**. Geen verschillende stijlen per spelpagina.

## Welke DESIGN.md nemen we als basis?

- [Google Labs DESIGN.md](https://github.com/google-labs-code/design.md): openbare **structuur**, met tokens voor kleur, typografie, ruimte en onderdelen. Geen kant-en-klare stijl voor kinderen.
- [Duolingo DESIGN.md van Duply](https://github.com/Duply-AI/design-md/blob/main/designs/duolingo/DESIGN.md): een echt downloadbaar communityvoorbeeld maar geen officiële specificatie. De makers noemen veel waarden afgeleid. Alleen als voorbeeld van opbouw. Gebruik desgewenst [Duolingo's eigen uitleg over vormtaal](https://blog.duolingo.com/shape-language-duolingos-art-style/) als inspiratie, niet hun merkuitstraling of streaks.
- [NN/g met geobserveerde tests bij kinderen](https://www.nngroup.com/articles/childrens-websites-usability-issues/): 9–12-jarigen apart behandelen; test met de doelgroep zelf. Deze bronnen helpen kiezen, ze bewijzen niet welke Sleutelstad-stijl het beste werkt.

## Eén gedeelde componentenbibliotheek

Gebruik bestaande webtechniek: gewone HTML voor bediening, gedeelde CSS-tokens voor vorm en kleine herbruikbare JavaScript-componenten waar gedrag nodig is. Geen tweede frontendraamwerk alleen voor deze bediening. Gebruik de volgende bouwstenen eerst in Mijn stad en vervolgens op de winkel- en bouwplaats-schermen. Geen per-scherm afwijkende knoppen of zelfgemaakte klonen.

| Onderdeel | Vast gedrag |
| --- | --- |
| **Actieknop** | Primair voor één hoofdactie, secundair voor alternatieven, rustig voor sluiten. Tekst naast pictogram; vaste hover, focus, indruk- en uitgeschakelde toestand. |
| **Tabbalk** | Mijn spullen, Opdrachten, Voortgang. Actief herkenbaar zonder alleen kleur. Toetsenbordnavigatie en zichtbare focus. |
| **Kaart** | Zelfde raster/spacing voor spullen en opdrachten. Voorraad en geplaatst apart; opdracht bevat plek, vak, niveau en beloning. Lege lijst krijgt een korte volgende stap. |
| **Dukatenlabel** | Eén weergave en bron in stad, winkel en werf. Geen koopknop op het saldo. |
| **Paneel** | Vaste kop, tabbladen en sluitknop. Alleen inhoud scrolt. Esc sluit, focus keert terug naar opening, spel ontvangt geen bouw- of looptoetsen zolang het paneel open is. |
| **Korte melding** | ‘Raam geplaatst’ en eventueel ‘Ongedaan maken’. Een fout legt uit wat wél kan, zonder rood als enig signaal. |
| **Voortgangskaart** | Eerst gebouwd en ontdekt, pas daarna actieve speeltijd. Geen ranglijst, streak of beloning voor langer spelen. |

Beoordeel na de keuze dezelfde onderdelen met normaal en groter lettertype in een smal laptopvenster en op een breed desktopscherm. Op breed scherm drie voorraadkaarten naast elkaar, op smal één of twee zonder horizontaal scrollen; geen telefoonbediening in deze fase. Laat het werkende voorbeeld dezelfde componenten importeren als het spel, zodat de documentatie niet kan afwijken van de werkelijke bediening.
