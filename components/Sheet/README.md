# Sheet

Una superficie que sube desde abajo en el teléfono, con tres zonas libres: cabecera, contenido y pie. Con ellas el producto arma una tarea, una lista de acciones o un detalle.

## Import

```js
import Sheet from "@deducoder/telar/components/Sheet.svelte";
```

## Use

```svelte
<Sheet bind:open label="Editar elemento">
	{#snippet header()}
		<div class="fila">
			<h2>Editar elemento</h2>
			<Button variant="text" onclick={() => (open = false)}>Cerrar</Button>
		</div>
	{/snippet}
	<form id="editar" onsubmit={save}>
		<Field label="Nombre" name="name" bind:value={name} />
	</form>
	{#snippet footer()}<Button block type="submit" form="editar">Guardar</Button>{/snippet}
</Sheet>
```

El producto pone los botones, también el de cerrar, el formulario y cómo se acomoda cada zona. La zona que no se escribe no deja su espacio. Telar pone el velo, el movimiento, las dos alturas, el arrastre, el foco y el cierre con Escape, tocando fuera o arrastrando.

`Sheet` es del teléfono. En tableta y computadora, para una tarea, el producto usa `Dialog`; ninguno se convierte en el otro.

### Head drawn by Telar

Sin `header`, Telar dibuja una cabecera con `title` y una X que se llama `closeLabel`. También acepta `footer`:

```svelte
<Sheet bind:open title="Horario" closeLabel="Cerrar">…</Sheet>
```

### Title and focus

Un título (`h1` a `h4`) en la cabecera toma la letra de Telar, y cualquier estilo del producto le gana. El foco no sale de la hoja y al cerrar regresa a quien la abrió.

### Before closing

`beforeclose` dice cómo quiere salir la persona: `escape`, `veil` (tocó fuera), `drag` (la arrastró) o `close` (la X o la flecha que dibuja Telar). Con `false` la hoja se queda abierta con lo escrito. Lo que cierra el producto con `open` no pasa por él, tampoco su propio botón de cerrar.

```svelte
<Sheet bind:open label="Editar elemento" beforeclose={() => !changed}>…</Sheet>
```

Para preguntar, abre un `Dialog` escrito después de la hoja. Si la persona sigue editando, el foco regresa a donde estaba.

### Saving

Mientras guarda, `busy` no deja cerrar con Escape, tocando fuera ni arrastrando, y no llama a `beforeclose`. Si el servidor rechaza lo enviado, el producto muestra el error y pone el foco en su campo.

### Phone keyboard

El teclado del teléfono tapa el pie, y al cerrarlo el pie sigue en su lugar. El campo en el que se escribe y el final del contenido quedan arriba del teclado, y Enter envía el formulario.

Un botón que se tiene que ver mientras se escribe va en la cabecera; un campo va en el contenido o en la cabecera, no en el pie.

Con el teclado abierto la hoja no se mueve ni cambia de altura; una a media altura crece al tocar un campo y regresa al salir de él.

### Sections

Una hoja escrita dentro del contenido de otra es una sección: se ve en el mismo marco y a la misma altura, y al regresar la anterior está como estaba. Caben tres, una después de otra; una cuarta no se abre y se llama su `onclose`. `section={false}` la abre aparte.

- Cada sección trae sus zonas. Sin `header`, Telar dibuja su título y una flecha que se llama `backLabel`.
- Escape y la flecha regresan un paso y preguntan solo a la sección que se ve. Tocar fuera y arrastrar cierran la hoja completa y preguntan a cada una, de la que se ve hacia la primera; la que responde `false` las deja a todas como están.
- Si la sección tiene su propio formulario, escríbela junto al `<form>` de la hoja y no dentro de él.
- En un teléfono, el recorte de `Upload` y la lista de `Choice` con muchas opciones también son una sección.

### Lists

En una lista, la fila (`t-row t-row--open`) abre la hoja del elemento y su botón de opciones abre un `Menu`, o una `Sheet` en el teléfono, con lo demás; eliminar se confirma con un `Dialog` con `role="alertdialog"`. En una sección que es una lista, agregar otro va al final de la lista. El escenario `ItemRows` la muestra completa.

### Scroll and height

- Si el contenido no cabe, se desplaza solo él; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas.
- La página de atrás queda quieta mientras la hoja está abierta.
- En un teléfono, a media altura, lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla.
- La hoja se arrastra también desde la cabecera. El contenido la arrastra hacia abajo solo si está al principio, y nunca si el dedo empieza en algo que se mueve por su cuenta (`touch-action: none`), como un `CropFrame`.

### Low windows

