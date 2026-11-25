import type { Docs } from './types';

/** The page of the board 06c Tracker compact: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	import: "import SummaryBar from 'telar/components/SummaryBar.svelte';",
	status: "Decided",
	layer: "Layer 2 · System",
	sections: [
		{
			id: "tracker-compact",
			level: 2,
			title: "Tracker compact",
			blocks: [
				{ type: 'text', text: "Un proceso en curso (algo que la persona mandó y que otra persona atiende) se sigue sin salir de la página: una pastilla abajo, de la familia de la barra de resumen. Toda la pastilla es el toque y abre la pantalla del proceso." },
			]
		},
		{
			id: "in-progress",
			level: 3,
			title: "In progress",
			blocks: [
				{ type: 'demo', id: "in-progress", piece: "Steps", phone: { gap: 24, compact: true } },
			]
		},
		{
			id: "ready",
			level: 3,
			title: "Ready",
			blocks: [
				{ type: 'demo', id: "ready", piece: "Steps", phone: { gap: 24, compact: true } },
			]
		},
		{
			id: "with-the-summary-bar",
			level: 3,
			title: "With the summary bar",
			blocks: [
				{ type: 'demo', id: "with-the-summary-bar", piece: "SummaryBar", phone: { gap: 24, compact: true } },
			]
		},
		{
			id: "two-or-more",
			level: 3,
			title: "Two or more",
			blocks: [
				{ type: 'demo', id: "two-or-more", piece: "Steps", phone: { gap: 24, compact: true } },
			]
		},
	],
	rules: ["Pastilla de 64 sobre surface-raised, con línea y elevación 2, como la barra de resumen (06 Navigation). Relleno 0 12 0 20.", "Adentro, un renglón con el estado (15/20, 500) y el código (mono 15, muted, espaciado .12em); debajo, a 8, Steps compact (07 Feedback). Chevron simple a la derecha.", "Toda la pastilla es el toque y abre la pantalla del proceso. No lleva botones adentro.", "Listo: solo cambia el texto del estado; mismo color, sin icono, mismo tamaño y lugar.", "Dos o más en curso: un renglón con cuántos (\"2 en curso\") y debajo cuántos están listos, en small muted. Abre el historial.", "Con barra de resumen: la barra va abajo y el tracker encima, a 8. Son una sola zona; el contenido reserva las dos alturas + 16.", "Sale cuando el proceso termina (entregado o cancelado). Nunca sobre la pantalla del proceso ni bajo una hoja.", "Code display compact no lo sustituye: su QR sirve al cobrar, no mientras se recorre la página, y no dice cómo va el proceso."]
};
