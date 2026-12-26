# PubHead

**Deprecated.** Nada lo reemplaza. Se quita en v0.16.0.

Encabezado de la página pública, con el botón de idioma y, si lo hay, el de historial.

## Import

```js
import PubHead from "@deducoder/telar/components/PubHead.svelte";
```

## Use

El encabezado de la página pública (`t-pubhead`): el idioma a la izquierda y el historial a la derecha, como botones de icono sueltos (`t-iconbtn`), sin barra ni fondo.

El historial solo aparece cuando lo hay: se pasa `historyHref` (enlace) u `onhistory` (botón). `onlang` y `onhistory` los resuelve el producto.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `langLabel` | `string` | obligatorio | el nombre del botón de idioma para un lector de pantalla |
| `historyLabel` | `string` | obligatorio | el nombre del botón de historial para un lector de pantalla |
| `langHref` | `string` | | hace del idioma un enlace que funciona sin script |
| `historyHref` | `string` | | la dirección del historial, que hace de su botón un enlace; sin él ni `onhistory`, el historial no sale |
| `langIcon` | `string` | | la ruta del icono de idioma, de 960 unidades; sin él, un globo |
| `historyIcon` | `string` | | la ruta del icono de historial, de 960 unidades; sin él, un reloj con una flecha |
| `langHold` | `'menu' \| 'none'` | | `menu` deja el menú del navegador al mantener el enlace del idioma y `none` lo quita; sin él lo decide `telar.css`; solo con `langHref` |
| `historyHold` | `'menu' \| 'none'` | | `menu` deja el menú del navegador al mantener el enlace del historial y `none` lo quita; sin él lo decide `telar.css`; solo con `historyHref` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onlang` | `() => void` | al tocar el botón de idioma, también si es un enlace |
| `onhistory` | `() => void` | al tocar el botón de historial, también si es un enlace; con solo este evento, el historial es un botón |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que se quita

## Tests

| File | Description |
|---|---|
| `tests/PubHead.svelte.test.ts` | sus dos botones, como enlace o como botón, y el aviso de que se quita (jsdom) |
| `tests/PubHead.browser.test.ts` | su posición y los iconos |
