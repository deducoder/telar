# Breadcrumbs

La ruta de una página (`t-crumbs`): en qué parte del producto está y un enlace a cada nivel de arriba, en una línea.

## Import

```js
import Breadcrumbs from "@deducoder/telar/components/Breadcrumbs.svelte";
```

## Use

```svelte
<script lang="ts">
	const items = [
		{ label: "Inicio", href: "/" },
		{ label: "Sección uno", href: "/seccion-uno" },
		{ label: "Elemento uno", href: "/seccion-uno/elemento-uno" }
	];
</script>

<Breadcrumbs {items} label="Dónde estás" />
```

Sale desde 1024; en un teléfono no sale ni se oye, porque la cabecera ya trae su flecha para regresar al nivel de arriba.

### Levels

Muestra los últimos cuatro niveles, contando la página actual, separados por «/»: al subir, el nivel que había salido regresa. La página actual no es enlace y lleva `aria-current="page"`.

La ruta es la estructura del producto y no el camino que siguió la persona, así que es la misma si llegó por un enlace directo o por la búsqueda.

### Long names

Va en una sola línea, sin menú ni botón. Si no cabe, solo se corta la página actual, con «…». Los nombres de los niveles de arriba van completos: que sean cortos.

### Change of page

Cuando el producto cambia `items` sin recargar la página, los niveles cambian en dos tiempos: primero se desvanece lo que sale y después la ruta se desliza a su lugar con lo nuevo. Con movimiento reducido no se deslizan.

Si la persona subió con un enlace de la ruta, el foco queda en el primer nivel, a menos que el producto lo lleve a otro lugar.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `{ label: string; href: string }[]` | obligatorio | todos los niveles hasta esta página, que es el último, cada uno con su nombre (`label`) y su enlace (`href`); se ven los últimos cuatro. Si estuvo vacío y vuelve a tener niveles, la ruta entra sin movimiento, como la primera vez |
| `label` | `string` | obligatorio | el nombre de la navegación, para un lector de pantalla ("Dónde estás") |

## Internal props

No son API pública.

| Prop | Description |
|---|---|
| `internalStill` | `OnThisPage`: en su barra los niveles cambian en el acto, como el nombre de la sección y su posición |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee los tiempos y las curvas de los tokens

## Tests

| File | Description |
|---|---|
| `tests/Breadcrumbs.svelte.test.ts` | los últimos cuatro niveles, que la ruta no depende de lo que se vio antes, el nivel que regresa al subir, la página actual sin enlace, el separador que no se oye y el nombre de la navegación (jsdom) |
| `tests/Breadcrumbs.browser.test.ts` | el cambio de nivel en dos tiempos, sin que nada se cruce, al bajar, al subir, a la mitad de otro cambio, al vaciarse y llenarse otra vez, sin ningún nivel en común y con menos movimiento, que va en una línea y dónde queda el foco al subir |
