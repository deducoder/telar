# Theme

Raíz `.telar` de un producto, que aplica y recuerda la elección de modo claro u oscuro.

Además acepta los atributos de `<div>`, menos `class`, `children`.

## Import

```js
import Theme from "@deducoder/telar/components/Theme.svelte";
```

## Use

```svelte
<Theme storageKey="tema">
	<main>El contenido del producto.</main>
</Theme>
```

Sin elección no pone `data-theme`: el modo lo deciden el ancestro más cercano que lo tenga o, si ninguno, `prefers-color-scheme`. Los demás atributos, como `data-accent` y `data-type`, pasan a la raíz.

### Change of mode

Para que el cambio de modo no sea un salto, el producto lo hace dentro de `changeTheme`, que se importa junto con `Theme`:

```svelte
<script lang="ts">
	import { flushSync } from "svelte";
	import Theme, { changeTheme } from "@deducoder/telar/components/Theme.svelte";

	let choice = $state<"light" | "dark">();
	let button = $state<HTMLButtonElement>();

	const dark = () => changeTheme(() => { choice = "dark"; flushSync(); }, button);
</script>

<Theme bind:choice storageKey="tema">
	<button type="button" bind:this={button} onclick={dark}>Modo oscuro</button>
</Theme>
```

La función que recibe debe dejar la página ya dibujada en el modo nuevo (en Svelte, con `flushSync`). `button` (opcional) es el botón que cambia de modo.

La página de antes se desvanece sobre la nueva en 90 ms con `--ease-in`, el mismo fundido del cambio de pestaña, sin una duración nueva. El ícono de `button` se encoge y se desvanece al irse mientras el nuevo crece en su lugar, como los íconos de la píldora de acciones.

Sin transiciones de vista, o con movimiento reducido, el modo cambia al instante, y la elección se guarda como siempre.

### Before the first paint

`Theme` guarda la elección en `localStorage`, pero el producto no la conoce hasta que carga Svelte, y hasta entonces se vería el modo del sistema. `@deducoder/telar/theme-boot.js` es un script común, sin dependencias, que la lee antes del primer pintado: si el valor guardado es claro u oscuro, pone ese `data-theme` en `<html>`; con cualquier otro valor, sin valor o sin `localStorage`, no pone nada y no lanza error.

Va en el `<head>`, antes de las hojas de estilo, y su `data-storage-key` debe ser la misma `storageKey` que se le pasa a `Theme`:

```html
<head>
  <script src="/theme-boot.js" data-storage-key="tema"></script>
  <link rel="stylesheet" href="/app.css" />
</head>
```

Cópialo desde `node_modules/@deducoder/telar/dist/svelte/shared/theme-boot.js` al servir tu producto, o impórtalo con `@deducoder/telar/theme-boot.js` desde tu empaquetador, y sírvelo como archivo propio, no dentro del paquete JavaScript, para que corra sin esperar a nada.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `choice` | `'light' \| 'dark'` | | enlazable; la elección, `light` o `dark`, que guarda por dispositivo; sin ella toma la guardada |
| `storageKey` | `string` | obligatorio | la clave donde se guarda la elección en el dispositivo |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; el contenido del producto, dentro de la raíz |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `theme-change`: cambia el modo dentro de una transición de vista (`changeTheme`)

## Tests

| File | Description |
|---|---|
| `tests/Theme.change.browser.test.ts` | el cambio de modo con `changeTheme`: el fundido de la página, el ícono del botón y el cambio al instante sin transiciones de vista o con movimiento reducido |
| `tests/Theme.server.test.ts` | lo que dibuja el servidor |
| `tests/Theme.svelte.test.ts` | la raíz, la elección, su memoria y la herencia del modo (jsdom) |
