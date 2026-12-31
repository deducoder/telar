import type { Docs } from './types';

/** The page of Dialog: what opens over the page to ask, to do a short task or to show a wide detail. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Dialog"],
			blocks: [
				{ type: 'text', text: "Se abre encima de la página y tiene tres zonas: cabecera (<code>header</code>), contenido y pie (<code>footer</code>). Con ellas, el producto arma una pregunta, una tarea corta o un detalle ancho." },
				{ type: 'try', id: "try-dialog", piece: "Dialog" },
				{ type: 'rules', items: [
					"<b>También se oye.</b> Con <code>role=\"alertdialog\"</code> un lector de pantalla la anuncia como alerta.",
					"<b>La que confirma, a la derecha.</b> Las respuestas van en un <code>t-decide</code>: del mismo ancho, la otra a la izquierda y la que confirma a la derecha. Es lo que se recomienda en todo diálogo de Telar que pregunta, también en la confirmación de una hoja y en la de un panel; el pie lo acomoda el producto."
				] },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Lo que un diálogo lleva en un producto, con otras piezas en sus zonas." }]
		},
		{
			id: "question",
			level: 3,
			title: "Question",
			blocks: [
				{ type: 'text', text: "Una pregunta que hay que contestar antes de seguir. La pregunta va en la cabecera, lo que pasa si se acepta en el contenido y las respuestas en el pie. El texto va centrado porque así lo escribe este ejemplo; cada producto lo acomoda como quiera." },
				{ type: 'demo', id: "dialog", piece: "Dialog", drawn: 448 },
			]
		},
		{
			id: "task",
			level: 3,
			title: "Task",
			blocks: [
				{ type: 'text', text: "Una tarea corta con campos, en tableta y computadora. Borra el nombre y guarda: el diálogo sigue abierto y dice qué falta. En el teléfono, esta misma tarea va en una hoja." },
				{ type: 'demo', id: "dialog-task", piece: "Dialog", drawn: [612, 580] },
			]
		},
		{
			id: "detail",
			level: 3,
			title: "Detail",
			blocks: [
				{ type: 'text', text: "Un detalle que necesita más lugar. <code>width</code> dice cuánto mide, en px; si la ventana es más angosta, el diálogo se ajusta a ella. Sin <code>footer</code> no queda el espacio del pie. Los botones junto a la X y las columnas son del producto." },
				{ type: 'demo', id: "dialog-detail", piece: "Dialog", drawn: [552, 832] },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Lo que cambia en un diálogo abierto: cómo se acomodan sus respuestas y qué hace si algo está mal." },
				{ type: 'states', id: "dialog-states", piece: "Dialog", drawn: [612, 580], states: [
					{ id: "dialog-stacked", name: "Apiladas", text: "Si una etiqueta no cabe en media fila, las dos se apilan a todo el ancho con la que confirma arriba." },
					{ id: "dialog-one", name: "Una respuesta", text: "Con una sola respuesta, va a todo el ancho. Escape y tocar fuera también lo cierran." },
					{ id: "dialog-error", name: "Con error", text: "Si falta algo al guardar, el diálogo sigue abierto y lo dice bajo su campo." },
				] },
			]
		},
		{
			id: "save-from-a-dialog",
			level: 2,
			title: "Save from a dialog",
			blocks: [
				{ type: 'text', text: "El formulario es del producto y va en el contenido; el botón que guarda va en el pie y lo nombra con <code>form</code>." },
				{ type: 'rules', items: [
					"<b>Cabecera y pie, a la vista.</b> Si el contenido no cabe en la ventana, se desplaza solo él: la cabecera y el pie siguen a la vista. En una ventana baja, como un teléfono acostado, se desplaza todo.",
					"<b>El foco llega solo.</b> El foco empieza en el primer botón o campo. Para que empiece en otro, ponle <code>data-initial</code>.",
					"<b>El producto puede detenerlo.</b> Escape y tocar fuera lo cierran aunque haya algo escrito. Antes, <code>beforeclose</code> le dice al producto cuál de los dos fue; si responde <code>false</code>, sigue abierto."
				] },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Una tarea corta con campos, en el teléfono", "Sheet"], ["Una tarea corta con campos, en tableta y computadora", "Dialog"], ["Confirmar una pérdida o una decisión que no se deshace", "Dialog"], ["El detalle de un elemento, en el teléfono", "Sheet"], ["El detalle de un elemento, en tableta", "Dialog"], ["El detalle de un elemento, en computadora", "Side panel"], ["Un detalle ancho, a varias columnas, en computadora", "Dialog"]] },
	rules: [
		"<b>La hoja es del teléfono.</b> En tableta y computadora, la tarea va en un diálogo. El producto elige cuál muestra: ninguna de las dos se convierte en la otra por el ancho de la ventana.",
		"<b>Una pregunta y sus salidas.</b> Un diálogo que pregunta tiene título en pregunta, una línea de consecuencia y dos salidas: la acción y Cancelar."
	]
};
