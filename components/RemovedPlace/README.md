# RemovedPlace

El lugar que deja una fila, una tarjeta o una línea de un pedido quitada: su mismo tamaño, forma y estructura, con línea punteada en vez de relleno, lo quitado atenuado y Deshacer; se cierra solo a los 8 s.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `shape` | `'row' \| 'card' \| 'line'` | `'row'` | una fila (`t-row`), una tarjeta de cuadrícula (`t-card--sell`; deprecada: `card` se quita en v0.16.0 y nada la reemplaza) o una línea de un pedido que se ajusta (`t-li--edit` en `t-li-cards`), cuyos textos conservan los renglones que tenían |
| `swiped` | `boolean` | `false` | viene de una línea quitada deslizando (`SwipeRemove`), que ya dejó su línea punteada sin relleno: no pierde un relleno ni se hunde, lo quitado entra atenuado y Deshacer con el resorte |
| `undoLabel` | `string` | obligatorio | |
| `undoName` | `string` | obligatorio | lo que oye un lector de pantalla del botón, con lo quitado: "Deshacer quitar Elemento dos" |
| `removedLabel` | `string` | obligatorio | lo que oye un lector de pantalla cuando aparece: "Quitado" |

## Snippets

| Snippet | |
|---|---|
| `children` | obligatorio |

## Events

| Evento | Firma |
|---|---|
| `onundo` | `() => void` |
| `onclose` | `() => void` |

## Internal pieces

- `Layer`: si lo último fue el teclado, para llevar el foco a Deshacer cuando se fue con lo quitado
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que `shape="card"` se quita
- `shared/motion`: lee la duración y la curva del deslizamiento de sus tokens

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/RemovedPlace.svelte.test.ts` | la fila, la tarjeta y la línea de un pedido con lo quitado fuera de alcance, el aviso de que la tarjeta se quita, el estado que anuncia, Deshacer como terciaria chica que llama a `onundo`, el estado que se dice un cuadro después de aparecer, y el reloj de 8 s que llama a `onclose`, también en una pantalla táctil que conserva el hover del toque, y se detiene mientras hay un dedo o el foco en la lista o la página está oculta (jsdom) |
| `tests/RemovedPlace.browser.test.ts` | el mismo tamaño que la fila o la tarjeta sin mover nada, cómo se vuelve lugar (se hunde y Deshacer entra con el resorte) y cómo regresa (sube con el resorte y Deshacer se encoge), Deshacer que regresa lo quitado a su lugar sin deslizar nada, el lugar de otro quitado que nace donde estaba su fila y sube con las demás con su Deshacer quieto sobre él, el cierre que desliza lo que sigue solo con `transform`, también de una columna a otra, y sube lo que está después de la lista la misma distancia sin mover lo fijo a la pantalla, que cada cosa siga desde donde se ve si la lista aún se movía o se desplaza por dentro, que un Deshacer rechazado cierre como cualquier lugar, el foco que pasa a Deshacer al quitar con el teclado, el estado que oye el lector de pantalla, y solo fundidos con menos movimiento; en las líneas de un pedido, el lugar de una línea quitada deslizando del alto de la línea con cada texto en sus renglones, que no se hunde ni pierde relleno y donde lo quitado entra atenuado y Deshacer con el resorte, el de una línea quitada sin deslizar que se hunde como una fila, la línea que regresa con Deshacer encendiendo su tarjeta, el cierre que sube las líneas de abajo solo con `transform`, y solo fundidos con menos movimiento |
