# Contents

La lista de contenido de un sitio de documentación junto a su página (`t-contents`): páginas sueltas y secciones que se pliegan, con la página abierta marcada y su sección abierta.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | el nombre de la navegación |
| `items` | `({ title: string; href: string } \| { title: string; href?: string; groups: { label?: string; pages: { title: string; href: string }[] }[] })[]` | obligatorio | las páginas sueltas y las secciones, en su orden; una sección con `href` tiene su propia página; un grupo sin `label` va sin etiqueta |
| `current` | `string` | | el `href` de la página abierta |
| `openLabel` | `(section: string) => string` | el nombre de la sección | el nombre de la flecha de una sección con su propia página: "Páginas de Instalar" |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Contents.svelte.test.ts` | las páginas sueltas, cada sección con su número y sus páginas bajo su familia, la página abierta marcada con su sección abierta, la primera abierta cuando la página no está en ninguna, una sola sección abierta a la vez, y la sección con su propia página, que lleva a ella con su nombre y se pliega solo con su flecha (jsdom) |
| `tests/Contents.browser.test.ts` | en una caja que se desplaza, los encabezados enteros y a la vista en cada punto, la sección abierta tras leer la otra hasta el final que empieza en su primera familia, el enlace con foco que no queda detrás de un encabezado, y la página abierta que se trae a la vista en la caja libre de los encabezados, sin mover la página cuando la lista pasa con ella |
| `tests/Contents.server.test.ts` | los enlaces que llevan a su página sin JavaScript y la sección de la página abierta, abierta |
