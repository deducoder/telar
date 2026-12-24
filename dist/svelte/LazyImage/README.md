# LazyImage

Imagen de carga diferida que guarda su lugar, con un esqueleto mientras carga y un estado vacío si falla o no existe.

Además acepta los atributos de `<img>`, menos `class`, `loading`, `decoding`, `alt`, `src`, `name`.

Si le pasas `onload` u `onerror`, corren los dos: primero el de la pieza y luego el tuyo. Así la imagen sale de su estado de carga o muestra que falló aunque el tuyo falle. Para poner una foto de respaldo cuando una falla, cambia la prop `src`: al fallar, la pieza quita la imagen, así que cambiar `event.currentTarget.src` ya no la muestra.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `src` | `string` | | |
| `alt` | `string` | obligatorio | |
| `ratio` | `'1x1' \| '4x3' \| '16x9' \| '3x4'` | `'4x3'` | |
| `eager` | `boolean` | `false` | |
| `name` | `string` | | en una tarjeta con foto, el nombre de lo que muestra: va en el lugar de la foto que falta, en vez del ícono |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/LazyImage.svelte.test.ts` | la carga diferida, el esqueleto, el estado vacío con su ícono o con el nombre de lo que muestra los atributos que pasa, que llame también el `onload` y el `onerror` del producto y que vuelva a intentar con otro `src` (jsdom) |
