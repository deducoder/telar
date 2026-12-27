# Upload

Carga de una imagen, cuadrada o redonda, con vista previa, avance y error.

## Import

```js
import Upload from "@deducoder/telar/components/Upload.svelte";
```

## Use

```svelte
<Upload
	{image}
	{progress}
	accept="image/jpeg,image/png"
	maxBytes={5_000_000}
	hint="JPG o PNG, hasta 5 MB."
	emptyLabel="Agregar"
	editLabel="Cambiar"
	editAriaLabel="Cambiar foto"
	chooseAnotherLabel="Elegir otra"
	removeLabel="Quitar"
	progressLabel="Subiendo foto"
	rejectedText="Ese archivo no se puede usar."
	onselect={upload}
	onremove={remove}
/>
```

Textos del producto: `label` y `disabledReason` (en un formulario), `hint`, `accept`, `emptyLabel`, `retryLabel`, `editLabel`, `editAriaLabel`, `chooseAnotherLabel`, `removeLabel`, `progressLabel` y `rejectedText`.

La cámara de una carga con foto va sobre el contorno de su esquina, a 45°, y no tapa la ayuda.

### Profile photo

`round` es la foto de perfil: la misma caja de 120 con borde redondo (`t-upload--round`) y los mismos estados, centrada con su menú debajo. Vacía lleva el ícono add_a_photo y el `emptyLabel` ("Subir foto"), la barra de subida queda dentro del círculo y, si falla, `retryLabel` ("Reintentar") es el texto de reintentar; sin él dice `chooseAnotherLabel`. Solo para la foto de perfil: en cualquier otro lugar la carga sigue cuadrada.

Una carga redonda no dibuja ayuda salvo que el producto pase `hint` (por ejemplo "Se ve en círculo"), para que dentro de `Identity` la foto y el nombre queden a 16: ahí no se pasa `hint`, y si el producto quiere una ayuda la pone fuera de la identidad, nunca entre la foto y el nombre; un error de la subida sí se dice siempre.

### In a form

Con `name`, la foto viaja con el formulario que lo contiene: el cuadro es la etiqueta de su campo de archivo y la foto elegida se queda en ese campo. Se dibuja entero y centrado, como el logotipo: `label` arriba, que también nombra su campo de archivo, el cuadro y la ayuda.

Con foto, tocar el cuadro elige otra, sin menú: en un formulario la foto se reemplaza, no se quita. Sin `label`, su campo se llama `editAriaLabel`.

Con JavaScript, un archivo rechazado no viaja y la foto que se ve vuelve a su campo. Si el producto dice con `error` que la subida falló, el campo se vacía para elegir la misma foto otra vez.

### Without JavaScript

Con `name`, la foto también viaja con su formulario. Solo filtra `accept`: `maxBytes` lo revisa el servidor.

### Crop

Con `round` y `crop`, al elegir una foto se abre el marco de `CropFrame`, donde la persona la mueve y la acerca: en un teléfono, en una hoja, y desde 600 de ancho, en un diálogo. Al girar el teléfono, el encuadre sigue como iba. Al cerrarlo sin confirmar no se llama `onselect` y la carga conserva lo que tenía.

En un formulario (`name`) el archivo encuadrado toma el lugar del original en el campo, así viaja con el formulario; confirmar no envía el formulario de la página.

En un teléfono la hoja se abre entera, para que el marco y sus botones quepan en una pantalla corta. Dentro de una `Sheet`, en un teléfono, el marco se abre como una pantalla más de esa hoja (una sección, con su flecha de regresar), no como otra hoja: la hoja sigue abierta con lo que tenía escrito.

### Cropped file

Mide hasta 1024 de lado. Mientras se prepara, la hoja o el diálogo no se cierra y su botón responde una sola vez.

