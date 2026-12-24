# Progress

Cuánto falta para que algo termine: una barra que avanza hacia su final, con el tono y el símbolo de su estado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | qué avanza |
| `value` | `number \| null` | | cuánto lleva; al llegar a `max` terminó. Sin él no se sabe cuánto falta, y la barra pasa una y otra vez. Con menos movimiento la barra se queda quieta a la mitad, y el nombre es lo único que lo explica |
| `max` | `number` | `100` | dónde termina. Si no es un número mayor que 0 cuenta como 0: la barra queda vacía y no termina |
| `valueLabel` | `string` | | cuánto lleva, como se lee: «64 %», y «Listo» al final. Sale tal como lo escribe el producto |
| `error` | `string` | | qué falló, en pocas palabras: toma el lugar de `valueLabel` y la barra se queda donde iba |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Progress.svelte.test.ts` | su nombre, su valor como lo escribe el producto y su barra; el tono y el símbolo mientras avanza, al terminar (también con un final que no es 100) y con error; que queda vacía con un final que no es un número mayor que 0; cómo se lo dice a un lector de pantalla, y que la barra no se sale con un valor fuera de lugar (jsdom) |
| `tests/Progress.browser.test.ts` | los colores, el símbolo y la barra en cada estado, un nombre y un error largos, y una palabra que no cabe en lo que dice; entre medidores (`t-meters`), con su nombre en el color del texto tenga o no valor; que avanza con un recorte y no cambia de ancho, y con menos movimiento llega de una vez; que sin valor pasa una y otra vez, y con menos movimiento o con error queda quieta a la mitad; y que se oye una sola vez, como un avance, con valor y sin él |
