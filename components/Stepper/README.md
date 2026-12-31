# Stepper

Control para subir o bajar un número, en sus variantes normal, chica y de campo. El chico cambia el menos por el bote de basura en su mínimo solo si recibe `onremove`; sin él, el menos se apaga como en el normal.

## Import

```js
import Stepper from "@deducoder/telar/components/Stepper.svelte";
```

## Use

```svelte
<Stepper variant="field" label="Personas" min={1} max={10} rangeText="De 1 a 10." decreaseLabel="Menos" increaseLabel="Más" bind:value />
```

Textos del producto: `decreaseLabel` e `increaseLabel`, y `maxText`. `min` y `max` los pone el producto; en el máximo el más se apaga.

### Field

En `field` el número se escribe, y `label` y `rangeText` (como "De 1 a 10.") dan el nombre y la ayuda del rango. `help`, `optional`, `error`, `checking` y `success` se ven como en `Field`: primero la respuesta, luego `rangeText` y al final `help`.

Al cambiar el número, el producto revisa de nuevo: para dar otra vez el éxito con el mismo texto, pasa antes por `checking` o quita `success`.

### Remove a line

El chico, en el mínimo, cambia "menos" por quitar (`removeLabel`) y solo emite `onremove`: quitar la línea es al instante, sin diálogo, y el producto pone `RemovedPlace` en su lugar. Una línea de pedido sin `min` empieza en 1 y quita en el mínimo.

```svelte
<Stepper variant="small" label="Elemento uno" decreaseLabel="Menos" increaseLabel="Más" bind:value onremove={remove} />
```

### Extras from zero

Para extras opcionales que empiezan en 0, pon el chico con `min={0}` dentro de una `t-line` con el nombre y el detalle del producto (como "+$12 · hasta 2"), sin precio de línea. En 0 el menos queda visible y apagado: nunca se vuelve quitar y nunca emite `onremove`.

En el máximo el más se apaga y, si el producto da `maxText`, una región `aria-live` cortés lo anuncia.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | obligatorio | enlazable; el número actual |
| `min` | `number` | `1` | el número más chico; ahí el menos se apaga o, en el chico, quita |
| `max` | `number` | `Infinity` | el número más grande; ahí el más se apaga |
| `step` | `number` | `1` | con `step` menos y más van al múltiplo anterior o siguiente (de 5 en 5) |
| `values` | `number[]` | | menos y más recorren esa lista (como `[7, 14, 30]`), cuyos extremos son el mínimo y el máximo, en lugar de `min`, `max` y `step` |
| `variant` | `'default' \| 'small' \| 'field'` | `'default'` | `default`, suelto; `small`, el chico de una línea, que puede quitarla; `field`, con forma de campo, donde el número también se escribe |
| `small` | `boolean` | `false` | con `variant="field"`, mide 32 en una computadora con ratón, para una barra de herramientas o los filtros de una tabla; en una pantalla que se toca mide lo de siempre |
| `decreaseLabel` | `string` | obligatorio | el nombre del botón de menos, que oye un lector de pantalla |
| `increaseLabel` | `string` | obligatorio | el nombre del botón de más, que oye un lector de pantalla |
| `removeLabel` | `string` | `'Quitar'` | el nombre del botón de quitar, que toma el lugar del menos; solo con `onremove` |
| `maxText` | `string` | `''` | lo que oye un lector de pantalla al llegar al máximo, como "Máximo 2"; no se ve, y en `field` no se usa |
| `label` | `string` | `''` | se dibuja sobre el control; en el chico, que vive en una línea con su nombre, solo lo oye un lector de pantalla |
| `rangeText` | `string` | `''` | sale en el máximo y, como error, con un número fuera del rango |
| `help` | `string` | | la ayuda, debajo del control; la respuesta y `rangeText` toman su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | lo que está mal, dicho por el producto; sale de inmediato |
| `checking` | `string` | | lo que dice mientras el producto revisa el número; el producto lo quita al terminar |
| `success` | `string` | | lo que el producto comprobó; se quita al cambiar el número |
| `name` | `string` | | el nombre con que su formulario envía el número, en un campo oculto; sin JavaScript, el de `variant="field"` va como se escribió, así que el servidor revisa su rango, y en los demás va el número con el que llegó, porque sus botones necesitan JavaScript |

## Events

| Event | Signature | Description |
|---|---|---|
| `onremove` | `() => void` | en el chico, al tocar quitar en el mínimo, si es mayor que 0; el número no cambia y el producto quita la línea |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/range-box`: en una caja de `RangeField`, dónde paran sus botones, si está apagado y qué dice de un número que no toma
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/StepperForm.browser.test.ts` | dentro de un formulario, el número viaja una sola vez, también en un `RangeField`: sin JavaScript, como se escribió en el campo |
| `tests/Stepper.svelte.test.ts` | las variantes, los límites (con y sin acción de quitar), los pasos, su nombre, su ayuda y sus respuestas como en `Field`, el envío sin script y que con él el número viaja una sola vez y solo si está en el rango (jsdom) |
| `tests/Stepper.browser.test.ts` | la variante chica que empieza en 0 dentro de un renglón, el envío con Enter, y dónde van su nombre y su respuesta |
