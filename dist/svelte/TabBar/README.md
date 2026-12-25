# TabBar

Barra de pestañas de la navegación principal.

## Import

```js
import TabBar from "@deducoder/telar/components/TabBar.svelte";
```

## Use

Textos del producto: `label` y el `label` de cada pestaña en `tabs`.

`onselect` y `onreselect` los resuelve el producto. Cada pestaña es un `<a href>` y la actual lleva `aria-current="page"`. Tocar la pestaña actual en su propia página sube al inicio; tocarla desde una página hija (otra ruta bajo la pestaña) navega a la pestaña.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `tabs` | `Tab[]` | obligatorio | cada pestaña lleva `href`, `icon`, y `count` y `countLabel` opcionales (la frase completa del conteo para el lector de pantalla) |
| `current` | `number` | obligatorio | el índice donde está la persona |
| `label` | `string` | obligatorio | |
| `scroller` | `HTMLElement` | | |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(index: number) => void` |
| `onreselect` | `(index: number) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero
- `shared/page-change`: avisa que el cambio de página que empieza el toque va hacia el lado de la pestaña tocada

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/TabBar.svelte.test.ts` | las pestañas como enlaces, la actual y qué pasa al tocarlas (jsdom) |
