# AddButton

Agregar a lo que crece: «Agregar…» como terciaria chica con el «+», centrada debajo de una lista o de un grupo.

## Import

```js
import AddButton from "@deducoder/telar/components/AddButton.svelte";
```

## Use

Textos del producto: `label` y `name`.

Agregar a una lista o a un grupo que crece (`t-add`): va debajo de lo que crece, como terciaria chica (`t-btn--text t-btn--small t-btn--icon`) con el «+», centrada. No es la primaria de la pantalla, y nunca es una secundaria a todo el ancho, que competiría con ella. Una etiqueta larga baja de línea y sigue centrada, con el «+» en la primera línea y dentro del botón, nunca corrido hacia fuera del contenido.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `label` | `string` | obligatorio | "Agregar", o "Agregar elemento" si su lugar no dice qué agrega |
| `name` | `string` | | lo que oye un lector de pantalla cuando `label` dice solo la acción porque su lugar ya dice qué agrega: "Agregar elemento" para "Agregar" |
| `href` | `string` | | lleva a agregar en otra pantalla con un enlace, también sin JavaScript |
| `disabled` | `boolean` | `false` | es un botón deshabilitado, también con `href` |

## Events

| Evento | Firma |
|---|---|
| `onclick` | `(event: MouseEvent) => void`: agrega ahí mismo |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/AddButton.svelte.test.ts` | la terciaria chica con su «+», la acción al tocarla, el enlace con `href` y el botón deshabilitado, también con `href` (jsdom) |
| `tests/AddButton.server.test.ts` | el enlace que dibuja el servidor, que lleva a agregar sin JavaScript |
| `tests/AddButton.browser.test.ts` | el mismo tamaño y el mismo centro que las clases solas, también con una etiqueta larga en un teléfono de 320 |
