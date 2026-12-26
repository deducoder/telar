# RemovedPlace

El lugar que deja una fila o una línea de un pedido quitada: su mismo tamaño, forma y estructura, con línea punteada en vez de relleno, lo quitado atenuado y Deshacer. Se cierra solo a los 8 s.

## Import

```js
import RemovedPlace from "@deducoder/telar/components/RemovedPlace.svelte";
```

## Use

```svelte
{#each rows as row (row.id)}
	{#if row.id === removed}
		<RemovedPlace undoLabel="Deshacer" undoName="Deshacer quitar {row.name}" removedLabel="Quitado" onundo={() => (removed = null)} onclose={() => drop(row)}>
			{@render content(row)}
		</RemovedPlace>
	{:else}
		<div class="t-row">{@render content(row)}</div>
	{/if}
{/each}
```

Textos del producto: `undoLabel`, `undoName` y `removedLabel`.

El producto pone el lugar (`t-removed`) donde estaba lo quitado, con lo que había dentro como `children`, y con `onundo` pone otra vez lo quitado en su lugar. Hay uno a la vez en cada lista: el de lo último que se quitó, que nace donde estaba y se mueve con lo demás.

Lo que se quita deslizando ya confirma con su gesto y no deja lugar, salvo la línea de un pedido (`swiped`); lo que cambia sin irse, como un interruptor, se regresa con el mismo control.

### Look

El lugar mide lo mismo que lo quitado y tiene su forma, así que nada de la lista se mueve. Conserva la estructura de lo quitado: solo cambian el relleno, que se va, y la línea, que se vuelve punteada; lo quitado queda al 40 %, fuera del alcance del dedo, del teclado y del lector de pantalla.

Deshacer es una terciaria chica (`t-btn--text t-btn--small`) con su caja en el borde del contenido; en la fila ocupa más que el menú, así que lo quitado queda en un renglón y se corta con puntos suspensivos, y el lugar conserva el alto de la fila.

### Time

Se cierra solo a los 8 s con `onclose`; su tiempo se detiene mientras hay un dedo o el mouse sobre la lista, el foco está en ella o la página está oculta, y al seguir le quedan al menos 2 s. El producto también lo quita cuando la persona quita otra cosa de la lista o sale de la pantalla.

### Keyboard and screen readers

El estado (`removedLabel`) se dice un cuadro después de aparecer, cuando su región ya está en la página, para que el lector de pantalla lo oiga. Si lo quitado se quitó con el teclado y el foco se fue con ello, el foco pasa a Deshacer.

### Appear and undo

Al aparecer, la pieza pierde su relleno y toma la línea punteada en su lugar, sin hundirse, y Deshacer entra deslizándose 8 desde la derecha, con `--ease-out` y sin rebote.

Al deshacer, lo quitado solo se vuelve a encender en su lugar mientras Deshacer se va por donde llegó, más rápido, con `--ease-in`; lo que regresa no mueve nada. Sus tiempos son los tokens de movimiento. Con menos movimiento solo hay fundidos, también al cerrarse.

### Close

Al cerrarse se desvanece rápido (120, `--ease-out`), antes de que algo llegue a su lugar, mientras lo que sigue se desliza a su lugar nuevo solo con `transform` (`--motion-slide`, `--ease-slide`), también de una columna a otra. Lo que está después de la lista en la página sube con ella la misma distancia en vez de brincar, salvo lo fijo a la pantalla, que se queda. Si la lista aún se movía, cada cosa sigue desde donde se ve.

