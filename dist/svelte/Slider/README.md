# Slider

Un valor, o un rango, que se elige deslizando un círculo por una barra. Es para lo que se elige por sentido, no por número exacto.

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

### A range

Con `range` lleva dos círculos, para lo que está entre un inicio y un fin. Nunca se cruzan, y `minGap` pide una distancia mínima; con una lista, son lugares. `startLabel` y `endLabel` son el nombre de cada uno para un lector de pantalla.

```svelte
<Slider range label="Precio" max={2000} step={50} type="money" decimals={0} startLabel="Desde" endLabel="Hasta" bind:start bind:end />
```

Tocar la barra mueve el círculo más cercano.

### Its value in words

`type`, `decimals` y `currency` escriben el número como en `Field`. Un monto lleva los decimales de su moneda; con `decimals={0}` va sin ellos. Para lo demás está `valueText`, como «45 min». Un lector de pantalla oye lo mismo que se lee.

### Where its value is

Va junto al nombre, donde el dedo no lo tapa. Si no hay un nombre arriba, con `valuePlace="thumb"` va sobre el círculo, siempre a la vista y sin salirse de la barra; `label` solo se oye. Un rango no lo lleva ahí.

### With buttons

`buttons` pone menos a la izquierda y más a la derecha, para ir poco a poco. Un toque avanza un salto, o la décima parte de la barra con `step="any"`; al mantenerlo presionado sigue, y `onchange` avisa al soltar. En el límite se apaga. Un rango no los lleva.

### Marks, origin and ends

`marks` pone un punto en cada salto, hasta 100, o solo donde diga su lista, con un texto debajo si lo lleva:

```svelte
<Slider label="Avance" step={5} type="percent" marks={[0, 25, { value: 50, label: 'La mitad' }, 75, 100]} bind:value />
```

`origin` dice de dónde sale el color, para más y menos, como el 0 entre -50 y 50; un rango no lo lleva. `startText` y `endText` dicen qué significa cada extremo cuando el número no basta.

### Size

Con `size="small"` el círculo mide 16 y la barra 4, en lugar de 24 y 8, y sus botones 32. El dedo siempre tiene 44.

### In a form

Con `name` su valor viaja en el formulario; en un rango cada extremo lleva el suyo, `startName` y `endName`. Con una lista viaja el valor y no su lugar. Deshabilitado no se envía, y al reiniciar el formulario regresa a donde empezó.

Sin JavaScript se ve el control del navegador, y una lista se elige en un `select`. Lo que alguien mueva antes de que la página termine de cargar se conserva.

### Out of its limits

