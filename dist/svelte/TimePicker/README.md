# TimePicker

El campo para elegir una sola hora: en un teléfono, con el reloj del dispositivo; en una tableta o una computadora, con dos columnas que se deslizan o escribiéndola.

## Import

```js
import TimePicker from "telar/components/TimePicker.svelte";
```

## Use

Textos del producto: `label` y, si los lleva, `help`, `optional` y `error`, que se ven y funcionan como en `Field`.

De una hora a otra lo pide `RangeField`. El campo mide 176 como máximo.

En un teléfono abre el reloj del dispositivo y la hora se ve con su formato. En una tableta o una computadora aparece el panel de Telar encima del contenido, a 8 del campo y con su mismo ancho, sin empujar lo demás. Abre donde abre el de `DatePicker`, también sobre una hoja, un panel o un diálogo.

El panel tiene dos columnas, hora y minuto. Se deslizan, y lo que queda en la banda del centro es lo elegido: el campo cambia al mismo tiempo. Un número que se toca va al centro. Al pasar del último minuto, la hora avanza; al pasar de la última hora, sigue la primera, entre `min` y `max` si los hay. Con menos de cinco horas, la columna tiene principio y fin. Los minutos no pasan del límite. Con `max` antes de `min`, como `18:00` y `02:00`, el horario cruza la medianoche: se ofrecen las horas de las 18:00 a las 02:00, en ese orden, y `value` sigue siendo solo `HH:MM`, sin decir de qué día es.

También se escribe en el campo, con o sin dos puntos y con o sin am o pm: `10:15`, `1015`, `9`, `5:20 pm`. En 12 horas, una sin am ni pm conserva el de la hora anterior. El panel la muestra mientras se escribe, y es la hora elegida al salir del campo o con Enter. En una tableta que se toca no sale el teclado de la pantalla, que taparía el panel; con un teclado de teclas se escribe igual.

Lo escrito que no es una hora, que no cabe entre `min` y `max` o cuyo minuto no se ofrece se queda en el campo para corregirlo y no cambia `value`: al salir, o con Enter, el campo dice por qué («Los minutos van de 15 en 15»), y su formulario no se envía, tampoco si lo envía el producto mientras se escribe. Igual con una hora así que dé el producto.

Con `optional`, un botón al final del campo lo deja vacío mientras tiene una hora.

Con el campo vacío, el panel se abre en la hora actual y el campo sigue vacío hasta mover una columna o tocar un número. Tocar fuera, Tab, Escape y Enter cierran el panel y conservan lo elegido. Con el teclado, la flecha hacia abajo abre el panel desde el campo; dentro, las flechas de arriba y abajo mueven una fila, Re Pág y Av Pág cinco, Inicio y Fin van a los extremos y las de los lados cambian de columna.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string \| null` | | `HH:MM`, de 00:00 a 23:59; enlazable, y al vaciarse es `null`. También lee `HH:MM:SS` sin sus segundos, y `value` no cambia hasta que la persona elige otra; otro texto deja el campo vacío y avisa en desarrollo |
| `label` | `string` | obligatorio | el nombre, siempre |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `submitted` | `boolean` | `false` | con él sale el error; el producto lo activa al enviar |
| `step` | `1 \| 5 \| 10 \| 15 \| 20 \| 30` | `1` | cada cuántos minutos se puede elegir (1, 5, 10, 15, 20 o 30), contados desde la hora en punto |
| `min` | `string` | | la primera hora que se puede elegir, `HH:MM` |
| `max` | `string` | | la última hora que se puede elegir, `HH:MM`; antes de `min`, el horario cruza la medianoche |
| `invalidText` | `(why: 'format' \| 'min' \| 'max' \| 'step') => string` | | lo que dice de una hora que no toma: no es una hora, va antes de `min`, después de `max` o su minuto no se ofrece; gana a `error`. Sin él lo dice Telar: «Los minutos van de 15 en 15»; recibe la razón (`format`, `min`, `max` o `step`) |
| `hourCycle` | `12 \| 24` | `24` | cómo se ve la hora; no cambia su `value`, y en un teléfono la muestra el dispositivo a su manera |
| `name` | `string` | | el nombre con que la envía su formulario, también sin JavaScript |
| `form` | `string` | | el `id` de su formulario, si no está dentro |
| `id` | `string` | | |
| `required` | `boolean` | `false` | |
| `disabled` | `boolean` | `false` | |
| `placeholder` | `string` | `'Elige una hora'` | lo que dice el campo sin una hora |
| `clearLabel` | `string` | `'Borrar'` | el nombre del botón que lo deja vacío, que solo lleva uno con `optional` |
| `hourLabel` | `string` | `'Hora'` | el nombre de la columna de la hora |
| `minuteLabel` | `string` | `'Minuto'` | el nombre de la columna de los minutos |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: el panel sobre el contenido, junto a su campo: dónde va, cuándo se ve y qué lo cierra
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`, y no deja enviarlo mientras tanto
- `shared/own-panel`: dice si el panel es el de Telar o el del dispositivo
- `shared/range-box`: dice si es la caja de un `RangeField`, donde en un teléfono no lleva el botón que la vacía
- `shared/deprecated`: avisa una vez, en desarrollo, de un `value` que no es una hora
- `shared/times`: lee, escribe y limita una hora
- `shared/form`: olvida lo escrito cuando su formulario se reinicia
- `FieldFrame`: el nombre, la ayuda y la respuesta
- `TimeColumns`: las columnas de la hora y el minuto

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TimePicker.server.test.ts` | lo que dibuja el servidor, que funciona sin JavaScript |
| `tests/TimePicker.svelte.test.ts` | el nombre, la ayuda, lo opcional y el error, iguales a los de `Field`, y qué dice de una hora del producto que no se ofrece (jsdom) |
| `tests/TimePicker.browser.test.ts` | que en un teléfono el toque llegue entero al reloj del dispositivo, y lo que mide el campo |
| `tests/TimePicker.panel.browser.test.ts` | dónde aparece el panel, también sobre una hoja, un panel lateral y un diálogo, cómo se abre y se cierra, y que el campo cambie con sus columnas |
| `tests/TimePicker.typing.browser.test.ts` | qué horas escritas toma, cómo quedan, cómo las sigue el panel y qué dice de las que no toma |
| `tests/TimePicker.clear.browser.test.ts` | que uno opcional se deje vacío con su botón, que solo está mientras tiene algo |
