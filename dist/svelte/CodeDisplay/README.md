# CodeDisplay

Muestra un código con su QR, dibujado en el navegador, para leerlo o copiarlo. Con título es una tarjeta de recompensa. Deprecado: usa `QrCode` y `CopyButton`; se quita en v0.16.0. La tarjeta de recompensa (con `title`) no tiene reemplazo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `value` | `string` | obligatorio | |
| `qrValue` | `string` | | lo que lleva el QR cuando no es el código que se ve, también con acentos; sin él, el QR lleva `value` |
| `label` | `string` | obligatorio | |
| `qrLabel` | `string` | obligatorio | |
| `qrCorrection` | `'L' \| 'M' \| 'Q' \| 'H'` | `'M'` | la corrección con que el producto imprime su QR, para que el de la pantalla sea el mismo; `H` se lee aunque esté rayado o doblado |
| `copyLabel` | `string` | obligatorio | |
| `compact` | `boolean` | `false` | |
| `qrOnly` | `boolean` | `false` | |
| `title` | `string` | | |
| `progress` | `string` | | |
| `paused` | `boolean` | `false` | |
| `stamps` | `{ total: number; earned: number; label: string }` | | |
| `logo` | `{ src: string; alt: string }` | | en la tarjeta de recompensa, el logotipo del negocio arriba del título, igual que en `StampCard` |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(value: string) => void` |
| `oncopyerror` | `(value: string) => void` |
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
