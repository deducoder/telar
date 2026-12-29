# TabBar

Barra de pestañas de la navegación principal.

## Import

```js
import TabBar from "@deducoder/telar/components/TabBar.svelte";
```

## Use

```svelte
<script lang="ts">
	const tabs = [
		{ href: "/", label: "Inicio", icon: home },
		{ href: "/lista", label: "Lista", icon: list, count: 3, countLabel: "3 pendientes" }
	];
</script>

<TabBar {tabs} current={0} label="Secciones" />
```

Cada pestaña es un `<a href>` y la actual lleva `aria-current="page"`. Tocar la pestaña actual en su propia página sube al inicio; tocarla desde una página hija (otra ruta bajo la pestaña) navega a la pestaña. `onselect` y `onreselect` los resuelve el producto.

En una pantalla completa la pone `TabScreen` o `AppShell`, con su lugar ya calculado.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `tabs` | `Tab[]` | obligatorio | cada pestaña lleva `href`, su texto (`label`), `icon` (la ruta del ícono, de 960 unidades), y `count` y `countLabel` opcionales (la frase completa del conteo para el lector de pantalla); el conteo se ve hasta 9+ y con 0 no sale; `hold` opcional: `menu` deja el menú del navegador al mantener su enlace y `none` lo quita |
| `current` | `number` | obligatorio | el índice donde está la persona |
| `label` | `string` | obligatorio | el nombre de la barra para un lector de pantalla |
| `scroller` | `HTMLElement` | | el contenedor que se desplaza, el que sube al inicio al tocar la pestaña actual; sin él, la ventana |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(index: number) => void` | al tocar una pestaña que no es la actual, antes de que su enlace cambie de página; recibe su índice |
| `onreselect` | `(index: number) => void` | al tocar la pestaña actual en su propia página, después de pedir que suba al inicio; desde una página hija no se llama; recibe su índice |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/travel`: hacia dónde viaja la marca, para que su borde de adelante salga primero
- `shared/page-change`: avisa que el cambio de página que empieza el toque va hacia el lado de la pestaña tocada

## Tests

| File | Description |
|---|---|
| `tests/TabBar.names.browser.test.ts` | los nombres en un renglón a 320, 359, 360 y 390 con cinco lugares, sin tocarse, y el número sobre un ícono |
| `tests/TabBar.svelte.test.ts` | las pestañas como enlaces, la actual y qué pasa al tocarlas (jsdom) |
