# Popover

Caja que sale de un botón, con lo que el producto quiera adentro, sin tapar la página.

## Import

```js
import Popover from "@deducoder/telar/components/Popover.svelte";
```

## Use

```svelte
<Popover label="Filtros" triggerClass="t-btn t-btn--secondary">
	{#snippet trigger()}Filtros{/snippet}
	<Switch label="En existencia" bind:checked={stock} />
	<Switch label="Agotados" bind:checked={sold} />
</Popover>
```

El producto pone `label`, lo que se ve en el botón (`trigger`) y el contenido. Telar pone la caja, su flecha, su lugar, el foco y cuándo se cierra.

Se abre al tocar su botón, nunca al pasar el puntero, y otro toque la cierra. No lleva velo: lo que está detrás se puede seguir usando. Al usar algo de adentro sigue abierta; el producto la cierra con `open`.

### Name

`label` es el nombre de la caja en un lector de pantalla y no se ve. Si el botón solo lleva un ícono, también es el nombre del botón; con un texto, el botón se llama como su texto.

### Content

La caja toma el ancho de su contenido, entre 220 y 320. Un texto en `<p>` va en muted. Los `Switch` y los `Checkbox` escritos uno tras otro van en filas de 44 con su línea. Un desglose se escribe con `<dl>`: cada `<dt>` con su `<dd>`, y el total con la clase `is-total` en los dos.

### Header and footer

`header` y `footer` quedan siempre a la vista; solo se desplaza el contenido. La zona que no se escribe no deja espacio. En `header` van un título (`<h3>`) y, si hace falta, un `IconButton` que la cierra. En `footer` va el botón que guarda, dentro de `t-decide`.

### Position

Sale a 8 de su botón. `side` dice de qué lado y `align` con qué parte del botón se alinea. Si no cabe de ese lado, sale del otro. Deja siempre 16 a los lados de la ventana, y se recorre lo necesario para no cruzarlos.

La flecha señala el centro de su botón también cuando la caja se recorre. Si el botón es más ancho que la caja, como una fila, señala el centro de lo que comparten.

Si no cabe entera de ningún lado, sale del que tiene más lugar y su contenido se desplaza por dentro, sin mover la página. En una ventana tan baja que no queda lugar para leerla, se pone encima de su botón, sin flecha.

### Scrolling

Se cierra cuando una persona desplaza la página, o la caja en la que está su botón, con el dedo, la rueda o el teclado. No la cierran su propio contenido, un cambio de tamaño, un acercamiento con dos dedos ni lo que el navegador mueve solo. Con el teclado del teléfono abierto para un campo de la caja, sigue abierta.

Con `keepOnScroll` sigue abierta: se mueve con su botón, aunque una parte salga de la ventana, y se cierra cuando el botón deja de verse, también bajo una barra fija. Igual si `beforeclose` responde `false`.

El lado y el alto se eligen al abrirla y no cambian al desplazar. Solo se eligen otra vez si cambia el lugar: la ventana, el giro del teléfono, un teclado, su contenido, `side` o `align`.

Dentro de algo que se desplaza o que la cortaría, como una hoja, se dibuja encima de esa caja y también sigue a su botón.

### Rows

Con `t-dl-row` o `t-row` en `triggerClass`, toda la fila es el botón. Se ve y mide igual que una fila sin `Popover`, en `List`, en `t-dl` y en `t-stack`, y mientras está abierta se queda presionada.

```svelte
<div class="t-dl">
	<Popover label="Detalle del total" triggerClass="t-dl-row">
		{#snippet trigger()}Total<span class="v">$540</span>{/snippet}
		<p>Incluye el envío.</p>
	</Popover>
</div>
```

### Focus and closing

Al abrir, el foco va al primer control del contenido, o a la caja si no hay ninguno, sin mover la página.

