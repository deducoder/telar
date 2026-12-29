# Badge

Insignia de estado: con un `status` lleva el símbolo de ese estado en contorno y su tono. Compacta, es solo el símbolo; sin relleno (`plain`), símbolo y nombre en la línea de detalle.

## Import

```js
import Badge from "@deducoder/telar/components/Badge.svelte";
```

## Use

```svelte
<Badge status="running" label="En curso" plain />
```

Texto del producto: `label`.

Es la misma insignia `t-badge`, no una pieza nueva. Los símbolos viven en `components/shared/status.ts`, que también usan `Notice` y `Toast` para success, warning y danger. En curso va en azul (info) y lo que requiere atención, en naranja (warning).

### Which form

Una forma por lista:

- **Compacta** (`compact`), en una lista de filas que abren su detalle: la fila muestra solo el símbolo, al borde derecho antes del chevron. Con un cursor, al pasar sobre el símbolo aparece el nombre del estado; en el teléfono no hay nada que revelar.
- **Sin relleno** (`plain`), donde el elemento se lee: la vista detallada, una tarjeta que se trabaja ahí mismo y una fila que no abre nada. El estado va con su nombre en la línea de detalle.
- **Con relleno**, solo para lo suelto, como un estado de acento.

### Long text

Con relleno es para un texto corto: al final de la cabecera de una tarjeta, y al final o en la segunda línea de una fila, el que no cabe se corta con «…». Sin relleno, uno largo se parte en las líneas que necesite, salvo en la segunda línea de una fila fija, donde termina en «…».

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el texto de la insignia; en la compacta no se ve y es el nombre que dice el lector de pantalla |
| `status` | `Status` | | con `status` (`done`, `running`, `waiting`, `scheduled`, `paused`, `failed`, `attention` o `disabled`) lleva el símbolo de su estado, en contorno, y su tono: la forma dice el estado y el color lo refuerza |
| `tone` | `'neutral' \| 'accent' \| 'draft'` | `'neutral'` | sin `status`, `tone` es `neutral` (por omisión), `accent` o `draft`, y ninguno lleva icono |
| `compact` | `boolean` | `false` | con `compact` y un `status` se ve solo el símbolo, en su tono y sin fondo (`t-badge--compact`, 24 × 24), con `role="img"` y el `label` como `aria-label` |
| `plain` | `boolean` | `false` | lo deja sin relleno, en su tono, de 13/18, o de 15/22 bajo el título de una hoja, un diálogo o un panel (`t-badge--plain`) |
| `role` | `'status' \| 'timer'` | | para una insignia cuyo texto cambia mientras la persona está en la página, así un lector de pantalla lo dice: `status` para un estado que cambia solo, como abierto y cerrado; `timer` para una cuenta que corre. Una insignia que no cambia no lo lleva. La compacta sigue siendo una imagen con su nombre |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| File | Description |
|---|---|
| `tests/Badge.svelte.test.ts` | el símbolo y el tono de cada estado, que nunca queda solo en su color, la insignia sin icono, el nombre accesible de la compacta, la clase de la que no lleva relleno y el rol de estado o de cuenta, que la compacta no toma (jsdom) |
| `tests/Badge.browser.test.ts` | el tamaño y el tono de la compacta y su lugar en una fila, que los ocho símbolos son círculos del mismo tamaño y el de en curso queda quieto, que `neutral`, `accent` y `draft` conservan su fondo, su letra y su alto, sin borde ni símbolo, en claro y en oscuro, y la insignia sin relleno: su tono, su altura, su contraste AA en claro y en oscuro y su lugar en la línea de detalle de una fila, y la insignia con rol, que se ve igual que sin él |
