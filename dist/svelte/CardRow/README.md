# CardRow

Fila de tarjetas destacadas que se desliza en horizontal y se detiene en cada una. Deprecado: se quita en v0.16.0 y nada lo reemplaza, ni a sus clases `t-cardrow`, `t-cardrow--full`, `t-cardrow--small` y `t-card--feature`. Mientras tanto funciona igual.

## Import

```js
import CardRow from "telar/components/CardRow.svelte";
```

## Use

Texto del producto: `label`.

La fila de destacados (`t-cardrow`, 05d Photo cards, "Featured row" e "In a screen"): las tarjetas de `children` (`t-card t-card--photo t-card--sell t-card--feature`) en una sola fila que se desliza en horizontal y se detiene en cada tarjeta, alineada al inicio, a 16 del borde. Llega hasta el borde de la pantalla (contrarresta con márgenes negativos el relleno de 16 de la pantalla), la tarjeta siguiente se asoma para decir que hay más y no se ve la barra de desplazamiento. Es para 2 a 6 elementos: el componente no los cuenta ni los limita, el producto decide cuáles destaca; con uno solo usa la tarjeta ancha, y con más de seis, la cuadrícula. Va bajo la tarjeta ancha y antes de las secciones. Ninguna fila avanza sola. Es un grupo con el nombre de `label` y entra en el orden del teclado, para moverlo con las flechas.

Con `full`, la fila completa (`t-cardrow--full`) se desliza de una en una: cada tarjeta mide lo que la fila, con 32 entre ellas, y la fila se detiene en cada una. Debajo llevan los puntos de posición (`t-dots`): uno por tarjeta, centrados y a 12; el de la tarjeta en pantalla (`aria-current="true"`) mide 20 y va en el color del texto, los demás miden 8 en un velo del texto. El actual cambia de forma, no solo de color, y con movimiento reducido cambia sin animación. Solo la fila completa los lleva: en la fila de destacados asoma la siguiente y eso ya dice que hay más.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que la fila es para un lector de pantalla ("Destacados") |
| `full` | `boolean` | `false` | la fila de una en una, cada tarjeta a todo el ancho (`t-cardrow--full`); `PageDots` va justo después |
| `small` | `boolean` | `false` | tarjetas chicas que venden, de 144 (`t-cardrow--small`): otros de su sección bajo el detalle de algo que se vende, con foto o ícono, nombre y precio, sin agregar |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CardRow.svelte.test.ts` | su marcado, `full`, `small`, su nombre accesible que no trae texto propio y el aviso de que se quita (jsdom) |
| `tests/CardRow.browser.test.ts` | el deslizamiento, la alineación, que no avanza sola y la fila de tarjetas chicas de 144 que asoma la siguiente a 390 |
