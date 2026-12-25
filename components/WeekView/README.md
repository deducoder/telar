# WeekView

Semana en columnas de día, con las horas, los eventos y una barra para moverse entre fechas y vistas.

## Import

```js
import WeekView from "@deducoder/telar/components/WeekView.svelte";
```

## Use

Textos del producto: `label` y, de cada elemento de `days`, `weekday` y `date`; los `title` y `time` de sus `events` también los pone el producto. Para la barra: `title`, `prevLabel`, `nextLabel`, `todayLabel`, `viewsLabel` y el `label` de cada una de las `views`.

La semana como columnas de día (`t-week`): un encabezado con el día y la fecha (el de `today` lleva `aria-current` y el acento), las horas a la izquierda y un bloque sólido por día (`t-week-day`) con líneas de hora a 12 de cada borde. Por debajo de 1024 el día y la fecha del encabezado se apilan y se centran, sin relleno, para que los siete días quepan en la pantalla sin scroll horizontal. `days` lleva siete elementos; el de `off` (como el fin de semana) es un bloque más tenue. Cada evento (`t-week-ev`) es una superficie simple con su título y su hora, puesto por `start` y `end` en minutos desde la medianoche, sin acento ni colores por tipo. La línea de la hora actual (`t-week-now`, con acento) va solo en el día que trae `now`. `startHour`, `endHour` y `hourHeight` (64) fijan el rango y la escala.

Con `title` arriba va la barra (`t-toolbar`): flechas (`onprev`, `onnext`), el rango, Hoy (`ontoday`) y, al final, el control segmentado de `views` (por ejemplo Día, Semana y Mes; `view` enlazable y `onview`). El control mide 300 de ancho; por debajo de 1024 la barra pasa a dos filas (flechas, rango y Hoy arriba) y el control ocupa todo el ancho de la segunda, para que no haya scroll horizontal. El componente solo pinta la semana: elegir otra vista y cambiar el rango lo hace el producto.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la semana para un lector de pantalla |
| `days` | `Day[]` | obligatorio | |
| `startHour` | `number` | `9` | |
| `endHour` | `number` | `18` | |
| `hourHeight` | `number` | `64` | |
| `title` | `string` | | |
| `prevLabel` | `string` | | |
| `nextLabel` | `string` | | |
| `todayLabel` | `string` | | |
| `viewsLabel` | `string` | | |
| `views` | `View[]` | | |
| `view` | `string` | | enlazable |

## Events

| Evento | Firma |
|---|---|
| `onprev` | `() => void` |
| `onnext` | `() => void` |
| `ontoday` | `() => void` |
| `onview` | `(value: string) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `OptionGroup`: el control de vistas

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/WeekView.svelte.test.ts` | la cuadrícula, los eventos, la hora actual y la barra (jsdom) |
| `tests/WeekView.browser.test.ts` | su dibujo en teléfono y escritorio |
