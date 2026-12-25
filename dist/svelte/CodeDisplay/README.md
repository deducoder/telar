# CodeDisplay

Muestra un código con su QR, dibujado en el navegador, para leerlo o copiarlo. Con título es una tarjeta de recompensa. Deprecado: usa `QrCode` y `CopyButton`; se quita en v0.16.0. Mientras tanto funciona igual. La tarjeta de recompensa (con `title`) no tiene reemplazo.

## Import

```js
import CodeDisplay from "@deducoder/telar/components/CodeDisplay.svelte";
```

## Use

Textos del producto: `value`, `label`, `qrLabel` y `copyLabel`.

Dibuja el QR como SVG en el navegador, sin red.

Con `title` es una tarjeta de recompensa: una sola caja sobre `--surface-alt` con el título (`title`), la línea de avance (`progress`, texto del producto), los sellos (`stamps`) y después el QR de 200 y el código de 32 sin cambios. Los sellos van en 5 columnas iguales con 16 entre ellas y ninguno baja de 44; el ganado lleva acento y check, el pendiente su número en tono apagado, y el de regalo se llena cuando la tarjeta está completa.

Con `qrOnly` dibuja solo el QR de 200 y, como pie, `label` (a dónde lleva, por ejemplo la dirección de la página): sin renglón de código ni botón de copiar, para un QR que se descarga o se imprime y no tiene código corto que dictar. Para descargarlo, el producto pone debajo el formato en `t-pills--fill` (PNG, SVG) con una ayuda de para qué sirve cada uno, y Descargar como el check de la hoja (`doneLabel` de Sheet); qué formato queda elegido y qué archivo se genera es del producto. En modo oscuro el QR sigue oscuro sobre su mosaico claro.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | obligatorio | el código |
| `qrValue` | `string` | | lo que lleva el QR cuando no es el código que se ve, también con acentos; sin él, el QR lleva `value` |
| `label` | `string` | obligatorio | el pie, como "Tu código" |
| `qrLabel` | `string` | obligatorio | |
| `qrCorrection` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | la corrección con que el producto imprime su QR, para que el de la pantalla sea el mismo; `H` se lee aunque esté rayado o doblado |
| `copyLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | con `compact`, tocar la fila llama `onopen` para ir a la pantalla completa |
| `qrOnly` | `boolean` | `false` | |
| `title` | `string` | | |
| `progress` | `string` | | |
| `paused` | `boolean` | `false` | con `paused` la línea de avance va en el color de texto, peso 500; sin aviso ni acción debajo, que el producto no pone |
| `stamps` | `{ total: number; earned: number; label: string }` | | lleva `total` (cuenta el último, que es el regalo), `earned` y `label`, la frase con la que el lector de pantalla anuncia todo el grupo ("4 de 10 sellos"): se lee como un todo, no sello por sello |
| `logo` | `{ src: string; alt: string }` | | en la tarjeta de recompensa, el logotipo del negocio arriba del título, en el mismo lugar y tamaño que `StampCard` |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(value: string) => void`: corre después de copiar: ahí el producto muestra su Toast |
| `oncopyerror` | `(value: string) => void`: avisa si no se pudo copiar |
| `onopen` | `() => void` |

## Internal pieces

- `StampCard`: dibuja la caja de la tarjeta de recompensa con su título, su avance y sus sellos
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo
- `shared/qr`: arma los cuadritos del QR de un texto
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeDisplay.svelte.test.ts` | el código, el QR (con o sin un valor aparte, y con la corrección que se le da), copiar y la tarjeta de recompensa, y el aviso de que se quita (jsdom) |
| `tests/CodeDisplay.browser.test.ts` | la variante de solo QR, y que el QR se lee como su valor, con corrección alta y con acentos, eñe o emoji |
| `tests/RewardCard.browser.test.ts` | el dibujo de la tarjeta de recompensa, sus sellos y su logotipo, en el mismo lugar y tamaño que en `StampCard` |