Con `maxBytes` se hace más ligero hasta caber: primero un JPEG con menos calidad y luego con menos lado. Si el navegador no puede dibujar el archivo como imagen, o el encuadrado no cabe en `maxBytes` ni con 64 de lado, el marco se cierra y la carga dice `rejectedText`, como con cualquier archivo que no acepta.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `image` | `string` | | la dirección de la imagen elegida; sin ella se ve la caja vacía |
| `progress` | `number` | | va de 0 a 100 mientras el producto sube |
| `error` | `string` | `''` | dice qué falló |
| `centered` | `boolean` | `false` | lo muestra centrado, con su menú debajo, para la foto de un perfil; sin él va a la izquierda, salvo con `round`, `large` o `name`, que ya van centrados |
| `round` | `boolean` | `false` | la foto de perfil: la caja es un círculo, centrado |
| `large` | `boolean` | `false` | la foto principal de algo que se vende: un cuadro de 160, centrado, con su ayuda debajo |
| `href` | `string` | | con foto, la página del producto donde se cambia: el cuadro es un enlace a ella, también sin JavaScript, en vez de abrir el menú. Con foto, fuera de un formulario y dentro de él, una cámara en la esquina del cuadro dice que se puede cambiar: es solo una señal |
| `retryLabel` | `string` | | lo que dice la caja vacía cuando algo falló, como "Reintentar"; sin él dice `chooseAnotherLabel` |
| `hint` | `string` | | la ayuda bajo la caja, como los tipos y el tamaño que acepta; un error, o `disabledReason`, toma su lugar |
| `accept` | `string` | obligatorio | los tipos que acepta, como el `accept` de un campo de archivo: "image/jpeg,image/png"; otro archivo se rechaza con `rejectedText` |
| `maxBytes` | `number` | `Infinity` | lo más que puede pesar el archivo, en bytes |
| `emptyLabel` | `string` | obligatorio | lo que dice la caja vacía, como "Agregar" |
| `emptyAriaLabel` | `string` | | lo que dice el lector de pantalla de la caja vacía, como «Agregar logotipo», cuando la caja dice solo `emptyLabel` |
| `editLabel` | `string` | obligatorio | lo que dice el aviso sobre la foto con un cursor encima, como "Cambiar"; en un formulario no sale |
| `editAriaLabel` | `string` | obligatorio | lo que dice un lector de pantalla de la foto que se puede cambiar, como "Cambiar foto" |
| `chooseAnotherLabel` | `string` | obligatorio | la opción del menú de la foto para elegir otra, y lo que dice la caja que falló sin `retryLabel` |
| `removeLabel` | `string` | obligatorio | la opción del menú para quitar la foto; se usa solo con `onremove`: sin él, el menú solo ofrece elegir otra |
| `progressLabel` | `string` | obligatorio | el nombre de la barra de subida para un lector de pantalla, como "Subiendo foto" |
| `rejectedText` | `string` | obligatorio | lo que dice bajo la caja cuando el archivo no es de un tipo aceptado, pesa de más o no se puede encuadrar |
| `name` | `string` | | el nombre con que la foto viaja en su formulario, también sin JavaScript |
| `label` | `string` | | en un formulario (`name`), la etiqueta arriba de la caja, que también nombra su campo de archivo |
| `disabled` | `boolean` | `false` | lo deshabilita en un formulario: va a la mitad, no abre el selector y `disabledReason` dice por qué en lugar de la ayuda |
| `disabledReason` | `string` | | en un formulario y con `disabled`, por qué no se puede cambiar, en lugar de la ayuda |
| `crop` | `{ title: string; doneLabel: string; closeLabel: string; frameLabel: string; zoomInLabel: string; zoomOutLabel: string }` | | para una foto redonda: al elegir una imagen se abre una hoja o, desde 600 de ancho, un diálogo, donde la persona la encuadra dentro del círculo, y `onselect` recibe lo de adentro como un archivo cuadrado al confirmar. Son sus textos: `doneLabel` nombra el check de la hoja y es el texto del botón del diálogo, `closeLabel` nombra la X y `frameLabel` es lo que el lector de pantalla dice del marco. El archivo es JPEG, o PNG si tiene algo transparente, sea cual sea `accept`. Sin JavaScript la foto viaja entera; en un cuadro que no es redondo no hace nada |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(file: File) => void` | al elegir un archivo aceptado, o al confirmar el encuadre con `crop`; recibe el archivo |
| `onremove` | `() => void` | al elegir quitar en el menú de la foto: el producto la quita |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/status`: guarda el símbolo de lo que falló, que lleva su error
- `Menu`: las acciones sobre la imagen
- `Sheet`: en un teléfono, la hoja donde se encuadra una foto redonda
- `Dialog`: desde 600 de ancho, el diálogo donde se encuadra una foto redonda
- `Button`: el botón de ese diálogo
- `shared/in-sheet`: si la carga está dentro de una hoja, para que el marco lleve la flecha de regresar en lugar de la X
- `CropFrame`: el marco donde la persona mueve y acerca la foto dentro del círculo

## Tests

| File | Description |
|---|---|
| `tests/Upload.svelte.test.ts` | los estados, el símbolo de su error, los archivos rechazados, el menú, la variante redonda, la grande, la foto que se cambia en una página del producto (`href`), el nombre para el lector de la caja vacía (`emptyAriaLabel`) y, en un formulario, deshabilitado con su razón y su campo marcado inválido con el `error` del producto, no con un archivo que rechaza él mismo (jsdom) |
| `tests/Upload.browser.test.ts` | la posición de la foto de perfil, la carga grande de 160 centrada con su ayuda debajo y su cámara en la esquina, la foto con `href` que abre su página y mide lo mismo que la del menú, la cámara de la foto que abre su menú o su página, en la esquina del cuadro cuadrado, el redondo y el grande y bajo el menú abierto, el aviso bajo el cursor que sigue igual y la barra entera y sin cámara mientras sube |
| `tests/Upload.server.test.ts` | con `name`, dibujado en el servidor: su campo de archivo con el nombre, el cuadro y `label` como sus etiquetas, y que con `crop` no dibuja hoja ni marco |
| `tests/UploadForm.browser.test.ts` | dentro de un formulario, la foto viaja con él, también sin JavaScript, y con JavaScript un archivo rechazado no, ni una subida fallida; cancelar el selector no la pierde; el foco del teclado dibuja el anillo en el cuadro; el campo va centrado con su etiqueta y su ayuda; la cámara va sobre el contorno sin tapar la ayuda; deshabilitado va a la mitad y no abre el selector |
| `tests/UploadRound.browser.test.ts` | el dibujo de la carga redonda y de la barra de avance, y la carga redonda suelta, que muestra la imagen igual que el logotipo de `Identity` |
| `tests/UploadCrop.browser.test.ts` | la foto redonda con `crop`: la hoja que se abre al elegirla en un teléfono y el diálogo desde 600, cómo se cierra cada uno y que el encuadre sigue al girar el teléfono, el archivo cuadrado al confirmar, lo que se conserva al cerrar, el recorte en el campo de un formulario sin enviar el formulario de la página, que sin `crop` o sin `round` nada cambia; que un dedo o el ratón mueven la imagen sin arrastrar la hoja, tampoco con un segundo dedo fuera del marco; la hoja entera en una pantalla corta; un solo archivo con dos toques en el check; el archivo que no se puede dibujar o que pesa de más al encuadrarlo, y el marco como una pantalla más de la hoja donde está la carga, también desde una sección sobre una hoja, abierta desde una fila o junto con la hoja al cargar la página, a lo ancho de la pantalla y de regreso a la sección |
