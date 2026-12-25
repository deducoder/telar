# PubHead

Encabezado de la página pública, con el botón de idioma y, si lo hay, el de historial. Deprecado: se quita en v0.16.0 y nada lo reemplaza. Mientras tanto funciona igual.

## Import

```js
import PubHead from "@deducoder/telar/components/PubHead.svelte";
```

## Use

Textos del producto: `langLabel` y `historyLabel`, los nombres de sus dos botones.

El encabezado de la página pública (`t-pubhead`): el idioma a la izquierda y el historial a la derecha, como botones de icono sueltos (`t-iconbtn`), sin barra ni fondo. El historial solo aparece cuando lo hay: se pasa `historyHref` (enlace) u `onhistory` (botón). `onlang` y `onhistory` los resuelve el producto. `langIcon` y `historyIcon` cambian el trazo de los iconos (960 unidades).

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `langLabel` | `string` | obligatorio | |
| `historyLabel` | `string` | obligatorio | |
| `langHref` | `string` | | hace del idioma un enlace que funciona sin script |
| `historyHref` | `string` | | |
| `langIcon` | `string` | el icono de idioma | |
| `historyIcon` | `string` | el icono de historial | |
| `langHold` | `'menu' \| 'none'` | | |
| `historyHold` | `'menu' \| 'none'` | | |

## Events

| Evento | Firma |
|---|---|
| `onlang` | `() => void` |
| `onhistory` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/PubHead.svelte.test.ts` | sus dos botones, como enlace o como botón, y el aviso de que se quita (jsdom) |
| `tests/PubHead.browser.test.ts` | su posición y los iconos |
