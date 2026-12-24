# Breadcrumbs

La ruta de una página (`t-crumbs`): en qué parte del producto está y un enlace a cada nivel de arriba, en una línea.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `items` | `{ label: string; href: string }[]` | obligatorio | todos los niveles hasta esta página, que es el último; se ven los últimos cuatro |
| `label` | `string` | obligatorio | el nombre de la navegación, para un lector de pantalla |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Breadcrumbs.svelte.test.ts` | los últimos cuatro niveles, que la ruta no depende de lo que se vio antes, el nivel que regresa al subir, la página actual sin enlace, el separador que no se oye y el nombre de la navegación (jsdom) |
