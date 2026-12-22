# Notice

Aviso que la persona debe saber mientras siga así: su tono, su título y qué hacer. Con una acción, todo el aviso la lleva, con la flecha al final: un enlace cuando lleva a otra página y un botón cuando hace algo ahí mismo, como pedir un permiso. Los dos se ven y responden igual; mientras el botón espera, se ve a la mitad con el cursor de espera y un toque no hace nada.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `tone` | `'info' \| 'ok' \| 'warning' \| 'error'` | obligatorio | ok, warning y error llevan el símbolo del badge de ese estado; info, el suyo |
| `title` | `string` | | lo que pasó |
| `text` | `string` | | qué hacer |
| `children` | `Snippet` | | en lugar de `text`, para un texto con énfasis |
| `href` | `string` | | una acción que lleva a otra página: el aviso es un enlace |
| `target` | `string` | | dónde se abre el enlace; con `_blank` la otra página se abre en otra pestaña, sin acceso a esta ni a su dirección |
| `onactivate` | `() => void` | | una acción que hace algo en la página: el aviso es un botón. Con `href` sigue siendo un enlace y se llama al usarlo, sin detenerlo |
| `busy` | `boolean` | `false` | mientras la acción del botón espera: un toque no hace nada y conserva el foco, con `aria-busy` y `aria-disabled` |
| `disabled` | `boolean` | `false` | la acción del botón no se puede usar ahora |

Sin acción es un `div` con `role="status"`, o `role="alert"` en error. Cuándo deja de mostrarse después de su acción lo decide el producto.

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda el símbolo de ok, warning y error, el mismo del badge de ese estado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Notice.svelte.test.ts` | el aviso sin acción, con su rol de estado o de alerta, el símbolo de cada tono, el enlace cuando la acción lleva a otra página, el enlace que avisa al producto sin detenerse y el botón cuando la hace ahí mismo, que no se usa ocupado ni desactivado (jsdom) |
| `tests/Notice.browser.test.ts` | con acción es un enlace o un botón; el botón hace su acción desde el teclado y, mientras espera, conserva el foco y un toque o Enter no hacen nada; el enlace que se abre aparte abre otra pestaña sin acceso a la página ni a su dirección; el que tiene `onactivate` avisa al usarse y llega a su destino |
