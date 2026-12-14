# Wijkagent en buurtbewoner

Beide modellen gebruiken sleutelstad-mens-1. Gebruik één animatie tegelijk met korte overgangen. Wijkagent heeft Idle, Walk op de plaats en Greet. De bewoner start met SitIdle en keert daar na SitGreet naar terug. Start de clip voor het eerste zichtbare frame, anders toont de rig de staande bindpose.

Zet buurtbewoner en bouwdoos/bank op exact dezelfde wereldpositie en draaiing, schaal 1. De GLB-oorsprong ligt midden onder de bank op de bestrating. Y omhoog, +Z vooruit, meters. Vloer 0, zitvlak 0,487. De bank staat alleen in de Blender-studio. De twee schoenpunten steken vóór de bank uit. Houd daar bij routeplaatsing rekening mee.

De vijf meshgroepen en materiaalnamen volgen de eerdere set. Gebruik wissel.mjs voor één kledingstuk of kapsel. Laat de broek van de bewoner bij voorkeur zitten en wissel de kleur. Deze pasvorm is op de bank gecontroleerd. Een compatibel skelet garandeert geen zitcontact met een andere broek. zakkenroller-palet.json bevat optionele sRGB-waarden voor de bestaande geometrie. Palet.jpg gebruikt de oorspronkelijke Personages.blend.

Bouw vanuit tooling/personages in de checkout met bash buurt.sh final (Blender 4.3 voor de bron en export, lokaal geïnstalleerde Blender 5.3 voor Cycles). Voer vanuit de uitvoermap buurtfiguren uit met Node en Three.js r180

    node ../sleutelstad/tooling/personages/controle.mjs ../sleutelstad/dist/vendor buurt

De controle gebruikt beide bankmodellen uit de checkout, bemonstert op 30 Hz, vergelijkt de laagste vertices boven het zitvlak en beide zoolhoogten en controleert bij de start van elke zitclip het contact met het hout via een verticale straal. Geen continue simulatie tussen frames. Herimport.jpg toont de Lite-bestanden in Blender. Webversies hebben inkleurbare materialen zonder de procedurele studio-bump.
