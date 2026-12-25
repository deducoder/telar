# check

Lo que un producto necesita para subir de versión: qué cambió, qué tiene que cambiar en su código y qué publica el paquete.

## Check before you upgrade

Qué cambia en cada versión está en `CHANGELOG.md` y en la página Changes del manual, que se dibuja de ese mismo archivo. Antes de subir de versión, lee sus listas Changed, Breaking y Deprecated: cada cambio de Changed y de Breaking dice `Antes:`, `Después:` y `Revisa:`.

`telar-check` lista lo que el código de un producto tiene que cambiar para una versión de Telar. Se corre con la versión nueva ya instalada, sobre las carpetas de código y de pruebas:

```sh
npx telar-check src tests
```

Por cada uso dice el archivo, la línea, el nombre y qué usar en su lugar: clases, tokens, props y sus valores, ids de acento y de par tipográfico y archivos del paquete que Telar quitó o deprecó, y las piezas internas que el producto usa en su marcado, su CSS o sus pruebas. Una pieza interna no tiene reemplazo: se quita. Lee los archivos `.svelte`, `.html`, `.css`, `.scss`, `.sass`, `.less`, `.pcss`, `.postcss`, `.styl`, `.js`, `.ts`, `.jsx`, `.tsx`, `.vue`, `.astro`, `.svx` y `.mdx`, también en carpetas enlazadas; no entra a `node_modules`, `.svelte-kit` ni `.git`, ni a las carpetas `dist` y `build` que estén junto a un `package.json`; y no cambia ningún archivo.

También dice cada campo que está dentro de un grupo (`t-field` dentro de `t-group`, o un componente de Telar que dibuja un campo, como `PasswordField`), en los `.svelte` y los `.html`: un campo va suelto o en una tarjeta (`t-card`). Ese estilo se quitó en v0.11.0.

| Termina con | Cuando |
| --- | --- |
| `0` | no hay nada que cambiar |
| `1` | hay usos que cambiar, así que un CI se detiene |
| `2` | no pudo revisar: no se le dijo qué, una ruta no existe o no se puede leer un `.svelte`, o un archivo de código que parece llevar un valor quitado en un mensaje |

No ve las props que viajan en `{...props}`, los nombres que el código arma al vuelo (`` `t-btn--${variant}` ``) ni las props que pasan por un componente propio que envuelve al de Telar. Las props solo se buscan en los `.svelte` que importan el componente desde `telar/components/`. Tampoco ve un valor que se quita, como `ok` en el `tone` de un `Notice` o en el mensaje de un `Toast`, si llega de una variable o de una función: solo si está escrito ahí mismo, también dentro de una condición. En el mensaje de un `Toast` lo busca en los `.svelte`, `.js` y `.ts` (con `.mjs`, `.cjs`, `.mts` y `.cts`), no en los demás archivos. Un mensaje no dice para qué componente es: cualquier objeto o tipo tuyo con `tone` y `text` cuenta como el de un `Toast`, así que uno que no lo es también aparece si su `tone` es `ok` o `error`. Un campo cuenta como agrupado solo si es hijo del grupo, también a través de `{#if}`, `{#each}`, `{#key}` y `{#await}`; no ve el grupo que da una expresión o `class:t-group={x}`, y un archivo con grupo que no se puede leer como Svelte (una plantilla de otra herramienta) no se revisa por campos, aunque sí por lo demás. Como compara texto, un comentario que nombra una clase también aparece. Lo quitado está en `check/removed.json`; una prueba falla si algo de Breaking del `CHANGELOG.md` no está ahí. Un prop que solo cambia de tipo se anota con `{ "retyped": true }`, y un nombre que sigue existiendo y solo cambia lo que hace, con la versión que lo cambió (`{ "changed": "unreleased" }`, que toma su número al publicar): ninguno de los dos se lista, porque sigue ahí, y la marca de un cambio solo vale para el Breaking de su versión.

Del `tone` en el mensaje de un `Toast` tampoco ve:

- el que se asigna después: `message.tone = 'ok'`;
- el que llega de una constante: `const tone = 'ok'` y luego `{ tone, text }`;
- el de un alias de tipo: `type Tone = 'ok' | 'info'`;
- el valor por defecto al desestructurar: `{ tone = 'ok' }`;
- el de una llave calculada: `{ ['tone']: 'ok' }`;
- el de un objeto sin `text` propio: `{ ...base, tone: 'ok' }`.

## What the package publishes

El paquete publica solo siete entradas: `telar/tokens.css`, `telar/telar.css`, `telar/theme-boot.js`, `telar/hold.js`, `telar/page-change.js`, `telar/testing` y `telar/components/<Nombre>.svelte`. Cualquier otra ruta falla al importarla.

Telar trae dos dependencias de ejecución, ambas con versión exacta y sin acción tuya: `qrcode-generator` (MIT), que usan solo `CodeDisplay` y `QrCode` para dibujar el QR como SVG en el navegador, sin red; y `jsqr` (Apache-2.0), que usa solo `Scanner` y se carga únicamente cuando el navegador no tiene `BarcodeDetector`.

## Install with a key

En tu máquina basta con tu llave SSH de GitHub con acceso a `deducoder/telar`.

En CI se necesita la deploy key de solo lectura de `deducoder/telar`. Su llave privada se guarda como secret de GitHub Actions en el repositorio del producto, con el nombre `TELAR_DEPLOY_KEY`; la llave pública ya está en `deducoder/telar` y no se copia a los productos. Antes de `npm ci`, el workflow carga la llave privada en el agente SSH. Con `webfactory/ssh-agent`:

```yaml
steps:
  - uses: actions/checkout@v4
  - uses: webfactory/ssh-agent@v0.9.0
    with:
      ssh-private-key: ${{ secrets.TELAR_DEPLOY_KEY }}
  - run: npm ci
```

Si no usas esa acción, carga la llave a mano con `ssh-agent`, también antes de `npm ci`:

```yaml
- env:
    TELAR_DEPLOY_KEY: ${{ secrets.TELAR_DEPLOY_KEY }}
  run: |
    eval "$(ssh-agent -s)"
    ssh-add - <<< "$TELAR_DEPLOY_KEY"
    mkdir -p ~/.ssh && ssh-keyscan github.com >> ~/.ssh/known_hosts
    npm ci
```
