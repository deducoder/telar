# MultiChoice

Selección de varias opciones: filas en línea con seis o menos y, con más, un resumen que abre una hoja.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | |
| `value` | `string[]` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `summary` | `(chosen: Option[]) => string` | obligatorio | |
| `count` | `(chosen: number, total: number) => string` | obligatorio | |
| `doneLabel` | `string` | obligatorio | |
| `closeLabel` | `string` | obligatorio | |
| `section` | `boolean` | `true` | |

## Events

| Evento | Firma |
|---|---|
| `onchange` | `(value: string[]) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Sheet`: la selección cuando hay más de seis opciones

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/MultiChoice.svelte.test.ts` | las dos formas según cuántas opciones hay (jsdom) |
| `tests/MultiChoice.browser.test.ts` | su sección en una hoja y el check dentro de un formulario |
