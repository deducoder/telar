# RemovedPlace

El lugar que deja una fila, una tarjeta o una línea de un pedido quitada: su mismo tamaño, forma y estructura, con línea punteada en vez de relleno, lo quitado atenuado y Deshacer; se cierra solo a los 8 s.

## Import

```js
import RemovedPlace from "telar/components/RemovedPlace.svelte";
```

## Use

Textos del producto: `undoLabel`, `undoName` y `removedLabel`.

El lugar que deja lo quitado (`t-removed`): el producto lo pone donde estaba la fila (`shape="row"`, una `t-row`) o la tarjeta de una cuadrícula (`shape="card"`, una `t-card--sell`; deprecada: se quita en v0.16.0 con `t-removed-over` y nada la reemplaza, y avisa una vez en desarrollo), con lo que había dentro como `children`. Mide lo mismo que lo quitado y tiene su forma, así que nada de la lista se mueve. Conserva la estructura de lo quitado, también en la tarjeta con su foto: solo cambian el relleno, que se va, y la línea, que se vuelve punteada; lo quitado queda al 40 %, fuera del alcance del dedo, del teclado y del lector de pantalla. En la tarjeta, Deshacer va centrado sobre la foto. Deshacer es una terciaria chica (`t-btn--text t-btn--small`) con su caja en el borde del contenido; en la fila ocupa más que el menú, así que lo quitado queda en un renglón y se corta con puntos suspensivos, y el lugar conserva el alto de la fila. El estado (`removedLabel`) se dice un cuadro después de aparecer, cuando su región ya está en la página, para que el lector de pantalla lo oiga; si lo quitado se quitó con el teclado y el foco se fue con ello, el foco pasa a Deshacer. Se cierra solo a los 8 s con `onclose`; su tiempo se detiene mientras hay un dedo o el mouse sobre la lista, el foco está en ella o la página está oculta, y al seguir le quedan al menos 2 s. El producto también lo quita cuando la persona quita otra cosa de la lista o sale de la pantalla, y con `onundo` pone otra vez lo quitado en su lugar. Hay uno a la vez en cada lista: el de lo último que se quitó, que nace donde estaba y se mueve con lo demás. Al aparecer, la pieza pierde su relleno y toma la línea punteada en su lugar, sin hundirse, y Deshacer entra deslizándose 8 desde la derecha, también sobre la foto de una tarjeta, con `--ease-out` y sin rebote; al deshacer, lo quitado solo se vuelve a encender en su lugar mientras Deshacer se va por donde llegó, más rápido, con `--ease-in`. Sus tiempos son los tokens de movimiento. Al cerrarse se desvanece rápido (120, `--ease-out`), antes de que algo llegue a su lugar, mientras lo que sigue se desliza a su lugar nuevo solo con `transform` (`--motion-slide`, `--ease-slide`), también de una columna a otra, y lo que está después de la lista en la página sube con ella la misma distancia en vez de brincar, salvo lo fijo a la pantalla, que se queda; si la lista aún se movía, cada cosa sigue desde donde se ve; lo que regresa con Deshacer no mueve nada. Si lo cierra otra cosa que se quita de la lista, esa se vuelve lugar al momento y la lista se reacomoda de inmediato llevándola consigo, sin hundirse, y su Deshacer aparece sobre ella con un fundido, sin entrar de lado. Con menos movimiento solo hay fundidos. Lo que se quita deslizando ya confirma con su gesto y no deja lugar, y lo que cambia sin irse, como un interruptor, se regresa con el mismo control.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `shape` | `'row' \| 'card' \| 'line'` | `'row'` | una fila (`t-row`), una tarjeta de cuadrícula (`t-card--sell`; deprecada: `card` se quita en v0.16.0 y nada la reemplaza) o una línea de un pedido que se ajusta (`t-li--edit` en `t-li-cards`), cuyos textos conservan los renglones que tenían |
| `swiped` | `boolean` | `false` | viene de una línea quitada deslizando (`SwipeRemove`), que ya dejó su línea punteada sin relleno: no pierde un relleno ni se hunde, lo quitado entra atenuado y Deshacer con el resorte |
| `undoLabel` | `string` | obligatorio | como "Deshacer" |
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
