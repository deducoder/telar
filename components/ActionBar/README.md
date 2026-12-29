# ActionBar

Lo que se puede hacer con varias cosas elegidas, en una barra al pie de la pantalla.

## Import

```js
import ActionBar from "@deducoder/telar/components/ActionBar.svelte";
```

## Use

```svelte
<ActionBar
	open={chosen.length > 0}
	label="Con lo elegido"
	actions={[
		{ label: "Exportar", icon: exportIcon, onclick: exportAll },
		{ label: "Archivar", icon: archive, onclick: archiveAll },
		{ label: "Eliminar", icon: trash, onclick: removeAll }
	]}
/>
```

El producto lleva lo elegido y dice con `open` si hay algo. Escríbela siempre, después de la lista, y no dentro de un `{#if}`: así llega y se va con su movimiento, y se alcanza con el teclado al terminar la lista. Sin acciones no se dibuja.

No lleva la cuenta ni «Elegir todo»: van arriba, junto a la lista, donde se sabe cuántas hay.

### Actions

Cada acción es un verbo, con `label`, `icon` (el trazo de un ícono de 960 unidades) y `onclick`. Con `disabled` se ve apagada en su lugar, no hace nada y las demás no se mueven.

Todas miden lo mismo de ancho. Si un nombre no cabe así, cada una toma el lugar que pide el suyo; solo si ni así caben juntos se cortan con «…».

### Four or more

Hasta tres se ven todas. Con cuatro o más quedan las dos primeras y un botón que abre las demás en un `Menu`, hacia arriba. Su texto va en `moreLabel`, como "Más"; en desarrollo, la consola avisa si falta.

```svelte
<ActionBar open={chosen.length > 0} label="Con lo elegido" moreLabel="Más" {actions} />
```

Eliminar va al final y, si no se puede deshacer, pregunta antes con `Dialog`.

### Size and place

Mide 64 de alto y hasta 432 de ancho, al centro de la ventana y a 16 de sus lados. Va a 24 del fondo, o del área segura si es mayor, en la línea de la barra de pestañas; en Safari del iPhone, unos 24 arriba de su barra.

### With other bars

Dentro de `TabScreen` o `AppShell` toma el lugar de la barra de pestañas: una se va y luego llega la otra, así nunca se ven las dos, y las pestañas tampoco se alcanzan con el teclado. Escríbela en el contenido de la pantalla. En una computadora `AppShell` no tiene barra de pestañas y llega sin esperar.

Con una `SummaryBar` en la misma pantalla, el resumen queda 16 arriba, como sobre las pestañas. `BottomAction` va en el mismo lugar: no pongas las dos en una pantalla.

### What is under it

La última fila de la lista se detiene arriba de la barra, sin que el producto escriba ese espacio. En `TabScreen`, `AppShell` y `DesktopShell` lo pone su marco. En otra página se agrega al final de la página mientras la barra está a la vista, o al final de lo que se desplaza, con `scroller`:

```svelte
<div class="files" bind:this={files}>…</div>
<ActionBar open={chosen.length > 0} label="Con lo elegido" scroller={files} {actions} />
```

### Focus

Al aparecer no mueve el foco. Si se va con el foco en ella, porque su acción dejó todo sin elegir, el foco regresa a donde estaba antes de entrar. Si eso ya no existe, como una fila eliminada, va a lo más cercano que quede. Lo mismo al cerrar un `Dialog` que abrió una de sus acciones.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `{ label: string; icon: string; onclick?: () => void; disabled?: boolean }[]` | obligatorio | lo que se puede hacer, en el orden en que se ve |
| `open` | `boolean` | `false` | la muestra: suele ser que hay algo elegido |
| `label` | `string` | obligatorio | cómo la llama un lector de pantalla, como "Con lo elegido" |
| `moreLabel` | `string` | | el texto del botón que abre las demás, como "Más"; obligatorio con cuatro acciones o más |
| `scroller` | `HTMLElement` | la página | lo que se desplaza debajo de la barra, si no es la página |

## Internal pieces

- `shared/hold`: hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso en desarrollo
- `Menu`: las acciones que no se ven
- `room`: el espacio al final de lo que se desplaza
- `home`: dónde estaba el foco antes de entrar en la barra, y a dónde regresa

## Tests

| File | Description |
|---|---|
| `tests/ActionBar.browser.test.ts` | que llega y se va con lo elegido y cerrada no se alcanza; su movimiento, y sin él con menos movimiento; una, dos y tres acciones a la vista, con nombres largos a 320 y una apagada; hasta 432 al centro; su nombre y a dónde va el foco |
| `tests/ActionBar.more.browser.test.ts` | que con cuatro o más quedan dos y «Más», cómo abre las demás, una apagada adentro, el foco y el aviso de `moreLabel` |
| `tests/ActionBar.place.browser.test.ts` | que nunca se ve junto a la barra de pestañas, ni a media animación; el desvanecido, la barra de resumen y un menú de la lista; que la última fila queda a la vista en cada marco, en la página y con `scroller` |
| `tests/ActionBar.server.test.ts` | cómo la dibuja el servidor, abierta y cerrada, y que despierta en su lugar |
