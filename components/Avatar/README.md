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

### Size and shape

`size` es la medida: `small` (32) junto a un texto o en una barra, `default` (48) como la foto de una fila, o `large` (120) en la cabeza de un perfil. No se encoge en una fila angosta.

`shape="square"` cambia el círculo por las esquinas de Telar. Es para lo que no es una persona, como un equipo o un proyecto.

### Inside another piece

No se toca solo: para que abra algo va dentro de una fila, un botón o un enlace, y el toque es de ellos. Es de personas: un negocio sin foto no lleva su inicial, sale solo su nombre, como en `Identity`. El estado no va encima: se dice con `Badge` junto al nombre.

### Next to its name

Un lector de pantalla oye el nombre. Si ya está escrito al lado, `decorative` evita que lo diga dos veces.

```svelte
<div class="t-row">
	<Avatar name="Ana Ruiz" src="/ana.jpg" decorative />
	<span>Ana Ruiz<small>Administración</small></span>
</div>
```

### Without a photo

Las iniciales son la primera letra de la primera y de la última palabra, en mayúscula, con su acento o su tilde: «Óscar Niño» es «ÓN». Un nombre de una sola palabra lleva una letra. Un emoji o un símbolo no cuentan, y un número junto a letras sí: «Equipo 7» es «E7». Un nombre sin letras, como un teléfono, lleva el ícono de persona.

### Loading and errors

Las iniciales están desde el principio y la foto entra encima al cargar. Si falla se quedan las iniciales, y con otro `src` lo intenta de nuevo. Sin JavaScript la foto se ve igual.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | obligatorio | de quién es: de él salen las iniciales y lo que oye un lector de pantalla |
| `src` | `string` | | la dirección de la foto. Sin ella, o si no carga, se quedan las iniciales |
| `size` | `'small' \| 'default' \| 'large'` | `'default'` | 32, 48 o 120 |
| `shape` | `'circle' \| 'square'` | `'circle'` | `square` para lo que no es una persona |
| `decorative` | `boolean` | `false` | el nombre ya está escrito al lado: un lector de pantalla no lo repite |

## Internal pieces

- `initials`: las iniciales de un nombre
- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| File | Description |
|---|---|
| `tests/initials.test.ts` | las iniciales de un nombre: una palabra o varias, acentos y tildes, emojis y símbolos, números, otros alfabetos y nombres sin letras |
| `tests/Avatar.svelte.test.ts` | qué dibuja con foto, sin ella, con una que falla y con un nombre sin letras, y que sin decir nada es de la medida normal y un círculo (jsdom) |
| `tests/Avatar.browser.test.ts` | que una foto ancha y una alta llenan el círculo, centradas; que las iniciales están mientras carga y se van al llegar; que solo se desvanece, y menos tiempo con menos movimiento; una foto que falla, la buena que llega después, y un nombre y una foto que cambian; sus tres medidas, en círculo y en cuadrado; y que un lector de pantalla oye el nombre una vez, o nada con `decorative`; que se distingue del fondo y sus letras se leen en claro, oscuro y colores forzados |
| `tests/Avatar.places.browser.test.ts` | que mide y se ve igual en filas, líneas, tarjetas, opciones, menús y botones, sin encogerse; que el nombre conserva su lugar y la fila su alto; que un toque en cualquier parte de él llega al enlace, la fila o la tarjeta; y que sus letras se leen sobre un botón con relleno. También con varias personas |
| `tests/Avatar.server.test.ts` | que el servidor dibuja las mismas letras y la foto a la vista, y que al arrancar la página reconoce una que ya había cargado o fallado |
