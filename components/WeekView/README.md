# WeekView

Semana en columnas de día, con las horas, los eventos y una barra para moverse entre fechas y vistas.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | |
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
