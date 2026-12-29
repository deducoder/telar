# Tooltip

Texto emergente que explica cualquier control: aparece al lado y no dibuja ningún botón.

## Import

```js
import Tooltip from "@deducoder/telar/components/Tooltip.svelte";
```

## Use

```svelte
<Tooltip text="Lo verán todos los que tengan el enlace">
	<Button onclick={publish}>Publicar</Button>
</Tooltip>
```

El producto pone el texto y el control: un botón, un enlace, un campo. Telar muestra el texto y lo oculta. El control se queda en el lugar y con el tamaño que tendría solo.

Para un botón que solo lleva un ícono usa `IconButton`, que ya muestra su nombre.

### When it shows

Aparece cuando el puntero se queda encima medio segundo, cuando el control recibe el foco del teclado y al mantener el dedo. Un toque solo hace lo que hace el control. También aparece con el puntero sobre un control deshabilitado, pero ahí ni el teclado ni un lector de pantalla llegan siempre: lo que la persona necesita saber va escrito en la página.

No aparece mientras el menú o el panel de su control está abierto, ni sobre un diálogo que se abre desde ahí, ni al mantener un enlace que sale de la app si está `HoldMenu`: ahí sale su menú.

Cada control muestra un solo texto. Un `IconButton` que no es el control del `Tooltip` muestra su nombre, y dentro de otro `Tooltip` solo aparece el texto de adentro; los dos se oyen.

### What is heard

Un lector de pantalla oye el texto como la descripción del control, después de la que ya tenga. Si el texto dice lo mismo que el nombre, no se repite.

Lleva un solo control. Si adentro hay varios, describe al primero que se alcanza con el teclado, o a todo el grupo si están en uno, como en `RangeField` y `Stepper`; el texto aparece con cualquiera de ellos.

### Position

Sale arriba y centrado, encima de todo; se alinea solo si se sale de la pantalla y, si es más ancho que ella, usa más renglones. Una flecha señala a su control: sigue apuntando a él cuando la caja se acomoda en una orilla y cambia de lado cuando el texto sale abajo por no caber arriba. Al desplazar sigue a su control y se va cuando el control deja de verse.

### Keyboard

Escape lo oculta; dentro de un diálogo o de una hoja, el siguiente Escape es el que los cierra.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `text` | `string` | obligatorio | lo que explica del control; vacío, no aparece nada |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el control |

## Deprecated

| Name | Use instead | Removed in |
|---|---|---|
| `label` | `IconButton`, con el mismo `label` y el mismo ícono | v0.17.0 |
| `buttonClass` | `variant`, `danger` y `large` de `IconButton`; para un botón con texto, tu `Button` adentro | v0.17.0 |

## Internal pieces

- `shared/deprecated`: el aviso en desarrollo de lo que se va a quitar
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/tip`: cuándo aparece y se va el texto, y en qué lugar; la comparte con `IconButton`

## Tests

| File | Description |
|---|---|
| `tests/Tooltip.around.svelte.test.ts` | que no dibuje ningún botón, lo que oye un lector de pantalla del control que lleva adentro, y el aviso de la forma anterior (jsdom) |
| `tests/Tooltip.around.browser.test.ts` | alrededor de cada control, con puntero, teclado y dedo: cuándo aparece y se va, que se vea completo, Escape dentro de una hoja y de un diálogo, y el nombre de `IconButton` deshabilitado y en espera |
| `tests/Tooltip.inside.browser.test.ts` | lo que puede llevar adentro: otro `Tooltip`, los campos con más de un control, un `IconButton` que no es su control, un diálogo y un control que cambia; y que lo dibujado en el servidor sea lo mismo |
| `tests/Around.test.svelte` | un `Tooltip` alrededor de cada control, para `tests/Tooltip.around.svelte.test.ts` |
| `tests/Tooltip.svelte.test.ts` | la forma anterior: cuándo aparece y se va, con puntero, teclado y dedo, y que llame también los manejadores del producto (jsdom) |
| `tests/Tooltip.browser.test.ts` | la forma anterior: los tiempos de espera en el navegador |
| `tests/Tooltip.arrow.browser.test.ts` | la flecha, en un `Tooltip` y en el nombre de un `IconButton`: que señale a su control en cada orilla y de cada lado, y que se vea como una pieza con su caja en claro, oscuro y colores forzados |
| `tests/Tooltip.boxes.browser.test.ts` | que el nombre de un `IconButton` se vea entero dentro de lo que se desplaza, y que siga a su botón |
