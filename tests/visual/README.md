# tests/visual

## Capturas

La comparación se hace al lanzar a mano el workflow `Visual`, no en cada push: se lanza sobre `develop`, antes de cada release (Actions > Visual > Run workflow, o `gh workflow run Visual --ref develop`). Si falla, el release no sigue hasta corregir el cambio o aprobar la captura. El workflow dibuja la galería de cada pieza (`tests/playground/pieces/`) en claro y en oscuro, a 390 y 1280 px de ancho y solo en Chromium, y la compara sin tolerancia con su captura aprobada de `tests/visual/approved/`. Un píxel distinto, una captura que falta o una aprobada que ya no corresponde a ninguna pieza hacen fallar la comparación. No publica nada.

Las capturas dependen del navegador y del sistema, así que se toman siempre en la imagen `mcr.microsoft.com/playwright` de la versión de Playwright instalada; hace falta Docker (en WSL, la integración de Docker Desktop). Los scripts montan en el contenedor el `node_modules` del equipo, así que solo se admiten Linux y WSL x64. Las familias IBM Plex salen de `tests/visual/families/` (licencia OFL, junto a ellas) y no de Google Fonts. `npm test` no corre la comparación.

- `npm run test:visual` compara. Lo que falla queda en `tests/visual/differences/` con la pieza, el modo y el ancho en el nombre: `expected` (la aprobada), `actual` (la nueva) y `diff` (lo que cambió, en rojo). En el workflow, esa carpeta se descarga como el artefacto `differences`.
- `npm run test:visual:update` aprueba lo que se dibuja ahora: reescribe solo las capturas que cambiaron y borra las que sobran. Revisa las imágenes que cambiaron y haz commit de ellas junto con el cambio que las altera.

Al actualizar Playwright, cambia también la versión de la imagen en `package.json` y en `.github/workflows/visual.yml` (`tests/guard/visual.workflow.test.ts` falla si no coinciden) y vuelve a aprobar las capturas.
