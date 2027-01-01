# AvatarGroup

Varias personas en poco espacio: las primeras y, al final, cuántas faltan.

## Import

```js
import AvatarGroup from "@deducoder/telar/components/AvatarGroup.svelte";
```

## Use

```svelte
<AvatarGroup
	label="Participan 5 personas"
	people={[
		{ name: 'Ana Ruiz', src: '/ana.jpg' },
		{ name: 'Luis Mora' },
		{ name: 'Eva Paz' },
		{ name: 'Óscar Niño' },
		{ name: 'Sara León' }
	]}
/>
```

El producto pasa las personas en orden. Cada una es un `Avatar`, con su foto o sus iniciales.

### How many are seen

Se ven las primeras `max` y un círculo dice cuántas faltan. Si caben todas no hay cuenta. Se ve al menos una, también con `max` en 0, y la cuenta llega a «+99»: el número real va en `label`. Sin personas no dibuja nada.

### Screen readers

Un lector de pantalla oye solo `label`, una vez, sin iniciales ni cuenta. Escribe ahí lo que importa: quiénes son o cuántas son en total.

### On any background

Entre un círculo y el siguiente queda un corte, no una orilla pintada, así que se ve bien sobre cualquier fondo.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `people` | `{ name: string; src?: string }[]` | obligatorio | las personas, en orden: el nombre y, si la tiene, la dirección de su foto |
| `label` | `string` | obligatorio | lo que oye un lector de pantalla, como «Participan 5 personas» |
| `max` | `number` | `3` | cuántas se ven antes de contar las que faltan |
| `size` | `'small' \| 'default'` | `'default'` | 32, para una fila o una tarjeta, o 48 |

## Internal pieces

- `Avatar`: cada persona
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/AvatarGroup.svelte.test.ts` | las primeras personas y cuántas faltan; que no hay cuenta cuando caben todas; el tope de 99; un `max` de 0 o menos; una lista vacía, y una lista y un número que cambian (jsdom) |
| `tests/AvatarGroup.browser.test.ts` | las medidas y lo que se encima cada círculo; el corte sobre cualquier fondo; que conserva su tamaño al final de una fila, y que un lector de pantalla oye su nombre una sola vez |
