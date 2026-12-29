# CropLayer

Base de las cargas de foto: la hoja, en un teléfono, o el diálogo, desde 600 de ancho, donde una foto redonda se encuadra antes de entregarla. La usan `FileUpload` y `Upload`; el producto usa esas piezas y no esta.

## Import

```js
import CropLayer from "@deducoder/telar/components/CropLayer.svelte";
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `file` | `File` | obligatorio | la imagen elegida |
| `texts` | `CropTexts` | obligatorio | sus textos: `title`, `doneLabel`, `closeLabel`, `frameLabel`, `zoomInLabel` y `zoomOutLabel` |
| `maxBytes` | `number` | `Infinity` | lo más que puede pesar el archivo encuadrado, en bytes |

## Events

| Event | Signature | Description |
|---|---|---|
| `onframe` | `(file: File) => void` | al confirmar; recibe lo que quedó dentro del círculo, como un archivo cuadrado |
| `onunfit` | `() => void` | cuando no se puede encuadrar: el navegador no lo dibuja, o pesa de más hasta en su menor tamaño |
| `onclose` | `() => void` | al cerrarse, de cualquier forma, después de los otros dos |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/in-sheet`: si la carga está dentro de una hoja, para que el marco lleve la flecha de regresar en lugar de la X
- `CropFrame`: el marco donde la persona mueve y acerca la foto dentro del círculo
- `Sheet`: la hoja de un teléfono
- `Dialog`: el diálogo desde 600 de ancho
- `Button`: el botón de ese diálogo

## Tests

| File | Description |
|---|---|
| `tests/CropLayer.svelte.test.ts` | que una imagen que el navegador no dibuja lo dice y cierra, y que cerrar solo avisa que se cerró (jsdom) |
