import type { Docs } from './types';

/** The page of Checkbox: to accept one thing in a form. The canvas draws the check inside its board of selection; here the component has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Checkbox"],
			blocks: [
				{ type: 'text', text: "Una casilla con su nombre al lado; toda la línea se toca. Puede llevar una segunda línea (<code>detail</code>), que dice qué hace o por qué no se puede tocar." },
				{ type: 'try', id: "try-checkbox", piece: "Checkbox" },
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
				{ type: 'text', text: "Va al final, antes del botón. Se puede dejar sin marcar: el formulario se envía igual." },
				{ type: 'demo', id: "in-a-form", piece: "Checkbox" },
			]
		},
		{
			id: "links",
			level: 3,
			title: "With links",
			blocks: [
				{ type: 'text', text: "Un texto con enlaces va como contenido. Tocar un enlace lo abre y no marca la casilla. <code>label</code> es lo que oye un lector de pantalla." },
				{ type: 'demo', id: "links", piece: "Checkbox" },
			]
		},
		{
			id: "error",
			level: 3,
			title: "Error",
			blocks: [
				{ type: 'text', text: "Si falta marcarla, el error sale debajo al salir de ella o al enviar el formulario, y se quita al marcarla. Envía sin marcarla y después márcala." },
				{ type: 'demo', id: "error", piece: "Checkbox" },
			]
		},
		{
			id: "disabled-with-its-reason",
			level: 3,
			title: "Disabled with its reason",
			blocks: [
				{ type: 'text', text: "Apagada, su segunda línea dice qué falta. Invita a alguien y ya se puede marcar." },
				{ type: 'demo', id: "disabled-with-its-reason", piece: "Checkbox" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Todos los estados fijos, para compararlos. Ya marcada, no cambia al pasar el puntero." },
				{ type: 'state-table', id: "try-checkbox", piece: "Checkbox" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Aceptar una sola cosa y enviarla con un formulario", "Checkbox"], ["Prender o apagar algo que aplica ya", "Switch"], ["Elegir varias opciones de una lista", "Choice con multiple"]] },
	rules: [
		"<b>Sin negaciones.</b> El texto dice qué se acepta al marcarla, en afirmativo: «Quiero recibir el resumen», nunca «No quiero recibirlo».",
		"<b>La persona decide.</b> Nunca la marques por la persona cuando acepta algo.",
		"<b>Varias, en un solo grupo.</b> Varias casillas de un mismo tema son un Choice con multiple, con su nombre arriba."
	]
};
