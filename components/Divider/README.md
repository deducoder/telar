# Divider

Una línea que separa dos grupos, que un lector de pantalla oye como separador.

## Import

```js
import Divider from "@deducoder/telar/components/Divider.svelte";
```

## Use

```svelte
<Divider />
```

Acepta los atributos de `<hr>`, como `id` o `aria-label`, menos `class`.

Es un `<hr>` con la clase `t-divider`: 1 px en `--line`, a todo lo ancho de donde está, también en una columna flex o en una cuadrícula. No trae margen: el espacio lo pone lo que la contiene, como el `gap` de una columna.

`Menu` la usa para separar sus opciones, y un `<hr>` escrito a mano en un `t-menu` se ve igual.

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Divider.svelte.test.ts` | que es un `<hr>` con su clase, sin nada que lo esconda de un lector de pantalla, y los atributos que pasa (jsdom) |
| `tests/Divider.browser.test.ts` | que mide 1 px en `--line` y todo lo ancho en un bloque, una columna flex y una cuadrícula, que se distingue en claro, oscuro y colores forzados, y que la línea de un menú queda donde estaba |
