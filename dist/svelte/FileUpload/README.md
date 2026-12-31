# FileUpload

Un campo para elegir documentos y fotos: revisa lo elegido y lo muestra con su nombre. El producto lo sube.

## Import

```js
import FileUpload from "@deducoder/telar/components/FileUpload.svelte";
```

## Use

```svelte
<script>
	let files = $state([]);
</script>

<FileUpload label="Documentos" hint="PDF o foto, hasta 5 MB cada uno." accept="application/pdf,image/*" maxBytes={5_000_000} multiple bind:files />
```

Telar elige, revisa y dibuja, y no manda nada a ningún lado: `onselect` entrega los archivos que entraron y el producto los sube. `hint` dice los tipos y el peso antes de elegir, y vuelve a salir si uno no se acepta.

### The list of files

Con `bind:files`, Telar agrega y quita. Sin `bind`, manda la lista del producto: cada vez que la cambia, se dibuja la suya. Un archivo que ya está en el servidor es uno más de la lista, con su `name` y, si es una foto, su `image`; no lleva `file`.

La foto que una persona elige trae su `image` lista para mostrarse. Telar la libera cuando sale de la lista o de la página, así que no la guardes: la que queda es la dirección que da tu servidor.

### A file that is not accepted

Uno que no es de `accept`, o que pesa más que `maxBytes`, no entra: el mensaje dice cuál fue y repite `hint`. Los demás sí entran. Si el teléfono no sabe de qué tipo es un archivo, cuenta el final de su nombre. El servidor lo revisa otra vez.

### How it goes up

Mientras un archivo sube, su `progress` va de 0 a 100: el renglón lleva una barra y su X lo cancela. Al terminar, el producto quita `progress`. Lo que entra en `onselect` es lo mismo que está en la lista, así que basta con cambiarlo ahí.

```svelte
<script>
	let files = $state([]);
	async function upload(items) {
		for (const item of items) {
			item.progress = 0;
			item.error = undefined;
			const sent = await send(item.file, (progress) => (item.progress = progress));
			item.progress = undefined;
			if (!sent) item.error = 'No se subió.';
		}
	}
</script>

<FileUpload label="Documentos" bind:files onselect={upload} onretry={(item) => upload([item])} />
```

Si falla, `error` dice qué pasó en pocas palabras. En renglones y en cuadrícula siempre se puede quitar, y con `onretry` también reintentar. Los demás siguen. Un lector de pantalla oye cuál falló, y no cada paso del avance.

### How many

`max` dice cuántos caben con `multiple`. Si de una vez se eligen más, entran los primeros y el mensaje dice cuántos no. Con todos adentro ya no se ofrece agregar, y al quitar uno vuelve. Sin `multiple` cabe uno.

### Where it is dropped

En una computadora, un archivo se puede soltar sobre cualquiera, con el botón o con la zona: entra igual que si se eligiera, y un contorno lo anuncia antes de soltarlo. Es un atajo, nunca la única forma. Una carpeta no entra. Con todos adentro no se puede soltar nada, y el navegador tampoco abre el archivo en lugar de la página.

`dropzone` cambia el botón por una zona punteada, para una pantalla donde subir archivos es lo principal.

### A grid

`grid` pone lo elegido en cuadros de tres por línea, para fotos, que se reconocen al verlas. Con renglones importa el nombre: van mejor los documentos. Mientras uno sube, su cuadro lleva un anillo con la X que lo cancela; lo que falló se dice abajo, con el nombre del archivo.

Con `dropzone`, después de la primera foto la zona es un cuadro más, el último.

```svelte
<FileUpload label="Fotos del local" accept="image/*" multiple max={6} grid dropzone bind:files={photos} />
```

### One photo

`photo` es una sola foto, que se ve en grande: `shape` la hace cuadrada o redonda, como se va a ver después, y `large` es la de 160, para la foto principal de algo. Al tocarla se elige otra o se quita. La otra toma su lugar y llega en `onselect`, sin `onremove`.

```svelte
<FileUpload label="Foto del producto" hint="JPG o PNG, hasta 5 MB." accept="image/*" photo bind:files={photo} onselect={upload} onretry={retry} />
```

