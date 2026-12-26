# CardRow

**Deprecated.** Nada lo reemplaza. Se quita en v0.16.0.

Fila de tarjetas destacadas que se desliza en horizontal y se detiene en cada una. Se va con sus clases `t-cardrow`, `t-cardrow--full`, `t-cardrow--small` y `t-card--feature`.

## Import

```js
import CardRow from "@deducoder/telar/components/CardRow.svelte";
```

## Use

La fila de destacados (`t-cardrow`) pone las tarjetas de `children` (`t-card t-card--photo t-card--sell t-card--feature`) en una sola fila que se desliza en horizontal y se detiene en cada tarjeta, alineada al inicio, a 16 del borde. Ninguna fila avanza sola.

Llega hasta el borde de la pantalla (contrarresta con márgenes negativos el relleno de 16 de la pantalla), la tarjeta siguiente se asoma para decir que hay más y no se ve la barra de desplazamiento.

El texto de `label` es del producto. La fila es un grupo con ese nombre y entra en el orden del teclado, para moverla con las flechas.

### How many

Es para 2 a 6 elementos: el componente no los cuenta ni los limita, el producto decide cuáles destaca; con uno solo usa la tarjeta ancha, y con más de seis, la cuadrícula. Va bajo la tarjeta ancha y antes de las secciones.

### One at a time

Con `full` van 32 entre las tarjetas, y la fila se detiene en cada una. Debajo llevan los puntos de posición (`t-dots`): uno por tarjeta, centrados y a 12; el de la tarjeta en pantalla (`aria-current="true"`) mide 20 y va en el color del texto, los demás miden 8 en un velo del texto. El actual cambia de forma, no solo de color, y con movimiento reducido cambia sin animación.

Solo la fila completa los lleva: en la fila de destacados asoma la siguiente y eso ya dice que hay más.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que la fila es para un lector de pantalla ("Destacados") |
| `full` | `boolean` | `false` | la fila de una en una, cada tarjeta a todo el ancho (`t-cardrow--full`); `PageDots` va justo después |
| `small` | `boolean` | `false` | tarjetas chicas que venden, de 144 (`t-cardrow--small`): otros de su sección bajo el detalle de algo que se vende, con foto o ícono, nombre y precio, sin agregar |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; las tarjetas de la fila, en el orden en que se deslizan |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| File | Description |
|---|---|
| `tests/CardRow.svelte.test.ts` | su marcado, `full`, `small`, su nombre accesible que no trae texto propio y el aviso de que se quita (jsdom) |
| `tests/CardRow.browser.test.ts` | el deslizamiento, la alineación, que no avanza sola y la fila de tarjetas chicas de 144 que asoma la siguiente a 390 |
