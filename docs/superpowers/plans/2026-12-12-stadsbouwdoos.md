# Stadsbouwdoos Implementation Plan

> Use test-driven development and verification before completion.

**Goal:** Bouw dezelfde Blender-onderdelen op meerdere manieren, deterministisch in opeenvolgende wijken.

**Architecture:** Een pure receptfunctie kiest onderdelen en plaatsing. De wereldkit assembleert en hergebruikt de modellen met hun native pivots. Assets worden alleen voor de nabij geladen wijken in de scene geplaatst.

**Tech Stack:** Blender, glTF, Three.js, bestaande Canvas-terugval, Node tests.

**Spec:** docs/superpowers/specs/2026-12-12-stadsbouwdoos.md

- [x] Test eerst deterministische, verschillende recepten en native uitlijning.
- [x] Implementeer receptkeuze, plaatsing met vrij pad en veilige visuele terugval.
- [ ] Controleer herladen, tweede wijk en gewijzigde wereldcode. Controleer platformbundel en behoud private publicatie.
