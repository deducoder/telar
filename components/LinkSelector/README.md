# LinkSelector

Selector de enlaces con su indicador incluido, para cambiar entre páginas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `links` | `Link[]` | obligatorio | |
| `current` | `number` | | |
| `label` | `string` | obligatorio | |
| `scroller` | `HTMLElement` | | |
| `replace` | `boolean` | `false` | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/LinkSelector.svelte.test.ts` | los enlaces, el marcado de la página que se ve, su indicador y qué pasa al tocar el enlace marcado (jsdom) |
| `tests/LinkSelector.server.test.ts` | sin JavaScript, el enlace de la página ya sale marcado con su indicador, y con `replace` cada enlace conserva su `href` |
| `tests/LinkSelector.browser.test.ts` | en un teléfono de 320 px, los textos completos, el desplazamiento de lado y el indicador sobre el enlace marcado a la vista |
| `tests/LinkSelector.pages.browser.test.ts` | entre páginas: el indicador se desliza desde el enlace anterior, o aparece en su lugar al abrir directo o al llegar de una página sin selector, y no se queda sobre una página sin él; con `replace`, elegir otra página no suma un paso al historial |
| `tests/LinkSelector.hydrate.svelte.test.ts` | al hidratar lo que dibujó el servidor, el indicador se queda en su lugar y se olvida el enlace de la página anterior (jsdom) |
