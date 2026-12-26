# Calendar

Base de los campos de fecha: un mes con su título, sus flechas y sus días. La usa `DatePicker`; el producto usa esa pieza y no esta.

## Import

```js
import Calendar from "@deducoder/telar/components/Calendar.svelte";
```

## Use

```svelte
<div class="t-cal">
	<Calendar
		value="2026-12-22"
		locale="es-MX"
		yearsLabel="Elegir año"
		prevLabel={(step) => ({ month: 'Mes anterior', year: 'Año anterior', years: '20 años antes' })[step]}
		nextLabel={(step) => ({ month: 'Mes siguiente', year: 'Año siguiente', years: '20 años después' })[step]}
		onpick={choose}
	/>
</div>
```

Es la base de `DatePicker` y de las piezas que piden una fecha: dibuja el mes, que empieza en lunes y siempre tiene seis semanas, en el idioma de `locale`. Desde su título, que un lector de pantalla oye con `yearsLabel`, llega a otro año.

No cambia `value` por su cuenta: quien la usa lo toma de `onpick`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string \| null` | | el día elegido, `YYYY-MM-DD` |
| `min` | `string` | | el primer día que se puede elegir |
| `max` | `string` | | el último día que se puede elegir |
| `locale` | `string` | obligatorio | el idioma de los nombres de los meses y los días |
| `yearsLabel` | `string` | obligatorio | lo que hace el título al tocarlo, para un lector de pantalla |
| `prevLabel` | `(step: 'month' \| 'year' \| 'years') => string` | obligatorio | el nombre de la flecha izquierda, según lo que mueve |
| `nextLabel` | `(step: 'month' \| 'year' \| 'years') => string` | obligatorio | el nombre de la flecha derecha, según lo que mueve |

## Events

| Event | Signature | Description |
|---|---|---|
| `onpick` | `(day: string) => void` | se tocó un día que se puede elegir, también uno del mes de al lado; recibe el día, `YYYY-MM-DD` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/content-change`: saca lo que se ve y trae lo nuevo, igual que en una sección de una hoja
- `shared/dates`: cuenta días y meses sobre el texto `YYYY-MM-DD` y los escribe en un idioma

## Tests

| File | Description |
|---|---|
| `tests/Calendar.svelte.test.ts` | las seis semanas de un mes, desde el lunes, cómo se lee cada día, cuáles no se pueden elegir, cómo se llega a otro año desde el título y con las flechas, y cómo se mueve el foco con el teclado (jsdom) |
| `tests/Calendar.browser.test.ts` | el gris de los días del mes de al lado y las medidas |
| `tests/Calendar.motion.browser.test.ts` | cómo cambian juntos el título y el contenido entre días, años y meses, y cómo se desplaza solo el contenido con las flechas |
