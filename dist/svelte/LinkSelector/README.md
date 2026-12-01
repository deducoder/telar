# LinkSelector

Selector de enlaces con su indicador incluido, para cambiar entre páginas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `links` | `Link[]` | obligatorio | |
| `current` | `number` | | |
| `label` | `string` | obligatorio | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/LinkSelector.svelte.test.ts` | los enlaces, el marcado de la página que se ve y su indicador (jsdom) |
| `tests/LinkSelector.server.test.ts` | sin JavaScript, el enlace de la página ya sale marcado con su indicador |
| `tests/LinkSelector.browser.test.ts` | en un teléfono de 320 px, los textos completos, el desplazamiento de lado y el indicador sobre el enlace marcado a la vista |
