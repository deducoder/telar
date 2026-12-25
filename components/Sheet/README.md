# Sheet

Hoja que sube desde abajo en el teléfono y es un panel centrado de 560 desde 1024 de ancho. Tiene un título, un cuerpo y, si el producto lo pide, un check en la cabecera que lo envía como formulario.

Mientras está abierta, la página de atrás queda quieta, también en el iPhone y con el teclado abierto, y al cerrarla queda donde estaba. Eso lo hace `Layer` para toda capa.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `size` | `'half' \| 'full'` | `'half'` | enlazable |
| `title` | `string` | obligatorio | |
| `subtitle` | `string` | | |
| `closeLabel` | `string` | obligatorio | |
| `backLabel` | `string` | `'Regresar'` | |
| `section` | `boolean` | `true` escrita dentro de otra hoja, `false` si no | con una hoja abierta se muestra dentro de ella, hasta tres una después de otra; una cuarta no se abre y se llama su `onclose`; en el teléfono toma su altura y su `size` se ignora; en escritorio el panel sigue a su contenido |
| `dirty` | `boolean` | `false` | |
| `busy` | `boolean` | `false` | |
| `discardTitle` | `string` | `'¿Descartar los cambios?'` | |
| `discardMessage` | `string` | `'Los cambios que no guardaste se perderán.'` | |
| `discardLabel` | `string` | `'Descartar'` | |
| `keepLabel` | `string` | `'Seguir editando'` | |
| `doneLabel` | `string` | | |
| `doneName` | `string` | | lo que oye el lector de pantalla en la palomita cuando `doneLabel` no dice qué se guarda, como «Guardar platillo»; lo visible no cambia |
| `doneDisabled` | `boolean` | `false` | |
| `formaction` | `string` | | |
| `formmethod` | `string` | | con `post` el formulario va como `multipart/form-data`: una foto del cuerpo (`Upload` con `name`) viaja con los demás campos, también sin JavaScript |
| `headAction` | `{ icon: string; label: string; onclick: () => void }` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |
| `actions` | la zona baja: lo último del contenido, se desplaza con él y no queda fija; acepta varias acciones |

## Events

| Evento | Firma |
|---|---|
| `onclose` | `() => void` |
| `onsubmit` | `(event: SubmitEvent) => void` |

Un guardado que el servidor rechaza: cuando `busy` vuelve a `false` y, un cuadro después (el producto puede poner el error justo después, como `update()` de SvelteKit), un campo del formulario lleva `aria-invalid="true"` o `t-input is-error`, la hoja o la sección se queda abierta y ese campo toma el foco; el check responde otra vez. Una hoja que abre con un campo así, como la página que el servidor devuelve tras un envío sin JavaScript, le da el foco al cargar.

## Internal props

No son API pública.

