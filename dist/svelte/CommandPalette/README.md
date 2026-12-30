# CommandPalette

Panel de búsqueda que encuentra elementos, acciones y destinos al escribir, y se abre también con ⌘K o Ctrl+K.

## Import

```js
import CommandPalette from "@deducoder/telar/components/CommandPalette.svelte";
```

## Use

```svelte
<script lang="ts">
	let open = $state(false);
	const items = [
		{ id: "uno", title: "Elemento uno", detail: "Sección uno", kind: "Páginas", href: "/uno" },
		{ id: "dos", title: "Elemento dos", detail: "Sección uno", kind: "Páginas", href: "/dos" }
	];
	const actions = [{ id: "crear", title: "Crear elemento" }];
</script>

<CommandPalette
	bind:open
	{items}
	{actions}
	label="Buscar"
	placeholder="Buscar o ejecutar"
	closeLabel="Cerrar"
	bestLabel="Mejor resultado"
	recentLabel="Recientes"
	actionsLabel="Acciones"
	shortcutsLabel="Ir a"
	noResultsLabel={(text) => `Sin resultados para «${text}»`}
	storageKey="paleta"
	onselect={(entry) => entry.id === "crear" && create()}
/>
```

Es un panel que flota arriba sobre la página atenuada, con el foco en el campo. El campo y los resultados son dos piezas separadas, con los resultados debajo. Se cierra con su botón, con un toque fuera o con `Escape`, y el foco regresa a donde estaba. Todos los textos son del producto.

### Entries

Cada elemento de `items`, `actions` y `shortcuts` es `{ id, title, detail?, icon?, href? }`: con `href` es un enlace, y sin él es un botón que el producto ejecuta en `onselect`, que recibe lo elegido. Al elegir, la paleta se cierra. Si lo elegido abre otra capa, al cerrarla el foco regresa a donde estaba antes de abrir la paleta.

### Before writing

Sin texto ofrece los últimos tres resultados elegidos desde la paleta, las acciones (`actions`) y los accesos (`shortcuts`).

Los recientes son resultados y accesos, nunca acciones, y no se repiten: elegir uno otra vez lo sube al primer lugar. Se guardan en `localStorage` bajo `storageKey`, así que se conservan al cambiar de página. Sin ninguno, o en un dispositivo que no permite guardarlos, ese grupo no se ve.

### Search

Al escribir busca en `items` (los resultados) y en las acciones, por el `title` y por los otros nombres de `names`, sin distinguir mayúsculas ni acentos. Primero van los nombres que empiezan con el texto; entre iguales, los tipos (`kind`, el nombre del grupo de cada resultado) en el orden en que el producto los da y las acciones al final.

El mejor resultado va primero y destacado, los demás se agrupan por tipo y se marca la parte que coincide. Sin coincidencias lo dice con `noResultsLabel`.

Cuando el teclado de un teléfono recorta la pantalla, los resultados terminan encima de él y se desplazan dentro de su tarjeta.

### Keyboard

Las flechas mueven el resultado activo (de un extremo pasan al otro), `Enter` lo elige sin salir del campo y `Escape` cierra. Mientras un método de entrada compone, `Enter` y las flechas son de él.

`⌘K` y `Ctrl+K` abren la paleta. No responde a ellos con `shortcut={false}`, si el control con el foco ya usó la tecla (`preventDefault`) ni mientras hay otra capa abierta.

### Rules

Reglas de uso:

- Una sola paleta por pantalla responde a `⌘K` y `Ctrl+K`, y las demás llevan `shortcut={false}`.
- Se deja puesta aunque esté cerrada, para que el atajo la abra; en un teléfono, además, el producto pone un botón que la abre.
- Sin texto ofrece pocas cosas: los recientes, las acciones y unos cuantos accesos.
- Una acción dice con un verbo lo que hace y, si el resultado no se ve en la pantalla, el producto avisa que se hizo.
- `kind` es el nombre del grupo de un resultado, en plural, y los grupos salen en el orden en que los tipos aparecen en `items`.
- Cada paleta tiene su propio `storageKey`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | `false` | enlazable; si está abierta |
| `label` | `string` | obligatorio | el nombre del panel y de su campo |
| `placeholder` | `string` | obligatorio | lo que dice el campo vacío |
| `closeLabel` | `string` | obligatorio | el nombre del botón de cerrar |
| `items` | `PaletteEntry[]` | `[]` | los resultados, lo que se encuentra al escribir; además de lo común llevan `kind`, el nombre de su grupo, y `names`, otros nombres con los que se encuentran |
| `bestLabel` | `string` | obligatorio | el nombre del grupo del mejor resultado |
| `noResultsLabel` | `(text: string) => string` | obligatorio | una función que recibe lo escrito y devuelve el aviso de que no hay resultados |
| `noResultsHint` | `string` | | la línea bajo el aviso de que no hay resultados, como "Prueba con otro nombre." |
| `actions` | `PaletteEntry[]` | `[]` | lo que se puede hacer desde aquí; sale sin texto y también se encuentra al escribir |
| `shortcuts` | `PaletteEntry[]` | `[]` | los accesos que se ofrecen antes de escribir; al escribir no se buscan |
| `recentLabel` | `string` | obligatorio | el nombre del grupo de recientes |
| `storageKey` | `string` | obligatorio | la clave de `localStorage` con la que se guardan los recientes en el dispositivo |
| `actionsLabel` | `string` | obligatorio | el nombre del grupo de acciones |
| `shortcutsLabel` | `string` | obligatorio | el nombre del grupo de accesos |
| `shortcut` | `boolean` | `true` | si `⌘K` y `Ctrl+K` la abren; `false` para cuando hay otra en la pantalla |
| `hints` | `string[]` | `[]` | la ayuda de las teclas, como "↑↓ moverte", que solo se ve donde hay ratón |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(entry: PaletteEntry) => void` | al elegir un elemento, con la paleta ya cerrándose; recibe el elemento elegido, también si es un enlace |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/search`: compara un texto sin acentos ni mayúsculas y dice qué parte de un nombre se marca
- `command-palette`: la búsqueda: qué coincide y en qué orden
- `Layer`: la capa del panel

## Tests

| File | Description |
|---|---|
| `tests/CommandPalette.svelte.test.ts` | lo que muestra con y sin texto, el teclado, los recientes y su convivencia con la página (jsdom) |
| `tests/command-palette.test.ts` | qué coincide y en qué orden |
| `tests/CommandPalette.browser.test.ts` | su dibujo por tamaño de pantalla, el gris de la opción actual y lo que pasa después de elegir |
