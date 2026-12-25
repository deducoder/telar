# Telar

Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.

## Origin

Un telar empieza con hilos tensos que no se mueven: la urdimbre. En la tela terminada casi no se ven, pero sostienen todo lo que se teje encima.

Telar hace ese trabajo en nuestras pantallas. Pone debajo los mismos colores, las mismas letras y las mismas piezas, siempre en su lugar, para que cada app teja encima lo suyo sin empezar de cero.

Así, quien abre una pantalla por primera vez ya sabe dónde mirar y qué tocar. Esa es la idea: que se sienta tranquilo, ordenado y de confianza, también para quien casi no usa el teléfono. Por eso Telar prefiere lo que la gente ya conoce a lo que sorprende, y lo claro al adorno.

## What it is

Cada producto resolvía su interfaz por su cuenta, y corregir una pieza inconsistente costaba sesiones de diseño, rediseño y programación. Telar reúne las piezas y reglas ya decididas (tokens, estilos y componentes de Svelte, en modo claro y oscuro) para que quien desarrolla empiece un producto o una pantalla con el diseño resuelto, sin rediseñar ni reprogramar lo que ya funcionó.

## How to create or edit a piece

El manual es la fuente del sistema: está en `tests/playground/manual/` y se publica con el playground (ver "Playground"). Trae los fundamentos (color, tipografía, espacio, iconos, estados, accesibilidad, pantallas y flujos) y una página por cada tablero de componentes, con sus estados vivos en el tema en uso, su código y sus reglas, y se busca por nombre. El canvas de Telar (https://claude.ai/artifact/CPffx3togBFHvNSX7cKEkC) queda como ejemplo de dónde salió: se conserva, pero ya no se lee para decidir ni se mantiene al día.

Una pieza nueva, o un cambio a una existente, se decide primero en el manual. Lo aprobado entra al manual; las propuestas y opciones rechazadas no.

Después entra en una versión nueva de Telar: para pasarlo a código se declara por versión en Jira. Nunca se hace directo en el producto, porque así se inventan piezas, reglas o usos sobre la marcha y cada producto termina distinto.

## Install

Telar se instala por tag de Git, no por npm. Cada versión es un tag `vX.Y.Z` del repositorio privado `deducoder/telar`.

```sh
npm install "git+ssh://git@github.com/deducoder/telar.git#v0.14.0"
```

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

La dependencia del producto es la misma de arriba, con el tag de la versión que usa: `"telar": "git+ssh://git@github.com/deducoder/telar.git#v0.14.0"`.

El paquete publica solo siete entradas: `telar/tokens.css`, `telar/telar.css`, `telar/theme-boot.js`, `telar/hold.js`, `telar/page-change.js`, `telar/testing` y `telar/components/<Nombre>.svelte`. Cualquier otra ruta falla al importarla. Los componentes necesitan Svelte 5 (`svelte` es peer dependency del producto).

Telar trae dos dependencias de ejecución, ambas con versión exacta y sin acción tuya: `qrcode-generator` (MIT), que usan solo `CodeDisplay` y `QrCode` para dibujar el QR como SVG en el navegador, sin red; y `jsqr` (Apache-2.0), que usa solo `Scanner` y se carga únicamente cuando el navegador no tiene `BarcodeDetector`.

## Use

Carga los dos archivos una vez, en este orden, porque `telar.css` usa las variables de `tokens.css`:

```css
@import "telar/tokens.css";
@import "telar/telar.css";
```

`telar.css` solo nombra las familias tipográficas, no las incluye. Cada producto carga las fuentes de los pares que usa (por ejemplo con Google Fonts o `@font-face` propios).

Todo vive bajo un elemento con la clase `telar`, que lleva tres atributos:

```html
<body class="telar" data-accent="jade" data-theme="dark">
  <main class="telar" data-accent="jade" data-type="outfit" data-theme="dark">…</main>
```

- `data-accent`: el acento del cliente, que aplica en todo el producto, público e interno. Valores: `anil`, `encino`, `teja`, `jade`, `cacao`, `grana`, `ciruela`, `ambar`, `lana`. Sin `data-accent` se usa Añil.
- `data-type`: el par tipográfico del cliente, solo en su contenido (página pública, documentos): ponlo en el contenedor de ese contenido, no en la raíz, para que la interfaz interna conserve el par base. Ese contenedor lleva la clase `telar` y repite `data-accent`, porque cada `.telar` vuelve a los valores por defecto; el modo no hace falta repetirlo, lo toma del ancestro. Valores: `fraunces`, `playfair`, `bitter`, `outfit`, `nunito`. Sin `data-type` se usa Sobria (IBM Plex).
- `data-theme`: `light` o `dark`. Un `.telar` sin `data-theme` toma el modo del ancestro más cercano que lo tenga (un `.telar` o cualquier otro elemento, como `html`) y, si ninguno lo tiene, sigue al sistema con `prefers-color-scheme`. Con `data-theme` propio usa su modo. Solo se distingue un nivel de un claro dentro de un oscuro.

Los tres cambian solo variables, así que se pueden alternar en caliente desde JavaScript sobre el mismo elemento.

Una caja dentro de `.telar` que se desplaza dibuja una barra delgada con la parte que se mueve en `--line-strong` y el carril transparente, así que sigue al tema; una fila que esconde su barra la sigue escondiendo.

### Mode before the first paint

`Theme` guarda la elección en `localStorage`, pero el producto no la conoce hasta que carga Svelte, y hasta entonces se vería el modo del sistema. `telar/theme-boot.js` es un script común, sin dependencias, que la lee antes del primer pintado: si el valor guardado es claro u oscuro, pone ese `data-theme` en `<html>`; con cualquier otro valor, sin valor o sin `localStorage`, no pone nada y no lanza error. Va en el `<head>`, antes de las hojas de estilo, y su `data-storage-key` debe ser la misma `storageKey` que se le pasa a `Theme`:

```html
<head>
  <script src="/theme-boot.js" data-storage-key="mi-producto-tema"></script>
  <link rel="stylesheet" href="/app.css" />
</head>
```

Cópialo desde `node_modules/telar/dist/svelte/shared/theme-boot.js` al servir tu producto, o impórtalo con `telar/theme-boot.js` desde tu empaquetador, y sírvelo como archivo propio, no dentro del paquete JavaScript, para que corra sin esperar a nada.

## Held links

Al mantener presionado un enlace, el navegador abre su menú y, en el iPhone, una vista previa. La regla:

1. **Si no lleva a otra dirección, es un botón**, no un enlace.
2. **Ningún enlace abre ese menú:** ni uno que lleve a otra pantalla de la misma app, sea un control (botones, pestañas, navegación, opciones de menú, avisos con acción), una fila o tarjeta de un elemento (`a.t-row`, `a.t-card--photo`), una fila ancha de escritorio (`a.t-wrow`), un enlace de texto o uno dentro de un párrafo, ni uno que sale de la app, a otro sitio, a un chat, a `tel:` o a `mailto:`, tenga forma o sea de texto. Sigue siendo un enlace y al tocarlo lleva a su destino. Lo que Safari marca al mantener un enlace son los renglones de su texto con sus propias esquinas, nunca la forma de la pieza, y su vista previa no es de Telar; ningún estilo lo cambia.
3. **Lo que se tenga que copiar o compartir se ofrece con un botón.**

Un control con forma de botón, de pestaña o de opción tampoco se arrastra con el ratón en Chrome y Safari; una fila, una tarjeta o un enlace de texto sí, a otra pestaña. En una pantalla táctil, ningún enlace que se mantiene sin menú se arrastra: Safari lo levantaría con una placa propia.

En una computadora el clic derecho abre el menú de cualquier enlace, y el menú pedido con el teclado también.

Ningún control que se toca selecciona su texto al mantenerlo presionado: un botón, una fila, una pestaña, un elemento de navegación, una opción, un `summary`, la etiqueta de una casilla y los enlaces con forma de control. Lo que se tiene que copiar se ofrece con un botón. Una píldora (`t-pill`) y una opción de un control segmentado (`t-seg`) tampoco abren el menú de texto. El texto fuera de los controles (párrafos, títulos, valores, código, enlaces de texto) se selecciona como siempre, y lo que se escribe en un campo también, aunque el campo esté dentro de un control o de una etiqueta.

Para cambiar un enlace, sin tocar los demás: `data-hold="menu"` conserva el menú y `data-hold="none"` lo quita, como ya lo hacen todos. En los componentes es `hold` (`'menu'` o `'none'`) en cada elemento de `TabBar`, `SideNav` (la cuenta también), `SortableLinks`, `WideRows`, `CommandPalette` y `Menu`; `hold` en `Tracker` y `WalletButton`; `triggerHold` en `Menu`; `langHold` y `historyHold` en `PubHead`, y `closeHold` en `Scanner`. Los enlaces de `OnThisPage` no se cambian.

En Safari del iPhone basta con `telar.css` para el menú. Chrome en Android necesita además `telar/hold.js`, un script sin dependencias que cancela ese menú solo cuando se pide con el dedo sobre un enlace de la app. `hold.js` también hace que el iPhone muestre el estado presionado de cada control: Safari solo pinta `:active` bajo un elemento que escucha `touchstart`, y el script lo escucha en todo el documento, sin frenar el desplazamiento. Cada componente ya lo trae. Un producto que usa solo las clases lo carga una vez, como `theme-boot.js`:

```html
<script src="/hold.js" defer></script>
```

Cópialo desde `node_modules/telar/dist/svelte/shared/hold.js`, o impórtalo con `telar/hold.js` desde tu empaquetador. Firefox para Android no está cubierto.

`hold.js` también deja fuera del formulario los campos cerrados de una tarjeta que abre campos (`t-opens`): deshabilita su `fieldset` mientras su opción o su casilla está sin elegir. Sin JavaScript los campos se ocultan igual, pero el navegador los envía.

## Components

Cada componente se lee en su README, `components/<Nombre>/README.md` (en el paquete instalado, `dist/svelte/<Nombre>/README.md`), que dice cómo se importa, qué textos hay que pasar, cómo se usa y cada una de sus props, y se ve en el manual, https://telar.deducoder.com. Lo que se lee llega del producto por una prop o un snippet, así que el producto lo escribe en su idioma; el texto que un componente trae por omisión, en español, está en la tabla de su README, y el producto lo puede cambiar. Todos los componentes se pueden usar con los tres atributos de la raíz (`data-accent`, `data-type` y `data-theme`), y son útiles dentro de `Theme`. Las piezas solo CSS no tienen componente: se usan con sus clases `t-*`, como dice la sección de piezas solo CSS al final, que nombra las excepciones.

## Public and internal pieces

`styles/pieces.json` dice de cada clase `t-*` de `telar.css` si es `public` o `internal`. Pública es la que un producto escribe en su marcado, tal como la muestran los ejemplos del manual y este README; interna es la que solo dibujan los componentes o sus propias piezas, y no se usa en el marcado ni en las pruebas del producto. Telar solo promete mantener lo público: lo interno puede cambiar o desaparecer sin migración. Una clase de `telar.css` que falte en `pieces.json` o no diga cuál es hace fallar `npm test` y la nombra. Un producto puede personalizar los tokens (las variables de `tokens.css`) y los niveles de las capas (`--z-bar`, `--z-sheet`, `--z-dialog` y `--z-toast`; subir solo `--z-sheet` basta, porque el diálogo y la paleta quedan un nivel arriba de la hoja y el Toast, otro más arriba, y `--z-dialog` o `--z-toast` solo se definen para fijar un nivel propio); todo lo demás puede cambiar sin migración. El manual lo muestra en Foundations, Public API, que lee `pieces.json` y los tokens al construirse.

Qué cambia en cada versión está en `CHANGELOG.md` y en la página Changes del manual, que se dibuja de ese mismo archivo. Antes de subir de versión, lee sus listas Changed, Breaking y Deprecated: cada cambio de Changed y de Breaking dice `Antes:`, `Después:` y `Revisa:`. `tests/guard/changelog.test.ts` falla si a una versión le falta una de las cuatro listas, si un cambio no dice las tres cosas o si la versión de `package.json` no tiene su sección; al publicar una versión, `## Unreleased` pasa a ser su `## vX.Y.Z`.

Telar no publica un cambio que rompe sin anunciarlo. `tests/guard/api.test.ts` compara lo público de `develop` con el último tag (clases públicas, tokens, props de cada componente con su tipo, exports de `package.json` e ids de acento y de par tipográfico) y falla, nombrando lo que cambió, si algo se quitó o cambió de tipo y no está en la lista Breaking del `CHANGELOG.md` de la versión (`## Unreleased` o una versión posterior al tag), o si se quitó sin haber estado antes en Deprecated de una versión ya publicada. Una clase también cuenta como anunciada cuando se va con su componente: su entrada de `check/removed.json` dice cuál en `with` (`"t-fab": { …, "with": "Fab" }`), ese componente está en Deprecated de una versión ya publicada, se quita en este mismo cambio y en el último tag la clase era solo suya (su `.svelte` la nombra y ninguno de los componentes que se quedan). Sigue necesitando su propio elemento en Breaking. Agregar algo público, o cambiar algo interno, no falla. Cada elemento de esas listas empieza con el nombre en comillas invertidas: `t-btn`, `--surface`, `Sheet.onsubmit`, `./hold.js`, `accent:jade` o `pair:sobria`. Una clase que pasa de pública a interna cuenta como quitada. Las pruebas necesitan los tags (`git fetch --tags`); el workflow `Deploy` trae toda la historia.

Un nombre público se depreca en una versión y se quita en la siguiente, salvo que Daniel decida lo contrario. Mientras está deprecado sigue funcionando: un prop de un componente lo declara con `deprecated({ component, name, replacement, removedIn })` de `components/shared/deprecated.ts` dentro de un `$effect` cuando el producto lo usa, y avisa una sola vez en consola, solo en desarrollo, con su reemplazo y la versión que lo quita (`Sheet: \`action\` is deprecated, use \`headAction\`; it is removed in v0.10.0.`); en producción no avisa. `replacement` es un nombre, una lista de nombres que se usan juntos (`['QrCode', 'CopyButton']`) o no va, cuando nada lo reemplaza. Un componente completo se declara igual, con su propio nombre en `name`. Una clase deprecada se anota en `styles/deprecated.json` (`{ "t-old": { "replacedBy": "t-new", "removedIn": "0.10.0" } }`) y, cuando su reemplazo es otra clase, comparte cada regla de `telar.css` con ella (`.t-old,.t-new{…}`), así que se ve igual; sin reemplazo no lleva `replacedBy` y conserva sus reglas. Una clase que se va con su componente dice cuál en `with`, y el CHANGELOG la nombra en la línea de ese componente. Un token deprecado se anota igual en `tokens/deprecated.json` y `tokens.css` lo escribe como `--old:var(--new)`, en claro y en oscuro. `tests/guard/deprecation.test.ts` falla, nombrándolo, si un nombre deprecado no está en Deprecated del `CHANGELOG.md` con su reemplazo y la versión que lo quita (la siguiente a la que lo depreca), si una clase deprecada se quedó sin reglas o si una que otra clase reemplaza tiene una regla que esa no comparte.

## Check before you upgrade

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

## Test your product

Un producto prueba su lógica, sus textos y una prueba de humo por pantalla: que abre y que su tarea principal se puede terminar. No prueba colores, medidas ni movimiento de las piezas de Telar; eso lo prueba Telar.

`telar/testing` trae ayudas para usar las piezas en pruebas de Playwright sin leer sus clases internas. Reciben la `page` de la prueba y encuentran cada pieza por su nombre accesible. No agregan dependencias: usan el Playwright del producto. Si una pieza cambia por dentro, cambia su ayuda y no la prueba del producto.

```ts
import { sheet } from 'telar/testing';

const edit = sheet(page, 'Editar');
await edit.opened();
await edit.root.getByLabel('Nombre').fill('Ana');
await edit.done();
await edit.closed();
```

| Ayuda | Ofrece |
| --- | --- |
| `sheet(page, title?)` | `root`, `opened()`, `close()`, `done()`, `closed()` |
| `toast(page)` | `root`, `shown()`, `text()`, `gone()` |
| `menu(page, trigger)` | `root`, `item(label)`, `open()`, `choose(label)`, `closed()` |
| `actionSheet(page, trigger)` | lo mismo que `menu`: una hoja en el teléfono y un menú desde 1024 px |
| `tabBar(page, label)` | `root`, `tab(label)`, `go(label)`, `current()` |

`opened()`, `shown()` y `open()` regresan cuando la pieza dejó de moverse: sin animaciones con final y en el mismo lugar en seis cuadros seguidos que dibuja la página, no solo en unas lecturas: un cambio que la página empieza hasta cinco cuadros tarde también se espera. Cada espera de una ayuda dura hasta 5 segundos y `{ timeout }`, como último argumento, cambia ese límite; con 0 no hay límite. Sin título, `sheet` toma la única hoja de la página: con más de una, como una sección sobre su hoja, dale el título. Ninguna contesta el diálogo de descartar cambios de una hoja. El manual lo cuenta en Foundations, Testing.

`toast(page).gone()` espera la vida del toast, 4 s y su salida, antes de esos 5 segundos. Si el mouse quedó sobre el toast, que detiene su tiempo, primero lo lleva a la esquina de la página.

## CSS-only pieces

Estas piezas son elementos nativos o contenedores. Se usan con sus clases `t-*` y el producto decide qué pasa al tocarlas. No tienen componente, salvo Button (`Button`), Add button (`AddButton`), Bottom action (`BottomAction`), Public page header (`PubHead`), Card with actions (`Card`), Overview card (`OverviewCard`), Figures (`Figures`), Meter (`Meter`) y Lower zone of a sheet (`Sheet`); de esas nueve, aquí van sus clases.

| Pieza | Clases |
| --- | --- |
| Icon | `t-ico`, `t-ico--20`, `t-ico--brand` |
| Button | `t-btn`, `t-btn--primary`, `t-btn--tonal`, `t-btn--secondary`, `t-btn--destructive`, `t-btn--text`, `t-btn--danger`, `t-btn--icon`, `t-btn--small`, `t-btn--block`, `t-btn--float`, `t-btn--flush`, `t-btn--center`, `t-btn-reason` |
| Add button | `t-add` |
| Bottom action | `t-actionbar` |
| Decision pair | `t-decide` |
| Lower zone of a sheet | `t-sheet-actions` |
| Place | `t-place`, `t-place-text` |
| Icon button | `t-iconbtn`, `t-iconbtn--primary`, `t-iconbtn--secondary`, `t-iconbtn--plain`, `t-iconbtn--danger`, `t-iconbtn--float`, `t-iconbtn--large` |
| Link | `t-link`, `t-link--inline` |
| Field and input | `t-field`, `t-input`, `t-label-row` |
| Public page header | `t-pubhead` |
| Docs top bar | `t-topbar`, `t-topbar-brand`, `t-topbar--compact`, `t-search` |
| Badge | `t-badge`, `t-badge--accent`, `t-badge--danger`, `t-badge--info`, `t-badge--success`, `t-badge--warning`, `t-badge--muted`, `t-badge--compact`, `t-badge--plain` |
| Skeleton | `t-skel`, `t-skel--line` |
| Meter | `t-meter`, `t-meters` |
| Card | `t-card`, `t-card-body`, `t-card--open`, `t-card--anil`, `t-card--teja`, `t-card--encino`, `t-card--photo` |
| Card with actions | `t-card--act`, `t-card-head`, `t-card-foot`, `t-card-sub-sep` |
| Overview card | `t-card--overview`, `t-figs` |
| Figures | `t-figs`, `t-figs-change` |
| Compact card | `t-card--compact` |
| Row | `t-row` |
| Row that opens its item | `t-row--open`, `t-row-open`, `t-row-cut` |
| Locked row | `t-row--locked`, `t-lock` |
| Group and line | `t-group`, `t-line`, `t-line-error`, `t-line-fields` |
| Description list | `t-dl`, `t-dl-2`, `t-dl-1`, `t-dl-row`, `t-dl-row--2` |
| Section and section head | `t-section`, `t-sechead` |
| Group of options | `t-fieldset` |
| Line items | `t-li`, `t-li-cards`, `t-li-t`, `t-li-b`, `t-li-p`, `t-li-r`, `t-li-total`, `t-total`, `t-item`, `t-items` |
| Empty state | `t-empty` |
| Notice | `t-notice`, `t-notice--info`, `t-notice--success`, `t-notice--warning`, `t-notice--danger`, `t-notice--action` |
| Steps | `t-steps`, `t-steps--compact` |
| Breadcrumbs | `t-crumbs`, `t-crumbs-sep` |
| Page head | `t-pagehead`, `t-pagehead--tab`, `t-headpill` |
| Tab screen | `t-screen`, `t-screen-body`, `t-tabbar-wrap` |
| Footer | `t-foot`, `t-foot--wide`, `t-minifoot` |
| Switch, check, radio | `t-switch`, `t-check`, `t-radio` |
| Check with its text | `t-checkline` |
| Choice row | `t-choice` |
| Card that opens fields | `t-opens`, `t-opens-fields` |
| Legal text | `t-legal`, `t-legal-date` |
| Page for reading | `t-read` |
| Pill | `t-pill`, `t-pills--scroll`, `t-pills--follow` |
| Row that sells | `t-row--sell`, `t-row-b`, `t-row-n`, `t-row-tags`, `t-row-price`, `t-thumb-empty`, `t-iconbtn--primary` |
| Photo card that sells | `t-card--sell`, `t-card-ph`, `t-card-tag`, `t-card-foot-sell`, `t-card-price`, `t-card-desc` |
| Price of a detail | `t-detail-price` |
| Grid of selling cards | `t-cardgrid` |
| Large photo card | `t-card--wide`, `t-card-plate` |
| Featured photo card | `t-card--feature` |
| Horizontal photo card | `t-card--side`, `t-card--side-sm`, `t-card-b` |
| Full-width row and its dots | `t-cardrow--full`, `t-dots` |

La barra superior de un sitio de documentación (`t-topbar`, 10 Docs), como la del playground: la marca con su versión a la izquierda (`t-topbar-brand`, con un `t-badge`), y a la derecha la búsqueda (`t-search`, un botón de 280 con su texto y, cuando el producto lo conecta, el atajo en un `kbd`) y botones de icono de 44 (`t-iconbtn`) para el tema y el repositorio. Mide 64 con 24 a los lados; `t-topbar--compact` mide 56 con 8 a los lados, la búsqueda pasa a un botón de icono y los botones van sin fondo (`t-iconbtn--plain`). El ancho en que se compacta (720 en el playground) lo decide quien la usa: no es un punto de corte del sistema. No es la cabecera de una app (esa es 06 Navigation y 09 Desktop).

Se quitan en v0.16.0 los estilos de venta: la fila que vende (`t-row--sell`, `t-row-b`, `t-row-n`, `t-row-tags`, `t-row-price`, `t-thumb-empty`), la tarjeta que vende y sus tamaños grande y horizontales (`t-card--sell`, `t-card-ph`, `t-card-tag`, `t-card-foot-sell`, `t-card-desc`, `t-card-price`, `t-card--wide`, `t-card-plate`, `t-card--side`, `t-card--side-sm`, `t-card-b`), su rejilla (`t-cardgrid`), el precio del detalle (`t-detail-price`) y la rejilla de QR (`t-qrgrid`). Mientras tanto se ven igual; nada los reemplaza, así que copia sus reglas a tu código antes de subir. `t-qrtile` tampoco se escribe a mano: usa `QrCode`, que la sigue dibujando.

También se quitan en v0.16.0 los tintes de marca de la tarjeta (`t-card--anil`, `t-card--teja`, `t-card--encino`; los tokens `--tint-*` se quedan), sin reemplazo, y la tarjeta compacta (`t-card--compact`): usa `Card`, con el título en su cabecera y los campos en su contenido. Mientras tanto se ven igual.

El marcado de cada pieza (qué elemento lleva cada clase y qué atributos de accesibilidad) está en el manual y en las galerías de su playground (ver "Playground"): los ejemplos y las pantallas del manual y `tests/playground/pieces/`.

El par de decisiones (`t-decide`, 01 Buttons, "Decision pair") cierra una hoja o una pantalla de flujo con dos respuestas que pesan lo mismo: un `div.t-decide` con sus botones `t-btn`, primero la otra respuesta, como secundaria (`t-btn--secondary`), y al final el siguiente paso, como primaria, o destructiva si quita algo. Posponer o saltar no es una respuesta del par: va como botón de texto centrado (`t-btn--center`) debajo de una sola primaria. Van lado a lado en columnas iguales, a 8, mientras cada etiqueta con 16 de cada lado cabe en media fila; si alguna no cabe, se apilan a todo el ancho con el siguiente paso arriba. Lo decide lo que dice cada botón, no el ancho de la pantalla. Una sola respuesta ocupa toda la fila. Las dos miden lo mismo sea cual sea su jerarquía, también su fondo al pasar o tocar: 48 de alto, o 40 si las dos son `t-btn--small`. Lleva 8 de aire arriba.

El marco de una pantalla de pestaña (`t-screen`, 06 Navigation, "Tab screen") es una columna de hasta 480, centrada, que se desplaza con la página: un `div.t-screen` con su cuerpo (`div.t-screen-body`: la cabecera `t-pagehead t-pagehead--tab` y el contenido, a 16 de los lados y 24 entre bloques) y, como hijos directos, la barra de pestañas en `div.t-tabbar-wrap` (fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene, y en Safari del iPhone unos 24 arriba de la barra de Safari, a 16 de los lados de la columna) y, si la hay, la barra de resumen (`t-sumbar-wrap`, 16 arriba de las pestañas). El cuerpo deja libre lo que está fijo: el último elemento se detiene 24 arriba de la barra de abajo. Telar lo calcula por lo que la pantalla contiene; ningún producto escribe ese espacio. Lo que pasa bajo las barras de abajo (las pestañas, la de resumen sobre ellas o la acción al pie) se difumina y se desvanece hacia el fondo de la página (`--surface`) mientras se desplaza: el desvanecido sube 56 arriba de la barra más alta y llega al borde en el color de la página, el que toma la barra de Safari. Al final de la lista, o si el contenido no llega a la barra, se apaga y el último elemento se ve completo y nítido. Es solo CSS (`::after` del cuerpo con una línea de tiempo de vista); un navegador sin líneas de tiempo no lo dibuja. Una pantalla sin pestañas es la misma sin `t-tabbar-wrap`: la barra de resumen va entonces en la línea de las pestañas, y el cuerpo, el foco y el desvanecido cuentan con ella. Si la barra de resumen lleva un seguimiento encima (`t-tracker` antes de `t-sumbar`, en el mismo `t-sumbar-wrap`), los tres cuentan también sus 64 y los 8 que los separan; cualquier otra cosa puesta ahí cuenta lo mismo, mida lo que mida. `TabScreen` arma el mismo marcado. Un vacío de lista (`t-empty`) como último bloque del cuerpo se centra solo en el espacio libre entre lo de arriba (los filtros) y la barra de abajo, y su botón es la única primaria de la pantalla. En un teléfono bajo (menos de 552 de alto), donde no cabe centrado, se compacta: sin ícono y con 16 de aire en lugar de 40, así el mensaje y el botón quedan a la vista sin desplazar; se va el ícono antes que el botón.

Las dos acciones de una página van en una sola pastilla a la derecha de su cabecera (`t-headpill`, 06 Navigation, "Header actions"): un `div.t-headpill` con `role="group"` y sus dos `button.t-iconbtn.t-iconbtn--plain`, sin línea en medio: la pastilla pone el fondo y cada mitad, sin fondo propio, mide 48 × 44. A la izquierda va lo de más valor de la página, lo que más se repite o lo que crea; a la derecha, la alternativa: ⋮ con las opciones de la página (en el teléfono abre desde abajo una `Sheet` con las acciones y en una pantalla ancha, un `Menu`: el producto elige cuál monta), buscar o los ajustes de la página. Cada mitad responde sola al pasar y al tocar, como un botón de ícono suelto. El componente `HeadPill` dibuja este marcado con el nombre del grupo y sus acciones. Con una sola acción, el botón va solo, sin pastilla. Dónde van los ajustes se decide al diseñar la página: si la cosa puede ser varias, sus ajustes van en cada una desde la primera, y la cabecera es para lo de la página. Un título largo se corta con «…» antes de que la pastilla se mueva o se encoja.

Eliminar va al final del cuerpo de una hoja, en su zona baja (`t-sheet-actions`): un `div.t-sheet-actions` como lo último del cuerpo, con un `t-btn t-btn--text t-btn--danger t-btn--block` 24 debajo de lo de arriba, y que abre la confirmación. Si no se puede eliminar, el botón lleva `disabled`, queda a la mitad y va en un `div.t-btn-reason`, con su razón debajo en una `t-help` centrada, ligada con `aria-describedby`. `t-sheet-delete` hace lo mismo con los dos y está deprecada: se quita en v0.16.0.

Un botón de texto que actúa sobre el bloque de arriba (`t-btn--flush`, 01 Buttons, "Text button placement") se alinea con su texto: `t-btn t-btn--text t-btn--flush` empieza su caja, la que pinta al presionarlo, donde empieza el texto del bloque, con su letra o su ícono adentro, y mide lo que cualquier botón: 48 de alto, o, con `t-btn--small`, 40 a la vista y 44 al toque. Va así, por ejemplo, «Quitar» bajo el campo que quita o «Ver ubicación» bajo una dirección. Un botón de texto que va solo al final del contenido y actúa sobre toda la pantalla va centrado (`t-btn--center`), en un bloque o en una columna: por ejemplo, «Preguntar» al final del detalle de un elemento.

El precio del detalle de un elemento (`t-detail-price`) se lee grande: un `p.t-detail-price` con el precio en un `b`, en la letra del texto a 24 y con números tabulares. Sin descuento va solo. Con descuento, a su lado va el precio anterior en un `s`, tachado, a 15 y en el color secundario, y al final la etiqueta del descuento (`Badge` de acento), los tres centrados en una fila a 8. Si no caben, la etiqueta baja a la línea siguiente, a 4, y ningún precio se corta.

Una línea de un pedido que ya no se puede pedir (`t-li t-li--edit is-off`) se ve apagada: su foto, su nombre, su precio y su stepper con la cantidad que tenía a la mitad, sin etiqueta, porque su lugar ya dice que no está disponible. Los botones del stepper llevan `disabled`: nadie cambia la cantidad y, cuando vuelve a haber, la línea regresa con ella; guardarla es del producto. Se quita deslizando, como cualquier línea. Mide exactamente lo mismo que una línea que se puede pedir, con detalle o sin él.

Una acción de un campo, o de un par de campos como un rango, va en la línea de su etiqueta (`t-label-row`, página RangeField): un `div.t-label-row` con la `t-label` a la izquierda y un `t-btn t-btn--text t-btn--small` a la derecha, como «Quitar». Es una terciaria de 36, centrada con la etiqueta, y su caja, la de su fondo al presionar, termina en el borde derecho del campo. La línea mide lo mismo que sin la acción; el campo baja 4 (`gap` de 12 en el `t-field`), así el fondo nunca lo toca, y conserva todo su ancho.

El lugar a donde va algo (`t-place`, 09b Detail sheet, "Place") se lee como información: un `div.t-place` con un `div.t-place-text` que lleva la dirección en un `span` (15/22) y, en `small` (13/18, muted), su referencia y su número, sin enlaces. Debajo, a 12, «Llamar» y «Ver ubicación» van en un `t-decide` como `a.t-btn.t-btn--text.t-btn--small` con su ícono a 20: terciarias del mismo ancho y de 44 de alto, porque la hoja ya tiene su primaria y su secundaria en sus decisiones. Si falta el teléfono o la ubicación, el botón que queda va a todo el ancho; sin los dos, no se escribe el `t-decide`. Sin referencia no se escribe su línea: nunca «Sin referencia». Nunca la dirección como enlace a la ubicación, ni las dos acciones cargadas a la izquierda, ni llamar y ubicación como botones de ícono.

Una hoja de detalle (`t-sheet--detail`, 09b Detail sheet) enmarca su contenido con el mismo aire arriba y abajo: 24 bajo la cabeza, 16 entre bloques y 24 antes de sus decisiones; nunca más aire abajo que arriba. Su estado va en la cabeza, bajo el título: la línea de detalle es un `span.t-sheet-sub` con tres partes: el estado como `t-badge--plain` (símbolo y nombre en su tono, sin relleno), un `span.t-sheet-sub-sep` vacío y un `span` con el resto del detalle, sin el «·», centrada con el título. El punto lo dibuja Telar. Si la línea no cabe, el estado queda solo en la suya y el resto baja completo, sin punto; el resto se parte solo si tampoco cabe solo, y para que ahí ninguna línea empiece con un «·» propio del resto, escribe `&nbsp;` antes de él. El `span.t-sheet-sub-sep` va justo después del estado. Nunca el estado suelto arriba del contenido ni encima de las decisiones.

Una confirmación que tiene que abrir sin JavaScript es un popover con la caja del diálogo: un `div` con `popover`, `class="t-dialog"` y `role="alertdialog"`, abierto por un botón con `popovertarget` y con sus respuestas en `t-decide` (Cancelar como secundaria, con `popovertargetaction="hide"`). Mide y se coloca como el diálogo, sobre el velo (`::backdrop`), y Escape o tocar fuera lo cierran. Con JavaScript, el producto usa `Dialog`.

La fila de pastillas que se desliza (`t-pills--scroll`, 02 Selection, "Scrolling pills") lleva secciones o filtros que pueden no caber: un `div.t-pills--scroll` con `role="group"` y sus `button.t-pill` con `aria-pressed`, puesto dentro del margen de 16 de la página. Llega a los dos bordes de la pantalla y se corta en el derecho, sin flechas ni sombras: el corte dice que hay más. La primera y la última pastilla respetan el margen al deslizar. Si caben, quedan juntas desde el margen, a 8, cada una de su ancho; nunca se estiran para llenar el ancho, porque la fila cambiaría de forma al agregar o quitar una sección. Para 2 a 4 opciones cortas y fijas que se reparten el ancho va `t-pills--fill`. Bajo un segmentado (`t-seg`), la misma fila filtra lo que el segmentado muestra.

La fila que sigue al contenido (`t-pills--follow`, sobre `t-pills--scroll`) es la forma de «En esta página» para el teléfono: se queda pegada arriba de una página larga, con la superficie detrás para que nada se vea debajo, y lleva 8 arriba y abajo. Va en un `nav`, y sus pastillas son enlaces `a.t-pill` a cada sección; la de la sección a la vista lleva `is-on` y `aria-current="true"`. `OnThisPage` con `pills` la dibuja y la mantiene. El producto ajusta `top` si tiene una barra superior y da a cada sección un `scroll-margin-top` que sume lo que queda encima.

La tarjeta de resumen (`t-card--overview`, 05 Surfaces, "Overview card") dice cómo va algo que la persona tiene funcionando: un `article.t-card.t-card--act.t-card--overview` con su cabeza (`t-card-head`: el nombre en `h4`, en sans 500 16/22, y debajo un `span` con el estado como `t-badge--plain` y un `span` con «· regla»; al final, los ajustes de la cosa como `t-iconbtn t-iconbtn--plain` de 40, el único botón de ícono de la tarjeta) y, 20 abajo, sus tres cifras en un `dl.t-figs`: un `div` por cifra con su etiqueta en `dt` (13/18, muted) arriba de la cifra en `dd` (500 24/32, cifras tabulares), separadas 16 y repartidas en columnas iguales mientras cada una cabe en la suya; un valor o un nombre más ancho agranda su columna, y la cifra que no cabe junto a las otras baja completa a la línea de abajo. Si está programada no lleva cifras: un `p.t-card-sum` (15/22) dice cuándo empieza. Los ajustes van en la tarjeta desde la primera, aunque haya una sola, para que nada cambie de lugar cuando llega la segunda; la cabecera de la página es para lo de la página.

La fila que abre su elemento (`t-row t-row--open`, 05b Sheets, "Options live in the row") es una pieza CSS: un `div.t-row` con, primero, el botón del nombre (`button.t-row-open`, con el nombre y su `small`, que es también su nombre accesible) y, al final, el botón de opciones (`t-iconbtn t-iconbtn--plain`, que en un producto abre una `Sheet` con las acciones del elemento o es el disparador de un `Menu`). Todo el alto y el ancho de la fila es área de toque del botón del nombre (un `::after` lo estira sobre la fila), y solo lo interactivo de la fila (el botón de opciones y cualquier otro botón, enlace o campo) queda por encima: tocarlo hace lo suyo y nunca abre el elemento, mientras que tocar una miniatura, un precio o una insignia sí lo abre. Se ve al pasar el puntero, al presionar y con foco como una fila que lleva a otra pantalla (`a.t-row`), con el contorno de 1.5 dentro de la fila entera.

La fila y la tarjeta con foto que venden (04 Lists y 05 Surfaces, v140) son piezas CSS: miniatura de 48 o `t-thumb-empty` si la lista tiene fotos y ese elemento no, nombre en una línea (con puntos suspensivos, la excepción de la regla de no cortar texto), insignias bajo el nombre, precio a la derecha antes de agregar (17/24, 500, cifras tabulares; el anterior tachado debajo con `s`) y agregar como `t-iconbtn t-iconbtn--primary` de 44. La tarjeta reserva dos renglones para el nombre, pone el precio a la izquierda y agregar a la derecha, y las insignias en `t-card-tag` sobre la foto a 8. No disponible: insignia `t-badge--muted`, `is-off` en el precio y un chevron en lugar de agregar. Agregar es la excepción con nombre a un solo destino por tarjeta: sin opciones obligatorias agrega uno con lo predeterminado y el producto lo confirma con un Toast; con opciones obligatorias abre la hoja del elemento, y tocar fuera de agregar la abre también. Qué elementos muestran agregar es del producto. Sobre la foto va una sola marca, y solo del tiempo que le queda (`Badge` programado con su hora de inicio, `TimeLeft` en curso, en aviso o terminado) o de su descuento (`Badge` de acento con su valor); con los dos, el tiempo. Lo que puede ser una sección (destacados, favoritos, temporada, nuevos) no se marca.

La tarjeta compacta (`t-card t-card--compact`) agrupa un conjunto de campos que se repite: lleva su título dentro, en `t-card-head` y en la voz del texto (500 16/22, como una fila), y sus campos sueltos debajo, nunca dentro de un grupo. Cada conjunto va en su propia tarjeta, también cuando hay uno solo. `t-card--compact` se quita en v0.16.0: en su lugar va `Card`, con el título en su cabecera (`title`) y los campos en su contenido.

La rejilla de tarjetas que venden (`t-cardgrid`, 05d Photo cards) pone las tarjetas de cuadrícula en dos columnas iguales que pueden encoger, con 16 entre ellas en los dos sentidos, también a 320; con un número impar, la última queda sola en su columna, del ancho de una. Las tarjetas de una fila miden lo mismo: la descripción va bajo el nombre y lo que sobra queda sobre el precio. Toda tarjeta que vende tiene 8 de margen interno, la foto concéntrica (radio 20) y el texto a 20 del borde, con el nombre en la letra del texto (500 16/24) hasta en dos renglones. Una tarjeta cuyo nombre es un enlace (`h4 > a`) se presiona completa: tocarla en cualquier parte, menos en su botón, lleva a su elemento, y toda la tarjeta muestra su presionado, también desde la foto (`a.t-card-ph`), que lleva al mismo elemento. Como una fila, no selecciona su texto al mantenerla.

La descripción de la tarjeta con foto y acción (`p.t-card-desc`, 14/20 en el color tenue) se corta en un renglón; en la rejilla y en la fila de destacados, en dos. La tarjeta grande (`t-card t-card--photo t-card--sell t-card--wide`, 05d Photo cards) es para un elemento que vale por sí solo y va arriba, una por pantalla: ocupa toda la columna con foto 1:1, y su texto va en una placa de la superficie dentro de la foto (`t-card-plate`, a 16 de los bordes, con 8 dentro): el nombre hasta en dos renglones, una descripción hasta en dos que termina antes de la columna del botón, y el pie con el dato y el botón de icono de su acción, como en la cuadrícula. Con dos o más elementos que destacar, el producto usa la fila de destacados en lugar de la tarjeta ancha. El encabezado de la sección que lleva la tarjeta ancha puede decir hasta cuándo vale: un `span` en `t-sechead`, a la derecha del título, en 13/18 y el color tenue, con el texto que da el producto ("Hasta las 17:00").

La tarjeta de destacados (`t-card t-card--photo t-card--sell t-card--feature`, 05d Photo cards, "Featured row") mide una vez y media la de la rejilla y no se encoge: foto 1:1, nombre hasta en dos renglones y descripción hasta en dos (con puntos suspensivos si no caben) y el pie de la cuadrícula, el dato y el botón de icono primario de 44 de su acción. Va dentro de la fila de destacados, donde asoma la siguiente.

Las tarjetas horizontales que venden ponen la foto a la izquierda y el texto en `t-card-b` a su derecha: el nombre, la descripción y el pie con el dato y el botón de icono. La horizontal chica (`t-card t-card--photo t-card--sell t-card--side t-card--side-sm`) es la de cuadrícula en una lista: foto 1:1 de 88 y 104 de alto, con el nombre y la descripción en un renglón cada uno y el pie alineados con la foto. La horizontal destacada (`t-card t-card--photo t-card--sell t-card--side`) lleva foto 1:1 de 136 y mide 152: el nombre hasta en dos renglones y la descripción en uno. En las dos, el texto termina antes de la columna del botón. Varias destacadas van a todo el ancho en `CardRow` con `full`, de una en una, con `PageDots` debajo.

Las marcas de WhatsApp, Instagram y Facebook están en `icons.brand` de los tokens (simple-icons, CC0). Van en una sola tinta, la del contexto, con `t-ico t-ico--brand` (glifo de 20 en una caja de 24), nunca en los colores de la marca. Como botón de icono, el `aria-label` nombra la red y el negocio ("Instagram de la tienda"); al inicio de una línea van dentro de `t-icircle`.

## Tests

`npm test` corre todas las pruebas: las de jsdom y las de navegador, que corren en un navegador real. Las de un componente van en `components/<Nombre>/tests/` y las de lo compartido en `components/shared/tests/`; las de estilos y tokens, junto a lo que prueban. Las de navegador se llaman `*.browser.test.ts`. Montan un componente con `dist/tokens.css` y `styles/telar.css`, y pueden desplazar la página, medir dónde queda un elemento en pantalla y mandar eventos de toque reales con un dedo.

Para correr solo las pruebas de navegador:

```sh
npm run test:browser
```

`npm run test:browser` las corre primero en Chromium y después en WebKit, y `npm run test:webkit`, solo en WebKit. La variable `TELAR_ENGINE` (`chromium` o `webkit`) elige el motor de una corrida, también la de `npm test`, que sin ella usa Chromium.

El banco de pruebas está en `tests/browser/`: `openFixture('Nombre')` abre un archivo de `tests/browser/fixtures/` en el motor de la corrida, en claro u oscuro, a 360 o 1024 de ancho, con o sin pantalla táctil.

## Release checklist on the iPhone

Antes de cada release se revisan en un iPhone real los escenarios que marcan `export const device` en su `<script module>`, porque dependen de cosas que solo el teléfono tiene (teclado, gestos, barras de Safari). Cada escenario trae sus pasos en el playground, en `?scenario=Nombre`; aquí van su título (en inglés, como todos los nombres) y qué mirar:

- `ExtendedSheetWithSection`: Extended sheet with section. Teclado y check en la cabecera
- `NavigatedSheet`: Navigated sheet. Gesto de regresar
- `LongPageLayers`: Long page with layers. Barras de Safari
- `ItemRows`: Item rows. Fila, menú y hoja con check
- `DetailSheet`: Detail sheet. Detalle de un elemento como hoja, con las decisiones al final

## Playground

Se publica solo en cada push a `main`, que es el release, con el workflow `Deploy`; también se puede lanzar a mano sobre `main` (Actions > Deploy > Run workflow), y desde otra rama no publica. Corre las pruebas en Chromium y WebKit y, solo si pasan, publica el manual en https://telar.deducoder.com. Es público. Es un sitio estático hecho con piezas de Telar que llena la pantalla del teléfono. La raíz abre el inicio del manual: la página Start, la misma que `?doc=start`, dibujada ahí mismo sin cambiar la dirección (con su `?theme=` cuando lo trae). Fuera del manual no hay otra portada: cada escenario, pieza y fixture se abre con su dirección, y la página de una galería o de un escenario trae una flecha que vuelve a la raíz. Cada página trae un botón para cambiar entre claro u oscuro (la primera vez sigue el sistema y después se recuerda y cambia con `changeTheme`: la página se desvanece en 90 ms y el ícono del botón se encoge y crece, y las barras de Safari reciben su color al empezar el cambio y otra vez al terminar), y el manual, una búsqueda. Pieces son las galerías, una por pieza, las de los componentes y las que son solo CSS (de Switch y Button a Sheet, Scanner y la agenda), con cada estado con su nombre (default, hover, pressed, focus, disabled, busy, error…, los nombres del canvas) y píldoras arriba para ver uno solo. Cada estado ocupa todo el ancho de la página, como lo pone un producto; solo las piezas que van en línea (Button, CopyButton, Pill, Badge, IconButton, Link, QrCode y Switch, la lista `INLINE_PIECES` de `tests/playground/inline.ts`) conservan su ancho natural. `SidePanel` es panel, diálogo o hoja según el ancho de la ventana y no el de su caja, así que cada uno de sus estados es el fixture `SidePanelPiece` dentro de un iframe del ancho de su dispositivo (1024 el panel, 720 el diálogo y la tableta, 390 el teléfono), encogido si la pantalla es más angosta; su `checks` nombra el iframe y, tras ` >>> `, lo que debe existir dentro (`iframe >>> .t-sheet`). Las piezas que flotan sobre la pantalla (capas: Dialog, Sheet, Menu, ActionSheet y el escáner) se abren con un toque real en su botón, y las fijas (barras, Toast) se muestran dentro de un marco de teléfono. Para sumar una pieza basta un archivo en `tests/playground/pieces/` que exporta `piece` con su `title`, sus `states` y un selector en `checks` por cada estado (lo que debe existir dentro de ese estado, como `input:disabled`); si el estado es una capa, `opens` dice qué tocar para abrirla. Las pruebas fallan si a un estado le falta su `checks` o si no se cumple, así que cada nombre es un estado real del CSS y no un rótulo. Los nombres técnicos (piezas, tableros, estados y escenarios) van en inglés, con los nombres de estado del canvas (default, hover, pressed, focus, disabled…), salvo los de acentos, pares tipográficos y marcas, que no se traducen; los pasos, notas, avisos y ayudas van en español, y el contenido de muestra es neutro, como el del canvas ("Elemento", "Detalle breve"), sin comida, pedidos, tienda ni envío. `tests/playground/playground.names.test.ts` falla si un nombre no está en inglés o si el contenido de muestra es el de un producto. Cada página tiene su dirección: `?piece=Nombre` abre una galería, `?scenario=Nombre` abre los pasos de un escenario para el iPhone, con un botón que lo abre a pantalla completa, y `?fixture=Nombre` monta un fixture o un escenario tal cual (con `&theme=dark` para el modo oscuro). `?doc=ruta` abre una página del manual (`?doc=components/selection`; sin ruta, o con `?doc=start`, el inicio): el manual vive en `tests/playground/manual/`, cada página es un archivo de `pages/` que exporta `page` con su `title`, su `group` (Start, Foundations o Components), su `family` y su `order` (su lugar en la familia; Start no lleva familia), y su dirección es la ruta del archivo sin la extensión, así que sumar una página no toca el marco. El menú lee las páginas de Foundations y de Components agrupadas por familia, bajo una etiqueta pequeña y apagada, sin cards: en Foundations, Color, Tipografía, Forma y movimiento, Pantallas y accesibilidad, y Contrato; en Components, Acciones y entrada, Contenido, Avisos, Superficies, Navegación y Estructura. Las familias y su orden están en un solo lugar, `families` de `tests/playground/manual/routes.ts`. En el menú, que es el mismo en el menú lateral del escritorio y en la hoja del teléfono (`ManualMenu.svelte`), Start es un enlace suelto arriba de dos secciones plegables, Foundations y Components, cada una con su número de páginas. Al abrir el menú está abierta solo la sección de la página actual (Foundations en Start), y hay a lo más una abierta: abrir una cierra la otra, y tocar la abierta la cierra. Es la lista de contenido de Telar (`Contents`, con la pieza `t-contents`), sin caja: en el escritorio va en una columna de 272 que se desplaza sola y deja sus 8 de la derecha a la barra de desplazamiento, y en el teléfono, dentro de la hoja. Una sección se abre y se cierra al instante, sin animar su altura, y solo gira su flecha. Los dos encabezados siguen a la vista en cualquier posición del menú: Foundations se pega arriba y Components, debajo de él, y mientras no se llega a su lugar se queda al fondo; cada uno se pinta con el fondo de la página (`surface`) a todo el ancho de la lista, un enlace que toma el foco no queda detrás de ellos y, al abrir una sección con la otra leída hasta abajo, el menú vuelve a su primera familia; una ruta que no existe lo dice y deja un enlace al inicio. Las páginas de color (Brand palette, UI neutrals, Color roles y Accent palette) leen `tokens/tokens.json` al construir el manual y muestran cada color, neutro, rol y acento con su nombre, su token y su valor en claro y en oscuro, sin copiar ningún valor a mano: un cambio de token se ve en la página. Calculan el contraste de cada rol con su fondo (razón WCAG de `tokens/contrast.ts`, sobre los valores de los tokens) y dicen si cumple 4.5:1 (3:1 para el borde de control, `line-strong`), en claro y en oscuro. Cada tablero de componentes del canvas (01 Buttons a 09b Detail sheet, y 10 Docs, el marco del manual, por su pieza On this page) tiene su página en `components/`, y la lista está en `tests/playground/manual/components.ts` (`boards`). Además hay veintitrés páginas que el canvas no dibuja aparte, Command palette, Copy button, Field, DatePicker, TimePicker, RangeField, Autocomplete, Figures, Badges, QR code, Menus, Dialog, Side panel, Tab screen, Steps, Tabs, Progress, Meter, Pagination, Breadcrumbs, Choice, Checkbox y Switch (`offCanvas`, en el mismo archivo). Para sumar una página de componentes se agrega a su lista y se crea su archivo; una prueba falla si falta una o sobra otra. La página de un tablero se escribe en `tests/playground/manual/docs/<tablero>.ts` (sus secciones, textos, Which one y Rules, tal como los dio el canvas) y cada ejemplo es un archivo `docs/<tablero>/<ejemplo>.svelte`, que es el código que un producto pega tal cual. Abre con la ruta, el título, la frase del tablero y la línea de importación con su botón Copiar y el ícono de GitHub, que abre en otra pestaña la carpeta del componente que importa (o el archivo, si no es un componente) en el tag de la versión del manual, sin insignias de estado, capa ni tablero. Cada ejemplo va en su marco, con su pie y, debajo, una barra con "Ver código" / "Ocultar código" (el bloque de código, `CodeBlock`, compacto bajo 720: el Svelte es el archivo del ejemplo y el HTML es lo que dibuja en ese momento, y solo se ofrece cuando el Svelte lleva script) y, a la derecha, Copiar código (copia el Svelte sin abrir el código), Reiniciar ejemplo (lo regresa a como abrió la página) y Ver en GitHub (el archivo del ejemplo en el tag de la versión del manual, en otra pestaña). Cada ejemplo es el componente suelto e interactivo, sin maqueta de teléfono ni de ningún dispositivo (lo que cubre la pantalla, como una hoja, un diálogo o un toast, queda dentro de la caja del ejemplo; el toast se repite en ciclo y se pausa con un botón). Un ejemplo más ancho que su caja se desliza de lado dentro de ella hasta su último elemento, y la página nunca se desliza de lado. En los estados de Buttons es cada fila la que se desliza por su cuenta, hasta Disabled, con el nombre de su variante fijo encima. La dirección `?screen=components/selection/switch` dibuja solo ese ejemplo, a todo el alto de la pantalla y con las áreas seguras del dispositivo (`env(safe-area-inset-*)`), con un botón Volver que regresa a la página del componente en el ejemplo (`?doc=components/selection#demo-switch`). Una dirección con `#id` abre la página en esa sección. La página termina con Which one y Rules cuando el tablero los tiene. La galería de estados de cada pieza sigue en `?piece=Nombre`. Las páginas de Typography, Type scale, Space, Layout, Radius y Motion leen también `tokens/tokens.json` al construir el manual y muestran cada token con su nombre y su valor y un ejemplo hecho con él, en el tema en uso; un cambio de token cambia el ejemplo. Los ejemplos de Motion se activan con Mover, mueven solo `transform` y `opacity` con la duración y la curva de su token y, con movimiento reducido, no se desplazan, duran 120 ms y no rebotan. Cada ejemplo de una página del manual aparece una sola vez, en el tema en uso, dentro de un marco que lo delimita y sin el nombre del tema encima. Cambia con el botón de tema, también las pantallas que van dentro de un iframe, y sin sumar pasos al historial: la pantalla cambia de tema dentro de su documento, sin cargarse otra vez, así que Atrás sale de la página, la pantalla conserva su estado y la página no se mueve. La excepción a esa regla son las comparaciones de color: UI neutrals, Color roles y Accent palette ponen claro y oscuro lado a lado. Accent palette deja además probar un acento en un botón, un elemento elegido y un enlace, en los dos modos; la elección solo cambia esa muestra. Los ejemplos reciben el tema del marco de la página (`useTheme`, de `theme.svelte.ts`): llamar otra vez a `playgroundTheme()` crearía un estado aparte que no sigue al botón. En las páginas de reglas (Iconography, Statuses, Accessibility, Screens and order, Screen flows y Desktop screens) los mínimos de contraste de Accessibility salen de `tokens/tokens.json`. Una pantalla de ejemplo es un fixture (`ManualScreen` para el teléfono de 390 × 844, `ManualDesktop` para 1440 × 900, 1024 × 768 y 768 × 1024) dentro de un iframe del tamaño del dispositivo, encogido con un solo factor si la columna es más angosta (la proporción es siempre la del dispositivo: nunca se estira ni se recorta). El manual lleva la barra superior (`t-topbar`: la marca con su versión, la búsqueda, el tema y GitHub) y el menú lateral, la lista de contenido (`Contents`), con un enlace real por página y la actual con `aria-current="page"`; bajo 720 de ancho la barra es la compacta (`t-topbar--compact`, 56) y el menú se abre como una hoja a media altura (`Sheet`) con el botón Menú, con «Telar» por título y su botón Cerrar; arrastrada hacia arriba queda completa y hacia abajo se cierra, y cada vez abre otra vez a media altura. La página abierta va marcada y a la vista en la lista y, al elegir otra, la hoja se cierra y la nueva abre arriba. El tema es el mismo de las demás páginas (`theme.svelte.ts`, con la llave `telar-playground-theme`) y se decide en este orden: el `?theme=` de la dirección vale solo para esa vista y nunca se guarda; después, lo que la persona eligió con el botón (se guarda por dispositivo y sigue tras recargar); y, mientras no haya elección, el sistema (`prefers-color-scheme`). Pulsar el botón es una elección: se guarda y quita `theme` de la dirección. El fondo del documento es el del tema (su `--surface`), con su `color-scheme` y su `theme-color`, en cada página del manual y en `?screen=`: lo que el navegador pinta más allá del final de la página (el rebote de Safari, lo que queda bajo sus barras) nunca es el blanco del navegador. Los enlaces del manual solo llevan `&theme=` cuando la vista lo trae, para que un enlace compartido se siga leyendo en ese modo; los de los fixtures sí lo llevan siempre, porque un fixture no sigue al sistema. Los controles del manual (Menú, Buscar, el tema y la marca "Documentación") van en español, como en el canvas, a diferencia de los del resto del playground, que van en inglés. El botón dice "Usar tema oscuro" o "Usar tema claro" y muestra el icono del otro modo. Para construirlo en local, después de `npm run build`, corre `npm run build:playground`; queda en `playground-dist/`. El 720 es el punto de corte del manual y no uno del sistema (1024 y 1280); de 1024 en adelante la columna de 224 de la derecha es "En esta página". Cada página del manual la lleva (`OnThisPage`), hecha de sus propios encabezados h2 y h3 (los h3 van como `t-toc-sub`; los encabezados de los ejemplos, los estados de una galería y los marcos en un modo propio, no cuentan) con `readHeadings` de `tests/playground/manual/contents.ts`, nunca de una lista escrita a mano: cuando una página cambia sus secciones, cambia su lista. A cada encabezado sin `id` le pone uno hecho de su texto (el mismo texto, el mismo `id`, con un número si el título se repite), y la sección elegida queda en la dirección (`?doc=ruta#id`, que abre la página en esa sección). De 1024 en adelante es el riel fijo a la derecha; en todos los tamaños va además la barra con avance (`progress`) del mismo componente: sale bajo el título, se queda pegada bajo la barra superior mientras la página baja y, cuando el título se va, dice las migas de la página, desde 1024 con un enlace a la primera página de su grupo. La barra solo dice dónde va la página y no abre nada: las secciones se eligen en el riel. El riel pide al menos dos secciones; con una, la barra muestra solo su nombre, y sin secciones no sale nada. La búsqueda de la barra (el campo `t-search` con su atajo, que dice las teclas del sistema con `SearchShortcut`: ⌘K en uno de Apple, Ctrl K en cualquier otro y ninguno en una pantalla táctil; o el icono en la barra compacta) se abre con un clic o un toque, y en escritorio también con ⌘K o Ctrl+K; Escape la cierra y devuelve el foco al botón. Es la paleta de comandos que recibe un producto, `CommandPalette` (ver su sección), así que su forma, su teclado, sus recientes y su aviso (que dice «Sin resultados para» y lo que se escribió) son los del componente. Encuentra las páginas (por su título y, si la tienen, por su familia; la de Statuses, también por «Estados» y por cada estado, con su nombre o como lo escribe el código, como «En pausa» o `paused`), las piezas (el título de su galería o el nombre de su archivo, como `OptionGroup`, que abre la página que la muestra) y las secciones de cada página, que la abren en su `#id`. También ofrece tres acciones: cambiar el tema, copiar la instalación (si el navegador no deja copiar, el comando queda en un `Dialog` con su `CodeBlock`) y abrir GitHub. Sin texto muestra además los recientes y accesos a Typography, Inputs y Sheets. El índice lo arma `tests/playground/manual/search.ts`, con las secciones que `sections.ts` lee de las fuentes de las páginas y no de una lista escrita a mano, y el marco está en `ManualSearch.svelte`. Mientras una página carga, un script en el `<head>` de `tests/browser/index.html` ya pinta el fondo del tema en que abrirá (el de `?theme=`, si no el guardado en el dispositivo y si no el del sistema), para que la espera no se vea en blanco.

Cada página del manual termina con un pie hecho con el Content footer de Telar (`t-foot`, página Footer del manual; está en `tests/playground/manual/ManualFoot.svelte` y lo pone `ManualPage`): la marca y una frase que dice qué es Telar y dónde se hizo, los enlaces con su etiqueta al repositorio (https://github.com/deducoder/telar), a sus versiones publicadas (`/releases`) y a la página Start del manual, y la franja con el lugar de origen y el ©. Va apilado, y toma la forma de escritorio (`t-foot--wide`) cuando el pie mide 760 o más: decide su ancho y no el de la ventana, porque en 1024, con el menú y "En esta página" a los lados, la columna es tan angosta como la de un teléfono. Es de la página y no de los ejemplos: `?screen=`, `?piece=`, `?scenario=` y `?fixture=` no lo llevan. Se ve en el tema de la página.

Para abrir el harness local en un teléfono de la misma red, corre `npm run playground` (es `vite --host`) y abre en el teléfono la dirección de red que imprime.

Lo que se prepara a mano una sola vez, antes del primer lanzamiento del workflow `Deploy`:

- Los secretos `CLOUDFLARE_API_TOKEN` (un token propio de Telar, hecho con la plantilla Edit Cloudflare Workers y limitado a la cuenta y a la zona `deducoder.com`) y `CLOUDFLARE_ACCOUNT_ID` en el repositorio `deducoder/telar`.

El sitio es el Worker `telar` de `wrangler.jsonc`: sirve como archivos estáticos la carpeta `playground-dist` y tiene `telar.deducoder.com` como dominio propio, así que Cloudflare crea el registro DNS y el certificado en el primer `wrangler deploy`.

## Capturas

La comparación se hace al lanzar a mano el workflow `Visual`, no en cada push: se lanza sobre `develop`, antes de cada release (Actions > Visual > Run workflow, o `gh workflow run Visual --ref develop`). Si falla, el release no sigue hasta corregir el cambio o aprobar la captura. El workflow dibuja la galería de cada pieza (`tests/playground/pieces/`) en claro y en oscuro, a 390 y 1280 px de ancho y solo en Chromium, y la compara sin tolerancia con su captura aprobada de `tests/visual/approved/`. Un píxel distinto, una captura que falta o una aprobada que ya no corresponde a ninguna pieza hacen fallar la comparación. No publica nada.

Las capturas dependen del navegador y del sistema, así que se toman siempre en la imagen `mcr.microsoft.com/playwright` de la versión de Playwright instalada; hace falta Docker (en WSL, la integración de Docker Desktop). Los scripts montan en el contenedor el `node_modules` del equipo, así que solo se admiten Linux y WSL x64. Las familias IBM Plex salen de `tests/visual/families/` (licencia OFL, junto a ellas) y no de Google Fonts. `npm test` no corre la comparación.

- `npm run test:visual` compara. Lo que falla queda en `tests/visual/differences/` con la pieza, el modo y el ancho en el nombre: `expected` (la aprobada), `actual` (la nueva) y `diff` (lo que cambió, en rojo). En el workflow, esa carpeta se descarga como el artefacto `differences`.
- `npm run test:visual:update` aprueba lo que se dibuja ahora: reescribe solo las capturas que cambiaron y borra las que sobran. Revisa las imágenes que cambiaron y haz commit de ellas junto con el cambio que las altera.

Al actualizar Playwright, cambia también la versión de la imagen en `package.json` y en `.github/workflows/visual.yml` (`tests/guard/visual.workflow.test.ts` falla si no coinciden) y vuelve a aprobar las capturas.
