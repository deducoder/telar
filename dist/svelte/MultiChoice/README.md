# MultiChoice

**Deprecated.** Usa `Choice` con `multiple`. Se quita en v0.16.0.

Selección de varias opciones: con seis o menos, filas de un grupo con el cuadro a la derecha y, con más, un resumen que abre una hoja con las mismas filas.

## Import

```js
import MultiChoice from "@deducoder/telar/components/MultiChoice.svelte";
```

## Use

Textos del producto: `label`, el `label` (y el `detail`, si lo hay) de cada opción en `options`, `doneLabel`, `closeLabel`, `summary` y `count`.

Con seis opciones o menos son filas de elección con su check en línea.

### More than six options

Es una fila de dos líneas con la forma de una fila de enlace, que es un botón, con lo elegido y la cuenta. Al tocarla abre una sección de hoja (`section`, por defecto) con las filas de elección y el check Listo (`doneLabel`) en su cabecera; cada cambio se aplica al marcarlo y Listo regresa a la fila con la selección nueva.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` | `Option[]` | obligatorio | lo que se puede elegir: cada opción lleva `value`, `label` y, si aplica, `detail` (una segunda línea) y `disabled` |
| `value` | `string[]` | obligatorio | enlazable; la lista de `value` elegidos, en el orden de `options` |
| `label` | `string` | obligatorio | el nombre del grupo, que oye un lector de pantalla, y el título de la hoja |
| `summary` | `(chosen: Option[]) => string` | obligatorio | una función que recibe las opciones elegidas y devuelve el texto de la primera línea, como "Dos, Cinco" |
| `count` | `(chosen: number, total: number) => string` | obligatorio | recibe cuántas hay elegidas y cuántas opciones son, y devuelve la segunda línea, como "2 de 9" |
| `doneLabel` | `string` | obligatorio | el nombre del check de la hoja, como «Listo» |
| `closeLabel` | `string` | obligatorio | el nombre del botón que cierra la hoja |
| `section` | `boolean` | `true` | si la hoja va como sección de la hoja que ya está abierta; con `false`, se abre aparte |

## Events

| Event | Signature | Description |
|---|---|---|
| `onchange` | `(value: string[]) => void` | al marcar o desmarcar una opción; recibe la lista nueva |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/deprecated`: el aviso de que se quita
- `Sheet`: la selección cuando hay más de seis opciones

## Tests

| File | Description |
|---|---|
| `tests/MultiChoice.svelte.test.ts` | las dos formas según cuántas opciones hay y el aviso de que se quita (jsdom) |
| `tests/MultiChoice.browser.test.ts` | sus filas de un grupo con el cuadro a la derecha, su sección en una hoja y el check dentro de un formulario |
