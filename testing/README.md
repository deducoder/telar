# testing

## Test your product

Un producto prueba su lógica, sus textos y una prueba de humo por pantalla: que abre y que su tarea principal se puede terminar. No prueba colores, medidas ni movimiento de las piezas de Telar; eso lo prueba Telar.

`@deducoder/telar/testing` trae ayudas para usar las piezas en pruebas de Playwright sin leer sus clases internas. Reciben la `page` de la prueba y encuentran cada pieza por su nombre accesible. No agregan dependencias: usan el Playwright del producto. Si una pieza cambia por dentro, cambia su ayuda y no la prueba del producto.

```ts
import { sheet } from '@deducoder/telar/testing';

const edit = sheet(page, 'Editar');
await edit.opened();
await edit.root.getByLabel('Nombre').fill('Ana');
await edit.done();
await edit.closed();
```

| Ayuda | Ofrece |
| --- | --- |
| `sheet(page, title?)` | `root`, `opened()`, `close()`, `done()`, `closed()` |
| `toast(page)` | `root`, `shown()`, `text()`, `gone()` |
| `menu(page, trigger)` | `root`, `item(label)`, `open()`, `choose(label)`, `closed()` |
| `actionSheet(page, trigger)` | lo mismo que `menu`: una hoja en el teléfono y un menú desde 1024 px |
| `tabBar(page, label)` | `root`, `tab(label)`, `go(label)`, `current()` |

`opened()`, `shown()` y `open()` regresan cuando la pieza dejó de moverse: sin animaciones con final y en el mismo lugar en seis cuadros seguidos que dibuja la página, no solo en unas lecturas: un cambio que la página empieza hasta cinco cuadros tarde también se espera. Cada espera de una ayuda dura hasta 5 segundos y `{ timeout }`, como último argumento, cambia ese límite; con 0 no hay límite. Sin título, `sheet` toma la única hoja de la página: con más de una, como una sección sobre su hoja, dale el título. Ninguna contesta el diálogo de descartar cambios de una hoja. El manual lo cuenta en Foundations, Testing.

`toast(page).gone()` espera la vida del toast, 4 s y su salida, antes de esos 5 segundos. Si el mouse quedó sobre el toast, que detiene su tiempo, primero lo lleva a la esquina de la página.
