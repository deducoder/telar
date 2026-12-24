# Scanner

Pantalla completa que lee un QR con la cámara trasera, con una salida para escribir el código. Deprecado: se quita en v0.16.0 y nada lo reemplaza.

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
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Scanner.svelte.test.ts` | la cámara, su tamaño antes de mostrarla, la lectura, la pausa, la linterna y el cierre, y el aviso de que se quita (jsdom) |
| `tests/scanner-detect.test.ts` | la detección con y sin `BarcodeDetector` |
| `tests/Scanner.browser.test.ts` | cerrar deslizando con el dedo y, mientras la cámara no manda cuadros, el fondo con el marco y los botones, con el video como un punto que no se ve |
| `tests/ScannerCamera.browser.test.ts` | el video, que pasa de un punto a salir de la página un momento y volver en una caja de la forma de la cámara que cubre el escáner, centrada, donde aparece con un fundido (de golpe con movimiento reducido) y ya no cambia |
