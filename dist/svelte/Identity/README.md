# Identity

Identidad centrada de un negocio: foto redonda, nombre y una línea que lo describe.

## Import

```js
import Identity from "@deducoder/telar/components/Identity.svelte";
```

## Use

```svelte
<Identity name="Lugar uno" line="Una línea que lo describe" image="/foto.jpg" alt="La entrada del lugar" />
```

Textos del producto: `name`, `line` (opcional) y `alt`.

La identidad de un negocio, centrada: foto redonda de 120 (`t-ident-img`), el nombre 16 debajo en serif 28/36 (32/40 en el marco de una computadora, dentro de `AppShell` o `DesktopShell`) y la línea 8 debajo en 16/24 muted. Un nombre o una línea largos sin espacios se parten donde haga falta y se quedan dentro del ancho.

### Photo

En la página pública la foto solo se ve: se pasa `image` con su `alt`, que nunca va vacío porque la foto tiene significado. Donde el dueño la cambia, se pasa la carga redonda (`FileUpload` con `photo` y `shape="round"`) en el snippet `upload`, que va en lugar de la foto y mide lo mismo, para que el dueño vea lo que ve su cliente.

Sin `image` ni `upload` no dibuja círculo ni imagen: el nombre queda arriba y la línea debajo. Nunca un círculo con el degradado, ni la inicial del nombre, en lugar de la foto.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `image` | `string` | | la dirección de la foto; con `upload` no se dibuja |
| `alt` | `string` | `''` | lo que muestra la foto |
| `logo` | `boolean` | `false` | la imagen es un logotipo: llena el círculo de borde a borde, centrada, y donde es transparente se ve el fondo de las tarjetas (`t-ident--logo`); una que no es cuadrada se recorta por sus lados; en la carga redonda (`FileUpload` con `photo` y `shape="round"`), dentro o fuera de `Identity`, se ve igual |
| `name` | `string` | obligatorio | el nombre del negocio, en un `h2` |
| `line` | `string` | | sin `line` no se dibuja nada |

## Snippets

| Snippet | Description |
|---|---|
| `upload` | opcional; la carga redonda con que el dueño cambia la foto, en lugar de `image` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Identity.svelte.test.ts` | su estructura, el texto alternativo, la carga en el lugar de la foto la identidad sin foto y la marca del logotipo (jsdom) |
| `tests/Identity.browser.test.ts` | las medidas, el corte de textos largos, la carga redonda, el nombre arriba sin foto y el logotipo que llena el círculo sobre el fondo de las tarjetas, igual en la carga del dueño |
