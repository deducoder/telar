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

`Sheet` es del teléfono. En tableta y computadora, para una tarea, el producto usa `Dialog`; para el detalle de un elemento, `Dialog` en tableta y `SidePanel` en computadora. Ninguno se convierte en otro, y en una ventana ancha la hoja sigue anclada abajo, de lado a lado.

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

Una hoja hecha solo de switches no lleva botón de guardar: cada switch aplica al tocarlo. Si mezcla switches y campos, el botón guarda solo los campos.

### Phone keyboard

El teclado del teléfono tapa el pie, y al cerrarlo el pie sigue en su lugar. El campo en el que se escribe y el final del contenido quedan arriba del teclado, y Enter envía el formulario.

Enter usa el primer botón que envía ese formulario: si el tuyo va en el pie, un botón con `formaction` escrito antes, como el que elimina, va en otro formulario, para que Enter no elimine.

Un botón que se tiene que ver mientras se escribe va en la cabecera; un campo va en el contenido o en la cabecera, no en el pie.

Con el teclado abierto la hoja no se mueve ni cambia de altura; una a media altura crece al tocar un campo y regresa al salir de él.

### Sections

Una hoja escrita dentro del contenido de otra es una sección: se ve en el mismo marco y a la misma altura, y al regresar la anterior está como estaba. Caben tres, una después de otra; una cuarta no se abre y se llama su `onclose`. `section={false}` la abre aparte.

- Cada sección trae sus zonas. Sin `header`, Telar dibuja su título y una flecha que se llama `backLabel`.
- Escape y la flecha regresan un paso y preguntan solo a la sección que se ve. Tocar fuera y arrastrar cierran la hoja completa y preguntan a cada una, de la que se ve hacia la primera; la que responde `false` las deja a todas como están.
- Si la sección tiene su propio formulario, escríbela junto al `<form>` de la hoja y no dentro de él.
- En un teléfono, el encuadre de `FileUpload` y la lista de `Choice` con muchas opciones también son una sección.

### Lists

En una lista, la fila (`t-row t-row--open`) abre la hoja del elemento y su botón de opciones abre un `Menu`, o una `Sheet` en el teléfono, con lo demás; eliminar se confirma con un `Dialog` con `role="alertdialog"`. En una sección que es una lista, agregar otro va al final de la lista. El escenario `ItemRows` la muestra completa.

### Scroll and height

- Si el contenido no cabe, se desplaza solo él; cuando no tiene nada que enfocar, se llega a él con Tab y se mueve con las flechas.
- La página de atrás queda quieta mientras la hoja está abierta.
- En un teléfono, a media altura, lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla.
- La hoja se arrastra desde el asa y la cabecera, con el dedo, un lápiz o el ratón. Arrastrarla desde la cabecera no selecciona su texto; lo que se escribe en un campo de la cabecera sí se selecciona. El contenido la arrastra hacia abajo solo con el dedo o un lápiz y si está al principio; con el ratón se selecciona su texto. Tampoco la arrastra un dedo que empieza en algo que se mueve por su cuenta (`touch-action: none`), como un `CropFrame`.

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

## Internal props

No son API pública. Ningún componente de Telar las usa.

| Prop | Description |
|---|---|
| `internalHeadEnd` | lo que va a la derecha de la cabecera |
| `internalHeadStatus` | el estado del detalle, en la línea bajo el título |
| `internalDetail` | una hoja de detalle, con 24 arriba y abajo de su contenido |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa y su velo
- `sections`: el registro de las hojas abiertas y de las secciones que la hoja abierta muestra en su marco
- `morph`: los trazados con que la X se vuelve flecha y la flecha vuelve a ser X, en tres barras del mismo grosor
- `shared/sheet-drag`: decide qué pasa al soltar un arrastre
- `shared/content-change`: saca lo anterior hacia un lado y trae lo nuevo desde el otro
- `shared/motion`: lee las duraciones y los tokens de movimiento
- `shared/in-sheet`: le dice a lo que está escrito dentro que está en una hoja
- `shared/own-list`: deja que un dedo recorra la lista abierta de un `select` sin mover la hoja
- `shared/focusable`: lo que se alcanza con el teclado dentro de la capa
- `shared/reach`: hace que se llegue con Tab a un contenido que se desplaza y no tiene nada que enfocar

## Tests

