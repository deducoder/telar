# CodeBlock

Bloque de código de un ejemplo, con pestañas de Svelte y HTML, números de línea, sintaxis pintada y copiar. Es para sitios de documentación.

## Import

```js
import CodeBlock from "@deducoder/telar/components/CodeBlock.svelte";
```

## Use

```svelte
<CodeBlock svelte={code} html={markup} file="Ejemplo.svelte" label="Código de Ejemplo.svelte" copyLabel="Copiar código" copiedLabel="Copiado" />
```

Textos del producto: `file`, `label`, `copyLabel` y `copiedLabel`, y `kind`.

El código de un ejemplo en un bloque (`t-codeblock`), para sitios de documentación como el playground, no para una app.

Con las dos versiones, la cabecera trae las pestañas Svelte y HTML (con las flechas, Inicio y Fin se pasa de una a otra); con una sola, la muestra sin pestañas.

### Code

Debajo va el código en IBM Plex Mono 13/22 con su número de línea. Las líneas nunca se cortan ni se parten: el bloque se desplaza de lado, y se llega a él con el teclado.

Y en el teléfono conserva ese tamaño: el bloque lleva `text-size-adjust: 100%` (y `-webkit-text-size-adjust`), así que Safari del iPhone no agranda el código porque sus líneas sean más anchas que la pantalla.

Los colores salen de los tokens `--code-keyword`, `--code-tag`, `--code-attr` y `--code-string` (con valor en claro y en oscuro, y 4.5:1 o más sobre `surface-alt`); los signos, los comentarios y los números de línea van en `--text-muted`.

### Copy

El botón de copiar deja en el portapapeles el código de la pestaña elegida, sin los números de línea. Si la página ya copia ese código desde otro lugar, no pases `copyLabel` y el bloque va sin botón. Si la página no tiene portapapeles (una dirección que no es segura) copia con la orden antigua.

Al copiar, el icono pasa a check y la cabecera dice `copiedLabel` por 2 s, anunciado como estado; después vuelve sola, y copiar otra vez antes empieza los 2 s de nuevo. `oncopy` y `oncopyerror` avisan con el código y la pestaña.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `svelte` | `string` | | el código como texto: el componente |
| `html` | `string` | | el código como texto: lo que dibuja |
| `file` | `string` | obligatorio | el nombre del archivo |
| `kind` | `string` | | el tipo, si lo hay ("Componente OptionGroup", "Solo clases") |
| `label` | `string` | obligatorio | el nombre del código para un lector de pantalla |
| `copyLabel` | `string` | | el nombre del botón de copiar, que solo muestra su ícono, para un lector de pantalla, como "Copiar código"; sin él no hay botón |
| `copiedLabel` | `string` | | lo que dice la cabecera al copiar |
| `compact` | `boolean` | `false` | con `compact` (en el teléfono; el ancho en que se compacta lo decide quien lo usa) no muestra el tipo y estrecha los números de línea |
| `tab` | `Version` | `'svelte'` | la versión que se ve, `'svelte'` o `'html'`; enlazable. Si esa no se pasó, se ve la otra |

## Events

| Event | Signature | Description |
|---|---|---|
| `oncopy` | `(code: string, tab: Version) => void` | cuando el código ya se copió; recibe el código y su pestaña |
| `oncopyerror` | `(code: string, tab: Version) => void` | cuando no se pudo copiar; recibe el código y su pestaña, y la cabecera no dice nada |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `code-highlight`: separa el código en tokens para pintar su sintaxis
- `shared/clipboard`: copia un texto con el portapapeles y, si el navegador no lo deja, con el comando viejo

## Tests

| File | Description |
|---|---|
| `tests/CodeBlock.svelte.test.ts` | la cabecera, las pestañas, el teclado y copiar (jsdom) |
| `tests/code-highlight.test.ts` | los tokens de sintaxis que salen del código |
| `tests/CodeBlock.browser.test.ts` | su dibujo en claro y oscuro, también con una sola versión |
