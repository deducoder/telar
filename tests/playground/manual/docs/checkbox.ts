import type { Docs } from './types';

/** The page of Checkbox: to accept one thing in a form. The canvas draws the check inside its board of selection; here the component has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "checkbox",
			level: 2,
			title: "Checkbox",
			components: ["Checkbox"],
			blocks: [
				{ type: 'text', text: "Una casilla con su nombre al lado; toda la línea se toca. Puede llevar una segunda línea (<code>detail</code>), que dice qué hace o por qué no se puede tocar." },
				{ type: 'demo', id: "checkbox", piece: "Checkbox" },
			]
		},
		{
			id: "links",
			level: 2,
			title: "With links",
			blocks: [
				{ type: 'text', text: "Un texto con enlaces va como contenido. Tocar un enlace lo abre y no marca la casilla. <code>label</code> es lo que oye un lector de pantalla." },
				{ type: 'demo', id: "links", piece: "Checkbox" },
			]
		},
		{
			id: "error",
			level: 2,
			title: "Error",
			blocks: [
				{ type: 'text', text: "Si falta marcarla, el error sale debajo al salir de ella o al enviar el formulario, y se quita al marcarla." },
				{ type: 'demo', id: "error", piece: "Checkbox", caption: "Envía sin marcarla y después márcala." },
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
