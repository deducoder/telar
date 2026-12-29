# Slider

Un valor que se elige deslizando un círculo por una barra. Es para lo que se elige por sentido, no por número exacto.

## Import

```js
import Slider from "@deducoder/telar/components/Slider.svelte";
```

## Use

```svelte
<Slider label="Duración" min={15} max={120} step={15} valueText={(value) => `${value} min`} bind:value />
```

El valor se lee siempre, junto al nombre, y cambia mientras se desliza. `onchange` avisa una sola vez, al soltar: es el momento de guardarlo.

Si importa el número exacto, usa `Stepper` o `Field`.

### How it stops

Se detiene en cada salto (`step`). Con `step="any"` se queda donde se suelta, y `decimals` dice cuántos decimales se leen, también en `valueText`: el valor los trae todos.

### Only some values

`values` es la lista de lo que se puede elegir, en lugar de `min`, `max` y `step`. Van a la misma distancia, aunque los números no lo estén, y el producto recibe el valor, no su lugar. Uno puede llevar su nombre, que es lo que se lee:

```svelte
<Slider label="Tamaño del texto" values={[{ value: 's', label: 'Chico' }, { value: 'm', label: 'Normal' }]} bind:value />
```

### Its value in words

`type`, `decimals` y `currency` escriben el número como en `Field`. Un monto lleva los decimales de su moneda; con `decimals={0}` va sin ellos. Para lo demás está `valueText`, como «45 min». Un lector de pantalla oye lo mismo que se lee.

### Out of its limits

Un valor fuera de `min` y `max` se dibuja en el límite más cercano, y uno que no está en `values`, en el primero. En desarrollo la consola lo avisa.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | qué se elige |
| `value` | `number \| string` | el primero | enlazable; lo elegido |
| `min` | `number` | `0` | lo menos que puede ser |
| `max` | `number` | `100` | lo más que puede ser |
| `step` | `number \| 'any'` | `1` | cada cuánto se detiene; con `any`, donde se suelte |
| `values` | `(number \| string \| { value, label? })[]` | | los valores que recorre, en lugar de `min`, `max` y `step` |
| `type` | `'number' \| 'money' \| 'percent'` | `'number'` | cómo se escribe el número |
| `decimals` | `number` | | cuántos decimales se leen |
| `currency` | `string` | `'MXN'` | la moneda de un monto |
| `valueText` | `(value) => string` | | las palabras del valor, como «45 min» |
| `help` | `string` | | la ayuda, debajo de la barra |
| `error` | `string` | | qué está mal; sale de inmediato, en el lugar de la ayuda |
| `disabled` | `boolean` | `false` | se ve pero no se mueve |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value) => void` | al soltarlo en otro valor, o con cada flecha del teclado |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa en desarrollo de un valor fuera de sus límites
- `shared/number`: escribe el número como `Field`
- `FieldFrame`: la ayuda y el error

## Tests

| File | Description |
|---|---|
| `tests/Slider.browser.test.ts` | cómo se ve y cómo escribe su valor; que se detiene en cada salto y sin ellos se queda donde se suelta; que el círculo y el color se mueven a la vez; el teclado, su anillo y lo que se oye; que sigue al producto; sus límites; desactivado, y que Safari no le pone nada suyo |
| `tests/Slider.values.browser.test.ts` | con una lista: que recorre solo sus valores, a la misma distancia; que da el valor y no su lugar; sus nombres, y un valor que no está en ella |
