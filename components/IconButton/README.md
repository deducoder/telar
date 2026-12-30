# IconButton

Botón que solo lleva un ícono. Su nombre se oye en un lector de pantalla y aparece al lado.

## Import

```js
import IconButton from "@deducoder/telar/components/IconButton.svelte";
```

## Use

```svelte
<IconButton label="Copiar enlace" onclick={copy}>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
</IconButton>
```

El producto pone el texto de `label`, el ícono y lo que hace el botón. Telar pone el botón (`t-iconbtn`), su nombre y su espera. Mide 44, 48 con `large` y 40 con `small`; en una computadora con ratón, 40 y 32 con `small`.

Además acepta los atributos de `<button>`, menos `class`, `children`, `aria-label`.

### Name

`label` es obligatorio: sin él, el tipo marca el error al compilar. Es el `aria-label` del botón y el texto que aparece cuando el puntero se queda encima, cuando recibe el foco del teclado o al mantener el dedo. También aparece con el botón deshabilitado o en espera. Escape lo oculta; dentro de un diálogo o de una hoja, el siguiente Escape es el que los cierra.

Si es el control de un `Tooltip`, solo aparece el texto del `Tooltip`; el nombre se sigue oyendo.

### Links

Con `href` es un enlace (`<a>`), se ve igual y funciona sin JavaScript. Con `disabled` deja de ser un enlace: es un botón deshabilitado. Mientras espera con `busy` no lleva a su dirección.

### Waiting

Con `busy` ignora los toques desde ese instante, no envía su formulario y conserva el foco. Si la espera pasa de 300 ms, el ícono sale y entra el anillo (`t-spin`), sin cambiar de tamaño; un lector de pantalla oye que está ocupado. Si el botón puede esperar, pasa `busy` siempre, también en `false`. Apagado gana: un botón con `disabled`, o en un grupo (`fieldset`) apagado, que además espera se ve y se oye solo apagado, y muestra la espera cuando deja de estarlo.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que hace el botón: su nombre para un lector de pantalla y el texto que aparece al lado |
| `variant` | `'primary' \| 'tonal' \| 'secondary' \| 'text' \| 'float'` | `'tonal'` | su jerarquía: `primary` con relleno de acento, `tonal` con un fondo tenue, `secondary` con contorno, `text` sin fondo (`t-iconbtn--plain`) y `float` sobre el contenido |
| `danger` | `boolean` | `false` | quita o elimina algo: en el color de peligro; no va con `variant="primary"` |
| `large` | `boolean` | `false` | mide 48 en vez de 44, como el campo o el botón con texto que tenga al lado; en una computadora, 40 |
| `small` | `boolean` | `false` | mide 40 en vez de 44; en una computadora, 32. Gana sobre `large` |
| `busy` | `boolean` | | la acción espera al servidor: ignora los toques y, si pasa de 300 ms, muestra el anillo; sigue enfocable |
| `disabled` | `boolean` | `false` | no se puede usar y no responde, tampoco con `href` |
| `href` | `string` | | lleva a otra página: es un enlace, y acepta `target`, `rel` y `download` |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el ícono |

## Internal pieces

- `Tooltip`: el texto que aparece al lado
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/tip`: cuándo aparece y se va el nombre, y en qué lugar; la comparte con `Tooltip`
- `shared/wait`: cuándo se muestra la espera, después de 300 ms, y cuándo termina de salir

## Tests

| File | Description |
|---|---|
| `tests/IconButton.svelte.test.ts` | su nombre, sus clases en cada forma, el enlace, la espera y el deshabilitado (jsdom) |
| `tests/IconButton.places.browser.test.ts` | que mida y quede igual que el botón escrito a mano en cada pieza que acomoda uno, solo y dentro de un `Tooltip` |
