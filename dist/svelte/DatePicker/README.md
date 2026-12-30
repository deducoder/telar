# DatePicker

El campo para elegir un solo día: en un teléfono con el calendario del dispositivo, y en una tableta o una computadora con el de Telar.

## Import

```js
import DatePicker from "@deducoder/telar/components/DatePicker.svelte";
```

## Use

```svelte
<DatePicker label="Primer día" bind:value />
```

Textos del producto: `label` y, si los lleva, `help`, `optional` y `error`, que se ven y funcionan como en `Field`.

Un periodo lo pide `RangeField`.

### Calendar

En un teléfono abre el calendario del dispositivo y la fecha se ve con su formato. En una tableta o una computadora aparece el calendario de Telar encima del contenido, a 8 del campo y desde su borde izquierdo, sin empujar lo demás. Tocar un día lo elige, cierra el calendario y regresa el foco al campo; también uno del mes de al lado, que sale en gris.

### Position

El calendario de Telar abre debajo de su campo, o arriba si abajo no cabe. Si no cabe en ninguno de los dos, queda en la misma columna, entero y pegado a la orilla de la ventana, aunque tape parte del campo.

Dentro de una hoja, un panel o un diálogo sale encima, y lo que lo contiene no cambia de tamaño ni se desplaza.

### Scrolling

El calendario de Telar se cierra cuando una persona desplaza la página, o la caja donde está el campo, con el dedo, la rueda o el teclado. La fecha no cambia y el foco regresa al campo, sin mover la página. Si algo se mueve sin que nadie lo desplace, sigue a su campo.

### Another year

El nombre del mes lleva a otro año: al tocarlo salen 20 años, al elegir uno sus 12 meses, y al elegir el mes vuelven los días. Tocarlo otra vez regresa a los días sin cambiar nada.

Las flechas mueven lo que dice el título: un mes, un año o 20 años. Elegir un año o un mes solo cambia lo que se ve.

### Keyboard

En el calendario de Telar, las flechas mueven por día y por semana, Inicio y Fin van a los extremos de la semana, y Re Pág y Av Pág cambian de mes, o de año con Mayúsculas. Enter elige y Escape cierra sin cambiar nada.

### Limits

Un día fuera de `min` o `max` se ve y no se puede elegir. Si el producto da uno así, o el calendario del dispositivo lo deja elegir, no se cambia: al salir, el campo queda en rojo con lo que diga `invalidText`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | | `YYYY-MM-DD`; enlazable, y al vaciarse es `null` |
| `label` | `string` | obligatorio | el nombre, siempre |
| `small` | `boolean` | `false` | mide 32 en una computadora con ratón, para una barra de herramientas o los filtros de una tabla; en una pantalla que se toca mide lo de siempre |
| `help` | `string` | | la ayuda, debajo del campo; lo que el campo responde toma su lugar |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |
| `min` | `string` | | el primer día que se puede elegir, `YYYY-MM-DD` |
| `max` | `string` | | el último día que se puede elegir, `YYYY-MM-DD` |
| `invalidText` | `(why: 'min' \| 'max') => string` | | qué tiene de malo un día fuera de `min` o `max`, dicho por el producto; gana sobre `error`, y mientras tanto su formulario no sale |
| `refusedText` | `string` | `'Revisa esta fecha.'` | lo que el navegador sabe de un día que el campo no puede tomar, si `invalidText` no lo dice; en el campo no se ve |
| `name` | `string` | | el nombre con que lo envía su formulario, también sin JavaScript |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `id` | `string` | | el `id` del campo; sin él, Telar le pone uno |
| `required` | `boolean` | `false` | sin un día, su formulario no se envía |
| `disabled` | `boolean` | `false` | se ve apagado, no se puede cambiar y no se envía |
| `placeholder` | `string` | `'Elige un día'` | lo que dice el campo sin un día |
| `clearLabel` | `string` | `'Borrar'` | el nombre del botón que lo deja vacío; solo lo tiene el que lleva `optional`, al final del campo y mientras tiene un día |
| `locale` | `string` | `'es-MX'` | el idioma de los nombres de los meses y los días |
| `yearsLabel` | `string` | `'Elegir año'` | lo que hace el nombre del mes al tocarlo, para un lector de pantalla |
| `prevLabel` | `(step: 'month' \| 'year' \| 'years') => string` | `'Mes anterior'`, `'Año anterior'` o `'20 años antes'` | el nombre de la flecha izquierda, según lo que mueve: recibe `month`, `year` o `years` |
| `nextLabel` | `(step: 'month' \| 'year' \| 'years') => string` | `'Mes siguiente'`, `'Año siguiente'` o `'20 años después'` | el nombre de la flecha derecha, según lo que mueve |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/own-panel`: dice si va el calendario de Telar o el del dispositivo
- `shared/anchored`: coloca el calendario a 8 del campo, desde su borde izquierdo y hacia donde hay lugar, siempre entero en la ventana y encima de la hoja que lo contiene, y lo cierra con un toque afuera, con Escape o al desplazar la página
- `shared/dates`: lee el día y lo escribe en un idioma
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`, y no deja enviarlo mientras tanto
- `Calendar`: el mes
- `shared/range-box`: dice si es la caja de un `RangeField`, donde el día va corto y el calendario de la segunda termina en su borde derecho
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| File | Description |
|---|---|
| `tests/DatePicker.boxes.browser.test.ts` | que dentro de una hoja, un panel o un diálogo el calendario salga encima, entero y junto a su campo, sin mover ni cambiar de tamaño lo que lo contiene; que se vaya con él, y que en un navegador sin capa superior se quede dentro y se alcance entero |
| `tests/DatePicker.follow.browser.test.ts` | que el calendario abierto sobre una hoja siga a su campo cuando algo se mueve, y se cierre cuando el campo deja de verse |
| `tests/DatePicker.edge.browser.test.ts` | que donde no cabe ni abajo ni arriba el calendario salga entero, pegado a la orilla de la ventana y en la columna de su campo, sin mover lo demás; desde qué espacio cabe, y que se cierre si la ventana deja fuera su campo |
| `tests/DatePicker.places.browser.test.ts` | que el calendario se alcance entero donde no cabe, en una hoja y cerca del inicio de la página |
| `tests/DatePicker.focus.browser.test.ts` | que el foco nunca quede en el campo del navegador que va debajo, y que Tab siga dentro de la hoja |
| `tests/DatePicker.changes.browser.test.ts` | lo que pasa con el calendario abierto cuando se teclea rápido, cambia el producto, cambia la ventana o se toca fuera |
| `tests/DatePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/DatePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field`, y cómo se nombra el botón que abre el calendario y qué pasa al tocar un día, qué dice cuando no lo puede tomar y cómo se deja vacío (jsdom) |
| `tests/DatePicker.browser.test.ts` | qué calendario abre en cada dispositivo, dónde aparece, también en una hoja, cómo se cierra y cómo se elige con el teclado; y cuándo su formulario no sale y a qué campo va el foco |
| `tests/DatePicker.scroll.browser.test.ts` | que el calendario se cierre cuando una persona desplaza la página o lo que contiene el campo, sin cambiar de lado ni de fecha, y siga abierto con las teclas que mueven sus días |
