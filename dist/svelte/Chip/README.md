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

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | lo que dice, en una o dos palabras |
| `pressed` | `boolean` | `false` | si el filtro está encendido; enlazable |
| `disabled` | `boolean` | `false` | se ve pero no se toca |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/Chip.browser.test.ts` | que un toque lo enciende y lo apaga sin cambiar su ancho ni mover lo de al lado; su palomita; que sigue al producto; el teclado y su anillo; que no envía su formulario; un texto largo; desactivado, y que en un teléfono actúa con el primer toque |
