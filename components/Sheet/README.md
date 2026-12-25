# Sheet

Una superficie que sube desde abajo en el teléfono, con tres zonas libres: cabecera, contenido y pie. Con ellas el producto arma una tarea, una lista de acciones o un detalle.

## Import

```js
import Sheet from "@deducoder/telar/components/Sheet.svelte";
```

## Use

Telar pone el velo, el movimiento, las dos alturas, el arrastre, el foco, que no sale de la hoja y al cerrar regresa a quien la abrió, y el cierre con Escape, tocando fuera o arrastrando. Si el contenido no cabe, se desplaza solo él; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas.

El producto pone lo demás: los botones, también el de cerrar, el formulario y cómo se acomoda cada zona. La zona que no se escribe no deja su espacio. Un título (`h1` a `h4`) en la cabecera toma la letra de Telar, y cualquier estilo del producto le gana. La hoja se arrastra también desde la cabecera.

`Sheet` es del teléfono. En tableta y computadora, para una tarea, el producto usa `Dialog`; ninguno se convierte en el otro. Desde 1024 de ancho la hoja se dibuja centrada: esa forma se quita en v0.16.0. Mientras tanto funciona igual y, en desarrollo, avisa una vez cuando se dibuja así.

Una tarea, con el formulario en el contenido y el botón que lo envía en el pie:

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

El teclado del teléfono tapa el pie, y al cerrarlo el pie sigue en su lugar. El campo en el que se escribe y el final del contenido quedan arriba del teclado, y Enter envía el formulario. Un botón que se tiene que ver mientras se escribe va en la cabecera; un campo va en el contenido o en la cabecera, no en el pie.

Sin `header`, Telar dibuja una cabecera con `title` y una X que se llama `closeLabel`. También acepta `footer`:

```svelte
<Sheet bind:open title="Horario" closeLabel="Cerrar">…</Sheet>
```

**Antes de cerrar.** `beforeclose` dice cómo quiere salir la persona: `escape`, `veil` (tocó fuera), `drag` (la arrastró) o `close` (la X o la flecha que dibuja Telar). Con `false` la hoja se queda abierta con lo escrito. Lo que cierra el producto con `open` no pasa por él, tampoco su propio botón de cerrar:

```svelte
<Sheet bind:open label="Editar elemento" beforeclose={() => !changed}>…</Sheet>
```

Para preguntar, abre un `Dialog` escrito después de la hoja. Si la persona sigue editando, el foco regresa a donde estaba.

Mientras guarda, `busy` no deja cerrar con Escape, tocando fuera ni arrastrando, y no llama a `beforeclose`. Si el servidor rechaza lo enviado, el producto muestra el error y pone el foco en su campo.

**Secciones.** Una hoja escrita dentro del contenido de otra es una sección: se ve en el mismo marco y a la misma altura, y al regresar la anterior está como estaba. Caben tres, una después de otra; una cuarta no se abre y se llama su `onclose`. `section={false}` la abre aparte.

- Cada sección trae sus zonas. Sin `header`, Telar dibuja su título y una flecha que se llama `backLabel`.
- Escape y la flecha regresan un paso y preguntan solo a la sección que se ve. Tocar fuera y arrastrar cierran la hoja completa y preguntan a cada una, de la que se ve hacia la primera; la que responde `false` las deja a todas como están.
- Si la sección tiene su propio formulario, escríbela junto al `<form>` de la hoja y no dentro de él.
- El recorte de `Upload` y la lista de `Choice` con muchas opciones también son una sección.

**Lo que no cambia de lugar:**

- La página de atrás queda quieta mientras la hoja está abierta.
- En un teléfono, a media altura, lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla.
- Con el teclado abierto la hoja no se mueve ni cambia de altura; una a media altura crece al tocar un campo y regresa al salir de él.
- En una ventana de 440 de alto o menos, como un teléfono de lado, una hoja con `header` o `footer` se abre completa y no tiene media altura: jalarla hacia abajo la cierra. `size` no cambia, y al recuperar el alto regresa a ella.
- El contenido la arrastra hacia abajo solo si está al principio, y nunca si el dedo empieza en algo que se mueve por su cuenta (`touch-action: none`), como un `CropFrame`.

**Se quita en v0.16.0:** el check (`doneLabel`, `doneName`, `doneDisabled`, `onsubmit`, `formaction` y `formmethod`), `headAction`, `subtitle` y la pregunta al cerrar (`dirty`, `discardTitle`, `discardMessage`, `discardLabel` y `keepLabel`). Mientras tanto funcionan igual y avisan una vez en desarrollo. En su lugar, usa las tres zonas, `beforeclose` y `Dialog`. Con `header` no se dibujan ni el check ni `headAction` ni `subtitle`. El check necesita `onsubmit` o `formaction`; sin ellos envía la página, y en desarrollo la hoja lo avisa.

Mientras uses el check, sus reglas son las de siempre:

