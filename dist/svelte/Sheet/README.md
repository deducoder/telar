# Sheet

Hoja que sube desde abajo en el teléfono y es un panel centrado de 560 desde 1024 de ancho. Tiene un título, un cuerpo y, si el producto lo pide, un check en la cabecera que lo envía como formulario.

Mientras está abierta, la página de atrás queda quieta, también en el iPhone y con el teclado abierto, y al cerrarla queda donde estaba. Eso lo hace `Layer` para toda capa.

## Import

```js
import Sheet from "telar/components/Sheet.svelte";
```

## Use

Textos del producto: `title`, `closeLabel`, `doneLabel` y `subtitle`. Con `busy` el check deja de responder al instante, al tocarlo o con Enter, y no se envía una segunda vez; si el guardado pasa de 300 ms, como en `Button`, el check pasa al indicador de ocupado (`aria-busy`). Con `doneDisabled` el check es un círculo gris con el ícono atenuado y ni tocarlo ni Enter en un campo de una línea envían, con `onsubmit` o con `formaction`; lleva `aria-disabled` y no `disabled`, así que sigue enfocable, y vuelve a funcionar cuando el producto la quita. Solo apaga el check: los demás botones de envío del cuerpo, también los que tienen su propio `formaction`, envían como siempre, y cerrar, regresar, el velo, el arrastre y Escape no cambian. Sirve igual en una sección. Se aplica cuando corre el script: lo que dibuja el servidor, y una página sin JavaScript, tienen el check habilitado y envían. El check es la única acción que termina la hoja, y no hay ninguna fija abajo: el cuerpo no reserva espacio para ella. El check necesita `onsubmit` o `formaction`: sin ninguno de los dos envía la página con un GET nativo (en desarrollo la hoja lo avisa en la consola). El cuerpo y el check son un solo formulario (sin caja propia): Enter en un campo de una línea lo envía igual que tocar el check. Con `onsubmit` la hoja cancela el envío nativo y lo llama; sin él, el envío es el nativo, con `formaction` y `formmethod` para el que no usa script. La cabecera lleva a lo más un botón a la derecha, nunca un menú: las demás acciones del elemento viven en el menú de su fila (ver "Una lista de elementos"). Una hoja sin check, como la de consulta de un detalle, puede poner ahí una sola acción sobre lo que muestra (por ejemplo Compartir) con `headAction`: `{ icon, label, onclick }`, donde `icon` es el trazo de un icono de 960 unidades y `label` su nombre accesible (texto del producto). Se pinta como la X (`t-iconbtn`, `type="button"`, así que nunca envía un formulario), en la hoja y en la sección, en teléfono y en escritorio. Con `doneLabel` a la derecha solo está el check. Con `busy` no responde y lleva `aria-disabled`, como la X. Recibe datos y no un snippet para que sea siempre un solo botón.

Las acciones sobre todo lo que la hoja muestra, como Eliminar, van al final del contenido. Terminar la hoja es solo del check.

Migración: `action` y `headerEnd` ya no existen. Lo que iba en `action` (un `t-btn--primary` a todo el ancho, abajo) ahora es `doneLabel` más `onsubmit`; lo que iba en `headerEnd` se va de la hoja: sus acciones pasan al menú de la fila del elemento o al cuerpo; solo en una hoja sin check, una acción sobre lo que muestra puede ir en la cabecera con `headAction`.

Se mueve como dicta la tabla Movement de 05b Sheets, con los valores de los tokens de movimiento: sube desde abajo en 400 ms, baja en 200 ms, una sección entra por la derecha en 400 ms mientras la hoja se hace a un lado, crecer usa los mismos 400 ms (una hoja de escritorio o una sección que cambia de alto tiene ya su caja nueva y un recorte, `clip-path`, descubre el tamaño: desde el borde de abajo si está pegada a él y desde el centro si está centrada; el alto nunca se anima), y una hoja soltada antes del punto de cierre regresa en 400 ms con `--spring` (un rebote de 3 %), mientras que jalarla hacia arriba se mueve solo una cuarta parte del dedo, y con menos movimiento todo es un fundido de 120 ms. En desktop el panel centrado aparece con un fundido y sube 8 px en 200 ms, y se va por el mismo camino, más rápido: baja 8 px mientras se desvanece en 150 ms con `--ease-in`, igual que su velo. La hoja y la hoja de acciones del teléfono salen en 260 ms (`--motion-exit`) con `--ease-exit`, que sigue acelerando y sale más rápido de lo que entra, y lo hacen desde donde quedaron si se soltaron lejos; una sección que sale lo hace en 200 ms con `--ease-in`: arranca despacio y acelera. El diálogo y la paleta de comandos se mueven así en cualquier pantalla, y la hoja de acciones en móvil se mueve como la hoja. Dentro de la hoja, al entrar a una sección o regresar, el contenido que se va sale con `--motion-fast` antes de que entre el nuevo con `--motion-base`, sin cambiar el tamaño del texto; el subtítulo entra `--motion-stagger` después del título; la X se vuelve flecha y la flecha X en tres barras del mismo grosor y al terminar es su icono de Material Symbols; y la acción de la cabecera aparece o se va con un fundido y una escala corta, o se queda donde está. Nada de esto se reproduce al abrir la hoja, un toque lo corta y deja la hoja en el último estado pedido, y con menos movimiento solo hay fundido, sin desplazamientos ni cambios de forma.