En una ventana de 440 de alto o menos, como un teléfono de lado, una hoja con `header` o `footer` se abre completa y no tiene media altura: jalarla hacia abajo la cierra. `size` no cambia, y al recuperar el alto regresa a ella.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable; si está abierta |
| `size` | `'half' \| 'full'` | `'half'` | enlazable; su altura en el teléfono, media o completa; cambia cuando la persona la arrastra o toca un campo |
| `label` | `string` | | el nombre que oye un lector de pantalla; no se ve. Sin él, `title`. Obligatorio con `header` |
| `title` | `string` | | el título que dibuja Telar. Obligatorio sin `header` |
| `closeLabel` | `string` | | el nombre de la X. Obligatorio sin `header` |
| `backLabel` | `string` | `'Regresar'` | el nombre de la flecha de una sección |
| `section` | `boolean` | | si es una sección de la hoja abierta, y se muestra dentro de ella; sin él, lo es la que está escrita dentro de otra hoja. En el teléfono toma la altura de esa hoja y su `size` se ignora |
| `busy` | `boolean` | `false` | está guardando: no se cierra |

## Snippets

| Snippet | Description |
|---|---|
| `header` | la cabecera, siempre a la vista; reemplaza la que dibuja Telar |
| `children` | obligatorio; el contenido, lo único que se desplaza |
| `footer` | el pie, siempre a la vista; el teclado del teléfono lo tapa |

## Events

| Event | Signature | Description |
|---|---|---|
| `beforeclose` | `(by: 'escape' \| 'veil' \| 'drag' \| 'close') => boolean \| void` | antes de que la persona la cierre o regrese de una sección; dice cómo lo hizo, y `false` la deja abierta |
| `onclose` | `() => void` | cuando se cerró: la cerró la persona, otra hoja que se abrió, o era una cuarta sección, que no se abre. No se llama si el producto la cierra con `open` |

## Deprecated

Mientras tanto todo funciona igual y avisa una vez en desarrollo. Con `header` no se dibujan ni el check ni `headAction` ni `subtitle`.

Desde 1024 de ancho la hoja se dibuja centrada, y el panel sigue a su contenido, también con una sección. Avisa cuando se dibuja así; en producción no avisa.

Con `doneLabel`, el verbo que termina la hoja («Guardar», «Crear»), Telar dibuja a la derecha de su cabecera, frente a la X, un botón de ícono primario con un check (`t-iconbtn t-iconbtn--primary`) cuyo nombre accesible es ese verbo. `doneName` es lo que oye un lector de pantalla cuando el verbo no dice qué se guarda, como «Guardar elemento»; lo visible no cambia. Con `doneDisabled` no hay nada que guardar: ni tocar el check ni Enter envían.

El check necesita `onsubmit` o `formaction`; sin ellos envía la página, y en desarrollo la hoja lo avisa. `formaction` es a dónde va el formulario del check. Con `formmethod` en `post` va como `multipart/form-data`: una foto del cuerpo (`Upload` con `name`) viaja con los demás campos, también sin JavaScript.

El check es la única acción que termina la hoja, y no hay ninguna fija abajo. `action` y `headerEnd` ya no existen: lo que iba en `action` es `doneLabel` con `onsubmit`. La cabecera lleva a lo más un botón a la derecha, nunca un menú; en una sin check puede ser `headAction` (`{ icon, label, onclick }`).

En una sección, el check regresa a la hoja con lo elegido. Su check lo nombra el producto con `doneLabel`. Una hoja hecha solo de switches no lleva `doneLabel`: no hay check, y cada switch aplica al tocarlo. Si mezcla switches y campos, el check de `doneLabel` guarda solo los campos.

Un guardado con el check que el servidor rechaza: cuando `busy` vuelve a `false` y, un cuadro después (el producto puede poner el error justo después, como `update()` de SvelteKit), un campo del formulario lleva `aria-invalid="true"` o `t-input is-error`, la hoja o la sección se queda abierta y ese campo toma el foco; el check responde otra vez. Una hoja con check que abre con un campo así, como la página que el servidor devuelve tras un envío sin JavaScript, le da el foco al cargar.

Con `dirty`, la hoja pregunta antes de cerrar. Los textos de esa pregunta son, por omisión, «¿Descartar los cambios?» (`discardTitle`), «Los cambios que no guardaste se perderán.» (`discardMessage`), «Descartar» (`discardLabel`) y «Seguir editando» (`keepLabel`).

