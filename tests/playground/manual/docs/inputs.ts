import type { Docs } from './types';

/** The page of the board 03 Inputs. It starts with `TextArea`; each of the others has a section, which starts with its own example to try. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["TextArea"],
			blocks: [
				{ type: 'text', text: "Para un texto de varias líneas (<code>TextArea</code>): crece solo con lo escrito, desde 104." },
				{ type: 'try', id: "try-text-area", piece: "TextArea" },
				{ type: 'rules', items: [
					"<b>Lo demás, como un campo.</b> Su nombre, su ayuda, su contador y su respuesta son los de Field."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [
				{ type: 'text', text: "Dónde se usa, junto a otras piezas. Las opciones de cada prop se prueban arriba." },
			]
		},
		{
			id: "in-a-form",
			level: 3,
			title: "In a form",
			blocks: [
				{ type: 'text', text: "Al guardar, el campo dice qué le falta." },
				{ type: 'demo', id: "in-a-form", piece: "TextArea" },
			]
		},
		{
			id: "with-a-limit",
			level: 3,
			title: "With a limit",
			blocks: [
				{ type: 'text', text: "Si tiene un máximo, dice cuántos caracteres van." },
				{ type: 'demo', id: "with-a-limit", piece: "TextArea" },
			]
		},
		{
			id: "long-text",
			level: 3,
			title: "Long text",
			blocks: [
				{ type: 'text', text: "Un texto largo deja de crecer y se desplaza por dentro, así los campos de abajo no se alejan." },
				{ type: 'demo', id: "long-text", piece: "TextArea" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos del campo de varias líneas, para compararlos. Los de las otras piezas de esta página se ven en su propio ejemplo." },
				{ type: 'state-table', id: "try-text-area", piece: "TextArea" },
			]
		},
		{
			id: "stepper",
			level: 2,
			title: "Stepper",
			components: ["Stepper"],
			blocks: [
				{ type: 'text', text: "Una cantidad chica que se ajusta de uno en uno. Suelto, chico dentro de una línea o con forma de campo." },
				{ type: 'try', id: "try-stepper", piece: "Stepper" },
				{ type: 'text', text: "En una línea, el chico queda al final. Si puede quedarse sin ninguno, empieza en cero y ahí el menos se apaga." },
				{ type: 'demo', id: "stepper-in-a-line", piece: "Stepper" },
			]
		},
		{
			id: "editable-list",
			level: 2,
			title: "Editable list",
			components: ["EditableList"],
			blocks: [
				{ type: 'text', text: "Una lista de filas de campos que se agregan, se quitan y se ordenan (<code>EditableList</code>): un nombre y, si se pide, un monto." },
				{ type: 'try', id: "try-editable-list", piece: "EditableList" },
				{ type: 'rules', items: [
					"<b>Viaja con su formulario.</b> Con <code>names</code>, cada campo de cada fila viaja con su formulario, también sin JavaScript, una vez por fila y en el orden de las filas.",
					"<b>Cada encabezado, sobre su campo.</b> Con <code>headers</code> lleva encabezados de columna: cada uno empieza donde empieza su campo y el del monto termina donde termina el suyo.",
					"<b>El botón, debajo de todo.</b> El botón de agregar va centrado bajo la lista.",
					"<b>El error dice cuál fila.</b> Una fila con error pone su campo en rojo y, debajo, una línea dice cuál fila y por qué; el producto la arma con <code>errorLine</code>.",
					"<b>Sin filas, una en blanco.</b> Sin filas, la lista muestra sus encabezados, una fila en blanco lista para escribir, que se puede quitar, y debajo el botón de agregar.",
					"<b>Nunca una lista a medias.</b> Nunca solo encabezados sobre nada, ni solo el botón de agregar, cuando no hay filas."
				] },
				{ type: 'text', text: "Los nombres en un segundo idioma van en sus propios campos (<code>Field</code>), debajo de la lista: uno por fila de la principal, en su orden, con el nombre principal de ejemplo mientras está vacío." },
				{ type: 'rules', items: [
					"<b>Las filas van a la par.</b> El producto dibuja un campo por cada fila y guarda lo escrito con el <code>id</code> de la suya, así que siguen a la lista cuando agrega, quita o mueve una. No tienen agregar, quitar ni mover.",
					"<b>Se envía todo junto.</b> Con <code>name</code> viajan con el mismo formulario, también sin JavaScript.",
					"<b>Cambiar de idioma va aparte.</b> El selector de idioma lo pone el producto."
				] },
				{ type: 'text', text: "Los tamaños y sus nombres en inglés." },
				{ type: 'demo', id: "editable-list-second-language", piece: "EditableList" },
			]
		},
		{
			id: "code-field",
			level: 2,
			title: "Code field",
			components: ["CodeInput"],
			blocks: [
				{ type: 'text', text: "Para un código de largo fijo: una caja por carácter, centradas como bloque (<code>CodeInput</code>). La etiqueta y la ayuda se quedan a la izquierda. Su respuesta sale de inmediato, porque el código se revisa sin salir del campo." },
				{ type: 'try', id: "try-code-input", piece: "CodeInput" },
				{ type: 'rules', items: [
					"<b>Una caja por carácter.</b> Tantas cajas como caracteres tiene el código; la ayuda ya no tiene que decir cuántos son, solo qué se acepta (\"Solo letras y números\").",
					"<b>Por dentro es un solo campo.</b> Pegar funciona, se pasa a mayúsculas, avanza solo de caja en caja y, al llenar la última, busca.",
					"<b>Cajas de 56 × 64.</b> Radio 16, con el código en mono 500 de 28. Las cajas son un bloque solo en su eje: van centradas (10 Layout)."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Escribir varias líneas", "TextArea"], ["Escribir algo en una línea", "Field"], ["Ajustar una cantidad chica de uno en uno", "Stepper"], ["Elegir un valor por sentido, sin importar el número exacto", "Slider"], ["Escribir varios nombres seguidos, con su monto o sin él", "EditableList"], ["Subir documentos o fotos", "FileUpload"], ["Escribir un código de largo fijo", "CodeInput"], ["Pedir un inicio y un fin", "RangeField"]] },
	rules: [
		"<b>Solo, con forma de campo.</b> Stepper o stepper chico: si lleva etiqueta y está solo, es el que tiene forma de campo, de su mismo alto (elegir una cantidad antes de que exista la cosa; en el mínimo, el menos se desactiva).",
		"<b>En una línea, el chico.</b> Si vive dentro de una línea con nombre y precio, es el chico (04 Lists, Line items; en 1, el menos se vuelve quitar).",
		"<b>Cada uno en su lugar.</b> Nunca el chico en un formulario para ahorrar espacio, ni el de 44 dentro de una línea.",
		"<b>Crece y luego se desplaza.</b> El texto de varias líneas crece solo con lo escrito, de 104 a 240; después se desplaza por dentro. No lleva esquina de arrastre. Su error (<code>error</code>) sale al salir del campo o al enviar, como en Field.",
		"<b>Mantener presionado repite.</b> En el Stepper, tras 400 ms, cada 100 ms.",
		"<b>Un tope que se explica.</b> El máximo lo pone el producto: al llegar, el más se apaga y, si lleva etiqueta, la ayuda dice el rango (\"De 1 a 10.\").",
		"<b>Para cantidades pequeñas.</b> El número solo se escribe en la forma de campo (<code>field</code>). Para cantidades grandes se usa un campo numérico, no el Stepper.",
		"<b>Los dos extremos, iguales.</b> En un rango, ambos extremos llevan el mismo icono."
	]
};