En un teléfono, una hoja a media altura en reposo va desde su borde de arriba hasta el borde de abajo de la pantalla, sin `transform`, y la barra inferior de Safari en el iPhone toma su color, como con una hoja extendida. Mientras algo la mueve (un dedo, crecer, una sección que la hace a un lado o cerrarse) es la caja de una hoja extendida bajada con `transform`, que en la pantalla se ve igual, y al terminar de moverse vuelve a su lugar en reposo; mientras es esa caja, su cuerpo deja abajo el espacio de lo que la pantalla oculta y lo lleva también como `scroll-padding`, así que lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla. Con el teclado abierto conserva esa caja.

Una hoja escrita dentro del contenido de otra es una sección sin pasar `section`: abierta como hoja aparte cerraría la hoja donde vive, y a sí misma con ella (`section={false}` la abre aparte). Al regresar de una sección se vuelve a la anterior tal como estaba. Al pedir una cuarta, las tres siguen como estaban, su `open` vuelve a `false` y en desarrollo la consola lo avisa. El marco de recorte de `Upload` y la lista de `MultiChoice` y `OneChoice` con más de seis opciones también son una sección: ponlos en la hoja o, a lo más, en su segunda sección. Una sección que se abre junto con la hoja de abajo, como cuando la página carga en su dirección, se dibuja encima de ella como una capa propia; lo que se abre desde esa sección, como el marco de recorte de `Upload`, va encima de ella también, a lo ancho de la pantalla, y al cerrarse vuelve a ella.

Una hoja con `section` regresa con una flecha (`arrow_back`) en lugar de la X, y su nombre accesible es `backLabel`. Su check lo nombra el producto con `doneLabel` (por ejemplo "Listo"; Telar no trae ese texto): al tocarlo la sección regresa a la hoja con lo elegido o escrito, sin necesitar `onsubmit` (si lo hay, se llama antes de regresar), y el check de la hoja de abajo guarda todo. Si `onsubmit` de la sección pone `busy`, regresa cuando termina de guardar. Un botón de la sección con su propio `formaction`, como Eliminar, envía los campos de la sección a esa dirección, igual que en la hoja. El envío de una hoja nunca llega a un formulario que la contiene (la hoja de abajo o un formulario de la página): cada hoja envía solo lo suyo. Con una hoja debajo, en el teléfono ocupa la misma altura y el mismo lugar que la hoja de la que sale, media o extendida; entra desde la derecha sin que cambien la altura ni el velo, y al regresar la hoja sigue a la altura en que estaba. La flecha y Escape regresan un paso; tocar el velo cierra la hoja completa con sus secciones, como jalarla hacia abajo: pregunta antes si ella o una sección tienen cambios sin guardar y no cierra mientras alguna guarda. La hoja llama su `onclose` y después las secciones el suyo, de la más honda a la primera.

