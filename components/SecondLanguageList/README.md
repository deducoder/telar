# SecondLanguageList

Los nombres de una lista editable en un segundo idioma: un campo por fila de la lista principal, en su orden. Deprecado: usa `Field`; se quita en v0.16.0.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `source` | `{ id: string; name: string }[]` | obligatorio | |
| `values` | `Record<string, string>` | obligatorio | enlazable |
| `label` | `string` | obligatorio | |
| `name` | `string` | | |
| `errors` | `Record<string, string>` | `{}` | |
| `errorLine` | `(position: number, text: string) => string` | | |
| `help` | `string` | | |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SecondLanguageList.svelte.test.ts` | un campo por fila de la lista principal en su orden, con el nombre principal de ejemplo, sin agregar, quitar ni mover, cómo sigue a la lista principal sin perder lo escrito en cada fila y el error de una fila, y el aviso de que se quita (jsdom) |
| `tests/SecondLanguageList.server.test.ts` | dibujada en el servidor, cada campo con su nombre y lo escrito, para enviarse sin JavaScript |
| `tests/SecondLanguageListForm.browser.test.ts` | un formulario sin JavaScript envía cada nombre con su nombre de campo, en el orden de la lista principal |
| `tests/SecondLanguageList.browser.test.ts` | la línea de un error empieza en el borde de su campo |
