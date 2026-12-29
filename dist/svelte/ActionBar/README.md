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

Eliminar va al final y, si no se puede deshacer, pregunta antes con `Dialog`.

### Size and place

Mide 64 de alto y hasta 432 de ancho, al centro de la ventana y a 16 de sus lados. Va a 24 del fondo, o del área segura si es mayor, en la línea de la barra de pestañas; en Safari del iPhone, unos 24 arriba de su barra.

### Focus

Al aparecer no mueve el foco. Si se va con el foco en ella, porque su acción dejó todo sin elegir, el foco regresa a donde estaba antes de entrar. Si eso ya no existe, como una fila eliminada, va a lo más cercano que quede. Lo mismo al cerrar un `Dialog` que abrió una de sus acciones.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `actions` | `{ label: string; icon: string; onclick?: () => void; disabled?: boolean }[]` | obligatorio | lo que se puede hacer, en el orden en que se ve |
| `open` | `boolean` | `false` | la muestra: suele ser que hay algo elegido |
| `label` | `string` | obligatorio | cómo la llama un lector de pantalla, como "Con lo elegido" |

## Internal pieces

- `shared/hold`: hace que el iPhone muestre el estado presionado
- `home`: dónde estaba el foco antes de entrar en la barra, y a dónde regresa

## Tests

| File | Description |
|---|---|
| `tests/ActionBar.browser.test.ts` | que llega y se va con lo elegido y cerrada no se alcanza; su movimiento, y sin él con menos movimiento; una, dos y tres acciones a la vista, con nombres largos a 320 y una apagada; hasta 432 al centro; su nombre y a dónde va el foco |
| `tests/ActionBar.server.test.ts` | cómo la dibuja el servidor, abierta y cerrada, y que despierta en su lugar |
