# tests/guard

Las pruebas que cuidan el repositorio y lo que Telar promete a quien lo usa.

## Publish

El workflow `Publish` (`.github/workflows/publish.yml`) publica `@deducoder/telar` en npm con cada tag `vX.Y.Z`, si el tag es la versión de `package.json`. Usa el secreto `NPM_TOKEN` del repositorio. Lanzado a mano (Actions > Publish > Run workflow) solo dice si npm acepta el token: no publica.

Para publicar a mano, entra con `npm login`, ponte en el tag (`git switch --detach vX.Y.Z`) y corre `npm publish`. Sale el mismo paquete, porque todo lo que lleva ya está construido en Git. `tests/guard/publish.test.ts` cuida las dos cosas.

## Changes of the public API

`tests/guard/changelog.test.ts` falla si a una versión le falta una de sus cuatro listas (Added, Changed, Breaking y Deprecated), si un cambio de Changed o de Breaking no dice `Antes:`, `Después:` y `Revisa:`, o si la versión de `package.json` no tiene su sección; al publicar una versión, `## Unreleased` pasa a ser su `## vX.Y.Z`.

Telar no publica un cambio que rompe sin anunciarlo. `tests/guard/api.test.ts` compara lo público de `develop` con el último tag (clases públicas, tokens, props de cada componente con su tipo, exports de `package.json` e ids de acento y de par tipográfico) y falla, nombrando lo que cambió, si algo se quitó o cambió de tipo y no está en la lista Breaking del `CHANGELOG.md` de la versión (`## Unreleased` o una versión posterior al tag), o si se quitó sin haber estado antes en Deprecated de una versión ya publicada. Una clase también cuenta como anunciada cuando se va con su componente: su entrada de `check/removed.json` dice cuál en `with` (`"t-fab": { …, "with": "Fab" }`), ese componente está en Deprecated de una versión ya publicada, se quita en este mismo cambio y en el último tag la clase era solo suya (su `.svelte` la nombra y ninguno de los componentes que se quedan). Sigue necesitando su propio elemento en Breaking. Agregar algo público, o cambiar algo interno, no falla. Cada elemento de esas listas empieza con el nombre en comillas invertidas: `t-btn`, `--surface`, `Sheet.onsubmit`, `./hold.js`, `accent:jade` o `pair:sobria`. Una clase que pasa de pública a interna cuenta como quitada. Las pruebas necesitan los tags (`git fetch --tags`); el workflow `Deploy` trae toda la historia.

Un nombre público se depreca en una versión y se quita en la siguiente, salvo que Daniel decida lo contrario. Mientras está deprecado sigue funcionando: un prop de un componente lo declara con `deprecated({ component, name, replacement, removedIn })` de `components/shared/deprecated.ts` dentro de un `$effect` cuando el producto lo usa, y avisa una sola vez en consola, solo en desarrollo, con su reemplazo y la versión que lo quita (`Sheet: \`action\` is deprecated, use \`headAction\`; it is removed in v0.10.0.`); en producción no avisa. `replacement` es un nombre, una lista de nombres que se usan juntos (`['QrCode', 'CopyButton']`) o no va, cuando nada lo reemplaza. Un componente completo se declara igual, con su propio nombre en `name`. Una clase deprecada se anota en `styles/deprecated.json` (`{ "t-old": { "replacedBy": "t-new", "removedIn": "0.10.0" } }`) y, cuando su reemplazo es otra clase, comparte cada regla de `telar.css` con ella (`.t-old,.t-new{…}`), así que se ve igual; sin reemplazo no lleva `replacedBy` y conserva sus reglas. Una clase que se va con su componente dice cuál en `with`, y el CHANGELOG la nombra en la línea de ese componente. Un token deprecado se anota igual en `tokens/deprecated.json` y `tokens.css` lo escribe como `--old:var(--new)`, en claro y en oscuro. `tests/guard/deprecation.test.ts` falla, nombrándolo, si un nombre deprecado no está en Deprecated del `CHANGELOG.md` con su reemplazo y la versión que lo quita (la siguiente a la que lo depreca), si una clase deprecada se quedó sin reglas o si una que otra clase reemplaza tiene una regla que esa no comparte.

## Fixed waits

Una prueba espera un resultado, nunca un tiempo fijo: en una máquina lenta el tiempo se acaba antes que el trabajo y la prueba falla sin que haya un defecto. `tests/guard/fixed-waits.test.ts` falla si una prueba, o una ayuda de las pruebas, agrega un `waitForTimeout` o un `setTimeout` con un tiempo, y dice en qué archivo y línea está y qué usar en su lugar. Un `setTimeout` sin tiempo, o con 0, solo deja pasar el turno y no cuenta.

Las que ya estaban viven en `tests/guard/fixed-waits.json`, por archivo y con el texto de su línea, así que moverlas de línea no cambia nada.
