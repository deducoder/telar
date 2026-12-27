import type { Docs } from './types';

/** The page of TimeLeft: the badge of the time something has left. The canvas drew it over the photo cards, which left in v0.16.0; here it has its own page. */
export const docs: Docs = {
	sections: [
		{
			id: "time-left",
			level: 2,
			title: "Time left",
			components: ["TimeLeft"],
			blocks: [
				{ type: 'text', text: "Cuánto le queda a algo que termina, en una insignia con reloj. El producto mantiene al día los minutos (<code>minutes</code>) y escribe sus textos." },
				{ type: 'table', head: ["Momento", "Cómo se ve"], rows: [["En curso", "Una insignia neutral con reloj"], ["Cerca del final", "Al llegar al umbral del producto (<code>warnAt</code>) pasa a aviso"], ["Terminado", "La insignia queda apagada y sin ícono"]] },
				{ type: 'demo', id: "time-left", piece: "TimeLeft", caption: "Deja pasar el tiempo: al llegar a 15 minutos avisa, y al terminar se apaga." },
				{ type: 'rules', items: [
					"<b>El tiempo también se oye.</b> El lector de pantalla trata TimeLeft como temporizador, y el paso a aviso se anuncia una sola vez.",
					"<b>Antes de empezar, otra insignia.</b> Lo que todavía no empieza lleva el estado Programado (<code>Badge</code> con <code>status=\"scheduled\"</code>) con su hora de inicio."
				] },
			]
		},
	],
	rules: [
		"<b>El tiempo, sin acento.</b> Nunca el tiempo en añil: se confunde con la acción."
	]
};
