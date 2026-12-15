# CropFrame

Marco para encuadrar una imagen dentro del círculo en que se va a mostrar: la persona la mueve y la acerca, y lo que queda fuera se ve bajo el velo. Entrega lo de adentro como un archivo cuadrado.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `file` | `File` | obligatorio | la imagen que eligió la persona |
| `label` | `string` | obligatorio | lo que un lector de pantalla dice del marco, como «Mueve la foto» |
| `zoomInLabel` | `string` | obligatorio | |
| `zoomOutLabel` | `string` | obligatorio | |
| `ready` | `boolean` | `false` | enlazable: verdadero cuando la imagen ya se dibujó y se puede encuadrar |

## Events

| Evento | Firma |
|---|---|
| `onerror` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CropFrame.server.test.ts` | el marco vacío en el HTML del servidor, con su nombre y sus dos botones deshabilitados |
| `tests/CropFrame.browser.test.ts` | el marco con su círculo y su velo; la imagen centrada y llenando el círculo; el arrastre, los botones, el pellizco y las flechas, sin dejar nunca un hueco, tampoco cuando el marco cambia de tamaño; los botones deshabilitados en sus extremos; el cambio sin animación con movimiento reducido, y el archivo cuadrado que entrega, en PNG si algo es transparente y en JPEG si no, más ligero cuando se le da un límite de bytes |
