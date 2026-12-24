# CardRow

Fila de tarjetas destacadas que se desliza en horizontal y se detiene en cada una. Deprecado: se quita en v0.16.0 y nada lo reemplaza.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `full` | `boolean` | `false` | la fila de una en una, cada tarjeta a todo el ancho (`t-cardrow--full`); `PageDots` va justo después |
| `small` | `boolean` | `false` | tarjetas chicas que venden, de 144 (`t-cardrow--small`): otros de su sección bajo el detalle de algo que se vende, con foto o ícono, nombre y precio, sin agregar |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CardRow.svelte.test.ts` | su marcado, `full`, `small`, su nombre accesible que no trae texto propio y el aviso de que se quita (jsdom) |
| `tests/CardRow.browser.test.ts` | el deslizamiento, la alineación, que no avanza sola y la fila de tarjetas chicas de 144 que asoma la siguiente a 390 |
