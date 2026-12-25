# Days

Campo para elegir días de la semana, con una ayuda que dice en palabras lo elegido.

## Import

```js
import Days from "@deducoder/telar/components/Days.svelte";
```

## Use

Textos del producto: `label`, `days` y `words`.

Cada día cambia entre elegido y no elegido sin tocar los demás, y se puede dejar sin ninguno: si el producto exige uno, muestra el error del campo al guardar. La ayuda dice en palabras lo elegido: tres o más días seguidos son un rango ("De lunes a viernes"), dos seguidos y los sueltos van por su nombre ("Sábado y domingo"), y la semana va de lunes a domingo sin dar la vuelta ("Lunes, martes y domingo"). Cada día mide 40 y se toca en 44.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el título del campo |
| `days` | `Day[]` | obligatorio | los siete días de lunes a domingo, cada uno `{ short, name }`: dos letras como "Lu" y el nombre completo, que se lee como nombre accesible |
| `value` | `number[]` | `[]` | enlazable; los índices de los días elegidos |
| `words` | `{ none: string; all: string; range: (from: string, to: string) => string; join: (parts: string[]) => string; }` | obligatorio | lo que dice la ayuda: `none` como "Ningún día", `all` como "Todos los días", `range(from, to)` como "de lunes a viernes" y `join(parts)`, que une las partes con comas e "y" |

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: number[]) => void`: recibe la lista nueva |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Days.svelte.test.ts` | los siete días, la selección y la frase de ayuda (jsdom) |
| `tests/Days.browser.test.ts` | el área de toque, el color de lo elegido, que quepan en una fila y que vayan centrados en un contenedor más ancho, con el título y la ayuda a la izquierda |
