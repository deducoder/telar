# Figures

Unas cuantas cifras, cada una con su nombre, acomodadas por el ancho de su lugar.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `Figure[]` | obligatorio | cada una con su nombre (`label`) y su valor (`value`), que se muestra como lo escribe el producto, y, si cambió, cómo (`change`), con palabras; con cambio, usa este componente y no la clase `t-figs` a mano, que no empareja los renglones |
| `label` | `string` | | de qué son las cifras, para un lector de pantalla |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Figures.svelte.test.ts` | cada cifra con su nombre, su valor y, si cambió, su cambio con palabras, el valor como lo escribe el producto, y el nombre del grupo (jsdom) |
| `tests/Figures.browser.test.ts` | cuatro cifras de dos en dos hasta que caben en una línea, sean cuales sean sus valores, nombres y cambios; la que no cabe, completa a la línea de abajo; los nombres, los valores y los cambios de un renglón a la misma altura, aunque uno ocupe dos; y que se vuelven a medir cuando cambian, cuando se muestran y cuando cambia su letra |