Un valor fuera de `min` y `max` se dibuja en el límite más cercano, y uno que no está en `values`, en el primero. En desarrollo la consola lo avisa.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | qué se elige |
| `value` | `number \| string` | el primero | enlazable; lo elegido |
| `range` | `boolean` | `false` | dos círculos, para un inicio y un fin |
| `start` | `number \| string` | el primero | enlazable; en un rango, el inicio |
| `end` | `number \| string` | el último | enlazable; en un rango, el fin |
| `minGap` | `number` | `0` | en un rango, lo menos que hay entre los dos; con una lista, en lugares |
| `startLabel` | `string` | | obligatorio con `range`: lo que se oye en el primer círculo |
| `endLabel` | `string` | | obligatorio con `range`: lo que se oye en el segundo |
| `separator` | `string` | `'a'` | en un rango, la palabra entre los dos valores |
| `min` | `number` | `0` | lo menos que puede ser |
| `max` | `number` | `100` | lo más que puede ser |
| `step` | `number \| 'any'` | `1` | cada cuánto se detiene; con `any`, donde se suelte |
| `values` | `(number \| string \| { value, label? })[]` | | los valores que recorre, en lugar de `min`, `max` y `step` |
| `marks` | `boolean \| (number \| string \| { value, label? })[]` | `false` | un punto en cada salto, o solo en esos valores, con su texto debajo o sin él |
| `origin` | `number \| string` | | de dónde sale el color, en lugar del inicio |
| `startText` | `string` | | qué significa el inicio de la barra |
| `endText` | `string` | | qué significa el final |
| `type` | `'number' \| 'money' \| 'percent'` | `'number'` | cómo se escribe el número |
| `decimals` | `number` | | cuántos decimales se leen |
| `currency` | `string` | `'MXN'` | la moneda de un monto |
| `valueText` | `(value) => string` | | las palabras del valor, como «45 min» |
| `valuePlace` | `'label' \| 'thumb'` | `'label'` | dónde se lee el valor: junto al nombre, o sobre el círculo y sin nombre a la vista |
| `buttons` | `boolean` | `false` | los botones de menos y más, a los lados de la barra |
| `decreaseLabel` | `string` | `'Menos'` | lo que se oye en el de menos |
| `increaseLabel` | `string` | `'Más'` | lo que se oye en el de más |
| `size` | `'small' \| 'default'` | `'default'` | 16 o 24 de círculo |
| `help` | `string` | | la ayuda, debajo de la barra |
| `error` | `string` | | qué está mal; sale de inmediato, en el lugar de la ayuda |
| `name` | `string` | | con qué nombre se envía |
| `startName` | `string` | | en un rango, el nombre con que se envía el inicio |
| `endName` | `string` | | en un rango, el del fin |
| `disabled` | `boolean` | `false` | se ve pero no se mueve |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value) => void`, o `(start, end) => void` en un rango | al soltarlo en otro valor, o con cada flecha del teclado |

## Internal pieces

- `shared/form`: vuelve al valor inicial cuando se reinicia su formulario
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa en desarrollo de un valor fuera de sus límites
- `shared/number`: escribe el número como `Field`
- `FieldFrame`: la ayuda y el error

## Tests

| File | Description |
|---|---|
| `tests/Slider.svelte.test.ts` | cómo escribe su valor; su ayuda o su error; que un botón llega al siguiente lugar, también con una lista o con decimales; y cuándo no hay marcas (jsdom) |
| `tests/Slider.browser.test.ts` | cómo se ve; que se detiene en cada salto y sin ellos se queda donde se suelta; que el círculo y el color se mueven a la vez; el teclado, su anillo y lo que se oye; que sigue al producto; sus límites; desactivado, y que Safari no le pone nada suyo |
| `tests/Slider.buttons.browser.test.ts` | con botones: que un toque avanza un salto, que siguen al mantenerlos y se apagan en el límite; cuándo se entera el producto; el teclado y lo que se oye |
| `tests/Slider.marks.browser.test.ts` | las marcas, en cada salto o donde dice el producto, y su color bajo el de la barra; el color desde un origen, y los textos de los extremos |
| `tests/Slider.range.browser.test.ts` | con dos círculos: que nunca se cruzan y guardan su distancia, con el puntero y con el teclado; que se separan si están en el mismo lugar; que se mueve el más cercano; lo que se oye, y que con el dedo la página se sigue desplazando |
| `tests/Slider.server.test.ts` | en un formulario, con JavaScript y sin él: que cada valor viaja una vez, el de una lista también, que deshabilitado no viaja y que regresa al reiniciar; lo que dibuja el servidor y lo que se movió antes de cargar |
| `tests/Slider.sheet.browser.test.ts` | dentro de una hoja: que al moverlo de lado la hoja se queda en su lugar, y que con el dedo hacia abajo se cierra |
| `tests/Slider.small.browser.test.ts` | las medidas del chico y de sus botones, y los 44 que toca el dedo en los dos tamaños |
| `tests/Slider.thumb.browser.test.ts` | con el valor sobre el círculo: que lo sigue también en el camino, que no se sale de la barra en los extremos, a 320 y con un texto largo, y que el nombre solo se oye |
| `tests/Slider.values.browser.test.ts` | con una lista: que recorre solo sus valores, a la misma distancia; que da el valor y no su lugar; sus nombres, y un valor que no está en ella |
