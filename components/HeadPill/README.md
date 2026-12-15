# HeadPill

Las acciones de ícono de la cabecera de una página, dos o más, juntas en la pastilla (`t-headpill`), con el nombre accesible del grupo.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre accesible del grupo |
| `actions` | `{ label: string; icon: string; href?: string; onclick?: () => void; disabled?: boolean }[]` | obligatorio | de izquierda a derecha; `icon` es el `d` de un trazo en el viewBox `0 -960 960 960`; con `href` es un enlace, también sin JavaScript; con `disabled` es un botón deshabilitado, también con `href` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/HeadPill.svelte.test.ts` | el grupo con su nombre, el mismo marcado que la pastilla escrita a mano, el nombre y el ícono de cada acción, la acción al tocar un botón, el enlace con `href` y el botón deshabilitado, también con `href` (jsdom) |
| `tests/HeadPill.server.test.ts` | la pastilla que dibuja el servidor, con el enlace que lleva a su página sin JavaScript |
| `tests/HeadPill.browser.test.ts` | el mismo tamaño que la pastilla escrita a mano, y el de cada acción |
