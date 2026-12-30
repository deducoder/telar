import type { Docs } from './types';

/** The page of the board 07 Feedback: its sections, their texts, captions, Which one and Rules, as the canvas gives them. The canvas is not read again: this is the source from here on. */
export const docs: Docs = {
	sections: [

		{
			id: "try-it",
			level: 2,
			title: "Try it",
			components: ["Notice"],
			blocks: [
				{ type: 'text', text: "Un mensaje en la página que se queda hasta que la situación cambia. Cuatro tonos y una versión que se toca: un enlace cuando lleva a otra página, y un botón cuando hace algo ahí mismo, como pedir un permiso." },
				{ type: 'try', id: "try-notice", piece: "Notice" },
			]
		},
		{
			id: "examples",
			level: 2,
			title: "Examples",
			blocks: [{ type: 'text', text: "Dónde va, junto a otras piezas." }]
		},
		{
			id: "with-a-list",
			level: 3,
			title: "With a list",
			blocks: [
				{ type: 'text', text: "Sobre lo que la persona revisa. Toca el segundo para verlo esperar." },
				{ type: 'demo', id: "notice", piece: "Notice" },
			]
		},
		{
			id: "over-a-form",
			level: 3,
			title: "Over a form",
			blocks: [
				{ type: 'text', text: "Arriba de lo que hay que llenar, dice qué falta." },
				{ type: 'demo', id: "over-a-form", piece: "Notice" },
			]
		},
		{
			id: "when-saving-fails",
			level: 3,
			title: "When saving fails",
			blocks: [
				{ type: 'text', text: "Un error al guardar se queda junto a lo que no se guardó, con la forma de reintentar." },
				{ type: 'demo', id: "when-saving-fails", piece: "Notice" },
			]
		},
		{
			id: "states",
			level: 2,
			title: "States",
			blocks: [
				{ type: 'text', text: "Sin acción no responde al toque. Con acción es un enlace o un botón; esperar y apagarse son solo del botón." },
				{ type: 'state-table', id: "try-notice", piece: "Notice" },
			]
		},
		{
			id: "empty-state",
			level: 2,
			title: "Empty state",
			blocks: [
				{ type: 'text', text: "Lo que se ve cuando no hay nada. Centrado porque es un bloque solo (Layout). Dice qué falta y ofrece el primer paso." },
				{ type: 'try', id: "try-empty-state", piece: "Empty" },
			]
		},
		{
			id: "state-head",
			level: 2,
			title: "State head",
			blocks: [
				{ type: 'text', text: "Lo primero de una pantalla que dice en qué va algo (<code>t-statehead</code>): su símbolo en un círculo de 48, un título y una línea." },
				{ type: 'rules', items: [
					"<b>El tono es el del estado.</b> El círculo va en acento. Para un estado, lleva el símbolo de su badge y su tono: <code>t-statehead--muted</code>, <code>--info</code>, <code>--warning</code>, <code>--success</code> o <code>--danger</code>."
				] },
				{ type: 'try', id: "try-state-head", piece: "StateHead" },
			]
		},
		{
			id: "loading-and-progress",
			level: 2,
			title: "Loading and progress",
			blocks: [
				{ type: 'text', text: "Lo que carga y ya tiene forma la muestra con <code>Skeleton</code>. Lo que avanza hacia un final, como subir unas fotos, va con <code>Progress</code>. Cada uno tiene su página." },
				{ type: 'rules', items: [
					"<b>El anillo, solo en un botón.</b> Lo que gira va solo dentro de un botón que trabaja. Cargar más usa Skeleton; abrir algo que aún no tiene forma, Progress; revisar un dato, Field."
				] },
			]
		},
	],
	which: { head: ["Situation", "Use"], rows: [["El estado de un elemento: solo el símbolo en una lista, con su nombre donde se lee", "Badge"], ["Un código que se muestra, dicta o escanea", "QrCode, con el código escrito y un CopyButton"], ["En qué paso va un proceso que avanza solo", "Steps; en compact fuera de la pantalla del proceso"], ["Cuánto falta para que algo termine", "Progress"], ["Algo que la persona debe saber mientras siga así", "Notice"], ["Confirmar que una acción terminó", "Toast"], ["Un error al guardar que se puede reintentar", "Notice danger con la acción, o Toast si se reintenta solo"], ["Una lista vacía", "Empty state"], ["Contenido que tarda menos de un segundo", "Nada"], ["Contenido que tarda más", "Skeleton"]] },
	rules: [
		"<b>El color no basta.</b> Cada tono lleva icono y palabra, no solo color (Accessibility).",
		"<b>El mismo símbolo en todos.</b> Notice y toast success, warning y danger llevan el mismo símbolo que el badge de hecho, requiere atención y falló; info conserva el suyo.",
		"<b>Lo que actúa, igual al enlace.</b> Un notice con acción que hace algo ahí mismo, como pedir un permiso, es un botón que se ve igual que el que lleva a otra página: ancho completo, texto a la izquierda y la flecha al final. Mientras espera conserva su color: su símbolo gira, la flecha se va, su texto dice qué espera (<code>busyLabel</code>) y un toque no hace nada. Cuándo deja de mostrarse lo decide el producto.",
		"<b>Primero lo que pasó.</b> El texto de un mensaje dice qué pasó y qué hacer, en ese orden.",
		"<b>El icono sigue al título.</b> El icono de inicio acompaña al título, así que se alinea con la primera línea: si el texto crece a dos o tres líneas, el icono se queda con el título. El chevron representa toda la pieza, así que va centrado. Es la misma regla que en filas y líneas."
	]
};
