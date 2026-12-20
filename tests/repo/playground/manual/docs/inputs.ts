import type { Docs } from './types';

/** The page of the board 03 Inputs: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import CodeInput from 'telar/components/CodeInput.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "field",
			level: 2,
			title: "Field",
			blocks: [
				{ type: 'text', text: "Etiqueta arriba, campo de 52 en surface-alt y ayuda abajo. El error cambia el borde y dice cómo arreglarlo." },
				{ type: 'demo', id: "field", piece: "Field" },
			]
		},
		{
			id: "field-parts",
			level: 2,
			title: "Field parts",
			blocks: [
				{ type: 'text', text: "Al inicio, un icono que ilustra el dato o un prefijo; al final, un botón de icono que hace algo. El texto de varias líneas crece desde 104." },
				{ type: 'demo', id: "field-parts", piece: "Field" },
			]
		},
		{
			id: "number-range-and-upload",
			level: 2,
			title: "Number, range and upload",
			blocks: [
				{ type: 'demo', id: "number-range-and-upload", piece: "CodeInput" },
			]
		},
		{
			id: "range-field",
			level: 2,
			title: "Range field",
			blocks: [
				{ type: 'text', text: "Pide un inicio y un fin (<code>RangeField</code>): un horario, una vigencia de fechas o una cantidad. Es el mismo componente para los tres; el producto elige el tipo de dato (<code>type</code>: <code>time</code>, <code>date</code> o <code>number</code>) y el ícono. La fecha y la hora se ven como las escribe el sistema y, al tocarlas, abren su selector. Si el fin va antes del inicio, el mismo error, sin importar el tipo; un fin igual al inicio es válido." },
				{ type: 'demo', id: "range-field", piece: "RangeField", caption: "Horario, vigencia, vigencia invertida, cantidad, una fecha sola y, en el ancho de un teléfono de 320, la vigencia sin ícono." },
				{ type: 'text', text: "Una regla que solo el producto sabe, como dos turnos que se enciman, la marca él con <code>invalid</code> y su mensaje: los dos campos quedan en rojo y el mensaje va en una línea debajo, con el mismo aspecto que el rango invertido, y gana sobre él. Al quitarlo, los campos vuelven a la normalidad. Con <code>startName</code> y <code>endName</code>, el inicio y el final viajan con su formulario, también sin JavaScript." },
				{ type: 'demo', id: "range-field-overlap", piece: "RangeField", caption: "Dos turnos que se enciman: el producto marca el segundo." },
				{ type: 'text', text: "Si el rango se puede quitar, «Quitar» va en la línea de su etiqueta, a la derecha (<code>t-label-row</code>): es una terciaria de 36, centrada con la etiqueta, y su caja, la de su fondo al presionar, termina en el borde del campo. La línea mide lo mismo que sin ella y el campo baja 4, así el fondo nunca lo toca. En pantalla dice solo «Quitar», porque la etiqueta ya dice qué quita; el lector de pantalla oye también la etiqueta (<code>aria-label=\"Quitar turno de la mañana\"</code>)." },
				{ type: 'demo', id: "range-field-remove", piece: "RangeField", caption: "Dos turnos que se pueden quitar." },
				{ type: 'rules', items: ["El producto elige el tipo de dato y el ícono; <code>RangeField</code> no cambia.", "En un teléfono de 320 de ancho, el rango de fechas o de horas va sin ícono: con él la fecha no cabe.", "Una fecha sola no necesita componente: es el campo de Telar con tipo fecha y su ícono. No hay DateField.", "<code>RangeField</code> solo marca un fin antes del inicio. Si el producto necesita otra regla, como un fin estrictamente después del inicio, la valida él y la marca con <code>invalid</code>."] },
			]
		},
		{
			id: "editable-list",
			level: 2,
			title: "Editable list",
			blocks: [
				{ type: 'text', text: "Una lista de filas de campos que se agregan, se quitan y se ordenan (<code>EditableList</code>): un nombre y, si se pide, un monto. Con <code>names</code>, cada campo de cada fila viaja con su formulario, también sin JavaScript, una vez por fila y en el orden de las filas. Con <code>headers</code> lleva encabezados de columna: cada uno empieza donde empieza su campo y el del monto termina donde termina el suyo. El botón de agregar va centrado bajo la lista." },
				{ type: 'demo', id: "editable-list", piece: "EditableList", caption: "Con encabezados, dentro de un formulario." },
				{ type: 'text', text: "Una fila con error pone su campo en rojo y, debajo, una línea dice cuál fila y por qué; el producto la arma con <code>errorLine</code>." },
				{ type: 'demo', id: "editable-list-error", piece: "EditableList", caption: "La segunda fila con su precio mal escrito." },
				{ type: 'text', text: "Sin filas, la lista muestra sus encabezados, una fila en blanco lista para escribir, que se puede quitar, y debajo el botón de agregar." },
				{ type: 'demo', id: "editable-list-empty", piece: "EditableList", caption: "Sin filas." },
				{ type: 'text', text: "Los nombres en un segundo idioma van en su propia lista (<code>SecondLanguageList</code>): un campo por fila de la lista principal, en su orden, con el nombre principal de ejemplo mientras está vacío. Sigue a la principal cuando agrega, quita o mueve una fila, y lo escrito se queda con su fila. No tiene agregar, quitar ni mover. Con <code>name</code> sus nombres viajan con el mismo formulario, también sin JavaScript. El selector de idioma lo pone el producto." },
				{ type: 'demo', id: "editable-list-second-language", piece: "EditableList", caption: "Los tamaños y sus nombres en inglés." },
				{ type: 'rules', items: ["Nunca solo encabezados sobre nada, ni solo el botón de agregar, cuando no hay filas."] },
			]
		},
		{
			id: "upload-menu",
			level: 2,
			title: "Upload menu",
			blocks: [
				{ type: 'text', text: "Con imagen, tocar la pieza abre un menú: Elegir otra y Quitar. Una cámara sobre el contorno de su esquina dice que la imagen se puede cambiar, también en un teléfono, donde no hay cursor que muestre el aviso; es solo una señal, no un botón aparte. Va igual cuando la imagen se cambia en una página del producto (<code>href</code>). En un perfil la foto va centrada (identidad, 10 Layout) y su menú se centra bajo ella; en cualquier otro lugar la foto va a la izquierda y el menú se alinea con su borde." },
				{ type: 'demo', id: "upload-menu", piece: "CodeInput" },
			]
		},
		{
			id: "upload-form",
			level: 2,
			title: "Upload in a form",
			blocks: [
				{ type: 'text', text: "Con <code>name</code>, <code>Upload</code> es un campo de su formulario: la foto elegida viaja con él, también sin JavaScript. Con JavaScript, un archivo rechazado no viaja y la foto que se ve se queda; sin JavaScript solo filtra <code>accept</code> y el tamaño lo revisa el servidor. Va centrado, con su etiqueta (<code>label</code>) arriba y su ayuda abajo, como el logotipo. Vacío, subiendo o con error, el cuadro es el mismo que fuera de un formulario." },
				{ type: 'demo', id: "upload-form", piece: "Upload", caption: "Vacío, subiendo y con error." },
				{ type: 'text', text: "Con foto no hay menú: tocar el cuadro elige otra. La misma cámara, sobre el contorno de su esquina, a 45°, lo dice; es solo una señal, no un botón aparte, y no tapa la ayuda. Es igual en el cuadro cuadrado y en el redondo. La foto principal de algo que se vende, como un producto, va grande (<code>large</code>): un cuadro de 160, en 1:1 como la muestran sus tarjetas, centrado y con su ayuda debajo; el menú, la barra y los errores son los mismos. La foto de perfil se queda redonda, en 120. En el cuadro redondo la imagen llena el círculo, centrada, y donde es transparente se ve el fondo de las tarjetas: un logotipo se ve igual que en la identidad de quien lo sube (<code>Identity</code> con <code>logo</code>), y uno que no es cuadrado se recorta por sus lados." },
				{ type: 'demo', id: "upload-form-photo", piece: "Upload", caption: "La foto del platillo y la foto de perfil." },
				{ type: 'text', text: "Deshabilitado (<code>disabled</code>), va a la mitad, no abre el selector y la ayuda dice por qué (<code>disabledReason</code>)." },
				{ type: 'demo', id: "upload-form-disabled", piece: "Upload", caption: "Una foto que todavía no se puede cambiar." },
				{ type: 'rules', items: ["En un formulario la foto se reemplaza y no se quita; quitarla es del menú de la foto de perfil fuera de un formulario.", "No hay un botón de Cambiar foto debajo del cuadro: el cuadro es el que se toca."] },
			]
		},
		{
			id: "upload-crop",
			level: 2,
			title: "Framing a round photo",
			blocks: [
				{ type: 'text', text: "Una foto redonda se recorta por sus lados para llenar el círculo. Con <code>round</code> y <code>crop</code>, la persona elige qué parte queda: al elegir una imagen se abre una hoja con el marco, donde la imagen llega centrada y llenando el círculo y lo que queda fuera se ve bajo el velo. La mueve arrastrándola, o con las flechas, y la acerca con dos dedos o con los botones, entre llenar el círculo y cuatro veces ese tamaño. Nunca queda un hueco dentro del círculo." },
				{ type: 'demo', id: "upload-crop", piece: "Upload", caption: "El marco de la hoja: el círculo es lo que se usa." },
				{ type: 'rules', items: ["El check de la hoja usa la foto como se ve; cerrar la hoja conserva la que había.", "En el tamaño mínimo el botón de alejar está deshabilitado, y en el máximo el de acercar.", "Sin JavaScript la foto viaja entera con su formulario y se muestra recortada al centro.", "Dentro de una hoja, el marco es una pantalla más de ella: se regresa con la flecha y la hoja conserva lo escrito.", "Un archivo que el navegador no puede dibujar no se encuadra: la carga dice que no se acepta.", "Solo para una foto que se muestra en un círculo: un cuadro que no es redondo no se encuadra."] },
			]
		},
		{
			id: "code-field",
			level: 2,
			title: "Code field",
			blocks: [
				{ type: 'text', text: "Para un código de largo fijo: una caja por carácter, centradas como bloque. La etiqueta y la ayuda se quedan a la izquierda." },
				{ type: 'demo', id: "code-field", piece: "Field" },
				{ type: 'rules', items: ["Tantas cajas como caracteres tiene el código; la ayuda ya no tiene que decir cuántos son, solo qué se acepta (\"Solo letras y números\").", "Por dentro es un solo campo: pegar funciona, se pasa a mayúsculas, avanza solo de caja en caja y, al llenar la última, busca.", "Cajas de 56 × 64, radio 16, con el código en mono 500 de 28. Las cajas son un bloque solo en su eje: van centradas (10 Layout)."] },
			]
		},
	],
	rules: ["Stepper o stepper chico: si lleva etiqueta y está solo, es el de 44 (elegir una cantidad antes de que exista la cosa; en el mínimo, el menos se desactiva). Si vive dentro de una línea con nombre y precio, es el chico (04 Lists, Line items; en 1, el menos se vuelve quitar). Nunca el chico en un formulario para ahorrar espacio, ni el de 44 dentro de una línea.", "El texto de varias líneas crece solo con lo escrito, de 104 a 240; después se desplaza por dentro. No lleva esquina de arrastre. Con el error que da el producto (<code>invalid</code>) lleva el borde de error y el mensaje debajo, como cualquier campo.", "Stepper: mantener presionado repite (tras 400 ms, cada 100 ms). El máximo lo pone el producto: al llegar, el más se apaga y, si lleva etiqueta, la ayuda dice el rango (\"De 1 a 10.\"). El número no se escribe; para cantidades grandes se usa un campo numérico.", "Upload con imagen: hover o foco oscurecen la caja y dicen Editar; en el teléfono no hay hover y la imagen se ve limpia. Tocarla abre el menú Elegir otra · Quitar; Quitar sale solo si el producto deja quitarla (<code>onremove</code>). Si cambiarla pide confirmar o una página propia, el cuadro lleva a esa página (<code>href</code>): se ve igual, dice Editar y funciona sin JavaScript. Vacía, la caja dice solo Agregar: qué se agrega lo dicen el título de la hoja o la etiqueta del campo; para el lector de pantalla, <code>emptyAriaLabel</code> dice qué se agrega (Agregar logotipo). Bajo una foto centrada, la ayuda es un bloque centrado de 280 como máximo, con su texto a la izquierda. La ayuda dice tipos y tamaño (\"JPG, PNG o WebP, hasta 10 MB.\"); un archivo que no cabe es error en la ayuda y la caja dice Elegir otra.", "Toda entrada tiene etiqueta visible. El placeholder da un ejemplo, no reemplaza la etiqueta.", "El error aparece al salir del campo o al enviar, nunca mientras se escribe la primera vez.", "El mensaje de error dice qué falta y cómo seguir, en una línea.", "Dentro de un grupo o tarjeta (nivel 1) el campo pasa a surface; dentro de un nivel 2, a surface-inset.", "El teclado sigue al dato: numérico para montos y cantidades, correo para correos.", "Izquierda ilustra: icono de 20 en <code>text-muted</code>, decorativo y sin toque (buscar, horario, fecha, teléfono), o un prefijo como <code>$</code>. Solo cuando ayuda a reconocer el dato de un vistazo; nombre, correo y notas no llevan.", "Derecha actúa: botón de icono con área de 44 y <code>aria-label</code> (mostrar contraseña, borrar, escanear). Una unidad de texto al final (min, kg) es la única excepción.", "Un elemento por lado como máximo, y nunca cambian de lado. En un rango, ambos extremos llevan el mismo icono."]
};
