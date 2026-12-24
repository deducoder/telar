# Autocomplete

El campo para elegir una opción entre decenas o cientos: sugiere las que tienen lo que se escribe, sin recorrer toda la lista.

Además acepta los atributos de `<input>`, menos `value`, `type`, `class` y `list`. Si le pasas un evento que la pieza también usa, corren los dos: primero el suyo y luego el tuyo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `options` | `{ value: string; label: string }[]` | obligatorio | lo que se puede elegir, en el orden del producto; con `onsearch`, lo que encontró |
| `value` | `string \| null` | | el `value` de la opción elegida; enlazable, y sin ninguna es `null` |
| `label` | `string` | obligatorio | el nombre del campo y de su lista |
| `emptyLabel` | `(text: string) => string` | obligatorio | lo que dice la lista cuando ninguna opción tiene lo escrito, que recibe |
| `countLabel` | `(count: number) => string` | obligatorio | cuántas opciones hay, para un lector de pantalla: `4 ciudades` |
| `clearLabel` | `string` | obligatorio | el nombre del botón que deja el campo vacío |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: la lista sobre el contenido, junto a su campo: dónde va, cuándo se ve y qué la cierra
- `shared/search`: compara un texto sin acentos ni mayúsculas y dice qué parte de un nombre se marca
- `FieldFrame`: el nombre del campo

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Autocomplete.svelte.test.ts` | qué opciones salen con lo escrito, cómo se elige y qué queda en el campo y en su formulario (jsdom) |
| `tests/Autocomplete.browser.test.ts` | dónde aparece la lista, también sobre una hoja, un panel lateral y un diálogo, y cómo se abre y se cierra |