En un teléfono, al abrir, cambiar o cerrar el teclado, la hoja extendida o a media altura, y una sección sobre ella, no cambian de lugar ni de altura, y su cabecera se ve completa. Lo que tapa el teclado se mide con `visualViewport` contra la pantalla más alta vista con la hoja abierta, porque Safari también reduce `innerHeight` y desplaza la vista. Más de 150 tapados es el teclado; menos es la barra del navegador, y con ella la hoja y su velo siguen el borde inferior de la pantalla visible en las dos direcciones: hacia arriba cuando la barra aparece y hacia abajo cuando la pantalla visible termina más abajo que el layout. Con el teclado abierto, el cuerpo de la hoja deja abajo el lugar que tapa el teclado y solo él se desplaza, suave y lo justo, para que el campo en el que se escribe se vea completo entre la cabecera y el teclado, también al pasar a otro campo con las flechas del teclado. Para que la página de atrás no se vea moverse, un toque en un campo sin foco le da el foco sin que el navegador desplace la vista (el cuerpo sale de la vista ese momento y vuelve en el siguiente cuadro); un toque en el campo que ya tiene el foco es del navegador, para que el cursor se mueva. Mientras el teclado está abierto, un dedo que se mueve fuera del cuerpo no mueve nada. Una sección abierta desde la página, sin hoja debajo, sube su borde inferior lo que tapa el teclado, sin bajar nunca del layout.

Arrastrar el cuerpo de la hoja hacia abajo la baja, salvo cuando el dedo empieza sobre algo que se mueve por su cuenta (lo que lleva `touch-action: none`, como la imagen de un `CropFrame`): ese arrastre es de la pieza y la hoja no lo sigue, tampoco si un segundo dedo cae fuera de ella.

Con `busy` (la acción de la hoja está guardando) no cierra: la X lleva `aria-disabled` y ni ella, ni Escape, ni el velo, ni el arrastre cierran hasta que termine. La pregunta de `dirty` usa `discardTitle`, `discardMessage`, `discardLabel` y `keepLabel`, que el producto puede cambiar.

Una hoja hecha solo de switches no lleva `doneLabel`: no hay check, cada switch aplica al tocar, se cierra con la X y una `t-help` dice "Los cambios se aplican al tocar." (texto del producto). Si mezcla switches y campos, los switches siguen aplicando al tocar y el check de `doneLabel` guarda solo los campos: el producto no cuenta un switch como cambio sin guardar en `dirty`.

Una lista de elementos con su hoja (05b Sheets, "Options live in the row" y "Where each action goes"): es una composición que Telar permite y el producto arma, y el escenario `ItemRows` la muestra completa. La fila es `t-row t-row--open` (ver las piezas CSS): tocarla abre de inmediato la hoja para editar el elemento, con la X, el título y el check `doneLabel` arriba; la hoja de edición no lleva menú. Lo demás que se puede hacer con el elemento (Duplicar, Compartir, Ocultar y, al final y separada, Eliminar como `danger`) va en el menú de su fila, que es un `ActionSheet` con `triggerClass="t-iconbtn t-iconbtn--plain"`: en el teléfono abre la hoja de acciones y en escritorio un `Menu`. Eliminar no actúa al elegirlo: el producto abre un `Dialog` con `role="alertdialog"` para confirmar. Dentro de una hoja no se abre una hoja de acciones. Cuando el contenido de una sección es una lista, agregar otro va al final de la lista, como un botón `t-btn--secondary t-btn--small t-btn--block` con icono (por ejemplo "Agregar opción"), y nunca en la cabecera de la sección, que solo lleva la flecha y el check. En este punto el canvas se contradice: 04 Lists pone el + de agregar arriba a la derecha de la cabeza de la lista, y 05b Sheets lo pone al final de la lista; Telar sigue 05b Sheets, que es la regla de la cabecera con un solo botón.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `size` | `'half' \| 'full'` | `'half'` | enlazable |
| `label` | `string` | | el nombre que oye un lector de pantalla; no se ve. Sin él, `title`. Obligatorio con `header` |
| `title` | `string` | | el título que dibuja Telar. Obligatorio sin `header` |
| `closeLabel` | `string` | | el nombre de la X. Obligatorio sin `header` |
| `subtitle` | `string` | | va bajo el título |
| `backLabel` | `string` | `'Regresar'` | |
| `section` | `boolean` | `true` escrita dentro de otra hoja, `false` si no | con una hoja abierta se muestra dentro de ella, hasta tres una después de otra; una cuarta no se abre y se llama su `onclose`; en el teléfono toma su altura y su `size` se ignora; en escritorio el panel sigue a su contenido |
| `dirty` | `boolean` | `false` | con `dirty` pregunta antes de cerrar |
| `busy` | `boolean` | `false` | la hoja está guardando |
| `discardTitle` | `string` | `'¿Descartar los cambios?'` | |
| `discardMessage` | `string` | `'Los cambios que no guardaste se perderán.'` | |
| `discardLabel` | `string` | `'Descartar'` | |
| `keepLabel` | `string` | `'Seguir editando'` | |
| `doneLabel` | `string` | | el verbo que termina la hoja ("Guardar", "Crear"): con él la hoja dibuja a la derecha de su cabecera, frente a la X, un botón de ícono primario con un check (`t-iconbtn t-iconbtn--primary`) cuyo nombre accesible es ese verbo |
| `doneName` | `string` | | lo que oye el lector de pantalla en la palomita cuando `doneLabel` no dice qué se guarda, como «Guardar platillo»; lo visible no cambia |
| `doneDisabled` | `boolean` | `false` | para cuando no hay nada que guardar |
| `formaction` | `string` | | |
| `formmethod` | `string` | | con `post` el formulario va como `multipart/form-data`: una foto del cuerpo (`Upload` con `name`) viaja con los demás campos, también sin JavaScript |
| `headAction` | `{ icon: string; label: string; onclick: () => void }` | | |

