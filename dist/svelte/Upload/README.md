# Upload

Carga de una imagen, cuadrada o redonda, con vista previa, avance y error.

## Props

| Prop | Tipo | Por omisión | |
|---|---|---|---|
| `image` | `string` | | |
| `progress` | `number` | | |
| `error` | `string` | `''` | |
| `centered` | `boolean` | `false` | |
| `round` | `boolean` | `false` | |
| `large` | `boolean` | `false` | la foto principal de algo que se vende: un cuadro de 160, centrado, con su ayuda debajo |
| `retryLabel` | `string` | | |
| `hint` | `string` | | |
| `accept` | `string` | obligatorio | |
| `maxBytes` | `number` | `Infinity` | |
| `emptyLabel` | `string` | obligatorio | |
| `editLabel` | `string` | obligatorio | |
| `editAriaLabel` | `string` | obligatorio | |
| `chooseAnotherLabel` | `string` | obligatorio | |
| `removeLabel` | `string` | obligatorio | |
| `progressLabel` | `string` | obligatorio | |
| `rejectedText` | `string` | obligatorio | |
| `name` | `string` | | |
| `label` | `string` | | |
| `disabled` | `boolean` | `false` | |
| `disabledReason` | `string` | | |

## Events

| Evento | Firma |
|---|---|
| `onselect` | `(file: File) => void` |
| `onremove` | `() => void` |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `Menu`: las acciones sobre la imagen

## Tests

| Archivo | Qué prueba |
|---|---|
| `tests/Upload.svelte.test.ts` | los estados, los archivos rechazados, el menú, la variante redonda, la grande y, en un formulario, deshabilitado con su razón y su campo marcado inválido con el `error` del producto, no con un archivo que rechaza él mismo (jsdom) |
| `tests/Upload.browser.test.ts` | la posición de la foto de perfil, y la carga grande de 160 centrada con su ayuda debajo y su cámara en la esquina |
| `tests/Upload.server.test.ts` | con `name`, dibujado en el servidor: su campo de archivo con el nombre, el cuadro y `label` como sus etiquetas |
| `tests/UploadForm.browser.test.ts` | dentro de un formulario, la foto viaja con él, también sin JavaScript, y con JavaScript un archivo rechazado no, ni una subida fallida; cancelar el selector no la pierde; el foco del teclado dibuja el anillo en el cuadro; el campo va centrado con su etiqueta y su ayuda; la cámara va sobre el contorno sin tapar la ayuda; deshabilitado va a la mitad y no abre el selector |
| `tests/UploadRound.browser.test.ts` | el dibujo de la carga redonda y de la barra de avance |
