# OptionalList

Lista opcional al final de una hoja, que se pliega y dice en palabras lo elegido.

## Import

```js
import OptionalList from "@deducoder/telar/components/OptionalList.svelte";
```

## Use

```svelte
<OptionalList title="Extras" summary="Sin uno">
	<Checkbox label="Elemento uno" bind:checked={first} />
	<Checkbox label="Elemento dos" bind:checked={second} />
</OptionalList>
```

Textos del producto: `title` y `summary`.

Es la cabecera de `Disclosure` para una lista opcional al final de una hoja: lo que se puede quitar (todo incluido) o los extras (todo en 0). Empieza abierta. Lo obligatorio nunca se pliega.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | obligatorio | nombra lo que contiene la lista, como "Ingredientes" |
| `summary` | `string` | obligatorio | lo elegido en palabras: "Todos" si nada cambió, "Sin uno" o "Sin dos" si se quitaron; nunca una cuenta en dígitos |
| `folded` | `boolean` | `false` | la deja plegada, y el producto decide cuándo (por ejemplo, con un interruptor del dueño, que no es de Telar) |
| `id` | `string` | | con `id` recuerda abierto o plegado mientras la persona siga en la pantalla |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; la lista |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Disclosure`: la cabecera y el plegado

## Tests

| File | Description |
|---|---|
| `tests/OptionalList.svelte.test.ts` | la cabecera, el resumen y si empieza plegada (jsdom) |
| `tests/OptionalList.browser.test.ts` | el área de la cabecera y el giro de su flecha |
