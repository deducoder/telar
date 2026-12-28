# Avatar

La foto de una persona o, mientras no hay, las iniciales de su nombre.

## Import

```js
import Avatar from "@deducoder/telar/components/Avatar.svelte";
```

## Use

```svelte
<Avatar name="Ana Ruiz" src="/ana.jpg" />
```

El producto pasa el nombre y, si la tiene, la foto. Telar saca las iniciales y cambia a la foto cuando termina de cargar.

### Without a photo

Las iniciales son la primera letra de la primera y de la última palabra, en mayúscula, con su acento o su tilde: «Óscar Niño» es «ÓN». Un nombre de una sola palabra lleva una letra. Un emoji o un símbolo no cuentan, y un número junto a letras sí: «Equipo 7» es «E7». Un nombre sin letras, como un teléfono, lleva el ícono de persona.

### Loading and errors

Las iniciales están desde el principio y la foto entra encima al cargar. Si falla se quedan las iniciales, y con otro `src` lo intenta de nuevo. Sin JavaScript la foto se ve igual.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | obligatorio | de quién es: de él salen las iniciales |
| `src` | `string` | | la dirección de la foto. Sin ella, o si no carga, se quedan las iniciales |

## Internal pieces

- `initials`: las iniciales de un nombre
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/initials.test.ts` | las iniciales de un nombre: una palabra o varias, acentos y tildes, emojis y símbolos, números, otros alfabetos y nombres sin letras |
| `tests/Avatar.svelte.test.ts` | qué dibuja con foto, sin ella, con una que falla y con un nombre sin letras (jsdom) |
| `tests/Avatar.browser.test.ts` | que una foto ancha y una alta llenan el círculo, centradas; que las iniciales están mientras carga y se van al llegar; que solo se desvanece, y menos tiempo con menos movimiento; una foto que falla, la buena que llega después, y un nombre y una foto que cambian |
| `tests/Avatar.server.test.ts` | que el servidor dibuja las mismas letras y la foto a la vista, y que al arrancar la página reconoce una que ya había cargado o fallado |