Mientras sube lleva un anillo con la X que la cancela. Si falla, tocarla reintenta y abajo se puede elegir otra. `icon` cambia el ícono de la caja vacía. Dentro de `Identity`, `label` solo se oye.

### Framing a round photo

Con `crop`, una foto redonda se encuadra antes de entregarla: la persona la mueve y la acerca dentro de su círculo, en una hoja en el teléfono y en un diálogo desde 600 de ancho. `onselect` recibe lo de adentro como un archivo cuadrado, de hasta 1024 de lado, y más ligero si no cabe en `maxBytes`. Si se cierra sin confirmar, la foto que había se queda. Una que el navegador no puede dibujar no entra, y el mensaje lo dice. Sus textos van en `texts.crop`, todos juntos.

```svelte
<FileUpload label="Foto de perfil" photo shape="round" crop bind:files={photo} onselect={upload} />
```

### One button

`compact` es el componente entero en un botón de 44, para una fila, una barra o un chat, con un solo archivo. Es redondo, o cuadrado con `photo`. Vacío elige; mientras sube es un anillo con la X que cancela; listo muestra la foto o el ícono de un documento, y su menú lo cambia o lo quita; si falla, reintenta.

```svelte
<FileUpload label="Recibo de luz" accept="application/pdf" compact bind:files={receipt} onreject={(message) => (told = message)} />
```

`label` solo se oye. Lo que pasó lo dice el producto a un lado, porque aquí no cabe: lo que falló está en el `error` del archivo, y lo que no se aceptó llega en `onreject`. Un lector de pantalla oye las dos sin que el producto haga nada.

### In a form

Con `name`, los archivos viajan con su formulario, los que se eligieron de una vez y los que se sumaron después o se soltaron encima. El que falló y el que ya está en el servidor no viajan. Al restablecer el formulario vuelve la lista con la que empezó.

Sin JavaScript también viajan, y entonces solo filtra `accept`: el peso y cuántos son los revisa el servidor. El nombre de lo elegido no se ve hasta enviar.

### When it is off

Con `disabled` no se elige, no se suelta ni se quita nada, y `disabledReason` dice por qué en lugar de la ayuda. Como todo campo deshabilitado, no viaja.

### Long names

Un nombre que no cabe se corta en medio, y su final queda a la vista: ahí van la fecha, el número y el tipo. Un lector de pantalla lo oye completo.

### Texts

`texts` cambia lo que dice, solo lo que necesites: lo demás se queda igual.

