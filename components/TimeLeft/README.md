# TimeLeft

Insignia del tiempo que queda para atender algo, con aviso al acercarse el final y un estado vencido.

## Import

```js
import TimeLeft from "@deducoder/telar/components/TimeLeft.svelte";
```

## Use

```svelte
<TimeLeft minutes={12} warnAt={15} label={(minutes) => `${minutes} min`} announce={(minutes) => `Quedan ${minutes} minutos`} expiredLabel="Terminó" />
```

Textos y números del producto: `minutes`, `warnAt`, `label`, `expiredLabel` y `announce`.

Va en el lugar de la derecha de la cabecera de una tarjeta. Mientras corre es una insignia neutral con `access_time` y `role="timer"`, y el menú de opciones vive en la hoja del elemento, no en la tarjeta.

Al llegar a `warnAt` pasa a advertencia y la frase se anuncia una sola vez, en una región `role="status"` propia: la insignia cambia cada minuto y no se lee cada vez. Si el tiempo vuelve a quedar sobre el umbral y lo cruza otra vez, se anuncia otra vez.

Con `minutes` en 0 o menos es una insignia apagada con `expiredLabel`, sin icono ni rojo; pasar la tarjeta a las terminadas es del producto.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `minutes` | `number` | obligatorio | los minutos que quedan, que el producto mantiene al día |
| `warnAt` | `number` | obligatorio | el umbral, en minutos |
| `label` | `(minutes: number) => string` | obligatorio | una función que recibe los minutos y arma el texto junto al reloj, por ejemplo "12 min" |
| `announce` | `(minutes: number) => string` | | otra función de los minutos que arma la frase que oyen los lectores de pantalla (por omisión, `label`) |
| `expiredLabel` | `string` | obligatorio | el texto con `minutes` en 0 o menos |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/TimeLeft.svelte.test.ts` | los tres estados y sus avisos (jsdom) |
| `tests/TimeLeft.browser.test.ts` | su lugar en la tarjeta y que los estados se distingan |
