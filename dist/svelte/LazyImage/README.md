# LazyImage

Imagen de carga diferida que guarda su lugar, con un esqueleto mientras carga y un estado vacío si falla o no existe.

Además acepta los atributos de `<img>`, menos `class`, `loading`, `decoding`, `alt`, `src`, `name`.

## Import

```js
import LazyImage from "@deducoder/telar/components/LazyImage.svelte";
```

## Use

```svelte
<LazyImage src="/foto.jpg" alt="Elemento uno sobre una mesa" ratio="1x1" />
```

Texto del producto: `alt`.

### Load and error

Si le pasas `onload` u `onerror`, corren los dos: primero el de la pieza y luego el tuyo. Así la imagen sale de su estado de carga o muestra que falló aunque el tuyo falle.

Para poner una foto de respaldo cuando una falla, cambia la prop `src`: al fallar, la pieza quita la imagen, así que cambiar `event.currentTarget.src` ya no la muestra.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | | la dirección de la imagen; sin ella se ve el estado vacío |
| `alt` | `string` | obligatorio | lo que muestra la imagen, para un lector de pantalla; también lo dice si la imagen falla |
| `ratio` | `'1x1' \| '4x3' \| '16x9' \| '3x4'` | `'4x3'` | la proporción (`1x1`, `4x3`, `16x9`, `3x4`) |
| `eager` | `boolean` | `false` | apaga la carga diferida para lo que está arriba del pliegue |
| `name` | `string` | | en una tarjeta con foto, el nombre de lo que muestra: el estado vacío lo lleva en vez del ícono de imagen, centrado, en la letra de texto y el color de texto secundario, hasta tres líneas (`t-img-name`), oculto al lector de pantalla porque la tarjeta ya lo dice |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/LazyImage.svelte.test.ts` | la carga diferida, el esqueleto, el estado vacío con su ícono o con el nombre de lo que muestra los atributos que pasa, que llame también el `onload` y el `onerror` del producto y que vuelva a intentar con otro `src` (jsdom) |
