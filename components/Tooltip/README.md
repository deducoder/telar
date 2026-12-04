# Tooltip

Botón de icono con un texto emergente que dice su nombre.

Además acepta los atributos de `<button>`, menos `class`, `children`, `aria-label`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `buttonClass` | `string` | `'t-iconbtn'` | |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Tooltip.svelte.test.ts` | cuándo aparece y se va, con puntero, teclado y dedo (jsdom) |
| `tests/Tooltip.browser.test.ts` | los tiempos de espera en el navegador |
