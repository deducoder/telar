# check

Lo que un producto necesita para subir de versión: qué cambió, qué tiene que cambiar en su código y qué publica el paquete.

## Check before you upgrade

Qué cambia en cada versión está en `CHANGELOG.md` y en la página Changes del manual, que se dibuja de ese mismo archivo. Antes de subir de versión, lee sus listas Changed, Breaking y Deprecated: cada cambio de Changed y de Breaking dice `Antes:`, `Después:` y `Revisa:`.

`telar-check` lista lo que el código de un producto tiene que cambiar para una versión de Telar. Se corre con la versión nueva ya instalada, sobre las carpetas de código y de pruebas:

```sh
npx telar-check src tests
```

Por cada uso dice el archivo, la línea, el nombre y qué usar en su lugar: clases, tokens, props y sus valores, ids de acento y de par tipográfico y archivos del paquete que Telar quitó o deprecó, y las piezas internas que el producto usa en su marcado, su CSS o sus pruebas. Una pieza interna no tiene reemplazo: se quita. Lee los archivos `.svelte`, `.html`, `.css`, `.scss`, `.sass`, `.less`, `.pcss`, `.postcss`, `.styl`, `.js`, `.ts`, `.jsx`, `.tsx`, `.vue`, `.astro`, `.svx` y `.mdx`, también en carpetas enlazadas; no entra a `node_modules`, `.svelte-kit` ni `.git`, ni a las carpetas `dist` y `build` que estén junto a un `package.json`; y no cambia ningún archivo.

También dice cada campo que está dentro de un grupo (`t-field` dentro de `t-group`, o un componente de Telar que dibuja un campo, como `Field`), en los `.svelte` y los `.html`: un campo va suelto o en una tarjeta (`t-card`). Ese estilo se quitó en v0.11.0.

| Termina con | Cuando |
| --- | --- |
| `0` | no hay nada que cambiar |
| `1` | hay usos que cambiar, así que un CI se detiene |
| `2` | no pudo revisar: no se le dijo qué, una ruta no existe o no se puede leer un `.svelte`, o un archivo de código que parece llevar un valor quitado en un mensaje |

No ve las props que viajan en `{...props}`, los nombres que el código arma al vuelo (`` `t-btn--${variant}` ``) ni las props que pasan por un componente propio que envuelve al de Telar. Las props solo se buscan en los `.svelte` que importan el componente desde `@deducoder/telar/components/`. Tampoco ve un valor que se quita, como `ok` en el `tone` de un `Notice` o en el mensaje de un `Toast`, si llega de una variable o de una función: solo si está escrito ahí mismo, también dentro de una condición. Lo mismo pasa con el `type` de un `RangeField` que ya no existe y con un número escrito como texto en su `start` o su `end`, que solo encuentra si su `type` también está escrito ahí; de un `RangeField` sin `type` no dice nada. De una ayuda de `@deducoder/telar/testing` que se quitó encuentra dónde se importa, no lo que la prueba hace con ella. En el mensaje de un `Toast` lo busca en los `.svelte`, `.js` y `.ts` (con `.mjs`, `.cjs`, `.mts` y `.cts`), no en los demás archivos. Un mensaje no dice para qué componente es: cualquier objeto o tipo tuyo con `tone` y `text` cuenta como el de un `Toast`, así que uno que no lo es también aparece si su `tone` es `ok` o `error`. Un campo cuenta como agrupado solo si es hijo del grupo, también a través de `{#if}`, `{#each}`, `{#key}` y `{#await}`; no ve el grupo que da una expresión o `class:t-group={x}`, y un archivo con grupo que no se puede leer como Svelte (una plantilla de otra herramienta) no se revisa por campos, aunque sí por lo demás. Como compara texto, un comentario que nombra una clase también aparece. Lo quitado está en `check/removed.json`; una prueba falla si algo de Breaking del `CHANGELOG.md` no está ahí. Un prop que solo cambia de tipo se anota con `{ "retyped": true }`, y un nombre que sigue existiendo y solo cambia lo que hace, con la versión que lo cambió (`{ "changed": "unreleased" }`, que toma su número al publicar): ninguno de los dos se lista, porque sigue ahí, y la marca de un cambio solo vale para el Breaking de su versión. Un prop que se queda y acepta menos lleva además desde cuándo (`since`) y qué acepta: solo esos textos (`only`), o un número y ningún texto con esos `type` (`number`); ese sí se lista donde un producto escribe lo que ya no acepta.

Del `tone` en el mensaje de un `Toast` tampoco ve:

- el que se asigna después: `message.tone = 'ok'`;
- el que llega de una constante: `const tone = 'ok'` y luego `{ tone, text }`;
- el de un alias de tipo: `type Tone = 'ok' | 'info'`;
- el valor por defecto al desestructurar: `{ tone = 'ok' }`;
- el de una llave calculada: `{ ['tone']: 'ok' }`;
- el de un objeto sin `text` propio: `{ ...base, tone: 'ok' }`.

## What the package publishes

El paquete publica solo siete entradas: `@deducoder/telar/tokens.css`, `@deducoder/telar/telar.css`, `@deducoder/telar/theme-boot.js`, `@deducoder/telar/hold.js`, `@deducoder/telar/page-change.js`, `@deducoder/telar/testing` y `@deducoder/telar/components/<Nombre>.svelte`. Cualquier otra ruta falla al importarla.

Telar trae una dependencia de ejecución, con versión exacta y sin acción tuya: `qrcode-generator` (MIT), que usa solo `QrCode` para dibujar el QR como SVG en el navegador, sin red.