```svelte
<FileUpload label="Facturas" multiple texts={{ chooseMany: 'Elegir facturas', chosen: 'Facturas elegidas' }} />
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `files` | `FileItem[]` | | lo elegido; enlazable. Cada uno lleva `name` y, si los hay, `size` en bytes, `image`, `file`, `progress` de 0 a 100 mientras sube, y `error` si falló |
| `label` | `string` | obligatorio | el nombre del campo |
| `hint` | `string` | | qué acepta, con sus tipos y su peso |
| `error` | `string` | | qué está mal, en palabras del producto, en lugar de la ayuda |
| `accept` | `string` | | los tipos que acepta, como el `accept` de un campo de archivo; sin él, cualquiera, y con `photo`, cualquier imagen |
| `maxBytes` | `number` | `Infinity` | lo más que pesa cada archivo, en bytes |
| `multiple` | `boolean` | `false` | varios archivos y no uno |
| `max` | `number` | `Infinity` | con `multiple`, cuántos caben |
| `dropzone` | `boolean` | `false` | una zona punteada en vez del botón; con `grid`, un cuadro más |
| `grid` | `boolean` | `false` | lo elegido, en cuadros y no en renglones |
| `photo` | `boolean` | `false` | una sola foto, que se ve en grande |
| `shape` | `'square' \| 'round'` | `'square'` | con `photo`, su forma |
| `large` | `boolean` | `false` | con `photo` cuadrada, la caja de 160 y no de 120 |
| `compact` | `boolean` | `false` | todo es un botón de 44, con un archivo |
| `icon` | `string` | | con `photo` o `compact`, el ícono cuando está vacía, como trazo de 960; sin él, una cámara o una flecha |
| `crop` | `boolean` | `false` | con `photo` redonda, se encuadra antes de entregarla |
| `name` | `string` | | el nombre con que los archivos viajan en su formulario, también sin JavaScript |
| `disabled` | `boolean` | `false` | no se puede usar |
| `disabledReason` | `string` | | con `disabled`, por qué, en lugar de la ayuda |
| `texts` | `Partial<FileTexts>` | | lo que dice, si no es lo de siempre: `choose`, `chooseMany`, `add`, `change`, `anotherPhoto`, `anotherFile`, `takeOff`, `chosen`, `picture`, `remove`, `cancel`, `uploading`, `retry`, `retryFile`, `rejected`, `over` y `crop` |

## Events

| Event | Signature | Description |
|---|---|---|
| `onselect` | `(items: FileItem[]) => void` | al elegir; recibe los que entraron, que el producto sube |
| `onreject` | `(message: string) => void` | cuando algo de lo elegido no entró; recibe el mensaje que lo dice, para mostrarlo con `compact` |
| `onremove` | `(item: FileItem) => void` | al tocar la X de uno, también mientras sube; recibe el que salió, y el producto cancela su subida |
| `onretry` | `(item: FileItem) => void` | al reintentar el que falló; el producto lo sube otra vez y quita su `error`. Sin él solo se puede quitar |

## Internal pieces

- `shared/hold`: detiene el menú de Android al mantener presionado un enlace de control y hace que el iPhone muestre el estado presionado
- `shared/accept`: si un archivo es de un tipo que acepta y no pesa de más
- `shared/focusable`: quién recibe el foco de un control que ya no está
- `shared/form`: avisa cuando su formulario se restablece
- `shared/status`: guarda el símbolo de lo que falló, que lleva su mensaje
- `CropLayer`: la hoja o el diálogo donde se encuadra una foto redonda
- `Menu`: las acciones de una foto, y de lo que lleva `compact`
- `describe`: cómo se corta un nombre y cómo se dice lo que pesa
- `previews`: la dirección para dibujar una foto elegida, y cuándo se libera

## Tests

| File | Description |
|---|---|
| `tests/describe.test.ts` | dónde se corta un nombre, cuánto pesa y de qué tipo es |
| `tests/FileUpload.svelte.test.ts` | el ícono y los tipos de una foto, el avance de 0 a 100, que deshabilitado no deja quitar ni reintentar, y reintentar en la cuadrícula (jsdom) |
| `tests/FileUploadGrid.browser.test.ts` | la cuadrícula con sus fotos, su anillo, lo que falló y la zona como un cuadro más, también angosta |
| `tests/FileUploadPhoto.browser.test.ts` | una foto en grande: sus formas y medidas, elegir otra, quitarla, su anillo, reintentar, el foco y que lo de abajo no se mueve |
| `tests/FileUploadCrop.browser.test.ts` | el encuadre de una foto redonda: la hoja en un teléfono y el diálogo desde 600, lo que recibe el producto, cerrar sin confirmar y una que no se puede dibujar |
| `tests/FileUploadCompact.browser.test.ts` | el botón de 44 en sus cuatro estados, con su forma, su menú, lo que se oye y lo que recibe el producto |
| `tests/FileUploadForm.browser.test.ts` | los archivos que viajan con su formulario, sin JavaScript, elegidos antes de que la página corra y en varias veces; restablecerlo, y deshabilitado con su razón |
| `tests/FileUploadDrop.browser.test.ts` | soltar archivos encima: el contorno, los que entran, los que no, una carpeta y cuando no caben más |
| `tests/FileUploadState.browser.test.ts` | un archivo que sube, que se cancela, que falla y que se reintenta, el foco en cada cambio y que lo de abajo no se mueve |
| `tests/FileUpload.browser.test.ts` | el botón y su ayuda, los renglones de lo elegido con su foto, lo que no se acepta, los que no caben, quitar con el foco en la X que sigue, la lista del producto y el nombre cortado en medio |
