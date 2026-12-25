import type { Docs } from './types';

/** The page of the board 03 Inputs: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [
		{
			id: "text-area",
			level: 2,
			title: "Text area",
			components: ["TextArea"],
			blocks: [
				{ type: 'text', text: "Para un texto de varias líneas (<code>TextArea</code>): crece solo con lo escrito, desde 104." },
				{ type: 'rules', items: [
					"<b>Lo demás, como un campo.</b> Su nombre, su ayuda, su contador y su respuesta son los de Field."
				] },
				{ type: 'demo', id: "text-area", piece: "TextArea" },
			]
		},
		{
			id: "number-range-and-upload",
			level: 2,
			title: "Number, range and upload",
			components: ["Stepper"],
			blocks: [
				{ type: 'demo', id: "number-range-and-upload", piece: "CodeInput" },
			]
		},
		{
			id: "editable-list",
			level: 2,
			title: "Editable list",
			components: ["EditableList", "SecondLanguageList"],
			blocks: [
				{ type: 'text', text: "Una lista de filas de campos que se agregan, se quitan y se ordenan (<code>EditableList</code>): un nombre y, si se pide, un monto." },
				{ type: 'rules', items: [
					"<b>Viaja con su formulario.</b> Con <code>names</code>, cada campo de cada fila viaja con su formulario, también sin JavaScript, una vez por fila y en el orden de las filas.",
					"<b>Cada encabezado, sobre su campo.</b> Con <code>headers</code> lleva encabezados de columna: cada uno empieza donde empieza su campo y el del monto termina donde termina el suyo.",
					"<b>El botón, debajo de todo.</b> El botón de agregar va centrado bajo la lista."
				] },
				{ type: 'demo', id: "editable-list", piece: "EditableList", caption: "Con encabezados, dentro de un formulario." },
				{ type: 'text', text: "Una fila con error pone su campo en rojo y, debajo, una línea dice cuál fila y por qué; el producto la arma con <code>errorLine</code>." },
				{ type: 'demo', id: "editable-list-error", piece: "EditableList", caption: "La segunda fila con su precio mal escrito." },
				{ type: 'text', text: "Sin filas, la lista muestra sus encabezados, una fila en blanco lista para escribir, que se puede quitar, y debajo el botón de agregar." },
				{ type: 'demo', id: "editable-list-empty", piece: "EditableList", caption: "Sin filas." },
				{ type: 'text', text: "Los nombres en un segundo idioma van en su propia lista (<code>SecondLanguageList</code>): un campo por fila de la lista principal, en su orden, con el nombre principal de ejemplo mientras está vacío." },
				{ type: 'rules', items: [
					"<b>Las filas van a la par.</b> Sigue a la principal cuando agrega, quita o mueve una fila, y lo escrito se queda con su fila. No tiene agregar, quitar ni mover.",
					"<b>Se envía todo junto.</b> Con <code>name</code> sus nombres viajan con el mismo formulario, también sin JavaScript.",
					"<b>Cambiar de idioma va aparte.</b> El selector de idioma lo pone el producto."
				] },
				{ type: 'text', text: "<code>SecondLanguageList</code> se quita en la v0.16.0: usa <code>Field</code>, que tiene su página. Mientras tanto funciona igual." },
				{ type: 'demo', id: "editable-list-second-language", piece: "EditableList", caption: "Los tamaños y sus nombres en inglés." },
				{ type: 'rules', items: [
					"<b>Nunca una lista a medias.</b> Nunca solo encabezados sobre nada, ni solo el botón de agregar, cuando no hay filas."
				] },
			]
		},
		{
			id: "upload-menu",
			level: 2,
			title: "Upload menu",
			blocks: [
				{ type: 'text', text: "Con imagen, tocar la pieza abre un menú: Elegir otra y Quitar." },
				{ type: 'rules', items: [
					"<b>La cámara es una señal.</b> Una cámara sobre el contorno de su esquina dice que la imagen se puede cambiar, también en un teléfono, donde no hay cursor que muestre el aviso; es solo una señal, no un botón aparte.",
					"<b>Siempre la misma señal.</b> Va igual cuando la imagen se cambia en una página del producto (<code>href</code>).",
					"<b>El menú sigue a la foto.</b> En un perfil la foto va centrada (identidad, 10 Layout) y su menú se centra bajo ella; en cualquier otro lugar la foto va a la izquierda y el menú se alinea con su borde."
				] },
				{ type: 'demo', id: "upload-menu", piece: "CodeInput" },
			]
		},
		{
			id: "upload-form",
			level: 2,
			title: "Upload in a form",
			components: ["Upload"],
			blocks: [
				{ type: 'text', text: "Con <code>name</code>, <code>Upload</code> es un campo de su formulario: la foto elegida viaja con él, también sin JavaScript." },
				{ type: 'rules', items: [
					"<b>Lo rechazado no viaja.</b> Con JavaScript, un archivo rechazado no viaja y la foto que se ve se queda; sin JavaScript solo filtra <code>accept</code> y el tamaño lo revisa el servidor.",
					"<b>Centrado, como el logotipo.</b> Va centrado, con su etiqueta (<code>label</code>) arriba y su ayuda abajo, como el logotipo.",
					"<b>El cuadro de siempre.</b> Vacío, subiendo o con error, el cuadro es el mismo que fuera de un formulario."
				] },
				{ type: 'demo', id: "upload-form", piece: "Upload", caption: "Vacío, subiendo y con error." },
				{ type: 'text', text: "Con foto no hay menú: tocar el cuadro elige otra." },
				{ type: 'table', head: ["Foto", "Cuánto mide"], rows: [["La principal de algo que se vende (<code>large</code>)", "160, en 1:1 como la muestran sus tarjetas"], ["La de perfil", "120, redonda"]] },
				{ type: 'rules', items: [
					"<b>La cámara es una señal.</b> La misma cámara, sobre el contorno de su esquina, a 45°, lo dice; es solo una señal, no un botón aparte, y no tapa la ayuda. Es igual en el cuadro cuadrado y en el redondo.",
					"<b>La principal va grande.</b> La foto principal de algo que se vende, como un producto, va centrada y con su ayuda debajo; el menú, la barra y los errores son los mismos.",
					"<b>Sin huecos en la redonda.</b> En el cuadro redondo la imagen llena el círculo, centrada, y donde es transparente se ve el fondo de las tarjetas: un logotipo se ve igual que en la identidad de quien lo sube (<code>Identity</code> con <code>logo</code>), y uno que no es cuadrado se recorta por sus lados."
				] },
				{ type: 'demo', id: "upload-form-photo", piece: "Upload", caption: "La foto del platillo y la foto de perfil." },
				{ type: 'text', text: "Deshabilitado (<code>disabled</code>), va a la mitad, no abre el selector y la ayuda dice por qué (<code>disabledReason</code>)." },
				{ type: 'demo', id: "upload-form-disabled", piece: "Upload", caption: "Una foto que todavía no se puede cambiar." },
				{ type: 'rules', items: [
					"<b>Se cambia, no se quita.</b> En un formulario la foto se reemplaza y no se quita; quitarla es del menú de la foto de perfil fuera de un formulario.",
					"<b>Sin otro botón debajo.</b> No hay un botón de Cambiar foto debajo del cuadro: el cuadro es el que se toca."
				] },
			]
		},
		{
			id: "upload-crop",
			level: 2,
			title: "Framing a round photo",
			components: ["CropFrame"],
			blocks: [
				{ type: 'text', text: "Una foto redonda se recorta por sus lados para llenar el círculo." },
				{ type: 'rules', items: [
					"<b>La persona elige qué queda.</b> Con <code>round</code> y <code>crop</code>, la persona elige qué parte queda: al elegir una imagen se abre una hoja con el marco, donde la imagen llega centrada y llenando el círculo y lo que queda fuera se ve bajo el velo.",
					"<b>Con dedos, teclado o botones.</b> La mueve arrastrándola, o con las flechas, y la acerca con dos dedos o con los botones, entre llenar el círculo y cuatro veces ese tamaño.",
					"<b>El círculo siempre se llena.</b> Nunca queda un hueco dentro del círculo."
				] },
				{ type: 'demo', id: "upload-crop", piece: "Upload", caption: "El marco de la hoja: el círculo es lo que se usa." },
				{ type: 'rules', items: [
					"<b>Cerrar no cambia la foto.</b> El botón que guarda la hoja usa la foto como se ve; cerrar la hoja conserva la que había.",
					"<b>El zoom tiene límites.</b> En el tamaño mínimo el botón de alejar está deshabilitado, y en el máximo el de acercar.",
					"<b>También sin JavaScript.</b> Sin JavaScript la foto viaja entera con su formulario y se muestra recortada al centro.",
					"<b>La hoja no se pierde.</b> Dentro de una hoja, el marco es una pantalla más de ella: se regresa con la flecha y la hoja conserva lo escrito.",
					"<b>Lo que no se dibuja, fuera.</b> Un archivo que el navegador no puede dibujar no se encuadra: la carga dice que no se acepta.",
					"<b>Lo cuadrado se queda entero.</b> Solo para una foto que se muestra en un círculo: un cuadro que no es redondo no se encuadra."
				] },
			]
		},
		{
			id: "code-field",
			level: 2,
			title: "Code field",
			components: ["CodeInput"],
			blocks: [
				{ type: 'text', text: "Para un código de largo fijo: una caja por carácter, centradas como bloque (<code>CodeInput</code>). La etiqueta y la ayuda se quedan a la izquierda. Su respuesta sale de inmediato, porque el código se revisa sin salir del campo." },
				{ type: 'demo', id: "code-field", piece: "CodeInput" },
				{ type: 'rules', items: [
					"<b>Una caja por carácter.</b> Tantas cajas como caracteres tiene el código; la ayuda ya no tiene que decir cuántos son, solo qué se acepta (\"Solo letras y números\").",
					"<b>Por dentro es un solo campo.</b> Pegar funciona, se pasa a mayúsculas, avanza solo de caja en caja y, al llenar la última, busca.",
					"<b>Cajas de 56 × 64.</b> Radio 16, con el código en mono 500 de 28. Las cajas son un bloque solo en su eje: van centradas (10 Layout)."
				] },
			]
		},
	],
	rules: [
		"<b>Solo, con forma de campo.</b> Stepper o stepper chico: si lleva etiqueta y está solo, es el que tiene forma de campo, de 52 (elegir una cantidad antes de que exista la cosa; en el mínimo, el menos se desactiva).",
		"<b>En una línea, el chico.</b> Si vive dentro de una línea con nombre y precio, es el chico (04 Lists, Line items; en 1, el menos se vuelve quitar).",
		"<b>Cada uno en su lugar.</b> Nunca el chico en un formulario para ahorrar espacio, ni el de 44 dentro de una línea.",
		"<b>Crece y luego se desplaza.</b> El texto de varias líneas crece solo con lo escrito, de 104 a 240; después se desplaza por dentro. No lleva esquina de arrastre. Su error (<code>error</code>) sale al salir del campo o al enviar, como en Field.",
		"<b>Mantener presionado repite.</b> En el Stepper, tras 400 ms, cada 100 ms.",
		"<b>Un tope que se explica.</b> El máximo lo pone el producto: al llegar, el más se apaga y, si lleva etiqueta, la ayuda dice el rango (\"De 1 a 10.\").",
		"<b>El número no se escribe.</b> Para cantidades grandes se usa un campo numérico, no el Stepper.",
		"<b>Editar, solo al pasar.</b> Upload con imagen: hover o foco oscurecen la caja y dicen Editar; en el teléfono no hay hover y la imagen se ve limpia.",
		"<b>Con imagen, abre su menú.</b> Tocarla abre el menú Elegir otra · Quitar; Quitar sale solo si el producto deja quitarla (<code>onremove</code>).",
		"<b>Otra página, el mismo cuadro.</b> Si cambiarla pide confirmar o una página propia, el cuadro lleva a esa página (<code>href</code>): se ve igual, dice Editar y funciona sin JavaScript.",
		"<b>Vacía, una sola palabra.</b> Vacía, la caja dice solo Agregar: qué se agrega lo dicen el título de la hoja o la etiqueta del campo; para el lector de pantalla, <code>emptyAriaLabel</code> dice qué se agrega (Agregar logotipo).",
		"<b>La ayuda sigue a la foto.</b> Bajo una foto centrada, la ayuda es un bloque centrado de 280 como máximo, con su texto a la izquierda.",
		"<b>Di qué archivos caben.</b> La ayuda dice tipos y tamaño (\"JPG, PNG o WebP, hasta 10 MB.\"); un archivo que no cabe es error en la ayuda y la caja dice Elegir otra.",
		"<b>Los dos extremos, iguales.</b> En un rango, ambos extremos llevan el mismo icono."
	]
};
