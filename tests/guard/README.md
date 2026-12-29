# tests/guard

Las pruebas que cuidan el repositorio y lo que Telar promete a quien lo usa.

## Publish

El workflow `Publish` (`.github/workflows/publish.yml`) publica `@deducoder/telar` en npm con cada tag `vX.Y.Z`, si el tag es la versión de `package.json`. Usa el secreto `NPM_TOKEN` del repositorio. Lanzado a mano (Actions > Publish > Run workflow) solo dice si npm acepta el token: no publica.

Para publicar a mano, entra con `npm login`, ponte en el tag (`git switch --detach vX.Y.Z`) y corre `npm publish`. Sale el mismo paquete, porque todo lo que lleva ya está construido en Git. `tests/guard/publish.test.ts` cuida las dos cosas.

## Changes of the public API

`tests/guard/changelog.test.ts` falla si a una versión le falta una de sus cuatro listas (Added, Changed, Breaking y Deprecated), si un cambio de Changed o de Breaking no dice `Antes:`, `Después:` y `Revisa:`, o si la versión de `package.json` no tiene su sección; al publicar una versión, `## Unreleased` pasa a ser su `## vX.Y.Z`.

Telar no publica un cambio que rompe sin anunciarlo. `tests/guard/api.test.ts` compara lo público de `develop` con el último tag (clases públicas, tokens, props de cada componente con su tipo, exports de `package.json` e ids de acento y de par tipográfico) y falla, nombrando lo que cambió, si algo se quitó o cambió de tipo y no está en la lista Breaking del `CHANGELOG.md` de la versión (`## Unreleased` o una versión posterior al tag), o si se quitó sin haber estado antes en Deprecated de una versión ya publicada. Una clase también cuenta como anunciada cuando se va con su componente: su entrada de `check/removed.json` dice cuál en `with` (`"t-fab": { …, "with": "Fab" }`), ese componente está en Deprecated de una versión ya publicada, se quita en este mismo cambio y en el último tag la clase era solo suya (su `.svelte` la nombra y ninguno de los componentes que se quedan). Sigue necesitando su propio elemento en Breaking. Agregar algo público, o cambiar algo interno, no falla. Cada elemento de esas listas empieza con el nombre en comillas invertidas: `t-btn`, `--surface`, `Sheet.onsubmit`, `./hold.js`, `accent:jade` o `pair:sobria`. Una clase que pasa de pública a interna cuenta como quitada. Las pruebas necesitan los tags (`git fetch --tags`); el workflow `Deploy` trae toda la historia.

Un nombre público se depreca en una versión y se quita en la siguiente, salvo que Daniel decida lo contrario. Mientras está deprecado sigue funcionando: un prop de un componente lo declara con `deprecated({ component, name, replacement, removedIn })` de `components/shared/deprecated.ts` dentro de un `$effect` cuando el producto lo usa, y avisa una sola vez en consola, solo en desarrollo, con su reemplazo y la versión que lo quita (`Sheet: \`action\` is deprecated, use \`headAction\`; it is removed in v0.10.0.`); en producción no avisa. `replacement` es un nombre, una lista de nombres que se usan juntos (`['QrCode', 'CopyButton']`) o no va, cuando nada lo reemplaza. Un componente completo se declara igual, con su propio nombre en `name`. Una clase deprecada se anota en `styles/deprecated.json` (`{ "t-old": { "replacedBy": "t-new", "removedIn": "0.10.0" } }`) y, cuando su reemplazo es otra clase, comparte cada regla de `telar.css` con ella (`.t-old,.t-new{…}`), así que se ve igual; sin reemplazo no lleva `replacedBy` y conserva sus reglas. Una clase que se va con su componente dice cuál en `with`, y el CHANGELOG la nombra en la línea de ese componente. Un token deprecado se anota igual en `tokens/deprecated.json` y `tokens.css` lo escribe como `--old:var(--new)`, en claro y en oscuro. `tests/guard/deprecation.test.ts` falla, nombrándolo, si un nombre deprecado no está en Deprecated del `CHANGELOG.md` con su reemplazo y la versión que lo quita (la siguiente a la que lo depreca), si una clase deprecada se quedó sin reglas o si una que otra clase reemplaza tiene una regla que esa no comparte.

## Removed names

Lo que se quita no deja rastro: ni en el código, ni en una prueba, un ejemplo, una captura o un texto. `tests/guard/removed.test.ts` busca cada componente, clase y token que `check/removed.json` da por quitado desde v0.16.0 en todos los archivos del repositorio, y falla con el archivo y la línea donde encuentra uno. Pocos archivos sí lo nombran, como el `CHANGELOG.md` y las pruebas que comprueban que ya no está: la prueba los lista uno por uno, con su razón, y falla si uno ya no lo necesita. Una prop no se busca, porque su nombre suele ser una palabra común o el de una prop que otra pieza conserva: de ella se encarga `tests/guard/api.test.ts`, que lee las props de cada componente. Tampoco una clase que solo dejó de ser pública y Telar sigue dibujando.

## Fixed waits

Una prueba espera un resultado, nunca un tiempo fijo: en una máquina lenta el tiempo se acaba antes que el trabajo y la prueba falla sin que haya un defecto. `tests/guard/fixed-waits.test.ts` falla si una prueba, o una ayuda de las pruebas, agrega un `waitForTimeout` o un `setTimeout` con un tiempo, y dice en qué archivo y línea está y qué usar en su lugar. Un `setTimeout` sin tiempo, o con 0, solo deja pasar el turno y no cuenta.

Las que ya estaban viven en `tests/guard/fixed-waits.json`, por archivo y con el texto de su línea, así que moverlas de línea no cambia nada. Esa lista solo se acorta: la prueba también falla si nombra una espera que ya no existe, para que se borre, o si tiene una más que la de `develop` cuando salió la rama. Una espera puede irse con su prueba a otro archivo. Donde Git no tiene `develop`, como en el workflow `Deploy`, la lista no se compara con la suya.

Cuando la prueba comprueba el tiempo mismo, como lo que tarda en salir una ayuda, la espera se queda y dice su razón en su línea o en la de arriba: `// fixed wait: <razón>`. Sin razón escrita, falla.

## Type scale

Todo texto de un componente usa uno de los nueve estilos de `type.interface` en `tokens/tokens.json`. `tests/guard/type-scale.test.ts` lee cada regla de `styles/telar.css` y falla con su selector y lo que da cuando no es de los nueve: el tamaño junto con su renglón y con su letra, serif o sans, y un peso que no es 400 ni 500, también en el código. Lee igual lo que escribe un componente: en su `style`, en `style:font-size`, en `style.fontSize`, en `setProperty` y en el `font-size` de un dibujo; ahí también falla una medida que se calcula al correr.

Lo que se dibuja fuera de la escala está en la lista `APART` de esa prueba, cada uno con su razón: la marca, las iniciales de 120, la barra con cinco lugares en menos de 360 y los renglones que solo centran un texto en su caja. Cada una nombra un selector completo y todo lo que da su regla. Un texto que puede usar uno de los nueve no va ahí. El código, en Plex Mono, tiene sus propias medidas.

El manual, las galerías y los escenarios cumplen lo mismo en sus propios estilos. Ahí un texto en serif es un titular o un texto que se lee, con el tamaño de la escala editorial, y la cabeza de una tabla usa `table-head`. Lo demás que queda fuera está en `APART_MANUAL`: solo la muestra de letras de Typography. La misma prueba revisa que se carguen solo los pesos de `type.families.weights`.
