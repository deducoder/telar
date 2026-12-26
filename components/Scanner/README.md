# Scanner

**Deprecated.** Nada lo reemplaza. Se quita en v0.16.0.

Pantalla completa que lee un QR con la cámara trasera, con una salida para escribir el código.

## Import

```js
import Scanner from "@deducoder/telar/components/Scanner.svelte";
```

## Use

Textos del producto: `closeLabel`, `torchLabel`, `hint`, `typeLabel`, `deniedTitle` y `deniedText`.

Pantalla completa con la cámara trasera. Usa `BarcodeDetector` y, sin él, la librería `jsqr`. El nivel de las dos ramas sale de `--z-sheet`. `ontype` y `onclose` los resuelve el producto.

Mientras el producto muestra su hoja con el resultado, `paused` es verdadero: no se lee y la cámara se oscurece; la hoja y el Toast del producto van en `children`. Si el código no se encuentra, el producto muestra su Toast de error y la cámara sigue lista.

Sin permiso de cámara muestra un estado vacío con `typeLabel` como acción principal, y `children` se sigue dibujando para que la captura manual del producto no desaparezca.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `closeLabel` | `string` | obligatorio | el nombre del botón de cerrar, que solo muestra su ícono, para un lector de pantalla |
| `closeHref` | `string` | | con `closeHref`, el botón de cerrar es un enlace a esa dirección y funciona sin script; `onclose` se llama igual |
| `torchLabel` | `string` | obligatorio | el nombre del botón de la linterna para un lector de pantalla; solo sale si la cámara tiene linterna |
| `hint` | `string` | obligatorio | la línea junto al visor, como «Apunta al código QR» |
| `typeLabel` | `string` | obligatorio | lo que dice el botón de escribir el código, siempre a la vista |
| `label` | `string` | `'Escanear código'` | nombra al diálogo |
| `deniedTitle` | `string` | obligatorio | el título del estado vacío, cuando no hay permiso o no hay cámara |
| `deniedText` | `string` | obligatorio | el texto del estado vacío, bajo su título: qué puede hacer la persona |
| `paused` | `boolean` | `false` | no se lee nada y la cámara se oscurece, mientras el producto muestra su resultado |
| `detector` | `Detector` | | con qué se lee cada cuadro: `detect(video)` da el texto del QR o `null`, e `interval` es cada cuántos ms; sin él, `BarcodeDetector` o `jsqr` |
| `closeHold` | `'menu' \| 'none'` | | el menú del navegador al mantener presionado el enlace de cerrar (`closeHref`): `menu` lo conserva y `none` lo quita |

## Snippets

| Snippet | Description |
|---|---|
| `children` | opcional; la hoja del resultado y el Toast del producto, sobre la cámara |

## Events

| Event | Signature | Description |
|---|---|---|
| `onscan` | `(value: string) => void` | recibe el texto del QR y no se repite el mismo código en 2 s |
| `ontype` | `() => void` | al tocar el botón de escribir el código |
| `onclose` | `() => void` | al tocar cerrar, con Escape o al deslizar 120 px hacia abajo sobre la cámara |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Layer`: la capa a pantalla completa
- `scanner-detect`: lee el QR de un cuadro, con `BarcodeDetector` o con `jsqr`
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| File | Description |
|---|---|
| `tests/Scanner.svelte.test.ts` | la cámara, su tamaño antes de mostrarla, la lectura, la pausa, la linterna y el cierre, y el aviso de que se quita (jsdom) |
| `tests/scanner-detect.test.ts` | la detección con y sin `BarcodeDetector` |
| `tests/Scanner.browser.test.ts` | cerrar deslizando con el dedo y, mientras la cámara no manda cuadros, el fondo con el marco y los botones, con el video como un punto que no se ve |
| `tests/ScannerCamera.browser.test.ts` | el video, que pasa de un punto a salir de la página un momento y volver en una caja de la forma de la cámara que cubre el escáner, centrada, donde aparece con un fundido (de golpe con movimiento reducido) y ya no cambia |
