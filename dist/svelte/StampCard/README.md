# StampCard

Tarjeta de recompensa sin código: una caja con su título, su línea de avance y sus sellos, para leer cómo va una tarjeta, o cómo será antes de tenerla, donde no hay nada que escanear. La misma caja que `CodeDisplay` dibuja con el QR y el código debajo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `title` | `string` | obligatorio | |
| `progress` | `string` | | la línea de avance bajo el título, como «4 de 10 · te faltan 6» |
| `paused` | `boolean` | `false` | la tarjeta está en pausa: la línea de avance lo dice en el color del texto |
| `stamps` | `{ total: number; earned: number; label: string }` | | `total` cuenta el último sello, que es el regalo; `label` es lo que oye un lector de pantalla por todo el grupo |

## Snippets

| Snippet | |
|---|---|
| `children` | opcional |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/StampCard.svelte.test.ts` | la caja con su título, su avance y sus sellos, sin QR, código ni botón; el nombre del grupo de sellos; los sellos sin ganar con el regalo al final, y la pausa (jsdom) |
| `tests/StampCard.browser.test.ts` | que el título, el avance y cada sello se dibujan igual que en la tarjeta con código, que la caja cierra a 24 de los sellos, la pausa y los sellos sin ganar |
