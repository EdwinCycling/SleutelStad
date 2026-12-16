# Springparcours in de Paardenweide

> Ontwerp voor de bestaande openbare oefenkavel van SleutelStad. Werk test-first, met één werkcheckout en dezelfde Netlify-ingang.

**Doel:** op een gezadeld paard of pony zelf een laag parcours rijden, met duidelijk springmoment en een zichtbare springruiter. Gewoon rondrijden blijft mogelijk.

**Ontwerp:** een trainingshoek in dezelfde omheinde weide, met opstapblok, grondbalken, kleurige staanders, drie oplopende lage sprongen en nummers. Benader recht en vooruit, wacht op ‘Spatie: spring’ en druk zelf. Bij verkeerd aanrijden of een open hek spring je niet. Geen wedstrijdklok of straffen in deze eerste proef. Een springanimatie laat ruiter en paard samen bewegen; geen automatische vrije sprong over hekken.

**Bouw:** Three.js, bestaande bibliotheek en erfregels, aparte pure rekenmodule voor de sprong, Blender-bron voor ruiter en houten hindernissen.

## Uitvoering en acceptatie

- [ ] **Astra Medium · visuele set.** Lever origineel, passend model van een ruiter met helm, laarzen en twee poses (rechtop en voorover), plus grondbalk, opstapblok en verstelbare staanders met balk. Y omhoog, +Z vooruit. Ruiter heeft zadel-anker en geen dubbele zadelteksturen, sprongen hebben lokaal centrum op grond en balk op afgesproken hoogte. Lever bewerkbare bronnen, GLB's, optionele voorvertoning en basisvalidatie van afmetingen. Gebruik geen bestaande beschermde modellen of herkenbare merken.
- [ ] **Luna High · invoer en botsing.** Voeg pure tests en runtime toe: spatie bij recht aanrijden, één sprong per nieuwe toetsdruk, landingsplek binnen dezelfde gesloten weide, niet door zijstaanders of gewone omheining, geen afstappen midden in de sprong, geen toegang voor bezoekers. Mis? Stop vóór de balk, draai rustig terug en probeer opnieuw.
- [ ] **Oefenerf.** Plaats oefenobjecten in een hoek, laat voor de bestaande poort en dieren vrije routes, nummer drie hindernissen en toon alleen een kort seintje als springen kan. Helpen zonder automatische sprong. Verander geen cloudopslag, accounts of bestaand erf.
- [ ] **Visuele integratie.** Montage van de ruiter op bestaande rugankers; overgang zit → voorover → zit. Camera behoudt zicht op paard, ruiter, balk en landing. Controleer aansluiting bij de kleine Shetlander én bij de Fries. Geen echte paardeninstructie: afmetingen en timing zijn spelkeuzes.
- [ ] **Verificatie.** Node-tests en diffcheck. Chromium/WebGL2 vanuit het echte startmenu: poort in/uit, normaal rijden, verkeerde timing weigeren, drie goede sprongen, hek/obstakels respecteren, afstappen en een tweede rit. Bewijs met spelbeeld of korte clip. Alleen na groen via GitHub main naar dezelfde Netlify-demo; verifieer commit en speelbare ingang.
