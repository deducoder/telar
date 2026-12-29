# CropFrame

Marco para encuadrar una imagen dentro del círculo en que se va a mostrar: la persona la mueve y la acerca, y lo que queda fuera se ve bajo el velo. Entrega lo de adentro como un archivo cuadrado.

## Import

```js
import CropFrame from "@deducoder/telar/components/CropFrame.svelte";
```

## Use

```svelte
<CropFrame bind:ready file={photo} label="Mueve la foto" zoomInLabel="Acercar" zoomOutLabel="Alejar" onerror={reject} />
```

Textos del producto: `label`, `zoomInLabel` y `zoomOutLabel`.

Es un cuadro de hasta 328 con el círculo a 24 de su borde y el velo (`--veil`) sobre lo que queda fuera. Cuando el marco cambia de tamaño la imagen conserva su lugar en él.

`FileUpload` con `photo`, `shape="round"` y `crop` lo abre en una hoja por su cuenta; se usa suelto solo cuando el producto arma su propio paso.

### Move and zoom

La imagen llega centrada y llenando el círculo. Se mueve arrastrándola o, con el foco en el marco, con las flechas. Cambia de tamaño con dos dedos o con los botones de alejar y acercar, entre llenar el círculo y cuatro veces ese tamaño.

En el tamaño mínimo el botón de alejar está deshabilitado, y en el máximo el de acercar. Los botones cambian el tamaño con una transición, que no hay con movimiento reducido.

Al arrastrarla más allá del borde del círculo se resiste a un cuarto de lo que va el dedo y, al soltarla, se acomoda con `--spring` en `--motion-slide` (`is-settling`; con movimiento reducido, con `--ease-out` y sin rebote). Nunca queda un hueco dentro del círculo, y el archivo que da `crop` se hace desde donde se acomoda.

### File

Con `bind:this={frame}`, `frame.crop()` devuelve una promesa con lo que se ve dentro del círculo como un archivo cuadrado, de hasta 1024 de lado. Es PNG si algo de lo que quedó dentro es transparente, para que lo siga siendo, y JPEG si no, que pesa mucho menos.

`crop(maxBytes)` hace el archivo más ligero hasta caber en esos bytes: un JPEG con menos calidad, luego la mitad del lado, hasta 64; ahí entrega lo que haya.

Si el navegador no puede dibujar el archivo como imagen llama `onerror`, y `crop()` rechaza su promesa si no puede entregarlo.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `file` | `File` | obligatorio | la imagen que eligió la persona |
| `label` | `string` | obligatorio | lo que un lector de pantalla dice del marco, como «Mueve la foto» |
| `zoomInLabel` | `string` | obligatorio | el nombre del botón de acercar, que solo muestra su ícono, para un lector de pantalla |
| `zoomOutLabel` | `string` | obligatorio | el nombre del botón de alejar, que solo muestra su ícono, para un lector de pantalla |
| `ready` | `boolean` | `false` | enlazable: verdadero cuando la imagen ya se dibujó y se puede encuadrar |

## Events

| Event | Signature | Description |
|---|---|---|
| `onerror` | `() => void` | cuando el navegador no puede dibujar el archivo como imagen, o la imagen no tiene tamaño propio: no hay nada que encuadrar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/CropFrame.server.test.ts` | el marco vacío en el HTML del servidor, con su nombre y sus dos botones deshabilitados |
| `tests/CropFrame.browser.test.ts` | el marco con su círculo y su velo; la imagen centrada y llenando el círculo; el arrastre, los botones, el pellizco y las flechas, sin dejar nunca un hueco, tampoco cuando el marco cambia de tamaño; los botones deshabilitados en sus extremos; el cambio sin animación con movimiento reducido, y el archivo cuadrado que entrega, en PNG si algo es transparente y en JPEG si no, más ligero cuando se le da un límite de bytes |
