# WideRows

**Deprecated.** Usa `Table`. Se quita en v0.17.0.

Lista ancha de escritorio en filas alineadas en columnas, donde cada fila es un enlace.

## Import

```js
import WideRows from "@deducoder/telar/components/WideRows.svelte";
```

## Use

Lo mismo, con su reemplazo:

```svelte
<Table
	label="Elementos"
	columns={[
		{ key: 'name', label: 'Nombre' },
		{ key: 'code', label: 'Clave' },
		{ key: 'date', label: 'Fecha' },
		{ key: 'total', label: 'Total', type: 'number' }
	]}
	rows={[
		{ id: 'uno', path: '/uno', name: 'Elemento uno', code: 'A-01', date: '12 mar', total: 1204 },
		{ id: 'dos', path: '/dos', name: 'Elemento dos', code: 'A-02', date: '14 mar', total: 830 }
	]}
	href={(row) => row.path}
/>
```

Textos del producto: `label` y, de cada columna de `columns`, su `label`; los textos de `rows` los pone el producto.

Una lista ancha de escritorio como filas con columnas (`t-wrows`): un encabezado (`t-wrows-head`) y una fila (`t-wrow`, un enlace) por elemento de `rows`, todas sobre las mismas columnas, que salen de `--t-cols`. Cada fila es una superficie, nunca una tabla con líneas.

La primera columna es la principal y lleva debajo su `note`; las columnas `numeric` se alinean a la derecha (`t-num`).

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `Column[]` | obligatorio | las columnas en su orden: `key`, la llave de su celda; `label`, su encabezado, y `numeric` si son números, que van a la derecha |
| `rows` | `Row[]` | obligatorio | las filas: `id`, `href`, a dónde lleva; `cells`, el texto de cada celda por la `key` de su columna; `note`, una línea corta bajo la primera, y `hold`, que conserva (`menu`) o quita (`none`) el menú del navegador al mantener presionada la fila |
| `cols` | `string` | obligatorio | el valor de `--t-cols`: una pista por columna y una más para el final de la fila |
| `label` | `string` | obligatorio | de qué es la lista, para un lector de pantalla; no se ve |
| `current` | `string` | | el `id` de la fila elegida, que lleva el contorno de acento |

## Snippets

| Snippet | Description |
|---|---|
| `end` | opcional; lo que va al final de cada fila en lugar del chevron; recibe la fila (`Row`) |

## Events

| Event | Signature | Description |
|---|---|---|
| `onopen` | `(id: string) => void` | al tocar una fila, en lugar de seguir su enlace; recibe su `id` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez en desarrollo que se quita

## Tests

| File | Description |
|---|---|
| `tests/WideRows.svelte.test.ts` | el encabezado, las celdas, la fila actual y al tocarla (jsdom) |
| `tests/WideRows.leaving.svelte.test.ts` | que funciona igual y avisa una sola vez en desarrollo, con su reemplazo y la versión que lo quita (jsdom) |
