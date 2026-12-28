# Chip

Una palabra que filtra al tocarla: se enciende y se apaga.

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
| `pressed` | `boolean` | `false` | si el filtro está encendido; enlazable |
| `count` | `number` | | cuántos hay, al final |
| `size` | `'small' \| 'default'` | `'default'` | 32 o 40 de alto |
| `disabled` | `boolean` | `false` | se ve pero no se toca |

## Snippets

| Snippet | Description |
|---|---|
| `start` | un símbolo o un `Avatar` antes del texto; en un filtro encendido, la palomita toma su lugar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Chip.browser.test.ts` | que un toque lo enciende y lo apaga sin cambiar su ancho ni mover lo de al lado; su palomita, sola o en el lugar del símbolo o del `Avatar`; que sigue al producto; cuántos hay, al final; sus dos tamaños y los 44 que toca el dedo; el teclado y su anillo; que no envía su formulario; un texto largo; desactivado, y que en un teléfono actúa con el primer toque |
