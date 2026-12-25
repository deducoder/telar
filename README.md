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

Importa cada componente por su ruta pública, como se muestra en cada entrada. Lo que se lee llega del producto por una prop o un snippet, así que el producto lo escribe en su idioma. Solo diez traen algún texto por omisión, en español, que el producto puede cambiar: `Choice` (`placeholder`, `count`, `doneLabel` y `closeLabel`), `CopyButton` (`copiedLabel` y `errorLabel`), `DatePicker` (`placeholder`, `refusedText`, `clearLabel`, `yearsLabel`, `prevLabel` y `nextLabel`), `Field` (`clearLabel`, `showLabel` y `hideLabel`), `RangeField` (los de `DatePicker` y `TimePicker`), `Sheet` (`backLabel`, `discardTitle`, `discardMessage`, `discardLabel` y `keepLabel`), `Scanner` (`label`), `Stepper` (`removeLabel`), `Steps` (`statusLabels`, `heldLabel` y `countLabel`) y `TimePicker` (`placeholder`, `clearLabel`, `hourLabel`, `minuteLabel` y lo que dice de una hora que no toma, que cambia con `invalidText`). Cada entrada nombra los textos que hay que pasar; lo demás es opcional. Las piezas solo CSS no tienen componente: se usan con sus clases `t-*`, como dice la sección de piezas solo CSS al final, que nombra las excepciones.

Todos los componentes se pueden usar con los tres atributos de la raíz (`data-accent`, `data-type` y `data-theme`), y son útiles dentro de `Theme`.

### ActionSheet

```js
import ActionSheet from "telar/components/ActionSheet.svelte";
```

Textos del producto: `title`, `closeLabel`, `label` y el `label` de cada acción en `actions`. El elemento que lo abre llega por el snippet `trigger`.

Hoja de acciones de pantalla chica. Cada acción lleva `value`, `label`, `danger`, `icon`, `off` y `reason` opcionales; `onselect` recibe el `value`. Una acción con `off` es una opción que ahora no aplica: sigue la misma regla que en Menu. La opción se marca con el cursor encima y al presionarla, en rojo si es `danger`; la elegida sigue marcada mientras la hoja baja, sin que `onselect` espere. Se arrastra hacia abajo con el dedo: soltada sin cerrarse, regresa con `--spring` en `--motion-slide`, como la hoja (con movimiento reducido, con `--ease-out` y sin rebote); hacia arriba no se mueve. Con teclado se ve el anillo de la opción con el foco.

### Badge

```js
import Badge from "telar/components/Badge.svelte";
```

Texto del producto: `label` (el texto de la insignia; en la compacta no se ve y es el nombre que dice el lector de pantalla).

Es la misma insignia `t-badge`, no una pieza nueva. Con `status` (`done`, `running`, `waiting`, `scheduled`, `paused`, `failed`, `attention` o `disabled`) lleva el símbolo de su estado, en contorno, y su tono: la forma dice el estado y el color lo refuerza. Sin `status`, `tone` es `neutral` (por omisión), `accent` o `draft`, y ninguno lleva icono. Con `compact` y un `status` se ve solo el símbolo, en su tono y sin fondo (`t-badge--compact`, 24 × 24), con `role="img"` y el `label` como `aria-label`. En una lista de filas que abren su detalle, la fila muestra solo el símbolo (el compacto), al borde derecho antes del chevron; con un cursor, al pasar sobre el símbolo aparece el nombre del estado, y en el teléfono no hay nada que revelar. Donde el elemento se lee (la vista detallada, una tarjeta que se trabaja ahí mismo y una fila que no abre nada) el estado va con su nombre en la línea de detalle: `plain` lo deja sin relleno, en su tono, de 13/18 (`t-badge--plain`). Una forma por lista, y el badge con relleno es solo para lo suelto, como un estado de acento. Los símbolos viven en `components/shared/status.ts`, que también usan `Notice` y `Toast` para success, warning y danger. En curso va en azul (info) y lo que requiere atención, en naranja (warning).

### Board

```js
import Board from "telar/components/Board.svelte";
```

Textos del producto: `label` (lo que dice el control segmentado) y el `title` de cada una de las `columns` (con su `key` y su `count`); `column` es el snippet que dibuja las tarjetas de una columna.

El tablero de escritorio: tres columnas (`t-board-col`) de al menos 280 que se reparten el ancho (365 a 1440, 283 con el panel lateral abierto), cada una con su título, la cuenta de tarjetas (`count`) y las tarjetas que el snippet `column` dibuja para su `key`. Cuando tres de 280 con 16 entre ellas no caben en su contenedor (1024 con el panel abierto, una tableta) el tablero se vuelve `t-board--one`: el control segmentado del teléfono (`OptionGroup`, "Título · cuenta") y una sola columna, la de `value` (enlazable; sin él, la primera). Nunca hay desplazamiento horizontal ni una columna cortada.

### Button

```js
import Button from "telar/components/Button.svelte";
```

Texto del producto: el `children` (la etiqueta), `busyLabel`, el verbo en gerundio ("Guardando"), y `disabledReason`.

Pinta el mismo marcado que el uso solo con clases (`t-btn` más `t-btn--primary`, `secondary`, `destructive` o `text`, según `variant`, y `block`, `small`). Con `busy` la acción espera al servidor: desde ese instante ignora los toques y lleva `aria-disabled`, sin usar `disabled` para que siga enfocable. Si la espera pasa de 300 ms, y solo entonces, lleva `is-busy` con el `t-spin` antes de la etiqueta y `aria-busy`; la etiqueta pasa a `busyLabel` (sin ella se queda la normal, nunca el spinner solo). Una espera más corta nunca lo muestra. Al volver `busy` a `false`, por éxito o por error, regresa de inmediato a su verbo. Conserva relleno, color y alto del reposo: no se atenúa. El `t-spin` da una vuelta en `--motion-spin` (800 ms) y el esqueleto `t-skel` late en `--motion-pulse` (1600 ms); con menos movimiento los dos quedan quietos, porque nada se repite.

Con `variant="text"`, `danger` lo pone en el color de peligro (`t-btn--danger`), como Eliminar al final de una hoja.

Con `disabled` el botón queda a la mitad y no responde. A todo el ancho (`block`), `disabledReason` dice por qué: va centrada debajo del botón, a 8 y de su ancho (`t-btn-reason`), y un lector de pantalla la lee junto con él. Un botón que no va a todo el ancho no lleva razón, tampoco los de un par de decisiones: se ignora y en desarrollo la consola lo avisa.

