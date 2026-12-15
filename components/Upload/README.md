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
| `href` | `string` | | con foto, la página del producto donde se cambia: el cuadro es un enlace a ella, también sin JavaScript, en vez de abrir el menú. Con foto, fuera de un formulario y dentro de él, una cámara en la esquina del cuadro dice que se puede cambiar: es solo una señal |
| `retryLabel` | `string` | | |
| `hint` | `string` | | |
| `accept` | `string` | obligatorio | |
| `maxBytes` | `number` | `Infinity` | |
| `emptyLabel` | `string` | obligatorio | |
| `emptyAriaLabel` | `string` | | lo que dice el lector de pantalla de la caja vacía, como «Agregar logotipo», cuando la caja dice solo `emptyLabel` |
| `editLabel` | `string` | obligatorio | |
| `editAriaLabel` | `string` | obligatorio | |
| `chooseAnotherLabel` | `string` | obligatorio | |
| `removeLabel` | `string` | obligatorio | se usa solo con `onremove`: sin él, el menú de la foto solo ofrece elegir otra |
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
| `tests/Upload.svelte.test.ts` | los estados, los archivos rechazados, el menú, la variante redonda, la grande, la foto que se cambia en una página del producto (`href`), el nombre para el lector de la caja vacía (`emptyAriaLabel`) y, en un formulario, deshabilitado con su razón y su campo marcado inválido con el `error` del producto, no con un archivo que rechaza él mismo (jsdom) |
| `tests/Upload.browser.test.ts` | la posición de la foto de perfil, la carga grande de 160 centrada con su ayuda debajo y su cámara en la esquina, la foto con `href` que abre su página y mide lo mismo que la del menú, la cámara de la foto que abre su menú o su página, en la esquina del cuadro cuadrado, el redondo y el grande y bajo el menú abierto, el aviso bajo el cursor que sigue igual y la barra entera y sin cámara mientras sube |
| `tests/Upload.server.test.ts` | con `name`, dibujado en el servidor: su campo de archivo con el nombre, el cuadro y `label` como sus etiquetas |
| `tests/UploadForm.browser.test.ts` | dentro de un formulario, la foto viaja con él, también sin JavaScript, y con JavaScript un archivo rechazado no, ni una subida fallida; cancelar el selector no la pierde; el foco del teclado dibuja el anillo en el cuadro; el campo va centrado con su etiqueta y su ayuda; la cámara va sobre el contorno sin tapar la ayuda; deshabilitado va a la mitad y no abre el selector |
| `tests/UploadRound.browser.test.ts` | el dibujo de la carga redonda y de la barra de avance, y la carga redonda suelta, que muestra la imagen igual que el logotipo de `Identity` |
