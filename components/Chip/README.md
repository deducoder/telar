# Chip

Una palabra que filtra al tocarla, o que se quita con su X.

## Import

```js
import Chip from "@deducoder/telar/components/Chip.svelte";
```

## Use

```svelte
<script>
	let active = $state(false);
</script>

<Chip label="Activos" bind:pressed={active} />
```

El producto guarda si está encendido y filtra al momento, sin botón de «Aplicar». Encendido lleva una palomita en un círculo lleno y no cambia de ancho, así nada se mueve alrededor.

### One that is removed

Con `onremove` lleva una X y ya no es un filtro: es algo que ya está puesto. Solo se toca la X, y `removeLabel` dice qué quita, porque es lo único que oye un lector de pantalla en ella.

```svelte
<Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => (tags = tags.filter((tag) => tag !== 'Diseño'))} />
```

`onremove` solo avisa: el producto lo quita de su lista. Si antes pregunta, el `Chip` sigue ahí completo hasta que la lista cambie. Van en un `ChipGroup`, que cierra el hueco y lleva el foco a la siguiente X.

Filtra o se quita, nunca las dos: con las dos, sus tipos no lo aceptan.

### Text

`label` es corto, de una o dos palabras. Uno que no cabe se corta con «…», y un lector de pantalla lo oye completo.

### How many there are

`count` dice cuántos hay de lo que filtra, al final: así se sabe qué se va a encontrar antes de tocar. También con 0.

### Size

`size` es el alto: 40, o 32 con `small`, para una barra o una tarjeta. El dedo siempre tiene 44.

### Something at its start

`start` lleva un símbolo (`t-ico`) o un `Avatar` antes del texto. Al encender el filtro, la palomita toma su lugar y el texto no se mueve. El `Avatar` mide 32 y va con `decorative`, porque su nombre ya está escrito al lado.

```svelte
<Chip label="Ana Ruiz" bind:pressed={ana}>
	{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}
</Chip>
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que dice, en una o dos palabras |
| `pressed` | `boolean` | `false` | en un filtro, si está encendido; enlazable |
| `count` | `number` | | en un filtro, cuántos hay, al final |
| `removeLabel` | `string` | | obligatorio con `onremove`: lo que se oye en la X, como «Quitar Diseño» |
| `size` | `'small' \| 'default'` | `'default'` | 32 o 40 de alto |
| `disabled` | `boolean` | `false` | se ve pero no se toca |

## Snippets

| Snippet | Description |
|---|---|
| `start` | un símbolo o un `Avatar` antes del texto; en un filtro encendido, la palomita toma su lugar |

## Events

| Event | Signature | Description |
|---|---|---|
| `onremove` | `() => void` | al tocar la X; con él, el `Chip` es uno que se quita |

## Internal pieces

- `shared/chips`: lo que un `ChipGroup` y sus `Chip` se dicen al quitar uno
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Chip.svelte.test.ts` | que el que filtra sigue al producto, que lo enciende, lo apaga o cambia su texto (jsdom) |
| `tests/Chip.browser.test.ts` | en el que filtra, que un toque lo enciende y lo apaga sin cambiar su ancho ni mover lo de al lado; su palomita, sola o en el lugar del símbolo o del `Avatar`; cuántos hay, al final; sus dos tamaños y los 44 que toca el dedo; el teclado y su anillo; que no envía su formulario; el que se quita: que solo se toca su X, cómo responde y qué se oye, y que sigue completo si el producto no lo quita; colores forzados; un texto largo; desactivado, y que en un teléfono actúa con el primer toque |
| `tests/Chip.places.browser.test.ts` | que se ve igual en filas, líneas, tarjetas, opciones, cabeceras y barras, solo o en un grupo, y que en una fila o una tarjeta que se abre responde por su cuenta |
