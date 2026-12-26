# WeekView

Semana en columnas de día, con las horas, los eventos y una barra para moverse entre fechas y vistas.

## Import

```js
import WeekView from "@deducoder/telar/components/WeekView.svelte";
```

## Use

```svelte
<script lang="ts">
	const days = [
		{ key: "lu", weekday: "Lu", date: "23", events: [{ id: "1", title: "Elemento uno", time: "10:00 a 11:00", start: 600, end: 660 }] },
		{ key: "ma", weekday: "Ma", date: "24", today: true, now: 690, events: [] },
		{ key: "mi", weekday: "Mi", date: "25", events: [] },
		{ key: "ju", weekday: "Ju", date: "26", events: [] },
		{ key: "vi", weekday: "Vi", date: "27", events: [] },
		{ key: "sa", weekday: "Sá", date: "28", off: true, events: [] },
		{ key: "do", weekday: "Do", date: "29", off: true, events: [] }
	];
</script>

<WeekView label="Agenda de la semana" {days} />
```

El componente solo pinta la semana: elegir otra vista y cambiar el rango lo hace el producto, que también pone todos los textos.

### Days

La semana va como columnas de día (`t-week`): un encabezado con el día y la fecha, las horas a la izquierda y un bloque sólido por día (`t-week-day`) con líneas de hora a 12 de cada borde.

`days` lleva siete elementos. El de `today` lleva `aria-current` y el acento en su encabezado; el de `off` (como el fin de semana) es un bloque más tenue. La línea de la hora actual (`t-week-now`, con acento) va solo en el día que trae `now`.

### Events

Cada evento (`t-week-ev`) es una superficie simple con su título y su hora, puesto por `start` y `end` en minutos desde la medianoche, sin acento ni colores por tipo.

### Bar

Con `title` arriba va la barra (`t-toolbar`): flechas (`onprev`, `onnext`), el rango, Hoy (`ontoday`) y, al final, el control segmentado de `views`, por ejemplo Día, Semana y Mes, que mide 300 de ancho.

```svelte
<WeekView
	label="Agenda de la semana"
	{days}
	title="23 a 29 de noviembre"
	prevLabel="Semana anterior"
	nextLabel="Semana siguiente"
	todayLabel="Hoy"
	onprev={previous}
	onnext={next}
	ontoday={today}
/>
```

### Under 1024

El día y la fecha del encabezado se apilan y se centran, sin relleno, para que los siete días quepan en la pantalla sin scroll horizontal. La barra pasa a dos filas (flechas, rango y Hoy arriba) y el control ocupa todo el ancho de la segunda, para que tampoco haya scroll horizontal.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la semana para un lector de pantalla |
| `days` | `Day[]` | obligatorio | los siete días, cada uno con `key`, `weekday`, `date`, `events` (con `id`, `title`, `time`, `start` y `end`) y, opcionales, `today`, `off` y `now` (la hora actual en minutos desde la medianoche) |
| `startHour` | `number` | `9` | la hora en que empieza la cuadrícula, como 9 para las 9:00 |
| `endHour` | `number` | `18` | la hora en que termina la cuadrícula; la última fila es la de la hora anterior |
| `hourHeight` | `number` | `64` | el alto de cada hora en px, la escala de la cuadrícula |
| `title` | `string` | | el rango que se ve, como "23 a 29 de noviembre"; sin él no hay barra |
| `prevLabel` | `string` | | el nombre de la flecha a la semana anterior para un lector de pantalla; va con `title` |
| `nextLabel` | `string` | | el nombre de la flecha a la semana siguiente para un lector de pantalla; va con `title` |
| `todayLabel` | `string` | | el texto del botón que regresa a hoy; va con `title` |
| `viewsLabel` | `string` | | el nombre del control de vistas para un lector de pantalla; va con `views` |
| `views` | `View[]` | | las vistas del control, cada una con su `value` y su texto (`label`); sin ellas, o sin `title`, no hay control |
| `view` | `string` | | enlazable; el `value` de la vista elegida |

## Events

| Event | Signature | Description |
|---|---|---|
| `onprev` | `() => void` | al tocar la flecha a la semana anterior; el producto cambia `days` y `title` |
| `onnext` | `() => void` | al tocar la flecha a la semana siguiente; el producto cambia `days` y `title` |
| `ontoday` | `() => void` | al tocar el botón de hoy; el producto regresa a la semana actual |
| `onview` | `(value: string) => void` | al elegir otra vista en el control; recibe su `value` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `OptionGroup`: el control de vistas

## Tests

| File | Description |
|---|---|
| `tests/WeekView.svelte.test.ts` | la cuadrícula, los eventos, la hora actual y la barra (jsdom) |
| `tests/WeekView.browser.test.ts` | su dibujo en teléfono y escritorio |
