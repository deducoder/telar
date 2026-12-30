# Select

El campo para elegir una opción de una lista cerrada, sin tenerlas todas a la vista.

## Import

```js
import Select from "@deducoder/telar/components/Select.svelte";
```

## Use

```svelte
<Select
	label="Forma de pago"
	options={[
		{ value: 'cash', label: 'Efectivo' },
		{ value: 'card', label: 'Tarjeta' },
		{ value: 'transfer', label: 'Transferencia' }
	]}
	bind:value
/>
```

Textos del producto: `label`, los nombres de las opciones y, si los lleva, `placeholder`, `help`, `optional`, `error`, `checking` y `success`, que se ven y funcionan como en `Field`.

Una vez elegida una opción ya no se puede dejar vacío. Con `optional`, la primera de la lista es `placeholder` y lo deja en `null`.

### Loose form

Con `compact` solo se ven el valor y su flecha, sin fondo, para una fila, una barra o una cabecera. `label` no se ve, pero un lector de pantalla lo dice.

- En una fila, la fila pone el nombre a la izquierda, la ayuda y el texto del error.
- En una barra o una cabecera nada lo nombra: usa opciones que se entiendan solas, como «Todos los pedidos».
- `error` la marca de inmediato con la orilla roja del campo, y su texto solo se oye. Quítalo cuando ya no aplique.
- Un valor que no cabe termina en «…» antes de la flecha, y en la lista se lee completo.

Su lista empieza donde ella; en una fila, termina donde ella. Con `align` eliges `start`, `center` o `end`. Si no cabe de ese lado cambia al otro o se recorre, siempre a 16 de la orilla.

No usa `help`, `checking`, `success` ni `submitted`.

### List

Sale la lista de Telar, en una computadora y en un teléfono, donde el navegador lo permite: cada opción con su `icon` y su `detail` en una segunda línea, y el nombre de su `group` arriba de las que van seguidas con el mismo. Es la misma aunque las opciones sean solo nombres. Donde el navegador no la dibuja sale siempre la suya, con los nombres y la razón de las deshabilitadas.

Abre hacia abajo, y hacia arriba solo si no cabe. Con más opciones de las que caben termina a la mitad de una, sin barra de desplazamiento.

Cerrado, el campo muestra el ícono de la opción elegida y nunca su segunda línea. Con `icon` lleva un ícono propio, que se queda mientras la elegida no traiga el suyo. Cada ícono es el trazo de uno de 960 unidades y lo pone el producto.

### Scrolling

La lista se cierra al desplazar la página o la caja donde está su campo, sin elegir nada. Al desplazarse dentro de ella, sigue abierta.

### Inside a layer

Dentro de una hoja o de un diálogo, Escape o un toque fuera cierran primero la lista y, la siguiente vez, la capa.

### Options that change

- Una opción con `disabled` se ve en la lista, con la razón que diga su `detail`, y no se puede elegir.
- Si se deshabilita después de elegida, sigue elegida y se envía. Al cambiarla por otra, ya no se puede volver a elegir.
- Sin ninguna opción, el campo queda apagado y dice `emptyLabel`.
- Si en `onchange` regresas el valor anterior, el campo se queda con él.
- Un `value` que no está entre las opciones se ve como sin elegir. La pieza no lo cambia hasta que alguien elige.

### Motion

Al cambiar el valor, sale el anterior y entra el nuevo, y la forma suelta pasa de un ancho al otro sin saltos. Con menos movimiento cambia de una vez.

### In a form

Con `name` lo envía su formulario, con el `value` de la opción. Con `required` y sin elegir, no se envía: el campo dice debajo lo que falta, con `error` o, sin él, con el texto del navegador, y toma el foco. Al reiniciar el formulario vuelve al valor con que empezó.

### Without JavaScript

Es la lista del navegador, con las mismas opciones, y se envía igual. Lo que alguien elige antes de que la página termine de cargar se conserva, y `onchange` lo recibe.

### Attributes

Además acepta los atributos de `<select>`, menos `value`, `multiple`, `size` y `class`. Si le pasas un evento que la pieza también usa, corren los dos: primero el suyo y luego el tuyo.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `{ value: string; label: string; detail?: string; icon?: string; disabled?: boolean; group?: string }[]` | obligatorio | lo que se puede elegir, en el orden del producto; `detail` es la segunda línea y, con `disabled`, la razón |
| `value` | `string \| null` | | el `value` de la opción elegida; enlazable, y sin ninguna es `null` |
| `label` | `string` | obligatorio | el nombre del campo; en la forma suelta solo se oye |
| `compact` | `boolean` | `false` | la forma suelta: solo el valor y su flecha |
| `align` | `'start' \| 'center' \| 'end'` | | de qué lado sale la lista de la forma suelta; sin él, al inicio, y en una fila, al final |
| `placeholder` | `string` | `'Elige una'` | lo que dice mientras no hay nada elegido |
| `emptyLabel` | `string` | `'No hay opciones'` | lo que dice cuando no tiene opciones |
| `icon` | `string` | | un ícono al inicio del campo, mientras la opción elegida no traiga el suyo |
| `small` | `boolean` | `false` | mide 32 en una computadora con ratón, para una barra de herramientas o los filtros de una tabla; en una pantalla que se toca mide lo de siempre |
| `help` | `string` | | la ayuda, debajo del campo; lo que el campo responde toma su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario; en la forma suelta, de inmediato |
| `checking` | `string` | | lo que dice mientras el producto revisa lo elegido; el producto lo quita al terminar |
| `success` | `string` | | lo que el producto comprobó; se quita al elegir otra |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: string \| null) => void` | recibe lo que se eligió, o `null` si se dejó vacío |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`
- `shared/form`: vuelve al valor inicial cuando se reinicia su formulario
- `shared/own-list`: dice si su lista está abierta y quita el fondo que el navegador le pone detrás, para que la página se siga viendo bajo la barra de Safari
- `shared/over-layer`: dice que su lista está abierta, para que se cierre antes que la capa que la contiene
- `shared/motion`: lee los tiempos y las curvas con que cambia el valor
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/Select.svelte.test.ts` | qué se elige, qué queda en el campo y cómo responde, igual que `Field` (jsdom) |
| `tests/Select.browser.test.ts` | que su formulario envíe lo elegido, diga lo que falta y vuelva al inicio |
| `tests/Select.server.test.ts` | que sin JavaScript funcione y se envíe |
| `tests/Select.list.browser.test.ts` | la lista de Telar: qué se ve de cada opción, cómo se elige, qué sale donde el navegador no la dibuja y que deje ver la página |
| `tests/Select.scroll.browser.test.ts` | que la lista se cierre al desplazar lo que lleva su campo, y no al desplazarse dentro de ella |
| `tests/Select.layer.browser.test.ts` | dentro de una hoja y de un diálogo: qué cierran Escape y un toque fuera, por dónde va Tab y cómo un dedo recorre la lista |
| `tests/Select.compact.browser.test.ts` | la forma suelta: su medida, su fondo, su nombre, un valor largo, su error y de qué lado sale su lista |
| `tests/Select.keyboard.browser.test.ts` | el teclado y lo que oye un lector de pantalla |
| `tests/Select.motion.browser.test.ts` | cómo cambia de un valor a otro, también a medio camino y con menos movimiento |
