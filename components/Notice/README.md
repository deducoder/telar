# Notice

Aviso que la persona debe saber mientras siga así: su tono, su título y qué hacer.

## Import

```js
import Notice from "@deducoder/telar/components/Notice.svelte";
```

## Use

```svelte
<Notice tone="warning" title="Falta una foto" text="Agrégala para publicar." />
```

Los textos son del producto: `title` y `text`, o sus hijos. Cuándo deja de mostrarse después de su acción lo decide el producto.

Sin acción es un `div` con `role="status"`, o `role="alert"` en danger.

### With an action

```svelte
<Notice tone="info" title="Activa las notificaciones" text="Toca para recibir avisos." onactivate={ask} busy={waiting} />
```

Con una acción, todo el aviso la lleva, con la flecha al final: un enlace (`href`) cuando lleva a otra página y un botón (`onactivate`) cuando hace algo ahí mismo, como pedir un permiso.

Es el mismo aviso `t-notice`, no una pieza nueva; con una acción lleva `t-notice--action`. El enlace y el botón se ven y responden igual, de ancho completo y con el texto a la izquierda, y toman el mismo presionado y el mismo anillo de foco. Mientras el botón espera, se ve a la mitad con el cursor de espera y un toque no hace nada.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `'info' \| 'success' \| 'warning' \| 'danger'` | obligatorio | el color y el símbolo: success, warning y danger llevan el del badge de hecho, requiere atención y falló; info, el suyo |
| `title` | `string` | | lo que pasó |
| `text` | `string` | | qué hacer |
| `href` | `string` | | una acción que lleva a otra página: el aviso es un enlace |
| `target` | `string` | | dónde se abre el enlace; con `_blank` la otra página se abre en otra pestaña, sin acceso a esta ni a su dirección |
| `busy` | `boolean` | `false` | mientras la acción del botón espera: un toque no hace nada y conserva el foco, con `aria-busy` y `aria-disabled`, en lugar de `disabled` |
| `disabled` | `boolean` | `false` | la acción del botón no se puede usar ahora: se ve a la mitad con el cursor de espera y un toque no hace nada |

## Snippets

| Snippet | Description |
|---|---|
| `children` | en lugar de `text`, para un texto con énfasis |

## Events

| Event | Signature | Description |
|---|---|---|
| `onactivate` | `() => void` | al tocar el aviso, que con él es un botón: una acción que hace algo en la página. Con `href` sigue siendo un enlace y se llama al usarlo, sin detenerlo |

## Deprecated

Los nombres de antes de dos tonos. Mientras tanto se ven igual y avisan una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `tone="ok"` | `tone="success"` | v0.16.0 |
| `tone="error"` | `tone="danger"` | v0.16.0 |

## Internal pieces

- `shared/deprecated`: avisa una vez, solo en desarrollo, de los nombres que se quitan en la versión siguiente
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda el símbolo de success, warning y danger, el mismo del badge de hecho, requiere atención y falló

## Tests

| File | Description |
|---|---|
| `tests/Notice.svelte.test.ts` | el aviso sin acción, con su rol de estado o de alerta, el símbolo de cada tono, el aviso de los nombres que se quitan, el enlace cuando la acción lleva a otra página, el enlace que avisa al producto sin detenerse y el botón cuando la hace ahí mismo, que no se usa ocupado ni desactivado (jsdom) |
| `tests/Notice.browser.test.ts` | con acción es un enlace o un botón; el botón hace su acción desde el teclado y, mientras espera, conserva el foco y un toque o Enter no hacen nada; el enlace que se abre aparte abre otra pestaña sin acceso a la página ni a su dirección; el que tiene `onactivate` avisa al usarse y llega a su destino |
