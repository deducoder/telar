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
| `searching` | `string` | | lo que dice la lista mientras el producto busca y todavía no hay nada que mostrar |
| `valueLabel` | `string` | | el nombre de lo elegido, cuando no está en `options` |
| `help` | `string` | | |
| `optional` | `string` | | que se puede dejar vacío, con la palabra del producto: `opcional` |
| `error` | `string` | | sale al salir del campo o al enviar su formulario |
| `checking` | `string` | | |
| `success` | `string` | | se quita al volver a escribir |
| `submitted` | `boolean` | `false` | |

## Events

| Evento | Firma | |
|---|---|---|
| `onsearch` | `(text: string) => void` | recibe lo escrito en cada cambio, y vacío cuando se quiere ver todo; con él, la lista muestra `options` tal como llegan |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/anchored`: la lista sobre el contenido, junto a su campo: dónde va, cuándo se ve y qué la cierra
- `shared/answers`: dice lo que está mal al salir del campo o al enviar su formulario, como `Field`
- `shared/form`: toma o deja lo escrito antes de enviar su formulario, y vuelve al inicio cuando se reinicia
- `shared/motion`: lee la duración y la curva con que cambia el alto de la lista
- `shared/search`: compara un texto sin acentos ni mayúsculas y dice qué parte de un nombre se marca
- `FieldFrame`: el nombre, la ayuda y la respuesta

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Autocomplete.server.test.ts` | que sin JavaScript funcione con el `select` del navegador |
| `tests/Autocomplete.svelte.test.ts` | qué opciones salen con lo escrito, cómo se elige y qué queda en el campo y en su formulario (jsdom) |
| `tests/Autocomplete.browser.test.ts` | dónde aparece la lista, también sobre una hoja, un panel lateral y un diálogo, y cómo se abre y se cierra |
| `tests/Autocomplete.motion.browser.test.ts` | cómo llega y se va la lista, y cómo cambia de alto |
| `tests/Autocomplete.keyboard.browser.test.ts` | que la lista quede entera sobre el teclado de un teléfono |
