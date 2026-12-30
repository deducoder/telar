import type { Docs } from './types';

/** The page of TimeLeft: the badge of the time something has left. The canvas drew it over the photo cards, which left in v0.16.0; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["TimeLeft"],
			blocks: [
				{ type: 'text', text: "Cuánto le queda a algo que termina, en una insignia con reloj. El producto mantiene al día los minutos (<code>minutes</code>) y escribe sus textos." },
				{ type: 'try', id: "try-time-left", piece: "TimeLeft" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "on-a-card",
			level: 3,
			title: "On a card",
			blocks: [
				{ type: 'text', text: "En el lugar de la derecha de la cabecera de una tarjeta." },
				{ type: 'demo', id: "on-a-card", piece: "TimeLeft" },
			]
		},
		{
			id: "in-a-list",
			level: 3,
			title: "In a list",
			blocks: [
				{ type: 'text', text: "En una lista, cada fila dice cuánto le queda." },
				{ type: 'demo', id: "in-a-list", piece: "TimeLeft" },
			]
		},
		{
			id: "before-it-starts",
			level: 3,
			title: "Before it starts",
			blocks: [
				{ type: 'text', text: "Lo que todavía no empieza no cuenta tiempo: lleva su estado y su hora." },
				{ type: 'demo', id: "before-it-starts", piece: "TimeLeft" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "En curso, cerca del final y terminado. La insignia no responde al toque." },
				{ type: 'state-table', id: "try-time-left", piece: "TimeLeft" },
			]
		},
		{
			id: "as-time-passes",
			level: 2,
			title: "As time passes",
			blocks: [
				{ type: 'text', text: "Deja pasar el tiempo: al llegar a 15 minutos avisa, y al terminar se apaga." },
				{ type: 'table', head: ["Momento", "Cómo se ve"], rows: [["En curso", "Una insignia neutral con reloj"], ["Cerca del final", "Al llegar al umbral del producto (<code>warnAt</code>) pasa a aviso"], ["Terminado", "La insignia queda apagada y sin ícono"]] },
				{ type: 'demo', id: "time-left", piece: "TimeLeft" },
			]
		},
	],
	which: { head: ["Need", "Use"], rows: [["Decir cuánto le queda a algo que termina", "TimeLeft"], ["Decir en qué estado está algo", "Badge"]] },
	rules: [
		"<b>El tiempo, sin acento.</b> Nunca el tiempo en añil: se confunde con la acción.",
		"<b>El tiempo también se oye.</b> El lector de pantalla trata TimeLeft como temporizador, y el paso a aviso se anuncia una sola vez.",
		"<b>Antes de empezar, otra insignia.</b> Lo que todavía no empieza lleva el estado Programado (<code>Badge</code> con <code>status=\"scheduled\"</code>) con su hora de inicio."
	]
};
