# CommandPalette

Panel de búsqueda que encuentra elementos, acciones y destinos al escribir, y se abre también con ⌘K o Ctrl+K.

## Import

```js
import CommandPalette from "@deducoder/telar/components/CommandPalette.svelte";
```

## Use

Textos del producto: `label`, `placeholder`, `closeLabel`, `bestLabel`, `noResultsLabel`, `noResultsHint`, `recentLabel`, `storageKey`, `actionsLabel` y `shortcutsLabel` (los nombres de los grupos de acciones y de accesos) y el `title` (y el `detail`, si lo hay) de cada elemento de `items`, `actions` y `shortcuts`.

Es un panel que flota arriba sobre la página atenuada, con el foco en el campo. El campo y los resultados son dos piezas separadas, con los resultados debajo. Se cierra con su botón, con un toque fuera o con `Escape`, y el foco regresa a donde estaba.

Sin texto ofrece los últimos tres resultados elegidos desde la paleta, las acciones (`actions`) y los accesos (`shortcuts`). Los recientes son resultados y accesos, nunca acciones; no se repiten (elegir uno otra vez lo sube al primer lugar), se guardan en `localStorage` bajo `storageKey`, así que se conservan al cambiar de página, y sin ninguno, o en un dispositivo que no permite guardarlos, ese grupo no se ve. Cada elemento es `{ id, title, detail?, icon?, href? }`: con `href` es un enlace, y sin él es un botón que el producto ejecuta en `onselect`, que recibe lo elegido. Al elegir, la paleta se cierra.

Al escribir busca en `items` (los resultados) y en las acciones, por el `title` y por los otros nombres de `names`, sin distinguir mayúsculas ni acentos. Primero van los nombres que empiezan con el texto; entre iguales, los tipos (`kind`, el nombre del grupo de cada resultado) en el orden en que el producto los da y las acciones al final. El mejor resultado va primero y destacado, los demás se agrupan por tipo y se marca la parte que coincide. Sin coincidencias lo dice con `noResultsLabel`. Cuando el teclado de un teléfono recorta la pantalla, los resultados terminan encima de él y se desplazan dentro de su tarjeta.

Con teclado, las flechas mueven el resultado activo (de un extremo pasan al otro), `Enter` lo elige sin salir del campo y `Escape` cierra. `⌘K` y `Ctrl+K` abren la paleta, que por eso se deja puesta aunque esté cerrada; con `shortcut={false}` no responde a ellos, para cuando hay otra en la pantalla. Tampoco responde si el control con el foco ya usó la tecla (`preventDefault`) ni mientras hay otra capa abierta, y mientras un método de entrada compone, `Enter` y las flechas son de él. Si lo elegido abre otra capa, al cerrarla el foco regresa a donde estaba antes de abrir la paleta.

Reglas de uso: una sola paleta por pantalla responde a `⌘K` y `Ctrl+K`, y las demás llevan `shortcut={false}`. Se deja puesta aunque esté cerrada, para que el atajo la abra; en un teléfono, además, el producto pone un botón que la abre. Sin texto ofrece pocas cosas: los recientes, las acciones y unos cuantos accesos. Una acción dice con un verbo lo que hace y, si el resultado no se ve en la pantalla, el producto avisa que se hizo. `kind` es el nombre del grupo de un resultado, en plural, y los grupos salen en el orden en que los tipos aparecen en `items`. Cada paleta tiene su propio `storageKey`.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable |
| `label` | `string` | obligatorio | el nombre del panel y de su campo |
| `placeholder` | `string` | obligatorio | lo que dice el campo vacío |
| `closeLabel` | `string` | obligatorio | el nombre del botón de cerrar |
| `items` | `PaletteEntry[]` | `[]` | |
| `bestLabel` | `string` | obligatorio | el nombre del grupo del mejor resultado |
| `noResultsLabel` | `(text: string) => string` | obligatorio | una función que recibe lo escrito y devuelve el aviso de que no hay resultados |
| `noResultsHint` | `string` | | la línea de abajo, opcional |
| `actions` | `PaletteEntry[]` | `[]` | |
| `shortcuts` | `PaletteEntry[]` | `[]` | |
| `recentLabel` | `string` | obligatorio | el nombre del grupo de recientes |
| `storageKey` | `string` | obligatorio | la clave con la que se guardan en el dispositivo |
| `actionsLabel` | `string` | obligatorio | |
| `shortcutsLabel` | `string` | obligatorio | |
| `shortcut` | `boolean` | `true` | |
| `hints` | `string[]` | `[]` | la ayuda de las teclas, que solo se ve donde hay ratón |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(entry: PaletteEntry) => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/search`: compara un texto sin acentos ni mayúsculas y dice qué parte de un nombre se marca
- `command-palette`: la búsqueda: qué coincide y en qué orden
- `Layer`: la capa del panel

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/CommandPalette.svelte.test.ts` | lo que muestra con y sin texto, el teclado, los recientes y su convivencia con la página (jsdom) |
| `tests/command-palette.test.ts` | qué coincide y en qué orden |
| `tests/CommandPalette.browser.test.ts` | su dibujo por tamaño de pantalla y lo que pasa después de elegir |
