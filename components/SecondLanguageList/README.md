# SecondLanguageList

Los nombres de una lista editable en un segundo idioma: un campo por fila de la lista principal, en su orden. Deprecado: usa `Field`; se quita en v0.16.0. Mientras tanto funciona igual.

## Import

```js
import SecondLanguageList from "@deducoder/telar/components/SecondLanguageList.svelte";
```

## Use

Textos del producto: `label`, `help` y el texto del error de cada fila.

Son los nombres de una `EditableList` en un segundo idioma: `source` recibe las filas de la lista principal y hay un campo de nombre por cada una, en su orden, con el nombre principal como texto de ejemplo mientras está vacío. Cuando la principal agrega, quita o mueve una fila, la lista la sigue y cada texto se queda con su fila. No tiene agregar, quitar ni mover: el orden, cuántas filas hay y lo demás de cada fila los manda la lista principal. El selector de idioma lo pone el producto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `source` | `{ id: string; name: string }[]` | obligatorio | |
| `values` | `Record<string, string>` | obligatorio | enlazable; guarda lo escrito por el `id` de cada fila |
| `label` | `string` | obligatorio | el nombre de cada campo, como "Nombre en inglés" |
| `name` | `string` | | con `name` cada campo viaja con su formulario, también sin JavaScript, una vez por fila y en el orden de la lista principal |
| `errors` | `Record<string, string>` | `{}` | el texto del error por el `id` de su fila: pone el campo en rojo y el texto en una línea debajo, que empieza en el borde del campo |
| `errorLine` | `(position: number, text: string) => string` | | como en `EditableList`, arma la línea del error para que diga cuál fila y por qué |
| `help` | `string` | | la ayuda bajo la lista |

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
