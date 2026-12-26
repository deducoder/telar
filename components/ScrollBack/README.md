# ScrollBack

Botón o encabezado de regreso que aparece cuando el de la página sale de la pantalla.

## Import

```js
import ScrollBack from "@deducoder/telar/components/ScrollBack.svelte";
```

## Use

```svelte
<h1 bind:this={heading}>Elemento uno</h1>
<ScrollBack target={heading} backLabel="Regresar" title="Elemento uno" onback={() => history.back()} />
```

Mientras `target` está en la pantalla, el flotante no se ve ni recibe el foco. Regresar lo hace el producto en `onback`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `target` | `HTMLElement` | | el elemento cuya salida de pantalla hace aparecer el flotante, como el botón de regresar o el título de la página; sin él no aparece |
| `backLabel` | `string` | obligatorio | el nombre del botón de regresar para un lector de pantalla |
| `title` | `string` | | con `title` el flotante es un encabezado; sin él, solo el botón |

## Snippets

| Snippet | Description |
|---|---|
| `end` | opcional; acciones al final del encabezado; solo con `title` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onback` | `() => void` | al tocar el botón de regresar; el producto regresa a la pantalla anterior |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/ScrollBack.svelte.test.ts` | cuándo aparece, sus dos formas y el foco (jsdom) |