| File | Description |
|---|---|
| `tests/Sheet.edge.browser.test.ts` | el contenido se ve hasta el borde de abajo y termina completo 20 arriba de él, también en una ventana ancha |
| `tests/Sheet.form.browser.test.ts` | el formulario del producto en el contenido: sin JavaScript, la foto y los demás campos viajan en un solo envío; con JavaScript, su `onsubmit` lee la foto del mismo formulario |
| `tests/Sheet.svelte.test.ts` | cabecera, cierre, secciones, teclado y `busy` (jsdom) |
| `tests/Sheet.rejected.browser.test.ts` | un guardado que el servidor rechaza por un día o por una hora: el foco que pone el producto en el campo se queda ahí cuando la hoja deja de estar ocupada |
| `tests/Sheet.zones.browser.test.ts` | la cabecera, el contenido y el pie del producto: qué se ve en cada uno, el pie a la vista a media altura y extendida, arrastrar desde la cabecera, las secciones, el teclado del teléfono, llegar al contenido con Tab, y un gesto que toma el navegador, que deja la hoja donde estaba |
| `tests/Sheet.low.browser.test.ts` | en una ventana baja, la hoja con zonas se abre completa, sin media altura, también con una sección; sin zonas no cambia, y con lugar regresa a su altura |
| `tests/Sheet.leaving.svelte.test.ts` | que la hoja no avisa nada: ni con la cabecera de Telar ni con zonas, a ningún ancho, ni la que abre un `Choice` (jsdom) |
| `tests/Sheet.wide.browser.test.ts` | en una ventana ancha, la misma hoja: anclada abajo y de lado a lado desde 1023 hasta 1440, a dos tercios o completa, arrastrada con el mouse desde la cabecera y nunca desde el contenido, y también cuando la ventana cambia de ancho, o de alto mientras se escribe |
| `tests/Sheet.leave.browser.test.ts` | `beforeclose`: qué oye el producto antes de cerrar o de regresar de una sección, y que con `false` la hoja se queda donde estaba y con lo escrito, también con una pregunta encima: el campo sigue a la vista |
| `tests/Sheet.browser.test.ts` | superficie, gestos táctiles, alto en una ventana ancha, y el formulario del producto con su botón en la cabecera, también mientras guarda |
| `tests/Sheet.content.browser.test.ts` | el contenido que se va sale antes de que entre el nuevo, el título y la línea de abajo en secuencia, un toque a medio camino y menos movimiento; la tercera sección entra y se va como la segunda, a la misma altura |
| `tests/Sheet.icon.browser.test.ts` | la X se vuelve flecha y la flecha X sin deformarse, y cada una termina como su icono de Material Symbols |
| `tests/morph.test.ts` | los trazados de `morph`: los extremos son los iconos de `tokens.json` y en medio hay tres barras del mismo grosor |
| `tests/Sheet.action.browser.test.ts` | lo que va a la derecha de la cabecera de Telar aparece y se va con una transición corta, y un botón deshabilitado sigue tenue mientras aparece o se va |
| `tests/Sheet.formaction.browser.test.ts` | en una sección, un botón del formulario con su propio `formaction` envía a su dirección y no guarda |
| `tests/Sheet.grow.browser.test.ts` | el cambio de tamaño con recorte |
| `tests/Sheet.motion.browser.test.ts` | entrada, salida, rebote y menos movimiento |
| `tests/Sheet.section.browser.test.ts` | una sección dentro de la hoja: mismo lugar y altura al entrar y al regresar, y el botón que la termina; una hoja escrita dentro de otra es una sección sin pedirlo, y abierta desde la segunda sección va después de ella; hasta tres secciones, y una cuarta no se abre ni cierra otra; las escritas en una hoja que abre con ellas, como en su dirección, quedan abiertas y regresan una por una |
| `tests/Sheet.keep.browser.test.ts` | la hoja conserva contenido, escrito, desplazamiento y foco mientras se muestra una sección; una sección abierta sin teclado enfoca su primera fila sin anillo hasta la primera tecla, y con el teclado lo muestra desde que abre |
| `tests/Sheet.back.browser.test.ts` | regresar un paso con la flecha y Escape, hasta tres secciones, `busy` y cierre en orden; tocar el velo cierra la hoja completa desde una, dos o tres secciones, pregunta antes si ella o una sección tienen cambios sin guardar y no cierra mientras guarda |
| `tests/Sheet.drag.browser.test.ts` | una sección toma la altura de su hoja; arrastrarla hacia abajo a media altura cierra la hoja desde cualquier sección, y pregunta antes si ella o una sección tienen cambios sin guardar; extendida la baja a media altura; con el ratón, arrastrarla desde la cabecera no selecciona texto y la mueve también la segunda vez o con texto ya seleccionado, y el contenido, los campos y los botones siguen como siempre |
| `tests/Sheet.stage.browser.test.ts` | alturas media y extendida en teléfono, y arrastre |
| `tests/Sheet.half.browser.test.ts` | desplazar el contenido de una hoja a media altura, con el dedo o el ratón, no la extiende; el tirador sí; tocar un campo, también el que una sección enfocó, la extiende y salir de él le devuelve su altura, salvo que la mano la haya cambiado; un foco por código o un control sin teclado no la mueve; abrir una sección con un toque no le da el foco a su campo de texto, con el teclado sí; al dejar el campo, la hoja suelta el espacio del teclado sin esperar a que se cierre y el campo no salta |
| `tests/Sheet.rest.browser.test.ts` | en teléfono, la hoja a media altura en reposo llega al borde de abajo de la pantalla sin `transform`: al abrirla, al volver de extendida, al regresar de un arrastre, con una sección abierta, al abrirla otra vez y con una animación sin fin del producto; mientras sube, lo último fijo y quieto en el borde de abajo tiene el color de la hoja |
| `tests/Sheet.keyboard.browser.test.ts` | con el teclado del teléfono la hoja de media altura se extiende, y la extendida y la sección no cambian de lugar ni de altura, la cabecera se ve, solo el cuerpo se desplaza para mostrar el campo en el que se escribe, un toque da el foco sin desplazar la vista, el toque en el campo con el foco, y en uno que abre su propio panel, es del navegador y un dedo fuera del cuerpo no mueve nada |
| `tests/Sheet.keep-editing.browser.test.ts` | al elegir «Seguir editando» en la pregunta del producto (al jalar la hoja o con Escape) el foco regresa al campo en el que se escribía y, con la flecha, a ella; lo escrito sigue en la hoja, en una sección y en una tercera sección; sin campo escrito la hoja queda como estaba |
| `tests/SwitchesSheet.browser.test.ts` | una hoja hecha solo de switches |