Escape y un toque afuera la cierran, y el foco regresa a su botón. Un dedo cuenta como toque al levantarse: si desplaza, no lo es. Si se tocó un campo, el foco se queda en ese campo. Salir de la caja con Tab cuenta como un toque afuera, y el foco sigue hacia donde iba.

Dentro de una hoja o de un diálogo, Escape cierra solo la caja; el siguiente los cierra. Un menú, un calendario, una lista o un diálogo que se abre desde la caja no la cierra, y se cierra antes que ella.

Solo hay una abierta a la vez: al abrir otra, la primera se cierra sin preguntar a `beforeclose`. No cierra a la que la contiene ni a la que quedó debajo de un diálogo.

### Motion

La superficie y el movimiento son los de `Menu`: llega entera en 200 ms, bajando 8 desde su botón, y se va en 150. Con menos movimiento solo aparece y desaparece.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | cómo llama un lector de pantalla a la caja, y a su botón si solo lleva un ícono; no se ve |
| `open` | `boolean` | `false` | enlazable; si está abierta |
| `triggerClass` | `string` | `''` | las clases del botón que la abre, como `t-btn t-btn--secondary`; con `t-dl-row` o `t-row`, toda la fila es el botón |
| `side` | `'bottom' \| 'top'` | `'bottom'` | de qué lado del botón sale; si no cabe, sale del otro |
| `align` | `'end' \| 'start' \| 'center'` | `'end'` | con qué parte del botón se alinea: su final, su inicio o su centro |
| `keepOnScroll` | `boolean` | `false` | sigue abierta, junto a su botón, al desplazar la página |

## Snippets

| Snippet | Description |
|---|---|
| `trigger` | obligatorio; lo que se ve dentro del botón: un texto, un ícono o el contenido de una fila |
| `children` | obligatorio; el contenido, que se desplaza si no cabe |
| `header` | la cabecera, siempre a la vista |
| `footer` | el pie, siempre a la vista |

## Events

| Event | Signature | Description |
|---|---|---|
| `beforeclose` | `(by: 'escape' \| 'outside' \| 'scroll') => boolean \| void` | antes de cerrarla con Escape, con un toque afuera o al desplazar, una vez por gesto; con `false` sigue abierta |

## Internal pieces

- `Layer`: dice si se usa el teclado y si hay una hoja o un diálogo encima de la caja
- `shared/anchored`: coloca la caja junto a su botón, dice dónde va la flecha y la cierra con un toque afuera o con Escape; también distingue lo que desplaza una persona de lo que mueve el navegador
- `shared/floor`: dice si el teclado del teléfono está abierto
- `shared/focusable`: encuentra el primer control del contenido
- `shared/over-layer`: cierra primero lo que se abrió dentro de la caja
- `shared/in-list`: si es una fila de `List`, para ir en su propio elemento de la lista
- `shared/reach`: deja que el teclado llegue al contenido que se desplaza
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Own.test.svelte` | un `Popover` de un producto, para las pruebas del servidor y de su botón |
| `tests/Popover.svelte.test.ts` | el nombre de su botón con texto y lo que dice a un lector de pantalla (jsdom) |
| `tests/Popover.server.test.ts` | lo que dibuja el servidor, abierta desde el principio o no, y que el navegador lo tome sin avisos |
| `tests/Popover.browser.test.ts` | que aparezca como un menú, sus lados, su flecha, su tamaño y lo que queda a la vista al desplazarse |
| `tests/Popover.scroll.browser.test.ts` | que se cierre cuando una persona desplaza y no por otra cosa; abierta, que conserve su lado, su alto y su distancia al desplazar la página o lo que la contiene, y los elija de nuevo si cambia su lugar |
| `tests/Popover.close.browser.test.ts` | el foco, qué la cierra y qué no, dentro de una hoja o un diálogo, y lo que se abre dentro de ella |
| `tests/Popover.rows.browser.test.ts` | que una fila se vea y mida igual que una sin `Popover`, y se abra en cualquier punto |