| Name | Use instead | Removed in |
|---|---|---|
| la forma centrada | `Dialog` en tableta y computadora; el producto elige cuál monta | v0.16.0 |
| `doneLabel` | `header`, `children` y `footer`, con tu formulario en el contenido y su botón en la cabecera o en el pie | v0.16.0 |
| `doneName` | el `aria-label` de tu botón | v0.16.0 |
| `doneDisabled` | el `disabled` de tu botón | v0.16.0 |
| `onsubmit` | el `onsubmit` de tu formulario | v0.16.0 |
| `formaction` | el `action` de tu formulario | v0.16.0 |
| `formmethod` | el `method` de tu formulario, con `enctype="multipart/form-data"` si lleva una foto | v0.16.0 |
| `headAction` | `header`, con tu botón en ella | v0.16.0 |
| `subtitle` | `header`, con tu texto bajo el título | v0.16.0 |
| `dirty` | `beforeclose`, que con `false` deja la hoja abierta, y `Dialog` para preguntar | v0.16.0 |
| `discardTitle` | `Dialog`, con tu pregunta | v0.16.0 |
| `discardMessage` | `Dialog`, con tu pregunta | v0.16.0 |
| `discardLabel` | `Dialog`, con tu botón | v0.16.0 |
| `keepLabel` | `Dialog`, con tu botón | v0.16.0 |

## Internal props

No son API pública.

| Prop | Description |
|---|---|
| `internalHeadEnd` | `SidePanel`: el botón de modo de vista, a la derecha de la cabecera de su hoja en tableta |
| `internalHeadStatus` | `SidePanel`: el estado del detalle, primero en la línea bajo el título |
| `internalDetail` | `SidePanel`: una hoja de detalle, con 24 arriba y abajo de su contenido, que no avisa de `subtitle` ni de la forma centrada |
| `internalHead` | `OneChoice` y `MultiChoice`, para que no avisen ni el check ni la forma centrada de una hoja que es de Telar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo
- `Dialog`: la pregunta al cerrar con cambios sin guardar
- `sections`: el registro de las hojas abiertas y de las secciones que la hoja abierta muestra en su marco
- `morph`: los trazados con que la X se vuelve flecha y la flecha vuelve a ser X, en tres barras del mismo grosor
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/content-change`: saca lo anterior hacia un lado y trae lo nuevo desde el otro
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/in-sheet`: le dice a lo que está escrito dentro que está en una hoja
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa
- `shared/reach`: hace que se llegue con Tab a un contenido que se desplaza y no tiene nada que enfocar
- `shared/deprecated`: avisa en desarrollo de lo que se quita
- `shared/form`: encuentra el primer campo que el producto marcó con un error

## Tests

| File | Description |
|---|---|
| `tests/Sheet.server.test.ts` | el check desactivado dibujado en el servidor y el formulario POST como `multipart/form-data` |
| `tests/Sheet.edge.browser.test.ts` | en teléfono el contenido se ve hasta el borde de abajo y termina completo 20 arriba de él; en escritorio no cambia |
| `tests/Sheet.form.browser.test.ts` | sin JavaScript, la foto y los demás campos viajan en un solo envío; con JavaScript, `onsubmit` lee la foto del mismo formulario |
| `tests/Sheet.svelte.test.ts` | cabecera, check, cierre, secciones, teclado, `busy`, el botón del cuerpo con su propio `formaction` y un guardado que el servidor rechaza: la hoja o la sección se queda y el campo con el error toma el foco (jsdom) |
| `tests/Sheet.rejected.browser.test.ts` | un guardado que el servidor rechaza por un día o por una hora: el foco va al campo que la persona alcanza |
| `tests/Sheet.zones.browser.test.ts` | la cabecera, el contenido y el pie del producto: qué se ve en cada uno, el pie a la vista a media altura y extendida, arrastrar desde la cabecera, las secciones, el teclado del teléfono, llegar al contenido con Tab, y un gesto que toma el navegador, que deja la hoja donde estaba |
| `tests/Sheet.low.browser.test.ts` | en una ventana baja, la hoja con zonas se abre completa, sin media altura, también con una sección; sin zonas no cambia, y con lugar regresa a su altura |
| `tests/Sheet.leaving.svelte.test.ts` | lo que se quita, también la forma centrada, funciona igual y avisa una vez en desarrollo, nunca en producción ni por una hoja que es de Telar (jsdom) |
| `tests/Sheet.centered.browser.test.ts` | el aviso de que la forma centrada se quita: a 1023 no, a 1024 sí, una sola vez al cambiar el ancho con la hoja abierta, y nunca por la hoja de `Upload` ni la de `SidePanel` |
| `tests/Sheet.leave.browser.test.ts` | `beforeclose`: qué oye el producto antes de cerrar o de regresar de una sección, y que con `false` la hoja se queda donde estaba y con lo escrito, también con una pregunta encima: el campo sigue a la vista |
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
