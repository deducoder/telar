# SwipeRemove

Una tarjeta que se desliza a la izquierda para dejar ver su acción de quitar, del alto de la tarjeta y con sus esquinas, con solo el ícono del bote: cada línea de un pedido que se ajusta.

## Import

```js
import SwipeRemove from "@deducoder/telar/components/SwipeRemove.svelte";
```

## Use

```svelte
<div class="t-li-cards">
	{#each lines as line (line.id)}
		<SwipeRemove removeName="Quitar {line.name}" onremove={() => remove(line)}>
			<div class="t-li t-li--edit">{@render content(line)}</div>
		</SwipeRemove>
	{/each}
</div>
```

Texto del producto: `removeName`.

Una tarjeta que se desliza a la izquierda para dejar ver su acción de quitar (`t-swipe`): cada línea de un pedido que se ajusta (`t-li` en `t-li-cards`) va dentro, como `children`.

### Gesture

Solo un dedo o una pluma la deslizan, y solo de lado: un dedo que va hacia abajo desplaza la página. Pasada la acción la tarjeta sigue al dedo con resistencia, y a la derecha cede un poco y regresa; las demás líneas no se mueven.

Al soltarla antes de la mitad de la acción regresa; pasada esa mitad se queda abierta con el bote a la vista, y más allá de la mitad de la tarjeta se quita (`onremove`), igual que al tocar el bote. Al soltar, regresa o se abre con el resorte (`--motion-slide`, `--spring`); con menos movimiento, al momento.

Una sola queda abierta a la vez: deslizar otra o tocar fuera la regresa, y ese toque no hace nada más.

### Action

Al deslizarla, la tarjeta entera se recorre y la acción (`t-swipe-act`) crece desde la derecha en el espacio que la tarjeta deja, a 8 de ella; en reposo no se ve nada de ella. Es del alto de la tarjeta y con sus esquinas, en el color de peligro, y mide 88 cuando se queda abierta. Su ícono del bote entra chico y tenue, en medio de lo que se ve, y llega entero a los 88; al estirarse sigue en medio.

### Keyboard

La acción está en el orden del teclado: al llegarle el foco la tarjeta se abre, así que una línea que ya no se puede pedir, con su stepper deshabilitado, también se quita sin dedo.

### Remove

Al quitarse, la tarjeta termina de irse a la izquierda y la acción llena la línea con el bote en medio; luego pierde su color en su lugar y se queda su línea punteada, y solo entonces llama a `onremove`, para que el producto ponga ahí el lugar de lo quitado (`RemovedPlace` con `shape="line"` y `swiped`).

Si el producto no la quita, regresa a su lugar. Con menos movimiento, `onremove` llega al momento.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `removeName` | `string` | obligatorio | lo que oye un lector de pantalla de la acción, que solo muestra su ícono, con lo que quita: "Quitar Elemento dos" |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; la tarjeta que se desliza: una línea (`t-li`) |

## Events

| Event | Signature | Description |
|---|---|---|
| `onremove` | `() => void` | cuando la línea ya se fue, deslizada o con su bote: el producto pone ahí su lugar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee la duración del deslizamiento y del cambio de color de sus tokens, para saber cuándo la línea terminó de irse

## Tests

| File | Description |
|---|---|
| `tests/SwipeRemove.svelte.test.ts` | la tarjeta con lo que da el producto, la acción detrás como botón con solo su ícono, cuyo nombre dice qué quita, y que llama a `onremove` cuando la línea terminó de irse, y la tarjeta que se abre con el foco en la acción (jsdom) |
| `tests/SwipeRemove.browser.test.ts` | la acción, que no se ve en reposo y crece en el espacio que la tarjeta deja, con su ícono que entra chico y tenue; la resistencia pasada la acción y a la derecha; el ícono que sigue en medio de lo que se ve al estirarse y regresa con ella; la tarjeta entera que se recorre y deja ver la acción del alto de la tarjeta, con sus esquinas y solo su ícono; regresar antes de la mitad de la acción, quedarse abierta a 8 de ella y quitarse pasada la mitad de la tarjeta; quitar al tocar el bote; regresar con un toque fuera que no hace nada más o al deslizar otra; la línea que ya no se puede pedir; la página que se desplaza con un dedo que va hacia abajo; el cambio inmediato con menos movimiento; la tarjeta que se abre cuando el teclado llega a la acción y lo suelta cuando otra línea la cierra; el toque que sigue a un desplazamiento, que no se pierde; la tarjeta angosta, que se queda abierta antes de quitarse, y la tarjeta que queda bajo lo fijo de la página; la salida al quitarse, con la tarjeta fuera, la acción que llena la línea con el bote en medio y luego pierde su color con su línea punteada antes de `onremove`, al soltar o al tocar el bote; que ni el foco ni otro dedo la regresan mientras se va; la tarjeta que regresa si el producto no la quita; `onremove` al momento con menos movimiento, y el lugar de lo quitado que toma su sitio del mismo alto y en el mismo lugar |
