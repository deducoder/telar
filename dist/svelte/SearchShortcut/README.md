# SearchShortcut

Dice las teclas que abren la búsqueda con el nombre que les da el sistema de quien la usa, y no dice nada en una pantalla táctil.

## Import

```js
import SearchShortcut from "@deducoder/telar/components/SearchShortcut.svelte";
```

## Use

```svelte
<button type="button" class="t-search" aria-haspopup="dialog" onclick={() => (searching = true)}>
	<span>Buscar</span>
	<SearchShortcut />
</button>
```

Va dentro del botón de búsqueda de la barra (`t-search`), en lugar de escribir el `<kbd>` a mano: dibuja `⌘K` en un sistema de Apple (Mac, iPhone o iPad) y `Ctrl K` en cualquier otro. No lleva props ni texto del producto.

Solo cambia lo que dice el atajo: la paleta (`CommandPalette`) responde a `⌘K` y a `Ctrl+K` en cualquier sistema.

### Touch screens

En una pantalla táctil, sin ratón ni trackpad (`hover: hover` y `pointer: fine`, como la ayuda de teclas de la paleta), no dibuja nada, y aparece si la persona conecta uno.

### Without JavaScript

Lo dibuja el script, así que lo que sale del servidor, y la primera pintura, no dicen las teclas de otro sistema. Un producto que dibuje su `t-search` sin Svelte escribe su `<kbd>`.

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/SearchShortcut.svelte.test.ts` | las teclas según el sistema y que no se dibuja en una pantalla táctil (jsdom) |
