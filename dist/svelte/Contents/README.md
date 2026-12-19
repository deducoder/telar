# Contents

La lista de contenido de un sitio de documentación junto a su página (`t-contents`): páginas sueltas y secciones que se pliegan, con la página abierta marcada y su sección abierta.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la navegación |
| `items` | `({ title: string; href: string } \| { title: string; groups: { label?: string; pages: { title: string; href: string }[] }[] })[]` | obligatorio | las páginas sueltas y las secciones, en su orden; un grupo sin `label` va sin etiqueta |
| `current` | `string` | | el `href` de la página abierta |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Contents.svelte.test.ts` | las páginas sueltas, cada sección con su número y sus páginas bajo su familia, la página abierta marcada con su sección abierta, la primera abierta cuando la página no está en ninguna, y una sola sección abierta a la vez (jsdom) |
| `tests/Contents.server.test.ts` | los enlaces que llevan a su página sin JavaScript y la sección de la página abierta, abierta |
