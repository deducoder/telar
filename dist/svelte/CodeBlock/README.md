# CodeBlock

Bloque de código de un ejemplo, con pestañas de Svelte y HTML, números de línea, sintaxis pintada y copiar. Es para sitios de documentación.

## Import

```js
import CodeBlock from "telar/components/CodeBlock.svelte";
```

## Use

Textos del producto: `file`, `label`, `copyLabel` y `copiedLabel`, y `kind`.

El código de un ejemplo en un bloque (`t-codeblock`, 10 Docs), para sitios de documentación como el playground, no para una app. Con las dos versiones, la cabecera trae las pestañas Svelte y HTML (con las flechas, Inicio y Fin se pasa de una a otra); con una sola, la muestra sin pestañas. Debajo va el código en IBM Plex Mono 13/22 con su número de línea, y en el teléfono conserva ese tamaño: el bloque lleva `text-size-adjust: 100%` (y `-webkit-text-size-adjust`), así que Safari del iPhone no agranda el código porque sus líneas sean más anchas que la pantalla; y los colores salen de los tokens `--code-keyword`, `--code-tag`, `--code-attr` y `--code-string` (con valor en claro y en oscuro, y 4.5:1 o más sobre `surface-alt`); los signos, los comentarios y los números de línea van en `--text-muted`. Las líneas nunca se cortan ni se parten: el bloque se desplaza de lado, y se llega a él con el teclado.

El botón de copiar deja en el portapapeles el código de la pestaña elegida, sin los números de línea; si la página no tiene portapapeles (una dirección que no es segura) copia con la orden antigua. Al copiar, el icono pasa a check y la cabecera dice `copiedLabel` por 2 s, anunciado como estado; después vuelve sola, y copiar otra vez antes empieza los 2 s de nuevo. `oncopy` y `oncopyerror` avisan con el código y la pestaña.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `svelte` | `string` | | el código como texto: el componente |
| `html` | `string` | | el código como texto: lo que dibuja |
| `file` | `string` | obligatorio | el nombre del archivo |
| `kind` | `string` | | el tipo, si lo hay ("Componente OptionGroup", "Solo clases") |
| `label` | `string` | obligatorio | el nombre del código para un lector de pantalla |
| `copyLabel` | `string` | obligatorio | |
| `copiedLabel` | `string` | obligatorio | lo que dice la cabecera 2 s después de copiar |
| `compact` | `boolean` | `false` | con `compact` (en el teléfono; el ancho en que se compacta lo decide quien lo usa) no muestra el tipo y estrecha los números de línea |
| `tab` | `Version` | `'svelte'` | `'svelte'` o `'html'`; enlazable |

## Events

| Evento | Firma |
|---|---|
| `oncopy` | `(code: string, tab: Version) => void` |
| `oncopyerror` | `(code: string, tab: Version) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `code-highlight`: separa el código en tokens para pintar su sintaxis
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CodeBlock.svelte.test.ts` | la cabecera, las pestañas, el teclado y copiar (jsdom) |
| `tests/code-highlight.test.ts` | los tokens de sintaxis que salen del código |
| `tests/CodeBlock.browser.test.ts` | su dibujo en claro y oscuro, también con una sola versión |