Si lo cierra otra cosa que se quita de la lista, esa se vuelve lugar al momento y la lista se reacomoda de inmediato llevándola consigo, sin hundirse, y su Deshacer aparece sobre ella con un fundido, sin entrar de lado.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `shape` | `'row' \| 'line'` | `'row'` | la forma de lo quitado: una fila (`t-row`) o una línea de un pedido que se ajusta (`t-li--edit` en `t-li-cards`), cuyos textos conservan los renglones que tenían |
| `swiped` | `boolean` | `false` | viene de una línea quitada deslizando (`SwipeRemove`), que ya dejó su línea punteada sin relleno: no pierde un relleno ni se hunde, y lo quitado entra atenuado mientras Deshacer entra |
| `undoLabel` | `string` | obligatorio | lo que dice el botón que lo regresa, como "Deshacer" |
| `undoName` | `string` | obligatorio | lo que oye un lector de pantalla del botón, con lo quitado: "Deshacer quitar Elemento dos" |
| `removedLabel` | `string` | obligatorio | lo que oye un lector de pantalla cuando aparece: "Quitado" |

## Snippets

| Snippet | Description |
|---|---|
| `children` | obligatorio; lo que había dentro de lo quitado, igual que estaba: se ve atenuado y nadie lo alcanza |

## Events

| Event | Signature | Description |
|---|---|---|
| `onundo` | `() => void` | al tocar Deshacer: el producto pone otra vez lo quitado |
| `onclose` | `() => void` | cuando se acaba su tiempo: el producto quita el lugar |

## Deprecated

El lugar de una tarjeta de cuadrícula (`t-card--sell`), que se va junto con `t-removed-over`. Conserva la estructura de la tarjeta, también con su foto; Deshacer va centrado sobre la foto y entra igual, deslizándose 8 desde la derecha. Mientras tanto se ve igual y avisa una vez en desarrollo.

| Name | Use instead | Removed in |
|---|---|---|
| `shape="card"` | Nada lo reemplaza: el lugar de una tarjeta con foto es de tu código | v0.16.0 |

## Internal pieces

- `Layer`: si lo último fue el teclado, para llevar el foco a Deshacer cuando se fue con lo quitado
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: avisa una vez, solo en desarrollo, que `shape="card"` se quita
- `shared/motion`: lee la duración y la curva del deslizamiento de sus tokens

## Tests

| File | Description |
|---|---|
| `tests/RemovedPlace.svelte.test.ts` | la fila, la tarjeta y la línea de un pedido con lo quitado fuera de alcance, el aviso de que la tarjeta se quita, el estado que anuncia, Deshacer como terciaria chica que llama a `onundo`, el estado que se dice un cuadro después de aparecer, y el reloj de 8 s que llama a `onclose`, también en una pantalla táctil que conserva el hover del toque, y se detiene mientras hay un dedo o el foco en la lista o la página está oculta (jsdom) |
| `tests/RemovedPlace.browser.test.ts` | el mismo tamaño que la fila o la tarjeta sin mover nada, cómo se vuelve lugar (sin hundirse, y Deshacer entra 8 desde la derecha) y cómo regresa (solo se enciende y Deshacer se va por donde llegó), Deshacer que regresa lo quitado a su lugar sin deslizar nada, el lugar de otro quitado que nace donde estaba su fila y sube con las demás con su Deshacer quieto sobre él, el cierre que desliza lo que sigue solo con `transform`, también de una columna a otra, y sube lo que está después de la lista la misma distancia sin mover lo fijo a la pantalla, que cada cosa siga desde donde se ve si la lista aún se movía o se desplaza por dentro, que un Deshacer rechazado cierre como cualquier lugar, el foco que pasa a Deshacer al quitar con el teclado, el estado que oye el lector de pantalla, y solo fundidos con menos movimiento; en las líneas de un pedido, el lugar de una línea quitada deslizando del alto de la línea con cada texto en sus renglones, que no se hunde ni pierde relleno y donde lo quitado entra atenuado y Deshacer con `--ease-out`, el de una línea quitada sin deslizar que pierde su relleno como una fila, sin hundirse, la línea que regresa con Deshacer encendiendo su tarjeta, el cierre que sube las líneas de abajo solo con `transform`, y solo fundidos con menos movimiento |