Un enlace con forma de botón o de botón de ícono (`a.t-btn`, `a.t-iconbtn`) solo muestra su presionado y, al mantenerlo, no abre el menú del navegador: ver [Held links](#held-links).

### Card

```js
import Card from "telar/components/Card.svelte";
```

Textos del producto: `title`, `detail` y `help`, y lo que lleven `status`, `options`, el contenido y `actions`.

Una caja para un tema, con tres partes en el mismo orden, todas opcionales. En la cabecera van el título (`title`), una línea de detalle (`detail`) con el estado antes (`status`, con `<Badge plain …>`) y, al final, el botón de opciones (`options`). Debajo va el contenido, lo que el producto quiera (`t-card-body`, en 16). Al final van las acciones (`actions`): los botones van sueltos, sin envoltorio, y miden 40; uno ocupa todo el ancho y dos se reparten en columnas iguales. Sin acciones puede llevar una línea de ayuda (`help`). Mide lo que su contenido; con `fixed` siempre mide 252 (`t-card--fixed`), y todo lo que va bajo la cabecera va dentro de `t-card-clip`: esa parte corta lo que no cabe, y así el menú de sus opciones se ve completo encima de lo que sigue. Si escribes la tarjeta a mano con las clases, agrega `t-card-clip`; sin ella la tarjeta se ve como antes y su menú se corta en el borde. `fixed`, `t-card--fixed` y `t-card-clip` se quitan en v0.16.0, sin reemplazo, y con ellas el contorno de acento de la tarjeta abierta; `current` se queda y sigue poniendo `aria-current`. Mientras tanto se ven igual, y `fixed` avisa una vez en desarrollo. El estado que no cabe en su línea se parte en las que necesite, sin perder texto, y lo que sigue baja completo, sin punto. A mano, la línea de detalle son tres partes: el estado como `t-badge--plain`, un `span.t-card-sub-sep` vacío justo después y un `span` con el resto, sin el «·», que lo dibuja Telar; si el resto trae un «·» propio, escribe `&nbsp;` antes de él. Una palabra más ancha que la tarjeta se parte dentro de ella; con las clases a mano, lo que va suelto en la tarjeta fuera de `h4`, `p` y `t-card-body` no se parte.

Con `href`, toda la tarjeta se toca para abrir su detalle, sin flecha ni texto de acción (`t-card--open`): es un solo enlace, con el título como nombre, y solo su botón de opciones se toca aparte. Una tarjeta tiene botones o abre su detalle, no las dos cosas: con `href` no se dibujan sus `actions`, y su contenido no lleva botones ni enlaces, que quedarían debajo del enlace. Si una tarjeta con botones también necesita su detalle, va en sus opciones.

`summary`, `total`, `totalLabel` y `totalHelp` se quitan en v0.16.0 (van en el contenido), igual que `time` (usa `detail`) y `end` (usa `options`). Mientras tanto se ven igual, con el alto fijo de 252, y cada una avisa una vez en desarrollo.

### OverviewCard

```js
import OverviewCard from "telar/components/OverviewCard.svelte";
```

Deprecado: usa `Card` y `Figures`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `title`, `rule`, el `label` y el `value` de cada una de las `figures`, `note` y `settingsLabel` (por omisión "Ajustes").

La tarjeta de resumen (`t-card--overview`) dice cómo va algo que la persona tiene funcionando. En la cabeza va el nombre (`title`) y, en su línea de detalle, el estado que da el producto en el snippet `status` (`<Badge plain …>`, símbolo y nombre sin relleno) seguido de «· `rule`». Abajo van sus cifras (`figures`, tres, cada una con su etiqueta, en `t-figs`); una cosa en pausa o terminada las conserva y su estado lo dice. Sin cifras, `note` dice cuándo empieza una cosa programada. Con `onsettings`, el único botón de ícono de la tarjeta, los ajustes de esa cosa, va al final de la cabeza como terciaria de solo ícono; va en la tarjeta desde la primera, también cuando la página muestra una sola, para que nada cambie de lugar cuando llega la segunda. La cabecera de la página es para lo de la página. Un nombre largo baja a dos líneas sin chocar con los ajustes.

### CardRow

```js
import CardRow from "telar/components/CardRow.svelte";
```

Deprecado: se quita en v0.16.0 y nada lo reemplaza, ni a sus clases `t-cardrow`, `t-cardrow--full`, `t-cardrow--small` y `t-card--feature`. Mientras tanto funciona igual.

Texto del producto: `label`, lo que la fila es para un lector de pantalla ("Destacados").

La fila de destacados (`t-cardrow`, 05d Photo cards, "Featured row" e "In a screen"): las tarjetas de `children` (`t-card t-card--photo t-card--sell t-card--feature`) en una sola fila que se desliza en horizontal y se detiene en cada tarjeta, alineada al inicio, a 16 del borde. Llega hasta el borde de la pantalla (contrarresta con márgenes negativos el relleno de 16 de la pantalla), la tarjeta siguiente se asoma para decir que hay más y no se ve la barra de desplazamiento. Es para 2 a 6 elementos: el componente no los cuenta ni los limita, el producto decide cuáles destaca; con uno solo usa la tarjeta ancha, y con más de seis, la cuadrícula. Va bajo la tarjeta ancha y antes de las secciones. Ninguna fila avanza sola. Es un grupo con el nombre de `label` y entra en el orden del teclado, para moverlo con las flechas.

Con `full`, la fila completa (`t-cardrow--full`) se desliza de una en una: cada tarjeta mide lo que la fila, con 32 entre ellas, y la fila se detiene en cada una. Debajo llevan los puntos de posición (`t-dots`): uno por tarjeta, centrados y a 12; el de la tarjeta en pantalla (`aria-current="true"`) mide 20 y va en el color del texto, los demás miden 8 en un velo del texto. El actual cambia de forma, no solo de color, y con movimiento reducido cambia sin animación. Solo la fila completa los lleva: en la fila de destacados asoma la siguiente y eso ya dice que hay más.

### PageDots

```js
import PageDots from "telar/components/PageDots.svelte";
```

Textos del producto: `position(n, total)`, lo que oye un lector de pantalla de cada tarjeta ("1 de 3").

Los puntos de posición (`t-dots`, pieza 15 Position dots) van justo después del elemento que se desliza de lado de una en una (sus hijos son las tarjetas), con `count` igual a ellas; con una sola no se dibujan. Siguen a la fila solos: al deslizarla, el punto largo pasa a la tarjeta en pantalla, el anterior se encoge mientras el nuevo crece, y con movimiento reducido cambia sin animación. No son botones: tocarlos no hace nada, la fila se cambia deslizando. Un lector de pantalla no los lee; cada tarjeta dice su posición con `position`. Sin JavaScript marcan la primera y la fila se sigue deslizando. Nunca bajo la fila de destacados, donde asoma la siguiente.

### Breadcrumbs

```js
import Breadcrumbs from "telar/components/Breadcrumbs.svelte";
```

Textos del producto: `label`, el nombre de la navegación para un lector de pantalla ("Dónde estás"), y `items`, todos los niveles hasta esta página, cada uno con su nombre (`label`) y su enlace (`href`). El último es la página actual.

En qué parte del producto está la persona, con un enlace a cada nivel de arriba (`t-crumbs`). Muestra los últimos cuatro niveles, contando la página actual, separados por «/»: al subir, el nivel que había salido regresa. La ruta es la estructura del producto y no el camino que siguió la persona, así que es la misma si llegó por un enlace directo o por la búsqueda. La página actual no es enlace y lleva `aria-current="page"`.

Va en una sola línea, sin menú ni botón. Si no cabe, solo se corta la página actual, con «…». Los nombres de los niveles de arriba van completos: que sean cortos.

Cuando el producto cambia `items` sin recargar la página, los niveles cambian en dos tiempos: primero se desvanece lo que sale y después la ruta se desliza a su lugar con lo nuevo. Con movimiento reducido no se deslizan. Si la persona subió con un enlace de la ruta, el foco queda en el primer nivel, a menos que el producto lo lleve a otro lugar.

Sale desde 1024; en un teléfono no sale ni se oye, porque la cabecera ya trae su flecha para regresar al nivel de arriba.

### Checkbox

```js
import Checkbox from "telar/components/Checkbox.svelte";
```

Textos del producto: `label` (su nombre) y, si hacen falta, `detail` (una segunda línea), `help` y `error`.

Una sola cosa que se acepta y se envía con un formulario; si se aplica al tocarla, es `Switch`, y para elegir varias opciones de una lista, `Choice`. Es una línea (`t-checkline`) con la casilla y su nombre, y toda la línea responde. `checked` se liga con `bind:checked`. La ayuda y el error salen debajo como en `Field`: el error, al salir de la casilla, al enviar su formulario o con `submitted`; se quita al marcarla. Si el texto lleva enlaces (`t-link t-link--inline`) va como contenido (`children`), y `label` es lo que oye un lector de pantalla. Con `disabled` se ve apagada y no responde. Acepta los atributos de `<input>`: con `name`, su formulario la envía mientras está marcada, también sin JavaScript.

### Choice

```js
import Choice from "telar/components/Choice.svelte";
```

Textos del producto: `label` (el nombre del grupo), el `label` (y el `detail` y los campos, si los hay) de cada opción en `options` y, si hacen falta, `help`, `error` y `all`.

Elegir de una lista: una opción o, con `multiple`, varias. Las opciones son filas de un mismo grupo, con el nombre a la izquierda y, a la derecha, un círculo (`t-radio`) si se elige una o un cuadro (`t-check`) si se eligen varias; toda la fila responde. `detail` va en una segunda línea, y una opción con `disabled` se ve apagada y no se puede elegir: su `detail` dice por qué. `value` es el `value` elegido o, con `multiple`, la lista de los elegidos en el orden de `options`, y se liga con `bind:value`. Con una, las flechas cambian de opción, y lo elegido no se puede quitar, solo cambiar; con varias, cada casilla se recorre con Tab y se marca con Espacio. Con `all` (su texto, como «Todos») lleva una primera fila que marca todas; si ya lo están, las desmarca, y con unas sí y otras no queda a medias. Solo cuenta y cambia las opciones que se pueden tocar, no se envía y, como necesita JavaScript, sin él no sale. El nombre, la ayuda y el error salen como en `Field`: el error es del grupo, sale debajo al salir de él, al enviar su formulario o con `submitted`, y se quita al elegir. Una opción que pide más datos los lleva en `fields`, un snippet con sus campos (`t-line-fields`): se abren dentro del grupo, debajo de su línea, mientras está elegida, y cerrados no se envían, ni los de una opción marcada y apagada. Sin JavaScript también se abren, pero los cerrados se envían. Con más de seis opciones, si ninguna lleva campos (sin contar la fila de `all`) es una sola fila que dice lo elegido y abre una hoja con todas; mientras no hay nada elegido dice `placeholder`, y con `multiple` lleva en dos líneas los nombres (`summary`) y cuántas (`count`). `doneLabel` y `closeLabel` son los de la hoja. Con `name`, su formulario envía lo elegido, también sin JavaScript; en la fila que abre la hoja, sin JavaScript viaja el valor con el que llegó y no se puede cambiar. `onchange` recibe el valor nuevo.

### CodeBlock

```js
import CodeBlock from "telar/components/CodeBlock.svelte";
```

Textos del producto: `file` (el nombre del archivo), `label` (el nombre del código para un lector de pantalla), `copyLabel` y `copiedLabel` (lo que dice la cabecera 2 s después de copiar), y `kind` si lo hay ("Componente OptionGroup", "Solo clases").

El código de un ejemplo en un bloque (`t-codeblock`, 10 Docs), para sitios de documentación como el playground, no para una app. Recibe el código como texto: `svelte` (el componente) y `html` (lo que dibuja). Con las dos versiones, la cabecera trae las pestañas Svelte y HTML (con las flechas, Inicio y Fin se pasa de una a otra); con una sola, la muestra sin pestañas. Debajo va el código en IBM Plex Mono 13/22 con su número de línea, y en el teléfono conserva ese tamaño: el bloque lleva `text-size-adjust: 100%` (y `-webkit-text-size-adjust`), así que Safari del iPhone no agranda el código porque sus líneas sean más anchas que la pantalla; y los colores salen de los tokens `--code-keyword`, `--code-tag`, `--code-attr` y `--code-string` (con valor en claro y en oscuro, y 4.5:1 o más sobre `surface-alt`); los signos, los comentarios y los números de línea van en `--text-muted`. Las líneas nunca se cortan ni se parten: el bloque se desplaza de lado, y se llega a él con el teclado. Con `compact` (en el teléfono; el ancho en que se compacta lo decide quien lo usa) no muestra el tipo y estrecha los números de línea.

El botón de copiar deja en el portapapeles el código de la pestaña elegida, sin los números de línea; si la página no tiene portapapeles (una dirección que no es segura) copia con la orden antigua. Al copiar, el icono pasa a check y la cabecera dice `copiedLabel` por 2 s, anunciado como estado; después vuelve sola, y copiar otra vez antes empieza los 2 s de nuevo. `oncopy` y `oncopyerror` avisan con el código y la pestaña. `tab` (`'svelte'` o `'html'`) se puede enlazar.

### CopyButton

```js
import CopyButton from "telar/components/CopyButton.svelte";
```

Textos del producto: `label` (lo que dice el botón, como "Copiar", y el nombre que oye un lector de pantalla). Trae `copiedLabel` ("Copiado") y `errorLabel` ("No se copió").

Copia `value` con un toque. Al copiar, el ícono pasa a una palomita y el botón dice `copiedLabel` por 2 s, y un lector de pantalla lo oye; después vuelve solo, y copiar otra vez antes empieza los 2 s de nuevo. Si no pudo copiar, hace lo mismo con un tache y `errorLabel`; con `value` vacío tampoco copia, para no borrar lo que la persona tenía en el portapapeles. Es un `Button` por fuera: `variant` es `tonal` si no se dice otra (`primary`, `secondary` o `text`) y mide 48, o 40 con `small`. Con `iconOnly` es un botón de solo ícono de 44, sin relleno si no se dice otra jerarquía, para ir junto al dato que copia: ahí `label` dice qué copia ("Copiar correo") y la respuesta se ve en el ícono y se oye. Donde el navegador no da el portapapeles copia con la orden antigua, como `CodeBlock`. `oncopy` y `oncopyerror` avisan con el texto.

### CodeDisplay

```js
import CodeDisplay from "telar/components/CodeDisplay.svelte";
```

Deprecado: usa `QrCode` y `CopyButton`; se quita en v0.16.0. Mientras tanto funciona igual. La tarjeta de recompensa (con `title`) no tiene reemplazo.

Textos del producto: `value` (el código), `label` (el pie, como "Tu código"), `qrLabel` y `copyLabel`.

Dibuja el QR como SVG en el navegador, sin red. `oncopy` corre después de copiar: ahí el producto muestra su Toast. `oncopyerror` avisa si no se pudo copiar. Con `compact`, tocar la fila llama `onopen` para ir a la pantalla completa.

Con `title` es una tarjeta de recompensa: una sola caja sobre `--surface-alt` con el título (`title`), la línea de avance (`progress`, texto del producto), los sellos (`stamps`) y después el QR de 200 y el código de 32 sin cambios. `stamps` lleva `total` (cuenta el último, que es el regalo), `earned` y `label`, la frase con la que el lector de pantalla anuncia todo el grupo ("4 de 10 sellos"): se lee como un todo, no sello por sello. Van en 5 columnas iguales con 16 entre ellas y ninguno baja de 44; el ganado lleva acento y check, el pendiente su número en tono apagado, y el de regalo se llena cuando la tarjeta está completa. Con `paused` la línea de avance va en el color de texto, peso 500; sin aviso ni acción debajo, que el producto no pone.

Con `logo` (`{ src, alt }`), la tarjeta de recompensa lleva el logotipo del negocio arriba del título, en el mismo lugar y tamaño que `StampCard`.

Con `qrOnly` dibuja solo el QR de 200 y, como pie, `label` (a dónde lleva, por ejemplo la dirección de la página): sin renglón de código ni botón de copiar, para un QR que se descarga o se imprime y no tiene código corto que dictar. Para descargarlo, el producto pone debajo el formato en `t-pills--fill` (PNG, SVG) con una ayuda de para qué sirve cada uno, y Descargar como el check de la hoja (`doneLabel` de Sheet); qué formato queda elegido y qué archivo se genera es del producto. En modo oscuro el QR sigue oscuro sobre su mosaico claro.

### CropFrame

```js
import CropFrame from "telar/components/CropFrame.svelte";
```

Textos del producto: `label` (lo que un lector de pantalla dice del marco, como "Mueve la foto"), `zoomInLabel` y `zoomOutLabel`.

Es el marco donde la persona encuadra una imagen que se va a mostrar en un círculo. `file` es la imagen que eligió. Es un cuadro de hasta 328 con el círculo a 24 de su borde y el velo (`--veil`) sobre lo que queda fuera. La imagen llega centrada y llenando el círculo; se mueve arrastrándola o, con el foco en el marco, con las flechas, y cambia de tamaño con dos dedos o con los botones de alejar y acercar, entre llenar el círculo y cuatro veces ese tamaño. Al arrastrarla más allá del borde del círculo se resiste a un cuarto de lo que va el dedo y, al soltarla, se acomoda con `--spring` en `--motion-slide` (`is-settling`; con movimiento reducido, con `--ease-out` y sin rebote): nunca queda un hueco dentro del círculo, y el archivo que da `crop` se hace desde donde se acomoda. En el tamaño mínimo el botón de alejar está deshabilitado, y en el máximo el de acercar. Los botones cambian el tamaño con una transición, que no hay con movimiento reducido.

`ready` (enlazable) es verdadero cuando la imagen ya se dibujó. Con `bind:this`, `crop(maxBytes)` hace el archivo más ligero hasta caber en esos bytes (un JPEG con menos calidad, luego la mitad del lado, hasta 64; ahí entrega lo que haya). Sin límite, `crop()` devuelve una promesa con lo que se ve dentro del círculo como un archivo cuadrado: de hasta 1024 de lado, PNG si algo de lo que quedó dentro es transparente, para que lo siga siendo, y JPEG si no, que pesa mucho menos. Si el navegador no puede dibujar el archivo como imagen llama `onerror`, y `crop()` rechaza su promesa si no puede entregarlo. Cuando el marco cambia de tamaño la imagen conserva su lugar en él. `Upload` con `round` y `crop` lo abre en una hoja por su cuenta; se usa suelto solo cuando el producto arma su propio paso.

### StampCard

```js
import StampCard from "telar/components/StampCard.svelte";
```

Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

Textos del producto: `title`, `progress` (la línea de avance), `stamps.label`, la frase con la que el lector de pantalla anuncia todo el grupo de sellos, y `logo.alt`, el nombre del negocio.

Es la tarjeta de recompensa donde no hay nada que escanear: la página que muestra cómo va una tarjeta, o cómo será antes de tenerla. Una sola caja sobre `--surface-alt` con el título, la línea de avance y los sellos, igual que la de `CodeDisplay` con `title`, sin QR, sin código y sin botón de copiar; la caja cierra a 24 de los sellos. `stamps` lleva `total` (cuenta el último, que es el regalo), `earned` y `label`. Con `paused` la línea de avance va en el color del texto. Donde la persona muestra su código para que se lo escaneen, va `CodeDisplay` con `title`, no las dos piezas juntas. `children` es lo que va bajo los sellos dentro de la misma caja.

Con `logo` (`{ src, alt }`), el logotipo del negocio va arriba del título, centrado, en un círculo de 48 que llena (`t-code-logo`): lo que sobra se recorta y, donde es transparente, se ve el fondo de la página (`--surface`), así el círculo se lee sobre la tarjeta. A 24 del borde de arriba y a 12 del título. Sin `logo`, la tarjeta va igual.

### CodeInput

```js
import CodeInput from "telar/components/CodeInput.svelte";
```

Textos del producto: `label`, que se dibuja sobre las cajas, y, si los lleva, `help`, `optional`, `error`, `checking` y `success`, que se ven como en `Field`. Aquí la respuesta sale de inmediato, porque el código se revisa sin salir del campo. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`.

Un solo input real sobre las cajas. Las cajas miden 56 × 64 con 8 entre ellas y solo se angostan cuando el código no cabe en el ancho de la pantalla con sus márgenes (seis cajas a 390, o a 320). El cursor marca dónde cae el siguiente carácter: con el código completo ninguna caja lo muestra y la última conserva su contorno de foco. `accept` filtra los caracteres, `length` fija cuántas cajas hay y `oncomplete` avisa al llenarse. Con `name`, un formulario sin script lleva el valor en un campo oculto. `error={true}` solo pinta las cajas: el texto lo escribe el producto y lo enlaza con `describedby`.

### DesktopShell

```js
import DesktopShell from "telar/components/DesktopShell.svelte";
```

Texto del producto: `title`.

El marco de una pantalla de escritorio, de 1024 en adelante (`t-desk`): tres bloques en una fila, con 16 de margen de la página y 24 entre ellos, y nada flota sobre el tablero. `nav` es la navegación, `children` es el bloque principal (`t-desk-main`) con su encabezado (`t-desk-head`: el `title` como h1 de 32/40 y, al final, los botones del snippet `actions`) y `panel`, si hay uno, es el panel lateral, el tercer bloque, dentro del flujo de la página. Por debajo de 1024 el marco no se usa: la pantalla conserva la barra de pestañas de 06 Navigation, y el producto decide cuál dibuja.

### AppShell

```js
import AppShell from "telar/components/AppShell.svelte";
```

Textos del producto: `title`, `label` y los de `tabs`; `current` es el índice de la pestaña donde está la persona.

El marco de una pantalla que va en teléfono y en escritorio. El producto escribe la pantalla una vez y el CSS elige el marco por el ancho: con menos de 1024 es la pantalla de pestaña de `TabScreen` (cabecera, contenido en una columna de hasta 480 y barra de pestañas abajo) y desde 1024 es el escritorio de `DesktopShell` (`nav`, el bloque principal con su encabezado y `panel`). Como la elección es del CSS, el servidor ya manda el marco del ancho: no hay un primer dibujo de teléfono que luego cambie, y al cruzar 1024 la página cambia de marco sin recargar, con lo escrito en sus campos intacto. `nav` (la `SideNav`) y `panel` solo se dibujan desde 1024; la barra de pestañas, solo abajo. Un producto que usa un solo marco sigue con `TabScreen` o `DesktopShell`.

### Dialog

```js
import Dialog from "telar/components/Dialog.svelte";
```

Textos del producto: `title`; en una pregunta, `message`, `confirmLabel` y `cancelLabel`; en una tarea, `closeLabel`.

Se abre encima de la página para preguntar algo o para hacer una tarea corta. Con `children` guarda una tarea, con campos o sin ellos, en tableta y computadora (en el teléfono la tarea va en `Sheet`): `header` toma el lugar del título, `children` es el contenido, lo único que se desplaza, y `footer` el pie, siempre a la vista, con las decisiones de la tarea, en el orden y la jerarquía del producto. Con la X no lleva un botón que solo cierra, porque la X ya cancela. Sus botones van en una línea a la derecha y, si no caben, todos se apilan a todo el ancho con el último arriba (`t-dialog-foot--stack`, que `Dialog` pone al medirlos). `header` y `footer` reciben `{ close }`, que cierra como la X (`closeLabel`). Escape, tocar fuera, la X y `close` lo cierran sin preguntar, aunque haya algo escrito, y llaman a `onclose`; mientras guarda (`busy`) no. Con `onsubmit` o `formaction` toda la tarea es un formulario: el botón que guarda lleva `type="submit"`, Enter en un campo hace lo mismo, y si un campo no pasa su revisión el diálogo sigue abierto con el foco en él. El foco empieza en el primer campo, o en el título si no hay campos. Un lector de pantalla lo anuncia como diálogo, no como alerta.

```svelte
<Dialog bind:open title="Editar sección" closeLabel="Cerrar" onsubmit={save}>
	<Field label="Nombre" name="name" bind:value={name} />
	{#snippet footer()}
		<Button type="submit">Guardar</Button>
	{/snippet}
</Dialog>
```

Sin `children`, es una pregunta que bloquea. `message` es un texto, o un snippet cuando el mensaje necesita más que texto: se dibuja en el lugar del mensaje y sigue siendo la descripción del diálogo. Sus respuestas son el par de decisiones (`t-decide`): del mismo ancho, la otra a la izquierda y la que confirma a la derecha, apiladas a todo el ancho con la que confirma arriba si sus etiquetas no caben lado a lado. Sin `cancelLabel` lleva una sola respuesta, a todo el ancho; Escape y el velo siguen cancelando. `destructive` pone la que confirma en el color de peligro, con la otra como secundaria; `onconfirm` y `oncancel` resuelven la pregunta. Con `formaction` (y `formmethod`, `post` por omisión), confirmar envía a esa dirección los campos del formulario en el que el diálogo está escrito, como el de una `Sheet`, sin revisarlos; el botón que pregunta lleva `popovertarget` con el `id` del diálogo, y así también confirma en una página sin JavaScript. Así cambian también las confirmaciones de `Sheet` y `SidePanel`, que usan `Dialog`.

Para eliminar desde una hoja, el botón y su diálogo van en la zona baja de la `Sheet`:

```svelte
<Sheet bind:open title="Editar sección" closeLabel="Cerrar" doneLabel="Guardar" formaction="/secciones/1" formmethod="post">
	<Field label="Nombre" name="nombre" />
	{#snippet actions()}
		<Button block variant="text" danger popovertarget="eliminar">Eliminar</Button>
		<Dialog id="eliminar" title="¿Eliminar Sección uno?" message="Se elimina para siempre." confirmLabel="Eliminar" cancelLabel="Cancelar" destructive formaction="/secciones/1/eliminar" />
	{/snippet}
</Sheet>
```

### AddButton

```js
import AddButton from "telar/components/AddButton.svelte";
```

Textos del producto: `label` ("Agregar", o "Agregar elemento" si su lugar no dice qué agrega) y `name` (lo que oye un lector de pantalla cuando `label` dice solo la acción: "Agregar elemento").

Agregar a una lista o a un grupo que crece (`t-add`): va debajo de lo que crece, como terciaria chica (`t-btn--text t-btn--small t-btn--icon`) con el «+», centrada. No es la primaria de la pantalla, y nunca es una secundaria a todo el ancho, que competiría con ella. Con `onclick` agrega ahí mismo; con `href` es un enlace que lleva a agregar, también sin JavaScript. Una etiqueta larga baja de línea y sigue centrada, con el «+» en la primera línea y dentro del botón, nunca corrido hacia fuera del contenido. Con `disabled` no agrega.

### BottomAction

```js
import BottomAction from "telar/components/BottomAction.svelte";
```

Textos del producto: `label` ("Ver selección") y `busyLabel` ("Enviando").

La única primaria de una pantalla pública, fija al pie (`t-actionbar`): una primaria de bloque centrada hasta 432, con su sombra, a 24 del fondo, o del área segura si es mayor, en la misma línea que la barra de pestañas (en Safari del iPhone, unos 24 arriba de su barra). La pantalla (`t-screen`) deja el último elemento 24 arriba del botón, sin que el producto escriba ese espacio. Con `href` es un enlace que lleva a su destino, también sin JavaScript; con `onclick` actúa ahí mismo. `quiet` la deja a la mitad y sin sombra, pero responde: un lugar cerrado que aún deja ver lo elegido. `busy` no acepta otro toque y, si la espera pasa de 300 ms, muestra el indicador (sin girar con movimiento reducido) y `busyLabel`. `disabled` la deja a la mitad, sin sombra y sin responder, también con `href`. `icon` pone un ícono antes de la etiqueta. Nunca va a 16 del fondo ni sobre una franja que llega al borde: tiñe la barra de Safari y tapa contenido. Lo que pasa por debajo se desvanece, como bajo la barra de pestañas.

### SheetDelete

```js
import SheetDelete from "telar/components/SheetDelete.svelte";
```

Deprecado: usa `Sheet` con `actions`, `Button` y `Dialog`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `label` ("Eliminar", porque la hoja ya dice qué elimina), `name` (lo que oye un lector de pantalla: "Eliminar sección"), `disabledReason` y, en `confirm`, `title`, `message`, `confirmLabel` y `cancelLabel` (por omisión "Cancelar").

Eliminar desde una hoja (`t-sheet-delete`): va como lo último del cuerpo de la `Sheet`, una acción de texto de peligro a todo el ancho, 24 debajo de lo de arriba. Al tocarla se abre sobre la hoja la confirmación, un `Dialog` destructivo: Cancelar la cierra y la hoja queda como estaba; la respuesta que elimina llama a `onconfirm`. Con `formaction` (y `formmethod`, `post` por omisión) y sin `onconfirm`, confirmar envía el formulario de la hoja a esa dirección sin revisar sus campos, y así elimina también en una página sin JavaScript, donde la confirmación es un popover con la misma caja. Con `disabled` la acción queda a la mitad, no responde y debajo dice `disabledReason`.

### Days

```js
import Days from "telar/components/Days.svelte";
```

Textos del producto: `label` (el título del campo), `days` (los siete días de lunes a domingo, cada uno `{ short, name }`: dos letras como "Lu" y el nombre completo, que se lee como nombre accesible) y `words` (lo que dice la ayuda: `none` como "Ningún día", `all` como "Todos los días", `range(from, to)` como "de lunes a viernes" y `join(parts)`, que une las partes con comas e "y").

`value` se liga con `bind:value`: son los índices de los días elegidos, y `onchange` recibe la lista nueva. Cada día cambia entre elegido y no elegido sin tocar los demás, y se puede dejar sin ninguno: si el producto exige uno, muestra el error del campo al guardar. La ayuda dice en palabras lo elegido: tres o más días seguidos son un rango ("De lunes a viernes"), dos seguidos y los sueltos van por su nombre ("Sábado y domingo"), y la semana va de lunes a domingo sin dar la vuelta ("Lunes, martes y domingo"). Cada día mide 40 y se toca en 44.

### DatePicker

```js
import DatePicker from "telar/components/DatePicker.svelte";
```

Textos del producto: `label` (el nombre, siempre) y, si los lleva, `help`, `optional` y `error`, que se ven y funcionan como en `Field`. El error sale al salir del campo, al enviar su formulario o con `submitted`.

El campo para elegir un solo día; un periodo lo pide `RangeField`. `value`, `min` y `max` son texto `YYYY-MM-DD`; `value` se liga con `bind:value` y vacío es `null`. Con `name` lo envía su formulario, también sin JavaScript.

En un teléfono abre el calendario del dispositivo y la fecha se ve con su formato. En una tableta o una computadora aparece el calendario de Telar encima del contenido, a 8 del campo y desde su borde izquierdo, sin empujar lo demás. Abre debajo del campo, o arriba si abajo no cabe; si no cabe en ninguno de los dos, queda en la misma columna, pegado a la orilla de la ventana, y tapa parte del campo. Dentro de una hoja, un panel o un diálogo sale encima, sin cambiar su tamaño ni desplazarlo. `locale` es el idioma de los meses y los días (`es-MX` por omisión) y `placeholder`, lo que dice el campo sin un día. Tocar un día lo elige, cierra el calendario y regresa el foco al campo; también uno del mes de al lado, que sale en gris.

El nombre del mes lleva a otro año: al tocarlo salen 20 años, al elegir uno sus 12 meses, y al elegir el mes vuelven los días. Tocarlo otra vez regresa a los días sin cambiar nada. Las flechas mueven lo que dice el título: un mes, un año o 20 años; `prevLabel` y `nextLabel` reciben cuál (`month`, `year` o `years`) y dan su nombre. Elegir un año o un mes solo cambia lo que se ve.

Con el teclado, las flechas mueven por día y por semana, Inicio y Fin van a los extremos de la semana, y Re Pág y Av Pág cambian de mes, o de año con Mayúsculas; Enter elige y Escape cierra sin cambiar nada.

Con `optional`, un botón al final del campo lo deja vacío mientras tiene un día; `clearLabel` es su nombre.

Un día fuera de `min` o `max` se ve y no se puede elegir. Si el producto da uno así, o el calendario del dispositivo lo deja elegir, no se cambia: al salir, el campo lo dice como error con el texto de `invalidText`, que recibe la razón (`min` o `max`), y su formulario no se envía.

### TimePicker

```js
import TimePicker from "telar/components/TimePicker.svelte";
```

Textos del producto: `label` (el nombre, siempre) y, si los lleva, `help`, `optional` y `error`, que se ven y funcionan como en `Field`. El error sale al salir del campo, al enviar su formulario o con `submitted`.

El campo para elegir una sola hora; de una hora a otra lo pide `RangeField`. `value`, `min` y `max` son texto `HH:MM`, de 00:00 a 23:59; `value` se liga con `bind:value` y vacío es `null`. Una hora con segundos, `HH:MM:SS`, se lee sin ellos y `value` no cambia hasta que la persona elige otra; con cualquier otro texto el campo queda vacío y lo avisa en desarrollo. `step` es cada cuántos minutos se puede elegir (1, 5, 10, 15, 20 o 30), contados desde la hora en punto. Con `name` la envía su formulario, también sin JavaScript. El campo mide 176 como máximo.

En un teléfono abre el reloj del dispositivo y la hora se ve con su formato. En una tableta o una computadora aparece el panel de Telar encima del contenido, a 8 del campo y con su mismo ancho, sin empujar lo demás. Abre donde abre el de `DatePicker`, también sobre una hoja, un panel o un diálogo. `hourCycle` es `24` (por omisión) o `12`: solo cambia cómo se ve la hora, y `value` siempre es `HH:MM`. `placeholder` es lo que dice el campo sin una hora, y `hourLabel` y `minuteLabel`, los nombres de las columnas.

El panel tiene dos columnas, hora y minuto. Se deslizan, y lo que queda en la banda del centro es lo elegido: el campo cambia al mismo tiempo. Un número que se toca va al centro. Al pasar del último minuto, la hora avanza; al pasar de la última hora, sigue la primera, entre `min` y `max` si los hay. Con menos de cinco horas, la columna tiene principio y fin. Los minutos no pasan del límite. Con `max` antes de `min`, como `18:00` y `02:00`, el horario cruza la medianoche: se ofrecen las horas de las 18:00 a las 02:00, en ese orden, y `value` sigue siendo solo `HH:MM`, sin decir de qué día es.

También se escribe en el campo, con o sin dos puntos y con o sin am o pm: `10:15`, `1015`, `9`, `5:20 pm`. En 12 horas, una sin am ni pm conserva el de la hora anterior. El panel la muestra mientras se escribe, y es la hora elegida al salir del campo o con Enter. En una tableta que se toca no sale el teclado de la pantalla, que taparía el panel; con un teclado de teclas se escribe igual.

Lo escrito que no es una hora, que no cabe entre `min` y `max` o cuyo minuto no se ofrece se queda en el campo para corregirlo y no cambia `value`: al salir, o con Enter, el campo dice por qué («Los minutos van de 15 en 15»), y su formulario no se envía, tampoco si lo envía el producto mientras se escribe. Igual con una hora así que dé el producto. `invalidText` recibe la razón (`format`, `min`, `max` o `step`) y cambia ese texto.

Con `optional`, un botón al final del campo lo deja vacío mientras tiene una hora; `clearLabel` es su nombre.

Con el campo vacío, el panel se abre en la hora actual y el campo sigue vacío hasta mover una columna o tocar un número. Tocar fuera, Tab, Escape y Enter cierran el panel y conservan lo elegido. Con el teclado, la flecha hacia abajo abre el panel desde el campo; dentro, las flechas de arriba y abajo mueven una fila, Re Pág y Av Pág cinco, Inicio y Fin van a los extremos y las de los lados cambian de columna.

### Autocomplete

```js
import Autocomplete from "telar/components/Autocomplete.svelte";
```

Textos del producto: `label` (el nombre, siempre), `emptyLabel` (lo que dice la lista cuando ninguna opción tiene lo escrito), `countLabel` (cuántas hay, para un lector de pantalla), `clearLabel` (el nombre del botón que lo deja vacío) y, si los lleva, `help`, `optional`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`.

El campo para elegir una opción entre decenas o cientos: sugiere las que tienen lo que se escribe, sin fijarse en acentos ni mayúsculas, y marca esa parte. `options` son las opciones, cada una con su `value` y su `label`, en el orden del producto. `value` se liga con `bind:value` y sin ninguna elegida es `null`. Mientras se escribe, `value` no cambia.

La lista aparece encima del contenido, a 8 del campo y con su mismo ancho, sin empujar lo demás; si abajo no cabe, va arriba. Muestra cinco opciones enteras y las demás se alcanzan deslizando. Un nombre que no cabe termina en «…». Al volver a un campo que ya tiene algo elegido salen todas, y lo escrito toma el lugar de lo anterior.

Con el teclado, las flechas pasan de una opción a otra y Enter elige la que está marcada; la primera ya lo está al escribir. Escape cierra la lista sin salir del campo.

Lo escrito que no es una opción no se queda: al salir, el campo vuelve a lo elegido. Si es el nombre completo de una sola, la elige. Si se borra todo, `value` queda en `null`.

Con `onsearch`, las opciones llegan de un servidor: la pieza avisa lo que se escribe en cada cambio y muestra `options` tal como llegan, sin filtrarlas. El producto decide cuánto esperar entre una búsqueda y otra, y descarta la respuesta que llega tarde para un texto anterior: la lista muestra lo último que recibe. `searching` es lo que dice la lista mientras busca y todavía no hay nada que mostrar, y `valueLabel`, el nombre de lo elegido cuando no está en `options`.

Con `name` lo envía su formulario: viaja el `value` de la opción, nunca lo escrito. Sin JavaScript es la lista del navegador, con las mismas opciones, en un campo con la flecha de Telar. Si el producto envía el formulario con `requestSubmit()` mientras alguien escribe en un campo con `required`, el navegador revisa lo que se ve escrito.

En un teléfono, la lista queda entera entre el campo y el teclado, con menos opciones a la vista si no caben cinco.

### Calendar

```js
import Calendar from "telar/components/Calendar.svelte";
```

Base de `DatePicker` y de las piezas que piden una fecha: dibuja el mes, que empieza en lunes y siempre tiene seis semanas, en el idioma de `locale`, y desde su título, que un lector de pantalla oye con `yearsLabel`, llega a otro año. `prevLabel` y `nextLabel` nombran sus flechas. El producto usa esas piezas, no esta.

### TimeColumns

```js
import TimeColumns from "telar/components/TimeColumns.svelte";
```

Base de `TimePicker` y de las piezas que piden una hora: dibuja las dos columnas, hora y minuto, entre `min` y `max`, cada `step` minutos y en 12 o en 24 horas (`hourCycle`). `hourLabel` y `minuteLabel` son sus nombres. El producto usa esas piezas, no esta.

### CommandPalette

```js
import CommandPalette from "telar/components/CommandPalette.svelte";
```

Textos del producto: `label` (el nombre del panel y de su campo), `placeholder` (lo que dice el campo vacío), `closeLabel` (el nombre del botón de cerrar), `bestLabel` (el nombre del grupo del mejor resultado), `noResultsLabel` (una función que recibe lo escrito y devuelve el aviso de que no hay resultados), `noResultsHint` (la línea de abajo, opcional), `recentLabel` (el nombre del grupo de recientes), `storageKey` (la clave con la que se guardan en el dispositivo), `actionsLabel` y `shortcutsLabel` (los nombres de los grupos de acciones y de accesos) y el `title` (y el `detail`, si lo hay) de cada elemento de `items`, `actions` y `shortcuts`. `open` se liga con `bind:open`.

Es un panel que flota arriba sobre la página atenuada, con el foco en el campo. El campo y los resultados son dos piezas separadas, con los resultados debajo. Se cierra con su botón, con un toque fuera o con `Escape`, y el foco regresa a donde estaba.

Sin texto ofrece los últimos tres resultados elegidos desde la paleta, las acciones (`actions`) y los accesos (`shortcuts`). Los recientes son resultados y accesos, nunca acciones; no se repiten (elegir uno otra vez lo sube al primer lugar), se guardan en `localStorage` bajo `storageKey`, así que se conservan al cambiar de página, y sin ninguno, o en un dispositivo que no permite guardarlos, ese grupo no se ve. Cada elemento es `{ id, title, detail?, icon?, href? }`: con `href` es un enlace, y sin él es un botón que el producto ejecuta en `onselect`, que recibe lo elegido. Al elegir, la paleta se cierra.

Al escribir busca en `items` (los resultados) y en las acciones, por el `title` y por los otros nombres de `names`, sin distinguir mayúsculas ni acentos. Primero van los nombres que empiezan con el texto; entre iguales, los tipos (`kind`, el nombre del grupo de cada resultado) en el orden en que el producto los da y las acciones al final. El mejor resultado va primero y destacado, los demás se agrupan por tipo y se marca la parte que coincide. Sin coincidencias lo dice con `noResultsLabel`. Cuando el teclado de un teléfono recorta la pantalla, los resultados terminan encima de él y se desplazan dentro de su tarjeta.

Con teclado, las flechas mueven el resultado activo (de un extremo pasan al otro), `Enter` lo elige sin salir del campo y `Escape` cierra. `⌘K` y `Ctrl+K` abren la paleta, que por eso se deja puesta aunque esté cerrada; con `shortcut={false}` no responde a ellos, para cuando hay otra en la pantalla. Tampoco responde si el control con el foco ya usó la tecla (`preventDefault`) ni mientras hay otra capa abierta, y mientras un método de entrada compone, `Enter` y las flechas son de él. Si lo elegido abre otra capa, al cerrarla el foco regresa a donde estaba antes de abrir la paleta. `hints` es la ayuda de las teclas, que solo se ve donde hay ratón.

Reglas de uso: una sola paleta por pantalla responde a `⌘K` y `Ctrl+K`, y las demás llevan `shortcut={false}`. Se deja puesta aunque esté cerrada, para que el atajo la abra; en un teléfono, además, el producto pone un botón que la abre. Sin texto ofrece pocas cosas: los recientes, las acciones y unos cuantos accesos. Una acción dice con un verbo lo que hace y, si el resultado no se ve en la pantalla, el producto avisa que se hizo. `kind` es el nombre del grupo de un resultado, en plural, y los grupos salen en el orden en que los tipos aparecen en `items`. Cada paleta tiene su propio `storageKey`.

### Disclosure

```js
import Disclosure from "telar/components/Disclosure.svelte";
```

Texto del producto: `title`. El contenido va en el snippet `children`.

Con `id` recuerda abierto o cerrado mientras la persona siga en la pantalla. `count` es el conteo que siempre se ve. `summary` dice en palabras lo elegido ("· Todos") en lugar del conteo.

Abre y cierra sin animar alto, margen ni rejilla: el cuerpo se descubre con un recorte (`clip-path`) y lo que sigue a la sección dentro de su mismo contenedor (sus hermanos siguientes) se desliza con `transform`, cada uno lo que de verdad se mueve (no se desliza lo que queda a su lado ni lo que es `fixed` o `absolute`), se abre en 200 ms con `--ease-out` y lo que guarda llega entero cuando el borde ya pasó, bajando 8 mientras aparece después de `--motion-stagger`; se cierra más rápido, en 150 ms con `--ease-in`, y lo que guarda se desvanece primero. Al terminar no queda ningún `transform` ni animación. Lo que está fuera de ese contenedor no se desliza: cambia de lugar de golpe. Con `prefers-reduced-motion` el cuerpo solo se desvanece en `--motion-fast` (120 ms ahí) y nada se desplaza. Si se toca otra vez a media animación, invierte desde donde va.

### Notice

```js
import Notice from "telar/components/Notice.svelte";
```

Textos del producto: `title` (lo que pasó) y `text` (qué hacer), o sus hijos.

Es el mismo aviso `t-notice`, no una pieza nueva. `tone` es `info`, `success`, `warning` o `danger`; success, warning y danger llevan el símbolo del badge de hecho, requiere atención y falló, e info, el suyo. `ok` y `error`, los nombres de antes de success y danger, funcionan igual y se quitan en v0.16.0. Sin acción es un `div` con `role="status"`, o `role="alert"` en danger. Con una acción, todo el aviso la lleva, con la flecha al final (`t-notice--action`): con `href` es un enlace que lleva a otra página, y con `onactivate`, un botón que hace algo ahí mismo, como pedir un permiso. Los dos se ven igual, de ancho completo y con el texto a la izquierda, y toman el mismo presionado y el mismo anillo de foco. Mientras el botón espera (`busy`) o no se puede usar (`disabled`), se ve a la mitad con el cursor de espera y un toque no hace nada; `busy` lleva `aria-busy` y `aria-disabled`, en lugar de `disabled`, para que el foco no se pierda mientras espera. Cuándo deja de mostrarse después de su acción lo decide el producto.

### NumberPair

```js
import NumberPair from "telar/components/NumberPair.svelte";
```

Textos del producto: `firstLabel`, `secondLabel`, `decreaseLabel`, `increaseLabel` y `help` (el dato en palabras, como "Paga 2 de cada 3.": cambia con cualquiera de los dos números y lo escribe el producto).

Son dos `Stepper` de campo lado a lado, del mismo ancho y con 8 entre ellos, para dos números que forman un solo dato. `first` limita a `second` (se ligan con `bind:first` y `bind:second`): el segundo queda `margin` por debajo del primero (1 por defecto; con 0 pueden ser iguales), ahí se apaga su + sin error, y al bajar el primero el segundo baja con él. El primero no baja de `min + margin`. `min` y `max` acotan los números. El par y la ayuda van dentro de un `.t-field`, con la ayuda a 8 bajo los steppers.

### OptionalList

```js
import OptionalList from "telar/components/OptionalList.svelte";
```

Textos del producto: `title` (nombra lo que contiene la lista, como "Ingredientes") y `summary` (lo elegido en palabras: "Todos" si nada cambió, "Sin uno" o "Sin dos" si se quitaron; nunca una cuenta en dígitos). La lista va en el snippet `children`.

Es la cabecera de `Disclosure` para una lista opcional al final de una hoja: lo que se puede quitar (todo incluido) o los extras (todo en 0). Empieza abierta; `folded` la deja plegada, y el producto decide cuándo (por ejemplo, con un interruptor del dueño, que no es de Telar). Lo obligatorio nunca se pliega. Con `id` recuerda abierto o plegado mientras la persona siga en la pantalla.

### EditableList

```js
import EditableList from "telar/components/EditableList.svelte";
```

Textos del producto: `nameLabel`, `amountLabel` (opcional), `moveLabel`, `removeLabel`, `addLabel`, `addName` (opcional; lo que oye un lector de pantalla del botón de agregar cuando `addLabel` dice solo la acción), `prefix` (opcional; lo que va antes del monto, como "+$"), `help` (la ayuda bajo la lista, donde el producto dice el máximo), `announce` (una función que recibe la fila, su posición y el total y arma la frase que se lee tras moverla) y el `text` del error de cada fila.

Es una lista de filas de campos en un solo nivel: asa, nombre que crece, monto de 96 con su prefijo y quitar. Sin `amountLabel` la lista es solo de nombres: no hay campo de monto y el nombre crece hasta el botón de quitar; todo lo demás funciona igual. `rows` se liga con `bind:rows`; cada fila es `{ id, name, amount?, error? }` (`amount` solo si hay monto), y `error` es `{ field: "name" | "amount", text }` para que el campo tome el borde de peligro y el texto salga bajo su fila. El producto valida cuando recibe `onvalidate(row)` (al salir de un campo) y al guardar. El botón de agregar es el de Telar (`AddButton`), centrado bajo la lista. Con `headers`, la lista lleva encabezados de columna con `nameLabel` y `amountLabel`, alineados con sus campos. Sin filas nunca quedan solos los encabezados ni el botón de agregar: hay una fila en blanco lista para escribir, que se puede quitar. `errorLine` (una función que recibe la posición y el texto del error) arma la línea bajo una fila con error para que diga cuál fila y por qué. Con `names` (`{ name, amount? }`) cada campo de cada fila viaja con su formulario, también sin JavaScript.

Agregar mete una fila al final con el foco en su nombre (`onadd`). Quitar es al instante, sin diálogo: `onremove(row, index)` para que el producto ponga `RemovedPlace` en su lugar y, si se pide, la vuelva a poner en `index`. `max` deshabilita Agregar al llegar. Con una sola fila no hay asa. Se ordena con el puntero o el teclado (ver `Grip`) y `onreorder` recibe la lista nueva.

La fila que se arrastra se levanta como un marco redondeado de 8 alrededor de sus campos (`.is-lifted`): fondo de la página, contorno de 1 px en `--line` y radio de 24, con la sombra de `--elevation` en claro y solo el contorno en oscuro. Los campos conservan su propio relleno, así que se distinguen en los dos modos; el marco no mueve a las demás filas y, si la fila tiene un error, lo envuelve también.

### SecondLanguageList

```js
import SecondLanguageList from "telar/components/SecondLanguageList.svelte";
```

Deprecado: usa `Field`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `label` (el nombre de cada campo, como "Nombre en inglés"), `help` (opcional; la ayuda bajo la lista) y el texto del error de cada fila.

Son los nombres de una `EditableList` en un segundo idioma: `source` recibe las filas de la lista principal y hay un campo de nombre por cada una, en su orden, con el nombre principal como texto de ejemplo mientras está vacío. `values` se liga con `bind:values` y guarda lo escrito por el `id` de cada fila: cuando la principal agrega, quita o mueve una fila, la lista la sigue y cada texto se queda con su fila. `errors` (el texto del error por el `id` de su fila) pone el campo en rojo y el texto en una línea debajo, que empieza en el borde del campo; `errorLine`, como en `EditableList`, la arma para que diga cuál fila y por qué. Con `name` cada campo viaja con su formulario, también sin JavaScript, una vez por fila y en el orden de la lista principal. No tiene agregar, quitar ni mover: el orden, cuántas filas hay y lo demás de cada fila los manda la lista principal. El selector de idioma lo pone el producto.

### Grip

```js
import Grip from "telar/components/Grip.svelte";
```

Texto del producto: `label` (lo que lee un lector de pantalla, como "Mover").

Es el asa de 44 × 44 que comparten todas las listas que se ordenan (`.t-grip`). Con Espacio levanta la fila (`onlift`), con las flechas pide moverla un lugar (`onmove` recibe -1 o 1), con Espacio o Enter la suelta (`ondrop`) y con Escape pide devolverla a su lugar (`oncancel`). El producto mueve la fila y avisa su nueva posición en una región `aria-live`; con una sola fila no se pone asa. `Sortable` ya la usa.

### Field

```js
import Field from "telar/components/Field.svelte";
```

Textos del producto: `label` (el nombre, siempre) y, si los lleva, `help`, `optional` («opcional») y `count`, una función que recibe cuántos caracteres van y el `maxlength`: `count={(n, max) => `${n} de ${max}`}`. Es un texto corto, como «5 de 20»: uno largo le quita el lugar a la ayuda en un teléfono angosto.

El campo para todo lo que se escribe en una línea. Trae su nombre, su ayuda y su respuesta: el producto no escribe `t-field` ni `t-label` alrededor. Acepta los atributos de un `input`, y `value` se liga con `bind:value`; vacío es `null`. Lo que abre un panel o dibuja su propio control es otra pieza: `TextArea`, `CodeInput`, `Stepper`, `RangeField`.

`type` elige el teclado, el formato y lo que va dentro: `text`, `email`, `url`, `tel`, `number`, `money`, `percent`, `password` o `search`. Un monto lleva el signo de su moneda (`currency`, `MXN` por omisión) y, donde hay más de una, su clave al final (`showCurrency`). Al inicio va un ícono (`icon`) o un prefijo (`prefix`, como `+52`), y el espacio se ajusta a su ancho; al final, una unidad (`suffix`) o un solo botón de 44 (`action`, con su `icon`, su `label` y su `onclick`).

En `number`, `money` y `percent`, `value` es un número (15 es 15 %) y el campo no acepta letras ni cambia con la rueda del mouse. Se puede pegar «$1,250»: los espacios de las orillas, el `%` y el signo de la moneda se quitan. Un espacio entre los dígitos vale solo en los miles, como una coma: «1 250» es 1250, y «12 50» no se lee. Una coma escrita fuera de los miles, como «12,50», no se lee: `value` es `null`. Con `name`, el formulario recibe el número sin formato, en un campo oculto, o lo escrito si no se pudo leer. Para vaciar el campo después de guardar, pon `value` en `undefined` o reinicia su formulario: el campo queda como si nadie lo hubiera tocado. `null` también lo vacía, salvo cuando ya era `null` porque lo escrito no se pudo leer: ahí Svelte no avisa de ningún cambio. Los números van en español de México: comas en los miles y punto en los decimales. `maxlength` cuenta lo que la persona escribe, sin las comas ni los ceros finales del formato. El formato se pone al salir del campo, nunca mientras se escribe, y un monto completa sus centavos.

Un número con más decimales de los que admite (`decimals`), fuera de `min` o `max`, o que no se puede leer, nunca se redondea ni se cambia: al salir, el campo lo dice como error. Un valor que el producto calcula, como `0.1 + 0.2`, se muestra con todos sus decimales y da ese mismo error: redondéalo antes de darlo. El texto lo da el producto con `invalidText`, que recibe la razón (`format`, `decimals`, `min` o `max`), y gana sobre `error`. Mientras tanto `value` trae el número como se escribió, o `null` si no se pudo leer o tiene más cifras de las que un número guarda sin cambiarlas (unas 15). Su formulario no sale mientras el número tenga ese error: el campo lo muestra, sin la burbuja del navegador, y el foco va al primer campo mal lleno. El `error` del producto no lo detiene. Con `novalidate` el formulario sale y el producto revisa con `form.checkValidity()`. Si el producto lo llama mientras la persona escribe, como para habilitar su botón, el foco no se mueve y el campo donde escribe no muestra su error, pero los demás sí; para solo preguntar, usa `form.matches(':valid')`. Un error que el producto revisa al recibir el envío sale hasta el segundo intento, cuando el número ya está bien, salvo que el campo tenga `required`. Si el producto cambia `value` y envía en el mismo turno, espera antes a `tick()`: la validez del campo todavía es la del valor anterior. El signo menos solo se acepta con un `min` bajo cero, y ese campo abre el teclado completo, porque el de números del iPhone no trae el signo.

Lo que responde lo escribe el producto y ocupa el lugar de la ayuda, con el símbolo y el tono de su estado; un lector de pantalla lo oye. Si hay varias respuestas, gana `error`, luego `checking` («Revisando el código…», con el símbolo «En curso» girando) y luego `success`. El error sale al salir del campo (tocar su botón no es salir), con Enter, al enviar su formulario o con `submitted`, que el producto activa al enviar. El éxito es solo para lo que se comprobó y la persona no podía saber, como un código que sirve: un campo bien llenado no se pone verde. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`.

Una búsqueda con texto muestra un botón que la borra, y una contraseña trae un ojo que dibuja lo que hará al tocarlo; el cursor conserva su lugar. La contraseña vuelve a ocultarse al enviar el formulario o con `submitted`. Esos botones van en lugar de `action`, y sus nombres se cambian con `clearLabel`, `showLabel` y `hideLabel`.

### RangeBox

```js
import RangeBox from "telar/components/RangeBox.svelte";
```

Base de `RangeField`: una de sus dos cajas (`children`, la pieza del dato). Avisa qué está mal en ella (`ontell`) y cuándo se sale (`onleft`). El producto usa `RangeField`, no esta.

### FieldFrame

```js
import FieldFrame from "telar/components/FieldFrame.svelte";
```

Base de `Field` y de las piezas que dibujan su propio control: pone el nombre arriba y la ayuda, el contador y la respuesta abajo. El producto usa esas piezas, no esta.

### Figures

```js
import Figures from "telar/components/Figures.svelte";
```

Textos del producto: el `label`, el `value` y, si cambió, el `change` de cada una de las `items`; y, si el lugar no tiene un título que lo diga, `label`: de qué son las cifras, para un lector de pantalla.

Unas cuantas cifras con su nombre (`t-figs`). El valor es un texto corto que el producto ya escribió, como «$96,320.50» o «1,204»: Telar no le da formato. Se acomodan por el ancho de su lugar, sin una propiedad de columnas: hasta tres van en una línea y cuatro, de dos en dos hasta que caben en una. Una cifra que no cabe junto a las otras baja completa a la línea de abajo; nunca se corta ni se hace más chica. `change` dice cómo cambió, con palabras («12 más que ayer»), no solo con una flecha o un signo; va en gris bajo el valor. Los nombres, los valores y los cambios de un renglón empiezan a la misma altura, aunque uno ocupe dos líneas: eso lo acomoda `Figures`, así que las cifras con cambio van con el componente y no con las clases a mano. Con más de cuatro ninguna destaca: usa una lista.

### FlowScreen

```js
import FlowScreen from "telar/components/FlowScreen.svelte";
```

La pantalla de un flujo (acceso, pasos): tres zonas fijas para que el título y la acción principal no se muevan entre variantes. Todo es del producto: `title` y `subtitle` son sus textos, y lo demás entra como snippet: `children` (el contenido, anclado arriba y a la izquierda: los campos), `action` (la única acción principal, primaria y a todo el ancho; con dos respuestas, el par de decisiones `t-decide` con las dos, que va arriba de la zona sin aire extra y cuya primaria toma la elevación como la acción sola), y opcionales `notice` (el aviso bajo el título), `back` (arriba a la izquierda), `help` (arriba a la derecha), `textAction` (un botón de texto bajo la principal, como salir) y `foot` (el pie mínimo).

El enlace que va debajo del último campo (`t-link`, como «¿Olvidaste tu contraseña?») ocupa solo su texto y queda a 8 del campo. Los campos pueden ir dentro de un `<form>`, lo normal en una pantalla que envía datos: el formulario es la misma columna del contenido, con 20 entre bloques, y el enlace conserva su lugar.

`line` es la línea donde empieza el título, desde arriba de la pantalla: `high` 112 (por omisión), `mid` 176 o `short` 240. Es de la pantalla, no de la variante: cada pantalla toma la más baja en la que su variante más alta termina al menos 80 arriba de la acción principal. Sin `textAction` su lugar de 48 se reserva, para que la principal no suba. Con `title`, la cabecera (`t-flow-head`) va primero en el contenido: el título arranca en la línea, en la letra de títulos (28/36), y `subtitle`, la frase, va 8 debajo, en gris (16/24); los campos siguen 20 debajo, sin hueco cuando no hay frase. Telar solo da su lugar y su letra: el texto lo pone el producto. Sin `title` no dibuja cabecera. Con `notice`, el aviso del producto (normalmente un `t-notice`) va dentro de la cabecera, en `t-flow-notice`, 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; el aviso conserva su propia letra. Sin `title` no se dibuja el aviso. Un producto que usa solo las clases escribe la misma cabecera con un `div.t-flow-head` con su `h1`, su `p` y su `div.t-flow-notice` con el aviso, y obtiene el mismo aspecto. Un estado usa `t-statehead` como primer elemento del contenido: su título queda en la línea y el icono 64 arriba.

Una pantalla de estado lleva en `t-statehead` el círculo con el símbolo y el tono del badge de su estado: `t-statehead--muted` en espera (el anillo sobre el velo del texto), `t-statehead--info` en curso, `t-statehead--warning` si requiere atención, `t-statehead--success` hecho y `t-statehead--danger` si falló. Así la persona sabe de un vistazo cómo salió. Entre estados solo cambian el círculo y sus textos: es una `FlowScreen`, nunca centrada, así que el título arranca en la misma línea y la acción principal sigue al pie.

Con el teclado abierto, el contenido sube a la línea 112, y la zona de abajo se queda en su lugar, con el pie y el lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido. El teclado se detecta con `visualViewport`. La acción va al pie, 28 sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando: nunca lo tapa.

### Layer

```js
import Layer from "telar/components/Layer.svelte";
```

Contenido en el snippet `children`; no trae texto. Con `label` o `labelledby` el producto nombra el diálogo.

Base de las capas: apila, atrapa el foco, cierra con Escape y regresa el foco a quien la abrió. Al abrirse enfoca su primer control (el que lleva `data-initial`, o el primero que se pueda enfocar); si se abrió con el dedo o el mouse, o ya estaba abierta al cargar la página, lo enfoca sin el anillo de foco, y el anillo aparece con la primera tecla que se use. Abierta con teclado, lo muestra desde que abre. Un campo de texto lo enfoca con el panel en su lugar final y sin desplazar la pantalla, aunque la hoja todavía venga subiendo: Safari del iPhone, al enfocar un campo que está debajo de la pantalla, la desplaza y la hoja queda fuera de la vista con el teclado abierto. `beforeclose` puede devolver `false` para impedir el cierre.

Una capa que el producto escribe por su cuenta se queda donde se escribió: sus campos siguen dentro del `<form>` que la rodea y sus eventos suben por sus ancestros. Solo una capa que se abre dentro de otra (la sección de un `MultiChoice` en una hoja, una hoja o un `ActionSheet` abiertos desde un diálogo o desde otra hoja) se dibuja al final del `.telar` más externo de la página (o del body si no hay), porque la capa de abajo se mueve con `transform` y una capa fija dentro de ella quedaría colocada y recortada por esa capa, fuera de la pantalla. Esa capa anidada queda siempre una posición por encima de la capa de la que salió, toma el tema (`data-theme`), `dir`, `lang` y las propiedades personalizadas (`--accent`…) que heredaba, y se va junto con ella cuando el producto la cierra. Al dejar de ser descendiente en el DOM, sus campos con `name` ya no son parte del `<form>` que rodea a la capa de abajo y sus eventos ya no suben por esos ancestros; `MultiChoice` no lo sufre porque su valor se enlaza con `bind:value`.

### Identity

```js
import Identity from "telar/components/Identity.svelte";
```

Textos del producto: `name`, `line` (opcional) y `alt`, lo que muestra la foto.

La identidad de un negocio, centrada: foto redonda de 120 (`t-ident-img`), el nombre 16 debajo en serif 28/36 y la línea 8 debajo en 16/24 muted. En la página pública la foto solo se ve: se pasa `image` con su `alt`, que nunca va vacío porque la foto tiene significado. Donde el dueño la cambia, se pasa la carga redonda (`Upload` con `round`) en el snippet `upload`, que va en lugar de la foto y mide lo mismo, para que el dueño vea lo que ve su cliente. Sin `line` no se dibuja nada. Un nombre o una línea largos sin espacios se parten donde haga falta y se quedan dentro del ancho.

Sin `image` ni `upload` no dibuja círculo ni imagen: el nombre queda arriba y la línea debajo. Nunca un círculo con el degradado, ni la inicial del nombre, en lugar de la foto.

Con `logo`, la imagen es un logotipo: llena el círculo de borde a borde, centrada, y donde es transparente se ve el fondo de las tarjetas (`t-ident--logo`). Una imagen que no es cuadrada se recorta por sus lados. En la carga redonda (`Upload` con `round`), dentro o fuera de `Identity`, se ve igual.

### LazyImage

```js
import LazyImage from "telar/components/LazyImage.svelte";
```

Texto del producto: `alt`.

`src` es la imagen y `ratio` la proporción (`1x1`, `4x3`, `16x9`, `3x4`). Muestra un esqueleto mientras carga y un estado vacío si falla o no hay `src`. `eager` apaga la carga diferida para lo que está arriba del pliegue. En una tarjeta con foto, `name` es el nombre de lo que muestra: el estado vacío lo lleva en vez del ícono de imagen, centrado, en la letra de texto y el color de texto secundario, hasta tres líneas (`t-img-name`), oculto al lector de pantalla porque la tarjeta ya lo dice.

### Menu

```js
import Menu from "telar/components/Menu.svelte";
```

Textos del producto: `label` y el `label` de cada elemento en `items`. El botón que lo abre llega por el snippet `trigger`.

Cada elemento lleva `value`, `danger`, `separated` e `icon` opcionales (`icon` es el trazo de un icono de 960 unidades, igual que en la hoja de acciones); `onselect` recibe el `value`. `off` muestra una opción que ahora no aplica: ícono y texto en muted, sin rojo aunque sea `danger`, sin hover ni presionado, y tocarla no hace nada. Sigue enfocable y se anuncia como deshabilitada (`aria-disabled`, no `disabled`). `href` y `target` hacen del elemento un enlace (`<a role="menuitem">`): tocarlo o Enter lo sigue y cierra el menú; con `target="_blank"` lleva `rel="noopener noreferrer"`, y un enlace `off` se queda como opción deshabilitada. El botón que lo abre sigue siendo el del snippet `trigger`; un enlace con apariencia de botón se logra con `triggerClass`. `reason` es por qué no aplica: va en una segunda línea de 13/18 muted, puede ocupar dos renglones y el menú crece hasta 296 como máximo, enlazada con `aria-describedby`; una opción que nunca aplica a ese elemento no se muestra. `triggerHref` hace del botón un enlace (`<a>`) que lleva a esa dirección (como `?whatsapp`) y funciona sin script; con script, tocarlo abre el menú y no navega. `center` lo abre centrado bajo su botón. El menú no aparece de golpe: está siempre en la página (`t-menu-wrap` con su sombra `t-menu-shadow` y el menú `t-menu` con su relleno `t-menu-fill`, y `is-closed` mientras está cerrado) y aparece como un diálogo: llega entero, nunca cortado por un borde, bajando 8 px desde su botón en 200 ms con `--ease-out`, con su sombra desde el principio, y el texto nunca se escala. Al cerrar se va por el mismo camino, más rápido: sube 8 px y se desvanece en 150 ms con `--ease-in`. Si abrió hacia arriba, llega subiendo y se va bajando. Con menos movimiento solo aparece y desaparece en 120 ms. En la cabeza de una tarjeta (`t-card-head`), después del título, el botón con `triggerClass="t-iconbtn"` mide 40 y se desplaza como un `t-iconbtn` de la cabeza (`margin:-6px -10px 0 0`), y el título es solo el primer `div`. Escape con el menú abierto, con el foco en su botón o dentro de él, cierra solo el menú; dentro de una hoja, el siguiente Escape es el que la cierra. Se pega al borde derecho de su botón (`t-menu-wrap--start` lo pega al margen izquierdo de la pantalla, 16, cuando desde ese borde cruzaría el margen; `t-menu-wrap--center` lo centra), y se abre hacia arriba (`t-menu-wrap--up`) si su alto más 8 no cabe debajo de su botón antes del borde de la pantalla o de una barra fija (`t-tabbar`, `t-sumbar-wrap`); conserva esa dirección mientras está abierto. Mientras está abierto, su botón lleva `aria-expanded="true"` y se ve presionado como en 05 Interaction states (`.t-btn--primary`, `--secondary`, `--destructive`, `--text`, `.t-iconbtn` y sus variantes); al cerrarse vuelve a su estado normal.

### HoldMenu

```js
import HoldMenu from "telar/components/HoldMenu.svelte";
```

Textos del producto: `label`, `openLabel`, `copyLabel`, `shareLabel`, `copiedLabel` y `copyFailedLabel`.

Va una sola vez en la raíz de la app, no en cada enlace: atiende cualquier enlace de la página que sale de la app (otro sitio, `tel:` o `mailto:`) cuando se mantiene con el dedo medio segundo sin moverlo. Marca la pieza con su presionado (`is-active`) y abre junto a ella el mismo menú de `Menu`, que se mueve y se coloca igual: abajo o arriba según quepa sobre las barras fijas, pegado al borde derecho de la pieza o al margen izquierdo de la pantalla si así no cabe, llega entero desplazándose 8 px y se va por el mismo camino, más rápido; con un teclado se recorre con las flechas, Inicio, Fin y la primera letra; con Abrir, Copiar enlace y Compartir, cada una con su ícono; Abrir sigue el propio enlace, con su `target` y lo que el producto escuche en él. Copiar enlace copia su dirección (de un `tel:` o un `mailto:`, el número o el correo, sin el esquema) y lo dice con un `Toast`: `copiedLabel`, o `copyFailedLabel` si el teléfono no dejó copiar. Compartir abre la hoja de compartir del teléfono con la dirección y solo aparece si el teléfono la tiene. Un toque fuera del menú solo lo cierra, sin llegar a lo que hay debajo; Escape y el desplazamiento de la página también lo cierran; un dedo que arrastra sobre el menú no mueve la página de atrás. Un toque corto lleva al enlace, un dedo que se mueve desplaza la página, y un enlace de la app, uno con `data-hold="menu"` y el clic derecho de una computadora no lo abren. Sin `HoldMenu`, ningún enlace abre menú al mantenerlo.

### Meter

```js
import Meter from "telar/components/Meter.svelte";
```

Textos del producto: `label`, qué se mide, y `valueLabel`, cuánto hay como se lee: «32 de 50». Telar no le da formato.

Cuánto hay (`value`) de un total (`max`), con el mismo dibujo de `t-meter`. No termina: cuando se llena llegó a un límite, así que su barra conserva el acento y nunca va en verde; su número sale más fuerte. Lo que avanza hacia un final es un `Progress`. Varios juntos van dentro de un `t-meters`. Un lector de pantalla lo oye como un medidor, con su nombre y su `valueLabel`.

### MultiChoice

```js
import MultiChoice from "telar/components/MultiChoice.svelte";
```

Deprecado: usa `Choice` con `multiple`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `label`, el `label` (y el `detail`, si lo hay) de cada opción en `options`, `doneLabel`, `closeLabel`, `summary` (una función que recibe las opciones elegidas y devuelve el texto de la primera línea, como "Dos, Cinco") y `count` (recibe cuántas hay elegidas y cuántas opciones son, y devuelve la segunda línea, como "2 de 9"). `value` es la lista de `value` elegidos y se liga con `bind:value`.

Con seis opciones o menos son filas de elección con su check en línea. Con más de seis es una fila de dos líneas con la forma de una fila de enlace, que es un botón, con lo elegido y la cuenta; al tocarla abre una sección de hoja (`section`, por defecto) con las filas de elección y el check Listo (`doneLabel`) en su cabecera; cada cambio se aplica al marcarlo y Listo regresa a la fila con la selección nueva. `onchange` recibe la lista nueva.

### OneChoice

```js
import OneChoice from "telar/components/OneChoice.svelte";
```

Deprecado: usa `Choice`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `label`, el `label` (y el `detail`, si lo hay) de cada opción en `options`, `placeholder` (lo que dice la fila mientras no hay nada elegido, como "Elige una"), `doneLabel` y `closeLabel`. `value` es el `value` elegido y se liga con `bind:value`.

Es la pareja de `MultiChoice` para elegir una sola opción, y se ve y responde igual. Con seis opciones o menos son filas de un mismo grupo (`role="radiogroup"`), separadas por una línea, con el nombre a la izquierda y el círculo (`t-radio`) a la derecha; toda la fila se toca, toma la misma forma que una fila de varias opciones y el foco del teclado rodea la fila. Elegir una deja de elegir la que estaba. `detail` va en una segunda línea; una opción con `disabled` se ve apagada, no cambia al tocarla y su `detail` dice por qué. Con más de seis es una fila con la forma de una fila de enlace, que es un botón, con la elegida (o `placeholder`); al tocarla abre una sección de hoja (`section`, por defecto) con las mismas filas y el check `doneLabel` en su cabecera; cada cambio se aplica al tocarlo y el check regresa a la fila con la nueva. `onchange` recibe el `value` nuevo.

### OptionGroup

```js
import OptionGroup from "telar/components/OptionGroup.svelte";
```

Textos del producto: `label` y el `label` de cada opción en `options`. `value` es la opción elegida.

`kind` es `segmented`, `swatches`, `tiles` o `rows`. `rows` está deprecado: usa `Choice`; se quita en v0.16.0. Mientras tanto funciona igual. Con `rows` cada opción es un renglón `t-choice` con un radio real (`t-radio`) y, a la derecha, su `trailing` (un precio, "14 días"); una opción con `disabled` lleva `is-off`, a la mitad, no responde y, si trae `reason`, dice por qué en lugar de su `trailing`. Al pasar a `Choice`, los dos van en `detail`, la segunda línea de la opción. Con `tiles` cada opción es un mosaico `t-tile` con su `sample` arriba y su nombre abajo; si la opción trae `font` (una familia CSS, como `Georgia, serif`), su muestra se escribe en esa letra y el nombre sigue en la de Telar, para elegir una tipografía viéndola. Sin `font` la muestra va como siempre. Con `name`, un formulario lleva el valor también sin script: los propios radios en los cuatro `kind`. En `swatches` y `tiles` cada opción es un `label` (`t-swatch`, `t-tile`) con su radio, así que también se elige otra sin JavaScript; sin `name` son botones. En el segmentado cada segmento es un `label` con su radio; sin JavaScript la marca cambia sin deslizarse, y con él se desliza. Es un grupo de radios: flechas, Inicio y Fin mueven la elección. `onchange` recibe el `value`. El segmentado es un control: deja fuera la opción con `disabled` y, con menos de dos disponibles, no se dibuja; una opción que necesita decir por qué no se puede va en `Choice`.

### OnThisPage

```js
import OnThisPage from "telar/components/OnThisPage.svelte";
```

Textos del producto: `label` ("En esta página": el encabezado de la lista, el nombre del `nav`, la línea de la fila y el título de la hoja), `closeLabel` (el nombre del botón de cerrar de la hoja) y `sections`, la lista de `{ id, title, sub? }`: el `id` del encabezado de la sección en la página, su título y `sub` para una sección dentro de otra, que va con sangría. La lista sale de los encabezados de la página (h2, y h3 como `sub`), nunca de una lista escrita a mano; los `id` los pone quien arma la página.

Marca con `aria-current="true"` (y con el acento, `t-toc`) la sección que está en pantalla: la última cuyo encabezado ya llegó al lugar donde lo deja un salto (su arriba menos su `scroll-margin-top`, con 2 px de tolerancia), la primera mientras ninguna llega y la última al final de la página, aunque sea tan corta que nunca llegue arriba. Lee el desplazamiento de la ventana (`scroll` y `resize`), sin temporizadores ni cuadros de animación; `current` se puede ligar con `bind:current` para saber cuál es.

Elegir una sección lleva la página a su encabezado (`scrollIntoView` con `block: "start"`, así que el `scroll-margin-top` del encabezado deja su lugar bajo una barra fija), la marca al instante y deja `#id` en la dirección con `history.replaceState`, sin sumar una entrada al historial; una dirección que ya trae `#id` abre la página en esa sección, también si el encabezado llega después de la lista. El salto es suave y, con `prefers-reduced-motion`, instantáneo: el componente no anima nada por su cuenta.

Por omisión es el riel de las pantallas anchas: `nav.t-toc` con su encabezado `t-toc-h` y un enlace por sección (`t-toc-sub` en las de segundo nivel); el producto lo coloca, fijo a la derecha en 224 de ancho si quiere. Con `compact` (un teléfono; el ancho en que se compacta lo decide quien lo usa) es una fila `t-tocrow` de 56 con el icono de lista, "En esta página" y debajo, en el texto fuerte, la sección actual: al tocarla abre una `Sheet` con la lista (`t-toc t-toc--sheet`, la actual marcada), y tocar una sección cierra la hoja y, cuando el foco ya volvió a la fila, lleva a ella. La fila no se queda fija por sí sola: para que diga la sección mientras la persona baja, el producto la pega bajo su barra (`position: sticky`).

Con `pills` (un teléfono con secciones que se recorren de lado) es la fila de pastillas que sigue al contenido, `nav.t-pills--scroll.t-pills--follow`: se queda pegada arriba de la página, con un enlace `a.t-pill` por sección y ninguno para una sección dentro de otra, que marca la pastilla de la sección en la que está. La pastilla de la sección en pantalla lleva `is-on` y `aria-current="true"`, y la fila se desliza de lado hasta que se ve entera, moviendo solo la fila y nunca bajo un dedo que la está deslizando. La pastilla tocada sigue marcada mientras la página va a su sección, sin pasar por las del camino. Sin JavaScript ninguna pastilla está marcada y cada una lleva a su sección por su `href`. Va en el flujo de la página, no dentro de otra caja, o se pegaría solo dentro de esa caja.

Con `progress` es la barra con avance (un `nav` con la clase `t-tocbar`, en lugar del riel y de la fila). Pide `position`, una función `(n, total) => string` ("5 de 10"). Muestra la sección en pantalla, su posición entre el total (las subsecciones también cuentan) y un segmento de avance por sección. La barra solo dice dónde va la página: no es un botón, no abre lista ni hoja y no lleva flechas; las secciones se eligen en el riel o en la fila. Con `breadcrumbs`, todos los niveles hasta esta página (`label` y `href`, como en `Breadcrumbs`), `breadcrumbsLabel`, el nombre de esa ruta para un lector de pantalla, y `title`, el `id` del título de la página, la segunda línea dice la ruta antes de la posición cuando el título pasa bajo lo que tapa la parte de arriba, donde la barra se pega («Foundations / Radius · 1 de 3»). Desde 1024 es `Breadcrumbs`, con un enlace a cada nivel de arriba; en un teléfono son los mismos nombres como texto. Llega con un fundido en `--motion-base`, sin él con movimiento reducido, y se va cuando el título regresa. `where`, la ruta en un solo texto, está deprecado: usa `breadcrumbs`. Con una sola sección muestra solo su nombre y sin secciones no se dibuja.

Reglas de uso: para decir la sección en pantalla bajo la barra de arriba, en cualquier tamaño; junto al riel, que es donde se eligen las secciones; fuera de eso, una variante por pantalla, nunca dos a la vez. Un nombre largo pasa a dos líneas y no se corta. La barra no se queda fija por sí sola: el producto la pega bajo su barra superior (`position: sticky`) y da a cada encabezado un `scroll-margin-top` que sume las dos alturas. Sin `progress`, el riel y la fila se ven y funcionan igual.

En las tres formas, las secciones pueden estar en un contenedor con desplazamiento propio (un panel, un recuadro): el componente lo reconoce solo, marca por el desplazamiento de ese contenedor y al saltar mueve solo ese contenedor, no la página. Con `address={false}` elegir una sección no deja `#id` en la dirección, para donde la dirección no es de esas secciones.

### Contents

```js
import Contents from "telar/components/Contents.svelte";
```

Textos del producto: `label` ("Documentación"), el nombre de la navegación.

La lista de contenido de un sitio de documentación (`t-contents`, ver la pieza): `items` lleva, en su orden, páginas sueltas (`title` y `href`, como el inicio) y secciones (`title` y `groups`, cada grupo con su `label`, la familia, y sus `pages`). `current` es el `href` de la página abierta: va marcada con `aria-current="page"` y su sección está abierta; si no está en ninguna, se abre la primera. Si el producto abre otra página sin dibujar la lista de nuevo, se abre la sección de esa página, y la sección abierta se guarda por su nombre, así que una sección que el producto agrega o mueve no toma su lugar. La página abierta se trae a la vista en la caja en que se desplaza la lista, al dibujarse y cuando el producto abre otra: libre de los encabezados y de lo que la caja deja fuera en sus orillas (su `scroll-padding`, como la parte de una hoja que la pantalla oculta); solo se mueve esa caja, así que una lista que pasa con la página nunca mueve la página. Hay a lo más una sección abierta: abrir una cierra la otra y tocar la abierta la cierra, al instante y girando solo su flecha. Una sección con `href` tiene su propia página: su nombre es un enlace que lleva a ella y, a su lado, la flecha (`t-contents-fold`) es un botón que solo pliega, con el nombre que le da `openLabel` ("Páginas de Instalar"). Cada página es un enlace de verdad, también sin JavaScript. Los encabezados siguen a la vista mientras la lista se desplaza: cada uno se pega arriba bajo los anteriores y, mientras no se llega a su lugar, abajo sobre los siguientes. Un enlace que toma el foco no queda detrás de ellos, y al abrir una sección con la otra leída hasta abajo, la lista vuelve a su primera familia: desplaza la columna en la que va o, si la lista pasa con la página, la página. No pone caja ni desplazamiento: el producto la coloca junto a la página, en una columna que se desplaza, o en una hoja (`Sheet`) en el teléfono.

### PasswordField

```js
import PasswordField from "telar/components/PasswordField.svelte";
```

Deprecado: usa `Field` con `type="password"`; se quita en v0.16.0. Mientras tanto funciona igual.

Textos del producto: `showLabel` y `hideLabel` (el botón de mostrar u ocultar).

Acepta los atributos de un `input`, y `value` se liga con `bind:value`. `error` es lo que está mal, dicho por el producto; se muestra al salir del campo o cuando `submitted` es verdadero.

Los caracteres ocultos se escriben en la fuente del sistema, que trae su punto: Safari del iPhone lo toma solo de la fuente del campo, y la del texto puede no traerlo. El placeholder y la contraseña visible van en la del texto.

### HeadPill

```js
import HeadPill from "telar/components/HeadPill.svelte";
```

Textos del producto: `label` ("Acciones de la página"), el nombre del grupo, y el `label` de cada acción ("Más opciones").

Las acciones de ícono de la cabecera de una página, dos o más, juntas en la pastilla (`t-headpill`): va dentro de la cabecera (`t-pagehead`), a la derecha de su título, o en `actions` de `TabScreen`. `label` es el nombre accesible del grupo y `actions`, sus acciones de izquierda a derecha: cada una con `label`, su nombre accesible, e `icon`, el `d` del trazo de su ícono (960 unidades). Con `menu` (`{ title, closeLabel, actions, onselect }`, las opciones como las de `ActionSheet`) es un botón que abre sus opciones, una hoja en teléfono y un menú desde 1024, como el ⋮ de la página o un botón que crea una de varias cosas, y `onselect` dice cuál se eligió. Con `onclick` es un botón que actúa ahí mismo; con `href` es un enlace que lleva a su página, también sin JavaScript. Con `disabled` es un botón deshabilitado, también con `href`. Con una sola acción no se usa: el botón de ícono va solo, sin pastilla.

### Progress

```js
import Progress from "telar/components/Progress.svelte";
```

Textos del producto: `label`, qué avanza; `valueLabel`, cuánto lleva como se lee («64 %», y «Listo» al final), y `error`, qué falló en pocas palabras. Telar no trae ninguno ni les da formato.

Algo que avanza hacia un final: una subida, una copia, una importación. `value` es cuánto lleva y `max` dónde termina (100 si no se dice). Telar elige el tono y el símbolo: azul mientras avanza, verde al llegar a `max` y rojo con `error`, que toma el lugar de `valueLabel` y deja la barra donde iba.

Sin `value` no se sabe cuánto falta: un tramo de la barra pasa de izquierda a derecha y vuelve a empezar, en `--motion-pulse`. Con menos movimiento la barra queda quieta a la mitad, así que `label` tiene que decir qué pasa por sí solo: «Preparando tu archivo».

Siempre es una barra. El círculo que gira queda solo dentro de un botón que está trabajando, porque se confunde con el paso en curso de `Steps`. Lo que se llena y no termina, como el espacio usado, es un `Meter`. Un lector de pantalla lo oye como un avance, con su nombre y lo que dice su valor; que terminó o falló lo avisa el producto, por ejemplo con un `Toast`.

### PubHead

```js
import PubHead from "telar/components/PubHead.svelte";
```

Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

Textos del producto: `langLabel` y `historyLabel`, los nombres de sus dos botones.

El encabezado de la página pública (`t-pubhead`): el idioma a la izquierda y el historial a la derecha, como botones de icono sueltos (`t-iconbtn`), sin barra ni fondo. El historial solo aparece cuando lo hay: se pasa `historyHref` (enlace) u `onhistory` (botón). `langHref` hace del idioma un enlace que funciona sin script; `onlang` y `onhistory` los resuelve el producto. `langIcon` y `historyIcon` cambian el trazo de los iconos (960 unidades).

### QrCode

```js
import QrCode from "telar/components/QrCode.svelte";
```

Textos del producto: `value`, el texto o el enlace que lee la cámara, y `label`, lo que oye un lector de pantalla: a dónde lleva o para qué es, como «Código QR que abre la página del evento».

Solo dibuja el QR, en el navegador y sin red, oscuro sobre una placa blanca (`t-qrtile`) en los dos modos y en alto contraste, para que cualquier cámara lo lea. Lee bien los acentos, la ñ y los emojis. `correction` (`'L'`, `'M'`, `'Q'` o `'H'`, por omisión `'M'`) dice cuánto puede estar rayado o tapado sin dejar de leerse, y `size="small"` lo dibuja en 160 en lugar de 200. Con un `value` vacío, o más largo de lo que cabe en un QR, no dibuja nada; el que no cabe avisa una vez en la consola, solo en desarrollo, y qué decirle a la persona es del producto. El código escrito, el botón de copiar y la leyenda van aparte: los pone el producto.

### RangeField

```js
import RangeField from "telar/components/RangeField.svelte";
```

Textos del producto: `label` (el nombre del periodo), `startLabel` y `endLabel` (el nombre de cada caja, que oye un lector de pantalla), `separator` (la palabra entre las dos cajas, como "a") y `error` (que el final va antes del inicio).

El campo para pedir un inicio y un final. `type` dice qué dato piden las dos cajas: `quantity`, `number`, `money`, `percent`, `date` o `time`. Cada caja es la pieza de ese dato, con su ícono o su signo, su formato y lo que abre: un `Field` en los números, un `DatePicker` en la fecha y un `TimePicker` en la hora. En un teléfono abren el calendario y el reloj del dispositivo; en una tableta o una computadora, los de Telar, encima del contenido y bajo su caja. En `quantity` es un `Stepper` con forma de campo, que pide los nombres de sus botones (`decreaseLabel` y `increaseLabel`): se apaga el botón que pasaría el inicio del final, o un número de `min` o `max`. `start` y `end` se ligan con `bind:start` y `bind:end`: en los números son números, y vacíos son `null`, menos en `quantity`, que siempre los pide; en la fecha y la hora son texto, y vacíos son `''`. El nombre, la ayuda (`help`) y el error salen una sola vez para las dos. Si el nombre lo dibuja el producto, como en una línea con «Quitar», va su `id` en `labelledby` en lugar de `label`.

Un final antes del inicio es un error y las dos cajas quedan en rojo; un final igual al inicio es válido. El error sale al salir de la segunda caja, al salir de la primera si se cambió, o al enviar el formulario. Un periodo de horas no cruza la medianoche: de 18:00 a 02:00 es un error. Con `min` y `max`, un valor fuera del límite sale como error solo en su caja, con el texto de `invalidText`, y nunca se cambia solo.

Una regla que solo sabe el producto, como dos turnos que se enciman, la marca él con `invalid` y su mensaje: las dos cajas quedan en rojo con ese mensaje debajo, también sobre los demás, y vuelven a la normalidad al quitarlo. Con `startName` y `endName` el inicio y el final viajan con su formulario, también sin JavaScript.

### RemovedPlace

```js
import RemovedPlace from "telar/components/RemovedPlace.svelte";
```

Textos del producto: `undoLabel` ("Deshacer"), `undoName` (lo que oye un lector de pantalla del botón, con lo quitado: "Deshacer quitar Elemento dos") y `removedLabel` (lo que oye cuando aparece: "Quitado").

El lugar que deja lo quitado (`t-removed`): el producto lo pone donde estaba la fila (`shape="row"`, una `t-row`) o la tarjeta de una cuadrícula (`shape="card"`, una `t-card--sell`; deprecada: se quita en v0.16.0 con `t-removed-over` y nada la reemplaza, y avisa una vez en desarrollo), con lo que había dentro como `children`. Mide lo mismo que lo quitado y tiene su forma, así que nada de la lista se mueve. Conserva la estructura de lo quitado, también en la tarjeta con su foto: solo cambian el relleno, que se va, y la línea, que se vuelve punteada; lo quitado queda al 40 %, fuera del alcance del dedo, del teclado y del lector de pantalla. En la tarjeta, Deshacer va centrado sobre la foto. Deshacer es una terciaria chica (`t-btn--text t-btn--small`) con su caja en el borde del contenido; en la fila ocupa más que el menú, así que lo quitado queda en un renglón y se corta con puntos suspensivos, y el lugar conserva el alto de la fila. El estado (`removedLabel`) se dice un cuadro después de aparecer, cuando su región ya está en la página, para que el lector de pantalla lo oiga; si lo quitado se quitó con el teclado y el foco se fue con ello, el foco pasa a Deshacer. Se cierra solo a los 8 s con `onclose`; su tiempo se detiene mientras hay un dedo o el mouse sobre la lista, el foco está en ella o la página está oculta, y al seguir le quedan al menos 2 s. El producto también lo quita cuando la persona quita otra cosa de la lista o sale de la pantalla, y con `onundo` pone otra vez lo quitado en su lugar. Hay uno a la vez en cada lista: el de lo último que se quitó, que nace donde estaba y se mueve con lo demás. Al aparecer, la pieza pierde su relleno y toma la línea punteada en su lugar, sin hundirse, y Deshacer entra deslizándose 8 desde la derecha, también sobre la foto de una tarjeta, con `--ease-out` y sin rebote; al deshacer, lo quitado solo se vuelve a encender en su lugar mientras Deshacer se va por donde llegó, más rápido, con `--ease-in`. Sus tiempos son los tokens de movimiento. Al cerrarse se desvanece rápido (120, `--ease-out`), antes de que algo llegue a su lugar, mientras lo que sigue se desliza a su lugar nuevo solo con `transform` (`--motion-slide`, `--ease-slide`), también de una columna a otra, y lo que está después de la lista en la página sube con ella la misma distancia en vez de brincar, salvo lo fijo a la pantalla, que se queda; si la lista aún se movía, cada cosa sigue desde donde se ve; lo que regresa con Deshacer no mueve nada. Si lo cierra otra cosa que se quita de la lista, esa se vuelve lugar al momento y la lista se reacomoda de inmediato llevándola consigo, sin hundirse, y su Deshacer aparece sobre ella con un fundido, sin entrar de lado. Con menos movimiento solo hay fundidos. Lo que se quita deslizando ya confirma con su gesto y no deja lugar, y lo que cambia sin irse, como un interruptor, se regresa con el mismo control.

### Scanner

```js
import Scanner from "telar/components/Scanner.svelte";
```

Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

Textos del producto: `closeLabel`, `torchLabel`, `hint`, `typeLabel`, `deniedTitle` y `deniedText`; `label` nombra al diálogo ("Escanear código" si no se pasa).

Pantalla completa con la cámara trasera. Usa `BarcodeDetector` y, sin él, la librería `jsqr`. `onscan` recibe el texto del QR y no se repite el mismo código en 2 s. Mientras el producto muestra su hoja con el resultado, `paused` es verdadero: no se lee y la cámara se oscurece; la hoja y el Toast del producto van en `children`. Si el código no se encuentra, el producto muestra su Toast de error y la cámara sigue lista. El nivel de las dos ramas sale de `--z-sheet`. Sin permiso de cámara muestra un estado vacío con `typeLabel` como acción principal, y `children` se sigue dibujando para que la captura manual del producto no desaparezca. Con `closeHref`, el botón de cerrar es un enlace a esa dirección y funciona sin script; `onclose` se llama igual. `ontype` y `onclose` los resuelve el producto.

### SearchShortcut

```js
import SearchShortcut from "telar/components/SearchShortcut.svelte";
```

Va dentro del botón de búsqueda de la barra (`t-search`), en lugar de escribir el `<kbd>` a mano: dibuja `⌘K` en un sistema de Apple (Mac, iPhone o iPad) y `Ctrl K` en cualquier otro. No lleva props ni texto del producto. En una pantalla táctil, sin ratón ni trackpad (`hover: hover` y `pointer: fine`, como la ayuda de teclas de la paleta), no dibuja nada, y aparece si la persona conecta uno. Lo dibuja el script, así que lo que sale del servidor, y la primera pintura, no dicen las teclas de otro sistema. Solo cambia lo que dice el atajo: la paleta (`CommandPalette`) responde a `⌘K` y a `Ctrl+K` en cualquier sistema. Un producto que dibuje su `t-search` sin Svelte escribe su `<kbd>`.

### ScrollBack

```js
import ScrollBack from "telar/components/ScrollBack.svelte";
```

Texto del producto: `backLabel`. Con `title` el flotante es un encabezado; sin él, solo el botón.

`target` es el elemento cuya salida de pantalla hace aparecer el flotante. `end` es un snippet con acciones al final del encabezado y `onback` regresa.

### Sheet

```js
import Sheet from "telar/components/Sheet.svelte";
```

Textos del producto: `title`, `closeLabel`, `doneLabel` y `subtitle`, que es opcional y va bajo el título. El contenido va en `children`. `doneLabel` es el verbo que termina la hoja ("Guardar", "Crear"): con él la hoja dibuja a la derecha de su cabecera, frente a la X, un botón de ícono primario con un check (`t-iconbtn t-iconbtn--primary`) cuyo nombre accesible es ese verbo. Con `busy` (la hoja está guardando) el check deja de responder al instante, al tocarlo o con Enter, y no se envía una segunda vez; si el guardado pasa de 300 ms, como en `Button`, el check pasa al indicador de ocupado (`aria-busy`). Con `doneDisabled` (falsa por defecto; para cuando no hay nada que guardar) el check es un círculo gris con el ícono atenuado y ni tocarlo ni Enter en un campo de una línea envían, con `onsubmit` o con `formaction`; lleva `aria-disabled` y no `disabled`, así que sigue enfocable, y vuelve a funcionar cuando el producto la quita. Solo apaga el check: los demás botones de envío del cuerpo, también los que tienen su propio `formaction`, envían como siempre, y cerrar, regresar, el velo, el arrastre y Escape no cambian. Sirve igual en una sección. Se aplica cuando corre el script: lo que dibuja el servidor, y una página sin JavaScript, tienen el check habilitado y envían. Es la única acción que termina la hoja, y no hay ninguna fija abajo: el cuerpo no reserva espacio para ella. El check necesita `onsubmit` o `formaction`: sin ninguno de los dos envía la página con un GET nativo (en desarrollo la hoja lo avisa en la consola). El cuerpo y el check son un solo formulario (sin caja propia): Enter en un campo de una línea lo envía igual que tocar el check. Con `onsubmit` la hoja cancela el envío nativo y lo llama; sin él, el envío es el nativo, con `formaction` y `formmethod` para el que no usa script. La cabecera lleva a lo más un botón a la derecha, nunca un menú: las demás acciones del elemento viven en el menú de su fila (ver "Una lista de elementos"). Una hoja sin check, como la de consulta de un detalle, puede poner ahí una sola acción sobre lo que muestra (por ejemplo Compartir) con `headAction`: `{ icon, label, onclick }`, donde `icon` es el trazo de un icono de 960 unidades y `label` su nombre accesible (texto del producto). Se pinta como la X (`t-iconbtn`, `type="button"`, así que nunca envía un formulario), en la hoja y en la sección, en teléfono y en escritorio. Con `doneLabel` a la derecha solo está el check. Con `busy` no responde y lleva `aria-disabled`, como la X. Recibe datos y no un snippet para que sea siempre un solo botón.

Las acciones sobre todo lo que la hoja muestra, como Eliminar, van en `actions`, su zona baja (`t-sheet-actions`): un snippet con uno o varios botones, en el orden del producto y a 8 entre sí. Es lo último del contenido, 24 debajo de lo de arriba, y se desplaza con él: nunca queda fija. Cada sección lleva la suya. Terminar la hoja sigue siendo solo del check.

Migración: `action` y `headerEnd` ya no existen. Lo que iba en `action` (un `t-btn--primary` a todo el ancho, abajo) ahora es `doneLabel` más `onsubmit`; lo que iba en `headerEnd` se va de la hoja: sus acciones pasan al menú de la fila del elemento o al cuerpo; solo en una hoja sin check, una acción sobre lo que muestra puede ir en la cabecera con `headAction`.

Se mueve como dicta la tabla Movement de 05b Sheets, con los valores de los tokens de movimiento: sube desde abajo en 400 ms, baja en 200 ms, una sección entra por la derecha en 400 ms mientras la hoja se hace a un lado, crecer usa los mismos 400 ms (una hoja de escritorio o una sección que cambia de alto tiene ya su caja nueva y un recorte, `clip-path`, descubre el tamaño: desde el borde de abajo si está pegada a él y desde el centro si está centrada; el alto nunca se anima), y una hoja soltada antes del punto de cierre regresa en 400 ms con `--spring` (un rebote de 3 %), mientras que jalarla hacia arriba se mueve solo una cuarta parte del dedo, y con menos movimiento todo es un fundido de 120 ms. En desktop el panel centrado aparece con un fundido y sube 8 px en 200 ms, y se va por el mismo camino, más rápido: baja 8 px mientras se desvanece en 150 ms con `--ease-in`, igual que su velo. La hoja y la hoja de acciones del teléfono salen en 260 ms (`--motion-exit`) con `--ease-exit`, que sigue acelerando y sale más rápido de lo que entra, y lo hacen desde donde quedaron si se soltaron lejos; una sección que sale lo hace en 200 ms con `--ease-in`: arranca despacio y acelera. El diálogo y la paleta de comandos se mueven así en cualquier pantalla, y la hoja de acciones en móvil se mueve como la hoja. Dentro de la hoja, al entrar a una sección o regresar, el contenido que se va sale con `--motion-fast` antes de que entre el nuevo con `--motion-base`, sin cambiar el tamaño del texto; el subtítulo entra `--motion-stagger` después del título; la X se vuelve flecha y la flecha X en tres barras del mismo grosor y al terminar es su icono de Material Symbols; y la acción de la cabecera aparece o se va con un fundido y una escala corta, o se queda donde está. Nada de esto se reproduce al abrir la hoja, un toque lo corta y deja la hoja en el último estado pedido, y con menos movimiento solo hay fundido, sin desplazamientos ni cambios de forma.

En un teléfono, una hoja a media altura en reposo va desde su borde de arriba hasta el borde de abajo de la pantalla, sin `transform`, y la barra inferior de Safari en el iPhone toma su color, como con una hoja extendida. Mientras algo la mueve (un dedo, crecer, una sección que la hace a un lado o cerrarse) es la caja de una hoja extendida bajada con `transform`, que en la pantalla se ve igual, y al terminar de moverse vuelve a su lugar en reposo; mientras es esa caja, su cuerpo deja abajo el espacio de lo que la pantalla oculta y lo lleva también como `scroll-padding`, así que lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla. Con el teclado abierto conserva esa caja.

Una hoja escrita dentro del contenido de otra es una sección sin pasar `section`: abierta como hoja aparte cerraría la hoja donde vive, y a sí misma con ella (`section={false}` la abre aparte). Se muestran hasta tres secciones, una después de otra, y al regresar se vuelve a la anterior tal como estaba. Una cuarta no se abre: las tres siguen como estaban, su `open` vuelve a `false`, se llama su `onclose` y en desarrollo la consola lo avisa. El marco de recorte de `Upload` y la lista de `MultiChoice` y `OneChoice` con más de seis opciones también son una sección: ponlos en la hoja o, a lo más, en su segunda sección. Una sección que se abre junto con la hoja de abajo, como cuando la página carga en su dirección, se dibuja encima de ella como una capa propia; lo que se abre desde esa sección, como el marco de recorte de `Upload`, va encima de ella también, a lo ancho de la pantalla, y al cerrarse vuelve a ella.

Una hoja con `section` regresa con una flecha (`arrow_back`) en lugar de la X, y su nombre accesible es `backLabel`, "Regresar" si no se pasa. Su check lo nombra el producto con `doneLabel` (por ejemplo "Listo"; Telar no trae ese texto): al tocarlo la sección regresa a la hoja con lo elegido o escrito, sin necesitar `onsubmit` (si lo hay, se llama antes de regresar), y el check de la hoja de abajo guarda todo. Si `onsubmit` de la sección pone `busy`, regresa cuando termina de guardar. Un botón de la sección con su propio `formaction`, como Eliminar, envía los campos de la sección a esa dirección, igual que en la hoja. El envío de una hoja nunca llega a un formulario que la contiene (la hoja de abajo o un formulario de la página): cada hoja envía solo lo suyo. Con una hoja debajo, en el teléfono ocupa la misma altura y el mismo lugar que la hoja de la que sale, media o extendida; entra desde la derecha sin que cambien la altura ni el velo, y al regresar la hoja sigue a la altura en que estaba. La flecha y Escape regresan un paso; tocar el velo cierra la hoja completa con sus secciones, como jalarla hacia abajo: pregunta antes si ella o una sección tienen cambios sin guardar y no cierra mientras alguna guarda. La hoja llama su `onclose` y después las secciones el suyo, de la más honda a la primera.

En un teléfono, al abrir, cambiar o cerrar el teclado, la hoja extendida o a media altura, y una sección sobre ella, no cambian de lugar ni de altura, y su cabecera se ve completa. Lo que tapa el teclado se mide con `visualViewport` contra la pantalla más alta vista con la hoja abierta, porque Safari también reduce `innerHeight` y desplaza la vista. Más de 150 tapados es el teclado; menos es la barra del navegador, y con ella la hoja y su velo siguen el borde inferior de la pantalla visible en las dos direcciones: hacia arriba cuando la barra aparece y hacia abajo cuando la pantalla visible termina más abajo que el layout. Con el teclado abierto, el cuerpo de la hoja deja abajo el lugar que tapa el teclado y solo él se desplaza, suave y lo justo, para que el campo en el que se escribe se vea completo entre la cabecera y el teclado, también al pasar a otro campo con las flechas del teclado. Para que la página de atrás no se vea moverse, un toque en un campo sin foco le da el foco sin que el navegador desplace la vista (el cuerpo sale de la vista ese momento y vuelve en el siguiente cuadro); un toque en el campo que ya tiene el foco es del navegador, para que el cursor se mueva. Mientras el teclado está abierto, un dedo que se mueve fuera del cuerpo no mueve nada. Una sección abierta desde la página, sin hoja debajo, sube su borde inferior lo que tapa el teclado, sin bajar nunca del layout.

Arrastrar el cuerpo de la hoja hacia abajo la baja, salvo cuando el dedo empieza sobre algo que se mueve por su cuenta (lo que lleva `touch-action: none`, como la imagen de un `CropFrame`): ese arrastre es de la pieza y la hoja no lo sigue, tampoco si un segundo dedo cae fuera de ella.

`size` es `half` o `full`. Con `busy` (la acción de la hoja está guardando) no cierra: la X lleva `aria-disabled` y ni ella, ni Escape, ni el velo, ni el arrastre cierran hasta que termine. Con `dirty` pregunta antes de cerrar; esa pregunta usa `discardTitle`, `discardMessage`, `discardLabel` y `keepLabel`, que vienen en español ("¿Descartar los cambios?", "Descartar", "Seguir editando") y el producto puede cambiar.

Una hoja hecha solo de switches no lleva `doneLabel`: no hay check, cada switch aplica al tocar, se cierra con la X y una `t-help` dice "Los cambios se aplican al tocar." (texto del producto). Si mezcla switches y campos, los switches siguen aplicando al tocar y el check de `doneLabel` guarda solo los campos: el producto no cuenta un switch como cambio sin guardar en `dirty`.

Una lista de elementos con su hoja (05b Sheets, "Options live in the row" y "Where each action goes"): es una composición que Telar permite y el producto arma, y el escenario `ItemRows` la muestra completa. La fila es `t-row t-row--open` (ver las piezas CSS): tocarla abre de inmediato la hoja para editar el elemento, con la X, el título y el check `doneLabel` arriba; la hoja de edición no lleva menú. Lo demás que se puede hacer con el elemento (Duplicar, Compartir, Ocultar y, al final y separada, Eliminar como `danger`) va en el menú de su fila, que es un `ActionSheet` con `triggerClass="t-iconbtn t-iconbtn--plain"`: en el teléfono abre la hoja de acciones y en escritorio un `Menu`. Eliminar no actúa al elegirlo: el producto abre un `Dialog` con `destructive` para confirmar. Dentro de una hoja no se abre una hoja de acciones. Cuando el contenido de una sección es una lista, agregar otro va al final de la lista, como un botón `t-btn--secondary t-btn--small t-btn--block` con icono (por ejemplo "Agregar opción"), y nunca en la cabecera de la sección, que solo lleva la flecha y el check. En este punto el canvas se contradice: 04 Lists pone el + de agregar arriba a la derecha de la cabeza de la lista, y 05b Sheets lo pone al final de la lista; Telar sigue 05b Sheets, que es la regla de la cabecera con un solo botón.

### SidePanel

```js
import SidePanel from "telar/components/SidePanel.svelte";
```

Textos del producto: `title`, `time`, `label`, `optionsLabel`, `viewLabel`, `closeLabel` y lo que van en `status`, `children` y `actions`.

El detalle de una tarjeta en escritorio (`t-sidepanel`): 400 de ancho (360 de 1024 a 1279), dentro del flujo de la página, en `surface-alt` y del alto de la navegación; va como `panel` de `DesktopShell`. Lleva un encabezado con el título (h2, una sola línea) y la hora, y los botones de opciones, modo de vista y cerrar (`onoptions`, `onview`, `onclose`), un `status` opcional (una insignia; en la hoja del teléfono y la tablet va en la cabeza, primero en la línea de detalle, y la hoja es de detalle, con 24 arriba y abajo de su contenido), el cuerpo (`children`) y, abajo, `actions` como el par de decisiones (`t-decide`): en dos columnas iguales, o apiladas si una etiqueta no cabe. El título mide 24/32 y pasa a 20/28 cuando el contenido del panel mide menos de 340 (el de 360); nunca se parte en dos líneas.

Con `open_in_full` (`viewLabel`) el panel o la hoja se vuelve el diálogo de vista (`t-dialog--view`, 560, con velo, contenido a la izquierda y `actions` abajo a la derecha) y `close_fullscreen` (`panelLabel`) lo regresa; `onview` recibe `panel` o `dialog`. La elección se recuerda en `viewKey` para el siguiente detalle, y `view` se puede enlazar. El diálogo existe en escritorio y en tableta; en un teléfono (menos de 600) solo existe la hoja, sin el botón, aunque haya una elección guardada. Mientras el detalle es un diálogo no ocupa el lugar del panel y la navegación no se pliega.

Una confirmación nunca se apila sobre otro diálogo: el producto pasa `confirmation` (`title`, `message`, `confirmLabel`, `cancelLabel` —"Volver"—, `destructive`, `onconfirm`, `oncancel`) y la quita en `oncancel` y en `onconfirm`. Sobre un panel o una hoja aparece encima, como el `Dialog` de 05 Surfaces; si el detalle está en el diálogo de vista, lo reemplaza en la misma capa y bajo el mismo velo (un diálogo y un velo), el detalle sigue montado fuera de vista y Volver lo regresa como estaba.

Mientras el panel está abierto la `SideNav` se pliega, aunque la persona puede abrirla; al cerrarlo vuelve a como estaba y no se guarda nada. Por debajo de 1024 el mismo contenido se abre en una `Sheet`: `open` (enlazable) la abre y la cierra, `time` es su subtítulo y `actions` cierra el contenido de la hoja, en la misma caja que se desplaza y nunca fijo abajo: las acciones son el par de decisiones (`t-decide`): dos van en dos columnas iguales, la secundaria a la izquierda y la principal a la derecha, y si alguna etiqueta no cabe en media fila se apilan a todo el ancho con la principal arriba; una sola va a todo el ancho; sin `actions` el contenido termina sin botones. Con un contenido largo la hoja se expande como cualquier hoja y las acciones aparecen al final. La cabecera de la hoja lleva cerrar a la izquierda, el título y la hora al centro y, a la derecha, a lo más un botón: en tableta (600 o más) el modo de vista (`open_in_full`, que la cambia por el diálogo de 560) y en el teléfono nada; no lleva check ni menú. Las opciones (`onoptions`) no están en la hoja: el producto las abre desde el menú de la tarjeta o la fila del elemento (un `ActionSheet` en el teléfono), y solo el panel de escritorio conserva su botón de opciones. **Cambio incompatible:** `onoptions` ya no se llama por debajo de 1024. Migración: las opciones de un elemento se abren desde el menú de su tarjeta o fila (un `ActionSheet`); en la hoja de teléfono y tableta no hay botón de opciones. En desarrollo, `SidePanel` avisa una vez en la consola si recibe `onoptions` y dibuja la hoja. Con `busy` (una decisión está corriendo) el detalle no se cierra: la X lleva `aria-disabled` y ni ella, ni Escape, ni el velo, ni deslizar hacia abajo cierran hasta que termina; el producto marca su propio botón con `busy` (ver `Button`) y deja sin responder la otra decisión. El escenario `DetailSheet` muestra la composición completa de una lista (tarjeta que abre su detalle, `ActionSheet` en su menú, diálogo de confirmación sobre la hoja, `busy`, salida de la columna y `Toast`); sacar al elemento de su columna y avisarlo con el toast es del producto, no de `SidePanel`.

### Sortable

```js
import Sortable from "telar/components/Sortable.svelte";
```

Textos del producto: `moveLabel`, `help`, `announce` (una función que arma la frase que se lee tras mover, como "Elemento uno, posición 3 de 8") y el `label` de cada elemento de `items`.

Arrastre con el puntero en el asa (`Grip`), o con el teclado: Espacio levanta la fila, las flechas la mueven, Espacio o Enter la sueltan y Escape la devuelve a su lugar. `onreorder` recibe la lista nueva. Con un solo elemento no hay manija ni ayuda.

Mientras se arrastra, los demás elementos se recorren para abrirle espacio donde caerá (`is-sorting` en `t-sort`, `--motion-base` con `--ease-out`), sin línea; al soltarlo llega a ese espacio con `--spring` en `--motion-slide`, también si se suelta en su mismo lugar. Con el teclado, las filas que cambian de lugar se deslizan igual, sin resorte. Con movimiento reducido cambian de lugar sin deslizarse.

### SortableLinks

```js
import SortableLinks from "telar/components/SortableLinks.svelte";
```

Textos del producto: `moveLabel`, `announce` (una función que recibe el elemento, su posición y el total y arma la frase que se lee tras moverlo, como "Elemento uno, posición 3 de 8"), `help` (opcional: dice bajo la lista en qué orden se muestra) y el `label` y el `detail` de cada elemento de `items`; cada uno lleva además su `href`.

Es una lista de filas que abren su detalle y que también se ordenan: el asa (`Grip`) a la izquierda y después la fila con su chevron, de una o dos líneas según tenga `detail`. Tocar la fila fuera del asa navega; solo el asa arrastra, con el puntero o con el teclado. `onreorder` recibe el orden nuevo al soltar. Con una sola fila no hay asa. `items` se liga con `bind:items`.

### Stepper

```js
import Stepper from "telar/components/Stepper.svelte";
```

Textos del producto: `decreaseLabel` e `increaseLabel`, y `maxText` (opcional, como "Máximo 2"). `value` es el número actual. Con `name`, un formulario sin script lleva el valor en un campo oculto.

`variant` es `default`, `small` o `field`. `min` y `max` los pone el producto; con `step` menos y más van al múltiplo anterior o siguiente (de 5 en 5), y con `values` (como `[7, 14, 30]`) recorren esa lista, cuyos extremos son el mínimo y el máximo; en el máximo el más se apaga. En `field` el número se escribe, y `label` y `rangeText` (como "De 1 a 10.") dan el nombre y la ayuda del rango. El normal con `label` también dibuja su nombre arriba; en el pequeño, que vive en una línea con su nombre, solo lo oye un lector de pantalla. `help`, `optional`, `error`, `checking` y `success` se ven como en `Field`, y la respuesta sale de inmediato: primero la respuesta, luego `rangeText` y al final `help`. Al cambiar el número, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`. El pequeño, en el mínimo, cambia "menos" por quitar (`removeLabel`, "Quitar" si no se pasa) y solo emite `onremove`: quitar la línea es al instante, sin diálogo, y el producto pone `RemovedPlace` en su lugar.

Para extras opcionales que empiezan en 0, pon el pequeño con `min={0}` dentro de una `t-line` con el nombre y el detalle del producto (como "+$12 · hasta 2"), sin precio de línea. En 0 el menos queda visible y apagado: nunca se vuelve quitar y nunca emite `onremove`. En el máximo el más se apaga y, si el producto da `maxText`, una región `aria-live` cortés lo anuncia. Una línea de pedido sin `min` sigue empezando en 1 y quitando en el mínimo.

### Switch

```js
import Switch from "telar/components/Switch.svelte";
```

Textos del producto: `label` (su nombre) y, si hace falta, `detail` (una segunda línea: qué hace, o por qué no se puede tocar) y `error`.

Enciende o apaga algo y aplica al tocarlo; si algo espera a que se envíe un formulario, es `Checkbox`. Es una línea (`t-line`) con su nombre a la izquierda y el interruptor a la derecha, y va dentro de un `t-group`, solo o con otros. `checked` se liga con `bind:checked`. Si no se pudo aplicar, `error` lo dice de inmediato en su misma línea, debajo de `detail` (`t-line-error`), y se va cuando el producto lo quita; nada va debajo del grupo. Con `disabled` se ve apagado y no responde. Acepta los atributos de `<input>`, como `name` y `onchange`: con `name`, su formulario lo envía mientras está encendido, también sin JavaScript.

### SwipeRemove

```js
import SwipeRemove from "telar/components/SwipeRemove.svelte";
```

Texto del producto: `removeName` (lo que oye un lector de pantalla de la acción, con lo que quita: "Quitar Elemento dos"). La acción no muestra texto: solo el ícono del bote.

Una tarjeta que se desliza a la izquierda para dejar ver su acción de quitar (`t-swipe`): cada línea de un pedido que se ajusta (`t-li` en `t-li-cards`) va dentro, como `children`. Al deslizarla, la tarjeta entera se recorre y la acción (`t-swipe-act`) crece desde la derecha en el espacio que la tarjeta deja, a 8 de ella; en reposo no se ve nada de ella. Es del alto de la tarjeta y con sus esquinas, en el color de peligro, y mide 88 cuando se queda abierta; su ícono del bote entra chico y tenue, en medio de lo que se ve, y llega entero a los 88; al estirarse sigue en medio. Pasada la acción la tarjeta sigue al dedo con resistencia, y a la derecha cede un poco y regresa; las demás líneas no se mueven. Al soltarla antes de la mitad de la acción regresa; pasada esa mitad se queda abierta con el bote a la vista, y más allá de la mitad de la tarjeta se quita (`onremove`), igual que al tocar el bote. Una sola queda abierta a la vez: deslizar otra o tocar fuera la regresa, y ese toque no hace nada más. Solo un dedo o una pluma la deslizan, y solo de lado: un dedo que va hacia abajo desplaza la página. La acción está en el orden del teclado: al llegarle el foco la tarjeta se abre, así que una línea que ya no se puede pedir, con su stepper deshabilitado, también se quita sin dedo. Al soltar, regresa o se abre con el resorte (`--motion-slide`, `--spring`); con menos movimiento, al momento. Al quitarse, la tarjeta termina de irse a la izquierda y la acción llena la línea con el bote en medio; luego pierde su color en su lugar y se queda su línea punteada, y solo entonces llama a `onremove`, para que el producto ponga ahí el lugar de lo quitado (`RemovedPlace` con `shape="line"` y `swiped`). Si el producto no la quita, regresa a su lugar. Con menos movimiento, `onremove` llega al momento.

### SummaryBar

```js
import SummaryBar from "telar/components/SummaryBar.svelte";
```

Textos del producto: `title`, `actionLabel` y, si hay, `detail` y `disabledReason`.

`visible` la muestra solo si hay una selección. `disabled` apaga la acción y `disabledReason` dice por qué. `withTabBar` la sube sobre la barra de pestañas; `onaction` resuelve la acción.

### SideNav

```js
import SideNav from "telar/components/SideNav.svelte";
```

Textos del producto: `label`, `name`, `plan`, el `name` de cada grupo, el `label` y el `countLabel` de cada opción, `collapseLabel` y `expandLabel` del botón superior.

La navegación lateral de escritorio (`t-sidenav`), dentro de `DesktopShell`. Abierta mide 248 y plegada (`is-collapsed`) 72, con las mismas filas en las mismas posiciones: la identidad (`t-sidenav-id`, nombre y plan, nunca un avatar), los grupos (`t-sidenav-group`, que plegados se vuelven una línea), sus opciones y, abajo, la cuenta (`account`, `t-sidenav-end`), que no se mueve. Solo el texto aparece o se oculta; cada opción lleva su `title` para nombrarse plegada. El botón superior usa `left_panel_close` con `collapseLabel` abierta y `left_panel_open` con `expandLabel` plegada. El conteo de una opción es una insignia hasta 99+; plegada pasa a una marca pequeña de acento sobre su icono. `groups` lleva `items` con `href`, `label`, `icon` (la ruta del icono), `count`, `countLabel` y `current`.

La lista de contenido de un sitio de documentación, ayuda o legales largos (`t-contents`, 10 Docs, "Contents") va junto a la página y no es la navegación de una app: no lleva caja, va sobre el fondo de la página para no competir con lo que se lee. Un `nav.t-contents` con sus páginas sueltas como enlaces y, por sección, un encabezado (`t-contents-head`) en el sans del texto, 15 y 500, con su número de páginas en un `i` gris y la flecha (`t-contents-i`) a la derecha. Las páginas de la sección van en su nivel (`t-contents-level`), a 12 de la orilla y colgadas de una línea guía de 1 en `--line`, como el riel de En esta página, y cada familia lleva su etiqueta (`t-contents-group`, 12/16, 500 y gris, con 16 arriba) dentro del nivel, y sus páginas entran 12 más que ella, con la píldora de la abierta; un nivel sin etiqueta deja sus páginas donde estaban. Si la sección tiene su propia página, el encabezado es un `div.t-contents-head` con el enlace de su nombre y su flecha en un botón aparte (`t-contents-fold`), que solo pliega. Los encabezados son `sticky` con el fondo de la página (`--surface`): se apilan arriba y abajo por su lugar (`--i`) entre todas las secciones (`--n`). Cada fila mide 36 junto a la página, que se lee con puntero, y 44 dentro de una hoja (`t-sheet`), donde la muestra un teléfono y se toca con el dedo. La página abierta lleva `aria-current="page"` y va en una píldora del acento (`--accent-tint` y texto `--accent`); las demás toman el velo del texto al pasar el puntero y al presionarlas, como toda pieza que se toca. Un nombre largo de página pasa a dos líneas y no se corta; el de una sección se queda en una línea, cortado con «…», porque los encabezados se apilan por su lugar y cada uno mide una fila.

Sin `collapsed`, la navegación nace abierta desde 1280 y plegada de 1024 a 1279, salvo que haya una elección guardada en `storageKey` en este dispositivo; solo el botón guarda la elección. Un producto que fija `collapsed` (por ejemplo para dar lugar a un panel lateral y devolverla como estaba al cerrarlo) no guarda nada, y `collapsed` se puede enlazar con `bind:`. Plegar o abrir no anima el ancho (12 Motion): el ancho nuevo rige desde el primer cuadro, lo que está a su lado ya está donde terminará, y un recorte (`clip-path`, 200 ms con `--ease-out`) va del ancho que tenía al que tiene; al plegar, la caja anterior se mantiene hasta que el recorte la lleva a 72. El ancho que tenía se mide justo antes de cambiar y no al montar, porque Safari puede montar la pantalla antes de aplicar sus estilos. Con movimiento reducido el ancho cambia sin animación.

### LinkSelector

```js
import LinkSelector from "telar/components/LinkSelector.svelte";
```

Textos del producto: `label` y el `label` de cada enlace en `links`.

Un control segmentado hecho de enlaces, para cambiar entre páginas hermanas sin escribir CSS. Cada enlace lleva `href` y `label`. `current` es el índice del enlace de la página que se ve: ese enlace lleva `aria-current="page"` y el indicador está sobre él. Sin `current`, en una página que no es de ninguno de sus enlaces, no hay indicador. Sin JavaScript la página la dibuja el servidor y su enlace ya sale marcado. Si sus textos no caben, como en un teléfono de 320 px, cada texto se lee completo en una línea, el selector se desplaza de lado y el enlace marcado queda a la vista. Un producto que usa solo las clases envuelve el `t-seg` en un `<nav class="t-seg-scroll">`. Cada página crea su propio selector y aun así, al elegir otro enlace con un toque o un clic simple, el indicador de la página nueva se desliza desde el enlace de la página anterior: el selector guarda en la sesión el enlace que deja. El deslizamiento entre páginas es el de la navegación del router del producto, dentro del mismo documento. Con una carga completa que dibuja el servidor, el indicador ya viene pintado en su lugar y ahí se queda. Si se llega desde una página sin selector o se abre la página directamente, también aparece ya en su lugar. Un clic con una tecla modificadora abre el enlace en otra pestaña y no se recuerda. Con `replace`, para las vistas de una misma página (como el formato de un código), elegir otra no suma un paso al historial y regresar sale de la página: cada enlace lleva `data-sveltekit-replacestate` para el router del producto y, si ningún router toma el clic, el selector abre la página con `location.replace`. Sin JavaScript cada enlace sigue llevando a su página. Un selector que sigue en pantalla mientras cambia la página (un layout que lo conserva) desliza su indicador él mismo y olvida lo que había guardado. Dos enlaces pueden llevar a la misma dirección. El indicador no lleva `view-transition-name`, así que con las transiciones entre páginas del navegador no se queda sobre una página sin selector. Tocar el enlace marcado en su propia página (la misma ruta y la misma query; el hash no cuenta) sube al inicio (el de `scroller`, si el producto lo da); tocarlo desde una página por debajo de la suya vuelve a la página del enlace. Con una tecla modificadora o con otro botón, el clic se deja al navegador.

### Pagination

```js
import Pagination from "telar/components/Pagination.svelte";
```

Textos del producto: `label` (de qué son las páginas, para un lector de pantalla), `previousLabel` y `nextLabel` (como "Anterior" y "Siguiente") `pageLabel`, una función que recibe el número y devuelve lo que se oye de él, como "Página 4", y `countLabel`, otra que recibe la página y cuántas hay, como "Página 4 de 12".

Recorre una lista larga por páginas. `page` es la que está abierta, desde 1; `pages`, cuántas hay, y `href`, una función que recibe el número y devuelve la dirección de esa página. Cada número es un enlace: se puede compartir y funciona sin JavaScript. Hasta 7 páginas se ven todas. Con más se ven siempre 7 lugares, para que "Siguiente" no se mueva al avanzar: la primera, la última, la actual (con `aria-current="page"`) y las de sus lados, y puntos suspensivos donde se saltan dos páginas o más. Desde 5 cifras los números ocupan más y las flechas sí se pueden mover un poco. Con una sola página no se dibuja nada. En un lugar de menos de 600 de ancho, como un teléfono o un panel, los números no caben: quedan las dos flechas y, en medio, la cuenta. Lo mismo pasa donde el lugar mide lo que mide su contenido, como un hijo de un `flex` sin ancho propio: ahí mide 280 y sale la forma corta; para ver los números, dale ancho a su lugar (`flex: 1`, `width: 100%`). Con textos largos en las flechas, como "Página anterior", o números de 6 cifras, los números pueden pasar a dos renglones en un lugar de poco más de 600; nunca se salen de él. En la primera no se puede ir a la anterior ni en la última a la siguiente. `pages` puede ser el resultado de una división: 5.5 son 6 páginas, porque la última cuenta aunque no esté llena. De `page` con decimales cuenta solo la parte entera. Si `page` no existe, se marca la primera o la última, y si no es un número, la primera; si `pages` no es un número, no se dibuja nada: avisarlo le toca al producto, y también decidir cuántas filas lleva cada página.

### TabBar

```js
import TabBar from "telar/components/TabBar.svelte";
```

Textos del producto: `label` y el `label` de cada pestaña en `tabs`.

Cada pestaña lleva `href`, `icon`, y `count` y `countLabel` opcionales (la frase completa del conteo para el lector de pantalla). `current` es el índice donde está la persona. `onselect` y `onreselect` los resuelve el producto. Cada pestaña es un `<a href>` y la actual lleva `aria-current="page"`. Tocar la pestaña actual en su propia página sube al inicio; tocarla desde una página hija (otra ruta bajo la pestaña) navega a la pestaña.

### TabScreen

```js
import TabScreen from "telar/components/TabScreen.svelte";
```

El marco de una pantalla de pestaña, con el marcado de `t-screen`: `title` en la cabecera (`t-pagehead--tab`), `actions` a su derecha (crear, en la mitad izquierda de la pastilla `t-headpill`, o solo si no hay alternativa; la pantalla de pestaña no lleva botón flotante), `children` debajo, en una columna de hasta 480, centrada, a 16 de los lados y 24 entre bloques, y la barra de pestañas (`TabBar`, con sus `tabs`, `current`, `label`, `onselect` y `onreselect`) fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene; en Safari del iPhone, unos 24 arriba de la barra de Safari. `summary` recibe la barra de resumen (`SummaryBar`), que se coloca sola 16 arriba de las pestañas, sin `withTabBar`. `tabs`, `current` y `label` van juntos y son opcionales: sin `tabs`, o con la lista vacía, es la misma pantalla sin la barra de pestañas, y la barra de resumen va en el lugar de ellas.

Telar calcula el espacio de abajo por lo que está fijo: al final de la lista, el último elemento se detiene 24 arriba de la barra de pestañas, o de la barra de resumen cuando está. Una pantalla que no llena el alto no se desplaza. Se desplaza la página, no un contenedor propio.

Al cambiar de pestaña, la página que se va se desvanece hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin verse nunca encimadas, mientras la barra de abajo se queda quieta y su marca se desliza. Las acciones de la cabecera (la pastilla `t-headpill` o una acción sola) se quedan en su lugar y toman el ancho de las de la nueva página con el mismo resorte que la marca: los íconos que se van se encogen, los nuevos crecen y uno que está en las dos se desliza a su lugar. Si solo una de las dos páginas tiene acciones, sus acciones se desvanecen o aparecen en su lugar, con su tamaño. Lo hace `changePage` de `telar/page-change.js` con una transición de vista, y el producto la llama desde su navegación, antes de que cambie la página:

```js
import { onNavigate } from "$app/navigation";
import { changePage } from "telar/page-change.js";

onNavigate((navigation) => changePage(navigation));
```

Con movimiento reducido la página solo hace un fundido corto y las acciones toman su tamaño sin animación. Un navegador sin transiciones de vista cambia la página sin animación.

### Tabs

```js
import Tabs from "telar/components/Tabs.svelte";
```

Textos del producto: `label`, que nombra las pestañas para un lector de pantalla, y el `label` de cada una en `tabs`.

Cambia el contenido dentro de la misma página, con el dibujo del control segmentado. Cada pestaña lleva su `content`, un snippet. `current` es el índice de la que se ve y se liga con `bind:current`; `onchange` avisa cuando la persona pasa a otra. Con el teclado, las flechas izquierda y derecha, Inicio y Fin pasan de una pestaña a otra, y Tab entra a su contenido. Todos los contenidos se quedan en la página, así que lo escrito en uno no se pierde al ver otro. Al cambiar, lo anterior sale y lo nuevo llega desde el lado de su pestaña; si el cambio lo hace el producto, solo funde. Tocar otra pestaña a medio cambio salta directo a esa. Las pestañas que no caben se quedan en una sola línea que se desplaza de lado, con la actual a la vista. Sin JavaScript se ve la pestaña actual con su contenido, pero no se puede pasar a otra. Para cambiar de página va `LinkSelector`, y para elegir un valor, `OptionGroup`.

### TextArea

```js
import TextArea from "telar/components/TextArea.svelte";
```

Textos del producto: `label` y, si los lleva, `help`, `optional`, `count`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`. Sin `label`, el producto pone la etiqueta del campo que la rodea o `aria-label`.

Acepta los atributos de un `textarea`; `value` se liga con `bind:value`. Crece con el texto de 104 a 240 y después se desplaza por dentro. `error` sale al salir del campo, al enviar su formulario o con `submitted`. Al volver a escribir, el éxito se quita y el producto revisa de nuevo: para darlo otra vez con el mismo texto, pasa antes por `checking` o quita `success`. `invalid`, que lo muestra de inmediato, se quita en v0.16.0.

### Theme

```js
import Theme from "telar/components/Theme.svelte";
```

Texto del producto: `storageKey` (la clave donde se guarda la elección en el dispositivo). El contenido va en `children`.

Es la raíz `.telar`. Sin elección no pone `data-theme`: el modo lo deciden el ancestro más cercano que lo tenga o, si ninguno, `prefers-color-scheme`. `choice` (`light` o `dark`, ligado con `bind:choice`) la guarda por dispositivo. Los demás atributos, como `data-accent` y `data-type`, pasan a la raíz.

Para que el cambio de modo no sea un salto, el producto lo hace dentro de `changeTheme` (se importa junto con `Theme`: `import Theme, { changeTheme } from "telar/components/Theme.svelte"`): `changeTheme(() => { choice = "dark"; flushSync(); }, button)`. La página de antes se desvanece sobre la nueva en 90 ms con `--ease-in`, el mismo fundido del cambio de pestaña, sin una duración nueva; `button` (opcional) es el botón que cambia de modo, y su ícono se encoge y se desvanece al irse mientras el nuevo crece en su lugar, como los íconos de la píldora de acciones. `apply` debe dejar la página ya dibujada en el modo nuevo (en Svelte, con `flushSync`). Sin transiciones de vista, o con movimiento reducido, llama a `apply` y el modo cambia al instante, y la elección se guarda como siempre.

### TimeLeft

```js
import TimeLeft from "telar/components/TimeLeft.svelte";
```

La insignia del tiempo que queda para atender algo, que va en el lugar de la derecha de la cabecera de una tarjeta. Textos y números del producto: `minutes` (los minutos que quedan, que el producto mantiene al día), `warnAt` (el umbral, en minutos), `label` (una función que recibe los minutos y arma el texto junto al reloj, por ejemplo "12 min"), `expiredLabel` (un texto) y `announce`, opcional, otra función de los minutos que arma la frase que oyen los lectores de pantalla (por omisión, `label`).

Mientras corre es una insignia neutral con `access_time` y `role="timer"`. Al llegar a `warnAt` pasa a advertencia y la frase se anuncia una sola vez, en una región `role="status"` propia: la insignia cambia cada minuto y no se lee cada vez. Si el tiempo vuelve a quedar sobre el umbral y lo cruza otra vez, se anuncia otra vez. Con `minutes` en 0 o menos es una insignia apagada con `expiredLabel`, sin icono ni rojo; pasar la tarjeta a las terminadas es del producto. Mientras corre, el menú de opciones vive en la hoja del elemento, no en la tarjeta.

### Toast

```js
import Toast from "telar/components/Toast.svelte";
```

Texto del producto: `toast`, un objeto con `id`, `tone` (`success`, `info`, `warning` o `danger`) y `text`. `ok` y `error`, los nombres de antes de success y danger, funcionan igual y se quitan en v0.16.0. Solo confirma lo que la persona acaba de hacer: no lleva acción. Lo que se quita de una lista se deshace en su lugar, con `RemovedPlace`.

Es una píldora de 48 de alto, del ancho de su texto y centrada, sobre la superficie elevada con su línea de 1; el tono va en el ícono y en la letra. Va arriba, a 16 del área segura; en una app instalada en la pantalla de inicio (`display-mode: standalone`, o `navigator.standalone` en un iPhone, con o sin manifest), a 40, fuera de la franja que iOS desenfoca arriba de la página, bajo la barra de estado. Se cierra solo a los 4 s, siempre. Se pausa con el puntero encima. `ondismiss` recibe el `id`; el producto tiene un solo `toast` a la vez, o `null`.

En el teléfono se maneja con el dedo (07c Toast, Gestures). Mantener presionado el toast detiene su tiempo y muestra el estado presionado (`is-held`, el de 05 Interaction states); al soltarlo vuelve a contar lo que le quedaba, con un mínimo de 2 s. Deslizarlo hacia arriba lo quita: el gesto empieza tras 8 px de movimiento, así que un toque con un poco de temblor solo lo detiene; luego sigue al dedo 1:1 hacia arriba y hacia abajo se resiste (avanza un tercio, 12 px como máximo). Se quita si sube 32 px o si se suelta a más de 0.5 px/ms hacia arriba: sube 8 más y se desvanece acelerando, en `--motion-base` con `--ease-in`; mientras sube no se encoge, ni su texto: solo se aclara, hasta 50 % cuando el dedo subió 96. Con movimiento reducido se desvanece donde se soltó, con `--motion-exit` y `--ease-exit`. Si no llega, regresa a su lugar con `--spring`, y lo que se aclaró vuelve aparte, con `--ease-out` y sin rebote, y vuelve a contar, con un mínimo de 2 s; se puede volver a tomar mientras regresa. Quitarlo con el gesto llama a `ondismiss`, igual que dejar que se acabe el tiempo. Con movimiento reducido sigue al dedo, porque lo mueve la persona; al quitarse solo se desvanece (120 ms) y al regresar no rebota. Mientras el dedo lo tiene, regresa o se va, el toast no es `position:fixed`: queda en el mismo punto de la pantalla, colocado en lo que lo contiene (la página o una caja del producto), y vuelve a ser fijo al quedar en su lugar. Así Safari del iPhone no pinta su barra de estado con el color del toast al llegar arriba.

En escritorio no hay gestos con el mouse: se detiene con el puntero encima, como siempre. El gesto es un atajo: el lector de pantalla lo anuncia con `role="status"` (`alert` si es de error), y como no tiene nada que tocar, el foco no pasa por él.

### Toolbar

```js
import Toolbar from "telar/components/Toolbar.svelte";
```

Textos del producto: `searchLabel` (el marcador y el nombre de la búsqueda), `viewsLabel` y el `label` de cada una de las `views`.

La barra de herramientas de escritorio (`t-toolbar`): la búsqueda (`t-affix`, `search` enlazable, `onsearch`) al inicio y, al final de la misma línea, las vistas como `t-seg t-seg--icons` (por ejemplo lista y cuadrícula; cada una con su `icon`, `view` enlazable y `onview`). Sin `views` no hay control. Las píldoras del snippet `pills` van en su propia fila (`t-toolbar-pills`), debajo.

### WideRows

```js
import WideRows from "telar/components/WideRows.svelte";
```

Textos del producto: `label` y, de cada columna de `columns`, su `label`; los textos de `rows` los pone el producto.

Una lista ancha de escritorio como filas con columnas (`t-wrows`): un encabezado (`t-wrows-head`) y una fila (`t-wrow`, un enlace) por elemento de `rows`, todas sobre las mismas columnas, que salen de `--t-cols` (el valor de `cols`: una pista por columna y una más para el final de la fila). La primera columna es la principal y lleva debajo su `note`; las columnas `numeric` se alinean a la derecha (`t-num`). Cada fila es una superficie, nunca una tabla con líneas. La fila de `current` lleva el contorno de acento. Con `onopen` tocar una fila avisa su `id` en lugar de seguir el enlace. Al final de cada fila va un chevron, o lo que dibuje el snippet `end`.

### Tooltip

```js
import Tooltip from "telar/components/Tooltip.svelte";
```

Texto del producto: `label`, que es el `aria-label` del botón y el texto del tooltip. El icono va en `children`.

Acepta los atributos de un `button`. Sale arriba y centrado; se alinea sola si se sale de la pantalla.

### Steps

```js
import Steps from "telar/components/Steps.svelte";
```

Textos del producto: en cada uno de los `steps`, `name` y, si hace falta, `detail`, como una fecha; y si el lugar no tiene un título que lo diga, `label`: de qué son los pasos, para un lector de pantalla. Trae la palabra de cada estado, que se cambia con `statusLabels`, y lo que dice el detalle de lo que falta cuando el proceso se detiene, `heldLabel` ("En pausa"), y la cuenta del compacto, `countLabel` ("2 de 4").

En qué paso va un proceso que avanza solo. El producto elige el `status` de cada paso, de los mismos ocho de `Badge`, y Telar pone el símbolo y el tono. Mientras falte un paso, los cumplidos van en azul; el verde dice que el proceso terminó, y Telar lo pone solo cuando todos están en `done`. Un paso que no aplica no se manda: con `disabled` el proceso no llega a verde.

Un paso en `failed`, `attention` o `paused` detiene el proceso: solo ese conserva su color y los demás van en gris, los que faltan con el símbolo de pausa. El rojo es solo de lo que falló. Un aviso que nada más informa no detiene: el paso sigue en `running` y el aviso va en su `detail`.

`layout` lo dibuja en `vertical`, con el detalle de cada paso, o en `horizontal`: una barra con los nombres abajo, para nombres cortos, donde solo el paso que detuvo el proceso lleva símbolo. Ahí un solo paso se dibuja en vertical. En `compact`, para una pantalla que no es la del proceso, es una caja con la barra y su propia línea de texto: el paso actual, qué lo detuvo y cuántos son. Esa línea es solo para la vista: un lector de pantalla oye la lista de pasos, con el actual, una sola vez.

La pieza mide lo mismo de alto en todos sus pasos, para que nada se mueva al avanzar: aparta el lugar de una línea de detalle y el del nombre más largo. Un `detail` de dos líneas sí la hace crecer.

El arco del paso en curso gira mientras el paso avanza. Cuando un paso cambia a la vista, su símbolo sale y luego entra el nuevo, y la línea se llena hacia el siguiente; cuando se cumple el último, el verde recorre los pasos en orden. Al abrir la página, la pieza ya está en su lugar.

### Tracker

```js
import Tracker from "telar/components/Tracker.svelte";
```

Deprecado: usa `Steps`; se quita en v0.16.0. Mientras tanto funciona igual.

La pastilla que deja seguir un proceso en curso desde otra pantalla. Textos del producto: `label` (el nombre accesible de toda la pastilla), `status` (el estado en palabras), `code` opcional, `steps` (las etiquetas, en orden), `step` (el índice donde va) y `stepsLabel` (lo que oye el lector, como "Paso 2 de 4: En proceso"). `href` es a donde lleva: la pantalla del proceso, o el historial si hay varios.

Toda la pastilla es el toque y no lleva botones adentro. Con `ready` solo cambia el texto de `status`: mismo color, sin icono. Con `many` (`title` y `detail`, como "2 en curso" y "1 listo · 1 en proceso") dice cuántos van en curso con un conteo debajo, y `href` abre el historial. Va en su propia zona sobre el borde de abajo; con una barra de resumen se pone en su `above` con `inline`, a 8 arriba de ella. El contenido reserva las alturas de la zona más 24. Sale cuando el proceso termina, y no aparece sobre la pantalla del proceso ni bajo una hoja: eso lo decide el producto. `SummaryBar` recibe `above`, un snippet opcional dentro de su zona: es el lugar del seguimiento, que mide 64. Cualquier cosa que pongas ahí cuenta como 64 más los 8 que la separan de la barra, mida lo que mida.

### Upload

```js
import Upload from "telar/components/Upload.svelte";
```

Textos del producto: `label` y `disabledReason` (en un formulario), `hint`, `accept`, `emptyLabel`, `retryLabel`, `editLabel`, `editAriaLabel`, `chooseAnotherLabel`, `removeLabel`, `progressLabel` y `rejectedText`.

`image` es la imagen elegida; `progress` va de 0 a 100 mientras el producto sube, y `error` dice qué falló. `maxBytes` limita el tamaño. `centered` lo muestra centrado, con su menú debajo, para la foto de un perfil; sin él va a la izquierda, como en un formulario. `round` es la foto de perfil: la misma caja de 120 con borde redondo (`t-upload--round`) y los mismos estados, centrada con su menú debajo; vacía lleva el ícono add_a_photo y el `emptyLabel` ("Subir foto"), la barra de subida queda dentro del círculo y, si falla, `retryLabel` ("Reintentar") es el texto de reintentar; sin él dice `chooseAnotherLabel`. Solo para la foto de perfil: en cualquier otro lugar la carga sigue cuadrada y a la izquierda. Una carga redonda no dibuja ayuda salvo que el producto pase `hint` (por ejemplo "Se ve en círculo"), para que dentro de `Identity` la foto y el nombre queden a 16: ahí no se pasa `hint`, y si el producto quiere una ayuda la pone fuera de la identidad, nunca entre la foto y el nombre; un error de la subida sí se dice siempre. `onselect` recibe el archivo y `onremove` quita la imagen. Con `name`, la foto viaja con el formulario que lo contiene, también sin JavaScript: el cuadro es la etiqueta de su campo de archivo, la foto elegida se queda en ese campo; con JavaScript, un archivo rechazado no viaja y la foto que se ve vuelve a su campo, y si el producto dice con `error` que la subida falló, el campo se vacía para elegir la misma foto otra vez. Sin JavaScript solo filtra `accept`: `maxBytes` lo revisa el servidor; con foto, tocar el cuadro elige otra, sin menú, y su campo se llama `editAriaLabel`. Con `name` el campo se dibuja entero y centrado, como el logotipo: `label` arriba, que también nombra su campo de archivo, el cuadro y la ayuda. Con foto, una cámara sobre el contorno de su esquina, a 45°, dice que tocar el cuadro elige otra; es solo una señal y no tapa la ayuda. `disabled` lo deshabilita en un formulario: va a la mitad, no abre el selector y `disabledReason` dice por qué en lugar de la ayuda. En un formulario la foto se reemplaza, no se quita.

Con `round` y `crop`, la persona encuadra la foto antes de usarla: al elegir una imagen se abre una hoja con el marco (`CropFrame`), donde la mueve y la acerca dentro del círculo; al confirmar, `onselect` recibe lo que quedó dentro como un archivo cuadrado, y al cerrar la hoja no se llama y la carga conserva lo que tenía. `crop` lleva los textos de esa hoja: `title`, `doneLabel` (el nombre del check), `closeLabel`, `frameLabel` (lo que el lector de pantalla dice del marco), `zoomInLabel` y `zoomOutLabel`. En un formulario (`name`) el archivo encuadrado toma el lugar del original en el campo, así viaja con el formulario; confirmar no envía el formulario de la página. Sin JavaScript no hay hoja y la foto viaja entera. Una imagen cuadrada pasa por la hoja igual que cualquier otra. En un cuadro que no es redondo `crop` no hace nada.

El archivo encuadrado es un JPEG, o un PNG si algo de él es transparente, de hasta 1024 de lado, sea cual sea `accept`: el producto que usa `crop` recibe esos dos tipos. En un teléfono la hoja se abre entera, para que el marco y sus botones quepan en una pantalla corta. Mientras el archivo se prepara la hoja espera y el check responde una sola vez. Con `maxBytes`, el archivo encuadrado se hace más ligero hasta caber: primero un JPEG con menos calidad y luego con menos lado. Si el navegador no puede dibujar el archivo como imagen, o el archivo encuadrado no cabe en `maxBytes` ni con 64 de lado, la hoja se cierra y la carga dice `rejectedText`, como con cualquier archivo que no acepta. Dentro de una `Sheet`, el marco se abre como una pantalla más de esa hoja (una sección, con su flecha de regresar), no como otra hoja: la hoja sigue abierta con lo que tenía escrito.

### WeekView

```js
import WeekView from "telar/components/WeekView.svelte";
```

Textos del producto: `label` (el nombre de la semana para un lector de pantalla) y, de cada elemento de `days`, `weekday` y `date`; los `title` y `time` de sus `events` también los pone el producto. Para la barra: `title`, `prevLabel`, `nextLabel`, `todayLabel`, `viewsLabel` y el `label` de cada una de las `views`.

La semana como columnas de día (`t-week`): un encabezado con el día y la fecha (el de `today` lleva `aria-current` y el acento), las horas a la izquierda y un bloque sólido por día (`t-week-day`) con líneas de hora a 12 de cada borde. Por debajo de 1024 el día y la fecha del encabezado se apilan y se centran, sin relleno, para que los siete días quepan en la pantalla sin scroll horizontal. `days` lleva siete elementos; el de `off` (como el fin de semana) es un bloque más tenue. Cada evento (`t-week-ev`) es una superficie simple con su título y su hora, puesto por `start` y `end` en minutos desde la medianoche, sin acento ni colores por tipo. La línea de la hora actual (`t-week-now`, con acento) va solo en el día que trae `now`. `startHour`, `endHour` y `hourHeight` (64) fijan el rango y la escala.

Con `title` arriba va la barra (`t-toolbar`): flechas (`onprev`, `onnext`), el rango, Hoy (`ontoday`) y, al final, el control segmentado de `views` (por ejemplo Día, Semana y Mes; `view` enlazable y `onview`). El control mide 300 de ancho; por debajo de 1024 la barra pasa a dos filas (flechas, rango y Hoy arriba) y el control ocupa todo el ancho de la segunda, para que no haya scroll horizontal. El componente solo pinta la semana: elegir otra vista y cambiar el rango lo hace el producto.

### WalletButton

```js
import WalletButton from "telar/components/WalletButton.svelte";
```

Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

Texto del producto: `label`, el texto del botón de Google en el idioma activo; es el nombre accesible del enlace.

Ofrece "Agregar a Google Wallet" bajo la tarjeta con el botón oficial de Google, tal cual: nunca redibujado, nunca un `t-btn` y nunca en el acento. Telar no incluye archivos de Google: el producto pasa la imagen oficial en `images`, por idioma y con `light` y `dark` (`{ es: { light, dark } }`), el idioma activo en `language` (si no está en `images`, usa el primero) y el enlace en `href`. El componente elige la imagen por el `data-theme` del ancestro más cercano y la cambia si el tema cambia. Es un enlace de 48 de alto, con el ancho de la imagen, centrado 16 debajo de la caja del Code display. Con `enabled` en `false` (por ejemplo, hasta que Google verifique la función) no pinta nada y no deja hueco.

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

Las dos acciones de una página van en una sola pastilla a la derecha de su cabecera (`t-headpill`, 06 Navigation, "Header actions"): un `div.t-headpill` con `role="group"` y sus dos `button.t-iconbtn.t-iconbtn--plain`, sin línea en medio: la pastilla pone el fondo y cada mitad, sin fondo propio, mide 48 × 44. A la izquierda va lo de más valor de la página, lo que más se repite o lo que crea; a la derecha, la alternativa: ⋮ con las opciones de la página (el disparador de `ActionSheet`, con `triggerClass="t-iconbtn t-iconbtn--plain"`: en el teléfono abre la hoja desde abajo y en una pantalla ancha, un menú), buscar o los ajustes de la página. Cada mitad responde sola al pasar y al tocar, como un botón de ícono suelto. El componente `HeadPill` dibuja este marcado con el nombre del grupo y sus acciones. Con una sola acción, el botón va solo, sin pastilla. Dónde van los ajustes se decide al diseñar la página: si la cosa puede ser varias, sus ajustes van en cada una desde la primera, y la cabecera es para lo de la página. Un título largo se corta con «…» antes de que la pastilla se mueva o se encoja.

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

La fila que abre su elemento (`t-row t-row--open`, 05b Sheets, "Options live in the row") es una pieza CSS: un `div.t-row` con, primero, el botón del nombre (`button.t-row-open`, con el nombre y su `small`, que es también su nombre accesible) y, al final, el botón de opciones (`t-iconbtn t-iconbtn--plain`, que en un producto es el disparador de un `ActionSheet`). Todo el alto y el ancho de la fila es área de toque del botón del nombre (un `::after` lo estira sobre la fila), y solo lo interactivo de la fila (el botón de opciones y cualquier otro botón, enlace o campo) queda por encima: tocarlo hace lo suyo y nunca abre el elemento, mientras que tocar una miniatura, un precio o una insignia sí lo abre. Se ve al pasar el puntero, al presionar y con foco como una fila que lleva a otra pantalla (`a.t-row`), con el contorno de 1.5 dentro de la fila entera.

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

Se publica solo en cada push a `main`, que es el release, con el workflow `Deploy`; también se puede lanzar a mano sobre `main` (Actions > Deploy > Run workflow), y desde otra rama no publica. Corre las pruebas en Chromium y WebKit y, solo si pasan, publica el manual en https://telar.deducoder.com. Es público. Es un sitio estático hecho con piezas de Telar que llena la pantalla del teléfono. La raíz abre el inicio del manual: la página Start, la misma que `?doc=start`, dibujada ahí mismo sin cambiar la dirección (con su `?theme=` cuando lo trae). Fuera del manual no hay otra portada: cada escenario, pieza y fixture se abre con su dirección, y la página de una galería o de un escenario trae una flecha que vuelve a la raíz. Cada página trae un botón para cambiar entre claro u oscuro (la primera vez sigue el sistema y después se recuerda y cambia con `changeTheme`: la página se desvanece en 90 ms y el ícono del botón se encoge y crece, y las barras de Safari reciben su color al empezar el cambio y otra vez al terminar), y el manual, una búsqueda. Pieces son las galerías, una por pieza, las de los componentes y las que son solo CSS (de Switch y Button a Sheet, Scanner y la agenda), con cada estado con su nombre (default, hover, pressed, focus, disabled, busy, error…, los nombres del canvas) y píldoras arriba para ver uno solo. Cada estado ocupa todo el ancho de la página, como lo pone un producto; solo las piezas que van en línea (Button, CopyButton, Pill, Badge, IconButton, Link, QrCode y Switch, la lista `INLINE_PIECES` de `tests/playground/inline.ts`) conservan su ancho natural. `SidePanel` es panel, diálogo o hoja según el ancho de la ventana y no el de su caja, así que cada uno de sus estados es el fixture `SidePanelPiece` dentro de un iframe del ancho de su dispositivo (1024 el panel, 720 el diálogo y la tableta, 390 el teléfono), encogido si la pantalla es más angosta; su `checks` nombra el iframe y, tras ` >>> `, lo que debe existir dentro (`iframe >>> .t-sheet`). Las piezas que flotan sobre la pantalla (capas: Dialog, Sheet, Menu, ActionSheet y el escáner) se abren con un toque real en su botón, y las fijas (barras, Toast) se muestran dentro de un marco de teléfono. Para sumar una pieza basta un archivo en `tests/playground/pieces/` que exporta `piece` con su `title`, sus `states` y un selector en `checks` por cada estado (lo que debe existir dentro de ese estado, como `input:disabled`); si el estado es una capa, `opens` dice qué tocar para abrirla. Las pruebas fallan si a un estado le falta su `checks` o si no se cumple, así que cada nombre es un estado real del CSS y no un rótulo. Los nombres técnicos (piezas, tableros, estados y escenarios) van en inglés, con los nombres de estado del canvas (default, hover, pressed, focus, disabled…), salvo los de acentos, pares tipográficos y marcas, que no se traducen; los pasos, notas, avisos y ayudas van en español, y el contenido de muestra es neutro, como el del canvas ("Elemento", "Detalle breve"), sin comida, pedidos, tienda ni envío. `tests/playground/playground.names.test.ts` falla si un nombre no está en inglés o si el contenido de muestra es el de un producto. Cada página tiene su dirección: `?piece=Nombre` abre una galería, `?scenario=Nombre` abre los pasos de un escenario para el iPhone, con un botón que lo abre a pantalla completa, y `?fixture=Nombre` monta un fixture o un escenario tal cual (con `&theme=dark` para el modo oscuro). `?doc=ruta` abre una página del manual (`?doc=components/selection`; sin ruta, o con `?doc=start`, el inicio): el manual vive en `tests/playground/manual/`, cada página es un archivo de `pages/` que exporta `page` con su `title`, su `group` (Start, Foundations o Components), su `family` y su `order` (su lugar en la familia; Start no lleva familia), y su dirección es la ruta del archivo sin la extensión, así que sumar una página no toca el marco. El menú lee las páginas de Foundations y de Components agrupadas por familia, bajo una etiqueta pequeña y apagada, sin cards: en Foundations, Color, Tipografía, Forma y movimiento, Pantallas y accesibilidad, y Contrato; en Components, Acciones y entrada, Contenido, Avisos, Superficies, Navegación y Estructura. Las familias y su orden están en un solo lugar, `families` de `tests/playground/manual/routes.ts`. En el menú, que es el mismo en el menú lateral del escritorio y en la hoja del teléfono (`ManualMenu.svelte`), Start es un enlace suelto arriba de dos secciones plegables, Foundations y Components, cada una con su número de páginas. Al abrir el menú está abierta solo la sección de la página actual (Foundations en Start), y hay a lo más una abierta: abrir una cierra la otra, y tocar la abierta la cierra. Es la lista de contenido de Telar (`Contents`, con la pieza `t-contents`), sin caja: en el escritorio va en una columna de 272 que se desplaza sola y deja sus 8 de la derecha a la barra de desplazamiento, y en el teléfono, dentro de la hoja. Una sección se abre y se cierra al instante, sin animar su altura, y solo gira su flecha. Los dos encabezados siguen a la vista en cualquier posición del menú: Foundations se pega arriba y Components, debajo de él, y mientras no se llega a su lugar se queda al fondo; cada uno se pinta con el fondo de la página (`surface`) a todo el ancho de la lista, un enlace que toma el foco no queda detrás de ellos y, al abrir una sección con la otra leída hasta abajo, el menú vuelve a su primera familia; una ruta que no existe lo dice y deja un enlace al inicio. Las páginas de color (Brand palette, UI neutrals, Color roles y Accent palette) leen `tokens/tokens.json` al construir el manual y muestran cada color, neutro, rol y acento con su nombre, su token y su valor en claro y en oscuro, sin copiar ningún valor a mano: un cambio de token se ve en la página. Calculan el contraste de cada rol con su fondo (razón WCAG de `tokens/contrast.ts`, sobre los valores de los tokens) y dicen si cumple 4.5:1 (3:1 para el borde de control, `line-strong`), en claro y en oscuro. Cada tablero de componentes del canvas (01 Buttons a 09b Detail sheet, y 10 Docs, el marco del manual, por su pieza On this page) tiene su página en `components/`, y la lista está en `tests/playground/manual/components.ts` (`boards`). Además hay veintidós páginas que el canvas no dibuja aparte, Command palette, Copy button, Field, DatePicker, TimePicker, RangeField, Autocomplete, Figures, Badges, QR code, Menus, Dialog, Tab screen, Steps, Tabs, Progress, Meter, Pagination, Breadcrumbs, Choice, Checkbox y Switch (`offCanvas`, en el mismo archivo). Para sumar una página de componentes se agrega a su lista y se crea su archivo; una prueba falla si falta una o sobra otra. La página de un tablero se escribe en `tests/playground/manual/docs/<tablero>.ts` (sus secciones, textos, Which one y Rules, tal como los dio el canvas) y cada ejemplo es un archivo `docs/<tablero>/<ejemplo>.svelte`, que es el código que un producto pega tal cual. Abre con la ruta, el título, la frase del tablero y la línea de importación con su botón Copiar y el ícono de GitHub, que abre en otra pestaña la carpeta del componente que importa (o el archivo, si no es un componente) en el tag de la versión del manual, sin insignias de estado, capa ni tablero. Cada ejemplo va en su marco, con su pie y, debajo, una barra con "Ver código" / "Ocultar código" (el bloque de código, `CodeBlock`, compacto bajo 720: el Svelte es el archivo del ejemplo y el HTML es lo que dibuja en ese momento, y solo se ofrece cuando el Svelte lleva script) y, a la derecha, Copiar código (copia el Svelte sin abrir el código), Reiniciar ejemplo (lo regresa a como abrió la página) y Ver en GitHub (el archivo del ejemplo en el tag de la versión del manual, en otra pestaña). Cada ejemplo es el componente suelto e interactivo, sin maqueta de teléfono ni de ningún dispositivo (lo que cubre la pantalla, como una hoja, un diálogo o un toast, queda dentro de la caja del ejemplo; el toast se repite en ciclo y se pausa con un botón). Un ejemplo más ancho que su caja se desliza de lado dentro de ella hasta su último elemento, y la página nunca se desliza de lado. En los estados de Buttons es cada fila la que se desliza por su cuenta, hasta Disabled, con el nombre de su variante fijo encima. La dirección `?screen=components/selection/switch` dibuja solo ese ejemplo, a todo el alto de la pantalla y con las áreas seguras del dispositivo (`env(safe-area-inset-*)`), con un botón Volver que regresa a la página del componente en el ejemplo (`?doc=components/selection#demo-switch`). Una dirección con `#id` abre la página en esa sección. La página termina con Which one y Rules cuando el tablero los tiene. La galería de estados de cada pieza sigue en `?piece=Nombre`. Las páginas de Typography, Type scale, Space, Layout, Radius y Motion leen también `tokens/tokens.json` al construir el manual y muestran cada token con su nombre y su valor y un ejemplo hecho con él, en el tema en uso; un cambio de token cambia el ejemplo. Los ejemplos de Motion se activan con Mover, mueven solo `transform` y `opacity` con la duración y la curva de su token y, con movimiento reducido, no se desplazan, duran 120 ms y no rebotan. Cada ejemplo de una página del manual aparece una sola vez, en el tema en uso, dentro de un marco que lo delimita y sin el nombre del tema encima. Cambia con el botón de tema, también las pantallas que van dentro de un iframe, y sin sumar pasos al historial: la pantalla cambia de tema dentro de su documento, sin cargarse otra vez, así que Atrás sale de la página, la pantalla conserva su estado y la página no se mueve. La excepción a esa regla son las comparaciones de color: UI neutrals, Color roles y Accent palette ponen claro y oscuro lado a lado. Accent palette deja además probar un acento en un botón, un elemento elegido y un enlace, en los dos modos; la elección solo cambia esa muestra. Los ejemplos reciben el tema del marco de la página (`useTheme`, de `theme.svelte.ts`): llamar otra vez a `playgroundTheme()` crearía un estado aparte que no sigue al botón. En las páginas de reglas (Iconography, Statuses, Accessibility, Screens and order, Screen flows y Desktop screens) los mínimos de contraste de Accessibility salen de `tokens/tokens.json`. Una pantalla de ejemplo es un fixture (`ManualScreen` para el teléfono de 390 × 844, `ManualDesktop` para 1440 × 900, 1024 × 768 y 768 × 1024) dentro de un iframe del tamaño del dispositivo, encogido con un solo factor si la columna es más angosta (la proporción es siempre la del dispositivo: nunca se estira ni se recorta). El manual lleva la barra superior (`t-topbar`: la marca con su versión, la búsqueda, el tema y GitHub) y el menú lateral, la lista de contenido (`Contents`), con un enlace real por página y la actual con `aria-current="page"`; bajo 720 de ancho la barra es la compacta (`t-topbar--compact`, 56) y el menú se abre como una hoja a media altura (`Sheet`) con el botón Menú, con «Telar» por título y su botón Cerrar; arrastrada hacia arriba queda completa y hacia abajo se cierra, y cada vez abre otra vez a media altura. La página abierta va marcada y a la vista en la lista y, al elegir otra, la hoja se cierra y la nueva abre arriba. El tema es el mismo de las demás páginas (`theme.svelte.ts`, con la llave `telar-playground-theme`) y se decide en este orden: el `?theme=` de la dirección vale solo para esa vista y nunca se guarda; después, lo que la persona eligió con el botón (se guarda por dispositivo y sigue tras recargar); y, mientras no haya elección, el sistema (`prefers-color-scheme`). Pulsar el botón es una elección: se guarda y quita `theme` de la dirección. El fondo del documento es el del tema (su `--surface`), con su `color-scheme` y su `theme-color`, en cada página del manual y en `?screen=`: lo que el navegador pinta más allá del final de la página (el rebote de Safari, lo que queda bajo sus barras) nunca es el blanco del navegador. Los enlaces del manual solo llevan `&theme=` cuando la vista lo trae, para que un enlace compartido se siga leyendo en ese modo; los de los fixtures sí lo llevan siempre, porque un fixture no sigue al sistema. Los controles del manual (Menú, Buscar, el tema y la marca "Documentación") van en español, como en el canvas, a diferencia de los del resto del playground, que van en inglés. El botón dice "Usar tema oscuro" o "Usar tema claro" y muestra el icono del otro modo. Para construirlo en local, después de `npm run build`, corre `npm run build:playground`; queda en `playground-dist/`. El 720 es el punto de corte del manual y no uno del sistema (1024 y 1280); de 1024 en adelante la columna de 224 de la derecha es "En esta página". Cada página del manual la lleva (`OnThisPage`), hecha de sus propios encabezados h2 y h3 (los h3 van como `t-toc-sub`; los encabezados de los ejemplos, los estados de una galería y los marcos en un modo propio, no cuentan) con `readHeadings` de `tests/playground/manual/contents.ts`, nunca de una lista escrita a mano: cuando una página cambia sus secciones, cambia su lista. A cada encabezado sin `id` le pone uno hecho de su texto (el mismo texto, el mismo `id`, con un número si el título se repite), y la sección elegida queda en la dirección (`?doc=ruta#id`, que abre la página en esa sección). De 1024 en adelante es el riel fijo a la derecha; en todos los tamaños va además la barra con avance (`progress`) del mismo componente: sale bajo el título, se queda pegada bajo la barra superior mientras la página baja y, cuando el título se va, dice las migas de la página, desde 1024 con un enlace a la primera página de su grupo. La barra solo dice dónde va la página y no abre nada: las secciones se eligen en el riel. El riel pide al menos dos secciones; con una, la barra muestra solo su nombre, y sin secciones no sale nada. La búsqueda de la barra (el campo `t-search` con su atajo, que dice las teclas del sistema con `SearchShortcut`: ⌘K en uno de Apple, Ctrl K en cualquier otro y ninguno en una pantalla táctil; o el icono en la barra compacta) se abre con un clic o un toque, y en escritorio también con ⌘K o Ctrl+K; Escape la cierra y devuelve el foco al botón. Es la paleta de comandos que recibe un producto, `CommandPalette` (ver su sección), así que su forma, su teclado, sus recientes y su aviso (que dice «Sin resultados para» y lo que se escribió) son los del componente. Encuentra las páginas (por su título y, si la tienen, por su familia; la de Statuses, también por «Estados» y por cada estado, con su nombre o como lo escribe el código, como «En pausa» o `paused`), las piezas (el título de su galería o el nombre de su archivo, como `OptionGroup`, que abre la página que la muestra) y las secciones de cada página, que la abren en su `#id`. También ofrece tres acciones: cambiar el tema, copiar la instalación (si el navegador no deja copiar, el comando queda en un `Dialog` con su `CodeBlock`) y abrir GitHub. Sin texto muestra además los recientes y accesos a Typography, Inputs y Sheets. El índice lo arma `tests/playground/manual/search.ts`, con las secciones que `sections.ts` lee de las fuentes de las páginas y no de una lista escrita a mano, y el marco está en `ManualSearch.svelte`. Mientras una página carga, un script en el `<head>` de `tests/browser/index.html` ya pinta el fondo del tema en que abrirá (el de `?theme=`, si no el guardado en el dispositivo y si no el del sistema), para que la espera no se vea en blanco.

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
