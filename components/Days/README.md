# Days

Campo para elegir días de la semana, con una ayuda que dice en palabras lo elegido.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `days` | `Day[]` | obligatorio | |
| `value` | `number[]` | `[]` | enlazable |
| `words` | `{ none: string; all: string; range: (from: string, to: string) => string; join: (parts: string[]) => string; }` | obligatorio | |

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: number[]) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Days.svelte.test.ts` | los siete días, la selección y la frase de ayuda (jsdom) |
| `tests/Days.browser.test.ts` | el área de toque, el color de lo elegido, que quepan en una fila y que vayan centrados en un contenedor más ancho, con el título y la ayuda a la izquierda |
