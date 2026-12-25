import type { Docs } from './types';

/** The page of Dialog, the one of the board 05 Surfaces: it opens over the page. */
export const docs: Docs = {
	import: "import Dialog from 'telar/components/Dialog.svelte';",
	sections: [
		{
			id: "dialog",
			level: 2,
			title: "Dialog",
			blocks: [
				{ type: 'text', text: "Una pregunta que hay que contestar antes de seguir. Centrado porque es un bloque solo en su eje (10 Layout). Sus respuestas son el par de decisiones: del mismo ancho, la otra a la izquierda y la que confirma a la derecha; si es destructivo, la que confirma va en el color de peligro y la otra es de texto. Así responde todo diálogo de Telar que pregunta, también la confirmación de una hoja y la de un panel." },
				{ type: 'demo', id: "dialog", piece: "Dialog" },
				{ type: 'text', text: "Si una etiqueta no cabe en media fila, las dos se apilan a todo el ancho con la que confirma arriba." },
				{ type: 'demo', id: "dialog-stacked", piece: "Dialog" },
				{ type: 'text', text: "Con una sola respuesta, va a todo el ancho. Escape y el velo siguen cancelando." },
				{ type: 'demo', id: "dialog-one", piece: "Dialog" },
			]
		},
		{
			id: "task",
			level: 2,
			title: "Task",
			blocks: [
				{ type: 'text', text: "Una tarea corta con campos, en tableta y computadora. Lleva cabecera, contenido y pie. El pie lleva las decisiones de la tarea, las que el producto necesite, en su orden y con su jerarquía. Si el contenido no cabe en la ventana, se desplaza solo él: la cabecera y el pie siguen a la vista." },
				{ type: 'demo', id: "dialog-task", piece: "Dialog", caption: "Borra el nombre y guarda: el diálogo sigue abierto y dice qué falta. En el teléfono, esta misma tarea va en una hoja." },
				{ type: 'rules', items: ["Con la X, el pie no lleva un botón que solo cierra, como Cancelar: la X ya cancela.", "Los botones del pie van en una línea a la derecha. Si no caben, todos se apilan a todo el ancho, con el que guarda arriba.", "El foco empieza en el primer campo. Enter en un campo guarda, igual que su botón.", "Si un campo está mal, el diálogo no se cierra y el foco va a ese campo.", "Escape, tocar fuera y la X lo cierran sin preguntar, aunque haya algo escrito. Mientras guarda no se cierra."] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Una tarea corta con campos, en el teléfono", "Sheet"], ["Una tarea corta con campos, en tableta y computadora", "Dialog"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog"], ["El detalle de un elemento, en computadora", "Side panel"]] },
	rules: ["La hoja es del teléfono; en tableta y computadora, la tarea va en un diálogo. El producto elige cuál muestra: ninguna de las dos se convierte en la otra por el ancho de la ventana.", "Un diálogo que pregunta tiene título en pregunta, una línea de consecuencia y dos salidas: la acción y Cancelar."]
};