| Prop | Para |
|---|---|
| `internalHeadEnd` | `SidePanel` |
| `internalHeadStatus` | `SidePanel` |
| `internalDetail` | `SidePanel` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo
- `Dialog`: la pregunta al cerrar con cambios sin guardar
- `sections`: el registro de las hojas abiertas y de las secciones que la hoja abierta muestra en su marco
- `morph`: los trazados con que la X se vuelve flecha y la flecha vuelve a ser X, en tres barras del mismo grosor
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/content-change`: saca lo anterior hacia un lado y trae lo nuevo desde el otro
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa
- `shared/form`: encuentra el primer campo que el producto marcó con un error

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Sheet.server.test.ts` | el check desactivado dibujado en el servidor y el formulario POST como `multipart/form-data` |
| `tests/Sheet.edge.browser.test.ts` | en teléfono el contenido se ve hasta el borde de abajo y termina completo 20 arriba de él; en escritorio no cambia |
| `tests/Sheet.form.browser.test.ts` | sin JavaScript, la foto y los demás campos viajan en un solo envío; con JavaScript, `onsubmit` lee la foto del mismo formulario |
| `tests/Sheet.svelte.test.ts` | cabecera, check, cierre, secciones, teclado, `busy`, el botón del cuerpo con su propio `formaction` y un guardado que el servidor rechaza: la hoja o la sección se queda y el campo con el error toma el foco (jsdom) |
| `tests/Sheet.rejected.browser.test.ts` | un guardado que el servidor rechaza por un día o por una hora: el foco va al campo que la persona alcanza |
| `tests/Sheet.browser.test.ts` | superficie, gestos táctiles, alto en escritorio, check y acción de cabecera |
| `tests/Sheet.content.browser.test.ts` | el contenido que se va sale antes de que entre el nuevo, título y subtítulo en secuencia, un toque a medio camino y menos movimiento; la tercera sección entra y se va como la segunda, a la misma altura |
| `tests/Sheet.icon.browser.test.ts` | la X se vuelve flecha y la flecha X sin deformarse, y cada una termina como su icono de Material Symbols |
| `tests/morph.test.ts` | los trazados de `morph`: los extremos son los iconos de `tokens.json` y en medio hay tres barras del mismo grosor |
| `tests/Sheet.action.browser.test.ts` | la acción de arriba a la derecha aparece y se va con una transición corta, la que permanece no se mueve y una deshabilitada sigue tenue mientras aparece o se va |
| `tests/Sheet.actions.browser.test.ts` | la zona baja: al final del contenido y en el orden del producto, se desplaza con él, y la de una sección mientras se muestra; en una sección, un botón con su propio `formaction` envía a su dirección y no guarda |
| `tests/Sheet.grow.browser.test.ts` | el cambio de tamaño con recorte |
| `tests/Sheet.motion.browser.test.ts` | entrada, salida, rebote y menos movimiento |
| `tests/Sheet.section.browser.test.ts` | una sección dentro de la hoja: mismo lugar y altura al entrar y al regresar, y su check; una hoja escrita dentro de otra es una sección sin pedirlo, y abierta desde la segunda sección va después de ella; hasta tres secciones, y una cuarta no se abre ni cierra otra; las escritas en una hoja que abre con ellas, como en su dirección, quedan abiertas y regresan una por una |
| `tests/Sheet.keep.browser.test.ts` | la hoja conserva contenido, escrito, desplazamiento y foco mientras se muestra una sección; una sección abierta sin teclado enfoca su primera fila sin anillo hasta la primera tecla, y con el teclado lo muestra desde que abre |
| `tests/Sheet.back.browser.test.ts` | regresar un paso con la flecha y Escape, hasta tres secciones, `dirty`, `busy` y cierre en orden; tocar el velo cierra la hoja completa desde una, dos o tres secciones, pregunta antes si ella o una sección tienen cambios sin guardar y no cierra mientras guarda |
| `tests/Sheet.drag.browser.test.ts` | una sección toma la altura de su hoja; arrastrarla hacia abajo a media altura cierra la hoja desde cualquier sección, y pregunta antes si ella o una sección tienen cambios sin guardar; extendida la baja a media altura |
| `tests/Sheet.stage.browser.test.ts` | alturas media y extendida en teléfono, y arrastre |
| `tests/Sheet.half.browser.test.ts` | desplazar el contenido de una hoja a media altura, con el dedo o el ratón, no la extiende; el tirador sí; tocar un campo, también el que una sección enfocó, la extiende y salir de él le devuelve su altura, salvo que la mano la haya cambiado; un foco por código o un control sin teclado no la mueve; abrir una sección con un toque no le da el foco a su campo de texto, con el teclado sí; al dejar el campo, la hoja suelta el espacio del teclado sin esperar a que se cierre y el campo no salta |
| `tests/Sheet.rest.browser.test.ts` | en teléfono, la hoja a media altura en reposo llega al borde de abajo de la pantalla sin `transform`: al abrirla, al volver de extendida, al regresar de un arrastre, con una sección abierta, al abrirla otra vez y con una animación sin fin del producto; mientras sube, lo último fijo y quieto en el borde de abajo tiene el color de la hoja |
| `tests/Sheet.keyboard.browser.test.ts` | con el teclado del teléfono la hoja de media altura se extiende, y la extendida y la sección no cambian de lugar ni de altura, la cabecera se ve, solo el cuerpo se desplaza para mostrar el campo en el que se escribe, un toque da el foco sin desplazar la vista, el toque en el campo con el foco, y en uno que abre su propio panel, es del navegador y un dedo fuera del cuerpo no mueve nada |
| `tests/Sheet.keep-editing.browser.test.ts` | al elegir «Seguir editando» en el aviso de descartar (al jalar la hoja, con la flecha o con Escape) el último campo de texto en el que se escribió en la pantalla visible toma el foco dentro del mismo clic, para que el teléfono abra el teclado, y se ve; si los cambios sin guardar están solo en una pantalla anterior, o también en ella, la hoja regresa a la pantalla más cercana con un campo escrito (la visible primero), conserva lo escrito y le da el foco, también desde una tercera sección; sin campo escrito la hoja queda como estaba |
| `tests/SwitchesSheet.browser.test.ts` | una hoja hecha solo de switches |
