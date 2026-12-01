# Badge

Insignia de estado: con un `status` lleva el símbolo de ese estado en contorno y su tono; compacta, es solo el símbolo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
| `status` | `Status` | | |
| `tone` | `'neutral' \| 'accent' \| 'draft'` | `'neutral'` | |
| `compact` | `boolean` | `false` | |

## Internal pieces

- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Badge.svelte.test.ts` | el símbolo y el tono de cada estado, la insignia sin icono y el nombre accesible de la compacta (jsdom) |
| `tests/Badge.browser.test.ts` | el tamaño y el tono de la compacta y su lugar en una fila |