- El check (`t-iconbtn--primary`) es la única acción que termina la hoja, y no hay ninguna fija abajo. `action` y `headerEnd` ya no existen: lo que iba en `action` es `doneLabel` con `onsubmit`.
- La cabecera lleva a lo más un botón a la derecha, nunca un menú.
- En una sección, regresa a la hoja con lo elegido. Su check lo nombra el producto con `doneLabel`.
- Una hoja hecha solo de switches no lleva `doneLabel`: no hay check, y cada switch aplica al tocarlo. Si mezcla switches y campos, el check de `doneLabel` guarda solo los campos.
- En una lista, la fila (`t-row t-row--open`) abre la hoja del elemento y su botón de opciones abre un `Menu`, o una `Sheet` en el teléfono, con lo demás; eliminar se confirma con un `Dialog` con `role="alertdialog"`. En una sección que es una lista, agregar otro va al final de la lista. El escenario `ItemRows` la muestra completa.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `size` | `'half' \| 'full'` | `'half'` | enlazable |
| `label` | `string` | | el nombre que oye un lector de pantalla; no se ve. Sin él, `title`. Obligatorio con `header` |
| `title` | `string` | | el título que dibuja Telar. Obligatorio sin `header` |
| `closeLabel` | `string` | | el nombre de la X. Obligatorio sin `header` |
| `subtitle` | `string` | | se quita en v0.16.0; va bajo el título |
| `backLabel` | `string` | `'Regresar'` | el nombre de la flecha de una sección |
| `section` | `boolean` | `true` escrita dentro de otra hoja, `false` si no | con una hoja abierta se muestra dentro de ella, hasta tres una después de otra; una cuarta no se abre y se llama su `onclose`; en el teléfono toma su altura y su `size` se ignora; en escritorio el panel sigue a su contenido |
| `dirty` | `boolean` | `false` | se quita en v0.16.0; pregunta antes de cerrar |
| `busy` | `boolean` | `false` | está guardando: no se cierra |
| `discardTitle` | `string` | `'¿Descartar los cambios?'` | se quita en v0.16.0 |
| `discardMessage` | `string` | `'Los cambios que no guardaste se perderán.'` | se quita en v0.16.0 |
| `discardLabel` | `string` | `'Descartar'` | se quita en v0.16.0 |
| `keepLabel` | `string` | `'Seguir editando'` | se quita en v0.16.0 |
| `doneLabel` | `string` | | se quita en v0.16.0; el verbo que termina la hoja ("Guardar", "Crear"): con él la hoja dibuja a la derecha de su cabecera, frente a la X, un botón de ícono primario con un check (`t-iconbtn t-iconbtn--primary`) cuyo nombre accesible es ese verbo |
| `doneName` | `string` | | se quita en v0.16.0; lo que oye el lector de pantalla en la palomita cuando `doneLabel` no dice qué se guarda, como «Guardar platillo»; lo visible no cambia |
| `doneDisabled` | `boolean` | `false` | se quita en v0.16.0; no hay nada que guardar: ni tocar el check ni Enter envían |
| `formaction` | `string` | | se quita en v0.16.0; a dónde va el formulario del check |
| `formmethod` | `string` | | se quita en v0.16.0; con `post` el formulario va como `multipart/form-data`: una foto del cuerpo (`Upload` con `name`) viaja con los demás campos, también sin JavaScript |
| `headAction` | `{ icon: string; label: string; onclick: () => void }` | | se quita en v0.16.0; un botón a la derecha de una cabecera sin check |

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
| `onsubmit` | `(event: SubmitEvent) => void`; se quita en v0.16.0 |

Un guardado con el check que el servidor rechaza: cuando `busy` vuelve a `false` y, un cuadro después (el producto puede poner el error justo después, como `update()` de SvelteKit), un campo del formulario lleva `aria-invalid="true"` o `t-input is-error`, la hoja o la sección se queda abierta y ese campo toma el foco; el check responde otra vez. Una hoja que abre con un campo así, como la página que el servidor devuelve tras un envío sin JavaScript, le da el foco al cargar.

## Internal props

No son API pública.

| Prop | Para |
|---|---|
| `internalHeadEnd` | `SidePanel` |
| `internalHeadStatus` | `SidePanel` |
| `internalDetail` | `SidePanel` |
| `internalHead` | `Choice`, `OneChoice`, `MultiChoice`, `Upload` y `OnThisPage`, para que no avisen ni el check ni la forma centrada de una hoja que es de Telar |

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
| `tests/Sheet.zones.browser.test.ts` | la cabecera, el contenido y el pie del producto: qué se ve en cada uno, el pie a la vista a media altura y extendida, arrastrar desde la cabecera, las secciones, el teclado del teléfono, llegar al contenido con Tab, y un gesto que toma el navegador, que deja la hoja donde estaba |
| `tests/Sheet.low.browser.test.ts` | en una ventana baja, la hoja con zonas se abre completa, sin media altura, también con una sección; sin zonas no cambia, y con lugar regresa a su altura |
| `tests/Sheet.leaving.svelte.test.ts` | lo que se quita en v0.16.0, también la forma centrada, funciona igual y avisa una vez en desarrollo, nunca en producción ni por una hoja que es de Telar (jsdom) |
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
