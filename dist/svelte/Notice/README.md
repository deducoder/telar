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

Los textos son del producto: `title`, `busyLabel` y `text`, o sus hijos. Cuándo deja de mostrarse después de su acción lo decide el producto.

Sin acción es un `div` con `role="status"`, o `role="alert"` en danger.

### With an action

```svelte
<Notice tone="info" title="Activa las notificaciones" text="Toca para recibir avisos." onactivate={ask} busy={waiting} busyLabel="Activando…" />
```

Con una acción, todo el aviso la lleva, con la flecha al final: un enlace (`href`) cuando lleva a otra página y un botón (`onactivate`) cuando hace algo ahí mismo, como pedir un permiso.

Es el mismo aviso `t-notice`, no una pieza nueva; con una acción lleva `t-notice--action`. El enlace y el botón se ven y responden igual, de ancho completo y con el texto a la izquierda, y toman el mismo presionado y el mismo anillo de foco.

### Waiting

Mientras la acción del botón espera (`busy`), el aviso conserva su color y su título, su símbolo gira, la flecha se va y su texto cambia a `busyLabel`. Sin `busyLabel` el texto no cambia y solo gira el símbolo. Una espera de menos de 300 ms no se ve.

El alto no cambia, porque desde el reposo el aviso mide lo que el más alto de sus dos textos. Por eso `busyLabel` va siempre, no solo mientras espera.

Conserva el foco, y desde el primer instante un toque o Enter no hacen nada. Un lector de pantalla oye `busyLabel` en lugar del texto. Con menos movimiento el símbolo cambia y se queda quieto.

Con solo las clases, el que espera lleva `is-busy`, `aria-busy="true"` y `aria-disabled="true"`, y su símbolo es el de «En curso» con `t-ico--running`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` | `'info' \| 'success' \| 'warning' \| 'danger'` | obligatorio | el color y el símbolo: success, warning y danger llevan el del badge de hecho, requiere atención y falló; info, el suyo |
| `title` | `string` | | lo que pasó |
| `text` | `string` | | qué hacer |
| `href` | `string` | | una acción que lleva a otra página: el aviso es un enlace |
| `target` | `string` | | dónde se abre el enlace; con `_blank` la otra página se abre en otra pestaña, sin acceso a esta ni a su dirección |
| `busy` | `boolean` | `false` | mientras la acción del botón espera: un toque no hace nada y conserva el foco, con `aria-disabled` en lugar de `disabled`; pasados 300 ms se ve, con `is-busy` y `aria-busy` |
| `busyLabel` | `string` | | qué espera ("Activando…"), en lugar del texto; va siempre, para que el aviso le guarde su lugar |
| `disabled` | `boolean` | `false` | la acción del botón no se puede usar ahora: se ve a la mitad y un toque no hace nada; gana a `busy`, también cuando lo que se apaga es su grupo (`fieldset`) |

## Snippets

| Snippet | Description |
|---|---|
| `children` | en lugar de `text`, para un texto con énfasis |

## Events

| Event | Signature | Description |
|---|---|---|
| `onactivate` | `() => void` | al tocar el aviso, que con él es un botón: una acción que hace algo en la página. Con `href` sigue siendo un enlace y se llama al usarlo, sin detenerlo |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda el símbolo de success, warning y danger, el mismo del badge de hecho, requiere atención y falló, y el que gira mientras espera
- `shared/wait`: cuándo se ve la espera, después de 300 ms

## Tests

| File | Description |
|---|---|
| `tests/Notice.svelte.test.ts` | el aviso sin acción, con su rol de estado o de alerta, el símbolo de cada tono, el aviso de los nombres que se quitan, el enlace cuando la acción lleva a otra página, el enlace que avisa al producto sin detenerse y el botón cuando la hace ahí mismo, que no se usa apagado. Mientras espera, con `text` o con sus hijos: el símbolo que gira y `busyLabel` después de 300 ms, nada antes, el toque que no hace nada desde el primer instante y que apagado gana (jsdom) |
| `tests/Notice.browser.test.ts` | con acción es un enlace o un botón; el botón hace su acción desde el teclado y, mientras espera, conserva el foco y un toque o Enter no hacen nada; el enlace que se abre aparte abre otra pestaña sin acceso a la página ni a su dirección; el que tiene `onactivate` avisa al usarse y llega a su destino. Mientras espera: el mismo alto en cada cuadro con textos de uno y de dos renglones, un texto que sale antes de que entre el otro, lo que oye un lector de pantalla, el símbolo quieto con menos movimiento y su color con colores forzados |
