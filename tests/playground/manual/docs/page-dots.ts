import type { Docs } from './types';

/** The page of PageDots: the position dots under a row that slides one card at a time. The canvas drew them among the photo cards, which left in v0.16.0; here they have their own page. */
export const docs: Docs = {
	sections: [
		{
			id: "position-dots",
			level: 2,
			title: "Position dots",
			components: ["PageDots"],
			blocks: [
				{ type: 'text', text: "Solo en una fila que se desliza de una en una a todo el ancho: una fila así no deja ver cuántas hay ni en cuál se está. La fila es del producto; Telar pone los puntos." },
				{ type: 'rules', items: [
					"<b>El punto largo es el actual.</b> Debajo, centrados, van los puntos (PageDots): uno por tarjeta, y el de la tarjeta en pantalla es más largo y del color del texto.",
					"<b>Se cambia deslizando.</b> Los puntos siguen a la fila solos; no son botones.",
					"<b>Solo donde hacen falta.</b> Con una sola tarjeta no hay puntos, y una fila donde asoma la siguiente no los lleva."
				] },
				{ type: 'states', id: "position-dots-states", piece: "PageDots", states: [
					{ id: "position-dots-first", name: "Primera", text: "En la primera tarjeta, el punto largo es el primero." },
					{ id: "position-dots-last", name: "Última", text: "En la última tarjeta, el punto largo es el último." },
				] },
			]
		},
	],
	rules: [
		"<b>El punto actual cambia de forma.</b> Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento.",
		"<b>Se mueve quien la desliza.</b> Ninguna fila avanza sola."
	]
};
