# Tracker

Pastilla para seguir desde otra pantalla un proceso en curso, o varios. Deprecado: usa `Steps`; se quita en v0.16.0.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `href` | `string` | obligatorio | |
| `label` | `string` | obligatorio | |
| `status` | `string` | obligatorio | |
| `code` | `string` | | |
| `steps` | `string[]` | obligatorio | |
| `step` | `number` | obligatorio | |
| `stepsLabel` | `string` | obligatorio | |
| `ready` | `boolean` | `false` | |
| `many` | `{ title: string; detail: string }` | | |
| `inline` | `boolean` | `false` | |
| `hold` | `'menu' \| 'none'` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Tracker.svelte.test.ts` | el enlace, su zona, el estado listo y varios procesos, y el aviso de que se quita (jsdom) |
| `tests/Tracker.browser.test.ts` | sus medidas y su lugar frente a la barra de resumen y las hojas |
