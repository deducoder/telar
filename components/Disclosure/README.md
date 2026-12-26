# Disclosure

Sección que se pliega y se abre desde su título, con un conteo o un resumen a la vista.

## Import

```js
import Disclosure from "@deducoder/telar/components/Disclosure.svelte";
```

## Use

```svelte
<Disclosure title="Sección uno" count={3}>
	<p>Contenido de la sección.</p>
</Disclosure>
```

Texto del producto: `title`.

### Motion

Abre y cierra sin animar alto, margen ni rejilla: el cuerpo se descubre con un recorte (`clip-path`) y lo que sigue a la sección dentro de su mismo contenedor (sus hermanos siguientes) se desliza con `transform`, cada uno lo que de verdad se mueve. No se desliza lo que queda a su lado ni lo que es `fixed` o `absolute`.

Al tocarla se abre en 200 ms con `--ease-out` y lo que guarda llega entero cuando el borde ya pasó, bajando 8 mientras aparece después de `--motion-stagger`; se cierra más rápido, en 150 ms con `--ease-in`, y lo que guarda se desvanece primero.

Al terminar no queda ningún `transform` ni animación. Si se toca otra vez a media animación, invierte desde donde va.

Lo que está fuera de ese contenedor no se desliza: cambia de lugar de golpe. Con `prefers-reduced-motion` el cuerpo solo se desvanece en `--motion-fast` (120 ms ahí) y nada se desplaza.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | el nombre de la sección, que es también su botón |
| `count` | `number \| string` | | el conteo que siempre se ve |
| `summary` | `string` | | dice en palabras lo elegido ("· Todos") en lugar del conteo |
| `id` | `string` | | con `id` recuerda abierto o cerrado mientras la persona siga en la pantalla |
| `open` | `boolean` | `false` | enlazable; si está abierta. Con `id`, lo que recuerda le gana al montar |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el contenido |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee las duraciones y los tokens de movimiento

## Tests

| File | Description |
|---|---|
| `tests/Disclosure.svelte.test.ts` | abrir, cerrar, recordar el estado y el conteo (jsdom) |
| `tests/Disclosure.browser.test.ts` | el plegado con `transform` y recorte, y su geometría |
