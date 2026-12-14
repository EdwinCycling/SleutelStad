---
name: Sleutelstad
description: Stadsavontuur met onderdelenkaarten uit Bouwatelier voor spelers van 9 tot 12 jaar.
colors:
  world-overlay: "#102A2B"
  surface: "#183637"
  surface-border: "#53716B"
  text: "#FFF5E1"
  text-secondary: "#C2D8CC"
  action: "#F4BF68"
  on-action: "#27281D"
  parts-card: "#FFF8ED"
  parts-preview: "#EFE1CC"
  on-parts-card: "#292D25"
  on-parts-secondary: "#565B4D"
---

# Sleutelstad · Stadsavontuur + Bouwatelier

Edwins keuze: A met de onderdelenkaarten van B. De stad is zichtbaar achter een rustig, diepgroen paneel. Goud geeft de volgende actie aan. Alleen voorraadkaarten hebben een warm lichte achtergrond en donker schrift, zodat echte 3D-miniaturen direct herkenbaar zijn. Geen ander thema voor winkel of werf.

## Typography

Gebruik een bestaande of systeem-sans-serif. Lopende tekst standaard 16px, tab- en knoptekst minimaal 16px, page heading circa 32px. Kort Nederlands: ‘Mijn spullen’, ‘Te doen’, ‘Gedaan’, ‘Terug naar het spel’. Geen beheer- of schooltaal.

## Layout & Spacing

Gebruik een 4/8px ritme, minimaal 16px tussen kaarten, 24–32px rond hoofdinhoud. Op breed desktop drie kaarten naast elkaar, op smaller laptopvenster twee, zo nodig één. Geen horizontale scrollbar. De kop met tabs en de sluitknop blijft in beeld; alleen de inhoud scrollt. Geen telefoonbediening in deze fase.

## Shapes

Kaart en tab circa 12px afgerond, hoofdpaneel circa 20px. Bedienbare elementen hebben een comfortabele hoogte (richtwaarde 44px). Gebruik geen doorschijnende textlaag op een drukke achtergrond.

## Components

Gebruik één componentenbibliotheek voor stad, winkel en werf. Dezelfde selectie- en fouttoestanden overal; kleur is nooit het enige signaal.

- **Actieknop:** primair amber, secundair donker met rand, sluiten met tekst. Zichtbare focus en disabled.
- **Paneel:** gebruik een toegankelijk dialog met kop, vaste sluitknop, Escape en focusherstel. Geen lopen/bouwen of spelklok terwijl het overzicht openstaat.
- **Tabs:** Mijn spullen, Opdrachten, Voortgang. Actieve staat zichtbaar en hoorbaar; toetsenbord werkt.
- **Spullenkaart:** echte catalogusminiatuur waar aanwezig, korte naam, voorraad en aantal geplaatst apart. Op de werf kunnen geldige onderdelen worden gekozen om te plaatsen; in de stad alleen bekijken. Lege voorraad krijgt uitleg.
- **Opdrachtkaart:** titel, locatie, vak, niveau en bestaande beloning. Te doen / Gedaan; toon bestaande blokkade, hintinstelling en taakvolgorde. Alleen kaartmarkering aanbieden als de locatie betrouwbaar aan de bestaande radar te koppelen is.
- **Dukatenlabel:** één bron van waarheid, enkel spelgeld. Geen koopknop op het saldo. Dezelfde knopweergave en transactiedefinitie in winkel en werf.
- **Voortgang:** eerst wat een speler maakte, deed of ontdekte; alleen echte geregistreerde gebeurtenissen tonen. Vandaag/totaal alleen actieve lokale speeltijd. Geen ranglijst, streak of beloning voor langer spelen.
- **Melding:** kort en concreet ('Raam geplaatst'). Waar passend één duidelijke vervolghandeling.

Zie `docs/Mijn-Sleutelstad.md` en `docs/Sleutelstad-DESIGN-keuzes.md` voor bronverwijzingen en de acceptatie voor 9–12 jaar. Eén afgeschermde testversie, geen spelersuitrol.

## Iconen

Gebruik de gedeelde SVG-set in `dist/ui/icons.svg` met `icons.css` (en `icon()` voor dynamische schermen). Gebruik overal hetzelfde teken voor dezelfde actie: sleutel, dukaat, wereldkaart, radar, winkel, voorraad en bouwplaats. Combineer iconen met een Nederlands label waar een speler een keuze maakt. Geef decoratieve SVG's geen eigen focus of naam. Het tabbladicoon gebruikt het goudkleurige sleutelmerk op donkergroen.
