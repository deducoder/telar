# Toolbar

Barra de herramientas de escritorio con búsqueda, cambio de vista y píldoras.

## Import

```js
import Toolbar from "@deducoder/telar/components/Toolbar.svelte";
```

## Use

Textos del producto: `searchLabel`, `viewsLabel` y el `label` de cada una de las `views`.

La barra de herramientas de escritorio (`t-toolbar`): la búsqueda (`t-affix`, `search` enlazable, `onsearch`) al inicio y, al final de la misma línea, las vistas como `t-seg t-seg--icons` (por ejemplo lista y cuadrícula; cada una con su `icon`, `view` enlazable y `onview`).

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `searchLabel` | `string` | obligatorio | el marcador y el nombre de la búsqueda |
| `search` | `string` | `''` | enlazable |
| `viewsLabel` | `string` | | |
| `views` | `View[]` | | sin `views` no hay control |
| `view` | `string` | | enlazable |

## Snippets

| Snippet | |
|---|---|
| `pills` | opcional; las píldoras del snippet `pills` van en su propia fila (`t-toolbar-pills`), debajo |

## Events

| Evento | Firma |
|---|---|
| `onsearch` | `(value: string) => void` |
| `onview` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Toolbar.svelte.test.ts` | la búsqueda, las vistas y las píldoras (jsdom) |
| `tests/Toolbar.browser.test.ts` | la disposición de la barra y de las filas de `WideRows` |
