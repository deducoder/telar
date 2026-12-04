# Scanner

Pantalla completa que lee un QR con la cámara trasera, con una salida para escribir el código.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `closeLabel` | `string` | obligatorio | |
| `closeHref` | `string` | | |
| `torchLabel` | `string` | obligatorio | |
| `hint` | `string` | obligatorio | |
| `typeLabel` | `string` | obligatorio | |
| `label` | `string` | `'Escanear código'` | |
| `deniedTitle` | `string` | obligatorio | |
| `deniedText` | `string` | obligatorio | |
| `paused` | `boolean` | `false` | |
| `detector` | `Detector` | | |
| `closeHold` | `'menu' \| 'none'` | | |

## Snippets

| Snippet | |
|---|---|
| `children` | opcional |

## Events

| Evento | Firma |
|---|---|
| `onscan` | `(value: string) => void` |
| `ontype` | `() => void` |
| `onclose` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa a pantalla completa
- `scanner-detect`: lee el QR de un cuadro, con `BarcodeDetector` o con `jsqr`

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Scanner.svelte.test.ts` | la cámara, la lectura, la pausa, la linterna y el cierre (jsdom) |
| `tests/scanner-detect.test.ts` | la detección con y sin `BarcodeDetector` |
| `tests/Scanner.browser.test.ts` | cerrar deslizando con el dedo |
