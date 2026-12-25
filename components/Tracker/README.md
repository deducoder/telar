# Tracker

Pastilla para seguir desde otra pantalla un proceso en curso, o varios. Deprecado: usa `Steps`; se quita en v0.16.0. Mientras tanto funciona igual.

## Import

```js
import Tracker from "@deducoder/telar/components/Tracker.svelte";
```

## Use

Textos del producto: `label`, `status`, `code` opcional, `steps`, `step` y `stepsLabel`.

Toda la pastilla es el toque y no lleva botones adentro. Va en su propia zona sobre el borde de abajo; con una barra de resumen se pone en su `above` con `inline`, a 8 arriba de ella. El contenido reserva las alturas de la zona más 24. Sale cuando el proceso termina, y no aparece sobre la pantalla del proceso ni bajo una hoja: eso lo decide el producto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `href` | `string` | obligatorio | a donde lleva: la pantalla del proceso, o el historial si hay varios |
| `label` | `string` | obligatorio | el nombre accesible de toda la pastilla |
| `status` | `string` | obligatorio | el estado en palabras |
| `code` | `string` | | |
| `steps` | `string[]` | obligatorio | las etiquetas, en orden |
| `step` | `number` | obligatorio | el índice donde va |
| `stepsLabel` | `string` | obligatorio | lo que oye el lector, como "Paso 2 de 4: En proceso" |
| `ready` | `boolean` | `false` | con `ready` solo cambia el texto de `status`: mismo color, sin icono |
| `many` | `{ title: string; detail: string }` | | con `many` (`title` y `detail`, como "2 en curso" y "1 listo · 1 en proceso") dice cuántos van en curso con un conteo debajo, y `href` abre el historial |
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
