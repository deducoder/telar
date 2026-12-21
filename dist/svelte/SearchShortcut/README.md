# SearchShortcut

Dice las teclas que abren la búsqueda con el nombre que les da el sistema de quien la usa, y no dice nada en una pantalla táctil.

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/SearchShortcut.svelte.test.ts` | las teclas según el sistema y que no se dibuja en una pantalla táctil (jsdom) |
