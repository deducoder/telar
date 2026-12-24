# Breadcrumbs

La ruta de una página (`t-crumbs`): en qué parte del producto está y un enlace a cada nivel de arriba, en una línea.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `{ label: string; href: string }[]` | obligatorio | todos los niveles hasta esta página, que es el último; se ven los últimos cuatro. Si estuvo vacío y vuelve a tener niveles, la ruta entra sin movimiento, como la primera vez |
| `label` | `string` | obligatorio | el nombre de la navegación, para un lector de pantalla |

## Internal props

No son API pública.

| Prop | Para |
|---|---|
| `internalStill` | `OnThisPage`: en su barra los niveles cambian en el acto, como el nombre de la sección y su posición |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/motion`: lee los tiempos y las curvas de los tokens

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Breadcrumbs.svelte.test.ts` | los últimos cuatro niveles, que la ruta no depende de lo que se vio antes, el nivel que regresa al subir, la página actual sin enlace, el separador que no se oye y el nombre de la navegación (jsdom) |
| `tests/Breadcrumbs.browser.test.ts` | el cambio de nivel en dos tiempos, sin que nada se cruce, al bajar, al subir, a la mitad de otro cambio, al vaciarse y llenarse otra vez, sin ningún nivel en común y con menos movimiento, que va en una línea y dónde queda el foco al subir |
