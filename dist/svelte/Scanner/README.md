# Scanner

Pantalla completa que lee un QR con la cámara trasera, con una salida para escribir el código. Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

## Import

```js
import Scanner from "@deducoder/telar/components/Scanner.svelte";
```

## Use

Textos del producto: `closeLabel`, `torchLabel`, `hint`, `typeLabel`, `deniedTitle` y `deniedText`.

Pantalla completa con la cámara trasera. Usa `BarcodeDetector` y, sin él, la librería `jsqr`. Mientras el producto muestra su hoja con el resultado, `paused` es verdadero: no se lee y la cámara se oscurece; la hoja y el Toast del producto van en `children`. Si el código no se encuentra, el producto muestra su Toast de error y la cámara sigue lista. El nivel de las dos ramas sale de `--z-sheet`. Sin permiso de cámara muestra un estado vacío con `typeLabel` como acción principal, y `children` se sigue dibujando para que la captura manual del producto no desaparezca. `ontype` y `onclose` los resuelve el producto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `closeLabel` | `string` | obligatorio | |
| `closeHref` | `string` | | con `closeHref`, el botón de cerrar es un enlace a esa dirección y funciona sin script; `onclose` se llama igual |
| `torchLabel` | `string` | obligatorio | |
| `hint` | `string` | obligatorio | |
| `typeLabel` | `string` | obligatorio | |
| `label` | `string` | `'Escanear código'` | nombra al diálogo |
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
| `onscan` | `(value: string) => void`: recibe el texto del QR y no se repite el mismo código en 2 s |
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
