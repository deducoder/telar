import type { Docs } from './types';

/** The page of the board 05d Photo cards: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import 'telar/styles/telar.css';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "photo-card-with-action",
			level: 2,
			title: "Photo card with action",
			blocks: [
				{ type: 'text', text: "La de la cuadrícula, en dos columnas. Foto 1:1 para que la foto llame; el nombre reserva dos renglones para que el pie quede a la misma altura en toda la cuadrícula; el dato (como un precio) a la izquierda y la acción a la derecha. Las insignias van sobre la foto. Nunca tres columnas: el nombre no cabe y la acción se sale de la tarjeta." },
				{ type: 'demo', id: "photo-card-with-action", piece: "CardSell" },
			]
		},
		{
			id: "wide-card",
			level: 2,
			title: "Wide card",
			blocks: [
				{ type: 'text', text: "Un elemento que vale por sí solo, como algo por tiempo limitado, arriba de las secciones. A todo el ancho, foto 3:2, nombre en un renglón y descripción hasta dos. Su acción va con texto (primario pequeño, 44) para que invite más que la de la cuadrícula. El encabezado de su sección puede decir hasta cuándo vale. Si son dos o más, pasan a la fila de destacados." },
				{ type: 'demo', id: "wide-card", piece: "CardSell" },
			]
		},
		{
			id: "featured-row",
			level: 2,
			title: "Featured row",
			blocks: [
				{ type: 'text', text: "De 2 a 6 elementos que el producto quiere destacar, en una fila que se desliza bajo la tarjeta ancha. Tarjeta de 272, foto 4:3, nombre y descripción en un renglón cada uno, el pie de la cuadrícula. La siguiente tarjeta asoma para decir que hay más; se detiene en cada tarjeta y no avanza sola." },
				{ type: 'demo', id: "featured-row", piece: "CardSell" },
			]
		},
		{
			id: "position-dots",
			level: 2,
			title: "Position dots",
			blocks: [
				{ type: 'text', text: "Solo en una fila que se desliza de una en una a todo el ancho (CardRow con full): una fila así no deja ver cuántas hay ni en cuál se está. Debajo, centrados, van los puntos (PageDots): uno por tarjeta, y el de la tarjeta en pantalla es más largo y del color del texto. Siguen a la fila solos; no son botones, se cambia deslizando. Con una sola tarjeta no hay puntos, y la fila de destacados, donde asoma la siguiente, no los lleva." },
				{ type: 'demo', id: "position-dots-first", piece: "PageDots" },
				{ type: 'text', text: "En la última tarjeta, el punto largo es el último." },
				{ type: 'demo', id: "position-dots-last", piece: "PageDots" },
			]
		},
		{
			id: "in-a-screen",
			level: 2,
			title: "In a screen",
			blocks: [
				{ type: 'text', text: "Orden de una pantalla que destaca elementos: la tarjeta ancha, los destacados y después las secciones en cuadrícula." },
			]
		},
	],
	rules: ["Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento. El actual cambia de forma.", "En la cuadrícula (t-card--sell) el nombre reserva dos renglones y se corta con puntos suspensivos al tercero; el pie queda a la misma altura en toda la cuadrícula.", "Una sola familia: foto con 6 de margen y radio 22 dentro de la tarjeta de 28, nombre 20/28 en voz de título, dato a la izquierda y acción a la derecha.", "Proporción por forma: cuadrícula 1:1, ancha 3:2, destacados 4:3.", "La acción es el botón de icono primario de 44; solo la tarjeta ancha la lleva con texto.", "Lo que no está disponible pierde su acción y su dato pasa a muted; la insignia lo dice sobre la foto.", "Ninguna tarjeta ni fila avanza sola."]
};