## Snippets

| Snippet | |
|---|---|
| `header` | la cabecera, siempre a la vista; reemplaza la que dibuja Telar |
| `children` | obligatorio; el contenido, lo único que se desplaza |
| `footer` | el pie, siempre a la vista; el teclado del teléfono lo tapa |

## Events

| Evento | Firma |
|---|---|
| `beforeclose` | `(by: 'escape' \| 'veil' \| 'drag' \| 'close') => boolean \| void` |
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
| `internalHead` | `Choice`, `OneChoice`, `MultiChoice` y `Upload`, para que el check de Telar no avise |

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
- `shared/reach`: hace que se llegue con Tab a un contenido que se desplaza y no tiene nada que enfocar
- `shared/deprecated`: avisa en desarrollo de lo que se quita
- `shared/form`: encuentra el primer campo que el producto marcó con un error

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Sheet.server.test.ts` | el check desactivado dibujado en el servidor y el formulario POST como `multipart/form-data` |
| `tests/Sheet.edge.browser.test.ts` | en teléfono el contenido se ve hasta el borde de abajo y termina completo 20 arriba de él; en escritorio no cambia |
| `tests/Sheet.form.browser.test.ts` | sin JavaScript, la foto y los demás campos viajan en un solo envío; con JavaScript, `onsubmit` lee la foto del mismo formulario |
| `tests/Sheet.svelte.test.ts` | cabecera, check, cierre, secciones, teclado, `busy`, el botón del cuerpo con su propio `formaction` y un guardado que el servidor rechaza: la hoja o la sección se queda y el campo con el error toma el foco (jsdom) |
| `tests/Sheet.rejected.browser.test.ts` | un guardado que el servidor rechaza por un día o por una hora: el foco va al campo que la persona alcanza |
| `tests/Sheet.zones.browser.test.ts` | la cabecera, el contenido y el pie del producto: qué se ve en cada uno, el pie a la vista a media altura y extendida, arrastrar desde la cabecera, las secciones, el teclado del teléfono y llegar al contenido con Tab |
| `tests/Sheet.types.test.ts` | los tipos: con `header` se pide `label` y no se acepta nada de la cabecera de Telar |
| `tests/Sheet.leaving.svelte.test.ts` | lo que se quita en v0.16.0 funciona igual y avisa una vez en desarrollo, y nunca en producción (jsdom) |
| `tests/Sheet.leave.browser.test.ts` | `beforeclose`: qué oye el producto antes de cerrar o de regresar de una sección, y que con `false` la hoja se queda donde estaba y con lo escrito |
| `tests/Sheet.browser.test.ts` | superficie, gestos táctiles, alto en escritorio, check y acción de cabecera |
| `tests/Sheet.content.browser.test.ts` | el contenido que se va sale antes de que entre el nuevo, título y subtítulo en secuencia, un toque a medio camino y menos movimiento; la tercera sección entra y se va como la segunda, a la misma altura |
| `tests/Sheet.icon.browser.test.ts` | la X se vuelve flecha y la flecha X sin deformarse, y cada una termina como su icono de Material Symbols |
| `tests/morph.test.ts` | los trazados de `morph`: los extremos son los iconos de `tokens.json` y en medio hay tres barras del mismo grosor |
| `tests/Sheet.action.browser.test.ts` | la acción de arriba a la derecha aparece y se va con una transición corta, la que permanece no se mueve y una deshabilitada sigue tenue mientras aparece o se va |
| `tests/Sheet.formaction.browser.test.ts` | en una sección, un botón con su propio `formaction` envía a su dirección y no guarda |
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
