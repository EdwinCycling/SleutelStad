# Sleutelstad

Een browsergame voor laptop en pc. Verken de stad, los opdrachten op en gebruik je dukaten om op je eigen kavel te bouwen. De huidige proef bewaart voortgang in je browser. Er zijn geen accounts, database, geheime sleutels of omgevingsvariabelen nodig.

## Lokaal testen

Met Node.js 24:

```sh
node --test
python3 -m http.server 4173 --directory dist
```

Open `http://localhost:4173/`. Alleen op localhost krijgt een testspeler eenmalig 500 extra dukaten. De gewone voortgang en voorwaarden zijn ongewijzigd op een gehoste link.

## Netlify koppelen

Importeer de GitHub-repository in Netlify en kies `main` als productiebranch wanneer je de webproef wilt publiceren. Laat de basisdirectory op de repo-root staan. `netlify.toml` stelt Node.js 24, `node --test` en publicatiemap `dist` in. Het is een statische site met afzonderlijke HTML-pagina's: gebruik geen algemene SPA-redirect. Er is geen buildsleutel of server nodig.

Bij de eerste deploy: controleer het startscherm, open De Steenwerf via de stad en test het bewaren na herladen. Verifieer ook dat een 3D-model en een ontbrekend bestand respectievelijk laden en een 404 krijgen. Een Netlify-link is standaard bereikbaar voor wie de URL kan openen. De ingestelde `noindex` is geen toegangsbeveiliging. Lokale voortgang gaat niet mee naar het nieuwe webadres.
