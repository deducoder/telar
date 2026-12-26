import type { Docs } from './types';

/** The page of Badges: Badge, which shows the state of something, with its statuses and its three places. It was the first sections of 07 Feedback, which shows what the system answers; a badge shows data, so it has its own page in Contenido. */
export const docs: Docs = {
	sections: [
		{
			id: "badge",
			level: 2,
			title: "Badge",
			components: ["Badge"],
			blocks: [
				{ type: 'text', text: "Un estado corto pegado a algo." },
				{ type: 'rules', items: [
					"<b>No depende del color.</b> Con texto, el badge de un estado lleva el símbolo de ese estado, en contorno, y su tono: la señal no depende solo del color.",
					"<b>Tres variantes no llevan icono.</b> Neutral, acento y borrador van sin icono.",
					"<b>El mismo símbolo en los avisos.</b> Notice y toast success, warning y danger llevan el mismo símbolo que el badge de hecho, requiere atención y falló; info conserva el suyo."
				] },
				{ type: 'demo', id: "badge", piece: "Badge" },
			]
		},
		{
			id: "badge-statuses",
			level: 3,
			title: "Badge statuses",
			blocks: [
				{ type: 'text', text: "Ocho estados, cada uno con su símbolo, su tono y su nombre. A la izquierda, el badge compacto; luego, el badge con texto." },
				{ type: 'rules', items: [
					"<b>La forma manda.</b> La forma dice el estado y el color lo refuerza, nunca al revés.",
					"<b>Un mismo trazo.</b> Hecho, programado, falló, requiere atención y desactivado son Material Symbols; en curso, en espera y en pausa se dibujan con el mismo trazo, porque Material no tiene una forma equivalente clara."
				] },
				{ type: 'demo', id: "badge-statuses", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-list",
			level: 3,
			title: "Badge in a list",
			blocks: [
				{ type: 'text', text: "En una lista de filas que abren su detalle, cada fila lleva solo el símbolo del estado, en su tono y sin relleno, al borde derecho antes del chevron." },
				{ type: 'rules', items: [
					"<b>El nombre no se pierde.</b> Su nombre llega al lector de pantalla; con cursor, aparece al pasar sobre el símbolo, y en el teléfono no hay nada que revelar: presionar la fila solo abre su detalle, donde el estado ya trae su nombre.",
					"<b>Una forma por lista.</b> Todas sus filas llevan el símbolo solo."
				] },
				{ type: 'demo', id: "badge-in-a-list", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-detail",
			level: 3,
			title: "Badge in a detail",
			blocks: [
				{ type: 'text', text: "En la vista detallada, bajo el título, va el símbolo con el nombre del estado, en su tono y sin relleno (<code>plain</code>, <code>t-badge--plain</code>): el mismo símbolo y el mismo tono que en su fila. Es donde la persona aprende el nombre de cada símbolo." },
				{ type: 'demo', id: "badge-in-a-detail", piece: "Badge" },
			]
		},
		{
			id: "badge-in-a-card",
			level: 3,
			title: "Badge in a card",
			blocks: [
				{ type: 'text', text: "Una tarjeta se trabaja ahí mismo y no abre otra vista, así que lleva el símbolo con su nombre en la línea de detalle de su cabecera, sin relleno, antes de la hora." },
				{ type: 'rules', items: [
					"<b>Nada compite con el título.</b> El título usa todo el ancho de la tarjeta y el final de la cabecera queda para el menú.",
					"<b>Una fila de lectura, igual.</b> Una fila que no abre nada hace lo mismo en su línea de detalle."
				] },
				{ type: 'demo', id: "badge-in-a-card", piece: "Badge" },
			]
		},
	],
	rules: [
		"<b>El principio es fila o tarjeta.</b> En una lista de filas que abren su detalle, solo el símbolo, al borde derecho; donde el elemento se lee (la vista detallada, una tarjeta que se trabaja ahí mismo, una fila que no abre nada), el símbolo con su nombre, sin relleno.",
		"<b>Una forma por lista.</b> Todas sus filas llevan el símbolo solo, nunca mezcladas con texto.",
		"<b>El relleno, para lo suelto.</b> El badge con relleno es solo para lo suelto, como un estado de acento; en una fila, una vista detallada o una tarjeta no lleva relleno.",
		"<b>El símbolo también tiene nombre.</b> El símbolo solo es el mismo badge sin palabra: lleva role=\"img\" y su nombre en aria-label. Con cursor, el nombre aparece al pasar sobre el símbolo; en el teléfono no se revela nada, y presionar la fila solo abre su detalle.",
		"<b>Siempre en el mismo lugar.</b> En una fila que abre su detalle, el símbolo va al final, alineado a la derecha antes del chevron o del menú, sin importar el largo del nombre; a 320 el nombre pasa a otra línea y el símbolo sigue entero. En una tarjeta, el símbolo con su nombre va en la línea de detalle de su cabecera."
	]
};
