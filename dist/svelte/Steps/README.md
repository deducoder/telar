# Steps

Los pasos de un proceso que avanza solo, cada uno con el símbolo y el tono de su estado.

## Import

```js
import Steps from "@deducoder/telar/components/Steps.svelte";
```

## Use

```svelte
<Steps
	label="Pasos de la solicitud"
	steps={[
		{ name: 'Recibida', detail: 'Hoy, 10:30', status: 'done' },
		{ name: 'En revisión', status: 'running' },
		{ name: 'Lista', status: 'waiting' }
	]}
/>
```

Textos del producto: en cada uno de los `steps`, `name` y, si hace falta, `detail`, como una fecha; y si el lugar no tiene un título que lo diga, `label`.

### Status

El producto elige el `status` de cada paso, de los mismos ocho de `Badge`, y Telar pone el símbolo y el tono. Mientras falte un paso, los cumplidos van en azul; el verde dice que el proceso terminó, y Telar lo pone solo cuando todos están en `done`. Un paso que no aplica no se manda: con `disabled` el proceso no llega a verde.

Un paso en `failed`, `attention` o `paused` detiene el proceso: solo ese conserva su color y los demás van en gris, los que faltan con el símbolo de pausa. El rojo es solo de lo que falló. Un aviso que nada más informa no detiene: el paso sigue en `running` y el aviso va en su `detail`.

### Layout

- `vertical`: con el detalle de cada paso.
- `horizontal`: una barra con los nombres abajo, para nombres cortos, donde solo el paso que detuvo el proceso lleva símbolo.
- `compact`, para una pantalla que no es la del proceso: una caja con la barra y su propia línea de texto, con el paso actual, qué lo detuvo y cuántos son. Esa línea es solo para la vista: un lector de pantalla oye la lista de pasos, con el actual, una sola vez.

La pieza mide lo mismo de alto en todos sus pasos, para que nada se mueva al avanzar: aparta el lugar de una línea de detalle y el del nombre más largo. Un `detail` de dos líneas sí la hace crecer.

### Motion

El arco del paso en curso gira mientras el paso avanza. Cuando un paso cambia a la vista, su símbolo sale y luego entra el nuevo, y la línea se llena hacia el siguiente; cuando se cumple el último, el verde recorre los pasos en orden. Al abrir la página, la pieza ya está en su lugar.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` | `{ name: string; detail?: string; status: Status }[]` | obligatorio | los pasos en su orden, cada uno con su nombre (`name`), su estado (`status`) y, si hace falta, una línea de detalle (`detail`); sin pasos no se dibuja |
| `layout` | `'vertical' \| 'horizontal' \| 'compact'` | `'vertical'` | cómo se dibuja; en horizontal, un solo paso se dibuja como vertical; en compacto trae su propia línea de texto |
| `label` | `string` | | de qué son los pasos, para un lector de pantalla, si no hay un título junto que lo diga |
| `statusLabels` | `Partial<Record<Status, string>>` | hecho, en curso, pendiente, programado, en pausa, con error, con aviso y deshabilitado | las palabras de cada estado, que se leen después del nombre del paso |
| `heldLabel` | `string` | `'En pausa'` | el detalle de los pasos que faltan mientras otro detiene el proceso, y lo que oye de ellos un lector de pantalla |
| `countLabel` | `(step: number, total: number) => string` | `2 de 4` | en compacto, en qué paso va y cuántos son, a la vista: un lector de pantalla lo sabe por la lista; con un solo paso no sale |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda los ocho estados con su tono y su trazado

## Tests

| File | Description |
|---|---|
| `tests/Steps.svelte.test.ts` | el símbolo y el tono de cada paso según los estados de todos, cuál es el actual, cómo se detiene y se reanuda todo el proceso, y su nombre, su estado en palabras y su detalle, y qué dice la línea del compacto (jsdom) |
| `tests/Steps.browser.test.ts` | el tamaño y el color de los símbolos, los nombres y la línea, y en horizontal la barra y el lugar del símbolo junto a su nombre, y en compacto su caja y su línea de texto, y que la pieza mide lo mismo de alto en todos sus pasos, y cómo se mueve: el arco del paso en curso, la línea que se llena, el verde del final y el cambio de un paso, a la vista, oculto y con menos movimiento |
